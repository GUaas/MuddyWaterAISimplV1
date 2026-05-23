import { Layout } from "./Layout";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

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

/* ═══ 图 1：预训练模型的表现 ═══ */
function FigBaseModel() {
  const examples = [
    {
      prompt: "请帮我简化这段话：",
      input: "鉴于当前宏观经济环境的不确定性以及供应链中断对制造业产能的负面影响，企业应当重新评估其资本支出计划。",
      output: "鉴于当前宏观经济环境的不确定性以及供应链中断对制造业产能的负面影响，企业应当重新评估其资本支出计划。在经济下行周期中，企业需要更加审慎地对待投资决策，充分考虑市场风险和政策变化……",
      problem: "模型根本不理解\"简化\"是什么意思，只是继续往下写",
    },
    {
      prompt: "翻译成简单的中文：",
      input: "The patient was diagnosed with acute myocardial infarction.",
      output: "The patient was diagnosed with acute myocardial infarction. The patient was admitted to the hospital for further evaluation and treatment. The attending physician ordered a series of diagnostic tests including……",
      problem: "模型没有遵循指令，而是继续生成英文文本",
    },
    {
      prompt: "用小学生能听懂的话说：",
      input: "光合作用是植物利用光能将二氧化碳和水转化为有机物并释放氧气的过程。",
      output: "光合作用是植物利用光能将二氧化碳和水转化为有机物并释放氧气的过程。这个过程主要发生在叶绿体中，叶绿体是植物细胞中的一种细胞器，含有叶绿素等光合色素……",
      problem: "模型在\"解释\"而不是\"简化\"，输出比输入还复杂",
    },
  ];

  const [active, setActive] = useState(0);
  const ex = examples[active];

  return (
    <div className="p-5">
      <div className="flex gap-1.5 mb-4">
        {examples.map((_, i) => (
          <button key={i} onClick={() => setActive(i)} className="px-2.5 py-1 rounded text-[10px] border transition-all" style={active === i ? { borderColor: "#a0625a", background: "#a0625a", color: "#fff" } : { borderColor: "#e8e2d9", color: "#b0a898" }}>
            示例 {i + 1}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          {/* Prompt */}
          <div className="mb-2">
            <div className="text-[10px] tracking-wider mb-1 font-medium" style={{ color: "#b0a898" }}>输入</div>
            <div className="text-xs px-3 py-2 rounded-lg border" style={{ background: "#faf8f5", borderColor: "#e8e2d9", color: "#3d3528" }}>
              <span style={{ color: "#b87333" }}>{ex.prompt}</span>{ex.input}
            </div>
          </div>

          {/* Output */}
          <div className="mb-2">
            <div className="text-[10px] tracking-wider mb-1 font-medium" style={{ color: "#b0a898" }}>预训练模型的输出</div>
            <div className="text-xs leading-relaxed px-3 py-2 rounded-lg border" style={{ background: "#fdf6f4", borderColor: "#a0625a30", color: "#3d3528" }}>
              {ex.output}
            </div>
          </div>

          {/* Problem */}
          <div className="flex items-start gap-2 text-xs px-3 py-2 rounded-lg" style={{ background: "#fdf6f4", color: "#a0625a" }}>
            <span className="shrink-0">✗</span>
            <span>{ex.problem}</span>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="text-center text-[10px] mt-3" style={{ color: "#b0a898" }}>
        预训练模型只会"续写"，不会"听从指令"
      </div>
    </div>
  );
}

/* ═══ 图 2：SFT 前后对比 ═══ */
function FigSFT() {
  const [side, setSide] = useState<"before" | "after">("before");
  const examples = [
    {
      instruction: "请用简单的话解释：量子纠缠是一种量子力学现象，两个粒子之间存在非经典的关联。",
      before: "量子纠缠是一种量子力学现象，两个粒子之间存在非经典的关联。当两个粒子发生纠缠后，对其中一个粒子的测量会瞬间影响另一个粒子的状态，无论它们相距多远。这种现象被爱因斯坦称为\"超距作用\"……",
      after: "量子纠缠就像一对有心灵感应的骰子。你摇出一个 6，另一个不管在哪也会变成 6。爱因斯坦觉得这太不可思议了，但实验证明确实是真的。",
    },
    {
      instruction: "简化：甲方应在合同签订之日起三十个工作日内支付总价款的百分之三十。",
      before: "甲方应在合同签订之日起三十个工作日内支付总价款的百分之三十。根据合同法相关规定，逾期付款的，应当按照合同约定支付违约金。如合同未约定违约金的，按照中国人民银行同期贷款利率计算……",
      after: "签合同后 30 天内，先付 30% 的钱。",
    },
  ];

  const [activeEx, setActiveEx] = useState(0);
  const ex = examples[activeEx];

  return (
    <div className="p-5">
      <div className="flex gap-1.5 mb-3">
        {examples.map((_, i) => (
          <button key={i} onClick={() => setActiveEx(i)} className="px-2.5 py-1 rounded text-[10px] border transition-all" style={activeEx === i ? { borderColor: "#3d3528", background: "#3d3528", color: "#fff" } : { borderColor: "#e8e2d9", color: "#b0a898" }}>
            示例 {i + 1}
          </button>
        ))}
      </div>

      <div className="flex gap-1 mb-3">
        {(["before", "after"] as const).map((s) => (
          <button key={s} onClick={() => setSide(s)} className="px-3 py-1.5 rounded-md text-xs font-medium border transition-all"
            style={side === s ? { borderColor: s === "before" ? "#a0625a" : "#6b8a5e", background: s === "before" ? "#a0625a" : "#6b8a5e", color: "#fff" } : { borderColor: "#e8e2d9", color: "#b0a898" }}>
            {s === "before" ? "SFT 前" : "SFT 后"}
          </button>
        ))}
      </div>

      <div className="mb-2">
        <div className="text-[10px] tracking-wider mb-1 font-medium" style={{ color: "#b0a898" }}>用户指令</div>
        <div className="text-xs px-3 py-2 rounded-lg border" style={{ background: "#faf8f5", borderColor: "#e8e2d9", color: "#3d3528" }}>
          {ex.instruction}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={`${activeEx}-${side}`} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <div className="text-[10px] tracking-wider mb-1 font-medium" style={{ color: "#b0a898" }}>
            {side === "before" ? "SFT 前的回答" : "SFT 后的回答"}
          </div>
          <div className="text-xs leading-relaxed px-3 py-3 rounded-lg border" style={{ background: side === "before" ? "#fdf6f4" : "#f4f8f3", borderColor: side === "before" ? "#a0625a30" : "#6b8a5e30", color: "#3d3528" }}>
            {side === "before" ? ex.before : ex.after}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="text-center text-[10px] mt-3" style={{ color: "#b0a898" }}>切换对比 SFT 前后的回答差异</div>
    </div>
  );
}

/* ═══ 图 3：文本简化数据 ═══ */
function FigSimpData() {
  const [active, setActive] = useState(0);
  const samples = [
    {
      complex: "鉴于当前宏观经济环境的不确定性以及供应链中断对制造业产能的负面影响，企业应当重新评估其资本支出计划以确保财务可持续性。",
      simple: "经济形势不明朗，供应链也出了问题，工厂产能受影响。企业应该重新看看自己的花钱计划，确保别亏钱。",
      changes: ["长句拆成短句", "专业术语 → 日常用语", "保留核心意思"],
    },
    {
      complex: "本研究采用准实验设计方法，通过对干预组和对照组的前后测数据进行协方差分析，验证了该教学策略对学习成效的显著正向影响。",
      simple: "我们做了一个实验，比较了用新教学方法和没用的两组学生。结果发现新方法确实能提高学习成绩。",
      changes: ["去掉方法论术语", "\"验证了\" → \"发现\"", "\"显著正向影响\" → \"确实能提高\""],
    },
    {
      complex: "患者主诉间歇性胸骨后压榨样疼痛，向左肩放射，伴出汗、恶心，持续约 15 分钟，含服硝酸甘油后缓解。",
      simple: "患者说胸口中间一阵一阵地疼，像被压着一样，还会传到左边肩膀，同时出汗、想吐。疼了大概 15 分钟，吃了硝酸甘油后好了。",
      changes: ["\"主诉\" → \"说\"", "医学描述 → 通俗描述", "保留关键医学信息"],
    },
  ];

  const s = samples[active];

  return (
    <div className="p-5">
      <div className="flex gap-1.5 mb-4">
        {samples.map((_, i) => (
          <button key={i} onClick={() => setActive(i)} className="px-2.5 py-1 rounded text-[10px] border transition-all"
            style={active === i ? { borderColor: "#3d3528", background: "#3d3528", color: "#fff" } : { borderColor: "#e8e2d9", color: "#b0a898" }}>
            {["法律/经济", "学术论文", "医疗文本"][i]}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <div className="grid md:grid-cols-2 gap-3 mb-3">
            <div>
              <div className="text-[10px] tracking-wider mb-1 font-medium" style={{ color: "#a0625a" }}>复杂原文</div>
              <div className="text-xs leading-relaxed px-3 py-2.5 rounded-lg border h-full" style={{ background: "#fdf6f4", borderColor: "#a0625a20", color: "#3d3528" }}>
                {s.complex}
              </div>
            </div>
            <div>
              <div className="text-[10px] tracking-wider mb-1 font-medium" style={{ color: "#6b8a5e" }}>简化后</div>
              <div className="text-xs leading-relaxed px-3 py-2.5 rounded-lg border h-full" style={{ background: "#f4f8f3", borderColor: "#6b8a5e20", color: "#3d3528" }}>
                {s.simple}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {s.changes.map((c, i) => (
              <span key={i} className="text-[10px] px-2 py-0.5 rounded" style={{ background: "#b8733312", color: "#b87333" }}>
                {c}
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="text-center text-[10px] mt-3" style={{ color: "#b0a898" }}>
        切换不同领域的文本简化示例
      </div>
    </div>
  );
}

/* ═══ 图 4：两阶段微调流程 ═══ */
function FigTwoStage() {
  const [step, setStep] = useState(0);
  const stages = [
    {
      stage: 1,
      title: "通用指令微调",
      goal: "让模型学会\"听人话\"",
      data: "各种类型的指令数据：问答、翻译、总结、创作……",
      result: "模型学会了遵循指令，但简化文本的能力还很一般",
      color: "#b87333",
      example: [
        { role: "用户", text: "用简单的话说：光合作用是植物将光能转化为化学能的过程。" },
        { role: "模型", text: "光合作用就是植物用阳光来制造食物的过程。" },
      ],
    },
    {
      stage: 2,
      title: "任务专项微调",
      goal: "让模型成为文本简化专家",
      data: "大量高质量的文本简化对：复杂原文 → 简化版本",
      result: "模型不仅能简化，还能控制简化程度、保留关键信息",
      color: "#6b8a5e",
      example: [
        { role: "用户", text: "简化（适合小学生阅读）：光合作用是植物利用光能将二氧化碳和水转化为有机物并释放氧气的过程。" },
        { role: "模型", text: "植物会用阳光把空气里的二氧化碳和水变成自己的食物，同时放出我们呼吸需要的氧气。这个过程叫光合作用，主要在叶子里进行。" },
      ],
    },
  ];

  const s = stages[step];
  const prev = () => setStep((p) => Math.max(0, p - 1));
  const next = () => setStep((p) => Math.min(stages.length - 1, p + 1));

  return (
    <div className="p-5">
      {/* Progress */}
      <div className="flex gap-2 mb-4">
        {stages.map((st, i) => (
          <button key={i} onClick={() => setStep(i)} className="flex-1 h-1.5 rounded-full transition-all"
            style={{ background: i === step ? st.color : i < step ? st.color + "40" : "#e8e2d9" }} />
        ))}
      </div>

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.25 }}>
          <div className="rounded-xl border p-5 mb-4" style={{ borderColor: s.color + "30", background: `linear-gradient(135deg, ${s.color}03, ${s.color}06)` }}>
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm font-bold" style={{ background: s.color }}>
                {s.stage}
              </div>
              <div>
                <div className="text-sm font-bold" style={{ color: "#3d3528" }}>{s.title}</div>
                <div className="text-[10px]" style={{ color: s.color }}>{s.goal}</div>
              </div>
            </div>

            <div className="space-y-2 mb-3">
              <div className="text-xs" style={{ color: "#5c5347" }}>
                <span className="font-medium" style={{ color: "#3d3528" }}>训练数据：</span>{s.data}
              </div>
              <div className="text-xs" style={{ color: "#5c5347" }}>
                <span className="font-medium" style={{ color: "#3d3528" }}>训练后效果：</span>{s.result}
              </div>
            </div>

            {/* Example */}
            <div className="bg-white rounded-lg border p-3" style={{ borderColor: "#e8e2d9" }}>
              <div className="text-[10px] tracking-wider mb-2 font-medium" style={{ color: "#b0a898" }}>训练后的对话示例</div>
              {s.example.map((ex, i) => (
                <div key={i} className="flex items-start gap-2 mb-1.5 last:mb-0">
                  <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0" style={{ background: s.color + "12", color: s.color }}>{ex.role}</span>
                  <span className="text-xs" style={{ color: "#5c5347" }}>{ex.text}</span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button onClick={prev} disabled={step === 0}
          className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium border transition-all disabled:opacity-30 disabled:cursor-not-allowed"
          style={{ borderColor: "#e8e2d9", color: "#5c5347" }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M8.5 3L5 7L8.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          上一步
        </button>
        {step < stages.length - 1 ? (
          <button onClick={next} className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-medium text-white transition-all" style={{ background: s.color }}>
            下一步
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5.5 3L9 7L5.5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        ) : (
          <button onClick={() => setStep(0)} className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-xs font-medium text-white transition-all" style={{ background: "#6b8a5e" }}>
            重新观看
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M2 7a5 5 0 019.33-2.5M12 7a5 5 0 01-9.33 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><path d="M11 2v3h-3M3 12V9h3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
        )}
      </div>
    </div>
  );
}

/* ═══ 图 5：微调策略 ═══ */
function FigStrategy() {
  const [active, setActive] = useState(0);
  const strategies = [
    {
      name: "全量微调",
      desc: "更新模型的所有参数。效果最好，但需要大量显存，通常需要多张高端 GPU。",
      params: "100%",
      gpu: "多张 A100",
      time: "数天",
      quality: "最好",
      color: "#b87333",
      layers: [1, 1, 1, 1, 1, 1, 1, 1],
    },
    {
      name: "LoRA 微调",
      desc: "冻结原始参数，只训练很小的\"适配器\"。参数量只有原来的 0.1%~1%，一张消费级 GPU 就能跑。",
      params: "0.1~1%",
      gpu: "单张 3090",
      time: "数小时",
      quality: "接近全量",
      color: "#6b8a5e",
      layers: [0, 0, 1, 1, 1, 1, 0, 0],
    },
  ];

  const s = strategies[active];

  return (
    <div className="p-5">
      <div className="flex gap-2 mb-4">
        {strategies.map((st, i) => (
          <button key={i} onClick={() => setActive(i)} className="flex-1 px-3 py-2 rounded-lg text-xs font-medium border-2 transition-all"
            style={{ background: active === i ? st.color + "0a" : "#fff", borderColor: active === i ? st.color : "#e8e2d9", color: active === i ? st.color : "#8a8078" }}>
            {st.name}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <p className="text-xs mb-4" style={{ color: "#5c5347" }}>{s.desc}</p>

          {/* Layer visualization */}
          <div className="mb-4">
            <div className="text-[10px] tracking-wider mb-2 font-medium" style={{ color: "#b0a898" }}>
              {active === 0 ? "所有层都更新" : "只在中间层插入小矩阵"}
            </div>
            <div className="flex gap-1">
              {s.layers.map((trainable, i) => (
                <motion.div key={i} className="flex-1 h-10 rounded flex items-center justify-center text-[10px] font-medium"
                  style={{ background: trainable ? s.color + "20" : "#f0ece6", border: `1px solid ${trainable ? s.color + "40" : "#e8e2d9"}`, color: trainable ? s.color : "#d4cfc7" }}
                  initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: i * 0.05 }}>
                  {i < 3 ? `浅${i + 1}` : i < 5 ? `中${i - 2}` : `深${i - 4}`}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-2">
            {[
              { label: "可训练参数", value: s.params },
              { label: "GPU 需求", value: s.gpu },
              { label: "训练时间", value: s.time },
              { label: "效果", value: s.quality },
            ].map((stat, i) => (
              <div key={i} className="text-center px-2 py-2 rounded-lg border" style={{ borderColor: "#e8e2d9", background: "#faf8f5" }}>
                <div className="text-[9px]" style={{ color: "#b0a898" }}>{stat.label}</div>
                <div className="text-[11px] font-bold mt-0.5" style={{ color: "#3d3528" }}>{stat.value}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ═══════════════════════════════════════
   正文
   ═══════════════════════════════════════ */
export function Finetuning() {
  return (
    <Layout>
      <article className="max-w-none">

        {/* 标题 */}
        <Section>
          <header className="mb-10 pb-8" style={{ borderBottom: "1px solid #e8e2d9" }}>
            <h1 className="text-3xl font-bold leading-tight mb-2" style={{ color: "#1a1714" }}>
              微调：让预训练模型学会做事
            </h1>
            <p className="text-sm" style={{ color: "#b0a898" }}>一个只会续写文本的模型，怎么变成能对话、能简化文本的助手</p>
          </header>
        </Section>

        {/* 一、预训练模型的局限 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>一、预训练模型能做什么、不能做什么</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                经过预训练的模型，已经学会了大量的语言知识——它知道词汇的意思、语法的规则、甚至很多世界常识。但它有一个根本性的局限：<strong>它只会"续写"，不会"听话"</strong>。
              </p>
              <p>
                你给它一段复杂的文字，让它"简化"，它不会真的去简化——而是继续往下写更多的复杂文字。因为预训练教会它的是"预测下一个词"，而不是"按照指令修改文本"。
              </p>
            </div>

            <Fig num={1} caption="预训练模型面对指令时的表现。切换不同示例，观察它为什么不能遵循指令。">
              <FigBaseModel />
            </Fig>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                要让模型真正学会"做事"，需要两步微调：
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>第一步：指令微调（SFT）</strong>——让模型学会听从指令</li>
                <li><strong>第二步：任务微调</strong>——让模型精通特定任务（比如文本简化）</li>
              </ul>
            </div>
          </section>
        </Section>

        {/* 二、第一步：指令微调 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>二、第一步：指令微调（SFT）</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                <strong>监督微调（Supervised Fine-Tuning，SFT）</strong>是微调的第一步。做法很简单：准备大量的"指令-回答"对，让模型学习。
              </p>
              <p>
                比如给模型看这样的样本：
              </p>
            </div>

            <div className="my-4 border rounded-lg p-4" style={{ borderColor: "#e8e2d9", background: "#faf8f5" }}>
              <div className="space-y-2">
                {[
                  { q: "请用简单的话解释：黑洞是时空曲率大到光都无法逃脱的天体。", a: "黑洞引力太大了，连光都跑不出来。" },
                  { q: "总结：本文研究了社交媒体对青少年心理健康的影响……（长文）", a: "研究发现：社交媒体用太多会让青少年更容易焦虑和抑郁。" },
                  { q: "翻译成大白话：甲方应于合同签订之日起三十日内支付预付款。", a: "签合同后 30 天内要先付一笔钱。" },
                ].map((ex, i) => (
                  <div key={i} className="text-xs">
                    <div className="mb-0.5"><span className="font-semibold" style={{ color: "#b87333" }}>指令：</span><span style={{ color: "#5c5347" }}>{ex.q}</span></div>
                    <div><span className="font-semibold" style={{ color: "#6b8a5e" }}>回答：</span><span style={{ color: "#5c5347" }}>{ex.a}</span></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                给模型看几万到几十万个这样的样本之后，它就学会了"看到指令 → 理解意图 → 给出合适回答"的模式。这个过程就像教一个聪明但不懂规矩的人学会"看菜单点菜"。
              </p>
            </div>

            <Fig num={2} caption="SFT 前后对比。切换查看同一指令在微调前后的回答差异。">
              <FigSFT />
            </Fig>
          </section>
        </Section>

        {/* 三、第二步：任务微调 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>三、第二步：任务专项微调</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                SFT 之后，模型已经能听懂指令了。但它对"文本简化"这个具体任务还做得不够好——它可能会简化过度丢掉关键信息，或者简化不够还是太复杂。
              </p>
              <p>
                所以需要<strong>第二阶段的专项微调</strong>：用大量高质量的文本简化数据，专门训练模型做这一件事。
              </p>
            </div>

            <Fig num={3} caption="两阶段微调流程。点击「下一步」了解每阶段的目标和效果。">
              <FigTwoStage />
            </Fig>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                为什么要分两步？因为<strong>直接用文本简化数据微调预训练模型，效果往往不好</strong>。模型还没有学会"听从指令"的基本能力，就直接学复杂的任务，就像还没学会走路就想跑步。
              </p>
              <p>
                先做通用指令微调，再做任务专项微调——这个"先通才后专才"的路线，是目前效果最好的做法。
              </p>
            </div>
          </section>
        </Section>

        {/* 四、训练数据 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>四、文本简化数据怎么准备</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                微调的效果，<strong>七分靠数据，三分靠训练</strong>。对于文本简化任务，数据质量尤其关键——每一个简化样本都需要满足两个条件：
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>变简单了</strong>——词汇更常见、句子更短、结构更清晰</li>
                <li><strong>意思没变</strong>——核心信息不能丢，不能简化到失真</li>
              </ul>
            </div>

            <Fig num={4} caption="不同领域的文本简化样本。切换查看法律、学术、医疗三个领域的简化效果。">
              <FigSimpData />
            </Fig>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                <strong>数据来源：</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>人工标注</strong>——请专业人员把复杂文本改写成简单版本。质量最高，但成本也最高。</li>
                <li><strong>半自动生成</strong>——用大模型（如 GPT-4）生成简化版本，再由人工审核修正。性价比高。</li>
                <li><strong>平行语料</strong>——从已有的简单-复杂文本对中收集，比如儿童读物和对应的原著。</li>
              </ul>
              <p>
                数据量不需要特别大——几千到几万条高质量样本通常就够了。关键是<strong>覆盖面要广</strong>：不同领域（法律、医疗、科技、金融……）、不同难度、不同简化程度都要有。
              </p>
            </div>
          </section>
        </Section>

        {/* 五、微调策略 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>五、用什么策略微调</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                微调不一定需要更新模型的所有参数。根据你的算力条件，可以选择不同的策略：
              </p>
            </div>

            <Fig num={5} caption="两种常见微调策略对比。点击查看参数更新方式和资源需求。">
              <FigStrategy />
            </Fig>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                <strong>LoRA</strong> 是目前最推荐的做法。它的核心思想：模型在微调时，大部分参数不需要改，只需要在每一层加一个很小的"调整矩阵"。这个矩阵的参数量可能只有原来的 0.1%，但效果能达到全量微调的 90% 以上。
              </p>
              <p>
                打个比方：一个已经很厉害的厨师，你不需要重新教他所有基础功，只需要告诉他"这道菜少放点盐"——LoRA 就是这个"少放点盐"的调整。
              </p>
            </div>
          </section>
        </Section>

        {/* 六、防止过拟合 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>六、过拟合：微调的大敌</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                微调最大的风险是<strong>过拟合</strong>——模型把训练数据"背下来了"，而不是真正学会了能力。在训练数据上表现完美，遇到新文本就一塌糊涂。
              </p>
              <p>
                就像一个学生把课本上的例题全背下来了，考试遇到原题满分，换个数字就不会了。
              </p>
            </div>

            {/* Overfitting viz */}
            <div className="my-4 border rounded-lg p-4" style={{ borderColor: "#e8e2d9", background: "#faf8f5" }}>
              <svg width="100%" viewBox="0 0 400 140" style={{ height: 140 }}>
                <line x1="40" y1="115" x2="380" y2="115" stroke="#e8e2d9" strokeWidth="0.5" />
                <line x1="40" y1="15" x2="40" y2="115" stroke="#e8e2d9" strokeWidth="0.5" />
                <text x="210" y="135" textAnchor="middle" fontSize="9" fill="#b0a898">训练轮数</text>
                <text x="10" y="70" textAnchor="middle" fontSize="9" fill="#b0a898" transform="rotate(-90, 10, 70)">损失</text>
                {/* Training loss */}
                <path d="M 50 100 Q 120 45 200 30 Q 280 20 370 16" fill="none" stroke="#b87333" strokeWidth="2" strokeLinecap="round" />
                <text x="375" y="14" fontSize="8" fill="#b87333">训练损失</text>
                {/* Validation loss */}
                <path d="M 50 100 Q 120 50 180 40 Q 240 37 280 45 Q 330 58 370 72" fill="none" stroke="#a0625a" strokeWidth="2" strokeDasharray="6 3" strokeLinecap="round" />
                <text x="375" y="70" fontSize="8" fill="#a0625a">验证损失</text>
                {/* Overfitting zone */}
                <rect x="240" y="15" width="140" height="100" fill="#a0625a" opacity="0.05" />
                <text x="310" y="85" textAnchor="middle" fontSize="8" fill="#a0625a">过拟合区间</text>
                <circle cx="240" cy="37" r="4" fill="#6b8a5e" />
                <text x="240" y="30" textAnchor="middle" fontSize="8" fontWeight="bold" fill="#6b8a5e">最佳停止点</text>
              </svg>
            </div>

            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                <strong>怎么防止过拟合？</strong>
              </p>
              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>少训练几轮</strong>——微调通常 1~3 个 epoch 就够了，多了反而有害</li>
                <li><strong>降低学习率</strong>——比预训练小 10~100 倍，让模型"慢慢学"</li>
                <li><strong>用 LoRA</strong>——可训练参数少，天然不容易过拟合</li>
                <li><strong>留验证集</strong>——用没参与训练的数据监控效果，验证集效果开始下降就停</li>
              </ul>
            </div>
          </section>
        </Section>

        {/* 七、总结 */}
        <Section>
          <section className="mb-10">
            <h2 className="text-lg font-bold mb-3" style={{ color: "#1a1714" }}>总结</h2>
            <div className="text-sm leading-relaxed space-y-3" style={{ color: "#5c5347" }}>
              <p>
                把一个只会续写文本的预训练模型，变成能对话、能简化文本的助手，关键路径是：
              </p>

              {/* Pipeline summary */}
              <div className="my-4 flex items-center justify-center gap-1.5 flex-wrap">
                {[
                  { label: "预训练模型", sub: "只会续写", color: "#7a6a55" },
                  { label: "指令微调", sub: "学会听话", color: "#b87333" },
                  { label: "任务微调", sub: "精通简化", color: "#6b8a5e" },
                  { label: "可用模型", sub: "能做事", color: "#3d3528" },
                ].map((n, i) => (
                  <div key={i} className="flex items-center gap-1.5">
                    <div className="text-center px-3 py-2 rounded-lg border" style={{ borderColor: n.color + "30", background: n.color + "06" }}>
                      <div className="text-[11px] font-bold" style={{ color: n.color }}>{n.label}</div>
                      <div className="text-[9px]" style={{ color: "#b0a898" }}>{n.sub}</div>
                    </div>
                    {i < 3 && <Arrow active />}
                  </div>
                ))}
              </div>

              <ul className="list-disc list-inside space-y-1 ml-2">
                <li><strong>预训练模型的局限</strong>——只会续写，不会遵循指令</li>
                <li><strong>SFT</strong>——先教模型听懂人话</li>
                <li><strong>任务微调</strong>——再教它精通文本简化</li>
                <li><strong>数据质量 &gt; 数量</strong>——几千条好数据胜过几万条差数据</li>
                <li><strong>LoRA</strong>——高效微调的首选，省算力效果好</li>
                <li><strong>防过拟合</strong>——少训练几轮，用验证集监控</li>
              </ul>
              <p>
                预训练让模型学会了语言，微调让模型学会了做事。两步走下来，一个能用的文本简化模型就诞生了。
              </p>
            </div>
          </section>
        </Section>

      </article>
    </Layout>
  );
}
