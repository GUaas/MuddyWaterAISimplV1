import { Layout } from "./Layout";

export function Architecture() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">系统架构</h2>
      <p className="text-slate-600 leading-relaxed mb-4">
        简言采用分布式微服务架构，确保高可用性和可扩展性。系统主要由以下几个部分组成：
      </p>
      <ul className="list-disc list-inside space-y-2 text-slate-600 mb-4">
        <li><strong>API 网关：</strong>统一入口，负责请求路由、限流和认证</li>
        <li><strong>文本处理服务：</strong>负责文本预处理和后处理</li>
        <li><strong>AI 推理引擎：</strong>基于深度学习模型的文本简化核心</li>
        <li><strong>缓存层：</strong>使用 Redis 缓存常用结果，提升响应速度</li>
        <li><strong>监控告警：</strong>实时监控系统状态，确保服务稳定</li>
      </ul>
    </Layout>
  );
}
