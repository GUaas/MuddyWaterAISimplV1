import { useState } from "react";
import { CodeBlock } from "../components/CodeBlock";

export function CodeExample() {
  const [activeTab, setActiveTab] = useState<"curl" | "javascript" | "python">("curl");

  const curlCode = `curl -X POST https://api.muddywaterai.com/v1/simplify \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "text": "简言是一款智能文本简化工具，由 MuddyWaterAI 团队打造。我们致力于帮助用户将复杂的文本内容转化为简洁、易懂的形式。",
    "model": "muddywater-v1"
  }'`;

  const javascriptCode = `const response = await fetch('https://api.muddywaterai.com/v1/simplify', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer YOUR_API_KEY',
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    text: '简言是一款智能文本简化工具...',
    model: 'muddywater-v1'
  })
});

const data = await response.json();
console.log(data.simplified_text);`;

  const pythonCode = `import requests

response = requests.post(
    'https://api.muddywaterai.com/v1/simplify',
    headers={
        'Authorization': 'Bearer YOUR_API_KEY',
        'Content-Type': 'application/json'
    },
    json={
        'text': '简言是一款智能文本简化工具...',
        'model': 'muddywater-v1'
    }
)

data = response.json()
print(data['simplified_text'])`;

  const codeMap = {
    curl: curlCode,
    javascript: javascriptCode,
    python: pythonCode,
  };

  return (
    <section id="code-example" className="mb-12">
      <h2 className="text-2xl font-bold text-slate-900 mb-4">
        代码示例
      </h2>
      <p className="text-slate-600 mb-6">
        以下是使用不同编程语言调用简言 API 的示例代码。
      </p>

      <div className="mb-6">
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setActiveTab("curl")}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              activeTab === "curl"
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            cURL
          </button>
          <button
            onClick={() => setActiveTab("javascript")}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              activeTab === "javascript"
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            JavaScript
          </button>
          <button
            onClick={() => setActiveTab("python")}
            className={`px-3 py-1 text-sm rounded-md transition-colors ${
              activeTab === "python"
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Python
          </button>
        </div>

        <CodeBlock code={codeMap[activeTab]} title={activeTab} />
      </div>
    </section>
  );
}
