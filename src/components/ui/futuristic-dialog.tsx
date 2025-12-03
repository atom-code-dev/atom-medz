"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

interface FuturisticDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
  className?: string;
}

interface FuturisticDialogContentProps {
  children: React.ReactNode;
  className?: string;
}

interface FuturisticDialogHeaderProps {
  children: React.ReactNode;
  className?: string;
}

interface FuturisticDialogTitleProps {
  children: React.ReactNode;
  className?: string;
}

interface FuturisticDialogDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

interface FuturisticDialogFooterProps {
  children: React.ReactNode;
  className?: string;
}

export function FuturisticDialog({ open, onOpenChange, children, className }: FuturisticDialogProps) {
  return (
    <AnimatePresence mode="wait">
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
          />
          
          {/* Dialog Container */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className={cn("relative w-full max-w-lg", className)}
            >
              {/* Glowing border effect */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary/20 via-primary/10 to-primary/20 rounded-none blur-xl"></div>
              
              {/* Main dialog content */}
              <div className="relative bg-background border border-primary/20 rounded-none shadow-2xl overflow-hidden">
                {/* Top accent line */}
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-primary/70 to-primary"></div>
                
                {/* Animated corner accents */}
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary/50"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary/50"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary/50"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary/50"></div>
                
                {children}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}

export function FuturisticDialogContent({ children, className }: FuturisticDialogContentProps) {
  return (
    <div className={cn("p-6", className)}>
      {children}
    </div>
  );
}

export function FuturisticDialogHeader({ children, className }: FuturisticDialogHeaderProps) {
  return (
    <div className={cn("flex flex-col space-y-1.5 text-center sm:text-left", className)}>
      {children}
    </div>
  );
}

export function FuturisticDialogTitle({ children, className }: FuturisticDialogTitleProps) {
  return (
    <motion.h2
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className={cn(
        "text-lg font-semibold leading-none tracking-tight bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent",
        className
      )}
    >
      {children}
    </motion.h2>
  );
}

export function FuturisticDialogDescription({ children, className }: FuturisticDialogDescriptionProps) {
  return (
    <motion.p
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className={cn("text-sm text-muted-foreground", className)}
    >
      {children}
    </motion.p>
  );
}

export function FuturisticDialogFooter({ children, className }: FuturisticDialogFooterProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
      className={cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2 mt-6", className)}
    >
      {children}
    </motion.div>
  );
}

// Close button component
export function FuturisticDialogClose({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      className="absolute right-4 top-4 rounded-none opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
    >
      <X className="h-4 w-4" />
      <span className="sr-only">Close</span>
    </motion.button>
  );
}