export function Support() {
  const faqs = [
    {
      question: "简言支持哪些语言的文本简化？",
      answer: "目前主要支持中文简体和繁体，未来会陆续支持英文、日文、韩文等主流语言。",
    },
    {
      question: "API 的调用频率有限制吗？",
      answer: "免费用户每分钟 20 次调用，专业版用户每分钟 100 次调用，企业用户无限制。",
    },
    {
      question: "如何获取 API Key？",
      answer: "注册并登录 MuddyWaterAI 控制台，在「API 设置」页面可以创建和管理你的 API Key。",
    },
    {
      question: "文本简化后会自动保存吗？",
      answer: "不会。简言 API 是一个无状态服务，不会保存任何请求数据。每次调用后结果直接返回。",
    },
    {
      question: "支持批量处理吗？",
      answer: "是的，我们支持批量文本简化。可以通过将多个文本放入数组中一次性提交。",
    },
  ];

  return (
    <>
      <section id="faq" className="mb-12">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">
          常见问题
        </h2>
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="border border-slate-200 rounded-lg p-4 hover:border-blue-300 transition-colors"
            >
              <h3 className="font-semibold text-slate-800 mb-2">
                {faq.question}
              </h3>
              <p className="text-slate-600 text-sm">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="mb-12">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">
          联系我们
        </h2>
        <p className="text-slate-600 mb-4">
          如果你有任何问题或建议，欢迎通过以下方式联系我们：
        </p>
        <div className="bg-slate-50 rounded-lg p-6 border border-slate-200 space-y-3">
          <p className="text-slate-700">
            <strong>技术支持：</strong>support@muddywaterai.com
          </p>
          <p className="text-slate-700">
            <strong>商务合作：</strong>business@muddywaterai.com
          </p>
          <p className="text-slate-700">
            <strong>官方网站：</strong>https://muddywaterai.com
          </p>
          <p className="text-slate-700">
            <strong>工作时间：</strong>周一至周五 9:00-18:00（节假日除外）
          </p>
        </div>
      </section>

      <section id="feedback" className="mb-12">
        <h2 className="text-2xl font-bold text-slate-900 mb-4">
          反馈建议
        </h2>
        <p className="text-slate-600 mb-4">
          我们非常重视用户的反馈。如果你对简言有任何建议或想法，欢迎告诉我们：
        </p>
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
            <p className="text-slate-600 text-sm">
              反馈邮箱：feedback@muddywaterai.com
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
