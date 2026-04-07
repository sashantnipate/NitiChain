'use client';

import Link from "next/link";
import { usePathname } from "next/navigation";
import { 
  Wallet, 
  LayoutList, 
  MapPin, 
  History, 
  UserCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 border-r border-border flex flex-col min-h-screen bg-background text-foreground">
      
      <div className="h-16 flex items-center px-6 border-b border-border">
        <span className="font-bold text-lg tracking-tight">NitiChain</span>
      </div>

      <nav className="flex-1 p-4 flex flex-col gap-6">
        
        <div className="flex flex-col gap-2">
          <span className="px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            My Benefits
          </span>
          
          <Button variant={pathname === '/' ? 'secondary' : 'ghost'} className="w-full justify-start" asChild>
            <Link href="/">
              <LayoutList className="mr-3 h-4 w-4" /> Available Schemes
            </Link>
          </Button>

          <Button variant={pathname === '/subsidies' ? 'secondary' : 'ghost'} className="w-full justify-start" asChild>
            <Link href="/subsidies">
              <Wallet className="mr-3 h-4 w-4" /> My Subsidies
            </Link>
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Transparency
          </span>
          
          <Button variant={pathname === '/projects' ? 'secondary' : 'ghost'} className="w-full justify-start" asChild>
            <Link href="/projects">
              <MapPin className="mr-3 h-4 w-4" /> Local Projects
            </Link>
          </Button>
          
          <Button variant={pathname === '/ledger' ? 'secondary' : 'ghost'} className="w-full justify-start" asChild>
            <Link href="/ledger">
              <History className="mr-3 h-4 w-4" /> Blockchain Ledger
            </Link>
          </Button>
        </div>

        <div className="flex flex-col gap-2">
          <span className="px-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Identity
          </span>
          
          <Button variant={pathname === '/data' ? 'secondary' : 'ghost'} className="w-full justify-start" asChild>
            <Link href="/data">
              <UserCircle className="mr-3 h-4 w-4" /> Profile & Data
            </Link>
          </Button>
        </div>

      </nav>
    </aside>
  );
}