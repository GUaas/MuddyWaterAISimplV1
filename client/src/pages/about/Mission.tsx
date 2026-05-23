import { Layout } from "./Layout";

export function Mission() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">我们的使命</h2>
      <p className="text-slate-600 leading-relaxed mb-4">
        我们的使命是通过先进的 AI 技术，帮助每个人都能更轻松地处理和理解大量文本信息。
      </p>
      <div className="bg-slate-50 rounded-lg p-6 border border-slate-200">
        <h3 className="font-semibold text-slate-800 mb-3">核心价值观</h3>
        <ul className="space-y-2 text-slate-600">
          <li className="flex items-start gap-2">
            <span className="text-blue-600">✓</span>
            <span><strong>用户至上：</strong>始终以用户需求为出发点</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">✓</span>
            <span><strong>技术创新：</strong>持续探索 AI 技术的边界</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">✓</span>
            <span><strong>质量为本：</strong>提供稳定可靠的服务</span>
          </li>
        </ul>
      </div>
    </Layout>
  );
}
