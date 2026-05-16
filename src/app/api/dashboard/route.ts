import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const totalSales = await prisma.sale.aggregate({
      _sum: { totalAmount: true },
    });

    const totalPurchases = await prisma.purchase.aggregate({
      _sum: { totalAmount: true },
    });

    const lowStockProducts = await prisma.product.findMany({
      where: {
        stockQuantity: {
          lt: 10, // Alert threshold
        },
      },
      orderBy: { stockQuantity: "asc" },
    });

    const totalProducts = await prisma.product.count();

    const recentSales = await prisma.sale.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      metrics: {
        salesValue: totalSales._sum.totalAmount || 0,
        purchaseValue: totalPurchases._sum.totalAmount || 0,
        productCount: totalProducts,
        lowStockCount: lowStockProducts.length,
      },
      lowStockProducts,
      recentSales,
    });
  } catch (error) {
    console.error("Dashboard API Error:", error);
    return NextResponse.json({ error: "Failed to load dashboard data" }, { status: 500 });
  }
}
