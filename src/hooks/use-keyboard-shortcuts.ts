"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLock } from "./use-lock";
import { useToast } from "@/hooks/use-toast";

interface Shortcut {
  key: string;
  altKey?: boolean;
  ctrlKey?: boolean;
  shiftKey?: boolean;
  action: () => void;
  description: string;
}

export function useKeyboardShortcuts() {
  const router = useRouter();
  const { lockScreen } = useLock();
  const { toast } = useToast();

  const shortcuts: Shortcut[] = [
    {
      key: "1",
      altKey: true,
      action: () => router.push("/"),
      description: "Go to Dashboard"
    },
    {
      key: "2",
      altKey: true,
      action: () => router.push("/customers"),
      description: "Go to Customers"
    },
    {
      key: "3",
      altKey: true,
      action: () => router.push("/bills"),
      description: "Go to Bills"
    },
    {
      key: "4",
      altKey: true,
      action: () => router.push("/inventory"),
      description: "Go to Inventory"
    },
    {
      key: "5",
      altKey: true,
      action: () => router.push("/analysis"),
      description: "Go to Analysis"
    },
    {
      key: "6",
      altKey: true,
      action: () => router.push("/settings"),
      description: "Go to Settings"
    },
    {
      key: "l",
      altKey: true,
      action: () => {
        lockScreen();
        toast({
          title: "Screen Locked",
          description: "Screen has been locked for security",
        });
      },
      description: "Lock Screen"
    },
    {
      key: "n",
      altKey: true,
      action: () => {
        const currentPath = window.location.pathname;
        if (currentPath === "/bills") {
          // Trigger new bill creation
          const newBillButton = document.querySelector('button:has([data-testid="new-bill"])');
          if (newBillButton instanceof HTMLElement) {
            newBillButton.click();
          }
          toast({
            title: "New Bill",
            description: "Creating new bill...",
          });
        }
      },
      description: "New Bill (on Bills page)"
    }
  ];

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger shortcuts when user is typing in inputs, textareas, or contenteditable elements
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || 
          target.tagName === "TEXTAREA" || 
          target.isContentEditable ||
          target.getAttribute("role") === "textbox") {
        return;
      }

      // Find matching shortcut
      const shortcut = shortcuts.find(s => 
        s.key.toLowerCase() === e.key.toLowerCase() &&
        !!s.altKey === e.altKey &&
        !!s.ctrlKey === e.ctrlKey &&
        !!s.shiftKey === e.shiftKey
      );

      if (shortcut) {
        e.preventDefault();
        shortcut.action();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [router, lockScreen, toast]);

  return { shortcuts };
}