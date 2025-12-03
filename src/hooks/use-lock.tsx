"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

interface LockContextType {
  isLocked: boolean;
  lockScreen: () => void;
  unlockScreen: (pin: string) => void;
  userPin: string;
  updateUserPin: (newPin: string) => void;
  lockTimeout: number;
  updateLockTimeout: (timeout: number) => void;
  autoLock: boolean;
  updateAutoLock: (enabled: boolean) => void;
  lastActivity: number;
  updateActivity: () => void;
}

const LockContext = createContext<LockContextType | undefined>(undefined);

export function LockProvider({ children }: { children: ReactNode }) {
  const [isLocked, setIsLocked] = useState(false);
  const [userPin, setUserPin] = useState("0000");
  const [lockTimeout, setLockTimeout] = useState(300); // 5 minutes
  const [autoLock, setAutoLock] = useState(true);
  const [lastActivity, setLastActivity] = useState(Date.now());

  // Check for auto-lock
  useEffect(() => {
    if (!autoLock || isLocked) return;

    const interval = setInterval(() => {
      const inactiveTime = Date.now() - lastActivity;
      if (inactiveTime > lockTimeout * 1000) {
        lockScreen();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [autoLock, isLocked, lastActivity, lockTimeout]);

  // Update activity on user interaction
  useEffect(() => {
    const handleActivity = () => {
      updateActivity();
    };

    const events = ["mousedown", "mousemove", "keypress", "scroll", "touchstart"];
    events.forEach((event) => {
      document.addEventListener(event, handleActivity);
    });

    return () => {
      events.forEach((event) => {
        document.removeEventListener(event, handleActivity);
      });
    };
  }, []);

  const lockScreen = () => {
    setIsLocked(true);
  };

  const unlockScreen = (pin: string) => {
    if (pin === userPin) {
      setIsLocked(false);
      updateActivity();
    }
  };

  const updateUserPin = (newPin: string) => {
    setUserPin(newPin);
  };

  const updateLockTimeout = (timeout: number) => {
    setLockTimeout(timeout);
  };

  const updateAutoLock = (enabled: boolean) => {
    setAutoLock(enabled);
  };

  const updateActivity = () => {
    setLastActivity(Date.now());
  };

  return (
    <LockContext.Provider
      value={{
        isLocked,
        lockScreen,
        unlockScreen,
        userPin,
        updateUserPin,
        lockTimeout,
        updateLockTimeout,
        autoLock,
        updateAutoLock,
        lastActivity,
        updateActivity,
      }}
    >
      {children}
    </LockContext.Provider>
  );
}

export function useLock() {
  const context = useContext(LockContext);
  if (context === undefined) {
    throw new Error("useLock must be used within a LockProvider");
  }
  return context;
}