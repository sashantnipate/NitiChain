'use client';

import { UserButton } from "@clerk/nextjs";
import { PanelLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface HeaderProps {
  onToggleSidebar: () => void;
}

export function Header({ onToggleSidebar }: HeaderProps) {
  return (
    <header className="h-16 flex items-center justify-between px-6 border-b border-border w-full bg-background/95 backdrop-blur">
      {/* Toggle Icon Button */}
      <Button 
        variant="ghost" 
        size="icon" 
        onClick={onToggleSidebar}
        className="text-muted-foreground hover:text-primary"
      >
        <PanelLeft className="h-5 w-5" />
      </Button>

      <div className="flex items-center">
        <UserButton 
          appearance={{
            elements: {
              userButtonAvatarBox: "h-10 w-10 border-2 border-transparent hover:border-primary transition-all",
            }
          }}
        />
      </div>
    </header>
  );
}