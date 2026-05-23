import { Layout } from "./Layout";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect } from "react";

/* ═══ 通用组件 ═══ */
function Section({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

function Eq({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-4 px-5 py-3.5 border rounded-lg text-center overflow-x-auto" style={{ background: "#faf8f5", borderColor: "#e8e2d9" }}>
      <div className="font-mono text-[15px] inline-block" style={{ color: "#3d3528" }}>{children}</div>
    </div>
  );
}

function Fig({ num, caption, children }: { num: number; caption: string; children: React.ReactNode }) {
  return (
    <figure className="my-6">
      <div className="border rounded-lg overflow-hidden bg-white" style={{ borderColor: "#e8e2d9" }}>{children}</div>
      <figcaption className="mt-2 text-center text-sm" style={{ color: "#8a8078" }}>
        <span className="font-semibold" style={{ color: "#5c5347" }}>图 {num}：</span>{caption}
      </figcaption>
    </figure>
  );
}

function Arrow({ active }: { active: boolean }) {
  return (
    <motion.svg width="20" height="12" viewBox="0 0 20 12" animate={{ opacity: active ? 1 : 0.25 }}>
      <path d="M0 6 H16 M12 2 L18 6 L12 10" stroke={active ? "#3d3528" : "#d4cfc7"} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </motion.svg>
  );
}

/* ═══ 图 1：数据来源 ═══ */
function FigDataSources() {
  const [active, setActive] = useState(0);
  const sources = [
    { name: "网页文本", pct: 40, color: "#b87333", desc: "新闻、博客、论坛帖子等互联网文本，量最大但质量参差不齐，需要严格清洗。" },
    { name: "书籍", pct: 20, color: "#6b8a5e", desc: "小说、教材、专业书籍等，语言规范、逻辑连贯，是高质量语料的重要来源。" },
    { name: "百科知识", pct: 15, color: "#7a6a55", desc: "维基百科、百度百科等结构化知识，覆盖广泛领域，事实性强。" },
    { name: "学术论文", pct: 10, color: "#a0625a", desc: "arXiv、知网等学术文献，包含专业术语和严谨推理，提升模型的专业能力。" },
    { name: "对话数据", pct: 10, color: "#c49a5e", desc: "社交媒体、客服记录等对话内容，帮助模型学会日常交流的语气和方式。" },
    { name: "代码", pct: 5, color: "#8a7d6b", desc: "GitHub 等平台的开源代码，提升模型的逻辑推理和代码理解能力。" },
  ];

  const total = sources.reduce((s, d) => s + d.pct, 0);
  let acc = 0;
  const arcs = sources.map((s) => {
    const start = acc / total * 360;
    acc += s.pct;
    const end = acc / total * 360;
    return { ...s, start, end };
  });

  const describeArc = (cx: number, cy: number, r: number, startAngle: number, endAngle: number) => {
    const s = ((startAngle - 90) * Math.PI) / 180;
    const e = ((endAngle - 90) * Math.PI) / 180;
    const x1 = cx + r * Math.cos(s), y1 = cy + r * Math.sin(s);
    const x2 = cx + r * Math.cos(e), y2 = cy + r * Math.sin(e);
    const large = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
  };

  return (
    <div className="p-5">
      <div className="flex flex-col md:flex-row items-center gap-6">
        {/* Pie chart */}
        <svg width="200" height="200" viewBox="0 0 200 200" className="shrink-0">
          {arcs.map((a, i) => (
            <path
              key={i}
              d={describeArc(100, 100, 80, a.start, a.end)}
              fill={a.color}
              opacity={active === i ? 1 : 0.35}
              stroke="white"
              strokeWidth="2"
              style={{ cursor: "pointer", transition: "opacity 0.3s" }}
              onClick={() => setActive(i)}
            />
          ))}
          <circle cx="100" cy="100" r="40" fill="white" />
          <text x="100" y="96" textAnchor="middle" fontSize="12" fontWeight="bold" fill="#3d3528">训练数据</text>
          <text x="100" y="112" textAnchor="middle" fontSize="10" fill="#b0a898">{sources[active].pct}%</text>
        </svg>

        {/* Legend + detail */}
        <div className="flex-1 min-w-0">
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {sources.map((s, i) => (
              <button
                key={i}
                onClick={() => setActive(i)}
                className="flex items-center gap-2 px-2 py-1 rounded text-left text-xs transition-all"
                style={active === i ? { background: "#faf8f5" } : {}}
              >
                <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ background: s.color, opacity: active === i ? 1 : 0.4 }} />
                <span style={{ color: active === i ? "#3d3528" : "#b0a898" }}>{s.name}</span>
                <span className="ml-auto font-mono" style={{ color: active === i ? "#b87333" : "#d4cfc7" }}>{s.pct}%</span>
              </button>
            ))}
          </div>
          <AnimatePresence mode="wait">
            <motion.div
              key={active}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-xs leading-relaxed px-3 py-2.5 rounded-lg"
              style={{ background: "#faf8f5", color: "#5c5347", border: "1px solid #e8e2d9" }}
            >
              {sources[active].desc}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
      <div className="text-center text-[10px] mt-3" style={{ color: "#b0a898" }}>点击不同数据来源查看详细说明</div>
    </div>
  );
}

/* ═══ 图 2：分词过程 ═══ */
function FigTokenize() {
  const sentences = [
    { text: "今天天气真不错", tokens: ["今天", "天气", "真", "不错"] },
    { text: "人工智能改变世界", tokens: ["人工", "智能", "改变", "世界"] },
    { text: "我喜欢用Transformer", tokens: ["我", "喜欢", "用", "Trans", "former"] },
    { text: "ChatGPT太好用了", tokens: ["Chat", "G", "PT", "太", "好用", "了"] },
  ];
  const [active, setActive] = useState(0);
  const [showTokens, setShowTokens] = useState(false);

  useEffect(() => {
    setShowTokens(false);
    const t = setTimeout(() => setShowTokens(true), 200);
    return () => clearTimeout(t);
  }, [active]);

  const s = sentences[active];

  return (
    <div className="p-5">
      {/* Sentence selector */}
      <div className="flex flex-wrap gap-2 mb-4">
        {sentences.map((s, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className="px-3 py-1.5 rounded-md text-xs border transition-all"
            style={active === i ? { borderColor: "#3d3528", background: "#3d3528", color: "#fff" } : { borderColor: "#e8e2d9", color: "#8a8078" }}
          >
            {s.text}
          </button>
        ))}
      </div>

      {/* Original sentence */}
      <div className="mb-3">
        <div className="text-[10px] tracking-wider mb-1.5 font-medium" style={{ color: "#b0a898" }}>原始文本</div>
        <div className="text-base font-medium" style={{ color: "#3d3528" }}>{s.text}</div>
      </div>

      {/* Arrow */}
      <div className="flex justify-center my-2">
        <svg width="16" height="20" viewBox="0 0 16 20"><path d="M8 0 V16 M4 13 L8 18 L12 13" stroke="#b0a898" strokeWidth="1.2" fill="none" /></svg>
      </div>

      {/* Tokens */}
      <div>
        <div className="text-[10px] tracking-wider mb-1.5 font-medium" style={{ color: "#b0a898" }}>分词结果（Token）</div>
        <div className="flex flex-wrap gap-1.5">
          {s.tokens.map((t, i) => (
            <motion.span
              key={`${active}-${i}`}
              initial={{ opacity: 0, scale: 0.8, y: 4 }}
              animate={{ opacity: showTokens ? 1 : 0, scale: showTokens ? 1 : 0.8, y: showTokens ? 0 : 4 }}
              transition={{ delay: i * 0.08, duration: 0.25 }}
              className="px-3 py-1.5 rounded-md text-sm font-mono border"
              style={{ background: "#faf8f5", borderColor: "#e8e2d9", color: "#3d3528" }}
            >
              {t}
            </motion.span>
          ))}
        </div>
        <div className="mt-2 text-[10px]" style={{ color: "#b0a898" }}>
          共 {s.tokens.length} 个 token
        </div>
      </div>

      <div className="text-center text-[10px] mt-3" style={{ color: "#b0a898" }}>
        切换不同句子，观察分词效果——英文按子词切分，中文通常按词或字切分
      </div>
    </div>
  );
}

/* ═══ 图 3：Next Token Prediction ═══ */
function FigNextToken() {
  const [step, setStep] = useState(0);
  const sequence = [
    { input: "<开始>", target: "今", prob: 0.82 },
    { input: "今天", target: "天", prob: 0.91 },
    { input: "今天天", target: "气", prob: 0.88 },
    { input: "今天天气", target: "真", prob: 0.75 },
    { input: "今天天气真", target: "不", prob: 0.86 },
    { input: "今天天气真不", target: "错", prob: 0.93 },
    { input: "今天天气真不错", target: "<结束>", prob: 0.79 },
  ];

  const s = sequence[step];
  const prev = () => setStep((p) => Math.max(0, p - 1));
  const next = () => setStep((p) => Math.min(sequence.length - 1, p + 1));

  return (
    <div className="p-5">
      {/* Progress dots */}
      <div className="flex items-center justify-center gap-1 mb-4">
        {sequence.map((_, i) => (
          <button
            key={i}
            onClick={() => setStep(i)}
            className="rounded-full transition-all duration-300"
            style={{
              width: i === step ? 18 : 5,
              height: 5,
              background: i === step ? "#b87333" : i < step ? "#b8733360" : "#e8e2d9",
            }}
          />
        ))}
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className="text-center mb-4"
        >
          {/* Context */}
          <div className="text-[10px] tracking-wider mb-2" style={{ color: "#b0a898" }}>已有的文本</div>
          <div className="flex items-center justify-center gap-1 flex-wrap mb-3">
            {step === 0 ? (
              <span className="px-2 py-1 rounded text-xs font-mono" style={{ background: "#f0ece6", color: "#b0a898" }}>&lt;开始&gt;</span>
            ) : (
              sequence.slice(0, step).map((_, i) => (
                <span key={i} className="px-2 py-1 rounded text-xs font-mono" style={{ background: "#f0ece6", color: "#5c5347" }}>
                  {sequence[i].target === "<结束>" ? "" : sequence[i].target}
                </span>
              ))
            )}
            <motion.span
              className="px-2 py-1 rounded text-xs font-mono"
              style={{ background: "#b87333", color: "#fff" }}
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              ?
            </motion.span>
          </div>

          {/* Prediction */}
          <div className="text-[10px] tracking-wider mb-2" style={{ color: "#b0a898" }}>模型预测下一个词</div>
          <div className="inline-flex items-center gap-3 px-4 py-3 rounded-xl border" style={{ background: "#faf8f5", borderColor: "#e8e2d9" }}>
            <span className="text-lg font-bold" style={{ color: "#3d3528" }}>{s.target}</span>
            <div className="text-left">
              <div className="text-[10px]" style={{ color: "#b0a898" }}>置信度</div>
              <div className="flex items-center gap-2">
                <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: "#f0ece6" }}>
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: "#b87333" }}
                    initial={false}
                    animate={{ width: `${s.prob * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                <span className="text-xs font-mono" style={{ color: "#b87333" }}>{(s.prob * 100).toFixed(0)}%</span>
              </div>
            </div>
          </div>

          <div className="mt-2 text-[10px]" style={{ color: "#b0a898" }}>
            步骤 {step + 1} / {sequence.length}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={prev}
          disabled={step === 0}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{ borderColor: "#e8e2d9", color: "#5c5347" }}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M8.5 3L5 7L8.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          上一步
        </button>
        {step < sequence.length - 1 ? (
          <button
            onClick={next}
            className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-medium text-white transition-all"
            style={{ background: "#b87333" }}
          >
            下一步
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5.5 3L9 7L5.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        ) : (
          <button
            onClick={() => setStep(0)}
            className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-medium text-white transition-all"
            style={{ background: "#6b8a5e" }}
          >
            重新观看
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7a5 5 0 019.33-2.5M12 7a5 5 0 01-9.33 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M11 2v3h-3M3 12V9h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        )}
      </div>
    </div>
  );
}

/* ═══ 图 4：训练损失曲线 ═══ */
function FigLossCurve() {
  const [hoverIdx, setHoverIdx] = useState(-1);
  const svgRef = useRef<SVGSVGElement>(null);

  const points = [
    { epoch: 0, loss: 10.8, label: "初始状态" },
    { epoch: 500, loss: 6.2, label: "快速下降" },
    { epoch: 2000, loss: 3.5, label: "稳步学习" },
    { epoch: 5000, loss: 2.1, label: "渐入佳境" },
    { epoch: 10000, loss: 1.4, label: "趋于稳定" },
    { epoch: 20000, loss: 1.05, label: "接近收敛" },
    { epoch: 50000, loss: 0.82, label: "充分训练" },
  ];

  const W = 400, H = 200, pad = 40;
  const maxLoss = 12, maxEpoch = 55000;
  const scaleX = (e: number) => pad + (e / maxEpoch) * (W - pad - 20);
  const scaleY = (l: number) => H - pad - (l / maxLoss) * (H - pad - 20);

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"} ${scaleX(p.epoch)} ${scaleY(p.loss)}`).join(" ");

  const handleMove = (e: React.PointerEvent) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;
    let closest = 0, minD = Infinity;
    points.forEach((p, i) => {
      const d = Math.abs(scaleX(p.epoch) - x);
      if (d < minD) { minD = d; closest = i; }
    });
    setHoverIdx(closest);
  };

  const h = hoverIdx >= 0 ? points[hoverIdx] : null;

  return (
    <div className="p-5">
      <svg
        ref={svgRef}
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        style={{ height: 200 }}
        onPointerMove={handleMove}
        onPointerLeave={() => setHoverIdx(-1)}
      >
        {/* Grid */}
        {[0, 3, 6, 9, 12].map((v) => (
          <g key={v}>
            <line x1={pad} y1={scaleY(v)} x2={W - 20} y2={scaleY(v)} stroke="#e8e2d9" strokeWidth="0.5" />
            <text x={pad - 4} y={scaleY(v) + 3} textAnchor="end" fontSize="8" fill="#b0a898">{v}</text>
          </g>
        ))}
        {[0, 10000, 20000, 30000, 40000, 50000].map((e) => (
          <g key={e}>
            <line x1={scaleX(e)} y1={scaleY(0)} x2={scaleX(e)} y2={scaleY(maxLoss)} stroke="#e8e2d9" strokeWidth="0.5" />
            <text x={scaleX(e)} y={H - pad + 14} textAnchor="middle" fontSize="8" fill="#b0a898">{(e / 1000)}k</text>
          </g>
        ))}

        {/* Axes labels */}
        <text x={W / 2} y={H - 2} textAnchor="middle" fontSize="9" fill="#b0a898">训练步数</text>
        <text x={6} y={H / 2} textAnchor="middle" fontSize="9" fill="#b0a898" transform={`rotate(-90, 6, ${H / 2})`}>损失</text>

        {/* Curve */}
        <path d={linePath} fill="none" stroke="#b87333" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Points */}
        {points.map((p, i) => (
          <circle
            key={i}
            cx={scaleX(p.epoch)}
            cy={scaleY(p.loss)}
            r={hoverIdx === i ? 5 : 3}
            fill={hoverIdx === i ? "#b87333" : "#d4cfc7"}
            stroke={hoverIdx === i ? "#b87333" : "none"}
            strokeWidth={hoverIdx === i ? 2 : 0}
            style={{ transition: "r 0.2s, fill 0.2s" }}
          />
        ))}

        {/* Hover line */}
        {h && (
          <>
            <line x1={scaleX(h.epoch)} y1={scaleY(h.loss)} x2={scaleX(h.epoch)} y2={scaleY(0)} stroke="#b87333" strokeWidth="0.8" strokeDasharray="3 2" opacity="0.5" />
            <rect x={scaleX(h.epoch) - 32} y={scaleY(h.loss) - 28} width="64" height="20" rx="4" fill="white" stroke="#e8e2d9" strokeWidth="0.8" />
            <text x={scaleX(h.epoch)} y={scaleY(h.loss) - 14} textAnchor="middle" fontSize="9" fontWeight="bold" fill="#3d3528">{h.loss.toFixed(2)}</text>
          </>
        )}
      </svg>

      {/* Hover info */}
      <AnimatePresence mode="wait">
        {h && (
          <motion.div
            key={hoverIdx}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-2 px-4 py-2 rounded-lg text-xs flex items-center gap-3"
            style={{ background: "#faf8f5", border: "1px solid #e8e2d9", color: "#5c5347" }}
          >
            <span className="font-mono" style={{ color: "#b87333" }}>Step {h.epoch.toLocaleString()}</span>
            <span>损失: <strong>{h.loss.toFixed(2)}</strong></span>
            <span style={{ color: "#b0a898" }}>{h.label}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="text-center text-[10px] mt-2" style={{ color: "#b0a898" }}>鼠标悬停查看各阶段的损失值</div>
    </div>
  );
}

/* ═══ 图 5：缩放定律 ═══ */
function FigScaling() {
  const [active, setActive] = useState(0);
  const metrics = [
    {
      name: "困惑度",
      desc: "困惑度（Perplexity）越低，模型对下一个词的预测越准确。随着模型参数增加，困惑度持续下降。",
      data: [
        { x: 1e7, y: 45, label: "10M" },
        { x: 1e8, y: 28, label: "100M" },
        { x: 1e9, y: 16, label: "1B" },
        { x: 1e10, y: 10, label: "10B" },
        { x: 1e11, y: 7, label: "100B" },
      ],
      color: "#b87333",
    },
    {
      name: "任务准确率",
      desc: "在各类基准任务上的平均准确率。模型越大，理解和推理能力越强。",
      data: [
        { x: 1e7, y: 32, label: "10M" },
        { x: 1e8, y: 45, label: "100M" },
        { x: 1e9, y: 62, label: "1B" },
        { x: 1e10, y: 76, label: "10B" },
        { x: 1e11, y: 85, label: "100B" },
      ],
      color: "#6b8a5e",
    },
  ];

  const m = metrics[active];
  const W = 400, H = 200, pad = 45;
  const logMin = 7, logMax = 11;
  const scaleX = (v: number) => pad + ((Math.log10(v) - logMin) / (logMax - logMin)) * (W - pad - 20);
  const scaleY = (v: number, maxV: number) => H - pad - (v / maxV) * (H - pad - 20);
  const maxY = active === 0 ? 50 : 100;
  const yLabel = active === 0 ? "困惑度" : "准确率 (%)";

  const linePath = m.data.map((p, i) => `${i === 0 ? "M" : "L"} ${scaleX(p.x)} ${scaleY(p.y, maxY)}`).join(" ");

  return (
    <div className="p-5">
      {/* Metric selector */}
      <div className="flex gap-2 mb-4">
        {metrics.map((mt, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className="px-3 py-1.5 rounded-md text-xs border transition-all"
            style={active === i ? { borderColor: mt.color, background: mt.color + "10", color: mt.color } : { borderColor: "#e8e2d9", color: "#b0a898" }}
          >
            {mt.name}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ height: 200 }}>
            {/* Grid */}
            {m.data.map((p) => (
              <g key={p.label}>
                <line x1={scaleX(p.x)} y1={scaleY(0, maxY)} x2={scaleX(p.x)} y2={scaleY(maxY, maxY)} stroke="#e8e2d9" strokeWidth="0.5" />
                <text x={scaleX(p.x)} y={H - pad + 14} textAnchor="middle" fontSize="8" fill="#b0a898">{p.label}</text>
              </g>
            ))}
            {[0, active === 0 ? 25 : 50, active === 0 ? 50 : 100].map((v) => (
              <g key={v}>
                <line x1={pad} y1={scaleY(v, maxY)} x2={W - 20} y2={scaleY(v, maxY)} stroke="#e8e2d9" strokeWidth="0.5" />
                <text x={pad - 4} y={scaleY(v, maxY) + 3} textAnchor="end" fontSize="8" fill="#b0a898">{v}</text>
              </g>
            ))}

            {/* Axis labels */}
            <text x={W / 2} y={H - 2} textAnchor="middle" fontSize="9" fill="#b0a898">模型参数量（对数坐标）</text>
            <text x={6} y={H / 2} textAnchor="middle" fontSize="9" fill="#b0a898" transform={`rotate(-90, 6, ${H / 2})`}>{yLabel}</text>

            {/* Curve */}
            <path d={linePath} fill="none" stroke={m.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

            {/* Points */}
            {m.data.map((p, i) => (
              <g key={i}>
                <circle cx={scaleX(p.x)} cy={scaleY(p.y, maxY)} r="4" fill={m.color} />
                <text x={scaleX(p.x)} y={scaleY(p.y, maxY) - 8} textAnchor="middle" fontSize="8" fontWeight="bold" fill="#3d3528">{active === 0 ? p.y.toFixed(0) : `${p.y}%`}</text>
              </g>
            ))}
          </svg>

          <div className="mt-2 text-xs leading-relaxed px-2" style={{ color: "#5c5347" }}>
            {m.desc}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════
   正文
   ═══════════════════════════════════════ */
export function Pretraining() {
  return (
    <Layout>
      <article className="max-w-none">

        {/* 标题 */}
        <Section>
          <header className="mb-10 pb-8" style={{ borderBottom: "1px solid #e8e2d9" }}>
            <h1 className="text-3xl font-bold leading-tight mb-2" style={{ color: "#1a1714" }}>
              预训练：让模型学会语言
            </h1>
            <p className="text-sm" style={{ color: "#b0a898" }}>从零开始，用海量文本教会 AI 理解和使用人类语言</p>
          </header>
        </Section>

        {/* 一、预训练是什么 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>一、预训练是什么？</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                想象一个婴儿学说话的过程：他不会一开始就学语法书，而是<strong>先大量地听</strong>——听父母说话、听电视、听周围的一切。听了几年之后，他自然而然就学会了词汇、语法、甚至常识。
              </p>
              <p>
                <strong>预训练</strong>就是 AI 的"大量听"的过程。我们把互联网上的海量文本喂给模型，让它通过<strong>预测下一个词</strong>的方式，自己学会语言的规律。这个过程不需要人工标注数据——文本本身就是教材。
              </p>
              <p>
                预训练完成之后，模型就具备了基本的语言能力：它知道"猫"和"鱼"有关系，知道"因为"后面通常跟原因，知道 1+1=2。但它还不会很好地听从指令——这一步需要后续的微调来完成。
              </p>
            </div>
          </section>
        </Section>

        {/* 二、训练数据 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>二、训练数据：模型的"教科书"</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                预训练的效果很大程度上取决于数据的质量和多样性。就像一个学生如果只看漫画书，他的知识面就会很窄；如果广泛阅读文学、科学、历史，他的理解力就会更强。
              </p>
              <p>
                训练数据通常来自多个来源，每种来源有不同的特点和作用：
              </p>
            </div>

            <Fig num={1} caption="训练数据来源分布。点击不同来源查看详细说明。">
              <FigDataSources />
            </Fig>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                <strong>数据清洗</strong>是预训练前必不可少的步骤。原始网页文本包含大量垃圾内容：广告、重复文字、乱码、个人信息等。需要经过多道过滤工序，就像淘金一样——从大量沙子里筛出金子。
              </p>
            </div>
          </section>
        </Section>

        {/* 三、分词 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>三、分词：把文字变成数字</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                模型不认识文字，它只认识数字。所以第一步是把文本切成一个个小块，叫做<strong>词元（token）</strong>，然后给每个词元编一个号。
              </p>
              <p>
                怎么切？最常用的方法是 <strong>BPE（Byte Pair Encoding）</strong>。它的思路很简单：统计大量文本中哪些字符组合出现得最频繁，把它们合并成一个 token。比如"今天"在中文里经常一起出现，就把它当成一个整体；而"Transformer"太长了，就切成"Trans"和"former"两块。
              </p>
            </div>

            <Fig num={2} caption="分词示例。切换不同句子，观察分词效果。">
              <FigTokenize />
            </Fig>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                词表大小是一个重要的设计选择。词表太小，每个词要切成很多块，序列变长，处理效率低；词表太大，稀有词学不好。通常在 32K 到 100K 之间找平衡。
              </p>
            </div>
          </section>
        </Section>

        {/* 四、语言建模目标 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>四、语言建模：预测下一个词</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                预训练的核心任务非常简单：<strong>给定前面的词，预测下一个词是什么</strong>。这叫做"自回归语言建模"（Autoregressive Language Modeling）。
              </p>
              <p>
                比如给模型看"今天天气"，它应该预测出"真"；看到"今天天气真"，应该预测出"不"；看到"今天天气真不"，应该预测出"错"。每预测对一次，模型就对语言多了一分理解。
              </p>
            </div>

            <Eq>P(tokenₜ | token₁, token₂, ..., tokenₜ₋₁)</Eq>

            <Fig num={3} caption="逐词预测过程。点击「下一步」观察模型如何一步步生成整句话。">
              <FigNextToken />
            </Fig>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                为什么这么简单的任务就能让模型学会语言？因为要准确预测下一个词，模型必须理解上下文。要预测"因为"后面的词，它得知道前面说了什么；要预测一个代词指代谁，它得理解整个段落的关系。
              </p>
              <p>
                这就像做完形填空——表面上只是填一个词，实际上需要理解整篇文章。
              </p>
            </div>
          </section>
        </Section>

        {/* 五、训练过程 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>五、训练过程：怎么从"不会"到"会"？</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                训练的本质是一个<strong>不断试错、不断改进</strong>的过程。每一步包含四个阶段：
              </p>
            </div>

            <div className="my-6 flex items-center justify-center gap-2 overflow-x-auto py-2">
              {[
                { label: "前向传播", desc: "算预测", color: "#b87333" },
                { label: "计算损失", desc: "看差多远", color: "#a0625a" },
                { label: "反向传播", desc: "算梯度", color: "#7a6a55" },
                { label: "更新参数", desc: "改进模型", color: "#6b8a5e" },
              ].map((n, i) => (
                <motion.div key={i} className="flex items-center gap-2">
                  <motion.div
                    className="rounded-md px-3 py-2.5 text-center border bg-white min-w-[76px]"
                    style={{ borderColor: "#e8e2d9" }}
                    animate={{ borderColor: ["#e8e2d9", n.color, "#e8e2d9"] }}
                    transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.5 }}
                  >
                    <div className="text-[11px] font-bold" style={{ color: "#3d3528" }}>{n.label}</div>
                    <div className="text-[9px] mt-0.5" style={{ color: "#b0a898" }}>{n.desc}</div>
                  </motion.div>
                  {i < 3 && <Arrow active />}
                </motion.div>
              ))}
            </div>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                <strong>前向传播</strong>：把一段文本输入模型，模型算出它对下一个词的预测。
              </p>
              <p>
                <strong>计算损失</strong>：把模型的预测和真正的下一个词做对比。差距越大，损失越高。用的数学工具叫<strong>交叉熵损失</strong>（Cross-Entropy Loss）。
              </p>
              <p>
                <strong>反向传播</strong>：从损失出发，反向计算每个参数对误差的"贡献"（梯度）。这一步用到了微积分的链式法则。
              </p>
              <p>
                <strong>更新参数</strong>：根据梯度方向，微调模型的所有参数，让下一次预测更准一点。
              </p>
              <p>
                这四步循环执行<strong>几十万到几百万次</strong>，模型就从"完全不懂语言"变成了"能流畅地预测下一个词"。
              </p>
            </div>
          </section>
        </Section>

        {/* 六、优化器与学习率 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>六、优化器与学习率</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                更新参数的时候，<strong>每次调多少</strong>很重要。调太多了，模型会来回震荡，学不好；调太少了，学得太慢，浪费算力。这个"调多少"的尺度就叫<strong>学习率（Learning Rate）</strong>。
              </p>
              <p>
                最常用的优化器是 <strong>Adam</strong>，它能自动为每个参数调整合适的学习率。你可以把它想象成一个有经验的教练：对进步快的参数大胆一点，对进步慢的参数耐心一点。
              </p>
            </div>

            <Eq>θₜ₊₁ = θₜ - lr · mₜ / (√vₜ + ε)</Eq>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                学习率在训练过程中不是固定的，通常遵循一个<strong>先升后降</strong>的曲线：
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>预热阶段</strong>（Warmup）：训练刚开始时，学习率从小慢慢增大。因为模型的参数还是随机的，一开始就用大学习率会导致训练不稳定。</li>
                <li><strong>衰减阶段</strong>（Decay）：学习率达到峰值后，逐渐减小。让模型在后期"精雕细琢"，找到更好的解。</li>
              </ul>
            </div>

            {/* Learning rate curve */}
            <div className="my-4 border rounded-lg p-4" style={{ borderColor: "#e8e2d9", background: "#faf8f5" }}>
              <svg width="100%" viewBox="0 0 400 120" style={{ height: 120 }}>
                <defs>
                  <linearGradient id="lrGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#b87333" stopOpacity="0.1" />
                    <stop offset="20%" stopColor="#b87333" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#b87333" stopOpacity="0.05" />
                  </linearGradient>
                </defs>
                {/* Grid */}
                <line x1="40" y1="100" x2="380" y2="100" stroke="#e8e2d9" strokeWidth="0.5" />
                <line x1="40" y1="20" x2="40" y2="100" stroke="#e8e2d9" strokeWidth="0.5" />
                {/* Curve */}
                <path
                  d="M 40 95 Q 80 95 100 25 L 120 25 Q 200 25 300 60 Q 340 75 380 85"
                  fill="none" stroke="#b87333" strokeWidth="2" strokeLinecap="round"
                />
                <path
                  d="M 40 95 Q 80 95 100 25 L 120 25 Q 200 25 300 60 Q 340 75 380 85 L 380 100 L 40 100 Z"
                  fill="url(#lrGrad)"
                />
                {/* Labels */}
                <text x="70" y="112" textAnchor="middle" fontSize="8" fill="#b0a898">预热</text>
                <text x="240" y="112" textAnchor="middle" fontSize="8" fill="#b0a898">衰减</text>
                <text x="25" y="25" textAnchor="end" fontSize="8" fill="#b0a898">lr</text>
                <text x="210" y="112" textAnchor="middle" fontSize="9" fill="#5c5347">训练步数 →</text>
                {/* Peak marker */}
                <circle cx="110" cy="25" r="3" fill="#b87333" />
                <text x="110" y="18" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#b87333">峰值</text>
              </svg>
            </div>
          </section>
        </Section>

        {/* 七、两阶段预训练 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>七、两阶段预训练</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                一次预训练可能不够。很多现代模型采用<strong>两阶段</strong>的策略，就像学生的两个学习阶段：
              </p>
            </div>

            {/* Two-stage diagram */}
            <div className="my-6 grid md:grid-cols-2 gap-4">
              {[
                {
                  stage: "第一阶段",
                  title: "大规模语言建模",
                  icon: "📚",
                  items: [
                    "海量互联网文本（万亿 token 级别）",
                    "学会词汇、语法、常识",
                    "建立广泛的语言基础",
                    "计算量最大、耗时最长",
                  ],
                  color: "#b87333",
                },
                {
                  stage: "第二阶段",
                  title: "高质量数据继续训练",
                  icon: "🎯",
                  items: [
                    "精选的高质量文本",
                    "强化知识、逻辑、推理能力",
                    "提升模型的精确度",
                    "数据量较小但质量更高",
                  ],
                  color: "#6b8a5e",
                },
              ].map((s, i) => (
                <div key={i} className="border rounded-xl p-5" style={{ borderColor: s.color + "30", background: `linear-gradient(135deg, ${s.color}03, ${s.color}08)` }}>
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-xl">{s.icon}</span>
                    <div>
                      <div className="text-[10px] font-semibold tracking-wider" style={{ color: s.color }}>{s.stage}</div>
                      <div className="text-sm font-bold" style={{ color: "#3d3528" }}>{s.title}</div>
                    </div>
                  </div>
                  <ul className="space-y-1.5">
                    {s.items.map((item, j) => (
                      <li key={j} className="flex items-start gap-2 text-xs" style={{ color: "#5c5347" }}>
                        <span className="mt-1 w-1.5 h-1.5 rounded-full shrink-0" style={{ background: s.color }} />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                为什么要分两阶段？因为<strong>数据的质量和配比很重要</strong>。第一阶段追求广度——让模型什么都见过；第二阶段追求深度——让模型把知识学精。就像一个人先博览群书，再精读经典。
              </p>
              <p>
                第二阶段还有一个重要作用：调整数据配比。互联网上某类文本特别多（比如新闻），另一类特别少（比如数学推理）。第二阶段可以通过增加稀缺类型的比例，让模型各方面能力更均衡。
              </p>
            </div>
          </section>
        </Section>

        {/* 八、缩放定律 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>八、缩放定律：越大越好</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                研究发现，模型的性能和三个因素之间存在一个非常稳定的规律，叫做<strong>缩放定律（Scaling Law）</strong>：
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>模型参数量</strong>越大，性能越好</li>
                <li><strong>训练数据量</strong>越多，性能越好</li>
                <li><strong>训练算力</strong>越强，性能越好</li>
              </ul>
              <p>
                而且这三者之间是对数关系——参数量翻 10 倍，性能提升是一个稳定的量。这就是为什么 AI 公司在不断训练更大的模型：因为缩放定律告诉我们，投入更多资源，效果一定会更好。
              </p>
            </div>

            <Fig num={5} caption="缩放定律。切换不同指标，观察模型规模和性能的关系。">
              <FigScaling />
            </Fig>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                但"越大越好"也有极限。当模型大到一定程度后，继续增大的收益会递减。而且模型越大，训练和推理的成本越高。所以在实际应用中，需要在<strong>性能和成本之间找平衡</strong>。
              </p>
            </div>
          </section>
        </Section>

        {/* 九、总结 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>总结</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                预训练是 AI 语言模型的"打基础"阶段。核心思想可以用一句话概括：<strong>用海量文本，通过预测下一个词的方式，让模型自己学会语言的规律</strong>。
              </p>
              <p>关键要点：</p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>数据为王</strong>——数据的质量和多样性决定了模型的上限</li>
                <li><strong>分词</strong>——把文本切成 token，是模型处理语言的第一步</li>
                <li><strong>Next Token Prediction</strong>——看似简单，却能让模型学会深层语言理解</li>
                <li><strong>优化器和学习率</strong>——Adam + 预热衰减策略，让训练稳定高效</li>
                <li><strong>两阶段训练</strong>——先广度后深度，先博览后精读</li>
                <li><strong>缩放定律</strong>——更多参数、更多数据、更多算力 = 更好的性能</li>
              </ul>
              <p>
                理解了预训练，你就理解了 AI 语言模型的第一步是怎么走出来的。接下来的微调和对齐，则是把一个"博学但不会聊天的学者"变成"既博学又会说话的助手"的过程。
              </p>
            </div>
          </section>
        </Section>

      </article>
    </Layout>
  );
}
