import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const bills = await db.bill.findMany({
      include: {
        customer: true,
        staff: true,
        billItems: {
          include: {
            inventory: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    const formattedBills = bills.map(bill => ({
      id: bill.id,
      billNumber: bill.billNumber,
      customerName: bill.customer?.name || "Unknown",
      totalAmount: bill.totalAmount,
      taxAmount: bill.taxAmount,
      discount: bill.discount,
      finalAmount: bill.finalAmount,
      status: bill.status,
      createdAt: bill.createdAt.toISOString(),
      items: bill.billItems.map(item => ({
        name: item.inventory.name,
        quantity: item.quantity,
        price: item.unitPrice
      }))
    }));

    return NextResponse.json(formattedBills);
  } catch (error) {
    console.error("Error fetching bills:", error);
    return NextResponse.json(
      { error: "Failed to fetch bills" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { customerId, items, discount } = body;

    if (!customerId || !items || items.length === 0) {
      return NextResponse.json(
        { error: "Customer and items are required" },
        { status: 400 }
      );
    }

    // Get a valid staff user (use the first available staff or admin)
    const staffUser = await db.user.findFirst({
      where: {
        OR: [
          { role: 'staff' },
          { role: 'admin' }
        ]
      }
    });

    if (!staffUser) {
      return NextResponse.json(
        { error: "No staff user available" },
        { status: 500 }
      );
    }

    // Calculate totals
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.unitPrice * item.quantity), 0);
    const taxAmount = subtotal * 0.18; // 18% GST
    const finalAmount = subtotal + taxAmount - (discount || 0);

    // Generate bill number
    const lastBill = await db.bill.findFirst({
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    let billNumber;
    if (lastBill && lastBill.billNumber) {
      const lastNumber = parseInt(lastBill.billNumber.replace('BILL-', ''));
      billNumber = `BILL-${String(lastNumber + 1).padStart(3, '0')}`;
    } else {
      billNumber = 'BILL-001';
    }

    // Create bill with items in a transaction
    const result = await db.$transaction(async (prisma) => {
      // Create the bill
      const bill = await prisma.bill.create({
        data: {
          billNumber,
          customerId,
          totalAmount: subtotal,
          taxAmount,
          discount: discount || 0,
          finalAmount,
          status: 'pending',
          staffId: staffUser.id
        }
      });

      // Create bill items and update inventory
      for (const item of items) {
        // Check if inventory has sufficient stock
        const inventory = await prisma.inventory.findUnique({
          where: { id: item.inventoryId }
        });

        if (!inventory) {
          throw new Error(`Inventory item ${item.inventoryId} not found`);
        }

        if (inventory.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${inventory.name}. Available: ${inventory.stock}, Required: ${item.quantity}`);
        }

        // Create bill item
        await prisma.billItem.create({
          data: {
            billId: bill.id,
            inventoryId: item.inventoryId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.unitPrice * item.quantity
          }
        });

        // Update inventory stock
        await prisma.inventory.update({
          where: { id: item.inventoryId },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        });
      }

      return bill;
    });

    // Fetch the complete bill with relations
    const completeBill = await db.bill.findUnique({
      where: { id: result.id },
      include: {
        customer: true,
        staff: true,
        billItems: {
          include: {
            inventory: true
          }
        }
      }
    });

    const formattedBill = {
      id: completeBill!.id,
      billNumber: completeBill!.billNumber,
      customerName: completeBill!.customer?.name || "Unknown",
      totalAmount: completeBill!.totalAmount,
      taxAmount: completeBill!.taxAmount,
      discount: completeBill!.discount,
      finalAmount: completeBill!.finalAmount,
      status: completeBill!.status,
      createdAt: completeBill!.createdAt.toISOString(),
      items: completeBill!.billItems.map(item => ({
        name: item.inventory.name,
        quantity: item.quantity,
        price: item.unitPrice
      }))
    };

    return NextResponse.json(formattedBill);
  } catch (error) {
    console.error("Error creating bill:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to create bill";
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}