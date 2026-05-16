// eslint-disable-next-line @typescript-eslint/no-require-imports
const { PrismaClient } = require("../src/generated/prisma");

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.purchaseItem.deleteMany();
  await prisma.saleItem.deleteMany();
  await prisma.purchase.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.product.deleteMany();

  const products = [
    { name: "Kopi Arabika 250g", sku: "KPI-001", purchasePrice: 45000, sellingPrice: 75000, stockQuantity: 50 },
    { name: "Teh Hijau Premium 100g", sku: "TEA-001", purchasePrice: 20000, sellingPrice: 35000, stockQuantity: 80 },
    { name: "Gula Pasir 1kg", sku: "GLA-001", purchasePrice: 12000, sellingPrice: 18000, stockQuantity: 120 },
    { name: "Susu UHT 1L", sku: "MLK-001", purchasePrice: 15000, sellingPrice: 22000, stockQuantity: 60 },
    { name: "Roti Tawar", sku: "BRD-001", purchasePrice: 8000, sellingPrice: 14000, stockQuantity: 30 },
    { name: "Mie Instan (5pcs)", sku: "NDL-001", purchasePrice: 10000, sellingPrice: 15000, stockQuantity: 200 },
    { name: "Air Mineral 600ml", sku: "WTR-001", purchasePrice: 2000, sellingPrice: 4000, stockQuantity: 300 },
    { name: "Keju Slice 10pcs", sku: "CHS-001", purchasePrice: 25000, sellingPrice: 38000, stockQuantity: 5 },
    { name: "Mentega 200g", sku: "BTR-001", purchasePrice: 18000, sellingPrice: 28000, stockQuantity: 8 },
    { name: "Telur Ayam 1kg", sku: "EGG-001", purchasePrice: 22000, sellingPrice: 32000, stockQuantity: 45 },
    { name: "Minyak Goreng 1L", sku: "OIL-001", purchasePrice: 16000, sellingPrice: 24000, stockQuantity: 90 },
    { name: "Sabun Cuci Piring 500ml", sku: "SOP-001", purchasePrice: 8000, sellingPrice: 14000, stockQuantity: 3 },
  ];

  for (const product of products) {
    await prisma.product.create({ data: product });
  }

  console.log("✅ Seed data created: 12 products");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
