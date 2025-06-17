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
import { useRegister } from "@/hooks/useRegister";
import { useAuth } from "@/common/auth/authContext";
import { Loader2 } from "lucide-react";

interface SignUpModalProps {
  onClose: () => void;
  onSwitchToSignIn: () => void;
}

export const SignUpModal = ({
  onClose,
  onSwitchToSignIn,
}: SignUpModalProps) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const { login } = useAuth();

  const registerMutation = useRegister();

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    if (password.length < 6) {
      toast.error("Password must be at least 6 characters long");
      return;
    }

    registerMutation.mutate(
      { name, email, password },
      {
        onSuccess: (data) => {
          login(data.data.token, {
            _id: data.data.user._id,
            email: data.data.user.email,
            name: data.data.user.name,
          });
          toast.success(`Welcome to PlayPals, ${data.data.user.name}!`);
          onClose();
          // Reset form
          setName("");
          setEmail("");
          setPassword("");
          setConfirmPassword("");
        },
        onError: (error) => {
          console.error("Registration error:", error);
          toast.error(error.message || "Registration failed");
        },
      }
    );
  };

  return (
    <DialogContent className="sm:max-w-[425px]">
      <DialogHeader>
        <DialogTitle>Sign Up</DialogTitle>
        <DialogDescription>
          Create a new account to get started with PlayPals.
        </DialogDescription>
      </DialogHeader>
      <form onSubmit={handleSignUp} className="grid gap-4 py-4">
        <div className="grid gap-2">
          <Label htmlFor="signup-name">Full Name</Label>
          <Input
            id="signup-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            required
            disabled={registerMutation.isPending}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="signup-email">Email Address</Label>
          <Input
            id="signup-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            disabled={registerMutation.isPending}
          />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="signup-password">Password</Label>
          <Input
            id="signup-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create a password"
            required
            disabled={registerMutation.isPending}
          />
          <p className="text-xs text-muted-foreground">
            Password must be at least 6 characters long
          </p>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="signup-confirm-password">Confirm Password</Label>
          <Input
            id="signup-confirm-password"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm your password"
            required
            disabled={registerMutation.isPending}
          />
        </div>
        <div className="text-sm text-center text-muted-foreground">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToSignIn}
            className="text-primary underline hover:opacity-80 font-medium"
            disabled={registerMutation.isPending}
          >
            Sign in here
          </button>
        </div>
        <DialogFooter className="flex-col sm:flex-row gap-2">
          <DialogClose asChild>
            <Button variant="outline" disabled={registerMutation.isPending}>
              Cancel
            </Button>
          </DialogClose>
          <Button
            type="submit"
            disabled={registerMutation.isPending}
            className="w-full sm:w-auto"
          >
            {registerMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating Account...
              </>
            ) : (
              "Create Account"
            )}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
};
