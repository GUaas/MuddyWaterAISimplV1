interface Parameter {
  name: string;
  type: string;
  required: boolean;
  description: string;
  default?: string;
}

interface ParamsTableProps {
  parameters: Parameter[];
}

export function ParamsTable({ parameters }: ParamsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200">
            <th className="text-left py-2 px-3 font-semibold text-slate-700">
              参数
            </th>
            <th className="text-left py-2 px-3 font-semibold text-slate-700">
              类型
            </th>
            <th className="text-left py-2 px-3 font-semibold text-slate-700">
              必填
            </th>
            <th className="text-left py-2 px-3 font-semibold text-slate-700">
              描述
            </th>
          </tr>
        </thead>
        <tbody className="text-slate-600">
          {parameters.map((param, index) => (
            <tr key={index} className="border-b border-slate-100">
              <td className="py-2 px-3 font-mono">{param.name}</td>
              <td className="py-2 px-3">{param.type}</td>
              <td className="py-2 px-3">
                {param.required ? (
                  <span className="text-red-500">是</span>
                ) : (
                  <span className="text-slate-400">否</span>
                )}
              </td>
              <td className="py-2 px-3">
                {param.description}
                {param.default && (
                  <>
                    {"，默认为"}
                    <code className="ml-1 px-1.5 py-0.5 bg-slate-100 rounded text-xs">
                      {param.default}
                    </code>
                  </>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
