/**
 * 输出面板 —— 右侧简化结果展示
 * 包含：简化结果、统计信息、复制/下载操作、对比视图
 */
import { useSimplify } from "@/contexts/SimplifyContext";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Copy,
  Download,
  CheckCircle2,
  ArrowDownRight,
  FileOutput,
  Loader2,
  Sparkles,
  SplitSquareHorizontal,
  FileText,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

type DiffSegment = {
  text: string;
  type: "equal" | "delete" | "insert";
};

function computeDiff(original: string, simplified: string): DiffSegment[] {
  const originalChars = original.split("");
  const simplifiedChars = simplified.split("");

  const m = originalChars.length;
  const n = simplifiedChars.length;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (originalChars[i - 1] === simplifiedChars[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const segments: DiffSegment[] = [];
  let i = m, j = n;

  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && originalChars[i - 1] === simplifiedChars[j - 1]) {
      segments.unshift({ text: originalChars[i - 1], type: "equal" });
      i--;
      j--;
    } else if (j > 0 && (i === 0 || dp[i][j - 1] >= dp[i - 1][j])) {
      segments.unshift({ text: simplifiedChars[j - 1], type: "insert" });
      j--;
    } else {
      segments.unshift({ text: originalChars[i - 1], type: "delete" });
      i--;
    }
  }

  const merged: DiffSegment[] = [];
  for (const seg of segments) {
    if (merged.length === 0 || merged[merged.length - 1].type !== seg.type) {
      merged.push({ ...seg });
    } else {
      merged[merged.length - 1].text += seg.text;
    }
  }

  return merged;
}

export default function OutputPanel() {
  const { currentResult, isProcessing, streamedText } = useSimplify();
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<"result" | "compare">("result");

  const handleCopy = async () => {
    if (!currentResult?.simplifiedText) return;
    try {
      await navigator.clipboard.writeText(currentResult.simplifiedText);
      setCopied(true);
      toast.success("已复制到剪贴板");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("复制失败");
    }
  };

  const handleDownload = () => {
    if (!currentResult?.simplifiedText) return;

    const blob = new Blob([currentResult.simplifiedText], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `简言_简化结果_${new Date().toLocaleDateString("zh-CN").replace(/\//g, "-")}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("文件已下载");
  };

  return (
    <div className="flex flex-col h-full">
      {/* 面板头部 */}
      <div className="px-5 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileOutput className="w-4 h-4 text-accent" />
          <span className="text-sm font-medium text-foreground">简化结果</span>
          {currentResult && (
            <motion.span
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-xs bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-medium flex items-center gap-1"
            >
              <ArrowDownRight className="w-3 h-3" />
              减少 {currentResult.reductionRate}%
            </motion.span>
          )}
        </div>
        {currentResult && (
          <div className="flex items-center gap-1">
            {/* 视图切换 */}
            <div className="flex items-center bg-secondary rounded-md p-0.5 mr-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setViewMode("result")}
                    className={`p-1 rounded transition-colors ${viewMode === "result" ? "bg-card shadow-sm" : "hover:bg-card/50"}`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>结果视图</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setViewMode("compare")}
                    className={`p-1 rounded transition-colors ${viewMode === "compare" ? "bg-card shadow-sm" : "hover:bg-card/50"}`}
                  >
                    <SplitSquareHorizontal className="w-3.5 h-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent>对比视图</TooltipContent>
              </Tooltip>
            </div>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleCopy}>
                  {copied ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </Button>
              </TooltipTrigger>
              <TooltipContent>{copied ? "已复制" : "复制"}</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger asChild>
                <Button variant="ghost" size="icon" className="h-7 w-7" onClick={handleDownload}>
                  <Download className="w-3.5 h-3.5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>下载为文件</TooltipContent>
            </Tooltip>
          </div>
        )}
      </div>

      {/* 结果展示区 */}
      <div className="flex-1 overflow-auto">
        <AnimatePresence mode="wait">
          {isProcessing && streamedText ? (
            <motion.div
              key="streaming"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-5"
            >
              <p
                className="text-sm leading-[1.8] text-foreground whitespace-pre-wrap"
                style={{ fontFamily: "'Noto Sans SC', 'DM Sans', sans-serif" }}
              >
                {streamedText}
                <span className="inline-block w-0.5 h-4 bg-accent ml-0.5 animate-pulse align-text-bottom" />
              </p>
              <p className="text-xs text-muted-foreground mt-4">正在持续简化文本...</p>
            </motion.div>
          ) : isProcessing ? (
            <motion.div
              key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center gap-4 p-8"
            >
              <div className="relative">
                <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center">
                  <Loader2 className="w-7 h-7 text-accent animate-spin" />
                </div>
              </div>
              <div className="text-center">
                <p className="text-sm font-medium text-foreground">正在简化文本...</p>
                <p className="text-xs text-muted-foreground mt-1.5">AI 正在分析并提炼核心内容</p>
              </div>
              <div className="flex gap-1.5 mt-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-accent"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{
                      duration: 1.2,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  />
                ))}
              </div>
            </motion.div>
          ) : currentResult ? (
            viewMode === "compare" ? (
              <motion.div
                key="compare"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full p-4"
              >
                <div className="flex items-center gap-1.5 mb-3">
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">对比</span>
                  <span className="text-[10px] text-red-500">红色删除</span>
                  <span className="text-[10px] text-blue-500">蓝色新增</span>
                </div>
                <div className="text-sm leading-[1.8] text-foreground whitespace-pre-wrap" style={{ fontFamily: "'Noto Sans SC', 'DM Sans', sans-serif" }}>
                  {(() => {
                    const diff = computeDiff(currentResult.originalText, currentResult.simplifiedText);
                    return diff.map((seg, idx) => {
                      if (seg.type === "delete") {
                        return (
                          <span key={idx} className="bg-red-100 text-red-700 line-through px-0.5 rounded">
                            {seg.text}
                          </span>
                        );
                      }
                      if (seg.type === "insert") {
                        return (
                          <span key={idx} className="bg-blue-100 text-blue-700 px-0.5 rounded">
                            {seg.text}
                          </span>
                        );
                      }
                      return <span key={idx}>{seg.text}</span>;
                    });
                  })()}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-5"
              >
                <p
                  className="text-sm leading-[1.8] text-foreground whitespace-pre-wrap"
                  style={{ fontFamily: "'Noto Sans SC', 'DM Sans', sans-serif" }}
                >
                  {currentResult.simplifiedText}
                </p>
              </motion.div>
            )
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full flex flex-col items-center justify-center gap-5 p-8"
            >
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-accent/5 to-accent/15 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-accent/40" />
              </div>
              <div className="text-center max-w-[260px]">
                <p className="text-sm font-medium text-foreground/80">等待简化</p>
                <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                  在左侧输入文本后点击"简化"按钮，或使用快捷键 <kbd className="text-[10px] px-1 py-0.5 rounded bg-secondary border border-border font-mono">Ctrl</kbd> + <kbd className="text-[10px] px-1 py-0.5 rounded bg-secondary border border-border font-mono">Enter</kbd>
                </p>
              </div>
              <div className="flex items-center gap-2 mt-2">
                <div className="w-8 h-px bg-border" />
                <span className="text-[10px] text-muted-foreground/50">或拖拽文件到此处</span>
                <div className="w-8 h-px bg-border" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 底部统计栏 */}
      {currentResult && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 py-3 border-t border-border"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <StatItem label="原文" value={`${currentResult.originalWordCount} 字`} />
              <div className="w-px h-4 bg-border" />
              <StatItem label="简化后" value={`${currentResult.simplifiedWordCount} 字`} accent />
              <div className="w-px h-4 bg-border" />
              <StatItem label="压缩率" value={`${currentResult.reductionRate}%`} accent />
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-24 h-1.5 rounded-full bg-secondary overflow-hidden">
                <motion.div
                  className="h-full rounded-full bg-accent"
                  initial={{ width: 0 }}
                  animate={{ width: `${100 - currentResult.reductionRate}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function StatItem({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[11px] text-muted-foreground">{label}</span>
      <span className={`text-xs font-semibold tabular-nums ${accent ? "text-emerald-600" : "text-foreground"}`}>
        {value}
      </span>
    </div>
  );
}
