/**
 * 侧边栏组件 —— 编辑器工作台风格
 * 包含：品牌标识、新建按钮、历史记录列表、底部登录退出
 */
import { useSimplify } from "@/contexts/SimplifyContext";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  PenLine,
  Clock,
  Trash2,
  Plus,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  LogOut,
  LogIn,
} from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { AuthDialog } from "@/components/AuthDialog";

const MODE_CONFIG: Record<string, { label: string; color: string }> = {
  SimplV1: { label: "SimplV1", color: "bg-blue-50 text-blue-700" },
};

function formatTime(date: Date): string {
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return "刚刚";
  if (minutes < 60) return `${minutes} 分钟前`;
  if (hours < 24) return `${hours} 小时前`;
  if (days < 7) return `${days} 天前`;
  return date.toLocaleDateString("zh-CN");
}

export default function Sidebar() {
  const { history, clearResult, deleteHistoryItem, clearHistory, loadFromHistory, currentResult } = useSimplify();
  const { user, isAuthenticated, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [authDialogOpen, setAuthDialogOpen] = useState(false);

  return (
    <motion.aside
      className="h-full bg-sidebar border-r border-sidebar-border flex flex-col relative"
      animate={{ width: collapsed ? 56 : 280 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {/* 品牌标识 */}
      <div className="p-4 flex items-center border-b border-sidebar-border shrink-0">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.15 }}
              className="overflow-hidden"
            >
              <h1 className="text-base font-bold text-sidebar-foreground tracking-tight leading-none">简言</h1>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 新建按钮 */}
      <div className="p-3 shrink-0">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              onClick={clearResult}
              className={`w-full bg-accent hover:bg-accent/90 text-accent-foreground shadow-sm ${collapsed ? "px-0 justify-center" : ""}`}
              size={collapsed ? "icon" : "default"}
            >
              <Plus className="w-4 h-4" />
              {!collapsed && <span className="ml-2 font-medium">新建简化</span>}
            </Button>
          </TooltipTrigger>
          {collapsed && <TooltipContent side="right">新建简化</TooltipContent>}
        </Tooltip>
      </div>

      {/* 历史记录 */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <AnimatePresence>
          {!collapsed && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex-1 flex flex-col overflow-hidden"
            >
              <div className="px-4 py-2 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">
                  <Clock className="w-3 h-3" />
                  历史记录
                  {history.length > 0 && (
                    <span className="text-[9px] bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded-full ml-1">
                      {history.length}
                    </span>
                  )}
                </div>
                {history.length > 0 && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <button className="text-[11px] text-muted-foreground hover:text-destructive transition-colors">
                        清空
                      </button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>确认清空历史记录？</AlertDialogTitle>
                        <AlertDialogDescription>
                          此操作将删除所有历史记录，且无法恢复。
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>取消</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => {
                            clearHistory();
                            toast.success("历史记录已清空");
                          }}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          确认清空
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
              </div>

              <ScrollArea className="flex-1 h-0 px-2">
                {history.length === 0 ? (
                  <div className="px-3 py-10 text-center">
                    <PenLine className="w-8 h-8 text-muted-foreground/20 mx-auto mb-3" />
                    <p className="text-xs text-muted-foreground/60">暂无历史记录</p>
                    <p className="text-[10px] text-muted-foreground/40 mt-1">简化文本后将自动保存</p>
                  </div>
                ) : (
                  <div className="space-y-0.5 pb-4">
                    {history.map((item) => {
                      const modeConfig = MODE_CONFIG[item.mode] || MODE_CONFIG.standard;
                      const isActive = currentResult?.id === item.id;

                      return (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -20 }}
                          className="group relative"
                        >
                          <button
                            onClick={() => loadFromHistory(item)}
                            className={`w-full text-left px-3 py-2.5 rounded-lg transition-all duration-150 ${
                              isActive
                                ? "bg-accent/10 border border-accent/20"
                                : "hover:bg-sidebar-accent border border-transparent"
                            }`}
                          >
                            <p className="text-[13px] text-sidebar-foreground line-clamp-2 leading-snug">
                              {(item.originalText || "").slice(0, 60)}
                              {(item.originalText || "").length > 60 ? "..." : ""}
                            </p>
                            <div className="flex items-center gap-2 mt-2">
                              <span className={`text-[10px] px-1.5 py-0.5 rounded-md font-medium ${modeConfig.color}`}>
                                {modeConfig.label}
                              </span>
                              <span className="text-[10px] text-emerald-600 font-semibold">
                                -{item.reductionRate}%
                              </span>
                              <span className="text-[10px] text-muted-foreground/60 ml-auto">
                                {formatTime(item.timestamp)}
                              </span>
                            </div>
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded-md hover:bg-destructive/10"
                          >
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Trash2 className="w-3 h-3 text-muted-foreground hover:text-destructive transition-colors cursor-pointer" />
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>确认删除此记录？</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    删除后无法恢复，确定要删除这条记录吗？
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>取消</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => {
                                      deleteHistoryItem(item.id);
                                      toast.success("已删除");
                                    }}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    确认删除
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </button>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 底部用户区域 */}
      <div className="p-3 border-t border-sidebar-border shrink-0">
        {isAuthenticated ? (
          <div className={`flex items-center gap-2 ${collapsed ? "justify-center" : ""}`}>
            <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center shrink-0">
              <span className="text-xs font-medium text-accent">{user?.username?.charAt(0).toUpperCase()}</span>
            </div>
            {!collapsed && (
              <span className="text-sm text-sidebar-foreground truncate flex-1">{user?.username}</span>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 shrink-0"
                  onClick={() => {
                    logout();
                    toast.success("已登出");
                  }}
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </TooltipTrigger>
              {collapsed && <TooltipContent side="right">登出</TooltipContent>}
            </Tooltip>
          </div>
        ) : (
          <div className={`flex items-center justify-between w-full ${collapsed ? "justify-center" : "gap-2"}`}>
            {!collapsed && (
              <span className="text-sm text-sidebar-foreground/70">登录 / 注册</span>
            )}
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-3 text-xs gap-1.5"
                  onClick={() => setAuthDialogOpen(true)}
                >
                  <LogIn className="w-3.5 h-3.5" />
                  {!collapsed && <span>登录</span>}
                </Button>
              </TooltipTrigger>
              {collapsed && <TooltipContent side="right">登录 / 注册</TooltipContent>}
            </Tooltip>
          </div>
        )}
      </div>

      <AuthDialog
        open={authDialogOpen}
        onOpenChange={setAuthDialogOpen}
      />

      {/* 折叠按钮 */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-card border border-border shadow-sm flex items-center justify-center hover:bg-secondary transition-colors z-10"
      >
        {collapsed ? (
          <ChevronRight className="w-3 h-3 text-muted-foreground" />
        ) : (
          <ChevronLeft className="w-3 h-3 text-muted-foreground" />
        )}
      </button>
    </motion.aside>
  );
}
