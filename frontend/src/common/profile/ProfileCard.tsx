import { Avatar, AvatarFallback} from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Mail, User, Loader2, MessageCircleHeart } from "lucide-react";
import { useAuth } from "../auth/authContext"; 
import { useGetSportTypesByMultipleIds } from "@/hooks/useSportType.tsx";
import { useNavigate } from "react-router-dom";
import { routes } from '@/constants';
import { getInitials } from "@/lib/utils";
import { EditProfileModal } from "./EditProfileModal";
import { Dialog } from "@/components/ui/dialog";
import { useState

 } from "react";
import { useGetJoinedActivities } from "@/hooks/useUserActivity";
import { useActivitiesByHost } from "@/hooks/useActivities";
export default function ProfileCard() {
    const auth = useAuth();
    const { user, isAuthenticated, isLoading } = auth;
    const navigate = useNavigate();
    const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);

    console.log("user", user);
    
    const { sportTypes, isLoading: isLoadingSportTypes} 
        = useGetSportTypesByMultipleIds(
            user?.interests || [],
            !!user?.interests?.length // only fetch when interests are loaded
        );

    const { data: joinedActivities }
        = useGetJoinedActivities(
            user?._id
        );
    
    const { data: hostedActivities }
        = useActivitiesByHost(
            user?._id || ""
        );


    if (isLoading) {
        return (
            <Card className="w-full max-w-md mx-auto p-6 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </Card>
        );
    }

    if (!isAuthenticated || !user) {
        return (
            <Card className="w-full max-w-md mx-auto p-6">
                <div className="text-center text-gray-500">
                    Please log in to view profile
                </div>
            </Card>
        );
    }

    const handleLogout = () => {
        auth.logout();
        navigate(routes.landing.path);
    }

    return ( 
        <Card className="w-full max-w-md mx-auto shadow-xl overflow-hidden">
            {/* Header Background */}
            <div className="h-18 relative">
                <div className="h-28 absolute -bottom-12 left-1/2 transform -translate-x-1/2">
                    <Avatar className="h-24 w-24 shadow-2xl border-4 border-white ring-2 ring-gray-200">
                        <AvatarFallback className="text-3xl font-bold bg-primary text-primary-foreground">
                            {getInitials(user.name)}
                        </AvatarFallback>
                    </Avatar>
                </div>
            </div>

            {/* Content */}
            <div className="pt-8 px-6 pb-0 space-y-5">
                {/* Name and Email */}
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                    <div className="flex items-center justify-center gap-2 text-gray-600">
                        <Mail className="h-4 w-4" />
                        <p className="text-sm">{user.email}</p>
                    </div>
                </div>
                
            <div className="flex flex-col md:flex-row gap-4 w-full">
                <Card className="w-full md:w-1/2 rounded-xl h-20 overflow-hidden bg-primary">
                    <div className="text-white flex flex-col items-center justify-center h-full">
                        <p className="text-2xl font-bold">{joinedActivities?.length || 0}</p> 
                        <p className="text-xs opacity-90 mt-0.5">Games played</p>
                    </div>
                </Card>

                <Card className="w-full md:w-1/2 rounded-xl h-20 overflow-hidden bg-primary">
                    <div className="text-white flex flex-col items-center justify-center h-full">
                        <p className="text-2xl font-bold">{hostedActivities?.length || 0}</p>
                        <p className="text-xs opacity-90 mt-0.5">Games hosted</p>
                    </div>
                </Card>
            </div>

                {/* Bio Section */}
                <div className="space-y-2">
                    <div className="flex items-center gap-2 text-gray-800">
                        <User className="h-4 w-4" />
                        <h2 className="font-semibold">About Me</h2>
                    </div>
                    {user.bio ? (
                        <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-lg">
                            {user.bio}
                        </p>
                    ) : (
                        <p className="text-sm text-gray-500 italic leading-relaxed bg-gray-50 p-3 rounded-lg">
                            {"Tell others about yourself by adding a bio."}
                        </p>
                    )}
                </div>

                {/* Interests Section */}
                <div className="space-y-2">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                        <MessageCircleHeart className="h-4 w-4" />
                        <p className="font-semibold">Interests</p>
                    </h2>
                    
                    {isLoadingSportTypes ? (
                        <div className="flex justify-center p-2">
                            <Loader2 className="h-4 w-4 animate-spin text-primary" />
                        </div>
                    ) : sportTypes.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                            {sportTypes.map((sport) => (
                                <Badge 
                                    key={sport._id}
                                    variant="secondary"
                                    className="bg-white text-primary border border-primary font-medium"
                                >
                                    {sport.sportName}
                                </Badge>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-gray-500 italic">
                            No  interests added yet. Edit your profile to add some.
                        </p>
                    )}
                </div>
                
                <div className="space-y-2">
                    {/* Edit Button */}
                    <Button 
                        onClick={() => setIsEditProfileOpen(true)} 
                        className="w-full text-white font-semibold rounded-lg transition-all duration-300 transform hover:-translate-y-0.5"
                    >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Profile
                    </Button>

                    {/* Log out Button */}
                    <Button onClick={handleLogout}variant="outline" className="w-full text-primary font-semibold rounded-lg transition-all duration-300 transform hover:-translate-y-0.5">
                        Log out
                    </Button>

                    <Dialog open={isEditProfileOpen} onOpenChange={setIsEditProfileOpen}>
                        {user && <EditProfileModal {...user} onClose={() => setIsEditProfileOpen(false)} />}
                    </Dialog>   
                </div>
            </div>
        </Card>
    )
}