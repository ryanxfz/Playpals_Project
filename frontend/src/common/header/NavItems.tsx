import { Link } from "react-router-dom";
import { navigationItems } from "@/constants";

export default function NavItems() {
  return (
    <nav className="flex items-center space-x-6 ml-8">
      {navigationItems.map((item) => (
        <Link
          key={item.href}
          to={item.href}
          className="text-foreground hover:text-primary transition-colors duration-200 font-medium"
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
