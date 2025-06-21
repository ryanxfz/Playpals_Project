import { ActivityHistoryCard } from "@/common/profile/ActivityHistoryCard";
import ProfileCard from "@/common/profile/ProfileCard";
import { useAuth } from "@/common/auth/authContext";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export function Loader () {
    return (
        <Card className="w-full max-w-md mx-auto p-6 flex items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin" />
        </Card>
    );
}

export function NotAuthenticated() {
    return (
        <Card className="w-full max-w-md mx-auto p-6">
            <div className="text-center text-gray-500">
                Please log in to view profile
            </div>
        </Card>
    );
}

export default function Profile() {
    const auth = useAuth();
    const { user, isAuthenticated, isLoading } = auth;


    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
                <ProfileCard 
                    user={user}
                    isAuthenticated={isAuthenticated}
                    isLoading={isLoading}
                />
            </div>
            <div className="lg:col-span-3">
                <ActivityHistoryCard 
                    user={user}
                    isAuthenticated={isAuthenticated}
                    isLoading={isLoading}
                />
            </div>
        </div>
    );
}