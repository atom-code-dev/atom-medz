"use client";

import { createContext, useContext, useState, ReactNode, useEffect } from "react";

interface SidebarContextType {
  isCollapsed: boolean;
  toggleSidebar: () => void;
  expandSidebar: () => void;
  collapseSidebar: () => void;
}

const SidebarContext = createContext<SidebarContextType | undefined>(undefined);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Load sidebar state from database on mount
  useEffect(() => {
    const loadSidebarState = async () => {
      try {
        const response = await fetch('/api/settings');
        if (response.ok) {
          const data = await response.json();
          if (data.userSettings && typeof data.userSettings.sidebarCollapsed === 'boolean') {
            setIsCollapsed(data.userSettings.sidebarCollapsed);
          }
        }
      } catch (error) {
        console.error('Error loading sidebar state:', error);
      }
    };

    loadSidebarState();
  }, []);

  // Save sidebar state to database when it changes
  useEffect(() => {
    const saveSidebarState = async () => {
      try {
        const response = await fetch('/api/settings', {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userSettings: {
              sidebarCollapsed: isCollapsed
            }
          }),
        });
      } catch (error) {
        console.error('Error saving sidebar state:', error);
      }
    };

    // Debounce the save to avoid too many API calls
    const timeoutId = setTimeout(saveSidebarState, 500);
    return () => clearTimeout(timeoutId);
  }, [isCollapsed]);

  const toggleSidebar = () => {
    setIsCollapsed(!isCollapsed);
  };

  const expandSidebar = () => {
    setIsCollapsed(false);
  };

  const collapseSidebar = () => {
    setIsCollapsed(true);
  };

  return (
    <SidebarContext.Provider
      value={{
        isCollapsed,
        toggleSidebar,
        expandSidebar,
        collapseSidebar,
      }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (context === undefined) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
}