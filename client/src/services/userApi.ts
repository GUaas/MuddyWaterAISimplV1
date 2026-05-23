import apiClient from './api';

// 用户统计数据类型
export interface UserStats {
  totalSimplifyCount: number;
  avgCompressRate: number;
  totalProcessedChars: number;
  todaySimplifyCount: number;
}

// 用户偏好设置类型
export interface UserPreferences {
  autoSimplify: boolean;
  keepFormat: boolean;
  diffHighlight: boolean;
}

// 获取用户统计数据
export async function getUserStats(): Promise<UserStats> {
  const response = await apiClient.get('/user/stats');
  return response.data.data;
}

// 修改用户偏好设置
export async function updateUserPreferences(preferences: Partial<UserPreferences>): Promise<UserPreferences> {
  const response = await apiClient.put('/user/preferences', preferences);
  return response.data.data;
}

// 获取用户偏好设置
export async function getUserPreferences(): Promise<UserPreferences> {
  const response = await apiClient.get('/user/preferences');
  return response.data.data;
}
