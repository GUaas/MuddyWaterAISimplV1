import { useState, useEffect, useMemo } from "react";
import { Menu, X, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarProps {
  activeSection: string;
  onNavigate: (path: string) => void;
}

export function Sidebar({ activeSection, onNavigate }: SidebarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigationConfig = [
    {
      id: "introduction",
      label: "关于简言",
      items: [
        { id: "/about", label: "简介" },
        { id: "/about/authentication", label: "认证" },
        { id: "/about/endpoints", label: "端点" },
        { id: "/about/models", label: "模型" },
        { id: "/about/code-example", label: "代码示例" },
        { id: "/about/errors", label: "错误处理" },
      ],
    },
    {
      id: "technical",
      label: "技术实现",
      items: [
        { id: "/about/architecture", label: "系统架构" },
        { id: "/about/transformer", label: "Transformer" },
        { id: "/about/pretraining", label: "预训练" },
        { id: "/about/finetuning", label: "微调" },
        { id: "/about/inference", label: "推理优化" },
        { id: "/about/performance", label: "性能优化" },
        { id: "/about/security", label: "安全机制" },
      ],
    },
    {
      id: "about-us",
      label: "了解我们",
      items: [
        { id: "/about/team", label: "团队介绍" },
        { id: "/about/mission", label: "我们的使命" },
        { id: "/about/careers", label: "加入我们" },
      ],
    },
    {
      id: "support",
      label: "遇到问题",
      items: [
        { id: "/about/faq", label: "常见问题" },
        { id: "/about/contact", label: "联系我们" },
        { id: "/about/feedback", label: "反馈建议" },
      ],
    },
  ];

  const currentGroupId = useMemo(() => {
    const group = navigationConfig.find((g) =>
      g.items.some((item) => item.id === activeSection)
    );
    return group?.id || "introduction";
  }, [activeSection]);

  const [expandedItems, setExpandedItems] = useState<string[]>([currentGroupId]);

  useEffect(() => {
    if (!expandedItems.includes(currentGroupId)) {
      setExpandedItems((prev) => [...prev, currentGroupId]);
    }
  }, [currentGroupId]);

  const toggleExpanded = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setExpandedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleNavigate = (path: string) => {
    onNavigate(path);
    setMobileMenuOpen(false);
  };

  const isActive = (items: { id: string }[]) => {
    return items.some((item) => activeSection === item.id);
  };

  const renderNavItem = (group: { id: string; label: string; items: { id: string; label: string }[] }) => {
    const isExpanded = expandedItems.includes(group.id);

    return (
      <div key={group.id} className="space-y-1">
        <button
          onClick={(e) => toggleExpanded(group.id, e)}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg transition-colors"
          style={isActive(group.items) ? { background: "#faf8f5", color: "#b87333", fontWeight: 500 } : { color: "#5c5347" }}
        >
          {isExpanded ? (
            <ChevronDown className="w-4 h-4 shrink-0" />
          ) : (
            <ChevronRight className="w-4 h-4 shrink-0" />
          )}
          {group.label}
        </button>
        
        {isExpanded && (
          <div className="pl-4 space-y-1">
            {group.items.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavigate(item.id)}
                className="block w-full text-left px-3 py-2 text-sm rounded-lg transition-colors"
                style={activeSection === item.id ? { background: "#f5f0e8", color: "#b87333", fontWeight: 500 } : { color: "#8a8078" }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 py-8 pr-8">
        <nav className="sticky top-24 space-y-2">
          {navigationConfig.map((group) => renderNavItem(group))}
        </nav>
      </aside>

      {/* Mobile Menu Toggle */}
      <div className="lg:hidden fixed top-16 right-4 z-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="bg-white shadow-lg"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </Button>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-16 bg-white/95 backdrop-blur z-40 overflow-y-auto p-4">
          <nav className="space-y-2">
            {navigationConfig.map((group) => renderNavItem(group))}
          </nav>
        </div>
      )}
    </>
  );
}
