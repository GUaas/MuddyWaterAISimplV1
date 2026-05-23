import { Layout } from "./Layout";
import { CodeBlock } from "@/components/CodeBlock";

export function CodeExample() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">代码示例</h2>
      <p className="text-slate-600 mb-6">以下是使用不同编程语言调用简言 API 的示例代码。</p>
      
      <CodeBlock
        code={`curl -X POST https://api.muddywaterai.com/v1/simplify \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "简言是一款智能文本简化工具，由 MuddyWaterAI 团队打造。",
    "model": "muddywater-v1"
  }'`}
        title="cURL"
      />
    </Layout>
  );
}
