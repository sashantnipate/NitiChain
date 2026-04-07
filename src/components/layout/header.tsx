import { UserButton, OrganizationSwitcher } from "@clerk/nextjs";
import { Bell, Search, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";

export function Header() {
  const walletAddress = "0x71C...4e21";

  return (
    <header className="h-16 flex items-center justify-between px-6 border-b w-full bg-background">
      
      <div className="hidden md:flex items-center w-full max-w-sm relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search schemes or projects..."
          className="pl-9 h-9 bg-muted/50 border-none focus-visible:ring-1"
        />
      </div>

      <div className="flex items-center gap-4">
        
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-full bg-secondary border border-border">
          <Wallet className="h-3.5 w-3.5 text-muted-foreground" />
          <span className="text-xs font-mono text-secondary-foreground">
            {walletAddress}
          </span>
        </div>

        <Button variant="ghost" size="icon" className="relative text-muted-foreground">
          <Bell className="h-5 w-5" />
          <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center bg-primary text-[10px] text-primary-foreground border-2 border-background">
            3
          </Badge>
        </Button>

        <div className="h-6 w-[1px] bg-border mx-1" />

        <div className="flex items-center gap-3">
          <OrganizationSwitcher 
            hidePersonal={false} 
            createOrganizationMode="modal"
            appearance={{
              elements: {
                organizationSwitcherTrigger: "hover:bg-muted py-1.5 px-2 rounded-md transition-colors",
              }
            }}
          />
          <UserButton 
            appearance={{
              elements: {
                userButtonAvatarBox: "h-9 w-9"
              }
            }}
          />
        </div>
      </div>

    </header>
  );
}