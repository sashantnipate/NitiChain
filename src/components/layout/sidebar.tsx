'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  LayoutDashboard, 
  Search, 
  Store, 
  History, 
  UserCircle, 
  Blocks 
} from "lucide-react";
import { cn } from "@/lib/utils";

export function Sidebar({ isCollapsed }: { isCollapsed: boolean }) {
  const pathname = usePathname();

  const navItems = [
    { href: "/", icon: LayoutDashboard, label: "Home" },
    { href: "/subsidies", icon: Search, label: "Explore Subsidies" },
    { href: "/agents", icon: Store, label: "Merchant Network" }, // 🚀 Fixed Icon
    { href: "/ledger", icon: History, label: "Transaction History" },
    { href: "/data", icon: UserCircle, label: "Citizen Profile" },
  ];

  return (
    <aside className={cn(
      "border-r border-border bg-background transition-all duration-300 flex flex-col h-screen",
      isCollapsed ? "w-20" : "w-64"
    )}>
      {/* Brand Section */}
      <div className="h-16 flex items-center px-6 border-b border-border shrink-0">
        {!isCollapsed ? (
          <div className="flex items-center gap-2">
            <Blocks className="h-6 w-6 text-primary" />
            <span className="font-bold text-xl tracking-tight text-foreground">
              NitiChain
            </span>
          </div>
        ) : (
          <Blocks className="h-6 w-6 text-primary mx-auto" />
        )}
      </div>

      {/* Navigation */}
      <nav className="p-4 flex flex-col gap-2 flex-1 pt-6">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center h-11 px-3 rounded-md transition-all group",
                isCollapsed ? "justify-center" : "justify-start",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-sm" 
                  : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              )}
            >
              <item.icon className={cn(
                "h-5 w-5 shrink-0", 
                !isCollapsed && "mr-3",
                isActive ? "text-primary-foreground" : "group-hover:text-foreground"
              )} />
              {!isCollapsed && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}