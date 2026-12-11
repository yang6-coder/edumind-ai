'use client';

interface Slice {
  label: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  data: Slice[];
  size?: number;
  centerTitle?: string;
  centerSub?: string;
}

/**
 * CSS conic-gradient 环形图：无第三方图表依赖，渲染稳定
 */
export function DonutChart({ data, size = 200, centerTitle, centerSub }: DonutChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0) || 1;
  let acc = 0;
  const stops = data
    .map((d) => {
      const start = (acc / total) * 360;
      acc += d.value;
      const end = (acc / total) * 360;
      return `${d.color} ${start}deg ${end}deg`;
    })
    .join(', ');

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap' }}>
      <div
        style={{
          width: size,
          height: size,
          borderRadius: '50%',
          background: `conic-gradient(${stops})`,
          padding: 16,
          boxShadow: '0 0 34px rgba(139,125,255,0.22)',
          flex: '0 0 auto',
        }}
      >
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            background: 'var(--card, #12142a)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
          }}
        >
          <span style={{ fontSize: 26, fontWeight: 800, color: 'var(--text)' }}>{centerTitle}</span>
          <span style={{ fontSize: 11.5, color: 'var(--text-3)' }}>{centerSub}</span>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {data.map((d) => (
          <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 9, fontSize: 13 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: 3,
                background: d.color,
                boxShadow: `0 0 10px ${d.color}`,
                flex: '0 0 auto',
              }}
            />
            <span style={{ color: 'var(--text-2)' }}>{d.label}</span>
            <span style={{ color: 'var(--text)', fontWeight: 600 }}>{d.value}</span>
            <span style={{ color: 'var(--text-3)', fontSize: 12 }}>
              {Math.round((d.value / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
