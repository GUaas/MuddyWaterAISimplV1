import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { User, Mail, Lock, Loader2, LogIn, UserPlus } from "lucide-react";

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthDialog({ open, onOpenChange }: AuthDialogProps) {
  const { login, register, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [identifier, setIdentifier] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (activeTab === "login") {
        await login(identifier, password);
        toast.success("登录成功");
        onOpenChange(false);
      } else {
        await register(username, email, password);
        toast.success("注册成功");
        onOpenChange(false);
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || error.message || "操作失败";
      toast.error(errorMessage);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-accent/10 pointer-events-none" />
          <div className="relative px-6 pt-6 pb-4">
            <DialogHeader className="text-center mb-6">
              <DialogTitle className="text-xl font-semibold">
                {activeTab === "login" ? "欢迎回来" : "创建账户"}
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">
                {activeTab === "login" ? "登录以继续使用简言" : "注册账户开始使用简言"}
              </p>
            </DialogHeader>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="w-full mb-5 p-1 bg-muted/80 backdrop-blur-sm rounded-lg">
                <TabsTrigger
                  value="login"
                  className="flex-1 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-accent"
                >
                  <LogIn className="w-4 h-4 mr-1.5" />
                  登录
                </TabsTrigger>
                <TabsTrigger
                  value="register"
                  className="flex-1 data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-accent"
                >
                  <UserPlus className="w-4 h-4 mr-1.5" />
                  注册
                </TabsTrigger>
              </TabsList>
              <form onSubmit={handleSubmit} className="space-y-4">
                <TabsContent value="login" className="space-y-4 mt-5">
                  <div className="space-y-2">
                    <Label htmlFor="identifier" className="text-foreground/80">
                      用户名或邮箱
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="identifier"
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="请输入用户名或邮箱"
                        className="pl-10 bg-background/50 border-border/50 focus:bg-background focus:border-accent transition-colors"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-foreground/80">
                      密码
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="请输入密码"
                        className="pl-10 bg-background/50 border-border/50 focus:bg-background focus:border-accent transition-colors"
                        required
                      />
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="register" className="space-y-4 mt-5">
                  <div className="space-y-2">
                    <Label htmlFor="username" className="text-foreground/80">
                      用户名
                    </Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="请输入用户名"
                        className="pl-10 bg-background/50 border-border/50 focus:bg-background focus:border-accent transition-colors"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground/80">
                      邮箱
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="请输入邮箱地址"
                        className="pl-10 bg-background/50 border-border/50 focus:bg-background focus:border-accent transition-colors"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-foreground/80">
                      密码
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
                      <Input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="请输入密码"
                        className="pl-10 bg-background/50 border-border/50 focus:bg-background focus:border-accent transition-colors"
                        required
                      />
                    </div>
                  </div>
                </TabsContent>
                <DialogFooter className="mt-6 gap-2">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="flex-1 bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary text-primary-foreground shadow-md transition-all duration-200"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        处理中...
                      </>
                    ) : activeTab === "login" ? (
                      <>
                        <LogIn className="w-4 h-4" />
                        登录
                      </>
                    ) : (
                      <>
                        <UserPlus className="w-4 h-4" />
                        注册
                      </>
                    )}
                  </Button>
                  <DialogClose asChild>
                    <Button
                      type="button"
                      variant="outline"
                      className="flex-1 border-accent/30 text-muted-foreground hover:text-foreground hover:bg-accent/5 transition-colors"
                    >
                      取消
                    </Button>
                  </DialogClose>
                </DialogFooter>
              </form>
            </Tabs>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
