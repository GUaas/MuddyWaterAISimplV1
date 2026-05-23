import apiClient from './api';

// 导出格式类型
export type ExportFormat = 'txt' | 'md' | 'json';

// 导出简化结果
export async function exportSimplifyResults(format: ExportFormat, recordIds: string[]): Promise<Blob> {
  const response = await apiClient.post(`/export/${format}`, { recordIds }, {
    responseType: 'blob',
  });
  return response.data;
}
