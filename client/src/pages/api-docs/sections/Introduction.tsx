export function Introduction() {
  return (
    <section id="introduction" className="mb-12">
      <h1 className="text-3xl font-bold text-slate-900 mb-4">
        关于简言
      </h1>
      <p className="text-slate-600 leading-relaxed mb-4">
        简言 API 是一个强大的智能文本简化接口，由 MuddyWaterAI 团队提供支持。
        通过先进的自然语言处理技术，帮助开发者将复杂冗长的文本转化为简洁、易懂的形式。
      </p>
      <p className="text-slate-600 leading-relaxed mb-4">
        简言的核心功能包括：
      </p>
      <ul className="list-disc list-inside space-y-2 text-slate-600 mb-4">
        <li>智能文本压缩与简化</li>
        <li>保留核心语义信息</li>
        <li>支持多种语言</li>
        <li>快速响应，高吞吐量</li>
        <li>易于集成的 RESTful API</li>
      </ul>
      <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
        <p className="text-sm text-slate-700">
          <strong>基础 URL:</strong>
          <code className="ml-2 px-2 py-0.5 bg-white rounded border border-slate-200 text-blue-600">
            https://api.muddywaterai.com/v1
          </code>
        </p>
      </div>
    </section>
  );
}
