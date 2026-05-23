import { Check, Copy } from "lucide-react";
import { useState } from "react";

interface CodeBlockProps {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
  title?: string;
}

export function CodeBlock({ code, language = "bash", title, showLineNumbers = false }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 rounded-lg p-4 overflow-x-auto">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-slate-400 uppercase">
          {title || language}
        </span>
        <button
          onClick={handleCopy}
          className="text-slate-400 hover:text-white transition-colors"
          aria-label="复制代码"
        >
          {copied ? (
            <Check className="w-4 h-4" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </button>
      </div>
      <pre className="text-sm text-slate-100 font-mono overflow-x-auto">
        {code}
      </pre>
    </div>
  );
}
