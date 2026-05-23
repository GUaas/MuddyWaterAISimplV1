import { createContext, useContext, useState, useCallback, type ReactNode, useEffect, useRef } from "react";
import { useAuth } from "@/contexts/AuthContext";
import apiClient from "@/services/api";
import { getHistoryList, getHistoryDetail, deleteHistoryRecord, clearHistory as clearHistoryApi, type HistoryRecord } from "@/services/historyApi";
import { toast } from "sonner";

// SSE 流式响应类型
interface SSEResponse {
  chunk?: string;
  done?: boolean;
  success?: boolean;
  record_id?: string;
  timing?: { total: number };
  error?: string;
}

// 简化结果类型
export interface SimplifyResult {
  id: string;
  originalText: string;
  simplifiedText: string;
  originalWordCount: number;
  simplifiedWordCount: number;
  reductionRate: number;
  timestamp: Date;
  mode: SimplifyMode;
  isFromHistory?: boolean;
}

// 简化模式类型
export type SimplifyMode = "SimplV1";

interface SimplifyContextType {
  // 状态
  history: SimplifyResult[];
  currentResult: SimplifyResult | null;
  isProcessing: boolean;
  inputText: string;
  mode: SimplifyMode;
  streamedText: string;

  // 操作
  setInputText: (text: string) => void;
  setMode: (mode: SimplifyMode) => void;
  simplify: () => Promise<void>;
  clearResult: () => void;
  deleteHistoryItem: (id: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  loadFromHistory: (item: SimplifyResult) => Promise<void>;
  refreshHistory: () => Promise<void>;
  loadResult: (result: SimplifyResult) => void;
}

const SimplifyContext = createContext<SimplifyContextType | null>(null);

// 计算中文字符数
function countChineseWords(text: string): number {
  return text.match(/[\u4e00-\u9fa5]/g)?.length || 0;
}

export function SimplifyProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated, logout } = useAuth();
  const [history, setHistory] = useState<SimplifyResult[]>([]);
  const [currentResult, setCurrentResult] = useState<SimplifyResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [inputText, setInputText] = useState('');
  const [mode, setMode] = useState<SimplifyMode>('SimplV1');
  const [streamedText, setStreamedText] = useState('');
  const abortControllerRef = useRef<AbortController | null>(null);

  // 加载历史记录
  const refreshHistory = useCallback(async () => {
    if (isAuthenticated) {
      try {
        const historyData = await getHistoryList();
        const formattedHistory: SimplifyResult[] = historyData.records.map((record) => ({
          id: record.recordId,
          originalText: record.title,
          simplifiedText: record.title,
          originalWordCount: record.originalLength,
          simplifiedWordCount: record.simplifiedLength,
          reductionRate: Math.round((1 - record.compressRate) * 100),
          timestamp: new Date(record.createdAt),
          mode: "SimplV1",
        }));
        setHistory(formattedHistory);
      } catch (error) {
        if ((error as Error).message === "TOKEN_EXPIRED") {
          toast.error("登录已过期，请重新登录");
          logout();
          return;
        }
        console.error("加载历史记录失败:", error);
      }
    }
  }, [isAuthenticated, logout]);

  // 当认证状态变化时刷新历史记录
  useEffect(() => {
    refreshHistory();
  }, [refreshHistory, isAuthenticated]);

  const simplify = useCallback(async () => {
    if (!inputText.trim() || isProcessing) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setIsProcessing(true);
    setCurrentResult(null);
    setStreamedText('');

    const originalText = inputText;
    const accumulatedTextRef: { current: string } = { current: '' };

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/text/simplify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          text: inputText,
          model: mode,
          keepFormat: false,
        }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new Error(`请求失败: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('无法读取响应流');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let finalRecordId = '';
      let finalTiming = { total: 0 };

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            try {
              const parsed: SSEResponse = JSON.parse(data);

              if (parsed.error) {
                toast.error(parsed.error);
                break;
              }

              if (parsed.chunk && !parsed.done) {
                accumulatedTextRef.current += parsed.chunk;
                setStreamedText(accumulatedTextRef.current);
              }

              if (parsed.done && parsed.success) {
                finalRecordId = parsed.record_id || '';
                finalTiming = parsed.timing || { total: 0 };
              }
            } catch {
              console.error('解析 SSE 数据失败:', data);
            }
          }
        }
      }

      const finalText = accumulatedTextRef.current || originalText;
      const originalWordCount = countChineseWords(originalText);
      const simplifiedWordCount = countChineseWords(finalText);
      const reductionRate = originalWordCount > 0
        ? Math.round(((originalWordCount - simplifiedWordCount) / originalWordCount) * 100)
        : 0;

      const result: SimplifyResult = {
        id: finalRecordId || `${Date.now()}`,
        originalText,
        simplifiedText: finalText,
        originalWordCount,
        simplifiedWordCount,
        reductionRate,
        timestamp: new Date(),
        mode,
      };

      setCurrentResult(result);
      setStreamedText('');
      await refreshHistory();
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        console.log('请求已取消');
      } else {
        console.error('简化失败:', error);
        toast.error('文本简化失败');
      }
    } finally {
      setIsProcessing(false);
      abortControllerRef.current = null;
    }
  }, [inputText, mode, isProcessing, refreshHistory]);

  const clearResult = useCallback(() => {
    setCurrentResult(null);
    setInputText("");
  }, []);

  const deleteHistoryItem = useCallback(async (id: string) => {
    try {
      await deleteHistoryRecord(id);
      setHistory((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error("删除历史记录失败:", error);
    }
  }, []);

  const clearHistory = useCallback(async () => {
    try {
      await clearHistoryApi();
      setHistory([]);
    } catch (error) {
      console.error("清空历史记录失败:", error);
    }
  }, []);

  const loadFromHistory = useCallback(async (item: SimplifyResult) => {
    try {
      const detail = await getHistoryDetail(item.id);
      const fullResult: SimplifyResult = {
        ...item,
        originalText: detail.originalContent,
        simplifiedText: detail.simplifiedContent,
        originalWordCount: detail.originalLength,
        simplifiedWordCount: detail.simplifiedLength,
        reductionRate: Math.round((1 - detail.compressRate) * 100),
        timestamp: new Date(detail.createdAt),
        mode: detail.mode === "SimplV1" ? "SimplV1" : "SimplV1",
        isFromHistory: true,
      };
      setInputText(fullResult.originalText);
      setCurrentResult(fullResult);
      setMode(fullResult.mode);
    } catch (error) {
      console.error("加载历史详情失败:", error);
      toast.error("加载历史详情失败");
    }
  }, []);

  const loadResult = useCallback((result: SimplifyResult) => {
    setCurrentResult(result);
    setInputText(result.originalText);
  }, []);

  return (
    <SimplifyContext.Provider
      value={{
        history,
        currentResult,
        isProcessing,
        inputText,
        mode,
        streamedText,
        setInputText,
        setMode,
        simplify,
        clearResult,
        deleteHistoryItem,
        clearHistory,
        loadFromHistory,
        refreshHistory,
        loadResult,
      }}
    >
      {children}
    </SimplifyContext.Provider>
  );
}

export function useSimplify() {
  const context = useContext(SimplifyContext);
  if (!context) {
    throw new Error("useSimplify must be used within a SimplifyProvider");
  }
  return context;
}
