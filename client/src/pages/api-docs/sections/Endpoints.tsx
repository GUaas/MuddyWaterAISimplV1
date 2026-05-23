import { CodeBlock } from "../components/CodeBlock";
import { MethodBadge } from "../components/MethodBadge";
import { ParamsTable } from "../components/ParamsTable";

export function Endpoints() {
  const parameters = [
    {
      name: "text",
      type: "string",
      required: true,
      description: "需要简化的文本内容",
    },
    {
      name: "model",
      type: "string",
      required: false,
      description: "使用的模型名称",
      default: "muddywater-v1",
    },
    {
      name: "max_length",
      type: "integer",
      required: false,
      description: "最大输出长度",
      default: "500",
    },
  ];

  const responseExample = {
    success: true,
    simplified_text: "简言通过AI技术帮助用户简化文本。",
    original_length: 45,
    simplified_length: 18,
    model: "muddywater-v1",
  };

  return (
    <section id="endpoints" className="mb-12">
      <h2 className="text-2xl font-bold text-slate-900 mb-4">
        端点
      </h2>

      <div className="mb-8">
        <div className="flex items-center gap-2 mb-3">
          <MethodBadge method="POST" />
          <code className="text-sm text-slate-700">
            /simplify
          </code>
        </div>
        <p className="text-slate-600 mb-4">
          简化输入的文本内容，返回简化后的文本。
        </p>

        <h3 className="text-lg font-semibold text-slate-800 mb-2">
          请求体
        </h3>
        <ParamsTable parameters={parameters} />

        <h3 className="text-lg font-semibold text-slate-800 mb-2 mt-6">
          响应示例
        </h3>
        <CodeBlock
          code={JSON.stringify(responseExample, null, 2)}
          title="JSON Response"
        />
      </div>
    </section>
  );
}
