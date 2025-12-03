import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, description, sku, price, stock, category } = body;

    if (!name || !price || stock === undefined || stock === null) {
      return NextResponse.json(
        { error: "Name, price, and stock are required" },
        { status: 400 }
      );
    }

    // Check if SKU already exists for other items (if provided)
    if (sku) {
      const existingItem = await db.inventory.findFirst({
        where: { 
          sku,
          NOT: { id }
        }
      });

      if (existingItem) {
        return NextResponse.json(
          { error: "SKU already exists" },
          { status: 400 }
        );
      }
    }

    const inventoryItem = await db.inventory.update({
      where: { id },
      data: {
        name,
        description: description || null,
        sku: sku || null,
        price: parseFloat(price),
        stock: parseInt(stock),
        category: category || null
      }
    });

    return NextResponse.json({
      id: inventoryItem.id,
      name: inventoryItem.name,
      description: inventoryItem.description || "",
      sku: inventoryItem.sku || "",
      price: inventoryItem.price,
      stock: inventoryItem.stock,
      category: inventoryItem.category || "",
      createdAt: inventoryItem.createdAt.toISOString()
    });
  } catch (error) {
    console.error("Error updating inventory item:", error);
    return NextResponse.json(
      { error: "Failed to update inventory item" },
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

    // Check if the item is used in any bills
    const billItems = await db.billItem.findMany({
      where: { inventoryId: id }
    });

    if (billItems.length > 0) {
      return NextResponse.json(
        { error: "Cannot delete item: it is used in existing bills" },
        { status: 400 }
      );
    }

    await db.inventory.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting inventory item:", error);
    return NextResponse.json(
      { error: "Failed to delete inventory item" },
      { status: 500 }
    );
  }
}