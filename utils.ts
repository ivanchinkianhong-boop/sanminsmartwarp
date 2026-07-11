import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, BookMarked, Eye, EyeOff, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

type Tab = "login" | "signup";

type Props = {
  open: boolean;
  defaultTab?: Tab;
  onClose: () => void;
  onSuccess?: () => void;
};

export function AuthModal({ open, defaultTab = "login", onClose, onSuccess }: Props) {
  const [tab, setTab] = useState<Tab>(defaultTab);
  const { login, signup } = useAuth();

  const [name, setName] = useState("");
  const [classGrade, setClassGrade] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function reset() {
    setName(""); setClassGrade(""); setEmail(""); setPassword(""); setError(""); setShowPw(false);
  }

  function switchTab(t: Tab) {
    setTab(t);
    reset();
  }

  function handleClose() {
    reset();
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));
    if (tab === "login") {
      const res = login(email, password);
      if (!res.ok) { setError(res.error ?? "Login failed."); setLoading(false); return; }
    } else {
      if (!name.trim()) { setError("Please enter your name."); setLoading(false); return; }
      if (!classGrade.trim()) { setError("Please enter your class / grade."); setLoading(false); return; }
      const res = signup(name.trim(), classGrade.trim(), email, password);
      if (!res.ok) { setError(res.error ?? "Signup failed."); setLoading(false); return; }
    }
    setLoading(false);
    reset();
    onClose();
    onSuccess?.();
  }

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={handleClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 16 }}
            transition={{ duration: 0.2 }}
            className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden"
          >
            {/* Header */}
            <div className="bg-primary/5 border-b border-border px-6 pt-6 pb-5">
              <button onClick={handleClose} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-muted transition-colors">
                <X size={16} className="text-muted-foreground" />
              </button>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-7 h-7 rounded-full bg-primary flex items-center justify-center">
                  <BookMarked size={13} className="text-white" />
                </div>
                <span className="font-bold text-base">三民转转 Smart Swap</span>
              </div>
              {/* Tab switcher */}
              <div className="flex bg-muted rounded-xl p-1">
                <button
                  onClick={() => switchTab("login")}
                  className={`flex-1 py-1.5 rounded-lg text-sm font-semibold transition-all ${tab === "login" ? "bg-white shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  Log In 登录
                </button>
                <button
                  onClick={() => switchTab("signup")}
                  className={`flex-1 py-1.5 rounded-lg text-sm font-semibold transition-all ${tab === "signup" ? "bg-white shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}
                >
                  Sign Up 注册
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="px-6 py-5 space-y-4">
              <AnimatePresence mode="wait">
                {tab === "signup" && (
                  <motion.div
                    key="signup-fields"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="space-y-3 overflow-hidden"
                  >
                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1.5">Full Name 姓名</label>
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="e.g. Huai Jin"
                        required
                        className="w-full px-3 py-2.5 rounded-xl border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-foreground mb-1.5">Class / Grade 班级</label>
                      <input
                        value={classGrade}
                        onChange={(e) => setClassGrade(e.target.value)}
                        placeholder="e.g. Senior 2A, Junior 3B"
                        required
                        className="w-full px-3 py-2.5 rounded-xl border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">Email 邮箱</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  required
                  className="w-full px-3 py-2.5 rounded-xl border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground mb-1.5">Password 密码</label>
                <div className="relative">
                  <input
                    type={showPw ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    required
                    minLength={6}
                    className="w-full px-3 py-2.5 pr-10 rounded-xl border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                  />
                  <button type="button" onClick={() => setShowPw((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPw ? <EyeOff size={14} /> : <Eye size={14} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  <AlertCircle size={13} className="flex-shrink-0" />
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full h-11" disabled={loading}>
                {loading ? "Please wait…" : tab === "login" ? "Log In 登录" : "Create Account 注册"}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                {tab === "login" ? (
                  <>Don't have an account?{" "}<button type="button" onClick={() => switchTab("signup")} className="text-primary font-semibold hover:underline">Sign up free</button></>
                ) : (
                  <>Already have an account?{" "}<button type="button" onClick={() => switchTab("login")} className="text-primary font-semibold hover:underline">Log in</button></>
                )}
              </p>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
