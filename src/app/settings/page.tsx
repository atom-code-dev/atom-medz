"use client";

import { useState, useEffect } from "react";
import { MainLayout } from "@/components/main-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Plus,
  Edit,
  Trash2,
  Settings,
  Lock,
  Store,
  Percent,
  Clock,
  Save,
  RefreshCw,
  FileText,
  Upload,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TaxRate {
  id: string;
  name: string;
  rate: number;
  type: "percentage" | "fixed";
}

interface Tax {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  rates: TaxRate[];
}

interface StoreSettings {
  id?: string;
  storeName: string;
  address: string;
  phone: string;
  email: string;
  currency: string;
}

interface UserSettings {
  theme: string;
  lockTimeout: number;
  autoLock: boolean;
  notifications: boolean;
  autoBackup: boolean;
  dateFormat: string;
  sidebarCollapsed: boolean;
}

interface BillFormat {
  id?: string;
  logo?: string;
  headerText: string;
  footerText: string;
  showLogo: boolean;
  showStoreDetails: boolean;
  showCustomerDetails: boolean;
  showTaxBreakdown: boolean;
  showPaymentDetails: boolean;
  paperSize: "A4" | "A5" | "Letter";
  orientation: "portrait" | "landscape";
  fontSize: "small" | "medium" | "large";
  colorScheme: "default" | "professional" | "modern";
}

export default function SettingsPage() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  
  // Tax settings
  const [taxes, setTaxes] = useState<Tax[]>([]);

  // Store settings
  const [storeSettings, setStoreSettings] = useState<StoreSettings>({
    storeName: "",
    address: "",
    phone: "",
    email: "",
    currency: "INR",
  });

  // User settings
  const [userSettings, setUserSettings] = useState<UserSettings>({
    theme: "light",
    lockTimeout: 300,
    autoLock: true,
    notifications: true,
    autoBackup: true,
    dateFormat: "dd/mm/yyyy",
    sidebarCollapsed: false,
  });

  // Bill format settings
  const [billFormat, setBillFormat] = useState<BillFormat>({
    headerText: "INVOICE",
    footerText: "Thank you for your business!",
    showLogo: true,
    showStoreDetails: true,
    showCustomerDetails: true,
    showTaxBreakdown: true,
    showPaymentDetails: true,
    paperSize: "A4",
    orientation: "portrait",
    fontSize: "medium",
    colorScheme: "default",
  });

  // General settings
  const [generalSettings, setGeneralSettings] = useState({
    darkMode: false,
    notifications: true,
    autoBackup: true,
    dateFormat: "dd/mm/yyyy"
  });

  // PIN settings
  const [pinSettings, setPinSettings] = useState({
    currentPin: "",
    newPin: "",
    confirmPin: "",
  });

  // Lock settings
  const [lockSettings, setLockSettings] = useState({
    timeout: 300,
    autoLock: true,
  });

  // Dialog states
  const [isTaxDialogOpen, setIsTaxDialogOpen] = useState(false);
  const [isPinDialogOpen, setIsPinDialogOpen] = useState(false);
  const [isBillPreviewOpen, setIsBillPreviewOpen] = useState(false);
  const [editingTax, setEditingTax] = useState<Tax | null>(null);

  // New tax form state
  const [newTax, setNewTax] = useState<{
    name: string;
    description: string;
    enabled: boolean;
    rates: TaxRate[];
  }>({
    name: "",
    description: "",
    enabled: true,
    rates: [{ id: Date.now().toString(), name: "", rate: 0, type: "percentage" }]
  });

  // Load settings from API
  useEffect(() => {
    const loadSettings = async () => {
      try {
        console.log('Loading settings...');
        const response = await fetch('/api/settings');
        console.log('Load response status:', response.status);
        
        if (response.ok) {
          const data = await response.json();
          console.log('Loaded settings data:', data);
          
          if (data.store) {
            console.log('Setting initial store settings with:', data.store);
            setStoreSettings({
              storeName: data.store.storeName || "",
              address: data.store.address || "",
              phone: data.store.phone || "",
              email: data.store.email || "",
              currency: data.store.currency || "INR",
            });
          }
          
          if (data.taxes) {
            console.log('Setting initial taxes with:', data.taxes);
            setTaxes(data.taxes);
          }
          
          if (data.userSettings) {
            console.log('Setting initial user settings with:', data.userSettings);
            const loadedUserSettings = {
              theme: data.userSettings.theme || "light",
              lockTimeout: data.userSettings.lockTimeout || 300,
              autoLock: data.userSettings.autoLock || true,
              notifications: data.userSettings.notifications || true,
              autoBackup: data.userSettings.autoBackup || true,
              dateFormat: data.userSettings.dateFormat || "dd/mm/yyyy",
              sidebarCollapsed: data.userSettings.sidebarCollapsed || false
            };
            setUserSettings(loadedUserSettings);
            setLockSettings({
              timeout: loadedUserSettings.lockTimeout,
              autoLock: loadedUserSettings.autoLock,
            });
            setGeneralSettings({
              darkMode: loadedUserSettings.theme === "dark",
              notifications: loadedUserSettings.notifications,
              autoBackup: loadedUserSettings.autoBackup,
              dateFormat: loadedUserSettings.dateFormat
            });
          } else {
            // Set default general settings if none exist
            console.log('No user settings found, setting defaults');
            setGeneralSettings({
              darkMode: false,
              notifications: true,
              autoBackup: true,
              dateFormat: "dd/mm/yyyy"
            });
          }

          if (data.billFormat) {
            console.log('Setting initial bill format with:', data.billFormat);
            setBillFormat({
              headerText: data.billFormat.headerText || "INVOICE",
              footerText: data.billFormat.footerText || "Thank you for your business!",
              showLogo: data.billFormat.showLogo ?? true,
              showStoreDetails: data.billFormat.showStoreDetails ?? true,
              showCustomerDetails: data.billFormat.showCustomerDetails ?? true,
              showTaxBreakdown: data.billFormat.showTaxBreakdown ?? true,
              showPaymentDetails: data.billFormat.showPaymentDetails ?? true,
              paperSize: data.billFormat.paperSize || "A4",
              orientation: data.billFormat.orientation || "portrait",
              fontSize: data.billFormat.fontSize || "medium",
              colorScheme: data.billFormat.colorScheme || "default",
              logo: data.billFormat.logo || undefined,
            });
          }

          // Load user PIN
          try {
            const usersResponse = await fetch('/api/users');
            if (usersResponse.ok) {
              const usersData = await usersResponse.json();
              console.log('Loaded users data:', usersData);
              if (usersData.length > 0) {
                // Use the first user's PIN (for demo purposes)
                setPinSettings(prev => ({
                  ...prev,
                  currentPin: usersData[0].pin || "0000"
                }));
              }
            }
          } catch (error) {
            console.error('Error loading user PIN:', error);
            // Fallback to default PIN
            setPinSettings(prev => ({
              ...prev,
              currentPin: "0000"
            }));
          }
        } else {
          console.error('Failed to load settings:', response.status);
        }
      } catch (error) {
        console.error('Error loading settings:', error);
        toast({
          title: "Error",
          description: "Failed to load settings",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadSettings();
  }, []);

  // Function to reload settings from database
  const reloadSettings = async () => {
    try {
      console.log('Reloading settings...');
      const response = await fetch('/api/settings');
      console.log('Reload response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Reloaded settings data:', data);
        
        if (data.store) {
          console.log('Updating store settings with:', data.store);
          setStoreSettings({
            storeName: data.store.storeName || "",
            address: data.store.address || "",
            phone: data.store.phone || "",
            email: data.store.email || "",
            currency: data.store.currency || "INR",
          });
        }
        
        if (data.taxes) {
          console.log('Updating taxes with:', data.taxes);
          setTaxes(data.taxes);
        }
        
        if (data.userSettings) {
          console.log('Updating user settings with:', data.userSettings);
          const loadedUserSettings = {
            theme: data.userSettings.theme || "light",
            lockTimeout: data.userSettings.lockTimeout || 300,
            autoLock: data.userSettings.autoLock || true,
            notifications: data.userSettings.notifications || true,
            autoBackup: data.userSettings.autoBackup || true,
            dateFormat: data.userSettings.dateFormat || "dd/mm/yyyy",
            sidebarCollapsed: data.userSettings.sidebarCollapsed || false
          };
          setUserSettings(loadedUserSettings);
          setLockSettings({
            timeout: loadedUserSettings.lockTimeout,
            autoLock: loadedUserSettings.autoLock,
          });
          setGeneralSettings({
            darkMode: loadedUserSettings.theme === "dark",
            notifications: loadedUserSettings.notifications,
            autoBackup: loadedUserSettings.autoBackup,
            dateFormat: loadedUserSettings.dateFormat
          });
        }

        if (data.billFormat) {
          console.log('Updating bill format with:', data.billFormat);
          setBillFormat({
            headerText: data.billFormat.headerText || "INVOICE",
            footerText: data.billFormat.footerText || "Thank you for your business!",
            showLogo: data.billFormat.showLogo ?? true,
            showStoreDetails: data.billFormat.showStoreDetails ?? true,
            showCustomerDetails: data.billFormat.showCustomerDetails ?? true,
            showTaxBreakdown: data.billFormat.showTaxBreakdown ?? true,
            showPaymentDetails: data.billFormat.showPaymentDetails ?? true,
            paperSize: data.billFormat.paperSize || "A4",
            orientation: data.billFormat.orientation || "portrait",
            fontSize: data.billFormat.fontSize || "medium",
            colorScheme: data.billFormat.colorScheme || "default",
            logo: data.billFormat.logo || undefined,
          });
        }
      } else {
        console.error('Failed to reload settings:', response.status);
      }
    } catch (error) {
      console.error('Error reloading settings:', error);
    }
  };

  const handleSaveStoreSettings = async () => {
    try {
      console.log('Saving store settings:', storeSettings);
      
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          store: storeSettings,
        }),
      });

      console.log('API response status:', response.status);
      
      if (response.ok) {
        const responseData = await response.json();
        console.log('API response data:', responseData);
        
        // Reload settings to get the latest data
        await reloadSettings();
        toast({
          title: "Store Settings Updated",
          description: "Store information has been saved successfully.",
        });
      } else {
        const errorData = await response.json();
        console.error('API error response:', errorData);
        throw new Error(errorData.error || 'Failed to save settings');
      }
    } catch (error) {
      console.error('Error saving store settings:', error);
      toast({
        title: "Error",
        description: `Failed to save store settings: ${error.message}`,
        variant: "destructive",
      });
    }
  };

  const handleSavePinSettings = async () => {
    if (pinSettings.newPin !== pinSettings.confirmPin) {
      toast({
        title: "PIN Mismatch",
        description: "New PIN and confirm PIN do not match.",
        variant: "destructive",
      });
      return;
    }

    if (pinSettings.newPin.length !== 4) {
      toast({
        title: "Invalid PIN",
        description: "PIN must be exactly 4 digits.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Get the first user (for demo purposes)
      const usersResponse = await fetch('/api/users');
      if (usersResponse.ok) {
        const usersData = await usersResponse.json();
        if (usersData.length > 0) {
          const userId = usersData[0].id;
          
          // Update the user's PIN
          const updateResponse = await fetch(`/api/users/${userId}`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ pin: pinSettings.newPin }),
          });

          if (updateResponse.ok) {
            setPinSettings({
              currentPin: pinSettings.newPin,
              newPin: "",
              confirmPin: "",
            });
            setIsPinDialogOpen(false);
            
            toast({
              title: "PIN Updated",
              description: "Your PIN has been updated successfully.",
            });
          } else {
            throw new Error('Failed to update PIN');
          }
        } else {
          throw new Error('No users found');
        }
      } else {
        throw new Error('Failed to fetch users');
      }
    } catch (error) {
      console.error('Error updating PIN:', error);
      toast({
        title: "Error",
        description: "Failed to update PIN",
        variant: "destructive",
      });
    }
  };

  const handleSaveLockSettings = async () => {
    try {
      const updatedUserSettings = {
        ...userSettings,
        lockTimeout: lockSettings.timeout,
        autoLock: lockSettings.autoLock,
      };

      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userSettings: updatedUserSettings,
        }),
      });

      if (response.ok) {
        // Reload settings to get the latest data
        await reloadSettings();
        toast({
          title: "Lock Settings Updated",
          description: "Screen lock settings have been saved.",
        });
      } else {
        throw new Error('Failed to save settings');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save lock settings",
        variant: "destructive",
      });
    }
  };

  const handleSaveGeneralSettings = async () => {
    try {
      const updatedUserSettings = {
        ...userSettings,
        theme: generalSettings.darkMode ? "dark" : "light",
        notifications: generalSettings.notifications,
        autoBackup: generalSettings.autoBackup,
        dateFormat: generalSettings.dateFormat,
      };

      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userSettings: updatedUserSettings,
        }),
      });

      if (response.ok) {
        // Reload settings to get the latest data
        await reloadSettings();
        toast({
          title: "General Settings Updated",
          description: "General settings have been saved successfully.",
        });
      } else {
        throw new Error('Failed to save settings');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save general settings",
        variant: "destructive",
      });
    }
  };

  const handleSaveBillFormat = async () => {
    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          billFormat: billFormat,
        }),
      });

      if (response.ok) {
        // Reload settings to get the latest data
        await reloadSettings();
        toast({
          title: "Bill Format Updated",
          description: "Bill format settings have been saved successfully.",
        });
      } else {
        throw new Error('Failed to save bill format');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save bill format settings",
        variant: "destructive",
      });
    }
  };

  const handleToggleTax = async (taxId: string, enabled: boolean) => {
    const updatedTaxes = taxes.map(tax => 
      tax.id === taxId ? { ...tax, enabled } : tax
    );
    setTaxes(updatedTaxes);

    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taxes: updatedTaxes,
        }),
      });

      if (response.ok) {
        // Reload settings to get the latest data
        await reloadSettings();
      } else {
        throw new Error('Failed to save tax settings');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update tax settings",
        variant: "destructive",
      });
    }
  };

  const handleAddTax = () => {
    setEditingTax(null);
    setNewTax({
      name: "",
      description: "",
      enabled: true,
      rates: [{ id: Date.now().toString(), name: "", rate: 0, type: "percentage" }]
    });
    setIsTaxDialogOpen(true);
  };

  const handleEditTax = (tax: Tax) => {
    setEditingTax(tax);
    setNewTax({
      name: tax.name,
      description: tax.description,
      enabled: tax.enabled,
      rates: tax.rates.map(rate => ({ ...rate }))
    });
    setIsTaxDialogOpen(true);
  };

  const handleSaveTax = async () => {
    if (!newTax.name.trim()) {
      toast({
        title: "Validation Error",
        description: "Tax name is required",
        variant: "destructive",
      });
      return;
    }

    // Validate all tax rates have names
    if (newTax.rates.length === 0 || newTax.rates.some(rate => !rate.name.trim())) {
      toast({
        title: "Validation Error",
        description: "All tax rates must have names",
        variant: "destructive",
      });
      return;
    }

    try {
      let updatedTaxes;
      if (editingTax) {
        // Update existing tax
        updatedTaxes = taxes.map(tax => 
          tax.id === editingTax.id 
            ? { ...newTax, id: editingTax.id }
            : tax
        );
      } else {
        // Add new tax with unique ID
        const newTaxWithId = {
          ...newTax,
          id: `tax_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        };
        updatedTaxes = [...taxes, newTaxWithId];
      }

      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taxes: updatedTaxes,
        }),
      });

      if (response.ok) {
        // Reload settings to get the latest data
        await reloadSettings();
        setIsTaxDialogOpen(false);
        // Reset form state
        setNewTax({
          name: "",
          description: "",
          enabled: true,
          rates: [{ id: Date.now().toString(), name: "", rate: 0, type: "percentage" }]
        });
        setEditingTax(null);
        toast({
          title: editingTax ? "Tax Updated" : "Tax Added",
          description: `Tax has been ${editingTax ? 'updated' : 'added'} successfully.`,
        });
      } else {
        throw new Error('Failed to save tax');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: `Failed to ${editingTax ? 'update' : 'add'} tax`,
        variant: "destructive",
      });
    }
  };

  const handleAddTaxRate = () => {
    setNewTax(prev => ({
      ...prev,
      rates: [
        ...prev.rates,
        { id: Date.now().toString(), name: "", rate: 0, type: "percentage" }
      ]
    }));
  };

  const handleRemoveTaxRate = (index: number) => {
    setNewTax(prev => ({
      ...prev,
      rates: prev.rates.filter((_, i) => i !== index)
    }));
  };

  const handleTaxRateChange = (index: number, field: string, value: any) => {
    setNewTax(prev => ({
      ...prev,
      rates: prev.rates.map((rate, i) => 
        i === index ? { ...rate, [field]: value } : rate
      )
    }));
  };

  const handleResetToDefaults = async () => {
    if (!confirm("Are you sure you want to reset all settings to defaults? This action cannot be undone.")) {
      return;
    }

    try {
      // Default settings
      const defaultStoreSettings = {
        storeName: "AtomMedz Pharmacy",
        address: "123 Medical Street, Healthcare City, Mumbai 400001",
        phone: "+91 22 1234 5678",
        email: "info@atommedz.com",
        currency: "INR",
      };

      const defaultTaxes: Tax[] = [
        {
          id: "1",
          name: "GST",
          description: "Goods and Services Tax",
          enabled: true,
          rates: [
            { id: "1", name: "CGST", rate: 9, type: "percentage" },
            { id: "2", name: "SGST", rate: 9, type: "percentage" },
          ],
        },
      ];

      const defaultGeneralSettings = {
        darkMode: false,
        notifications: true,
        autoBackup: true,
        dateFormat: "dd/mm/yyyy"
      };

      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          store: defaultStoreSettings,
          taxes: defaultTaxes,
        }),
      });

      if (response.ok) {
        setStoreSettings(defaultStoreSettings);
        setTaxes(defaultTaxes);
        setGeneralSettings(defaultGeneralSettings);
        toast({
          title: "Settings Reset",
          description: "All settings have been reset to defaults.",
        });
      } else {
        throw new Error('Failed to reset settings');
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reset settings",
        variant: "destructive",
      });
    }
  };

  const handleDeleteTax = async (taxId: string) => {
    // Show confirmation dialog
    if (!confirm("Are you sure you want to delete this tax? This action cannot be undone.")) {
      return;
    }

    const updatedTaxes = taxes.filter(tax => tax.id !== taxId);
    setTaxes(updatedTaxes);

    try {
      const response = await fetch('/api/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taxes: updatedTaxes,
        }),
      });

      if (response.ok) {
        // Reload settings to get the latest data
        await reloadSettings();
        toast({
          title: "Tax Deleted",
          description: "Tax has been removed successfully.",
        });
      } else {
        throw new Error('Failed to delete tax');
      }
    } catch (error) {
      // Revert the UI state if deletion failed
      await reloadSettings();
      toast({
        title: "Error",
        description: "Failed to delete tax",
        variant: "destructive",
      });
    }
  };

  const getTaxBadge = (enabled: boolean) => {
    return enabled ? (
      <Badge className="bg-green-100 text-green-800 border-green-200">Enabled</Badge>
    ) : (
      <Badge variant="secondary">Disabled</Badge>
    );
  };

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading settings...</p>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Settings</h1>
            <p className="text-muted-foreground">Configure your application settings</p>
          </div>
          <Button variant="outline" onClick={handleResetToDefaults}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Reset to Defaults
          </Button>
        </div>

        <Tabs defaultValue="store" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="store" className="flex items-center gap-2">
              <Store className="h-4 w-4" />
              Store
            </TabsTrigger>
            <TabsTrigger value="tax" className="flex items-center gap-2">
              <Percent className="h-4 w-4" />
              Tax
            </TabsTrigger>
            <TabsTrigger value="bill-format" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Bill Format
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2">
              <Lock className="h-4 w-4" />
              Security
            </TabsTrigger>
            <TabsTrigger value="general" className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              General
            </TabsTrigger>
          </TabsList>

          <TabsContent value="store" className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Store Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="storeName">Store Name</Label>
                    <Input
                      id="storeName"
                      value={storeSettings.storeName}
                      onChange={(e) => setStoreSettings({...storeSettings, storeName: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={storeSettings.phone}
                      onChange={(e) => setStoreSettings({...storeSettings, phone: e.target.value})}
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={storeSettings.email}
                    onChange={(e) => setStoreSettings({...storeSettings, email: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="address">Address</Label>
                  <Input
                    id="address"
                    value={storeSettings.address}
                    onChange={(e) => setStoreSettings({...storeSettings, address: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="currency">Currency</Label>
                  <Select value={storeSettings.currency} onValueChange={(value) => setStoreSettings({...storeSettings, currency: value})}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">Indian Rupee (₹)</SelectItem>
                      <SelectItem value="USD">US Dollar ($)</SelectItem>
                      <SelectItem value="EUR">Euro (€)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSaveStoreSettings} className="bg-primary hover:bg-primary/90">
                    <Save className="mr-2 h-4 w-4" />
                    Save Store Settings
                  </Button>
                  <Button onClick={reloadSettings} variant="outline">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="tax" className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Tax Configuration</CardTitle>
                  <Button onClick={handleAddTax} className="bg-primary hover:bg-primary/90">
                    <Plus className="mr-2 h-4 w-4" />
                    Add Tax
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {taxes.map((tax) => (
                    <div key={tax.id} className="border border-border rounded-none p-4">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-medium text-foreground">{tax.name}</h3>
                            {getTaxBadge(tax.enabled)}
                          </div>
                          <p className="text-sm text-muted-foreground">{tax.description}</p>
                          <div className="flex gap-2 mt-2">
                            {tax.rates && tax.rates.map((rate) => (
                              <Badge key={rate.id} variant="outline">
                                {rate.name}: {rate.rate}%{rate.type === "fixed" ? " fixed" : ""}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={tax.enabled}
                            onCheckedChange={(checked) => handleToggleTax(tax.id, checked)}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditTax(tax)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleDeleteTax(tax.id)}
                            className="text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="bill-format" className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>Bill Format Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Logo Upload Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label className="text-base font-medium">Store Logo</Label>
                    <Switch
                      checked={billFormat.showLogo}
                      onCheckedChange={(checked) => setBillFormat({...billFormat, showLogo: checked})}
                    />
                  </div>
                  
                  {billFormat.showLogo && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="w-20 h-20 border-2 border-dashed border-border rounded-lg flex items-center justify-center">
                          {billFormat.logo ? (
                            <img src={billFormat.logo} alt="Store Logo" className="w-full h-full object-cover rounded-lg" />
                          ) : (
                            <Upload className="h-8 w-8 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                          <Button 
                            variant="outline" 
                            onClick={() => {
                              // Create a file input element
                              const input = document.createElement('input');
                              input.type = 'file';
                              input.accept = 'image/*';
                              input.onchange = (e) => {
                                const file = (e.target as HTMLInputElement).files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = (e) => {
                                    const result = e.target?.result as string;
                                    setBillFormat({...billFormat, logo: result});
                                  };
                                  reader.readAsDataURL(file);
                                }
                              };
                              input.click();
                            }}
                          >
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Logo
                          </Button>
                          {billFormat.logo && (
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setBillFormat({...billFormat, logo: undefined})}
                            >
                              Remove Logo
                            </Button>
                          )}
                        </div>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Upload a logo for your bills. Recommended size: 200x200px. Supported formats: JPG, PNG.
                      </p>
                    </div>
                  )}
                </div>

                {/* Header and Footer Text */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="headerText">Header Text</Label>
                    <Input
                      id="headerText"
                      value={billFormat.headerText}
                      onChange={(e) => setBillFormat({...billFormat, headerText: e.target.value})}
                      placeholder="INVOICE"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="footerText">Footer Text</Label>
                    <Input
                      id="footerText"
                      value={billFormat.footerText}
                      onChange={(e) => setBillFormat({...billFormat, footerText: e.target.value})}
                      placeholder="Thank you for your business!"
                    />
                  </div>
                </div>

                {/* Display Options */}
                <div className="space-y-4">
                  <Label className="text-base font-medium">Display Options</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={billFormat.showStoreDetails}
                        onCheckedChange={(checked) => setBillFormat({...billFormat, showStoreDetails: checked})}
                      />
                      <Label htmlFor="showStoreDetails">Store Details</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={billFormat.showCustomerDetails}
                        onCheckedChange={(checked) => setBillFormat({...billFormat, showCustomerDetails: checked})}
                      />
                      <Label htmlFor="showCustomerDetails">Customer Details</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={billFormat.showTaxBreakdown}
                        onCheckedChange={(checked) => setBillFormat({...billFormat, showTaxBreakdown: checked})}
                      />
                      <Label htmlFor="showTaxBreakdown">Tax Breakdown</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={billFormat.showPaymentDetails}
                        onCheckedChange={(checked) => setBillFormat({...billFormat, showPaymentDetails: checked})}
                      />
                      <Label htmlFor="showPaymentDetails">Payment Details</Label>
                    </div>
                  </div>
                </div>

                {/* Page Settings */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="paperSize">Paper Size</Label>
                    <Select 
                      value={billFormat.paperSize} 
                      onValueChange={(value: "A4" | "A5" | "Letter") => setBillFormat({...billFormat, paperSize: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A4">A4</SelectItem>
                        <SelectItem value="A5">A5</SelectItem>
                        <SelectItem value="Letter">Letter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="orientation">Orientation</Label>
                    <Select 
                      value={billFormat.orientation} 
                      onValueChange={(value: "portrait" | "landscape") => setBillFormat({...billFormat, orientation: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="portrait">Portrait</SelectItem>
                        <SelectItem value="landscape">Landscape</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="fontSize">Font Size</Label>
                    <Select 
                      value={billFormat.fontSize} 
                      onValueChange={(value: "small" | "medium" | "large") => setBillFormat({...billFormat, fontSize: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="small">Small</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="large">Large</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Color Scheme */}
                <div className="space-y-2">
                  <Label htmlFor="colorScheme">Color Scheme</Label>
                  <Select 
                    value={billFormat.colorScheme} 
                    onValueChange={(value: "default" | "professional" | "modern") => setBillFormat({...billFormat, colorScheme: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="default">Default</SelectItem>
                      <SelectItem value="professional">Professional</SelectItem>
                      <SelectItem value="modern">Modern</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => setIsBillPreviewOpen(true)}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    Preview Bill
                  </Button>
                  <Button onClick={handleSaveBillFormat} className="bg-primary hover:bg-primary/90">
                    <Save className="mr-2 h-4 w-4" />
                    Save Bill Format
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="security" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card className="border-border">
                <CardHeader>
                  <CardTitle>PIN Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Current PIN</Label>
                    <div className="flex items-center gap-2">
                      <Input
                        type="text"
                        value={pinSettings.currentPin}
                        readOnly
                        className="flex-1"
                      />
                      <Badge variant="outline">4 digits</Badge>
                    </div>
                  </div>
                  <Button onClick={() => setIsPinDialogOpen(true)} className="w-full">
                    <Lock className="mr-2 h-4 w-4" />
                    Change PIN
                  </Button>
                </CardContent>
              </Card>

              <Card className="border-border">
                <CardHeader>
                  <CardTitle>Screen Lock</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Auto Lock</Label>
                      <p className="text-sm text-muted-foreground">
                        Automatically lock screen after inactivity
                      </p>
                    </div>
                    <Switch
                      checked={lockSettings.autoLock}
                      onCheckedChange={(checked) => setLockSettings({...lockSettings, autoLock: checked})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Lock Timeout</Label>
                    <Select 
                      value={lockSettings.timeout.toString()} 
                      onValueChange={(value) => setLockSettings({...lockSettings, timeout: parseInt(value)})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="60">1 minute</SelectItem>
                        <SelectItem value="300">5 minutes</SelectItem>
                        <SelectItem value="600">10 minutes</SelectItem>
                        <SelectItem value="1800">30 minutes</SelectItem>
                        <SelectItem value="3600">1 hour</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={handleSaveLockSettings} className="w-full">
                    <Save className="mr-2 h-4 w-4" />
                    Save Lock Settings
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="general" className="space-y-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle>General Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Dark Mode</Label>
                    <p className="text-sm text-muted-foreground">
                      Toggle between light and dark themes
                    </p>
                  </div>
                  <Switch
                    checked={generalSettings.darkMode}
                    onCheckedChange={(checked) => setGeneralSettings({...generalSettings, darkMode: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Enable desktop notifications
                    </p>
                  </div>
                  <Switch
                    checked={generalSettings.notifications}
                    onCheckedChange={(checked) => setGeneralSettings({...generalSettings, notifications: checked})}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Auto Backup</Label>
                    <p className="text-sm text-muted-foreground">
                      Automatically backup data daily
                    </p>
                  </div>
                  <Switch
                    checked={generalSettings.autoBackup}
                    onCheckedChange={(checked) => setGeneralSettings({...generalSettings, autoBackup: checked})}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Date Format</Label>
                  <Select 
                    value={generalSettings.dateFormat} 
                    onValueChange={(value) => setGeneralSettings({...generalSettings, dateFormat: value})}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dd/mm/yyyy">DD/MM/YYYY</SelectItem>
                      <SelectItem value="mm/dd/yyyy">MM/DD/YYYY</SelectItem>
                      <SelectItem value="yyyy-mm-dd">YYYY-MM-DD</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleSaveGeneralSettings} className="w-full">
                  <Save className="mr-2 h-4 w-4" />
                  Save General Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      {/* Tax Dialog */}
      <Dialog open={isTaxDialogOpen} onOpenChange={setIsTaxDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingTax ? "Edit Tax" : "Add New Tax"}</DialogTitle>
            <DialogDescription>
              Configure tax settings for your store.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="taxName">Tax Name</Label>
                <Input
                  id="taxName"
                  value={newTax.name}
                  onChange={(e) => setNewTax({...newTax, name: e.target.value})}
                  placeholder="e.g., GST, VAT"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxDescription">Description</Label>
                <Input
                  id="taxDescription"
                  value={newTax.description}
                  onChange={(e) => setNewTax({...newTax, description: e.target.value})}
                  placeholder="Tax description"
                />
              </div>
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch
                id="taxEnabled"
                checked={newTax.enabled}
                onCheckedChange={(checked) => setNewTax({...newTax, enabled: checked})}
              />
              <Label htmlFor="taxEnabled">Enable this tax</Label>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Tax Rates</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddTaxRate}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Rate
                </Button>
              </div>
              
              {newTax.rates.map((rate, index) => (
                <div key={rate.id} className="grid grid-cols-12 gap-2 items-end">
                  <div className="col-span-4 space-y-2">
                    <Label htmlFor={`rateName${index}`}>Rate Name</Label>
                    <Input
                      id={`rateName${index}`}
                      value={rate.name}
                      onChange={(e) => handleTaxRateChange(index, 'name', e.target.value)}
                      placeholder="e.g., CGST, SGST"
                    />
                  </div>
                  <div className="col-span-3 space-y-2">
                    <Label htmlFor={`rateValue${index}`}>Rate (%)</Label>
                    <Input
                      id={`rateValue${index}`}
                      type="number"
                      step="0.01"
                      value={rate.rate}
                      onChange={(e) => handleTaxRateChange(index, 'rate', parseFloat(e.target.value) || 0)}
                    />
                  </div>
                  <div className="col-span-3 space-y-2">
                    <Label htmlFor={`rateType${index}`}>Type</Label>
                    <Select 
                      value={rate.type} 
                      onValueChange={(value) => handleTaxRateChange(index, 'type', value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage</SelectItem>
                        <SelectItem value="fixed">Fixed Amount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="col-span-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => handleRemoveTaxRate(index)}
                      disabled={newTax.rates.length === 1}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => {
                setIsTaxDialogOpen(false);
                // Reset form state
                setNewTax({
                  name: "",
                  description: "",
                  enabled: true,
                  rates: [{ id: Date.now().toString(), name: "", rate: 0, type: "percentage" }]
                });
                setEditingTax(null);
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveTax}>
              {editingTax ? "Update Tax" : "Add Tax"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* PIN Change Dialog */}
      <Dialog open={isPinDialogOpen} onOpenChange={setIsPinDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change PIN</DialogTitle>
            <DialogDescription>
              Enter your new 4-digit PIN for screen lock.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="newPin">New PIN</Label>
              <Input
                id="newPin"
                type="password"
                maxLength={4}
                value={pinSettings.newPin}
                onChange={(e) => setPinSettings({...pinSettings, newPin: e.target.value})}
                placeholder="Enter 4-digit PIN"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirmPin">Confirm PIN</Label>
              <Input
                id="confirmPin"
                type="password"
                maxLength={4}
                value={pinSettings.confirmPin}
                onChange={(e) => setPinSettings({...pinSettings, confirmPin: e.target.value})}
                placeholder="Confirm 4-digit PIN"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPinDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSavePinSettings}>
              Update PIN
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bill Preview Dialog */}
      <Dialog open={isBillPreviewOpen} onOpenChange={setIsBillPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Bill Preview</DialogTitle>
            <DialogDescription>
              Preview of how your bill will look with the current format settings.
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Bill Preview Container */}
            <div className={`border rounded-lg p-6 bg-white ${
              billFormat.orientation === 'landscape' ? 'aspect-video' : 'aspect-[3/4]'
            } ${
              billFormat.colorScheme === 'professional' ? 'border-gray-300' :
              billFormat.colorScheme === 'modern' ? 'border-blue-300' :
              'border-gray-200'
            }`}>
              
              {/* Header Section */}
              <div className="border-b pb-4 mb-4">
                <div className="flex justify-between items-start">
                  <div>
                    {billFormat.showLogo && billFormat.logo && (
                      <div className="mb-2">
                        <img 
                          src={billFormat.logo} 
                          alt="Store Logo" 
                          className={`${
                            billFormat.fontSize === 'small' ? 'h-8 w-8' :
                            billFormat.fontSize === 'medium' ? 'h-12 w-12' :
                            'h-16 w-16'
                          } object-contain`}
                        />
                      </div>
                    )}
                    <h1 className={`font-bold ${
                      billFormat.fontSize === 'small' ? 'text-lg' :
                      billFormat.fontSize === 'medium' ? 'text-xl' :
                      'text-2xl'
                    } ${
                      billFormat.colorScheme === 'professional' ? 'text-gray-800' :
                      billFormat.colorScheme === 'modern' ? 'text-blue-800' :
                      'text-gray-900'
                    }`}>
                      {billFormat.headerText}
                    </h1>
                  </div>
                  <div className="text-right">
                    <div className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-600`}>
                      <div>Bill #: INV-001</div>
                      <div>Date: {new Date().toLocaleDateString()}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Store Details Section */}
              {billFormat.showStoreDetails && (
                <div className="mb-4">
                  <h2 className={`font-semibold mb-2 ${
                    billFormat.fontSize === 'small' ? 'text-sm' :
                    billFormat.fontSize === 'medium' ? 'text-base' :
                    'text-lg'
                  } ${
                      billFormat.colorScheme === 'professional' ? 'text-gray-700' :
                      billFormat.colorScheme === 'modern' ? 'text-blue-700' :
                      'text-gray-800'
                    }`}>
                    Store Information
                  </h2>
                  <div className={`${
                    billFormat.fontSize === 'small' ? 'text-xs' :
                    billFormat.fontSize === 'medium' ? 'text-sm' :
                    'text-base'
                  } text-gray-600`}>
                    <div>My Medical Store</div>
                    <div>123 Health Street, Medical City</div>
                    <div>Phone: +1 234 567 8900</div>
                    <div>Email: info@mymedical.com</div>
                  </div>
                </div>
              )}

              {/* Customer Details Section */}
              {billFormat.showCustomerDetails && (
                <div className="mb-4">
                  <h2 className={`font-semibold mb-2 ${
                    billFormat.fontSize === 'small' ? 'text-sm' :
                    billFormat.fontSize === 'medium' ? 'text-base' :
                    'text-lg'
                  } ${
                      billFormat.colorScheme === 'professional' ? 'text-gray-700' :
                      billFormat.colorScheme === 'modern' ? 'text-blue-700' :
                      'text-gray-800'
                    }`}>
                    Customer Information
                  </h2>
                  <div className={`${
                    billFormat.fontSize === 'small' ? 'text-xs' :
                    billFormat.fontSize === 'medium' ? 'text-sm' :
                    'text-base'
                  } text-gray-600`}>
                    <div>John Doe</div>
                    <div>john.doe@email.com</div>
                    <div>+1 234 567 8900</div>
                    <div>456 Customer Lane, City</div>
                  </div>
                </div>
              )}

              {/* Bill Items Table */}
              <div className="mb-4">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className={`border-b ${
                      billFormat.colorScheme === 'professional' ? 'bg-gray-50' :
                      billFormat.colorScheme === 'modern' ? 'bg-blue-50' :
                      'bg-gray-50'
                    }`}>
                      <th className={`text-left p-2 ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } ${
                        billFormat.colorScheme === 'professional' ? 'text-gray-700' :
                        billFormat.colorScheme === 'modern' ? 'text-blue-700' :
                        'text-gray-800'
                      }`}>Item</th>
                      <th className={`text-right p-2 ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } ${
                        billFormat.colorScheme === 'professional' ? 'text-gray-700' :
                        billFormat.colorScheme === 'modern' ? 'text-blue-700' :
                        'text-gray-800'
                      }`}>Qty</th>
                      <th className={`text-right p-2 ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } ${
                        billFormat.colorScheme === 'professional' ? 'text-gray-700' :
                        billFormat.colorScheme === 'modern' ? 'text-blue-700' :
                        'text-gray-800'
                      }`}>Price</th>
                      <th className={`text-right p-2 ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } ${
                        billFormat.colorScheme === 'professional' ? 'text-gray-700' :
                        billFormat.colorScheme === 'modern' ? 'text-blue-700' :
                        'text-gray-800'
                      }`}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className={`p-2 ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } text-gray-700`}>Paracetamol 500mg</td>
                      <td className={`p-2 text-right ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } text-gray-700`}>2</td>
                      <td className={`p-2 text-right ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } text-gray-700`}>15.50</td>
                      <td className={`p-2 text-right ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } text-gray-700`}>31.00</td>
                    </tr>
                    <tr className="border-b">
                      <td className={`p-2 ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } text-gray-700`}>Amoxicillin 250mg</td>
                      <td className={`p-2 text-right ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } text-gray-700`}>1</td>
                      <td className={`p-2 text-right ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } text-gray-700`}>85.00</td>
                      <td className={`p-2 text-right ${
                        billFormat.fontSize === 'small' ? 'text-xs' :
                        billFormat.fontSize === 'medium' ? 'text-sm' :
                        'text-base'
                      } text-gray-700`}>85.00</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Tax Breakdown */}
              {billFormat.showTaxBreakdown && (
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-600`}>Subtotal</span>
                    <span className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-700`}>116.00</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-600`}>CGST (9%)</span>
                    <span className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-700`}>10.44</span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-600`}>SGST (9%)</span>
                    <span className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-700`}>10.44</span>
                  </div>
                </div>
              )}

              {/* Payment Details */}
              {billFormat.showPaymentDetails && (
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-600`}>Discount</span>
                    <span className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-700`}>0.00</span>
                  </div>
                  <div className="flex justify-between items-center border-t pt-2">
                    <span className={`font-semibold ${
                      billFormat.fontSize === 'small' ? 'text-sm' :
                      billFormat.fontSize === 'medium' ? 'text-base' :
                      'text-lg'
                    } ${
                      billFormat.colorScheme === 'professional' ? 'text-gray-800' :
                      billFormat.colorScheme === 'modern' ? 'text-blue-800' :
                      'text-gray-900'
                    }`}>Total Amount</span>
                    <span className={`font-semibold ${
                      billFormat.fontSize === 'small' ? 'text-sm' :
                      billFormat.fontSize === 'medium' ? 'text-base' :
                      'text-lg'
                    } ${
                      billFormat.colorScheme === 'professional' ? 'text-gray-800' :
                      billFormat.colorScheme === 'modern' ? 'text-blue-800' :
                      'text-gray-900'
                    }`}>136.88</span>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <span className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-600`}>Payment Method</span>
                    <span className={`${
                      billFormat.fontSize === 'small' ? 'text-xs' :
                      billFormat.fontSize === 'medium' ? 'text-sm' :
                      'text-base'
                    } text-gray-700`}>Cash</span>
                  </div>
                </div>
              )}

              {/* Footer Section */}
              <div className="border-t pt-4 mt-4">
                <div className={`text-center ${
                  billFormat.fontSize === 'small' ? 'text-xs' :
                  billFormat.fontSize === 'medium' ? 'text-sm' :
                  'text-base'
                } ${
                  billFormat.colorScheme === 'professional' ? 'text-gray-600' :
                  billFormat.colorScheme === 'modern' ? 'text-blue-600' :
                  'text-gray-500'
                }`}>
                  {billFormat.footerText}
                </div>
              </div>
            </div>

            {/* Preview Info */}
            <div className="text-sm text-muted-foreground bg-muted p-3 rounded-lg">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs">
                <div><strong>Paper Size:</strong> {billFormat.paperSize}</div>
                <div><strong>Orientation:</strong> {billFormat.orientation}</div>
                <div><strong>Font Size:</strong> {billFormat.fontSize}</div>
                <div><strong>Color Scheme:</strong> {billFormat.colorScheme}</div>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsBillPreviewOpen(false)}>
              Close Preview
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
}