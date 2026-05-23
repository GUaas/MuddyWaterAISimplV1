import apiClient from './api';

// 历史记录类型定义 (列表接口返回)
export interface HistoryRecord {
  recordId: string;
  title: string;
  originalLength: number;
  simplifiedLength: number;
  compressRate: number;
  createdAt: string;
}

// 详情接口返回
export interface HistoryDetail {
  recordId: string;
  originalContent: string;
  simplifiedContent: string;
  originalLength: number;
  simplifiedLength: number;
  compressRate: number;
  mode: string;
  keepFormat: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HistoryListResponse {
  total: number;
  pages: number;
  current: number;
  records: HistoryRecord[];
}

// 请求参数类型
export interface HistoryListParams {
  page?: number;
  size?: number;
  startTime?: string;
  endTime?: string;
}

// 获取历史记录列表
export async function getHistoryList(params: HistoryListParams = {}): Promise<HistoryListResponse> {
  const response = await apiClient.get('/history/list', { params });
  if (response.data.error === "无效的认证令牌") {
    throw new Error("TOKEN_EXPIRED");
  }
  if (response.data.code === 200 || response.data.success) {
    return response.data.data || { total: 0, pages: 0, current: 1, records: [] };
  }
  return { total: 0, pages: 0, current: 1, records: [] };
}

// 获取单条历史记录详情
export async function getHistoryDetail(recordId: string): Promise<HistoryDetail> {
  const response = await apiClient.get(`/history/detail/${recordId}`);
  if (response.data.code === 200 || response.data.success) {
    return response.data.data;
  }
  throw new Error(response.data.message || "获取历史记录详情失败");
}

// 删除单条历史记录
export async function deleteHistoryRecord(recordId: string): Promise<void> {
  await apiClient.delete(`/history/${recordId}`);
}

// 清空全部历史记录
export async function clearHistory(): Promise<void> {
  await apiClient.delete('/history/clear');
}

export interface SearchResult {
  recordId: string;
  title: string;
  originalLength: number;
  simplifiedLength: number;
  compressRate: number;
  hasReport: boolean;
  createdAt: string;
  reportGeneratedAt: string | null;
}

export interface SearchResponse {
  keyword: string;
  count: number;
  records: SearchResult[];
}

export async function searchSummary(keyword: string): Promise<SearchResponse> {
  const response = await apiClient.get('/summary/search', { params: { keyword } });
  if (response.data.code === 200) {
    return response.data.data;
  }
  throw new Error(response.data.message || "搜索失败");
}

export interface SummaryDetail {
  recordId: string;
  title: string;
  originalContent: string;
  simplifiedContent: string;
  originalLength: number;
  simplifiedLength: number;
  compressRate: number;
  hasReport: boolean;
  createdAt: string;
  reportGeneratedAt: string | null;
}

export async function getSummaryDetail(recordId: string): Promise<SummaryDetail> {
  const response = await apiClient.get(`/summary/${recordId}`);
  if (response.data.code === 200) {
    return response.data.data;
  }
  throw new Error(response.data.message || "获取记录详情失败");
}
