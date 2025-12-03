"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Unlock, Download, HardDrive, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useToast } from "@/hooks/use-toast";

interface LockScreenProps {
  isLocked: boolean;
  onUnlock: (pin: string) => void;
  defaultPin: string;
}

interface ArchiveInfo {
  filename: string;
  downloadUrl: string;
  size: number;
  created: string;
  sizeFormatted: string;
}

export function LockScreen({ isLocked, onUnlock, defaultPin }: LockScreenProps) {
  const [pin, setPin] = useState("");
  const [showError, setShowError] = useState(false);
  const [isCreatingArchive, setIsCreatingArchive] = useState(false);
  const [archives, setArchives] = useState<ArchiveInfo[]>([]);
  const { toast } = useToast();

  useEffect(() => {
    if (isLocked) {
      setPin("");
      setShowError(false);
      fetchArchives();
    }
  }, [isLocked]);

  const fetchArchives = async () => {
    try {
      const response = await fetch('/api/archive');
      if (response.ok) {
        const data = await response.json();
        setArchives(data.archives || []);
      }
    } catch (error) {
      console.error('Error fetching archives:', error);
    }
  };

  const handlePinSubmit = () => {
    if (pin === defaultPin) {
      onUnlock(pin);
      toast({
        title: "Unlocked",
        description: "Screen unlocked successfully",
      });
    } else {
      setShowError(true);
      toast({
        title: "Invalid PIN",
        description: "Please enter the correct PIN",
        variant: "destructive",
      });
      setPin("");
    }
  };

  const handleCreateArchive = async () => {
    setIsCreatingArchive(true);
    try {
      const response = await fetch('/api/archive', {
        method: 'POST',
      });
      
      if (response.ok) {
        const data = await response.json();
        await fetchArchives(); // Refresh the list
        toast({
          title: "Archive Created",
          description: `Backup ${data.filename} created successfully`,
        });
        
        // Trigger download
        const link = document.createElement('a');
        link.href = data.downloadUrl;
        link.download = data.filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        const error = await response.json();
        toast({
          title: "Archive Creation Failed",
          description: error.error || "Failed to create archive",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error creating archive:', error);
      toast({
        title: "Archive Creation Failed",
        description: "Failed to create archive",
        variant: "destructive",
      });
    } finally {
      setIsCreatingArchive(false);
    }
  };

  const handleDownloadArchive = (archive: ArchiveInfo) => {
    const link = document.createElement('a');
    link.href = archive.downloadUrl;
    link.download = archive.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Download Started",
      description: `Downloading ${archive.filename}`,
    });
  };

  return (
    <AnimatePresence>
      {isLocked && (
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-background"
        >
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: "spring", damping: 25, stiffness: 200 }}
            className="w-full max-w-md p-8 space-y-6"
          >
            <motion.div
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-center space-y-2"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="inline-block"
              >
                <Lock className="h-16 w-16 text-primary mx-auto" />
              </motion.div>
              <h2 className="text-2xl font-bold text-foreground">Screen Locked</h2>
              <p className="text-muted-foreground">Enter your PIN to unlock</p>
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="space-y-4"
            >
              <div className="space-y-2 flex justify-center">
                <InputOTP
                  maxLength={4}
                  value={pin}
                  onChange={(value) => setPin(value)}
                  onComplete={handlePinSubmit}
                  autoFocus
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                  </InputOTPGroup>
                </InputOTP>
                {showError && (
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-sm text-destructive text-center w-full"
                  >
                    Invalid PIN. Please try again.
                  </motion.p>
                )}
              </div>
              
              <Button
                onClick={handlePinSubmit}
                className="w-full"
                size="lg"
              >
                <Unlock className="mr-2 h-4 w-4" />
                Unlock
              </Button>
            </motion.div>

            {/* Archive Section */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="space-y-4"
            >
              <div className="border-t border-border pt-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
                    <HardDrive className="h-4 w-4" />
                    Project Backup
                  </h3>
                  <Button
                    onClick={handleCreateArchive}
                    disabled={isCreatingArchive}
                    variant="outline"
                    size="sm"
                  >
                    <Download className="mr-1 h-3 w-3" />
                    {isCreatingArchive ? 'Creating...' : 'Create Backup'}
                  </Button>
                </div>
                
                {archives.length > 0 && (
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {archives.slice(0, 3).map((archive) => (
                      <motion.div
                        key={archive.filename}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="flex items-center justify-between p-2 bg-muted/30 rounded-none text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <Calendar className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                          <span className="truncate" title={archive.filename}>
                            {archive.filename}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-muted-foreground">
                            {archive.sizeFormatted}
                          </span>
                          <Button
                            onClick={() => handleDownloadArchive(archive)}
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                          >
                            <Download className="h-3 w-3" />
                          </Button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
                
                {archives.length === 0 && (
                  <p className="text-xs text-muted-foreground text-center">
                    No backups available. Click "Create Backup" to generate one.
                  </p>
                )}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="text-center text-sm text-muted-foreground"
            >
              <p>Default PIN: {defaultPin}</p>
              <p className="text-xs mt-1">You can change this in Settings</p>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}