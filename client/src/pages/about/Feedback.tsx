import { Layout } from "./Layout";

export function Feedback() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">反馈建议</h2>
      <p className="text-slate-600 mb-4">我们非常重视用户的反馈。如果你对简言有任何建议或想法，欢迎告诉我们：</p>
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-100">
        <ul className="space-y-2 text-slate-700">
          <li className="flex items-start gap-2">
            <span className="text-blue-600">💡</span>
            <span>功能建议：新功能需求或改进意见</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">🐛</span>
            <span>问题反馈：遇到的 Bug 或异常情况</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">📝</span>
            <span>使用体验：产品使用过程中的感受</span>
          </li>
        </ul>
        <div className="mt-4 pt-4 border-t border-blue-200">
          <p className="text-slate-600 text-sm">反馈邮箱：feedback@muddywaterai.com</p>
        </div>
      </div>
    </Layout>
  );
}
