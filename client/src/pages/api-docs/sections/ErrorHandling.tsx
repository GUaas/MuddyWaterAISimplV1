export function ErrorHandling() {
  const errors = [
    {
      code: "400",
      name: "Bad Request",
      description: "请求参数缺失或格式错误",
    },
    {
      code: "401",
      name: "Unauthorized",
      description: "API Key 无效或未提供",
    },
    {
      code: "429",
      name: "Too Many Requests",
      description: "请求频率超限，请稍后重试",
    },
    {
      code: "500",
      name: "Internal Server Error",
      description: "服务器内部错误，请联系技术支持",
    },
  ];

  return (
    <section id="errors" className="mb-12">
      <h2 className="text-2xl font-bold text-slate-900 mb-4">
        错误处理
      </h2>
      <p className="text-slate-600 mb-4">
        简言 API 使用标准的 HTTP 状态码来表示请求的成功或失败。
      </p>

      <div className="space-y-3">
        {errors.map((error, index) => (
          <div
            key={index}
            className="flex items-start gap-4 p-4 border border-slate-200 rounded-lg"
          >
            <span className="px-2 py-1 text-xs font-semibold rounded bg-red-100 text-red-700 shrink-0">
              {error.code}
            </span>
            <div>
              <p className="font-medium text-slate-800">{error.name}</p>
              <p className="text-sm text-slate-600">
                {error.description}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
