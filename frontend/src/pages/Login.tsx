import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import NeuralBackground from "@/components/ui/flow-field-background";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { authApi } from "@/lib/api";
import { toast } from "sonner";

const Login = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [resetMode, setResetMode] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (resetMode) {
        await authApi.resetPassword(email, password);
        toast.success("Password updated! Please sign in with your new password.");
        setResetMode(false);
      } else {
        await authApi.login(email, password);
        toast.success("Logged in successfully");
        navigate("/teacher/dashboard");
      }
    } catch (error: any) {
      toast.error(error.message || (resetMode ? "Failed to reset password" : "Failed to sign in"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground relative flex items-center justify-center">
      <NeuralBackground
        color="#8b5cf6"
        trailOpacity={0.06}
        particleCount={300}
        speed={0.4}
        className="absolute inset-0"
      />

      <div className="relative z-10 w-full max-w-md px-6 py-12">
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-2xl font-bold mb-2">Welcome back</h1>
          <p className="text-muted-foreground">Sign in to your account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 bg-card border-border"
              required
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{resetMode ? "New Password" : "Password"}</Label>
              <button
                type="button"
                onClick={() => setResetMode(!resetMode)}
                className="text-sm text-primary hover:underline"
              >
                {resetMode ? "Back to Sign In" : "Forgot / Reset password?"}
              </button>
            </div>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="h-12 bg-card border-border pr-12"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>
          </div>

          <Button type="submit" size="lg" className="w-full h-12 text-base" disabled={loading}>
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (resetMode ? "Set New Password" : "Sign In")}
          </Button>
        </form>

        {/* Sign up link */}
        <p className="text-center mt-8 text-muted-foreground">
          Don't have an account?{" "}
          <Link to="/signup" className="text-primary hover:underline font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
