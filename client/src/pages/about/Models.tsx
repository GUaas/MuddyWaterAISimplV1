import { Layout } from "./Layout";

export function Models() {
  const models = [
    { name: "muddywater-v1", badge: "推荐", description: "最新一代文本简化模型，平衡了压缩率和语义保留。适合大多数场景使用。", context: "4,096 tokens" },
    { name: "muddywater-v1-turbo", badge: null, description: "轻量级快速模型，响应速度快，适合对延迟敏感的场景。", context: "2,048 tokens" },
    { name: "muddywater-v1-precision", badge: null, description: "高精度版本，保留更多细节信息，适合学术和专业文档。", context: "8,192 tokens" },
  ];

  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">模型</h2>
      <p className="text-slate-600 mb-6">我们提供多种文本简化模型，你可以根据需求选择合适的模型。</p>
      
      <div className="space-y-4">
        {models.map((model, index) => (
          <div key={index} className="border border-slate-200 rounded-lg p-4 hover:border-blue-300 transition-colors">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-lg font-semibold text-slate-800">{model.name}</h3>
              {model.badge && (
                <span className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded">{model.badge}</span>
              )}
            </div>
            <p className="text-slate-600 text-sm mb-2">{model.description}</p>
            <span className="text-xs text-slate-500">上下文窗口: {model.context}</span>
          </div>
        ))}
      </div>
    </Layout>
  );
}
