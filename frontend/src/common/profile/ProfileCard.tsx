import { Avatar, AvatarFallback} from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Mail, User, Loader2, MessageCircleHeart } from "lucide-react";
import { useAuth } from "@/authContext";
import { useQueries } from '@tanstack/react-query';
import { sportTypeService, type ISportType } from "@/services/sporttype.service";

export default function ProfileCard() {
    const { user, isAuthenticated, isLoading } = useAuth();

    const sportTypeQueries = useQueries({
        queries: (user?.interests as string[] || []).map(id => ({
            queryKey: ['sportType', id],
            queryFn: () => sportTypeService.getSportTypeById(id),
            enabled: !!id && !!user // Only run if we have an ID and user is loaded
        }))
    });
    

    console.log(sportTypeQueries)


    const isLoadingSportTypes = sportTypeQueries.some(query => query.isLoading);
    
    const sportTypes = sportTypeQueries
        .filter(query => query.isSuccess && query.data)
        .map(query => query.data as unknown as ISportType);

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
                    Please in to view your profile
                </div>
            </Card>
        );
    }

    // Get initials for avatar
    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    return ( 
        <Card className="w-full max-w-md mx-auto shadow-xl overflow-hidden">
            {/* Header Background */}
            <div className="h-24 relative">
                <div className="h-24 absolute -bottom-12 left-1/2 transform -translate-x-1/2">
                    <Avatar className="h-24 w-24 shadow-2xl border-4 border-white ring-2 ring-gray-200">
                        <AvatarFallback className="text-3xl font-bold bg-primary text-primary-foreground">
                            {getInitials(user.name)}
                        </AvatarFallback>
                    </Avatar>
                </div>
            </div>

            {/* Content */}
            <div className="pt-16 px-6 pb-6 space-y-6">
                {/* Name and Email */}
                <div className="text-center space-y-2">
                    <h1 className="text-2xl font-bold text-gray-900">{user.name}</h1>
                    <div className="flex items-center justify-center gap-2 text-gray-600">
                        <Mail className="h-4 w-4" />
                        <p className="text-sm">{user.email}</p>
                    </div>
                </div>

                {/* Bio Section */}
                <div className="space-y-3">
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
                <div className="space-y-3">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                        <MessageCircleHeart className="h-4 w-4" />
                        <h2 className="font-semibold">Interests</h2>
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
                            No interests added yet. Edit your profile to add some.
                        </p>
                    )}
                </div>

                {/* Edit Button */}
                <Button className="w-full  text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit 
                </Button>
            </div>
        </Card>
    )
}