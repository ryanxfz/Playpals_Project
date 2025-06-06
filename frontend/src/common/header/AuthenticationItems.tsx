import { Link } from "react-router-dom";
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

export default function AuthenticationItems() {
  const signInLabel = authenticationItems[0].label;
  const signUpLabel = authenticationItems[1].label;

  const [dialogType, setDialogType] = useState("");

  const handleOpen = (label: string) => {
    setDialogType(label);
  };

  return (
    <Dialog>
      <div className="flex items-center space-x-3">
        {authenticationItems.map((item) => (
          <DialogTrigger asChild>
            <Button key={item.href} asChild variant={item.variant} size={"sm"}>
              <Link to={item.href} onClick={() => handleOpen(item.label)}>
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
              <Label htmlFor="e-mail">E-Mail</Label>
              <Input
                id="e-mail-"
                name="e-mail"
                className="focus-visible:border-transparent"
              />
            </div>

            {dialogType == signUpLabel && (
              <div className="grid gap-3">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  name="name"
                  className="focus-visible:border-transparent"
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
            <Button type="submit">
              {dialogType == signInLabel ? signInLabel : signUpLabel}
            </Button>
          </DialogFooter>
        </DialogContent>
      </div>
    </Dialog>
  );
}
