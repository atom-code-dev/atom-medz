"use client";

import { ReactNode } from "react";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { LockScreen } from "@/components/lock-screen";
import { PageTransition } from "@/components/page-transition";
import { LockProvider, useLock } from "@/hooks/use-lock";
import { SidebarProvider } from "@/hooks/use-sidebar";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";

interface MainLayoutProps {
  children: ReactNode;
}

function MainLayoutContent({ children }: MainLayoutProps) {
  const { isLocked, unlockScreen, userPin, lockScreen } = useLock();
  useKeyboardShortcuts(); // Initialize keyboard shortcuts

  return (
    <>
      <div className="flex h-screen bg-background">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-hidden">
          <Topbar onLockScreen={lockScreen} />
          <main className="flex-1 overflow-auto p-6">
            <PageTransition>
              {children}
            </PageTransition>
          </main>
        </div>
      </div>
      <LockScreen 
        isLocked={isLocked} 
        onUnlock={unlockScreen} 
        defaultPin={userPin} 
      />
    </>
  );
}

export function MainLayout({ children }: MainLayoutProps) {
  return (
    <LockProvider>
      <SidebarProvider>
        <MainLayoutContent>{children}</MainLayoutContent>
      </SidebarProvider>
    </LockProvider>
  );
}