import type { IUser } from "@/services/auth.service";
import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
interface EditProfileModalProps extends IUser {
  onClose: () => void;
}

export const EditProfileModal = (props : EditProfileModalProps) => {
    const { onClose, ...user } = props;
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [bio, setBio] = useState("");
    const [interests, setInterests] = useState<string[]>([]);
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // Get the current user data
    useEffect(() => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
            setBio(user.bio || "");
            setInterests(user.interests || []);
            setPassword(user.password || "");
        }
    }, [user])

    const handleSubmitEditProfile = (e: React.FormEvent) => {
        e.preventDefault();
        
        // Add your update logic here
        // For example:
        // updateUser({
        //   name,
        //   email,
        //   bio,
        //   interests,
        //   password: password ? password : undefined
        // });
        
        onClose(); // Close the modal when done
    }

    return (
    <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>Update your profile information and preferences</DialogDescription>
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
            
            {/* Add interests selector here - you'll need a multi-select component */}
            
            <div className="grid gap-2">
                <Label htmlFor="edit-password">Password (leave blank to keep current)</Label>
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
                <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                </Button>
                <Button type="submit">Save Changes</Button>
            </DialogFooter>
        </form>
    </DialogContent>
    )
}
