/**
 * 右侧工具面板 —— 可折叠的辅助面板
 * 包含：导出选项、AI报告生成、关于信息
 */
import { useSimplify } from "@/contexts/SimplifyContext";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  PanelRightClose,
  PanelRightOpen,
  Info,
  Download,
  FileJson,
  FileSpreadsheet,
  FileText,
  Sparkles,
  FileCode,
  FileType,
  X,
  RefreshCw,
  Eye,
} from "lucide-react";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { useLocation } from "wouter";

type ReportStatus = "idle" | "loading" | "success" | "error";

interface ReportProgress {
  status: ReportStatus;
  progress: number;
  message: string;
  html?: string;
  isExisting?: boolean;
  generatedAt?: string;
}

export default function ToolPanel() {
  const { currentResult } = useSimplify();
  const [, navigate] = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [reportProgress, setReportProgress] = useState<ReportProgress>({
    status: "idle",
    progress: 0,
    message: "",
  });
  const [previewHtml, setPreviewHtml] = useState<string | null>(null);
  const [hasReport, setHasReport] = useState(false);

  const resetProgress = () => {
    setReportProgress({ status: "idle", progress: 0, message: "" });
  };

  const handleExport = (format: string) => {
    if (!currentResult) {
      toast.error("暂无可导出的内容");
      return;
    }

    let content = "";
    let mimeType = "text/plain";
    let extension = "txt";

    switch (format) {
      case "txt":
        content = currentResult.simplifiedText;
        break;
      case "md":
        content = `# 简言 - 简化结果\n\n## 原文\n\n${currentResult.originalText}\n\n## 简化结果\n\n${currentResult.simplifiedText}\n\n---\n\n- 模式：${currentResult.mode}\n- 原文字数：${currentResult.originalWordCount}\n- 简化字数：${currentResult.simplifiedWordCount}\n- 压缩率：${currentResult.reductionRate}%\n- 时间：${currentResult.timestamp.toLocaleString("zh-CN")}\n`;
        mimeType = "text/markdown";
        extension = "md";
        break;
      case "json":
        content = JSON.stringify(
          {
            original: currentResult.originalText,
            simplified: currentResult.simplifiedText,
            mode: currentResult.mode,
            stats: {
              originalWordCount: currentResult.originalWordCount,
              simplifiedWordCount: currentResult.simplifiedWordCount,
              reductionRate: currentResult.reductionRate,
            },
            timestamp: currentResult.timestamp.toISOString(),
          },
          null,
          2
        );
        mimeType = "application/json";
        extension = "json";
        break;
    }

    const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `简言_简化结果.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`已导出为 .${extension} 格式`);
  };

  const handleGenerateHtmlReport = async () => {
    if (!currentResult) {
      toast.error("暂无可生成报告的内容");
      return;
    }

    resetProgress();
    setReportProgress({ status: "loading", progress: 0, message: "正在检查报告状态..." });

    const title = `内容总结报告`;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/summary/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          recordId: currentResult.id,
          title,
        }),
      });

      if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`);
      }

      const reader = response.clone().body?.getReader();
      if (!reader) {
        throw new Error('无法读取响应流');
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let finalData: { html?: string; isExisting?: boolean; generatedAt?: string } = {};

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            try {
              const data = JSON.parse(dataStr);

              if (data.status === 'loading') {
                setReportProgress((prev) => ({
                  ...prev,
                  status: "loading",
                  progress: data.progress || 0,
                  message: data.message || "处理中...",
                }));
              } else if (data.success && data.html) {
                finalData = {
                  html: data.html,
                  isExisting: data.isExisting,
                  generatedAt: data.generatedAt,
                };
              } else if (data.status === 'error') {
                setReportProgress({
                  status: "error",
                  progress: 0,
                  message: data.error || "生成失败",
                });
                toast.error(data.error || "生成失败");
              }
            } catch {
              console.error('解析 SSE 数据失败:', dataStr);
            }
          }
        }
      }

      if (finalData.html) {
        const successMessage = finalData.isExisting ? "已存在报告，直接返回" : "生成完成";
        setHasReport(true);
        setReportProgress({
          status: "success",
          progress: 100,
          message: successMessage,
          html: finalData.html,
          isExisting: finalData.isExisting,
          generatedAt: finalData.generatedAt,
        });
        setPreviewHtml(injectScrollbarHideCSS(finalData.html));
        toast.success(successMessage);
      }
    } catch (error) {
      console.error('生成HTML报告失败:', error);
      setReportProgress({ status: "error", progress: 0, message: "生成失败" });
      toast.error("生成HTML报告失败");
    }
  };

  const closePreview = () => {
    setPreviewHtml(null);
  };

  const injectScrollbarHideCSS = (html: string): string => {
    const scrollbarStyle = `<style>
      html{scrollbar-width:thin!important;scrollbar-color:rgba(0,0,0,0.2) transparent!important}
      html::-webkit-scrollbar{width:6px!important}
      html::-webkit-scrollbar-track{background:transparent!important}
      html::-webkit-scrollbar-thumb{background:rgba(0,0,0,0.2)!important;border-radius:3px!important}
      body{margin:0!important;padding:0!important;overflow:auto!important;height:100%!important}
    </style>`;
    if (html.includes('<head>')) {
      return html.replace('<head>', `<head>${scrollbarStyle}`);
    }
    if (html.includes('<html>')) {
      return html.replace('<html>', `<html>${scrollbarStyle}`);
    }
    return scrollbarStyle + html;
  };

  const handleCheckReport = async () => {
    if (!currentResult) {
      toast.error("暂无可检查的报告");
      return;
    }
    const foundReport = await checkReportStatus(currentResult.id);
    if (foundReport === true) {
      toast.success("已加载已有报告");
    } else if (foundReport === false) {
      toast.info("暂无报告，请点击生成");
    }
  };

  const checkReportStatus = async (recordId: string): Promise<boolean | null> => {
    if (!currentResult || currentResult.id !== recordId) {
      return null;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/summary/get?recordId=${recordId}`, {
        method: 'GET',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`);
      }

      const result = await response.json();
      if (currentResult && currentResult.id === recordId) {
        if (result.code === 200 && result.data?.hasReport) {
          setHasReport(true);
          setPreviewHtml(injectScrollbarHideCSS(result.data.html));
          setReportProgress({
            status: "success",
            progress: 100,
            message: `已存在报告 (${result.data.generatedAt || ''})`,
            html: result.data.html,
            isExisting: true,
            generatedAt: result.data.generatedAt,
          });
          return true;
        } else {
          setHasReport(false);
          setReportProgress({ status: "idle", progress: 0, message: "" });
          return false;
        }
      }
    } catch (error) {
      if (currentResult && currentResult.id === recordId) {
        console.error('检查报告失败:', error);
      }
    }
    return null;
  };

  useEffect(() => {
    if (currentResult) {
      setHasReport(false);
      setPreviewHtml(null);
      resetProgress();
      autoCheckReportStatus(currentResult.id);
    }
  }, [currentResult?.id]);

  const autoCheckReportStatus = async (recordId: string) => {
    if (!currentResult || currentResult.id !== recordId) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/summary/get?recordId=${recordId}`, {
        method: 'GET',
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`);
      }

      const result = await response.json();
      if (currentResult && currentResult.id === recordId) {
        if (result.code === 200 && result.data?.hasReport) {
          setHasReport(true);
        } else {
          setHasReport(false);
        }
      }
    } catch (error) {
      if (currentResult && currentResult.id === recordId) {
        console.error('检查报告失败:', error);
      }
    }
  };

  const handleRegenerateReport = async () => {
    if (!currentResult) {
      toast.error("暂无可重新生成的报告");
      return;
    }

    resetProgress();
    setReportProgress({ status: "loading", progress: 0, message: "正在重新生成报告..." });

    const title = `内容总结报告`;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/summary/regenerate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          recordId: currentResult.id,
          title,
        }),
      });

      if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('无法读取响应流');
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let finalData: { html?: string; isExisting?: boolean; generatedAt?: string } = {};

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6);
            try {
              const data = JSON.parse(dataStr);

              if (data.status === 'loading') {
                setReportProgress((prev) => ({
                  ...prev,
                  status: "loading",
                  progress: data.progress || 0,
                  message: data.message || "处理中...",
                }));
              } else if (data.success && data.html) {
                finalData = {
                  html: data.html,
                  isExisting: data.isExisting,
                  generatedAt: data.generatedAt,
                };
              } else if (data.status === 'error') {
                setReportProgress({
                  status: "error",
                  progress: 0,
                  message: data.error || "重新生成失败",
                });
                toast.error(data.error || "重新生成失败");
              }
            } catch {
              console.error('解析 SSE 数据失败:', dataStr);
            }
          }
        }
      }

      if (finalData.html) {
        setHasReport(true);
        setReportProgress({
          status: "success",
          progress: 100,
          message: "重新生成完成",
          html: finalData.html,
          isExisting: false,
          generatedAt: finalData.generatedAt,
        });
        setPreviewHtml(injectScrollbarHideCSS(finalData.html));
        toast.success("重新生成完成");
      }
    } catch (error) {
      console.error('重新生成报告失败:', error);
      setReportProgress({ status: "error", progress: 0, message: "重新生成失败" });
      toast.error("重新生成报告失败");
    }
  };

  if (collapsed) {
    return (
      <div className="w-12 h-full border-l border-border bg-card flex flex-col items-center py-3 gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setCollapsed(false)}
            >
              <PanelRightOpen className="w-4 h-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="left">展开面板</TooltipContent>
        </Tooltip>
      </div>
    );
  }

  return (
    <>
      <motion.div
        initial={{ width: 0, opacity: 0 }}
        animate={{ width: 248, opacity: 1 }}
        exit={{ width: 0, opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="h-full border-l border-border bg-card flex flex-col overflow-hidden"
      >
        {/* 面板头部 */}
        <div className="px-4 py-3 border-b border-border flex items-center justify-between shrink-0">
          <span className="text-sm font-medium text-foreground">工具面板</span>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7"
            onClick={() => setCollapsed(true)}
          >
            <PanelRightClose className="w-4 h-4" />
          </Button>
        </div>

        <ScrollArea className="flex-1">
          {/* 导出选项 */}
          <div className="p-4">
            <SectionHeader icon={<Download className="w-3.5 h-3.5" />} title="导出格式" />
            <div className="grid grid-cols-3 gap-2">
              <ExportButton icon={<FileText className="w-4 h-4" />} label="TXT" onClick={() => handleExport("txt")} />
              <ExportButton icon={<FileSpreadsheet className="w-4 h-4" />} label="MD" onClick={() => handleExport("md")} />
              <ExportButton icon={<FileJson className="w-4 h-4" />} label="JSON" onClick={() => handleExport("json")} />
            </div>
          </div>

          <Separator />

          {/* AI 报告生成 */}
          <div className="p-4">
            <SectionHeader icon={<Sparkles className="w-3.5 h-3.5" />} title="AI 报告生成" />
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                {!hasReport && (
                  <button
                    onClick={handleGenerateHtmlReport}
                    disabled={reportProgress.status === "loading" || !currentResult}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg bg-secondary/40 hover:bg-secondary/70 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FileCode className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    <span className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground transition-colors">生成报告</span>
                  </button>
                )}
                <button
                  onClick={handleCheckReport}
                  disabled={reportProgress.status === "loading" || !currentResult}
                  className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg bg-secondary/40 hover:bg-secondary/70 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Eye className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                  <span className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground transition-colors">查看报告</span>
                </button>
                {hasReport && (
                  <button
                    onClick={handleRegenerateReport}
                    disabled={reportProgress.status === "loading" || !currentResult}
                    className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg bg-secondary/40 hover:bg-secondary/70 transition-colors group disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <RefreshCw className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                    <span className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground transition-colors">重新生成</span>
                  </button>
                )}
              </div>

              <AnimatePresence>
                {reportProgress.status === "loading" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-2"
                  >
                    <div className="relative h-1.5 bg-secondary rounded-full overflow-hidden">
                      <motion.div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${reportProgress.progress}%` }}
                        transition={{ duration: 0.3 }}
                      />
                    </div>
                    <p className="text-[10px] text-muted-foreground text-center">
                      {reportProgress.message}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </ScrollArea>

        {/* 关于 */}
        <div className="p-4 pt-3 border-t border-border shrink-0">
          <p className="text-[10px] text-muted-foreground/40 mt-2.5 text-left">
            以简驭繁，文思更流畅
          </p>
          <p className="text-[10px] text-muted-foreground/40 mt-1 text-left">
            模型提供 <span className="mx-1">·</span> MuddyWaterAI
          </p>
        </div>
      </motion.div>

      {/* HTML 报告预览弹窗 */}
      <AnimatePresence>
        {previewHtml && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
            onClick={closePreview}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-[90vw] h-[90vh] bg-white rounded-xl shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-3 bg-white/80 hover:bg-white gap-1.5"
                  onClick={() => {
                    const blob = new Blob([previewHtml], { type: 'text/html;charset=utf-8' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `简言_总结报告.html`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    URL.revokeObjectURL(url);
                    toast.success("HTML报告已下载");
                  }}
                >
                  <FileCode className="w-3.5 h-3.5" />
                  <span className="text-xs">HTML</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 bg-white/80 hover:bg-white"
                  onClick={closePreview}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              <iframe
                srcDoc={previewHtml}
                className="w-full h-full border-0"
                title="报告预览"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function SectionHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex items-center gap-1.5 mb-3">
      <span className="text-muted-foreground">{icon}</span>
      <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">{title}</span>
    </div>
  );
}

function ExportButton({ icon, label, onClick }: { icon: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex flex-col items-center gap-1.5 p-2.5 rounded-lg bg-secondary/40 hover:bg-secondary/70 transition-colors group"
    >
      <span className="text-muted-foreground group-hover:text-foreground transition-colors">{icon}</span>
      <span className="text-[10px] font-medium text-muted-foreground group-hover:text-foreground transition-colors">{label}</span>
    </button>
  );
}
