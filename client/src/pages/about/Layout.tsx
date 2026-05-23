import { ReactNode } from "react";
import { useLocation } from "wouter";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sidebar } from "./Sidebar";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [, navigate] = useLocation();
  const [currentPath] = useLocation();

  return (
    <div className="min-h-screen bg-white">
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80" style={{ borderBottom: "1px solid #e8e2d9" }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => navigate("/")}
                style={{ color: "#5c5347" }}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回首页
              </Button>
              <div className="hidden sm:block h-6 w-px" style={{ background: "#e8e2d9" }} />
              <h1 className="hidden sm:block text-lg font-semibold" style={{ color: "#1a1714" }}>
                简言文档中心
              </h1>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex relative">
          <Sidebar
            activeSection={currentPath}
            onNavigate={(path) => navigate(path)}
          />

          <main className="flex-1 min-w-0 py-8 lg:pl-8" style={{ borderLeft: "1px solid #e8e2d9" }}>
            <div className="max-w-3xl">
              {children}

              <div className="mt-12 pt-8" style={{ borderTop: "1px solid #e8e2d9" }}>
                <div className="flex items-center justify-between text-sm" style={{ color: "#b0a898" }}>
                  <p>© 2024 简言 v1.0.0 - MuddyWaterAI</p>
                  <a
                    href="https://muddywaterai.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1"
                    style={{ color: "#b87333" }}
                  >
                    访问官网
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
