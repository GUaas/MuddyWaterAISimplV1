/**
 * 顶部工具栏 —— 全局操作和状态显示
 */
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { Separator } from "@/components/ui/separator";
import {
  HelpCircle,
  Bell,
  Search,
  Command,
  Settings,
  FileText,
  Loader2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect, useCallback, useRef } from "react";
import { searchSummary, SearchResponse, SearchResult, getHistoryDetail } from "@/services/historyApi";
import { useSimplify } from "@/contexts/SimplifyContext";

export default function TopBar() {
  const [isFocused, setIsFocused] = useState(false);
  const [keyword, setKeyword] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResponse | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const { loadResult } = useSimplify();
  const searchRef = useRef<HTMLDivElement>(null);

  const handleSearch = useCallback(async (searchKeyword: string) => {
    if (!searchKeyword || searchKeyword.length < 2) {
      return;
    }

    setIsSearching(true);
    try {
      const results = await searchSummary(searchKeyword);
      setSearchResults(results);
    } catch (error) {
      toast.error("搜索失败，请重试");
      setSearchResults(null);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      if (keyword.length >= 2) {
        handleSearch(keyword);
      } else {
        setSearchResults(null);
      }
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [keyword, handleSearch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsFocused(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleResultClick = async (result: SearchResult) => {
    setKeyword("");
    setSearchResults(null);
    setIsFocused(false);

    try {
      const detail = await getHistoryDetail(result.recordId);
      loadResult({
        id: detail.recordId,
        originalText: detail.originalContent,
        simplifiedText: detail.simplifiedContent,
        originalWordCount: detail.originalLength,
        simplifiedWordCount: detail.simplifiedLength,
        reductionRate: Math.round((1 - detail.compressRate / 100) * 100),
        timestamp: new Date(detail.createdAt),
        mode: "SimplV1",
        isFromHistory: true,
      });
    } catch {
      toast.error("加载记录失败");
    }
  };

  const handleClear = () => {
    setKeyword("");
    setSearchResults(null);
  };

  const showDropdown = isFocused && keyword.length >= 2;

  return (
    <>
      <header className="h-11 border-b border-border bg-card flex items-center justify-between px-4 shrink-0">
        {/* 左侧 - 面包屑/路径 */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">工作区</span>
          <span className="text-xs text-muted-foreground">/</span>
          <span className="text-xs font-medium text-foreground">文本简化</span>
        </div>

        {/* 中间 - 搜索 */}
        <div ref={searchRef} className="hidden md:block relative max-w-[280px] w-full">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors ${
              isFocused
                ? "bg-background border border-border shadow-sm"
                : "bg-secondary/50 hover:bg-secondary"
            }`}
          >
            <Search className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
            <input
              type="text"
              placeholder="搜索历史记录..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onFocus={() => setIsFocused(true)}
              className="bg-transparent text-xs text-muted-foreground placeholder:text-muted-foreground outline-none w-full min-w-0"
            />
            {keyword && (
              <button
                onClick={handleClear}
                className="shrink-0 hover:bg-secondary rounded p-0.5"
              >
                <X className="w-3 h-3 text-muted-foreground" />
              </button>
            )}
            {!keyword && (
              <div className="ml-auto flex items-center gap-0.5 shrink-0">
                <kbd className="text-[10px] px-1 py-0.5 rounded bg-background border border-border font-mono">
                  <Command className="w-2.5 h-2.5 inline" />
                </kbd>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-background border border-border font-mono">
                  K
                </kbd>
              </div>
            )}
          </div>

          {/* 下拉搜索结果 */}
          {showDropdown && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-background border border-border rounded-md shadow-lg max-h-[400px] overflow-y-auto z-50">
              {isSearching ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                </div>
              ) : searchResults ? (
                searchResults.count === 0 ? (
                  <div className="text-center py-6 text-sm text-muted-foreground">
                    未找到相关记录
                  </div>
                ) : (
                  <>
                    <div className="px-3 py-2 text-xs text-muted-foreground border-b border-border sticky top-0 bg-background">
                      找到 {searchResults.count} 条记录
                    </div>
                    {searchResults.records.map((result) => (
                      <button
                        key={result.recordId}
                        onClick={() => handleResultClick(result)}
                        className="flex items-start gap-3 p-3 hover:bg-secondary/50 transition-colors text-left w-full border-b border-border last:border-b-0"
                      >
                        <FileText className="w-4 h-4 mt-0.5 shrink-0 text-muted-foreground" />
                        <div className="flex flex-col gap-1 min-w-0 flex-1">
                          <div className="font-medium text-sm truncate">
                            {result.title || "无标题"}
                          </div>
                          <div className="flex items-center gap-3 text-xs text-muted-foreground">
                            <span>原始 {result.originalLength} 字</span>
                            <span>简化 {result.simplifiedLength} 字</span>
                            <span>压缩率 {result.compressRate}%</span>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {result.createdAt}
                          </div>
                        </div>
                      </button>
                    ))}
                  </>
                )
              ) : null}
            </div>
          )}
        </div>

        {/* 右侧 - 操作按钮 */}
        <div className="flex items-center gap-1">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => toast.info("帮助文档即将上线")}
              >
                <HelpCircle className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>帮助</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 relative"
                onClick={() => toast.info("通知功能即将上线")}
              >
                <Bell className="w-3.5 h-3.5" />
                <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-accent" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>通知</TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="h-5 mx-1" />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => toast.info("设置功能即将上线")}
              >
                <Settings className="w-3.5 h-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>设置</TooltipContent>
          </Tooltip>
        </div>
      </header>
    </>
  );
}