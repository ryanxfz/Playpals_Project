import PlayPalsLogo from "@/assets/PlayPals_2.png";
import NavItems from "./NavItems";
import { Link } from "react-router-dom";
import AuthenticationItems from "../auth/AuthenticationItems";

export default function Header() {
  return (
    <div className="flex items-center h-full px-4 justify-between">
      <Link to="/" className="flex items-center">
        <img src={PlayPalsLogo} alt="PlayPals Logo" className="w-40 h-40" />
      </Link>
      <NavItems />
      <AuthenticationItems />
    </div>
  );
}
