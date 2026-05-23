import { CodeBlock } from "../components/CodeBlock";

export function Authentication() {
  const authHeaderCode = `Authorization: Bearer YOUR_API_KEY`;

  return (
    <section id="authentication" className="mb-12">
      <h2 className="text-2xl font-bold text-slate-900 mb-4">
        认证
      </h2>
      <p className="text-slate-600 mb-4">
        简言 API 使用 API Key 进行认证。你可以在控制台中获取你的 API Key。
      </p>
      <CodeBlock code={authHeaderCode} title="请求头" />
      <div className="mt-4 bg-amber-50 border border-amber-200 rounded-lg p-4">
        <p className="text-sm text-amber-800">
          <strong>⚠️ 安全提示:</strong> 请妥善保管你的 API Key，不要在客户端代码中暴露。
        </p>
      </div>
    </section>
  );
}
