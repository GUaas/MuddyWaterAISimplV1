/**
 * 简言 - 主页面
 * 编辑器工作台风格布局：左侧边栏 + 顶部工具栏 + 中间双栏编辑区 + 右侧工具面板
 */
import { SimplifyProvider, useSimplify } from "@/contexts/SimplifyContext";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import InputPanel from "@/components/InputPanel";
import OutputPanel from "@/components/OutputPanel";
import ToolPanel from "@/components/ToolPanel";
import DragDropOverlay from "@/components/DragDropOverlay";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useCallback } from "react";
import { toast } from "sonner";

function WorkbenchContent() {
  const { simplify, clearResult, currentResult, setInputText } = useSimplify();

  const handleDownload = useCallback(() => {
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
  }, [currentResult]);

  useKeyboardShortcuts({
    onSimplify: simplify,
    onNewSimplify: clearResult,
    onDownload: handleDownload,
  });

  const handleFileDrop = useCallback(
    (file: File) => {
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
          toast.success(`已导入文件：${file.name}`);
        };
        reader.readAsText(file);
      } else {
        setInputText(
          `[模拟导入] 文件 "${file.name}" 的内容已加载。\n\n在实际使用中，系统会解析文件内容并提取文本。当前为前端 Demo 模式，请手动输入文本或使用示例文本进行体验。`
        );
        toast.success(`已导入文件：${file.name}`, {
          description: "Demo 模式下仅模拟文件导入",
        });
      }
    },
    [setInputText]
  );

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-background">
      <DragDropOverlay onFileDrop={handleFileDrop} />

      {/* 左侧边栏 */}
      <Sidebar />

      {/* 主内容区 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* 顶部工具栏 */}
        <TopBar />

        {/* 编辑区 */}
        <div className="flex-1 flex overflow-hidden">
          {/* 中间双栏 */}
          <div className="flex-1 flex overflow-hidden">
            {/* 输入面板 */}
            <div className="flex-1 border-r border-border overflow-hidden">
              <InputPanel />
            </div>

            {/* 输出面板 */}
            <div className="flex-1 overflow-hidden">
              <OutputPanel />
            </div>
          </div>

          {/* 右侧工具面板 */}
          <ToolPanel />
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <SimplifyProvider>
      <WorkbenchContent />
    </SimplifyProvider>
  );
}
