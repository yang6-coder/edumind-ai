'use client';

interface Point {
  label: string;
  value: number;
}

interface TrendChartProps {
  data: Point[];
  height?: number;
  from?: string;
  to?: string;
}

/**
 * 自绘 SVG 趋势图：渐变面积 + 发光线 + 平滑曲线，避免图表库版本差异
 */
export function TrendChart({ data, height = 220, from = '#8b7dff', to = '#22d3ee' }: TrendChartProps) {
  const W = 640;
  const H = height;
  const padL = 34;
  const padR = 14;
  const padT = 18;
  const padB = 30;

  const max = Math.max(...data.map((d) => d.value), 1) * 1.15;
  const innerW = W - padL - padR;
  const innerH = H - padT - padB;

  const pts = data.map((d, i) => {
    const x = padL + (innerW * i) / Math.max(data.length - 1, 1);
    const y = padT + innerH - (d.value / max) * innerH;
    return { x, y, ...d };
  });

  // Catmull-Rom 转三次贝塞尔，得到顺滑曲线
  const linePath = pts
    .map((p, i) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = pts[i - 1];
      const cpx = (prev.x + p.x) / 2;
      return `C ${cpx} ${prev.y}, ${cpx} ${p.y}, ${p.x} ${p.y}`;
    })
    .join(' ');

  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${padT + innerH} L ${pts[0].x} ${padT + innerH} Z`;
  const gridCount = 4;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height={height} role="img" aria-label="学习趋势图">
      <defs>
        <linearGradient id="trendLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={from} />
          <stop offset="100%" stopColor={to} />
        </linearGradient>
        <linearGradient id="trendArea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={from} stopOpacity="0.42" />
          <stop offset="100%" stopColor={to} stopOpacity="0.02" />
        </linearGradient>
        <filter id="trendGlow" x="-20%" y="-40%" width="140%" height="180%">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {Array.from({ length: gridCount + 1 }).map((_, i) => {
        const y = padT + (innerH * i) / gridCount;
        return (
          <line
            key={i}
            x1={padL}
            y1={y}
            x2={W - padR}
            y2={y}
            stroke="rgba(139,125,255,0.16)"
            strokeDasharray="4 6"
          />
        );
      })}

      <path d={areaPath} fill="url(#trendArea)" />
      <path
        d={linePath}
        fill="none"
        stroke="url(#trendLine)"
        strokeWidth="3"
        strokeLinecap="round"
        filter="url(#trendGlow)"
        style={{ strokeDasharray: 1600, strokeDashoffset: 0, animation: 'drawLine 1.4s ease-out both' }}
      />

      {pts.map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r="4.5" fill="#0b0d1c" stroke={to} strokeWidth="2.5" />
          <text x={p.x} y={H - 8} textAnchor="middle" fontSize="11" fill="var(--text-3)">
            {p.label}
          </text>
        </g>
      ))}

      <text x={4} y={padT + 4} fontSize="10" fill="var(--text-3)">
        {Math.round(max / 1.15)}h
      </text>
      <text x={4} y={padT + innerH} fontSize="10" fill="var(--text-3)">
        0
      </text>
    </svg>
  );
}
