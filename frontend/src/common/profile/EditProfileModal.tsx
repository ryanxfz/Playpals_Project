import type { IUser } from "@/services/auth.service";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useGetAllSportTypes } from "@/hooks/useSportType";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useUpdateUser } from '@/hooks/useUser';
import { toast } from "sonner";
import { useAuth } from "../auth/authContext";

interface EditProfileModalProps extends IUser {
  onClose: () => void;
}

export const EditProfileModal = (props: EditProfileModalProps) => {
  const { onClose, ...user } = props;
  const [name, setName] = useState(user.name || "");
  const [email, setEmail] = useState(user.email || "");
  const [bio, setBio] = useState(user.bio || "");
  const [interests, setInterests] = useState<string[]>(user.interests || []);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sportSelectorOpen, setSportSelectorOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { mutateAsync: updateUser } = useUpdateUser();
  const auth = useAuth();
  const { updateUserData } = auth;

  const { data: allSportTypes, isLoading: sportTypesLoading } =
    useGetAllSportTypes();

  const handleSubmitEditProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Form validation
    if (!name.trim() || !email.trim()) {
      toast.error("Name and email are required");
      return;
    }
    
    // Password validation
    if (password && password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    
    try {
      setIsSubmitting(true);
      
      // Prepare update data
      const updateData = {
        name,
        email,
        bio,
        interests,
        ...(password ? { password } : {})
      };
      
      // Call the updateUser function from useUpdateUser hook
      await updateUser({
        id: user._id!, 
        user: updateData
      });

      // Update the user in auth context to reflect changes immediately
      if (updateUserData) {
        updateUserData({
          ...user,
          name,
          email,
          bio,
          interests,
          // Don't include password in the user object
        });
      }
      
      toast.success("Profile updated successfully");
      onClose();
    } catch (error) {
      console.error("Failed to update profile:", error);
      toast.error("Failed to update profile. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Add an interest
  const addInterest = (sportTypeId: string) => {
    if (!interests.includes(sportTypeId)) {
      setInterests([...interests, sportTypeId]);
    }
    setSportSelectorOpen(false); // Close popover after selection
  };

  // Remove an interest
  const removeInterest = (sportTypeId: string) => {
    setInterests(interests.filter((id) => id !== sportTypeId));
  };

  // Get sport name by ID
  const getSportNameById = (id: string) => {
    const sportType = allSportTypes?.find((sport) => sport._id === id);
    return sportType?.sportName || "Unknown Sport";
  };

  // Get available sports (not already selected)
  const getAvailableSportTypes = () => {
    return (
      allSportTypes?.filter((sport) => !interests.includes(sport._id!)) || []
    );
  };

  return (
    <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
      <DialogHeader>
        <DialogTitle>Edit Profile</DialogTitle>
        <DialogDescription>
          Update your profile information and preferences
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmitEditProfile} className="grid gap-4 py-4">
        <div className="grid gap-2">
          <Label htmlFor="edit-name">Full Name</Label>
          <Input
            id="edit-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="edit-email">Email</Label>
          <Input
            id="edit-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="edit-bio">Bio</Label>
          <Textarea
            id="edit-bio"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Tell us about yourself"
            className="resize-none"
            rows={3}
          />
        </div>

        {/* Enhanced Interests Section */}
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <Label>Sport Interests</Label>
            <span className="text-xs text-muted-foreground">
              {interests.length} selected
            </span>
          </div>

          {/* Selected Interests Display */}
          <div className="min-h-[2.5rem] p-3 border rounded-md bg-muted/10">
            {interests.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {interests.map((interestId) => (
                  <Badge
                    key={interestId}
                    variant="secondary"
                    className="bg-primary/10 text-primary hover:bg-primary/20 transition-colors pl-2 pr-1 py-1"
                  >
                    <span className="text-xs font-medium">
                      {getSportNameById(interestId)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        removeInterest(interestId);
                      }}
                      className="ml-1 h-4 w-4 rounded-full inline-flex items-center justify-center hover:bg-primary/30 transition-colors"
                      aria-label={`Remove ${getSportNameById(interestId)}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground italic">
                No sports selected yet
              </p>
            )}
          </div>

          {/* Add Sport Button/Selector */}
            <Popover open={sportSelectorOpen} onOpenChange={setSportSelectorOpen}>
              <PopoverTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full justify-start text-left font-normal"
                  disabled={
                    getAvailableSportTypes().length === 0 || sportTypesLoading
                  }
                >
                  <Plus className="mr-2 h-4 w-4" />
                  {sportTypesLoading
                    ? "Loading sports..."
                    : getAvailableSportTypes().length === 0
                    ? "All sports selected"
                    : "Add a sport"}
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-[200px] p-0"
                align="start"
                side="bottom"
                sideOffset={4}
              >
                {sportTypesLoading ? (
                  <div className="p-4 text-center">
                    <span className="text-sm">Loading sports...</span>
                  </div>
                ) : getAvailableSportTypes().length === 0 ? (
                  <div className="p-4 text-center">
                    <span className="text-sm text-muted-foreground">All sports have been selected</span>
                  </div>
                ) : (
                  <div 
                    className="max-h-[300px] overflow-y-auto custom-scrollbar"
                    onMouseDown={(e) => e.stopPropagation()} // Prevent drag behavior
                  >
                    {getAvailableSportTypes().map((sport) => (
                      <div
                        key={sport._id}
                        className="flex items-center px-3 py-2 text-sm cursor-pointer hover:bg-muted/50 transition-colors"
                        onClick={() => {
                          addInterest(sport._id!);
                          setSportSelectorOpen(false);
                        }}
                      >
                        {sport.sportName}
                      </div>
                    ))}
                  </div>
                )}
              </PopoverContent>
            </Popover>

          {/* Helper text */}
          <p className="text-xs text-muted-foreground">
            Click on sports above to remove them, or add new ones using the
            button.
          </p>
        </div>

        {/* Password Fields */}
        <div className="grid gap-2">
          <Label htmlFor="edit-password">
            Change Password (leave blank to keep current)
          </Label>
          <Input
            id="edit-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="New password"
          />
        </div>

        {password && (
          <div className="grid gap-2">
            <Label htmlFor="edit-confirm-password">Confirm Password</Label>
            <Input
              id="edit-confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
            />
          </div>
        )}

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : "Save Changes"}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
};
