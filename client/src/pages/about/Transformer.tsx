import { Layout } from "./Layout";
import { motion, AnimatePresence } from "framer-motion";
import { useRef, useState, useEffect, useCallback } from "react";

function FadeIn({ children, className = "" }: { children: React.ReactNode; className?: string; delay?: number }) {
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

function Ref({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <div className="flex gap-2 text-sm" style={{ color: "#5c5347" }}>
      <span className="font-mono shrink-0" style={{ color: "#b0a898" }}>[{n}]</span>
      <span>{children}</span>
    </div>
  );
}

/* ═══ 图 1：自注意力权重 ═══ */
function FigAttention() {
  const words = ["猫", "喜欢", "吃", "鱼", "因为", "鲜美"];
  const [active, setActive] = useState(1);
  const weights: Record<number, number[]> = {
    0: [0.45, 0.22, 0.08, 0.12, 0.05, 0.08],
    1: [0.30, 0.28, 0.15, 0.18, 0.04, 0.05],
    2: [0.10, 0.18, 0.35, 0.28, 0.04, 0.05],
    3: [0.08, 0.12, 0.30, 0.35, 0.05, 0.10],
    4: [0.04, 0.06, 0.05, 0.10, 0.12, 0.63],
    5: [0.05, 0.08, 0.06, 0.55, 0.15, 0.11],
  };
  return (
    <div className="p-5">
      <div className="flex justify-center gap-1.5 mb-5">
        {words.map((w, i) => (
          <button key={i} onClick={() => setActive(i)} className="px-3 py-1.5 rounded-md text-sm transition-all border" style={i === active ? { borderColor: "#3d3528", background: "#3d3528", color: "#fff" } : { borderColor: "#e8e2d9", background: "#fff", color: "#8a8078" }}>
            {w}
          </button>
        ))}
      </div>
      <div className="flex justify-center gap-1.5 mb-3">
        {words.map((w, j) => {
          const wt = weights[active][j];
          return (
            <div key={j} className="flex flex-col items-center gap-1 w-14">
              <div className="text-[11px]" style={{ color: "#8a8078" }}>{w}</div>
              <div className="w-full h-16 rounded border flex items-end p-0.5 overflow-hidden" style={{ background: "#faf8f5", borderColor: "#f0ece6" }}>
                <motion.div className="w-full rounded-sm" style={{ background: wt >= 0.3 ? "#3d3528" : wt >= 0.15 ? "#8a7d6b" : "#d4cfc7" }} initial={false} animate={{ height: `${wt * 100}%` }} transition={{ duration: 0.3 }} />
              </div>
              <motion.span className="text-[10px] font-mono" style={{ color: "#8a8078" }} key={`${active}-${j}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>{wt.toFixed(2)}</motion.span>
            </div>
          );
        })}
      </div>
      <div className="text-center text-xs mt-2" style={{ color: "#b0a898" }}>点击任意词查看它最关注哪些词</div>
    </div>
  );
}

/* ═══ 图 2：QKV 管线 ═══ */
function FigQKV() {
  const [step, setStep] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setStep((p) => (p + 1) % 4), 2000);
    return () => clearInterval(t);
  }, []);
  const stages = [
    { label: "输入", desc: "每个词先变成一串数字（向量）" },
    { label: "生成 Q、K、V", desc: "每个词分别算出三个身份：我在找什么、我能提供什么、我的内容是什么" },
    { label: "计算相关度", desc: "用 Q 和 K 算出每两个词之间的相关程度" },
    { label: "加权汇总", desc: "按相关度把所有词的信息混合起来" },
  ];
  return (
    <div className="p-5">
      <div className="flex items-center justify-center gap-2 flex-wrap mb-4">
        {["猫", "喜欢"].map((w, i) => (
          <motion.div key={i} className="px-3 py-2 rounded-md text-sm" style={{ background: "#faf8f5", border: "1px solid #e8e2d9", color: "#5c5347" }} animate={step === 0 ? { borderColor: "#3d3528" } : { borderColor: "#e8e2d9" }}>{w}</motion.div>
        ))}
        <Arrow active={step >= 1} />
        {[
          { label: "W_Q → Q", color: "#3d3528" },
          { label: "W_K → K", color: "#8a7d6b" },
          { label: "W_V → V", color: "#b0a898" },
        ].map((m, i) => (
          <motion.div key={i} className="px-2.5 py-1.5 rounded-md text-xs font-mono border bg-white" animate={step === 1 ? { borderColor: m.color, color: m.color } : { borderColor: "#e8e2d9", color: "#b0a898" }}>{m.label}</motion.div>
        ))}
        <Arrow active={step >= 2} />
        <motion.div className="px-3 py-2 rounded-md border bg-white text-center text-xs" animate={step === 2 ? { borderColor: "#3d3528" } : { borderColor: "#e8e2d9" }}>
          <div className="font-mono" style={{ color: "#5c5347" }}>Q × Kᵀ</div>
          <div className="text-[9px]" style={{ color: "#b0a898" }}>Softmax</div>
        </motion.div>
        <Arrow active={step >= 3} />
        <motion.div className="px-3 py-2 rounded-md border bg-white text-sm" style={{ color: "#5c5347" }} animate={step === 3 ? { borderColor: "#3d3528" } : { borderColor: "#e8e2d9" }}>输出</motion.div>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center">
          <span className="text-xs font-semibold" style={{ color: "#3d3528" }}>步骤 {step + 1}：{stages[step].label}</span>
          <span className="text-xs ml-2" style={{ color: "#b0a898" }}>— {stages[step].desc}</span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ═══ 图 3：编码器-解码器流程 ═══ */
function FigPipeline() {
  const [phase, setPhase] = useState(0);
  const [gen, setGen] = useState(0);
  const src = ["我", "爱", "你"];
  const tgt = ["I", "love", "you"];
  const run = useCallback(() => {
    setPhase(1); setGen(0);
    setTimeout(() => setPhase(2), 1600);
    setTimeout(() => setGen(1), 2400);
    setTimeout(() => setGen(2), 3200);
    setTimeout(() => { setGen(3); setPhase(3); }, 4000);
  }, []);
  return (
    <div className="p-5">
      <div className="flex justify-end mb-4">
        <button onClick={run} className="text-xs px-3 py-1 rounded-md text-white transition-colors" style={{ background: "#3d3528" }}>运行动画</button>
      </div>
      <div className="mb-2">
        <div className="text-[10px] font-semibold tracking-wider mb-1.5" style={{ color: "#8a8078" }}>编码器（先读懂原文）</div>
        <div className="flex items-center gap-1.5 flex-wrap">
          {src.map((w, i) => (
            <motion.span key={i} className="px-2.5 py-1 rounded text-xs" style={{ background: "#f5f2ed", border: "1px solid #e8e2d9", color: "#5c5347" }} animate={phase === 1 ? { borderColor: ["#e8e2d9", "#3d3528", "#e8e2d9"] } : {}} transition={{ duration: 1, repeat: phase === 1 ? Infinity : 0, delay: i * 0.12 }}>{w}</motion.span>
          ))}
          {phase === 1 && <span className="flex gap-0.5">{[0,1,2].map(j => <motion.span key={j} className="w-1 h-1 rounded-full" style={{ background: "#b0a898" }} animate={{ opacity: [0.3,1,0.3] }} transition={{ duration: 0.6, repeat: Infinity, delay: j*0.2 }} />)}</span>}
        </div>
        {phase >= 1 && <motion.div initial={{ width: 0 }} animate={{ width: "100%" }} transition={{ duration: 1.6, ease: "linear" }} className="h-px mt-1.5" style={{ background: "#d4cfc7" }} />}
        {phase >= 2 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] mt-1" style={{ color: "#6b8a5e" }}>✓ 读完了，理解了整句话的意思</motion.div>}
      </div>
      {phase >= 2 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-1 my-2 ml-1">
          <svg width="12" height="16" viewBox="0 0 12 16"><path d="M6 0 V12 M2 9 L6 13 L10 9" stroke="#b0a898" strokeWidth="1.2" fill="none" /></svg>
          <span className="text-[10px]" style={{ color: "#b0a898" }}>把理解的结果交给解码器当参考</span>
        </motion.div>
      )}
      <div>
        <div className="text-[10px] font-semibold tracking-wider mb-1.5" style={{ color: "#8a8078" }}>解码器（再写出新句子）</div>
        <div className="flex items-center gap-1.5 flex-wrap min-h-[28px]">
          <AnimatePresence>
            {gen >= 1 && <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="px-2.5 py-1 rounded text-white text-xs" style={{ background: "#3d3528" }}>{tgt[0]}</motion.span>}
            {gen >= 2 && <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="px-2.5 py-1 rounded text-white text-xs" style={{ background: "#3d3528" }}>{tgt[1]}</motion.span>}
            {gen >= 3 && <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="px-2.5 py-1 rounded text-white text-xs" style={{ background: "#3d3528" }}>{tgt[2]}</motion.span>}
          </AnimatePresence>
          {phase === 2 && gen < 3 && <motion.span animate={{ opacity: [0.3,1,0.3] }} transition={{ duration: 0.5, repeat: Infinity }} className="w-px h-3.5" style={{ background: "#3d3528" }} />}
        </div>
        {phase === 3 && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-[10px] mt-1.5" style={{ color: "#6b8a5e" }}>✓ 翻译完成</motion.div>}
      </div>
    </div>
  );
}

/* ═══ 图 4：3D 位置编码 ═══ */
function FigPE3D() {
  const tokens = ["我", "喜欢", "学习", "人工", "智能", "技术", "因为", "它"];
  const d = 64;
  const [rotX, setRotX] = useState(-25);
  const [rotY, setRotY] = useState(35);
  const [dragging, setDragging] = useState(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const [autoRotate, setAutoRotate] = useState(true);
  const [highlight, setHighlight] = useState(-1);

  const pe = (pos: number, dim: number) => {
    const angle = pos / Math.pow(10000, (2 * Math.floor(dim / 2)) / d);
    return dim % 2 === 0 ? Math.sin(angle) : Math.cos(angle);
  };

  const points = tokens.map((t, pos) => ({
    label: t, pos,
    x: pe(pos, 0), y: pe(pos, 1), z: pe(pos, 2),
  }));

  useEffect(() => {
    if (!autoRotate || dragging) return;
    const t = setInterval(() => setRotY((p) => p + 0.4), 30);
    return () => clearInterval(t);
  }, [autoRotate, dragging]);

  const onPointerDown = (e: React.PointerEvent) => {
    setDragging(true); setAutoRotate(false);
    lastPos.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    setRotY((p) => p + (e.clientX - lastPos.current.x) * 0.4);
    setRotX((p) => Math.max(-60, Math.min(60, p - (e.clientY - lastPos.current.y) * 0.4)));
    lastPos.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = () => setDragging(false);

  const scale = 120, cx = 200, cy = 160;
  const project = (x: number, y: number, z: number) => {
    const rx = (rotX * Math.PI) / 180, ry = (rotY * Math.PI) / 180;
    const x1 = x * Math.cos(ry) - z * Math.sin(ry);
    const z1 = x * Math.sin(ry) + z * Math.cos(ry);
    const y1 = y * Math.cos(rx) - z1 * Math.sin(rx);
    const z2 = y * Math.sin(rx) + z1 * Math.cos(rx);
    const p = 4 / (4 + z2);
    return { sx: cx + x1 * scale * p, sy: cy + y1 * scale * p, depth: z2, scale: p };
  };

  const axisLen = 1.2;
  const axes = [
    { from: [-axisLen,0,0] as const, to: [axisLen,0,0] as const, label: "维度 0 (sin)", color: "#b87333" },
    { from: [0,-axisLen,0] as const, to: [0,axisLen,0] as const, label: "维度 1 (cos)", color: "#6b8a5e" },
    { from: [0,0,-axisLen] as const, to: [0,0,axisLen] as const, label: "维度 2 (sin)", color: "#7a6a55" },
  ];

  const projected = points.map((p, i) => ({ ...p, ...project(p.x, p.y, p.z), idx: i }));
  const sorted = [...projected].sort((a, b) => a.depth - b.depth);

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex gap-2">
          <button onClick={() => setAutoRotate(!autoRotate)} className="text-[10px] px-2.5 py-1 rounded border transition-all" style={autoRotate ? { background: "#3d3528", color: "#fff", borderColor: "#3d3528" } : { background: "#fff", color: "#8a8078", borderColor: "#e8e2d9" }}>
            {autoRotate ? "自动旋转中" : "自动旋转"}
          </button>
          <button onClick={() => { setRotX(-25); setRotY(35); setAutoRotate(true); }} className="text-[10px] px-2.5 py-1 rounded border bg-white transition-all" style={{ borderColor: "#e8e2d9", color: "#8a8078" }}>重置视角</button>
        </div>
        <div className="text-[10px]" style={{ color: "#b0a898" }}>拖拽旋转 · 点击词元查看坐标</div>
      </div>
      <div className="relative rounded-lg border overflow-hidden select-none" style={{ background: "#faf8f5", borderColor: "#e8e2d9", height: 320, cursor: dragging ? "grabbing" : "grab" }} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp}>
        <svg width="100%" height="100%" viewBox="0 0 400 320">
          {axes.map((ax, i) => {
            const f = project(ax.from[0], ax.from[1], ax.from[2]), t = project(ax.to[0], ax.to[1], ax.to[2]);
            return (
              <g key={i}>
                <line x1={f.sx} y1={f.sy} x2={t.sx} y2={t.sy} stroke={ax.color} strokeWidth="1" opacity="0.4" strokeDasharray="4 3" />
                <text x={t.sx} y={t.sy - 6} textAnchor="middle" fontSize="9" fill={ax.color} opacity="0.7">{ax.label}</text>
              </g>
            );
          })}
          {sorted.map((p) => {
            const isHL = highlight === p.idx;
            const r = 4 + p.scale * 3;
            const opacity = 0.4 + p.scale * 0.6;
            return (
              <g key={p.idx} onClick={() => setHighlight(highlight === p.idx ? -1 : p.idx)} style={{ cursor: "pointer" }}>
                {isHL && (
                  <>
                    <line x1={p.sx} y1={p.sy} x2={project(p.x,0,0).sx} y2={project(p.x,0,0).sy} stroke="#b87333" strokeWidth="0.8" strokeDasharray="3 2" opacity="0.6" />
                    <line x1={p.sx} y1={p.sy} x2={project(0,p.y,0).sx} y2={project(0,p.y,0).sy} stroke="#6b8a5e" strokeWidth="0.8" strokeDasharray="3 2" opacity="0.6" />
                    <line x1={p.sx} y1={p.sy} x2={project(0,0,p.z).sx} y2={project(0,0,p.z).sy} stroke="#7a6a55" strokeWidth="0.8" strokeDasharray="3 2" opacity="0.6" />
                  </>
                )}
                <ellipse cx={p.sx} cy={project(p.x,p.y,-1.2).sy} rx={r*0.6} ry={r*0.2} fill="#000" opacity={opacity*0.08} />
                <circle cx={p.sx} cy={p.sy} r={r} fill={isHL ? "#3d3528" : "#a89880"} opacity={opacity} stroke={isHL ? "#3d3528" : "none"} strokeWidth={isHL ? 2 : 0} />
                <text x={p.sx} y={p.sy - r - 5} textAnchor="middle" fontSize={isHL ? "13" : "11"} fontWeight={isHL ? "bold" : "normal"} fill={isHL ? "#3d3528" : "#5c5347"} opacity={opacity}>{p.label}</text>
                <text x={p.sx} y={p.sy + r + 11} textAnchor="middle" fontSize="8" fill="#94a3b8" opacity={opacity}>pos={p.pos}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <AnimatePresence mode="wait">
        {highlight >= 0 && (
          <motion.div key={highlight} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-3 px-4 py-2.5 rounded-lg text-xs" style={{ background: "#faf8f5", border: "1px solid #e8e2d9", color: "#5c5347" }}>
            <span className="font-bold" style={{ color: "#3d3528" }}>"{tokens[highlight]}"</span>
            <span className="ml-2" style={{ color: "#b0a898" }}>（位置 {highlight}）</span>
            <span className="ml-2">→</span>
            <span className="font-mono ml-2">PE({highlight}, 0) = {pe(highlight,0).toFixed(4)}, PE({highlight}, 1) = {pe(highlight,1).toFixed(4)}, PE({highlight}, 2) = {pe(highlight,2).toFixed(4)}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <div className="text-center text-[10px] mt-2" style={{ color: "#b0a898" }}>每个词的位置由位置编码的前三个维度决定，不同位置在空间中各占一处</div>
    </div>
  );
}

/* ═══ 图 5：多头注意力 ═══ */
function FigMultiHead() {
  const [head, setHead] = useState(0);
  const tokens = ["猫", "喜欢", "吃", "鱼"];

  // Each head has its own attention weight matrix (row = query word, col = key word)
  const heads = [
    {
      name: "语法头",
      desc: "抓住谁是主语、谁是谓语、谁是宾语",
      color: "#b87333",
      weights: [
        [0.30, 0.55, 0.05, 0.10],
        [0.40, 0.15, 0.10, 0.35],
        [0.05, 0.15, 0.20, 0.60],
        [0.08, 0.12, 0.50, 0.30],
      ],
      highlights: [[0,1,0.55],[1,0,0.40],[2,3,0.60],[3,2,0.50]],
      label: "主语→谓语→宾语",
    },
    {
      name: "语义头",
      desc: "找出意思相近或相关的词",
      color: "#6b8a5e",
      weights: [
        [0.40, 0.10, 0.05, 0.45],
        [0.10, 0.30, 0.25, 0.35],
        [0.05, 0.20, 0.35, 0.40],
        [0.40, 0.10, 0.15, 0.35],
      ],
      highlights: [[0,3,0.45],[3,0,0.40],[2,3,0.40],[3,2,0.15]],
      label: "语义相近的词互相注意",
    },
    {
      name: "位置头",
      desc: "关注离自己近的词",
      color: "#7a6a55",
      weights: [
        [0.50, 0.40, 0.05, 0.05],
        [0.35, 0.30, 0.30, 0.05],
        [0.05, 0.30, 0.35, 0.30],
        [0.05, 0.05, 0.40, 0.50],
      ],
      highlights: [[0,1,0.40],[1,0,0.35],[1,2,0.30],[2,1,0.30],[2,3,0.30],[3,2,0.40]],
      label: "相邻词之间联系最强",
    },
  ];

  const h = heads[head];
  const matrixSize = 160;
  const cellSize = matrixSize / 4;

  return (
    <div className="p-5">
      {/* Head selector */}
      <div className="flex gap-2 mb-5">
        {heads.map((hd, i) => (
          <button key={i} onClick={() => setHead(i)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium border-2 transition-all" style={{ background: head === i ? `${hd.color}0a` : "#fff", borderColor: head === i ? hd.color : "#e8e2d9", color: head === i ? hd.color : "#8a8078" }}>
            <span className="w-2.5 h-2.5 rounded-full" style={{ background: hd.color, opacity: head === i ? 1 : 0.3 }} />
            {hd.name}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Left: Attention connections diagram */}
        <div>
          <div className="text-[10px] mb-2 tracking-wider" style={{ color: "#b0a898" }}>注意力连接</div>
          <div className="rounded-xl border p-4" style={{ background: "#faf8f5", borderColor: "#e8e2d9" }}>
            {/* SVG with fixed viewBox */}
            <svg viewBox="0 0 320 180" className="w-full" style={{ height: 180 }}>
              <defs>
                <marker id={`ah-${head}`} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6" fill={h.color} opacity="0.7" />
                </marker>
              </defs>

              {/* Curved connection lines */}
              <AnimatePresence mode="wait">
                <motion.g key={head} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
                  {h.highlights.map(([from, to, weight], idx) => {
                    const x1 = 40 + from * 80;
                    const x2 = 40 + to * 80;
                    const midX = (x1 + x2) / 2;
                    const curveUp = 30 + Math.abs(from - to) * 22;
                    const lineW = 1 + weight * 3;
                    return (
                      <g key={idx}>
                        {/* Shadow */}
                        <path
                          d={`M ${x1} 130 Q ${midX} ${130 - curveUp} ${x2} 130`}
                          fill="none" stroke={h.color} strokeWidth={lineW + 2} opacity="0.08" strokeLinecap="round"
                        />
                        {/* Main line */}
                        <motion.path
                          d={`M ${x1} 130 Q ${midX} ${130 - curveUp} ${x2} 130`}
                          fill="none" stroke={h.color} strokeWidth={lineW}
                          opacity={0.2 + weight * 0.6}
                          strokeLinecap="round"
                          markerEnd={`url(#ah-${head})`}
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 0.5, delay: idx * 0.08, ease: "easeOut" }}
                        />
                        {/* Weight badge */}
                        <motion.g initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 + idx * 0.08 }}>
                          <rect x={midX - 16} y={130 - curveUp / 2 - 9} width="32" height="16" rx="4" fill="white" stroke={h.color} strokeWidth="0.8" opacity="0.9" />
                          <text x={midX} y={130 - curveUp / 2 + 3} textAnchor="middle" fontSize="9" fontWeight="bold" fill={h.color}>{weight.toFixed(2)}</text>
                        </motion.g>
                      </g>
                    );
                  })}
                </motion.g>
              </AnimatePresence>

              {/* Token boxes */}
              {tokens.map((t, i) => {
                const cx = 40 + i * 80;
                return (
                  <g key={i}>
                    <rect x={cx - 24} y="135" width="48" height="28" rx="8" fill="white" stroke={h.color} strokeWidth="1.5" opacity="0.9" />
                    <text x={cx} y="154" textAnchor="middle" fontSize="13" fontWeight="bold" fill="#3d3528">{t}</text>
                  </g>
                );
              })}

              {/* Label */}
              <rect x="80" y="170" width="160" height="1" fill={h.color} opacity="0.15" rx="0.5" />
            </svg>
            <div className="text-center mt-1">
              <span className="text-[10px] px-2.5 py-1 rounded-full" style={{ background: `${h.color}10`, color: h.color }}>{h.label}</span>
            </div>
          </div>
        </div>

        {/* Right: Attention heatmap matrix */}
        <div>
          <div className="text-[10px] mb-2 tracking-wider" style={{ color: "#b0a898" }}>注意力权重矩阵</div>
          <div className="rounded-xl border p-4" style={{ background: "#faf8f5", borderColor: "#e8e2d9" }}>
            {/* Column headers */}
            <div className="flex ml-10 mb-1">
              {tokens.map((t, i) => (
                <div key={i} className="text-[10px] text-center" style={{ width: cellSize, color: "#b0a898" }}>{t}</div>
              ))}
            </div>
            {/* Rows */}
            {tokens.map((rowToken, ri) => (
              <div key={ri} className="flex items-center">
                <div className="text-[10px] w-10 text-right pr-2 font-medium" style={{ color: "#8a8078" }}>{rowToken}</div>
                {h.weights[ri].map((w, ci) => {
                  const isHigh = w >= 0.35;
                  const isMed = w >= 0.2;
                  return (
                    <motion.div
                      key={ci}
                      className="border border-white/50 flex items-center justify-center text-[9px] font-mono"
                      style={{
                        width: cellSize,
                        height: cellSize,
                        background: isHigh ? h.color : isMed ? h.color + "40" : h.color + "10",
                        color: isHigh ? "#fff" : isMed ? h.color : "#b0a898",
                        borderRadius: 4,
                      }}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: (ri * 4 + ci) * 0.03 }}
                    >
                      {w.toFixed(2)}
                    </motion.div>
                  );
                })}
              </div>
            ))}
            {/* Legend */}
            <div className="flex items-center justify-center gap-3 mt-3">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded" style={{ background: h.color + "10" }} />
                <span className="text-[9px]" style={{ color: "#b0a898" }}>低</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded" style={{ background: h.color + "40" }} />
                <span className="text-[9px]" style={{ color: "#b0a898" }}>中</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded" style={{ background: h.color }} />
                <span className="text-[9px]" style={{ color: "#b0a898" }}>高</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <AnimatePresence mode="wait">
        <motion.div key={head} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-4 text-center">
          <span className="text-sm font-medium" style={{ color: h.color }}>{h.name}</span>
          <span className="text-sm ml-2" style={{ color: "#b0a898" }}>— {h.desc}</span>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ═══ 图 6：层堆叠 ═══ */
function FigLayerStack() {
  const [active, setActive] = useState(0);
  const layers = ["第 1 层", "第 2 层", "第 3 层", "⋮", "第 N-1 层", "第 N 层"];
  useEffect(() => {
    const t = setInterval(() => setActive(p => (p + 1) % 6), 1500);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="p-5">
      <div className="flex gap-1.5 justify-center">
        {layers.map((name, i) => (
          <button key={i} onClick={() => setActive(i)} className="px-2 py-3 rounded-md border text-center text-[10px] min-w-[48px] transition-all" style={{ background: i === active ? "#faf8f5" : "#fff", borderColor: i === active ? "#3d3528" : "#e8e2d9", color: i === active ? "#3d3528" : "#b0a898" }}>
            {name === "⋮" ? <span className="text-sm">⋮</span> : <>{name}</>}
          </button>
        ))}
      </div>
      <div className="text-center text-[10px] mt-2" style={{ color: "#b0a898" }}>每一层都在上一层的基础上继续提炼理解</div>
    </div>
  );
}

/* ═══ 图 7：完整训练流程 ═══ */
function FigTrainingPipeline() {
  const [step, setStep] = useState(0);

  const steps = [
    {
      num: 1,
      title: "准备对话数据集",
      desc: "收集大量人类对话，比如客服聊天记录、问答对、翻译语料等。数据越多、越多样，模型学到的语言规律就越丰富。",
      example: [
        { role: "用户", text: "今天天气怎么样？" },
        { role: "助手", text: "今天晴天，气温 25°C，适合出门。" },
      ],
      note: "数据质量决定模型质量——垃圾进，垃圾出。",
    },
    {
      num: 2,
      title: "分词（Tokenization）",
      desc: "把句子拆成一个个最小单元叫「词元」（token）。可以是一个字、一个词，甚至是一个子词片段。",
      example: [
        { role: "拆分", text: "[用户] [：] [今天] [天气] [怎么] [样] [？]" },
      ],
      note: "中文通常按字切分，英文常用 BPE 算法切分子词。",
    },
    {
      num: 3,
      title: "词嵌入 + 位置编码",
      desc: "每个词元查表变成一串数字（向量），再叠加上位置编码，让模型知道每个词在句子中的位置。",
      example: [
        { role: "今天", text: "[0.12, -0.34, 0.56, ...] + PE(pos=2)" },
        { role: "天气", text: "[0.78, 0.11, -0.45, ...] + PE(pos=3)" },
      ],
      note: "向量维度通常为几百到几千，每个维度捕捉语言的某个特征。",
    },
    {
      num: 4,
      title: "编码器处理",
      desc: "输入向量通过 N 层编码器，每一层包含自注意力和前馈网络，逐层提炼语义信息。",
      example: [
        { role: "流程", text: "输入 → 自注意力 → 残差+归一化 → 前馈网络 → 残差+归一化" },
        { role: "叠加", text: "第 1 层 → 第 2 层 → ... → 第 N 层" },
      ],
      note: "浅层学语法，深层学语义——层层递进。",
    },
    {
      num: 5,
      title: "解码器生成（Teacher Forcing）",
      desc: "训练时，把正确答案一步步喂给解码器。先给 <开始>，让它学着生成第一个词；再把第一个正确词给它，让它学生成第二个……",
      example: [
        { role: "输入", text: "<开始> → 今天 → 晴天 → ，" },
        { role: "目标", text: "今天 → 晴天 → ， → 气温" },
      ],
      note: "Teacher Forcing 让模型每一步都有正确的参考，训练更快更稳。",
    },
    {
      num: 6,
      title: "计算损失（Loss）",
      desc: "把模型的预测和正确答案做对比，用交叉熵损失函数算出差距有多大。",
      example: [
        { role: "预测", text: "'今天' 概率 0.7 ✓" },
        { role: "预测", text: "'下雨' 概率 0.2 ✗（正确答案是'今天'）" },
        { role: "损失", text: "Loss = -log(0.7) = 0.36" },
      ],
      note: "损失越小，说明模型预测越准。",
    },
    {
      num: 7,
      title: "反向传播（Backpropagation）",
      desc: "把损失从输出层往回传，逐层计算每个参数对损失的贡献（梯度），告诉它们该往哪个方向调整。",
      example: [
        { role: "方向", text: "输出层 → 隐藏层 → 输入层" },
        { role: "计算", text: "∂Loss/∂W = 梯度" },
      ],
      note: "链式法则——微积分的巧妙应用。",
    },
    {
      num: 8,
      title: "更新参数（Optimizer）",
      desc: "优化器（如 Adam）根据梯度微调所有参数。学习率控制每次调整的步幅大小。",
      example: [
        { role: "公式", text: "W_new = W_old - lr × gradient" },
        { role: "典型值", text: "学习率 lr = 0.0001" },
      ],
      note: "学习率太大容易震荡，太小收敛太慢——需要仔细调。",
    },
    {
      num: 9,
      title: "重复数万轮（Epoch）",
      desc: "把整个数据集反复喂给模型训练，每一轮叫一个 Epoch。随着训练推进，损失逐渐降低，模型越来越聪明。",
      example: [
        { role: "Epoch 1", text: "loss = 4.52（基本在瞎猜）" },
        { role: "Epoch 100", text: "loss = 1.23（开始像样了）" },
        { role: "Epoch 10000", text: "loss = 0.15（回答得很准）" },
      ],
      note: "训练一个大模型可能需要几天到几周，消耗大量算力。",
    },
    {
      num: 10,
      title: "训练完成，模型可以使用",
      desc: "模型学会了语言规律，可以回答从未见过的问题。这就是你平时用的对话 AI 背后发生的事情。",
      example: [
        { role: "用户", text: "推荐一部好看的电影？" },
        { role: "助手", text: "推荐《星际穿越》，评分很高，剧情烧脑。" },
      ],
      note: "从原始数据到可用模型——这就是 Transformer 训练的完整旅程。",
    },
  ];

  const stepColors = ["#b87333", "#7a6a55", "#6b8a5e", "#b87333", "#7a6a55", "#a0625a", "#c49a5e", "#6b8a5e", "#8a7d6b", "#6b8a5e"];

  const prev = () => setStep((s) => Math.max(0, s - 1));
  const next = () => setStep((s) => Math.min(steps.length - 1, s + 1));

  const s = steps[step];
  const color = stepColors[step];
  const progress = ((step + 1) / steps.length) * 100;

  return (
    <div className="p-6">
      {/* Progress bar */}
      <div className="h-1 w-full rounded-full mb-6 overflow-hidden" style={{ background: "#f0ece6" }}>
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.4, ease: "easeOut" }}
        />
      </div>

      {/* Step counter */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-medium" style={{ color: "#b0a898" }}>
          步骤 {s.num} / {steps.length}
        </span>
        <div className="flex gap-1">
          {steps.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className="transition-all duration-300 rounded-full"
              style={{
                width: i === step ? 20 : 6,
                height: 6,
                background: i === step ? color : i < step ? color + "60" : "#e8e2d9",
              }}
            />
          ))}
        </div>
      </div>

      {/* Step content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          transition={{ duration: 0.3 }}
          className="rounded-xl border p-6 mb-6"
          style={{ borderColor: color + "30", background: `linear-gradient(135deg, ${color}04, ${color}08)` }}
        >
          {/* Header */}
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-9 h-9 rounded-lg flex items-center justify-center text-white text-sm font-bold"
              style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
            >
              {s.num}
            </div>
            <h3 className="text-base font-bold" style={{ color: "#2c2620" }}>{s.title}</h3>
          </div>

          {/* Description */}
          <p className="text-sm leading-relaxed mb-4" style={{ color: "#5c5347" }}>{s.desc}</p>

          {/* Example block */}
          <div className="bg-white rounded-lg border p-4 mb-4" style={{ borderColor: "#e8e2d9" }}>
            <div className="text-[10px] tracking-wider mb-2 font-medium" style={{ color: "#b0a898" }}>示例</div>
            <div className="space-y-2">
              {s.example.map((ex, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-start gap-2"
                >
                  <span
                    className="text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0"
                    style={{ background: color + "12", color }}
                  >
                    {ex.role}
                  </span>
                  <span className="text-xs font-mono" style={{ color: "#5c5347" }}>{ex.text}</span>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Note */}
          <div className="flex items-start gap-2 text-xs" style={{ color: "#b0a898" }}>
            <span className="shrink-0 mt-0.5">💡</span>
            <span>{s.note}</span>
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
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M8.5 3L5 7L8.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          上一步
        </button>

        {step < steps.length - 1 ? (
          <button
            onClick={next}
            className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-medium text-white transition-all hover:brightness-110"
            style={{ background: `linear-gradient(135deg, ${color}, ${color}dd)` }}
          >
            下一步
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M5.5 3L9 7L5.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        ) : (
          <button
            onClick={() => setStep(0)}
            className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-medium text-white transition-all"
            style={{ background: "linear-gradient(135deg, #059669, #059669dd)" }}
          >
            重新观看
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M2 7a5 5 0 019.33-2.5M12 7a5 5 0 01-9.33 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              <path d="M11 2v3h-3M3 12V9h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════
   正文
   ═══════════════════════════════════════ */
export function Transformer() {
  return (
    <Layout>
      <article className="max-w-none">

        {/* 标题 */}
        <FadeIn>
          <header className="mb-10 pb-8" style={{ borderBottom: "1px solid #e8e2d9" }}>
            <h1 className="text-3xl font-bold leading-tight mb-2" style={{ color: "#1a1714" }}>
              Transformer 架构详解
            </h1>
            <p className="text-sm" style={{ color: "#b0a898" }}>一步一步拆解，让你真正理解它是怎么工作的</p>
          </header>
        </FadeIn>

        {/* 一、它是什么 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>一、Transformer 是什么？</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                简单来说，Transformer 是一种<strong>让机器理解人类语言的算法结构</strong>。2017 年由 Google 的研究团队在论文《Attention Is All You Need》中提出 [1]。现在你用的 ChatGPT、Claude、翻译软件，底层都是它。
              </p>
              <p>
                在它之前，主流方案是 RNN（循环神经网络）。RNN 的工作方式就像一个人<strong>从左到右逐字阅读</strong>——必须先读完第一个字，才能读第二个字。这有两个大问题：
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>太慢</strong>：没办法同时处理多个字，训练要很久</li>
                <li><strong>容易忘</strong>：读到第 50 个字的时候，可能已经忘了第 1 个字是什么</li>
              </ul>
              <p>
                Transformer 的做法完全不同：它<strong>一眼看完整句话</strong>，然后搞清楚每个词和其他词之间的关系。就像你看到"猫喜欢吃鱼"这句话，你的大脑会自动把"猫"和"喜欢"连起来，把"喜欢"和"鱼"连起来——不用从左到右慢慢读。
              </p>
            </div>
          </section>
        </FadeIn>

        {/* 二、整体结构 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>二、整体结构：编码器 + 解码器</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                Transformer 的结构可以分成两半：<strong>编码器</strong>和<strong>解码器</strong>。
              </p>
              <p>
                打个比方：你要把一篇中文翻译成英文。<strong>编码器</strong>就是那个"先读懂中文"的人，<strong>解码器</strong>就是那个"再写出英文"的人。编码器先把整篇中文彻底理解，然后把理解的结果交给解码器，解码器参考这个结果，一个词一个词地写出英文。
              </p>
              <p>
                在文本简化任务中也是同样的道理：编码器读懂复杂的原文，解码器写出简单的新句子。
              </p>
            </div>

            <Fig num={1} caption="编码器-解码器工作流程。点击「运行动画」看数据怎么流动。">
              <FigPipeline />
            </Fig>
          </section>
        </FadeIn>

        {/* 三、核心机制 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>三、核心机制：自注意力（Self-Attention）</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                这是 Transformer 最关键的创新，理解了它，你就理解了 Transformer 的灵魂。
              </p>
              <p>
                <strong>问题：</strong>当模型读到"喜欢"这个词的时候，它怎么知道是"猫"在喜欢，而不是别的什么在喜欢？
              </p>
              <p>
                <strong>答案：</strong>自注意力机制让"喜欢"能够<strong>同时看到句子中的所有其他词</strong>，然后自己判断哪些词更重要。就像你看到一张合照，目光落在某个人身上时，你的大脑会自动关注他旁边的人——谁在跟他说话，谁在看他。
              </p>
              <p>
                具体怎么做到的？每个词会生成三个身份：
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>Query（查询）</strong>——"我在找什么信息？" 比如"喜欢"在找：谁在喜欢？喜欢什么？</li>
                <li><strong>Key（钥匙）</strong>——"我能提供什么信息？" 比如"鱼"说：我是一种食物</li>
                <li><strong>Value（内容）</strong>——"我的具体内容是什么？" 比如"鱼"的语义信息</li>
              </ul>
              <p>
                用 Query 和 Key 算出每两个词之间的"相关度分数"，再用这个分数对 Value 做加权求和，就得到了每个词的新表示——一个融合了全局信息的表示。
              </p>
            </div>

            <Fig num={2} caption="自注意力的计算过程。观察一个词的输入如何经过四步变成融合全局信息的新表示。">
              <FigQKV />
            </Fig>

            <Eq>Attention(Q, K, V) = softmax(QKᵀ / √dₖ) × V</Eq>

            <p className="text-sm leading-relaxed mt-2" style={{ color: "#5c5347" }}>
              公式里的 √dₖ 是一个缩放因子，防止数字太大导致计算出问题。你可以暂时忽略它，核心思想就是：<strong>算相关度 → 归一化 → 加权求和</strong>。
            </p>

            <Fig num={3} caption="句子「猫 喜欢 吃 鱼 因为 鲜美」中每个词的注意力分布。点击任意词查看。">
              <FigAttention />
            </Fig>
          </section>
        </FadeIn>

        {/* 四、多头注意力 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>四、多头注意力：多个角度同时看</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                一次注意力只能从一个角度看问题。但理解一句话需要同时关注语法、语义、位置等多个方面。
              </p>
              <p>
                所以 Transformer 把这个过程重复很多次（比如 8 次），每次用不同的参数，就像<strong>8 个专家同时从不同角度分析同一句话</strong>。有的专家专门看语法（谁是主语，谁是谓语），有的看语义（哪些词意思相近），有的看位置（哪些词挨得近）。最后把所有专家的结论拼在一起。
              </p>
            </div>

            <Eq>MultiHead(Q, K, V) = Concat(head₁, ..., headₕ) × Wᴼ</Eq>

            <Fig num={4} caption="多头注意力。切换不同的头，看它们各自关注什么。">
              <FigMultiHead />
            </Fig>
          </section>
        </FadeIn>

        {/* 五、位置编码 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>五、位置编码：告诉模型每个词在哪里</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                有一个问题：自注意力是同时处理所有词的，它不知道谁在前面、谁在后面。"猫吃鱼"和"鱼吃猫"在它看来可能是一样的！
              </p>
              <p>
                解决办法很简单：在每个词进入模型之前，给它<strong>加一个"位置标签"</strong>。这个标签用正弦和余弦函数生成，不同的位置有不同的标签值，就像给每个座位编了号。
              </p>
              <p>
                为什么用正弦余弦？因为它们有一个很好的性质：通过简单的数学运算，就能算出任意两个位置之间的距离。而且不管句子多长，标签值都不会超出 [-1, 1] 的范围，训练起来很稳定。
              </p>
            </div>

            <Eq>PE(pos, 2i) = sin(pos / 10000^(2i/d))</Eq>
            <Eq>PE(pos, 2i+1) = cos(pos / 10000^(2i/d))</Eq>

            <Fig num={5} caption="3D 位置编码可视化。每个词在空间中的位置由位置编码的前三个维度决定。拖拽旋转查看。">
              <FigPE3D />
            </Fig>
          </section>
        </FadeIn>

        {/* 六、前馈网络 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>六、前馈网络：进一步加工信息</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                自注意力让每个词"看到了"其他所有词，但这还不够。每一层还有一个<strong>前馈网络</strong>，对每个词的信息做进一步加工。
              </p>
              <p>
                你可以把它想象成一个"思考空间"：先把信息放大（维度扩大 4 倍），在更大的空间里做更细致的思考，然后再压缩回来。这一步对每个词是独立进行的——它不看其他词，只处理自己的信息。
              </p>
            </div>

            <Eq>FFN(x) = max(0, xW₁ + b₁) W₂ + b₂</Eq>

            <div className="my-4 flex items-center justify-center gap-2 overflow-x-auto py-2">
              {[
                { label: "输入", dim: "d 维", color: "#3d3528" },
                { label: "W₁x+b₁", dim: "4d 维", color: "#5c5347" },
                { label: "ReLU", dim: "激活", color: "#8a7d6b" },
                { label: "W₂x+b₂", dim: "d 维", color: "#3d3528" },
              ].map((n, i) => (
                <motion.div key={i} className="flex items-center gap-2">
                  <motion.div className="rounded-md px-3 py-2.5 text-center border bg-white min-w-[64px]" style={{ borderColor: "#e8e2d9" }} animate={{ borderColor: ["#e8e2d9", "#b0a898", "#e8e2d9"] }} transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4 }}>
                    <div className="text-[11px] font-mono font-bold" style={{ color: "#3d3528" }}>{n.label}</div>
                    <div className="text-[9px] mt-0.5" style={{ color: "#b0a898" }}>{n.dim}</div>
                  </motion.div>
                  {i < 3 && <Arrow active />}
                </motion.div>
              ))}
            </div>
          </section>
        </FadeIn>

        {/* 七、残差与归一化 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>七、残差连接与层归一化：让训练更稳定</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                模型有很多层，叠起来之后训练容易出问题。两个小技巧解决了这个问题：
              </p>
              <p>
                <strong>残差连接</strong>：把输入直接加到输出上（output = x + F(x)）。好处是即使中间某一层学得不好，原始信息也不会丢。就像考试时你写了一段分析，最后在旁边补上原文——即使分析写偏了，读者还能看到原文。
              </p>
              <p>
                <strong>层归一化</strong>：把每一层的输出调整到一个稳定的范围（均值为 0，方差为 1）。好处是防止数字太大或太小，让训练过程更平稳。
              </p>
            </div>
          </section>
        </FadeIn>

        {/* 八、层堆叠 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>八、层堆叠：一层不够，多来几层</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                上面说的这些（自注意力 + 前馈网络 + 残差 + 归一化）构成<strong>一个完整的层</strong>。但一层只能做初步的理解，所以 Transformer 把同样的结构重复很多次（原文用 6 层，实际应用中经常用几十层）。
              </p>
              <p>
                每一层都在前一层的基础上继续提炼：
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>浅层</strong>（前几层）：学到的是基础的东西，比如词性、语法结构</li>
                <li><strong>中间层</strong>：开始理解语义，比如"猫"和"鱼"之间的关系</li>
                <li><strong>深层</strong>（最后几层）：做更高级的理解和推理</li>
              </ul>
            </div>

            <Fig num={6} caption="多层堆叠。每一层都在上一层的基础上继续提炼理解。">
              <FigLayerStack />
            </Fig>
          </section>
        </FadeIn>

        {/* 九、编码器和解码器内部 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>九、编码器和解码器内部各有什么？</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                <strong>编码器</strong>的每一层包含：自注意力 → 残差+归一化 → 前馈网络 → 残差+归一化。它的工作是把输入句子彻底读懂。
              </p>
              <p>
                <strong>解码器</strong>的每一层比编码器多一个东西：<strong>交叉注意力</strong>。在自注意力之后，解码器会"回头看"编码器的输出——就像翻译的时候，译者会不断参考原文。这就是为什么解码器能基于编码器的理解来生成输出。
              </p>
              <p>
                另外，解码器在生成时有一个限制：它只能看到已经生成的词，不能"偷看"后面的词。这通过<strong>掩码</strong>来实现，保证生成过程是逐词进行的。
              </p>
            </div>
          </section>
        </FadeIn>

        {/* 十、复杂度对比 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>十、为什么 Transformer 比 RNN 好？</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                核心优势在于<strong>并行化</strong>和<strong>长距离依赖</strong>：
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-xs border-collapse my-3">
                  <thead>
                    <tr style={{ borderBottom: "2px solid #e8e2d9" }}>
                      <th className="text-left py-2 pr-4 font-semibold">对比项</th>
                      <th className="text-center py-2 px-3 font-semibold">RNN</th>
                      <th className="text-center py-2 px-3 font-semibold">Transformer</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr style={{ borderBottom: "1px solid #f0ece6" }}>
                      <td className="py-2 pr-4">处理方式</td>
                      <td className="py-2 px-3 text-center text-red-500">逐个处理，必须按顺序</td>
                      <td className="py-2 px-3 text-center text-emerald-600">同时处理所有词</td>
                    </tr>
                    <tr style={{ borderBottom: "1px solid #f0ece6" }}>
                      <td className="py-2 pr-4">训练速度</td>
                      <td className="py-2 px-3 text-center text-red-500">慢（无法并行）</td>
                      <td className="py-2 px-3 text-center text-emerald-600">快（完全并行）</td>
                    </tr>
                    <tr style={{ borderBottom: "1px solid #f0ece6" }}>
                      <td className="py-2 pr-4">长距离关系</td>
                      <td className="py-2 px-3 text-center text-red-500">越远越容易忘</td>
                      <td className="py-2 px-3 text-center text-emerald-600">任意距离都能直接关联</td>
                    </tr>
                    <tr>
                      <td className="py-2 pr-4">可解释性</td>
                      <td className="py-2 px-3 text-center" style={{ color: "#b0a898" }}>难以分析</td>
                      <td className="py-2 px-3 text-center text-emerald-600">注意力权重可以可视化</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </FadeIn>

        {/* 总结 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>总结</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                Transformer 的核心思想可以用一句话概括：<strong>让句子中的每个词都能同时看到其他所有词，然后通过多层叠加不断深化理解</strong>。
              </p>
              <p>
                它的主要组件：
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>自注意力</strong>——让每个词看到全局</li>
                <li><strong>多头注意力</strong>——从多个角度同时分析</li>
                <li><strong>位置编码</strong>——让模型知道词的顺序</li>
                <li><strong>前馈网络</strong>——进一步加工信息</li>
                <li><strong>残差连接 + 层归一化</strong>——让深层训练稳定</li>
                <li><strong>编码器-解码器结构</strong>——先理解，再生成</li>
              </ul>
              <p>
                理解了这些，你就理解了驱动当今几乎所有 AI 语言模型的核心架构。
              </p>
            </div>
          </section>
        </FadeIn>

        {/* 训练流程 */}
        <FadeIn>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>十一、完整训练流程</h2>
            <div className="text-sm leading-relaxed space-y-3 mb-4" style={{ color: "#5c5347" }}>
              <p>
                理解了 Transformer 的结构之后，接下来看看一个对话模型<strong>是怎么训练出来的</strong>。整个过程就像教一个孩子说话：给他看大量的对话例子，让他不断练习，慢慢学会怎么回答问题。
              </p>
            </div>
            <Fig num={7} caption="对话模型的完整训练流程。点击「下一步」逐步了解每个环节。">
              <FigTrainingPipeline />
            </Fig>
          </section>
        </FadeIn>

      </article>
    </Layout>
  );
}
