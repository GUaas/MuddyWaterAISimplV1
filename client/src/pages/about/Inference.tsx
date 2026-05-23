import { Layout } from "./Layout";

export function Inference() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">推理优化</h2>
      <p className="text-slate-600 leading-relaxed mb-4">
        为了提供快速响应和低延迟的用户体验，我们在模型推理层面进行了多项深度优化。
      </p>

      <div className="space-y-4 mb-6">
        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="font-semibold text-slate-800 mb-2">模型量化</h3>
          <ul className="list-disc list-inside space-y-1 text-slate-600 text-sm">
            <li>INT8 整数量化：减少 75% 内存占用</li>
            <li>BFloat16 混合精度：平衡精度与性能</li>
            <li>动态量化：自动选择最优精度</li>
          </ul>
        </div>

        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="font-semibold text-slate-800 mb-2">计算图优化</h3>
          <ul className="list-disc list-inside space-y-1 text-slate-600 text-sm">
            <li>算子融合：减少内存访问</li>
            <li>KV Cache 优化：加速自回归生成</li>
            <li>批处理优化：提高 GPU 利用率</li>
          </ul>
        </div>

        <div className="border border-slate-200 rounded-lg p-4">
          <h3 className="font-semibold text-slate-800 mb-2">部署优化</h3>
          <ul className="list-disc list-inside space-y-1 text-slate-600 text-sm">
            <li>TensorRT 推理引擎加速</li>
            <li>vLLM 高吞吐量服务框架</li>
            <li>PagedAttention 显存管理</li>
          </ul>
        </div>
      </div>

      <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100">
        <h3 className="font-semibold text-slate-800 mb-2">性能指标</h3>
        <div className="grid grid-cols-3 gap-4 mt-2">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">&lt; 500ms</div>
            <div className="text-xs text-slate-600">平均响应时间</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">99.9%</div>
            <div className="text-xs text-slate-600">服务可用性</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">1000+</div>
            <div className="text-xs text-slate-600">并发请求/秒</div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
