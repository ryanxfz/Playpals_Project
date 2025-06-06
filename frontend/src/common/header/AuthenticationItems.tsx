import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { authenticationItems } from "@/constants";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import type { FormEvent } from "react";

interface registerDTO{
  email: string,
  name: string,
  password: string
}
async function register(data: registerDTO): Promise<void> {
  const res = await fetch('/api/user/register', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  });
  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.message || 'Failed to create trip');
  }
}

export default function AuthenticationItems() {
  //for current route
  const location = useLocation();
  const signInLabel = authenticationItems[0].label;
  const signUpLabel = authenticationItems[1].label;
  const [dialogType, setDialogType] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    name: "",
    password: ""
  });
  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };
  // Handle form submission
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (dialogType === signUpLabel) {
        await register(formData);
        setDialogOpen(false);
      }
      else if (dialogType === signInLabel) {
        console.log("Signing in with:", {
          email: formData.email,
          password: formData.password
        });
      }
    } catch (err) {
      if (err instanceof Error) {
        console.log(err);
      } 
    }
  };

  const handleOpen = (label: string) => {
    setDialogType(label);
    setDialogOpen(true);
    // Reset form when dialog opens
    setFormData({
      email: "",
      name: "",
      password: ""
    });
  };
  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <div className="flex items-center space-x-3">
        {authenticationItems.map((item) => (
          <DialogTrigger asChild>
            <Button key={item.href} asChild variant={item.variant} size={"sm"}>
              <Link to={location.pathname} onClick={() => handleOpen(item.label)}>
                {item.label}
              </Link>
            </Button>
          </DialogTrigger>
        ))}
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{dialogType}</DialogTitle>
            <DialogDescription>
              Fill in Your Personal Information!
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-3">
              <Label htmlFor="email">E-Mail</Label>
              <Input
                id="email"
                name="email"
                className="focus-visible:border-transparent"
                value={formData.email}
                onChange={handleInputChange}
                required
              />
            </div>

            {dialogType == signUpLabel && (
              <div className="grid gap-3">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  className="focus-visible:border-transparent"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                />
              </div>
            )}

            <div className="grid gap-3">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                className="focus-visible:border-transparent"
                value={formData.password}
                onChange={handleInputChange}
                required
              />
            </div>
            {dialogType === signInLabel && (
              <div className="text-sm text-muted-foreground">
                No account yet?{" "}
                <button
                  type="button"
                  onClick={() => setDialogType(signUpLabel)}
                  className="text-primary underline hover:opacity-80"
                  >
                  Sign up now
                </button>
              </div>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" onClick={handleSubmit}>
              {dialogType == signInLabel ? signInLabel : signUpLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </div>
    </Dialog>
  );
}
