"use client";

import { useEffect, useState } from "react";
import { usePurchaseStore } from "@/store/purchase-store";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Plus, Minus, Trash2, PackagePlus, Truck } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";


export default function PurchasingPage() {
  const [products, setProducts] = useState<any[]>([]);
  const purchaseCart = usePurchaseStore();

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data));
  }, []);

  const handleProcessPurchase = async () => {
    if (purchaseCart.items.length === 0) {
      toast.error("Restock list is empty");
      return;
    }
    if (!purchaseCart.supplierName) {
      toast.error("Please enter a supplier name");
      return;
    }

    try {
      const res = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: purchaseCart.items,
          supplierName: purchaseCart.supplierName,
          totalAmount: purchaseCart.total(),
        }),
      });

      if (res.ok) {
        toast.success("Inventory restocked successfully!");
        purchaseCart.clearCart();
        // Refresh product list
        fetch("/api/products").then(r => r.json()).then(d => setProducts(d));
      } else {
        toast.error("Restock failed");
      }
    } catch (err) {
      toast.error("An error occurred");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <Truck className="h-8 w-8 text-primary" /> Restock / Pembelian
        </h1>
        <p className="text-muted-foreground">Add stock to your inventory by recording purchases from suppliers.</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Product Selection */}
        <div className="lg:col-span-2 space-y-4">
           <Card>
             <CardHeader>
               <CardTitle>Pilih Produk</CardTitle>
             </CardHeader>
             <CardContent>
                <div className="max-h-[500px] overflow-y-auto rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead className="text-right">Price @</TableHead>
                        <TableHead></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {products.map(p => (
                        <TableRow key={p.id}>
                          <TableCell className="font-medium">{p.name}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{p.sku}</TableCell>
                          <TableCell className="text-right">Rp {p.purchasePrice.toLocaleString()}</TableCell>
                          <TableCell className="text-right">
                             <Button size="sm" variant="outline" onClick={() => purchaseCart.addItem(p)}>
                               <Plus className="h-4 w-4 mr-1" /> Tambah
                             </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
             </CardContent>
           </Card>
        </div>

        {/* Purchase Summary */}
        <div className="space-y-4">
          <Card className="sticky top-8">
            <CardHeader>
              <CardTitle>Restock Cart</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <Label>Supplier Name</Label>
                <Input
                  placeholder="e.g. PT Maju Jaya"
                  value={purchaseCart.supplierName}
                  onChange={(e) => purchaseCart.setSupplierName(e.target.value)}
                />
              </div>

              <Separator />

              <div className="space-y-4">
                {purchaseCart.items.map(item => (
                  <div key={item.id} className="flex flex-col gap-2 p-2 rounded bg-muted/30">
                    <div className="flex justify-between items-start">
                      <span className="text-sm font-medium">{item.name}</span>
                      <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => purchaseCart.removeItem(item.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                    <div className="flex justify-between items-center">
                       <div className="flex items-center gap-2">
                         <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => purchaseCart.updateQuantity(item.id, item.quantity - 1)}>
                           <Minus className="h-3 w-3" />
                         </Button>
                         <span className="text-xs">{item.quantity}</span>
                         <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => purchaseCart.updateQuantity(item.id, item.quantity + 1)}>
                           <Plus className="h-3 w-3" />
                         </Button>
                       </div>
                       <span className="text-xs font-bold font-mono">Rp {(item.cost * item.quantity).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
                {purchaseCart.items.length === 0 && (
                   <p className="text-center py-8 text-muted-foreground text-sm">No items added to restock list.</p>
                )}
              </div>

              <Separator />

              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total Biaya</span>
                <span className="text-primary">Rp {purchaseCart.total().toLocaleString()}</span>
              </div>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full gap-2"
                size="lg"
                disabled={purchaseCart.items.length === 0 || !purchaseCart.supplierName}
                onClick={handleProcessPurchase}
              >
                <PackagePlus className="h-5 w-5" /> PROSES PEMBELIAN
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}
