import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const inventory = await db.inventory.findMany({
      orderBy: {
        createdAt: 'desc'
      }
    });

    const formattedInventory = inventory.map(item => ({
      id: item.id,
      name: item.name,
      description: item.description || "",
      sku: item.sku || "",
      price: item.price,
      stock: item.stock,
      category: item.category || "",
      createdAt: item.createdAt.toISOString()
    }));

    return NextResponse.json(formattedInventory);
  } catch (error) {
    console.error("Error fetching inventory:", error);
    return NextResponse.json(
      { error: "Failed to fetch inventory" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, sku, price, stock, category } = body;

    if (!name || !price || stock === undefined || stock === null) {
      return NextResponse.json(
        { error: "Name, price, and stock are required" },
        { status: 400 }
      );
    }

    // Check if SKU already exists (if provided)
    if (sku) {
      const existingItem = await db.inventory.findFirst({
        where: { sku }
      });

      if (existingItem) {
        return NextResponse.json(
          { error: "SKU already exists" },
          { status: 400 }
        );
      }
    }

    const inventoryItem = await db.inventory.create({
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
    console.error("Error creating inventory item:", error);
    return NextResponse.json(
      { error: "Failed to create inventory item" },
      { status: 500 }
    );
  }
}