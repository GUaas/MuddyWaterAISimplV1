import { Layout } from "./Layout";

export function Team() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">团队介绍</h2>
      <p className="text-slate-600 leading-relaxed mb-4">
        简言由 MuddyWaterAI 团队打造，我们的团队由一群热爱 AI 和自然语言处理的技术专家组成。
        团队成员来自国内外知名高校和科技公司，在 AI 领域拥有丰富的研发经验。
      </p>
    </Layout>
  );
}
