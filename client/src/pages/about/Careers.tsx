import { Layout } from "./Layout";

export function Careers() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">加入我们</h2>
      <p className="text-slate-600 leading-relaxed mb-4">
        我们正在寻找志同道合的伙伴加入我们的团队！
      </p>
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <p className="text-slate-700 mb-4"><strong>招聘职位：</strong></p>
        <ul className="list-disc list-inside space-y-2 text-slate-600 mb-4">
          <li>前端开发工程师</li>
          <li>后端开发工程师</li>
          <li>AI/机器学习工程师</li>
          <li>产品经理</li>
        </ul>
        <div className="pt-4 border-t border-blue-200">
          <p className="text-slate-700"><strong>联系方式：</strong> careers@muddywaterai.com</p>
        </div>
      </div>
    </Layout>
  );
}
