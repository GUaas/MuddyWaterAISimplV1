/**
 * 输入面板 —— 左侧文本输入区域
 * 包含：文本输入、文件上传、示例文本、模式选择、简化按钮、字数统计
 */
import { useSimplify } from "@/contexts/SimplifyContext";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  Upload,
  Zap,
  FileText,
  X,
  BookOpen,
  Loader2,
  Clipboard,
  RotateCcw,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { EXAMPLE_TEXTS } from "@/lib/mock-data";
import { motion } from "framer-motion";

export default function InputPanel() {
  const { inputText, setInputText, simplify, isProcessing, clearResult } = useSimplify();
  const [uploadedFile, setUploadedFile] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const wordCount = inputText.replace(/\s/g, "").length;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedExtensions = [".txt", ".md", ".pdf", ".docx"];
    const ext = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();

    if (!allowedExtensions.includes(ext)) {
      toast.error("暂不支持该文件格式", {
        description: "目前支持 .txt、.md、.pdf、.docx 格式",
      });
      return;
    }

    if (ext === ".txt" || ext === ".md") {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const content = ev.target?.result as string;
        setInputText(content);
        setUploadedFile(file.name);
        toast.success(`已导入文件：${file.name}`);
      };
      reader.readAsText(file);
    } else {
      setInputText(
        `[模拟导入] 文件 "${file.name}" 的内容已加载。\n\n在实际使用中，系统会解析文件内容并提取文本。当前为前端 Demo 模式，请手动输入文本或使用示例文本进行体验。`
      );
      setUploadedFile(file.name);
      toast.success(`已导入文件：${file.name}`, {
        description: "Demo 模式下仅模拟文件导入",
      });
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputText(text);
        toast.success("已从剪贴板粘贴");
      }
    } catch {
      toast.error("无法访问剪贴板");
    }
  };

  const handleClear = () => {
    setInputText("");
    setUploadedFile(null);
    clearResult();
  };

  return (
    <div className="flex flex-col h-full">
      {/* 面板头部 */}
      <div className="px-5 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">原始文本</span>
          {uploadedFile && (
            <motion.span
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full flex items-center gap-1"
            >
              <FileText className="w-2.5 h-2.5" />
              {uploadedFile}
              <button
                onClick={() => {
                  setUploadedFile(null);
                  setInputText("");
                }}
                className="hover:text-destructive ml-0.5"
              >
                <X className="w-3 h-3" />
              </button>
            </motion.span>
          )}
        </div>
        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handlePaste}>
                <Clipboard className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>粘贴</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>上传文件 (.txt, .md, .pdf, .docx)</TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <BookOpen className="w-3.5 h-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <div className="px-2 py-1.5 text-[10px] font-medium text-muted-foreground uppercase tracking-wider">
                示例文本
              </div>
              {EXAMPLE_TEXTS.map((example) => (
                <DropdownMenuItem
                  key={example.title}
                  onClick={() => {
                    setInputText(example.text);
                    toast.success(`已加载示例：${example.title}`);
                  }}
                >
                  <FileText className="w-3.5 h-3.5 mr-2 text-muted-foreground" />
                  {example.title}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {inputText && (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleClear}>
                  <RotateCcw className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>清空</TooltipContent>
            </Tooltip>
          )}
        </div>
      </div>

      {/* 文本输入区 */}
      <div className="flex-1 relative overflow-hidden">
        <Textarea
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="在此输入需要简化的文本，或上传文件、拖拽文件到页面..."
          className="h-full w-full resize-none border-0 rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 p-5 text-sm leading-[1.8] placeholder:text-muted-foreground/40 overflow-y-auto scrollbar-hide"
          style={{ fontFamily: "'Noto Sans SC', 'DM Sans', sans-serif" }}
        />
      </div>

      {/* 底部操作栏 */}
      <div className="px-4 py-3 border-t border-border flex items-center justify-between gap-3 bg-card/50">
        <div className="flex items-center gap-3">
          <span className="text-xs text-muted-foreground bg-secondary/50 px-2.5 py-1 rounded-md font-medium">
            Simpl V1
          </span>

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground tabular-nums">
              {wordCount.toLocaleString()} 字
            </span>
            {wordCount > 0 && (
              <div className="w-16 h-1 rounded-full bg-secondary overflow-hidden">
                <div
                  className="h-full rounded-full bg-accent/60 transition-all duration-300"
                  style={{ width: `${Math.min(100, (wordCount / 500) * 100)}%` }}
                />
              </div>
            )}
          </div>
        </div>

        <motion.div whileTap={{ scale: 0.97 }}>
          <Button
            onClick={simplify}
            disabled={!inputText.trim() || isProcessing}
            className="bg-accent hover:bg-accent/90 text-accent-foreground h-9 px-6 text-sm font-medium shadow-sm"
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
                简化中...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 mr-1.5" />
                简化
              </>
            )}
          </Button>
        </motion.div>
      </div>

      {/* 隐藏的文件输入 */}
      <input
        ref={fileInputRef}
        type="file"
        className="hidden"
        accept=".txt,.md,.pdf,.docx"
        onChange={handleFileUpload}
      />
    </div>
  );
}
