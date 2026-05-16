import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { items, supplierName, totalAmount } = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Restock cart is empty" }, { status: 400 });
    }

    // Use a transaction to ensure atomicity
    const purchase = await prisma.$transaction(async (tx: any) => {
      // 1. Create the Purchase record
      const newPurchase = await tx.purchase.create({
        data: {
          supplierName,
          totalAmount,
          items: {
            create: items.map((item: any) => ({
              productId: item.id,
              quantity: item.quantity,
              costAtPurchase: item.cost,
            })),
          },
        },
      });

      // 2. Increase stock for each product
      for (const item of items) {
        await tx.product.update({
          where: { id: item.id },
          data: {
            stockQuantity: {
              increment: item.quantity,
            },
          },
        });
      }

      return newPurchase;
    });

    return NextResponse.json(purchase);
  } catch (error) {
    console.error("Purchase Transaction Error:", error);
    return NextResponse.json({ error: "Transaction failed" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const purchases = await prisma.purchase.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(purchases);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch purchases" }, { status: 500 });
  }
}
