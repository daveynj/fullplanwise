import { useAuth } from "@/hooks/use-auth";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Link } from "wouter";
import { ChevronDown, LifeBuoy } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Header() {
  const { user, logoutMutation } = useAuth();
  
  const handleLogout = () => {
    logoutMutation.mutate();
  };
  
  const getInitials = (name: string) => {
    if (!name) return "";
    return name
      .split(" ")
      .map(part => part[0])
      .join("")
      .toUpperCase();
  };

  return (
    <header className="bg-brand-light shadow-sm z-10">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center space-x-4 ml-auto">
          <a href="mailto:dave@planwiseesl.com?subject=PlanWise ESL Support/Feedback" className="flex">
            <Button variant="outline" size="sm" className="flex items-center gap-1 text-sm border-brand-navy text-brand-navy">
              <LifeBuoy className="h-4 w-4" />
              <span className="hidden sm:inline">Support</span>
            </Button>
          </a>
          
          {user?.subscriptionTier === "unlimited" && (
            <div className="bg-brand-yellow text-brand-navy px-3 py-1 rounded-full text-sm font-semibold flex items-center">
              <span>Unlimited</span>
            </div>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger className="flex items-center focus:outline-none">
              <Avatar className="w-8 h-8 rounded-full">
                <AvatarFallback className="bg-brand-navy text-brand-light">
                  {getInitials(user?.fullName || "")}
                </AvatarFallback>
              </Avatar>
              <span className="ml-2 font-semibold hidden md:block text-brand-navy">
                {user?.fullName}
              </span>
              <ChevronDown className="ml-1 h-4 w-4 text-brand-navy" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <Link href="/settings">
                <DropdownMenuItem className="cursor-pointer">
                  Profile Settings
                </DropdownMenuItem>
              </Link>
              <Link href="/buy-credits">
                <DropdownMenuItem className="cursor-pointer">
                  Subscription
                </DropdownMenuItem>
              </Link>
              <DropdownMenuSeparator />
              <a href="mailto:dave@planwiseesl.com?subject=PlanWise ESL Support/Feedback">
                <DropdownMenuItem className="cursor-pointer">
                  <LifeBuoy className="h-4 w-4 mr-2" />
                  Support & Feedback
                </DropdownMenuItem>
              </a>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="cursor-pointer" onClick={handleLogout}>
                Logout
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
