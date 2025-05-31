import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { authenticationItems } from "@/constants";

export default function AuthenticationItems() {
  return (
    <div className="flex items-center space-x-3">
      {authenticationItems.map((item) => (
        <Button key={item.href} asChild variant={item.variant} size={"sm"}>
          <Link to={item.href}>{item.label}</Link>
        </Button>
      ))}
    </div>
  );
}
