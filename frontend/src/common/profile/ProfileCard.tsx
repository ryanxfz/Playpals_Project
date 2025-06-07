import { Avatar, AvatarFallback} from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Mail, User } from "lucide-react";

export default function ProfileCard() {
    const sportsInterests = [
        "Football", 
        "Basketball", 
        "Tennis", 
        "Swimming", 
        "Running", 
        "Cycling"
    ];

    return ( 
        <Card className="w-full max-w-md mx-auto shadow-xl overflow-hidden">
            {/* Header Background */}
            <div className="h-24 relative">
                <div className="absolute -bottom-12 left-1/2 transform -translate-x-1/2">
                    <Avatar className="h-30 w-30 shadow-2xl border-4 border-white ring-2 ring-blue-200">
                        <AvatarFallback className="text-3xl font-bold bg-gradient-to-br from-blue-500 to-purple-600 text-white">
                            RZ
                        </AvatarFallback>
                    </Avatar>
                </div>
            </div>

            {/* Content */}
            <div className="pt-16 px-6 pb-6 space-y-6">
                {/* Name and Email */}
                <div className="text-center space-y-2">
                    <h1 className="text-2xl font-bold text-gray-900">Ryan Zebua</h1>
                    <div className="flex items-center justify-center gap-2 text-gray-600">
                        <Mail className="h-4 w-4" />
                        <p className="text-sm">ryanzebua@gmail.com</p>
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
                        {sportsInterests.map((sport, index) => (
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
                <Button className="w-full text-white font-semibold py-3 rounded-lg shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-0.5">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                </Button>
            </div>
        </Card>
    )
}