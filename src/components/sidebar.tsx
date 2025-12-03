"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSidebar } from "@/hooks/use-sidebar";
import { motion, AnimatePresence } from "framer-motion";
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  Package, 
  BarChart3, 
  Settings,
  Lock,
  ChevronLeft,
  ChevronRight,
  Menu
} from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard, shortcut: "Alt+1" },
  { name: "Customers", href: "/customers", icon: Users, shortcut: "Alt+2" },
  { name: "Bills", href: "/bills", icon: FileText, shortcut: "Alt+3" },
  { name: "Inventory", href: "/inventory", icon: Package, shortcut: "Alt+4" },
  { name: "Analysis", href: "/analysis", icon: BarChart3, shortcut: "Alt+5" },
  { name: "Settings", href: "/settings", icon: Settings, shortcut: "Alt+6" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { isCollapsed, toggleSidebar } = useSidebar();

  return (
    <motion.div 
      initial={false}
      animate={{ 
        width: isCollapsed ? 80 : 256,
        transition: { duration: 0.3, ease: "easeInOut" }
      }}
      className="flex h-full flex-col bg-card border-r border-border relative overflow-hidden"
    >
      {/* Header */}
      <div className="flex h-16 items-center px-6 border-b border-border relative">
        <AnimatePresence mode="wait">
          {!isCollapsed && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="flex items-center justify-between w-full"
            >
              <div className="flex items-center space-x-2">
                <motion.h1 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="text-xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent"
                >
                  AtomMedz
                </motion.h1>
              </div>
              
              <motion.button
                onClick={toggleSidebar}
                className="p-1 hover:bg-accent rounded-none transition-colors"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <ChevronLeft className="h-4 w-4" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
        
        {isCollapsed && (
          <div className="w-full flex justify-center">
            <motion.button
              onClick={toggleSidebar}
              className="p-1 hover:bg-accent rounded-none transition-colors"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
            >
              <ChevronRight className="h-4 w-4" />
            </motion.button>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 px-3 py-4 overflow-y-auto">
        {navigation.map((item, index) => {
          const isActive = pathname === item.href;
          
          return (
            <Link key={item.name} href={item.href}>
              <motion.div
                whileHover={{ x: isCollapsed ? 0 : 4 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "group relative flex items-center rounded-none px-3 py-2 text-sm font-medium transition-all duration-200 overflow-hidden",
                  isActive
                    ? "bg-gradient-to-r from-primary/90 to-primary/80 text-primary-foreground shadow-lg"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                {/* Futuristic background effect */}
                {isActive && (
                  <motion.div
                    layoutId="activeNav"
                    className="absolute inset-0 bg-gradient-to-r from-primary/90 to-primary/80"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
                
                {/* Icon */}
                <motion.div
                  className={cn(
                    "relative z-10 flex-shrink-0",
                    isActive ? "text-primary-foreground" : "text-muted-foreground group-hover:text-accent-foreground"
                  )}
                  animate={{ 
                    scale: isActive ? [1, 1.1, 1] : 1,
                    transition: { duration: 0.3, repeat: isActive ? Infinity : 0, repeatDelay: 2 }
                  }}
                >
                  <item.icon className="h-5 w-5" />
                </motion.div>

                {/* Text and Shortcut */}
                <AnimatePresence mode="wait">
                  {!isCollapsed && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2, delay: 0.05 }}
                      className="relative z-10 ml-3 flex-1"
                    >
                      <motion.span 
                        className={cn(
                          "block",
                          isActive ? "text-primary-foreground font-semibold" : "group-hover:text-accent-foreground"
                        )}
                      >
                        {item.name}
                      </motion.span>
                      <motion.span 
                        className={cn(
                          "text-xs opacity-70 block mt-0.5",
                          isActive ? "text-primary-foreground/80" : "text-muted-foreground group-hover:text-accent-foreground/70"
                        )}
                      >
                        {item.shortcut}
                      </motion.span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    className="absolute left-0 top-0 bottom-0 w-1 bg-primary-foreground"
                    layoutId="activeIndicator"
                    initial={false}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}

                {/* Hover effect for collapsed state */}
                {isCollapsed && (
                  <motion.div
                    className="absolute left-full ml-2 px-2 py-1 bg-background border border-border rounded-none text-xs text-foreground whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-50 shadow-lg"
                    initial={{ opacity: 0, x: -10 }}
                    whileHover={{ opacity: 1, x: 0 }}
                  >
                    <div className="font-medium">{item.name}</div>
                    <div className="text-muted-foreground">{item.shortcut}</div>
                  </motion.div>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Lock Screen Section */}
      <div className="border-t border-border p-4">
        <motion.button
          onClick={() => {
            // This will be handled by the keyboard shortcuts hook
            document.dispatchEvent(new KeyboardEvent('keydown', { 
              key: 'l', 
              altKey: true 
            }));
          }}
          className="group relative w-full flex items-center space-x-3 px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground rounded-none transition-colors overflow-hidden"
          whileHover={{ x: isCollapsed ? 0 : 4 }}
          whileTap={{ scale: 0.98 }}
        >
          <motion.div
            className="flex-shrink-0"
            animate={{ 
              scale: [1, 1.1, 1],
              transition: { duration: 2, repeat: Infinity }
            }}
          >
            <Lock className="h-5 w-5" />
          </motion.div>
          
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="flex-1 text-left"
              >
                <span>Lock Screen</span>
                <span className="text-xs text-muted-foreground block mt-0.5">Alt+L</span>
              </motion.div>
            )}
          </AnimatePresence>

          {isCollapsed && (
            <motion.div
              className="absolute left-full ml-2 px-2 py-1 bg-background border border-border rounded-none text-xs text-foreground whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-50 shadow-lg"
              initial={{ opacity: 0, x: -10 }}
              whileHover={{ opacity: 1, x: 0 }}
            >
              <div className="font-medium">Lock Screen</div>
              <div className="text-muted-foreground">Alt+L</div>
            </motion.div>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
}