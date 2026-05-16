import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { items, paymentMethod, totalAmount } = await request.json();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // Use a transaction to ensure atomicity
    const sale = await prisma.$transaction(async (tx: any) => {
      // 1. Create the Sale record
      const newSale = await tx.sale.create({
        data: {
          totalAmount,
          paymentMethod,
          items: {
            create: items.map((item: any) => ({
              productId: item.id,
              quantity: item.quantity,
              priceAtSale: item.price,
            })),
          },
        },
      });

      // 2. Deduct stock for each product
      for (const item of items) {
        await tx.product.update({
          where: { id: item.id },
          data: {
            stockQuantity: {
              decrement: item.quantity,
            },
          },
        });
      }

      return newSale;
    });

    return NextResponse.json(sale);
  } catch (error) {
    console.error("Sale Transaction Error:", error);
    return NextResponse.json({ error: "Transaction failed" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const sales = await prisma.sale.findMany({
      include: { items: { include: { product: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json(sales);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch sales" }, { status: 500 });
  }
}
