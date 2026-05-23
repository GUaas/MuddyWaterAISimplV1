import { Layout } from "./Layout";

export function Contact() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">联系我们</h2>
      <div className="bg-slate-50 rounded-lg p-6 border border-slate-200 space-y-3">
        <p className="text-slate-700"><strong>技术支持：</strong>support@muddywaterai.com</p>
        <p className="text-slate-700"><strong>商务合作：</strong>business@muddywaterai.com</p>
        <p className="text-slate-700"><strong>官方网站：</strong>https://muddywaterai.com</p>
        <p className="text-slate-700"><strong>工作时间：</strong>周一至周五 9:00-18:00</p>
      </div>
    </Layout>
  );
}
