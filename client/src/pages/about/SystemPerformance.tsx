import { Layout } from "./Layout";

export function SystemPerformance() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">性能优化</h2>
      <p className="text-slate-600 leading-relaxed mb-4">
        除了模型推理优化，我们还在系统层面进行了全面的性能优化，确保整个服务链路高效运转。
      </p>
      <div className="grid md:grid-cols-2 gap-4 mb-4">
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="font-semibold text-slate-800 mb-2">缓存策略</h3>
          <ul className="list-disc list-inside space-y-1 text-slate-600 text-sm">
            <li>Redis 多级缓存</li>
            <li>智能相似文本缓存</li>
            <li>热点数据预加载</li>
          </ul>
        </div>
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="font-semibold text-slate-800 mb-2">负载均衡</h3>
          <ul className="list-disc list-inside space-y-1 text-slate-600 text-sm">
            <li>GPU 集群动态调度</li>
            <li>请求智能路由</li>
            <li>自动扩缩容</li>
          </ul>
        </div>
      </div>
    </Layout>
  );
}
