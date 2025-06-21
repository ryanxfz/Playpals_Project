import { ActivityHistoryCard } from "@/common/profile/ActivityHistoryCard";
import ProfileCard from "@/common/profile/ProfileCard";
import { useAuth } from "@/common/auth/authContext";
import { Card } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { useGetJoinedActivities } from "@/hooks/useUserActivity";
import { useActivitiesByHost } from "@/hooks/useActivities";
import { useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";

export function Loader() {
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
    const [searchParams] = useSearchParams();
    const [activeTab, setActiveTab] = useState<string>("joined");

    useEffect(() => {
        const tabParam = searchParams.get("tab");
        if (tabParam === "hosted" || tabParam === "joined") {
            setActiveTab(tabParam);
        }
    }, [searchParams]);

    const { data: joinedActivities } = useGetJoinedActivities(
        user?._id
    );
    
    const { data: hostedActivities } = useActivitiesByHost(
        user?._id || ""
    );

    return (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            <div className="lg:col-span-1">
                <ProfileCard 
                    user={user}
                    isAuthenticated={isAuthenticated}
                    isLoading={isLoading}
                    joinedActivities={joinedActivities}
                    hostedActivities={hostedActivities}
                />
            </div>
            <div className="lg:col-span-3">
                <ActivityHistoryCard 
                    user={user}
                    isAuthenticated={isAuthenticated}
                    isLoading={isLoading}
                    joinedActivities={joinedActivities}
                    hostedActivities={hostedActivities}
                    activeTab={activeTab}
                />
            </div>
        </div>
    );
}