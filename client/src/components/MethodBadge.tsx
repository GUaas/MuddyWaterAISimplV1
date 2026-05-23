interface MethodBadgeProps {
  method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
}

export function MethodBadge({ method }: MethodBadgeProps) {
  const colors = {
    GET: "bg-green-100 text-green-700",
    POST: "bg-blue-100 text-blue-700",
    PUT: "bg-amber-100 text-amber-700",
    DELETE: "bg-red-100 text-red-700",
    PATCH: "bg-purple-100 text-purple-700",
  };

  return (
    <span className={`px-2 py-1 text-xs font-semibold rounded ${colors[method]}`}>
      {method}
    </span>
  );
}
