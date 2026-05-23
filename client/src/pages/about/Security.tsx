import { Layout } from "./Layout";

export function Security() {
  return (
    <Layout>
      <h2 className="text-2xl font-bold text-slate-900 mb-4">安全机制</h2>
      <p className="text-slate-600 leading-relaxed mb-4">
        安全是我们的首要考虑。系统采用多层安全防护，确保用户数据和服务的安全性。
      </p>
      <ul className="list-disc list-inside space-y-2 text-slate-600 mb-4">
        <li>所有数据传输使用 TLS 1.3 加密</li>
        <li>API Key 动态加密存储</li>
        <li>请求频率限制和异常检测</li>
        <li>敏感信息自动过滤机制</li>
        <li>定期安全审计和渗透测试</li>
      </ul>
    </Layout>
  );
}
