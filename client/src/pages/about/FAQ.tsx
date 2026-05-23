import { Layout } from "./Layout";

export function FAQ() {
  const faqs = [
    { q: "简言支持哪些语言的文本简化？", a: "目前主要支持中文简体和繁体，未来会陆续支持英文、日文、韩文等主流语言。" },
    { q: "API 的调用频率有限制吗？", a: "免费用户每分钟 20 次调用，专业版用户每分钟 100 次调用，企业用户无限制。" },
    { q: "如何获取 API Key？", a: "注册并登录 MuddyWaterAI 控制台，在「API 设置」页面可以创建和管理你的 API Key。" },
    { q: "支持批量处理吗？", a: "是的，我们支持批量文本简化。可以通过将多个文本放入数组中一次性提交。" },
  ];

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">常见问题</h2>
      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <div key={index} className="border border-slate-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
            <h3 className="font-semibold text-slate-800 mb-2">{faq.q}</h3>
            <p className="text-slate-600 text-sm">{faq.a}</p>
          </div>
        ))}
      </div>
    </Layout>
  );
}
