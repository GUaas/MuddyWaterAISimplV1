import { useState } from "react";
import { Menu, X, ChevronDown, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  navigationConfig,
  introductionItems,
  technicalItems,
  aboutUsItems,
  supportItems,
} from "../config/navigation";

interface SidebarProps {
  activeSection: string;
  onNavigate: (id: string) => void;
}

export function Sidebar({ activeSection, onNavigate }: SidebarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [expandedItems, setExpandedItems] = useState<string[]>(["introduction"]);

  const toggleExpanded = (id: string) => {
    setExpandedItems((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const getSubItems = (parentId: string) => {
    switch (parentId) {
      case "introduction":
        return introductionItems;
      case "technical":
        return technicalItems;
      case "about-us":
        return aboutUsItems;
      case "support":
        return supportItems;
      default:
        return [];
    }
  };

  const isSubItemActive = (parentId: string) => {
    const subItems = getSubItems(parentId);
    return subItems.some((item) => activeSection === item.id);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen(!mobileMenuOpen);
  };

  const renderNavItem = (item: { id: string; label: string }) => {
    const subItems = getSubItems(item.id);
    const isExpanded = expandedItems.includes(item.id);
    const hasSubItems = subItems.length > 0;
    const isActive = activeSection === item.id || isSubItemActive(item.id);

    return (
      <div key={item.id} className="space-y-1">
        <div className="flex items-center">
          <button
            onClick={() => {
              if (hasSubItems) {
                toggleExpanded(item.id);
                if (isExpanded) {
                  onNavigate(subItems[0].id);
                }
              } else {
                onNavigate(item.id);
              }
            }}
            className={`flex-1 flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
              isActive
                ? "bg-blue-50 text-blue-600 font-medium"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            {hasSubItems && (
              <span className="shrink-0">
                {isExpanded ? (
                  <ChevronDown className="w-4 h-4" />
                ) : (
                  <ChevronRight className="w-4 h-4" />
                )}
              </span>
            )}
            {item.label}
          </button>
        </div>

        {hasSubItems && isExpanded && (
          <div className="pl-4 space-y-1">
            {subItems.map((subItem) => (
              <button
                key={subItem.id}
                onClick={() => onNavigate(subItem.id)}
                className={`block w-full text-left px-3 py-2 text-sm rounded-lg transition-colors ${
                  activeSection === subItem.id
                    ? "bg-blue-100 text-blue-700 font-medium"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`}
              >
                {subItem.label}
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
          {navigationConfig.map((item) => renderNavItem(item))}
        </nav>
      </aside>

      {/* Mobile Menu Toggle */}
      <div className="lg:hidden fixed top-16 right-4 z-50">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleMobileMenu}
          className="bg-white shadow-lg border border-slate-200"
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
            {navigationConfig.map((item) => renderNavItem(item))}
          </nav>
        </div>
      )}
    </>
  );
}
