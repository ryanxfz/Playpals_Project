import { Avatar, AvatarFallback} from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Mail, User, Loader2 } from "lucide-react";
import { useAuth } from "@/authContext";

export default function ProfileCard() {
    const { token, user, isAuthenticated, isLoading } = useAuth();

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
                    Please log in to view your profile
                </div>
            </Card>
        );
    }

    // Get initials for avatar
    const getInitials = (name: string) => {
        return name.split(' ').map(n => n[0]).join('').toUpperCase();
    };

    return ( 
        <Card className="w-full max-w-md mx-auto bg-gradient-to-br from-white to-gray-50 shadow-xl border-0 overflow-hidden">
            {/* Header Background */}
            <div className="h-24 bg-gradient-to-r from-blue-500 to-purple-600 relative">
                <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
                    <Avatar className="h-24 w-24 shadow-2xl border-4 border-white ring-2 ring-blue-200">
                        <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-blue-500 to-purple-600 text-white">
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
                    <p className="text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-lg">
                        I like sports and I like to meet new friends. Always looking for new adventures and exciting activities!
                    </p>
                </div>

                {/* Interests Section */}
                <div className="space-y-3">
                    <h2 className="font-semibold text-gray-800 flex items-center gap-2">
                        <span className="h-2 w-2 bg-blue-500 rounded-full"></span>
                        Interests
                    </h2>
                    <div className="flex flex-wrap gap-2">
                        {['Football', 'Basketball', 'Tennis', 'Swimming', 'Running', 'Cycling'].map((sport, index) => (
                            <Badge 
                                key={index}
                                variant="secondary"
                                className="bg-blue-50 text-blue-700 hover:bg-blue-100 transition-colors border border-blue-200 font-medium"
                            >
                                {sport}
                            </Badge>
                        ))}
                    </div>
                </div>

                {/* Edit Button */}
                <Button className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                </Button>
            </div>
        </Card>
    )
}