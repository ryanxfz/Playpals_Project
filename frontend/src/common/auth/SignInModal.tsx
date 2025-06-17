import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useLogin } from "@/hooks/useLogin";
import { useAuth } from "@/common/auth/authContext";
import { Loader2 } from "lucide-react";

interface SignInModalProps {
  onClose: () => void;
  onSwitchToSignUp?: () => void;
}

export const SignInModal = ({
  onClose,
  onSwitchToSignUp,
}: SignInModalProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { login } = useAuth();
  const loginMutation = useLogin();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    loginMutation.mutate(
      { email, password },
      {
        onSuccess: (data) => {
          login(data.data.token, {
            _id: data.data.user._id,
            email: data.data.user.email,
            name: data.data.user.name,
          });
          toast.success(`Welcome back, ${data.data.user.name}!`);
          onClose();
          // Reset form
          setEmail("");
          setPassword("");
        },
        onError: (error) => {
          console.error("Login error:", error);
          toast.error(error.message || "Login failed. Please try again.");
        },
      }
    );
  };

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Sign In</DialogTitle>
        <DialogDescription>
          Enter your credentials to access your PlayPals account.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSignIn} className="grid gap-4 py-4">
        <div className="grid gap-2">
          <Label htmlFor="signin-email">Email Address</Label>
          <Input
            id="signin-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            disabled={loginMutation.isPending}
            autoComplete="email"
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="signin-password">Password</Label>
          <Input
            id="signin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            disabled={loginMutation.isPending}
            autoComplete="current-password"
          />
        </div>
        {onSwitchToSignUp && (
          <div className="text-sm text-center text-muted-foreground">
            Don't have an account yet?{" "}
            <button
              type="button"
              onClick={onSwitchToSignUp}
              className="text-primary underline hover:opacity-80 font-medium"
              disabled={loginMutation.isPending}
            >
              Sign up here
            </button>
          </div>
        )}
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <DialogClose asChild>
            <Button variant="outline" disabled={loginMutation.isPending}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="submit"
            disabled={loginMutation.isPending}
            className="w-full sm:w-auto"
          >
            {loginMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
};
