import PlayPalsLogo from "@/assets/PlayPals.png";
import NavItems from "./NavItems";
import { Link } from "react-router-dom";
import { useAuth } from "@/authContext";
import { useState } from "react";
import AuthenticationItems from "../auth/AuthenticationItems";

export default function Header() {
  return (
    <div className="flex items-center h-full px-4 justify-between">
      <Link to="/" className="flex items-center">
        <img src={PlayPalsLogo} alt="PlayPals Logo" className="h-8 mr-2" />
      </Link>
      <NavItems />
      <AuthenticationItems />
    </div>
  );
}
