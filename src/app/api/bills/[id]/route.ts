import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { status } = body;

    if (!status || !['paid', 'pending', 'cancelled'].includes(status)) {
      return NextResponse.json(
        { error: "Valid status is required (paid, pending, cancelled)" },
        { status: 400 }
      );
    }

    const bill = await db.bill.update({
      where: { id },
      data: { status }
    });

    return NextResponse.json({ success: true, status: bill.status });
  } catch (error) {
    console.error("Error updating bill:", error);
    return NextResponse.json(
      { error: "Failed to update bill" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    // Get the bill with its items
    const bill = await db.bill.findUnique({
      where: { id },
      include: {
        billItems: {
          include: {
            inventory: true
          }
        }
      }
    });

    if (!bill) {
      return NextResponse.json(
        { error: "Bill not found" },
        { status: 404 }
      );
    }

    // Don't allow deletion of paid bills
    if (bill.status === 'paid') {
      return NextResponse.json(
        { error: "Cannot delete paid bills" },
        { status: 400 }
      );
    }

    // Use transaction to restore inventory and delete bill
    await db.$transaction(async (prisma) => {
      // Restore inventory stock
      for (const item of bill.billItems) {
        await prisma.inventory.update({
          where: { id: item.inventoryId },
          data: {
            stock: {
              increment: item.quantity
            }
          }
        });
      }

      // Delete bill items first (due to foreign key constraint)
      await prisma.billItem.deleteMany({
        where: { billId: id }
      });

      // Delete the bill
      await prisma.bill.delete({
        where: { id }
      });
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting bill:", error);
    return NextResponse.json(
      { error: "Failed to delete bill" },
      { status: 500 }
    );
  }
}