import { Button } from "@/components/ui/button";
import { authenticationItems, routes } from "@/constants";
import { Dialog } from "@/components/ui/dialog";
import { useState } from "react";
import { useAuth } from "@/authContext";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SignInModal } from "./SignInModal";
import { SignUpModal } from "./SignUpModal";
import { Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
type ModalType = "Sign In" | "Sign Up" | null;

export default function AuthenticationItems() {
  const auth = useAuth();
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [modalType, setModalType] = useState<ModalType>(null);

  const handleLogout = () => {
    auth.logout();
    navigate(routes.landing.path);
  }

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
      <div className="flex items-center gap-3">
        <Link to={routes.profile.path}>
          <Avatar>
            <AvatarImage
              src={`https://api.dicebear.com/7.x/initials/svg?seed=${auth.user?.name}`}
            />
            <AvatarFallback>
              {auth.user?.name ? auth.user.name.charAt(0).toUpperCase() : "U"}
            </AvatarFallback>
          </Avatar>
        </Link>
        <span className="text-sm text-muted-foreground hidden sm:inline">
          {auth.user?.name}
        </span>
        <Button variant="outline" size="sm" onClick={handleLogout}>
          Logout
        </Button>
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
