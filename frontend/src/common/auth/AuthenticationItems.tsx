import { Button } from "@/components/ui/button";
import { authenticationItems, routes } from "@/constants";
import { Dialog } from "@/components/ui/dialog";
import { useState } from "react";
import { useAuth } from "@/common/auth/authContext";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { SignInModal } from "./SignInModal";
import { SignUpModal } from "./SignUpModal";
import { ChevronDownIcon, Loader2, LogOut, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
type ModalType = "Sign In" | "Sign Up" | null;
import { getInitials } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

export default function AuthenticationItems() {
  const navigate = useNavigate();
  const auth = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [modalType, setModalType] = useState<ModalType>(null);

  const handleOpen = (type: ModalType) => {
    setModalType(type);
    setDialogOpen(true);
  };

  const handleClose = () => {
    setDialogOpen(false);
    setModalType(null);
  };

  const handleSwitchModal = (type: ModalType) => {
    setModalType(type);
  };

  const handleLogout = () => {
    auth.logout();
    navigate("/");
  }

  const renderModalContent = () => {
    switch (modalType) {
      case "Sign In":
        return (
          <SignInModal
            onClose={handleClose}
            onSwitchToSignUp={() => handleSwitchModal("Sign Up")}
          />
        );
      case "Sign Up":
        return (
          <SignUpModal
            onClose={handleClose}
            onSwitchToSignIn={() => handleSwitchModal("Sign In")}
          />
        );
      default:
        return null;
    }
  };

  // Show loading state while checking authentication
  if (auth.isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm text-muted-foreground">Loading...</span>
      </div>
    );
  }

  // Show user info if authenticated
  if (auth.isAuthenticated) {
  return (
    <div className="flex items-center gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div className="flex gap-5">
            <Button 
              variant="ghost" 
              className="relative h-10 px-3 py-2 rounded-md transition-all duration-200 font-medium text-black
                        hover:bg-primary/10 hover:text-primary hover:shadow-sm"
            >
              <Avatar className="h-8 w-8">
                <AvatarFallback 
                  className="text-md font-bold bg-primary text-white border border-primary"
                >
                  {getInitials(auth.user?.name || '')}
                </AvatarFallback>
              </Avatar>
              
                {auth.user?.name}

              <ChevronDownIcon size={16} />
            </Button>
          </div>
        </DropdownMenuTrigger>

        <DropdownMenuContent 
          className="w-48 bg-white rounded-md border border-zinc-200 shadow-lg py-1 mt-1" 
          align="end"
          sideOffset={5}
        >
          <DropdownMenuGroup>
            <DropdownMenuItem asChild className="px-4 py-2.5 hover:bg-zinc-100 focus:bg-zinc-100 cursor-pointer">
              <Link to={routes.profile.path} className="flex items-center gap-2">
                <User className="h-4 w-4 text-zinc-500" />
                <span className="text-sm font-medium">Profile</span>
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem 
              onClick={handleLogout}
              className="px-4 py-2.5 hover:bg-zinc-100 focus:bg-zinc-100 cursor-pointer"
            >
              <div className="flex items-center gap-2 text-destructive">
                <LogOut className="h-4 w-4 text-destructive" />
                <span className="text-sm font-medium">Log out</span>
              </div>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
  }
  return (
    <>
      <div className="flex items-center space-x-3">
        {authenticationItems.map((item, index) => (
          <Button
            key={index}
            variant={item.variant}
            size="sm"
            onClick={() => handleOpen(item.label as ModalType)}
          >
            {item.label}
          </Button>
        ))}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        {renderModalContent()}
      </Dialog>
    </>
  );
}
