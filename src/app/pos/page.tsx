"use client";

import { useEffect, useState } from "react";
import { useCartStore } from "@/store/cart-store";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Plus, Minus, Trash2, Search, ShoppingCart, CreditCard, Banknote } from "lucide-react";
import { toast } from "sonner";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function POSPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");

  const cart = useCartStore();

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => setProducts(data));
  }, []);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const handleCheckout = async () => {
    if (cart.items.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.items,
          paymentMethod,
          totalAmount: cart.total(),
        }),
      });

      if (res.ok) {
        toast.success("Checkout successful!");
        cart.clearCart();
        // Refresh products to show updated stock
        const freshProducts = await fetch("/api/products").then((r) => r.json());
        setProducts(freshProducts);
      } else {
        toast.error("Checkout failed");
      }
    } catch (err) {
      toast.error("An error occurred");
    }
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] gap-6">
      {/* Left Pane - Product Catalog */}
      <div className="flex-1 flex flex-col gap-4 min-w-0">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search product..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto grid md:grid-cols-2 lg:grid-cols-3 gap-4 pb-4">
          {filteredProducts.map((p) => (
             <Card key={p.id} className="flex flex-col cursor-pointer hover:border-primary transition-colors" onClick={() => cart.addItem(p)}>
               <CardHeader className="p-4 flex-1">
                 <div className="space-y-1">
                   <CardTitle className="text-sm line-clamp-1">{p.name}</CardTitle>
                   <p className="text-xs text-muted-foreground">{p.sku}</p>
                 </div>
               </CardHeader>
               <CardContent className="p-4 pt-0">
                 <div className="flex justify-between items-end">
                    <span className="font-bold text-primary">Rp {p.sellingPrice.toLocaleString()}</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded ${p.stockQuantity < 10 ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}`}>
                      Stock: {p.stockQuantity}
                    </span>
                 </div>
               </CardContent>
             </Card>
          ))}
          {filteredProducts.length === 0 && (
             <div className="col-span-full text-center py-12 text-muted-foreground">
               No products found.
             </div>
          )}
        </div>
      </div>

      {/* Right Pane - Cart */}
      <Card className="w-[400px] flex flex-col h-full sticky top-0">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5" /> Active Cart
          </CardTitle>
          <Button variant="ghost" size="sm" onClick={cart.clearCart} className="text-xs text-muted-foreground">
            Clear
          </Button>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto px-0">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="w-[150px] text-xs">Item</TableHead>
                <TableHead className="text-center text-xs">Qty</TableHead>
                <TableHead className="text-right text-xs">Total</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {cart.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="text-xs font-medium">{item.name}</div>
                    <div className="text-[10px] text-muted-foreground">Rp {item.price.toLocaleString()}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-center gap-1">
                      <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => cart.updateQuantity(item.id, item.quantity - 1)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="text-xs w-4 text-center">{item.quantity}</span>
                      <Button variant="outline" size="icon" className="h-6 w-6" onClick={() => cart.updateQuantity(item.id, item.quantity + 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-xs">
                    Rp {(item.price * item.quantity).toLocaleString()}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive" onClick={() => cart.removeItem(item.id)}>
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {cart.items.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12 text-muted-foreground text-sm">
                    Cart is empty. Select products from the left.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
        <CardFooter className="flex-col gap-4 border-t p-6 pb-2">
          <div className="space-y-1.5 w-full">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span>Rp {cart.subtotal().toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax (10%)</span>
              <span>Rp {cart.tax().toLocaleString()}</span>
            </div>
            <Separator className="my-2" />
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span className="text-primary">Rp {cart.total().toLocaleString()}</span>
            </div>
          </div>

          <div className="space-y-3 w-full">
            <Label className="text-xs">Payment Method</Label>
            <Select value={paymentMethod} onValueChange={(val) => setPaymentMethod(val || "CASH")}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="CASH">
                  <div className="flex items-center gap-2">
                    <Banknote className="h-4 w-4" /> Cash
                  </div>
                </SelectItem>
                <SelectItem value="CARD">
                  <div className="flex items-center gap-2">
                    <CreditCard className="h-4 w-4" /> Credit/Debit Card
                  </div>
                </SelectItem>
                <SelectItem value="E_WALLET">
                   <div className="flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4" /> E-Wallet (QRIS)
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button className="w-full h-12 text-lg font-bold" disabled={cart.items.length === 0} onClick={handleCheckout}>
            PROSES PEMBAYARAN
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
