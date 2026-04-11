'use client';

import { useState } from "react";


import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { cn } from "@/lib/utils";

export default function CitizenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 1. Define the state that was missing
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen">
      {/* 2. Sidebar - Receives the state */}
      <div className="hidden md:flex">
        <Sidebar isCollapsed={isCollapsed} />
      </div>

      <div className="flex-1 flex flex-col min-w-0 bg-background transition-all duration-300">
        {/* 3. Header - Receives the toggle function */}
        <Header onToggleSidebar={() => setIsCollapsed(!isCollapsed)} />
        
        {/* Main Content Area */}
        <main className="flex-1 p-4 md:p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}