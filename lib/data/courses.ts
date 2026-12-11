import type { CourseMeta } from '../types';

// 全部课程内容：知识点 + 随堂测验，页面只负责渲染
export const courseCatalog: CourseMeta[] = [
  {
    id: '1',
    title: '导数的应用',
    slogan: '用变化率读懂函数的形状',
    desc: '极值、凹凸性、最值',
    level: '中等',
    duration: 120,
    tags: ['微积分', '极值', '最值'],
    intro:
      '导数是描述函数变化快慢的工具。这一节把“求导”落到“用”上：判断增减、找极值、看凹凸，解决实际问题里的最优化。',
    objectives: [
      '用一阶导数的符号判断单调区间',
      '掌握极值点的两种判定方法',
      '理解二阶导数与凹凸性、拐点的关系',
      '独立完成闭区间上函数最值的求解',
    ],
    points: [
      {
        id: '1-1',
        title: '导数与单调性',
        summary: '区间内 f′(x) > 0 函数递增，f′(x) < 0 函数递减，f′(x) = 0 的点是可能的分界点。',
        formula: 'f′(x) > 0 ⇒ 递增    f′(x) < 0 ⇒ 递减',
        tips: '先求定义域，再解 f′(x) = 0 与 f′(x) 不存在的点，用它们把定义域分段逐段判号。',
      },
      {
        id: '1-2',
        title: '极值的判定',
        summary:
          '第一判定法看 f′(x) 在 x₀ 左右是否变号；第二判定法用 f″(x₀) 的符号直接判断极大或极小。',
        formula: 'f′(x₀)=0 且 f″(x₀)<0 ⇒ 极大值     f′(x₀)=0 且 f″(x₀)>0 ⇒ 极小值',
        tips: 'f′(x₀)=0 只是必要条件。例如 f(x)=x³ 在 x=0 处导数为 0，却没有极值。',
      },
      {
        id: '1-3',
        title: '凹凸性与拐点',
        summary: 'f″(x) > 0 曲线凹（开口向上），f″(x) < 0 曲线凸；凹凸性改变的点是拐点。',
        formula: 'f″(x) > 0 ⇒ 凹     f″(x) < 0 ⇒ 凸',
        tips: '拐点必须左右两侧 f″ 真的变号，只满足 f″(x₀)=0 的点不一定是拐点。',
      },
      {
        id: '1-4',
        title: '闭区间最值与优化问题',
        summary: '连续函数在闭区间必有最值。比较所有极值点与端点函数值即可；建模时先消元化成单变量函数。',
        formula: '最值 = max{ f(驻点), f(端点) }',
        tips: '实际问题不要漏掉定义域端点，很多答案就落在边界上。',
      },
    ],
    quiz: [
      {
        id: '1-q1',
        question: '函数 f(x) = x³ 在 x = 0 处的情况是？',
        options: ['取得极大值', '取得极小值', '没有极值', '无法判断'],
        answer: 2,
        explain: 'f′(0)=0，但 f′(x)=3x² 在 0 两侧都为正，函数单调递增，所以不是极值点。',
      },
      {
        id: '1-q2',
        question: '若 f′(x₀)=0 且 f″(x₀) > 0，则 x₀ 处是？',
        options: ['极大值点', '极小值点', '拐点', '不可导点'],
        answer: 1,
        explain: '第二判定法：二阶导数为正说明曲线在该点附近是凹的，对应极小值。',
      },
      {
        id: '1-q3',
        question: '求闭区间上最值的正确顺序是？',
        options: [
          '直接代入端点，取较大者',
          '只求 f′(x)=0 的点',
          '求驻点与端点函数值后比较',
          '求二阶导数为零的点',
        ],
        answer: 2,
        explain: '最值可能在内部驻点，也可能在端点，必须把所有候选点的函数值都算出来比较。',
      },
    ],
  },
  {
    id: '2',
    title: '不定积分入门',
    slogan: '把求导倒过来做',
    desc: '公式、换元、分部',
    level: '简单',
    duration: 90,
    tags: ['微积分', '积分', '换元'],
    intro:
      '不定积分是求导的逆运算。这一节梳理原函数、基本公式、凑微分与分部积分，并说清那个容易被忽略的常数 C。',
    objectives: ['理解原函数与不定积分的关系', '熟记基本积分公式', '掌握第一类换元法（凑微分）', '会用分部积分处理乘积'],
    points: [
      {
        id: '2-1',
        title: '原函数与不定积分',
        summary: '若 F′(x)=f(x)，则 F(x) 是 f(x) 的原函数，全体原函数记作 ∫f(x)dx = F(x) + C。',
        formula: '∫f(x)dx = F(x) + C',
        tips: '原函数有无穷多个，彼此只差常数，所以结果必须带 + C。',
      },
      {
        id: '2-2',
        title: '基本积分公式',
        summary: '幂函数、指数、三角的积分公式是一切技巧的基础，建议直接背熟。',
        formula: '∫xⁿdx = xⁿ⁺¹/(n+1) + C   ∫dx/x = ln|x| + C   ∫eˣdx = eˣ + C',
        tips: 'n = -1 时幂函数公式失效，必须使用 ∫dx/x = ln|x| + C。',
      },
      {
        id: '2-3',
        title: '第一类换元法',
        summary: '把 φ′(x)dx 凑成 dφ(x)，转化为 ∫f(u)du，是最常用的化简手段。',
        formula: '∫f(φ(x))φ′(x)dx = ∫f(u)du',
        tips: '常用凑法：dx=d(x+a)、2x dx=d(x²)、dx/x=d(ln x)、sec²x dx=d(tan x)。',
      },
      {
        id: '2-4',
        title: '分部积分法',
        summary: '处理乘积形式的积分，关键是选好 u 与 dv。',
        formula: '∫u dv = uv − ∫v du',
        tips: '选 u 的顺序记作“反对幂指三”，排在前面的优先当 u。',
      },
    ],
    quiz: [
      {
        id: '2-q1',
        question: '∫(1/x)dx 的结果是？',
        options: ['x²/2 + C', 'ln|x| + C', '−1/x² + C', 'eˣ + C'],
        answer: 1,
        explain: '幂函数公式在 n = −1 时不适用，1/x 的原函数是 ln|x|。',
      },
      {
        id: '2-q2',
        question: '分部积分公式是？',
        options: ['∫u dv = uv + ∫v du', '∫u dv = uv − ∫v du', '∫u dv = u′v − ∫uv′', '∫u dv = uv'],
        answer: 1,
        explain: '由 (uv)′ = u′v + uv′ 移项积分即可得到 ∫u dv = uv − ∫v du。',
      },
      {
        id: '2-q3',
        question: '计算 ∫2x·cos(x²)dx 时最合适的做法是？',
        options: ['直接套幂函数公式', '令 u = x² 凑微分', '分部积分两次', '无法计算'],
        answer: 1,
        explain: '2x dx = d(x²)，令 u = x² 后化为 ∫cos u du = sin u + C。',
      },
    ],
  },
  {
    id: '3',
    title: '机器学习基础',
    slogan: '从一条直线开始理解 AI',
    desc: '线性回归与梯度下降',
    level: '困难',
    duration: 180,
    tags: ['AI', '线性回归', '梯度下降'],
    intro:
      '线性回归是机器学习的“Hello World”。这一节从模型形式、损失函数、梯度下降讲到过拟合与评估，搭起完整的监督学习框架。',
    objectives: ['写出线性回归的假设函数', '理解均方误差损失', '会用梯度下降更新参数', '能判断过拟合并说出正则化思路'],
    points: [
      {
        id: '3-1',
        title: '假设函数',
        summary: '线性回归假设输出是输入的线性组合：一维是直线，多维是超平面。',
        formula: 'h(x) = w·x + b',
        tips: '把 b 并入权重（给 x 补一列全 1）可写成 h(x)=θᵀx，推导和实现都更简洁。',
      },
      {
        id: '3-2',
        title: '损失函数：均方误差',
        summary: '用预测与真实之差的平方平均衡量模型好坏，平方让正负误差不抵消且处处可导。',
        formula: 'J(w,b) = (1/2m)Σ(h(xⁱ) − yⁱ)²',
        tips: '系数 1/2 只是为了让求导时与平方的 2 相消，不影响最优解位置。',
      },
      {
        id: '3-3',
        title: '梯度下降',
        summary: '沿梯度反方向小步更新参数，学习率决定每一步跨多大。',
        formula: 'w := w − α·∂J/∂w',
        tips: '学习率太大容易震荡发散，太小收敛慢；可从 0.1、0.01、0.001 试起。',
      },
      {
        id: '3-4',
        title: '过拟合与正则化',
        summary: '训练集很好、测试集变差就是过拟合；L2 正则通过惩罚大权重抑制过拟合。',
        formula: 'J = MSE + λ‖w‖²',
        tips: '看训练误差与验证误差的差距来判断；特征多、样本少时尤其要小心。',
      },
    ],
    quiz: [
      {
        id: '3-q1',
        question: '线性回归的损失函数通常用？',
        options: ['交叉熵', '均方误差', '绝对值之和', 'Hinge Loss'],
        answer: 1,
        explain: '回归任务常用均方误差 MSE，它可导、便于梯度优化。',
      },
      {
        id: '3-q2',
        question: '学习率设置过大最可能导致？',
        options: ['收敛更快且更准', '震荡甚至发散', '模型欠拟合', '特征维度变高'],
        answer: 1,
        explain: '步长过大会在最优解附近来回跳跃，甚至越跳越远导致发散。',
      },
      {
        id: '3-q3',
        question: 'L2 正则化的作用是？',
        options: ['增大权重', '惩罚大权重抑制过拟合', '增加训练样本', '加快梯度计算'],
        answer: 1,
        explain: 'L2 在损失中加入 λ‖w‖²，使权重趋向较小的值，降低模型复杂度。',
      },
    ],
  },
  {
    id: '4',
    title: '线性代数：矩阵与特征值',
    slogan: '把空间变换写成矩阵',
    desc: '矩阵运算、特征值',
    level: '中等',
    duration: 150,
    tags: ['线代', '矩阵', '特征值'],
    intro: '矩阵是线性变换的坐标表示。这一节从运算、行列式到特征值，打通几何直觉与代数计算。',
    objectives: ['熟练进行矩阵乘法与求逆', '理解行列式的几何意义', '会求特征值与特征向量', '知道特征值在 PCA 中的作用'],
    points: [
      {
        id: '4-1',
        title: '矩阵乘法',
        summary: 'A(m×n) 与 B(n×p) 相乘得到 m×p 的矩阵，元素为行点乘列。乘法不满足交换律。',
        formula: '(AB)ᵢⱼ = Σₖ aᵢₖbₖⱼ',
        tips: '顺序很重要：AB 与 BA 一般不同，先检查维度是否匹配 n = n。',
      },
      {
        id: '4-2',
        title: '行列式',
        summary: '行列式的绝对值是变换后面积/体积的伸缩倍数，符号表示是否翻转方向。',
        formula: 'det(AB) = det(A)·det(B)',
        tips: 'det(A) = 0 说明矩阵不可逆，变换把空间压扁了一个维度。',
      },
      {
        id: '4-3',
        title: '特征值与特征向量',
        summary: '满足 Av = λv 的非零向量 v 是特征向量，λ 是特征值：变换只把该方向拉伸或压缩。',
        formula: 'det(A − λI) = 0',
        tips: '解特征方程得到 λ，再代回 (A−λI)v = 0 求特征向量。',
      },
      {
        id: '4-4',
        title: '应用：PCA 与降维',
        summary: 'PCA 用协方差矩阵的特征向量作为新坐标轴，用特征值衡量该方向保留的信息量。',
        formula: 'C = (1/n)XᵀX',
        tips: '保留最大的前 k 个特征值对应的方向，就完成了降到 k 维。',
      },
    ],
    quiz: [
      {
        id: '4-q1',
        question: '矩阵乘法满足下列哪条性质？',
        options: ['AB = BA', '(AB)C = A(BC)', 'AB = AᵀBᵀ', 'A² = A·A⁻¹'],
        answer: 1,
        explain: '矩阵乘法满足结合律，但不满足交换律。',
      },
      {
        id: '4-q2',
        question: 'det(A) = 0 意味着？',
        options: ['A 是单位矩阵', 'A 不可逆', 'A 是对称矩阵', 'A 的特征值全为 0'],
        answer: 1,
        explain: '行列式为 0 表示矩阵奇异，不存在逆矩阵。',
      },
      {
        id: '4-q3',
        question: '特征值由哪个方程求？',
        options: ['Av = λv 展开', 'det(A − λI) = 0', 'AᵀA = I', 'det(A) = 1'],
        answer: 1,
        explain: '特征方程 det(A−λI)=0 的根就是特征值。',
      },
    ],
  },
  {
    id: '5',
    title: '概率统计入门',
    slogan: '给不确定性一个数字',
    desc: '分布、期望、假设检验',
    level: '简单',
    duration: 120,
    tags: ['概率', '统计', '期望'],
    intro: '概率让我们量化不确定性，统计让我们从样本推断总体。这节把分布、期望、方差与假设检验串起来。',
    objectives: ['理解条件概率与独立性', '掌握常见分布的期望方差', '会用中心极限定理解释现象', '读懂假设检验的 p 值'],
    points: [
      {
        id: '5-1',
        title: '条件概率与贝叶斯',
        summary: '已知事件发生的前提下另一事件发生的概率，用贝叶斯公式可以由先验更新出后验。',
        formula: 'P(A|B) = P(B|A)P(A) / P(B)',
        tips: '把 P(B) 用全概率公式展开，是解贝叶斯题的标准第一步。',
      },
      {
        id: '5-2',
        title: '期望与方差',
        summary: '期望是长期平均值，方差衡量偏离程度；两者都满足线性性质但方差要加协方差项。',
        formula: 'E(aX+b) = aE(X)+b    Var(X) = E(X²) − E(X)²',
        tips: '独立随机变量相加方差才可直接相加。',
      },
      {
        id: '5-3',
        title: '正态分布与中心极限定理',
        summary: '大量独立同分布随机变量之和大体服从正态分布，这是大量统计方法的基础。',
        formula: 'X̄ ≈ N(μ, σ²/n)',
        tips: '样本量 n 越大，样本均值的波动越小，标准差按 √n 缩小。',
      },
      {
        id: '5-4',
        title: '假设检验与 p 值',
        summary: 'p 值是在原假设成立时观察到当前结果的概率。p 小于显著性水平就拒绝原假设。',
        formula: 'p < α ⇒ 拒绝 H₀',
        tips: 'p 值不是“原假设为真的概率”，这是最常见的误读。',
      },
    ],
    quiz: [
      {
        id: '5-q1',
        question: '若 A、B 独立，则 P(A|B) 等于？',
        options: ['P(A)', 'P(B)', 'P(A)P(B)', '0'],
        answer: 0,
        explain: '独立意味着 B 的发生不改变 A 的概率，所以 P(A|B)=P(A)。',
      },
      {
        id: '5-q2',
        question: 'Var(X) 的计算式是？',
        options: ['E(X)² − E(X²)', 'E(X²) − E(X)²', 'E(X²) + E(X)²', 'E(X) − E(X²)'],
        answer: 1,
        explain: '方差等于二阶矩减去一阶矩的平方。',
      },
      {
        id: '5-q3',
        question: 'p 值的正确含义是？',
        options: [
          '原假设为真的概率',
          '原假设成立时观察到极端结果的概率',
          '备择假设为真的概率',
          '犯第二类错误的概率',
        ],
        answer: 1,
        explain: 'p 值衡量的是数据与原假设的相容程度，而不是原假设本身的概率。',
      },
    ],
  },
];

export const courseMap: Record<string, CourseMeta> = courseCatalog.reduce(
  (acc, c) => ({ ...acc, [c.id]: c }),
  {} as Record<string, CourseMeta>
);

export function getCourse(id: string): CourseMeta | undefined {
  return courseMap[id];
}
