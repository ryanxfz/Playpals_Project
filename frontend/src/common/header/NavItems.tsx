import { Link, useLocation } from "react-router-dom";
import { navigationItems } from "@/constants";
import { cn } from "@/lib/utils";

export default function NavItems() {
  const location = useLocation();
  return (
    <nav className="flex items-center space-x-6 ml-8">
      {navigationItems.map((item) => {
        const isActive = location.pathname === item.href;
        return (
          <Link
            key={item.href}
            to={item.href}
            className={cn(
              "relative px-3 py-2 rounded-md transition-all duration-200 font-medium",
              isActive
                ? "text-primary bg-primary/10 border border-primary/20"
                : "text-foreground hover:text-primary hover:bg-primary/5"
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
