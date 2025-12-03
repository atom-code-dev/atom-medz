"use client";

import { useState, useEffect, useRef } from "react";
import { MainLayout } from "@/components/main-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FuturisticDialog, FuturisticDialogContent, FuturisticDialogHeader, FuturisticDialogTitle, FuturisticDialogDescription, FuturisticDialogFooter, FuturisticDialogClose } from "@/components/ui/futuristic-dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Plus, 
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  FileText,
  IndianRupee,
  User,
  Calendar,
  Package,
  X,
  Eye,
  CheckCircle,
  Clock,
  XCircle,
  Phone,
  Download,
  Printer,
  Sparkles,
  Keyboard,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowDown,
  Plus as PlusIcon,
  Minus as MinusIcon
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";

interface BillItem {
  inventoryId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

interface Bill {
  id: string;
  billNumber: string;
  customerName: string;
  totalAmount: number;
  taxAmount: number;
  discount: number;
  finalAmount: number;
  status: "paid" | "pending" | "cancelled";
  createdAt: string;
  items: {
    name: string;
    quantity: number;
    price: number;
  }[];
}

interface Customer {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
}

interface InventoryItem {
  id: string;
  name: string;
  price: number;
  stock: number;
  sku?: string;
}

export default function BillsPage() {
  const [bills, setBills] = useState<Bill[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDetailsDialogOpen, setIsDetailsDialogOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [searchItem, setSearchItem] = useState("");
  const [billItems, setBillItems] = useState<BillItem[]>([]);
  const [discount, setDiscount] = useState(0);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [selectedBill, setSelectedBill] = useState<Bill | null>(null);
  const [phoneSearch, setPhoneSearch] = useState("");
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [selectedCustomerData, setSelectedCustomerData] = useState<Customer | null>(null);
  const [isNewCustomer, setIsNewCustomer] = useState(false);
  const [newCustomerData, setNewCustomerData] = useState({
    name: "",
    phone: "",
    email: "",
    address: ""
  });
  const [billStatus, setBillStatus] = useState<"paid" | "pending" | "cancelled">("paid");
  const [focusedSection, setFocusedSection] = useState<"customer" | "items" | "discount">("customer");
  const [focusedItemIndex, setFocusedItemIndex] = useState(0);
  const [showKeyboardHelp, setShowKeyboardHelp] = useState(false);
  const [taxSettings, setTaxSettings] = useState<any[]>([]);

  // Helper function to check if taxes are enabled and get tax label
  const getTaxInfo = () => {
    const enabledTaxes = taxSettings.filter(tax => tax.enabled);
    if (enabledTaxes.length === 0) {
      return { enabled: false, label: '', amount: 0 };
    }
    
    const taxNames = enabledTaxes.map(tax => tax.name).join(', ');
    const totalRate = enabledTaxes.reduce((sum, tax) => {
      if (tax.rates && tax.rates.length > 0) {
        return sum + tax.rates.reduce((rateSum: number, rate: any) => {
          return rateSum + (rate.type === 'percentage' ? rate.rate : 0);
        }, 0);
      }
      return sum;
    }, 0);
    
    return {
      enabled: true,
      label: totalRate > 0 ? `Tax (${totalRate}%):` : 'Tax:',
      amount: 0 // This will be calculated in calculateTotals
    };
  };

  // Fetch data from APIs
  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch bills
      const billsResponse = await fetch('/api/bills');
      if (billsResponse.ok) {
        const billsData = await billsResponse.json();
        setBills(billsData);
      } else {
        toast.error('Failed to fetch bills');
      }
      
      // Fetch customers
      const customersResponse = await fetch('/api/customers');
      if (customersResponse.ok) {
        const customersData = await customersResponse.json();
        setCustomers(customersData);
      } else {
        toast.error('Failed to fetch customers');
      }
      
      // Fetch inventory
      const inventoryResponse = await fetch('/api/inventory');
      if (inventoryResponse.ok) {
        const inventoryData = await inventoryResponse.json();
        setInventory(inventoryData);
      } else {
        toast.error('Failed to fetch inventory');
      }

      // Fetch tax settings
      const settingsResponse = await fetch('/api/settings');
      if (settingsResponse.ok) {
        const settingsData = await settingsResponse.json();
        setTaxSettings(settingsData.taxes || []);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Keyboard shortcuts and navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isDialogOpen) return;

      // Global shortcuts
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'k':
            e.preventDefault();
            setShowKeyboardHelp(!showKeyboardHelp);
            break;
          case 's':
            e.preventDefault();
            if (selectedCustomerData && billItems.length > 0) {
              handleSaveBill();
            }
            break;
          case 'Escape':
            e.preventDefault();
            setIsDialogOpen(false);
            break;
        }
        return;
      }

      // Tab navigation between sections
      if (e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault();
        if (focusedSection === 'customer') {
          setFocusedSection('items');
          setFocusedItemIndex(0);
        } else if (focusedSection === 'items') {
          setFocusedSection('discount');
        } else {
          setFocusedSection('customer');
        }
      } else if (e.key === 'Tab' && e.shiftKey) {
        e.preventDefault();
        if (focusedSection === 'customer') {
          setFocusedSection('discount');
        } else if (focusedSection === 'items') {
          setFocusedSection('customer');
        } else {
          setFocusedSection('items');
          setFocusedItemIndex(Math.max(0, billItems.length - 1));
        }
      }

      // Section-specific navigation
      switch (focusedSection) {
        case 'items':
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setFocusedItemIndex(prev => Math.min(billItems.length - 1, prev + 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setFocusedItemIndex(prev => Math.max(0, prev - 1));
          } else if (e.key === '+' || e.key === '=') {
            e.preventDefault();
            if (billItems[focusedItemIndex]) {
              handleQuantityChange(focusedItemIndex, billItems[focusedItemIndex].quantity + 1);
            }
          } else if (e.key === '-' || e.key === '_') {
            e.preventDefault();
            if (billItems[focusedItemIndex] && billItems[focusedItemIndex].quantity > 1) {
              handleQuantityChange(focusedItemIndex, billItems[focusedItemIndex].quantity - 1);
            }
          } else if (e.key === 'Delete' || e.key === 'Backspace') {
            e.preventDefault();
            if (billItems[focusedItemIndex]) {
              handleRemoveItem(focusedItemIndex);
              setFocusedItemIndex(prev => Math.max(0, Math.min(billItems.length - 2, prev)));
            }
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDialogOpen, focusedSection, focusedItemIndex, billItems, selectedCustomerData]);

  // Auto-focus phone input when dialog opens
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const itemSearchInputRef = useRef<HTMLInputElement>(null);
  const discountInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isDialogOpen) {
      setTimeout(() => {
        if (focusedSection === 'customer' && phoneInputRef.current) {
          phoneInputRef.current.focus();
        } else if (focusedSection === 'items' && itemSearchInputRef.current) {
          itemSearchInputRef.current.focus();
        } else if (focusedSection === 'discount' && discountInputRef.current) {
          discountInputRef.current.focus();
        }
      }, 100);
    }
  }, [isDialogOpen, focusedSection]);

  // Filter bills based on search query and status
  const filteredBills = bills.filter(bill => {
    const matchesSearch = bill.billNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         bill.customerName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "All" || bill.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return (
          <Badge className="bg-green-100 text-green-800 border-green-200 flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Paid
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200 flex items-center gap-1">
            <Clock className="w-3 h-3" />
            Pending
          </Badge>
        );
      case "cancelled":
        return (
          <Badge variant="destructive" className="flex items-center gap-1">
            <XCircle className="w-3 h-3" />
            Cancelled
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const handleAddBill = () => {
    setEditingBill(null);
    setSelectedCustomer("");
    setSearchItem("");
    setBillItems([]);
    setDiscount(0);
    setPhoneSearch("");
    setSearchResults([]);
    setSelectedCustomerData(null);
    setIsNewCustomer(false);
    setNewCustomerData({
      name: "",
      phone: "",
      email: "",
      address: ""
    });
    setBillStatus("paid");
    setFocusedSection("customer");
    setFocusedItemIndex(0);
    setShowKeyboardHelp(false);
    setIsDialogOpen(true);
  };

  const handleEditBill = (bill: Bill) => {
    setEditingBill(bill);
    const customer = customers.find(c => c.name === bill.customerName);
    setSelectedCustomer(customer?.id || "");
    setSelectedCustomerData(customer || null);
    setPhoneSearch(customer?.phone || "");
    setIsNewCustomer(false);
    
    // Convert bill items to BillItem format
    const convertedItems: BillItem[] = bill.items.map(item => ({
      inventoryId: inventory.find(inv => inv.name === item.name)?.id || "",
      name: item.name,
      quantity: item.quantity,
      unitPrice: item.price,
      totalPrice: item.quantity * item.price
    }));
    
    setBillItems(convertedItems);
    setDiscount(bill.discount);
    setBillStatus(bill.status);
    setIsDialogOpen(true);
  };

  const handleViewBill = (bill: Bill) => {
    setSelectedBill(bill);
    setIsDetailsDialogOpen(true);
  };

  const handleDeleteBill = async (billId: string) => {
    if (!confirm("Are you sure you want to delete this bill? This action cannot be undone.")) {
      return;
    }

    try {
      const response = await fetch(`/api/bills/${billId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchData(); // Refresh the list
        toast.success('Bill deleted successfully');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to delete bill');
      }
    } catch (error) {
      console.error('Error deleting bill:', error);
      toast.error('Failed to delete bill');
    }
  };

  const handleStatusChange = async (billId: string, newStatus: "paid" | "pending" | "cancelled") => {
    try {
      const response = await fetch(`/api/bills/${billId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        await fetchData(); // Refresh the list
        toast.success(`Bill status updated to ${newStatus}`);
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to update bill status');
      }
    } catch (error) {
      console.error('Error updating bill status:', error);
      toast.error('Failed to update bill status');
    }
  };

  const handleAddItem = (inventoryItem: any) => {
    const existingItem = billItems.find(item => item.inventoryId === inventoryItem.id);
    
    if (existingItem) {
      setBillItems(billItems.map(item => 
        item.inventoryId === inventoryItem.id 
          ? { ...item, quantity: item.quantity + 1, totalPrice: (item.quantity + 1) * item.unitPrice }
          : item
      ));
    } else {
      const newItem: BillItem = {
        inventoryId: inventoryItem.id,
        name: inventoryItem.name,
        quantity: 1,
        unitPrice: inventoryItem.price,
        totalPrice: inventoryItem.price
      };
      setBillItems([...billItems, newItem]);
    }
    
    setSearchItem("");
    setFocusedSection("items");
    setFocusedItemIndex(billItems.length);
  };

  const handleRemoveItem = (index: number) => {
    setBillItems(billItems.filter((_, i) => i !== index));
    if (focusedItemIndex >= billItems.length - 1) {
      setFocusedItemIndex(Math.max(0, billItems.length - 2));
    }
  };

  const handleQuantityChange = (index: number, quantity: number) => {
    if (quantity < 1) return;
    
    setBillItems(billItems.map((item, i) => 
      i === index 
        ? { ...item, quantity, totalPrice: quantity * item.unitPrice }
        : item
    ));
  };

  const calculateTotals = () => {
    const subtotal = billItems.reduce((sum, item) => sum + item.totalPrice, 0);
    
    // Calculate tax based on enabled tax settings
    let taxAmount = 0;
    const enabledTaxes = taxSettings.filter(tax => tax.enabled);
    
    if (enabledTaxes.length > 0) {
      enabledTaxes.forEach(tax => {
        if (tax.rates && tax.rates.length > 0) {
          tax.rates.forEach((rate: any) => {
            if (rate.type === 'percentage') {
              taxAmount += subtotal * (rate.rate / 100);
            } else {
              taxAmount += rate.rate;
            }
          });
        }
      });
    }
    
    const totalAmount = subtotal + taxAmount - discount;
    
    return { subtotal, taxAmount, totalAmount };
  };

  const handlePhoneSearch = async (phone: string) => {
    setPhoneSearch(phone);
    
    if (phone.length >= 3) {
      const results = customers.filter(customer => 
        customer.phone?.includes(phone)
      );
      setSearchResults(results);
      
      if (results.length === 0) {
        setIsNewCustomer(true);
        setNewCustomerData(prev => ({ ...prev, phone }));
      } else {
        setIsNewCustomer(false);
      }
    } else {
      setSearchResults([]);
      setIsNewCustomer(false);
    }
  };

  const handleCustomerSelect = (customer: Customer) => {
    setSelectedCustomerData(customer);
    setSelectedCustomer(customer.id);
    setPhoneSearch(customer.phone || "");
    setSearchResults([]);
    setIsNewCustomer(false);
  };

  const handleCreateCustomer = async () => {
    if (!newCustomerData.name.trim() || !newCustomerData.phone.trim()) {
      toast.error('Name and phone are required');
      return;
    }

    try {
      const response = await fetch('/api/customers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(newCustomerData),
      });

      if (response.ok) {
        const newCustomer = await response.json();
        setCustomers(prev => [...prev, newCustomer]);
        setSelectedCustomerData(newCustomer);
        setSelectedCustomer(newCustomer.id);
        setIsNewCustomer(false);
        setSearchResults([]);
        toast.success('Customer created successfully');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to create customer');
      }
    } catch (error) {
      console.error('Error creating customer:', error);
      toast.error('Failed to create customer');
    }
  };

  const handleSaveBill = async () => {
    if (!selectedCustomerData || billItems.length === 0) {
      toast.error('Customer and items are required');
      return;
    }

    setIsSubmitting(true);
    try {
      const { subtotal, taxAmount, totalAmount } = calculateTotals();
      
      const billData = {
        customerId: selectedCustomerData.id,
        status: billStatus,
        items: billItems.map(item => ({
          inventoryId: item.inventoryId,
          quantity: item.quantity,
          unitPrice: item.unitPrice
        })),
        discount
      };

      const response = await fetch('/api/bills', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(billData),
      });

      if (response.ok) {
        await fetchData(); // Refresh the list
        setIsDialogOpen(false);
        setEditingBill(null);
        toast.success('Bill created successfully');
      } else {
        const error = await response.json();
        toast.error(error.error || 'Failed to create bill');
      }
    } catch (error) {
      console.error('Error saving bill:', error);
      toast.error('Failed to save bill');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadPDF = (bill: Bill) => {
    // Generate PDF content (simplified version)
    const pdfContent = `
      BILL INVOICE
      =============
      
      Bill Number: ${bill.billNumber}
      Date: ${format(new Date(bill.createdAt), 'MMM dd, yyyy')}
      Customer: ${bill.customerName}
      Status: ${bill.status.toUpperCase()}
      
      ITEMS:
      ${bill.items.map(item => 
        `${item.name} x ${item.quantity} = ₹${(item.price * item.quantity).toFixed(2)}`
      ).join('\n')}
      
      SUBTOTAL: ₹${bill.totalAmount.toFixed(2)}
      ${bill.taxAmount > 0 ? `TAX: ₹${bill.taxAmount.toFixed(2)}` : ''}
      DISCOUNT: ₹${bill.discount.toFixed(2)}
      TOTAL: ₹${bill.finalAmount.toFixed(2)}
    `;
    
    // Create and download PDF
    const blob = new Blob([pdfContent], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bill-${bill.billNumber}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
    
    toast.success('Bill downloaded successfully');
  };

  const handlePrintBill = (bill: Bill) => {
    const printContent = `
      <html>
      <head>
        <title>Bill ${bill.billNumber}</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; }
          .header { text-align: center; margin-bottom: 20px; }
          .bill-info { margin-bottom: 20px; }
          .items { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          .items th, .items td { border: 1px solid #ddd; padding: 8px; text-align: left; }
          .total { text-align: right; font-weight: bold; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>BILL INVOICE</h1>
        </div>
        <div class="bill-info">
          <p><strong>Bill Number:</strong> ${bill.billNumber}</p>
          <p><strong>Date:</strong> ${format(new Date(bill.createdAt), 'MMM dd, yyyy')}</p>
          <p><strong>Customer:</strong> ${bill.customerName}</p>
          <p><strong>Status:</strong> ${bill.status.toUpperCase()}</p>
        </div>
        <table class="items">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${bill.items.map(item => `
              <tr>
                <td>${item.name}</td>
                <td>${item.quantity}</td>
                <td>₹${item.price.toFixed(2)}</td>
                <td>₹${(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="total">
          <p>Subtotal: ₹${bill.totalAmount.toFixed(2)}</p>
          ${bill.taxAmount > 0 ? `<p>Tax: ₹${bill.taxAmount.toFixed(2)}</p>` : ''}
          <p>Discount: ₹${bill.discount.toFixed(2)}</p>
          <p><strong>Total: ₹${bill.finalAmount.toFixed(2)}</strong></p>
        </div>
      </body>
      </html>
    `;
    
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.print();
      toast.success('Bill sent to printer');
    }
  };

  const filteredInventory = inventory.filter(item =>
    item.name.toLowerCase().includes(searchItem.toLowerCase()) ||
    item.sku?.toLowerCase().includes(searchItem.toLowerCase())
  );

  const { subtotal, taxAmount, totalAmount } = calculateTotals();

  return (
    <MainLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Bills</h1>
            <p className="text-muted-foreground">Manage your billing and invoices</p>
          </div>
          <Button className="bg-primary hover:bg-primary/90" onClick={handleAddBill}>
            <Plus className="mr-2 h-4 w-4" />
            New Bill
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Total Bills
              </CardTitle>
              <FileText className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{bills.length}</div>
              <p className="text-xs text-muted-foreground">
                +1 from yesterday
              </p>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Revenue
              </CardTitle>
              <IndianRupee className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                ₹{bills.filter(b => b.status === 'paid').reduce((sum, b) => sum + b.finalAmount, 0).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Paid bills only
              </p>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Pending
              </CardTitle>
              <Badge className="bg-yellow-100 text-yellow-800 border-yellow-200">
                Pending
              </Badge>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {bills.filter(b => b.status === 'pending').length}
              </div>
              <p className="text-xs text-muted-foreground">
                Awaiting payment
              </p>
            </CardContent>
          </Card>

          <Card className="border-border">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Average Bill
              </CardTitle>
              <IndianRupee className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                ₹{(bills.reduce((sum, b) => sum + b.finalAmount, 0) / bills.length).toFixed(2)}
              </div>
              <p className="text-xs text-muted-foreground">
                Per bill average
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Bills Table */}
        <Card className="border-border">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <CardTitle>Bill History</CardTitle>
              <div className="flex flex-col sm:flex-row gap-2">
                <div className="relative max-w-sm">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search bills..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-background border-border"
                  />
                </div>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 bg-background border border-border rounded-none text-sm"
                >
                  <option value="All">All Status</option>
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              {loading ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading bills...</p>
                  </div>
                </div>
              ) : filteredBills.length === 0 ? (
                <div className="flex items-center justify-center h-64">
                  <div className="text-center">
                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground mb-4">No bills found</p>
                    <Button onClick={handleAddBill}>
                      <Plus className="mr-2 h-4 w-4" />
                      Create Your First Bill
                    </Button>
                  </div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Bill #</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Items</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredBills.map((bill) => (
                      <TableRow key={bill.id} className="hover:bg-muted/50">
                        <TableCell>
                          <Badge variant="outline">{bill.billNumber}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{bill.customerName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center text-sm text-muted-foreground">
                            <Calendar className="mr-1 h-3 w-3" />
                            {format(new Date(bill.createdAt), 'MMM dd, yyyy')}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-1">
                            <Package className="h-3 w-3 text-muted-foreground" />
                            <span className="text-sm">{bill.items.length} items</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-medium text-foreground">₹{bill.finalAmount.toFixed(2)}</div>
                        </TableCell>
                        <TableCell>
                          {getStatusBadge(bill.status)}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleViewBill(bill)}>
                                <Eye className="mr-2 h-4 w-4" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => handleEditBill(bill)}>
                                <Edit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem 
                                onClick={() => handleDeleteBill(bill.id)}
                                className="text-destructive"
                              >
                                <Trash2 className="mr-2 h-4 w-4" />
                                Delete
                              </DropdownMenuItem>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <DropdownMenuItem className="w-full">
                                    Status
                                  </DropdownMenuItem>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem onClick={() => handleStatusChange(bill.id, "paid")}>
                                    <CheckCircle className="mr-2 h-4 w-4 text-green-600" />
                                    Mark as Paid
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusChange(bill.id, "pending")}>
                                    <Clock className="mr-2 h-4 w-4 text-yellow-600" />
                                    Mark as Pending
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleStatusChange(bill.id, "cancelled")}>
                                    <XCircle className="mr-2 h-4 w-4 text-red-600" />
                                    Cancel Bill
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          </CardContent>
        </Card>

        {/* New Bill Dialog */}
        <FuturisticDialog open={isDialogOpen} onOpenChange={setIsDialogOpen} className="max-w-[80vw]">
          <FuturisticDialogContent className="max-w-[80vw] max-h-[90vh]">
            <FuturisticDialogClose onClick={() => setIsDialogOpen(false)} />
            <FuturisticDialogHeader>
              <div className="flex items-center justify-between">
                <div>
                  <FuturisticDialogTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    {editingBill ? "Edit Bill" : "Create New Bill"}
                  </FuturisticDialogTitle>
                  <FuturisticDialogDescription>
                    {editingBill ? "Update bill information and items." : "Add items and create a new bill for your customer."}
                  </FuturisticDialogDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowKeyboardHelp(!showKeyboardHelp)}
                    className="flex items-center gap-1"
                  >
                    <Keyboard className="h-4 w-4" />
                    Help
                  </Button>
                </div>
              </div>
            </FuturisticDialogHeader>

            {/* Keyboard Help */}
            {showKeyboardHelp && (
              <div className="bg-muted/50 border border-border rounded-none p-4 mb-4">
                <h4 className="font-medium mb-2">Keyboard Shortcuts:</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div><kbd className="bg-background border px-1 rounded">Tab</kbd> Navigate sections</div>
                  <div><kbd className="bg-background border px-1 rounded">Shift+Tab</kbd> Navigate back</div>
                  <div><kbd className="bg-background border px-1 rounded">↑↓</kbd> Navigate items</div>
                  <div><kbd className="bg-background border px-1 rounded">+/-</kbd> Change quantity</div>
                  <div><kbd className="bg-background border px-1 rounded">Delete</kbd> Remove item</div>
                  <div><kbd className="bg-background border px-1 rounded">Ctrl+S</kbd> Save bill</div>
                  <div><kbd className="bg-background border px-1 rounded">Ctrl+K</kbd> Toggle help</div>
                  <div><kbd className="bg-background border px-1 rounded">Esc</kbd> Close dialog</div>
                </div>
              </div>
            )}

            {/* Two-column layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 py-4">
              {/* Left Column - Customer & Bill Info */}
              <div className="space-y-6">
                {/* Customer Section */}
                <div className={`space-y-3 p-4 border rounded-none transition-colors ${
                  focusedSection === 'customer' ? 'border-primary bg-primary/5' : 'border-border'
                }`}>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <h3 className="font-medium">Customer Information</h3>
                    {focusedSection === 'customer' && (
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Customer Phone *
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        ref={phoneInputRef}
                        placeholder="Enter customer phone number..."
                        value={phoneSearch}
                        onChange={(e) => handlePhoneSearch(e.target.value)}
                        onFocus={() => setFocusedSection('customer')}
                        className="pl-10 bg-background border-border"
                      />
                    </div>
                  </div>
                  
                  {/* Search Results */}
                  {searchResults.length > 0 && (
                    <div className="border border-border rounded-none max-h-32 overflow-y-auto">
                      {searchResults.map(customer => (
                        <div
                          key={customer.id}
                          className="p-2 hover:bg-muted cursor-pointer border-b border-border last:border-b-0"
                          onClick={() => handleCustomerSelect(customer)}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="font-medium">{customer.name}</div>
                              <div className="text-sm text-muted-foreground">{customer.phone}</div>
                              {customer.email && (
                                <div className="text-xs text-muted-foreground">{customer.email}</div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  {/* New Customer Form */}
                  {isNewCustomer && (
                    <div className="border border-border rounded-none p-3 space-y-3 bg-muted/20">
                      <div className="text-sm font-medium text-foreground">New Customer</div>
                      <div className="grid grid-cols-1 gap-2">
                        <Input
                          placeholder="Full Name *"
                          value={newCustomerData.name}
                          onChange={(e) => setNewCustomerData(prev => ({ ...prev, name: e.target.value }))}
                          className="bg-background border-border"
                        />
                        <Input
                          placeholder="Phone *"
                          value={newCustomerData.phone}
                          onChange={(e) => setNewCustomerData(prev => ({ ...prev, phone: e.target.value }))}
                          className="bg-background border-border"
                        />
                        <Input
                          placeholder="Email"
                          value={newCustomerData.email}
                          onChange={(e) => setNewCustomerData(prev => ({ ...prev, email: e.target.value }))}
                          className="bg-background border-border"
                        />
                        <Input
                          placeholder="Address"
                          value={newCustomerData.address}
                          onChange={(e) => setNewCustomerData(prev => ({ ...prev, address: e.target.value }))}
                          className="bg-background border-border"
                        />
                      </div>
                      <Button 
                        onClick={handleCreateCustomer}
                        className="w-full"
                        size="sm"
                      >
                        Create Customer
                      </Button>
                    </div>
                  )}
                  
                  {/* Selected Customer Display */}
                  {selectedCustomerData && !isNewCustomer && (
                    <div className="border border-border rounded-none p-3 bg-primary/5">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-primary" />
                        <div>
                          <div className="font-medium">{selectedCustomerData.name}</div>
                          {selectedCustomerData.phone && (
                            <div className="text-sm text-muted-foreground">{selectedCustomerData.phone}</div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Bill Status & Discount Section */}
                <div className={`space-y-3 p-4 border rounded-none transition-colors ${
                  focusedSection === 'discount' ? 'border-primary bg-primary/5' : 'border-border'
                }`}>
                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4" />
                    <h3 className="font-medium">Bill Settings</h3>
                    {focusedSection === 'discount' && (
                      <Badge variant="secondary" className="text-xs">Active</Badge>
                    )}
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Bill Status
                      </label>
                      <Select value={billStatus} onValueChange={(value: "paid" | "pending" | "cancelled") => setBillStatus(value)}>
                        <SelectTrigger className="bg-background border-border">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="paid">
                            <div className="flex items-center gap-2">
                              <CheckCircle className="h-4 w-4 text-green-600" />
                              Paid
                            </div>
                          </SelectItem>
                          <SelectItem value="pending">
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4 text-yellow-600" />
                              Pending
                            </div>
                          </SelectItem>
                          <SelectItem value="cancelled">
                            <div className="flex items-center gap-2">
                              <XCircle className="h-4 w-4 text-red-600" />
                              Cancelled
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <label className="text-sm font-medium text-foreground">
                        Discount (₹)
                      </label>
                      <Input
                        ref={discountInputRef}
                        type="number"
                        step="0.01"
                        value={discount}
                        onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                        onFocus={() => setFocusedSection('discount')}
                        className="bg-background border-border"
                        placeholder="0.00"
                      />
                    </div>
                  </div>
                </div>

                {/* Bill Summary */}
                {billItems.length > 0 && (
                  <div className="space-y-3 p-4 border border-border rounded-none">
                    <h3 className="font-medium">Bill Summary</h3>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Subtotal:</span>
                        <span>₹{subtotal.toFixed(2)}</span>
                      </div>
                      {getTaxInfo().enabled && (
                        <div className="flex justify-between text-sm">
                          <span>{getTaxInfo().label}</span>
                          <span>₹{taxAmount.toFixed(2)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm">
                        <span>Discount:</span>
                        <span>₹{discount.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg border-t border-border pt-2">
                        <span>Total:</span>
                        <span>₹{totalAmount.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Column - Items */}
              <div className={`space-y-3 p-4 border rounded-none transition-colors ${
                focusedSection === 'items' ? 'border-primary bg-primary/5' : 'border-border'
              }`}>
                <div className="flex items-center gap-2">
                  <Package className="h-4 w-4" />
                  <h3 className="font-medium">Bill Items</h3>
                  {focusedSection === 'items' && (
                    <Badge variant="secondary" className="text-xs">Active</Badge>
                  )}
                </div>

                {/* Item Search */}
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">
                    Add Items
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      ref={itemSearchInputRef}
                      placeholder="Search inventory items..."
                      value={searchItem}
                      onChange={(e) => setSearchItem(e.target.value)}
                      onFocus={() => setFocusedSection('items')}
                      className="pl-10 bg-background border-border"
                    />
                  </div>
                  
                  {searchItem && filteredInventory.length > 0 && (
                    <div className="border border-border rounded-none max-h-32 overflow-y-auto">
                      {filteredInventory.map(item => (
                        <div
                          key={item.id}
                          className="p-2 hover:bg-muted cursor-pointer border-b border-border last:border-b-0"
                          onClick={() => handleAddItem(item)}
                        >
                          <div className="flex justify-between items-center">
                            <div>
                              <div className="font-medium">{item.name}</div>
                              <div className="text-sm text-muted-foreground">Stock: {item.stock}</div>
                            </div>
                            <div className="text-right">
                              <div className="font-medium">₹{item.price.toFixed(2)}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Bill Items List */}
                {billItems.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-foreground">
                      Current Items
                    </label>
                    <div className="border border-border rounded-none max-h-64 overflow-y-auto">
                      {billItems.map((item, index) => (
                        <div 
                          key={index} 
                          className={`p-3 border-b border-border last:border-b-0 transition-colors ${
                            focusedSection === 'items' && index === focusedItemIndex 
                              ? 'bg-primary/10 border-primary' 
                              : 'hover:bg-muted'
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <div className="flex-1">
                              <div className="font-medium">{item.name}</div>
                              <div className="text-sm text-muted-foreground">₹{item.unitPrice.toFixed(2)} each</div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleQuantityChange(index, Math.max(1, item.quantity - 1))}
                                className="h-6 w-6"
                              >
                                <MinusIcon className="h-3 w-3" />
                              </Button>
                              <div className="w-12 text-center font-medium text-sm">
                                {item.quantity}
                              </div>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => handleQuantityChange(index, item.quantity + 1)}
                                className="h-6 w-6"
                              >
                                <PlusIcon className="h-3 w-3" />
                              </Button>
                              <div className="w-16 text-right font-medium text-sm">
                                ₹{item.totalPrice.toFixed(2)}
                              </div>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleRemoveItem(index)}
                                className="h-6 w-6 text-destructive hover:text-destructive"
                              >
                                <X className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          {focusedSection === 'items' && index === focusedItemIndex && (
                            <div className="mt-2 text-xs text-muted-foreground">
                              Use +/- keys or click buttons to change quantity • Delete to remove
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {billItems.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-2 opacity-50" />
                    <p>No items added yet</p>
                    <p className="text-sm">Search and add items above</p>
                  </div>
                )}
              </div>
            </div>
            
            <FuturisticDialogFooter>
              <div className="flex flex-col sm:flex-row gap-2 w-full">
                <div className="text-sm text-muted-foreground text-left">
                  {focusedSection === 'customer' && 'Customer section active'}
                  {focusedSection === 'items' && `Items section active (${billItems.length} items)`}
                  {focusedSection === 'discount' && 'Bill settings active'}
                </div>
                <div className="flex gap-2 sm:ml-auto">
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={handleSaveBill} 
                    disabled={!selectedCustomerData || billItems.length === 0 || isSubmitting}
                    className="min-w-32"
                  >
                    {isSubmitting ? 'Creating...' : (editingBill ? "Update Bill" : "Create Bill")}
                  </Button>
                </div>
              </div>
            </FuturisticDialogFooter>
          </FuturisticDialogContent>
        </FuturisticDialog>

        {/* Bill Details Dialog */}
        <Dialog open={isDetailsDialogOpen} onOpenChange={setIsDetailsDialogOpen}>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Bill Details
              </DialogTitle>
              <DialogDescription>
                View complete bill information and items.
              </DialogDescription>
            </DialogHeader>
            {selectedBill && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Bill Number</Label>
                    <p className="text-lg font-semibold">{selectedBill.billNumber}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Status</Label>
                    <div>{getStatusBadge(selectedBill.status)}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Customer</Label>
                    <p className="text-lg font-semibold">{selectedBill.customerName}</p>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Date</Label>
                    <p className="text-lg font-semibold">{format(new Date(selectedBill.createdAt), 'MMM dd, yyyy')}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium text-muted-foreground">Items</Label>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedBill.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center p-2 border rounded-none">
                        <div>
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-muted-foreground">₹{item.price.toFixed(2)} × {item.quantity}</p>
                        </div>
                        <p className="font-semibold">₹{(item.price * item.quantity).toFixed(2)}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span>₹{selectedBill.totalAmount.toFixed(2)}</span>
                  </div>
                  {selectedBill.taxAmount > 0 && (
                    <div className="flex justify-between">
                      <span>Tax:</span>
                      <span>₹{selectedBill.taxAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Discount:</span>
                    <span>₹{selectedBill.discount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between font-bold text-lg border-t pt-2">
                    <span>Total:</span>
                    <span>₹{selectedBill.finalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            )}
            <DialogFooter className="flex flex-col sm:flex-row gap-2">
              <div className="flex gap-2 sm:ml-auto">
                <Button 
                  variant="outline" 
                  onClick={() => selectedBill && handleDownloadPDF(selectedBill)}
                  className="flex items-center gap-2"
                >
                  <Download className="h-4 w-4" />
                  Download
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => selectedBill && handlePrintBill(selectedBill)}
                  className="flex items-center gap-2"
                >
                  <Printer className="h-4 w-4" />
                  Print
                </Button>
              </div>
              <Button variant="outline" onClick={() => setIsDetailsDialogOpen(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}