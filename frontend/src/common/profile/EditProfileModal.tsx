import { useState, useEffect } from "react";

interface User {
  _id?: string;
  email: string;
  name: string;
  bio?: string;
  interests?: string[];
}

export const EditProfileModal = (user : User) => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    // Get the current user data
    useEffect(() => {
        if (user) {
            setName(user.name);
            setEmail(user.email);
            
        }
    })

    return (
    <div>EditProfileModal</div>
    )
}
