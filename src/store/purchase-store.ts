import { create } from "zustand";

export interface PurchaseCartItem {
  id: number;
  name: string;
  sku: string;
  cost: number;
  quantity: number;
}

interface PurchaseStore {
  items: PurchaseCartItem[];
  supplierName: string;
  setSupplierName: (name: string) => void;
  addItem: (product: { id: number; name: string; sku: string; purchasePrice: number }) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  updateCost: (productId: number, cost: number) => void;
  clearCart: () => void;
  total: () => number;
}

export const usePurchaseStore = create<PurchaseStore>((set, get) => ({
  items: [],
  supplierName: "",
  setSupplierName: (name) => set({ supplierName: name }),
  addItem: (product) => {
    const items = get().items;
    const existingItem = items.find((item) => item.id === product.id);

    if (existingItem) {
      set({
        items: items.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        ),
      });
    } else {
      set({
        items: [
          ...items,
          {
            id: product.id,
            name: product.name,
            sku: product.sku,
            cost: product.purchasePrice,
            quantity: 1,
          },
        ],
      });
    }
  },
  removeItem: (productId) => {
    set({ items: get().items.filter((item) => item.id !== productId) });
  },
  updateQuantity: (productId, quantity) => {
    if (quantity <= 0) {
      get().removeItem(productId);
      return;
    }
    set({
      items: get().items.map((item) =>
        item.id === productId ? { ...item, quantity } : item
      ),
    });
  },
  updateCost: (productId, cost) => {
    set({
      items: get().items.map((item) =>
        item.id === productId ? { ...item, cost } : item
      ),
    });
  },
  clearCart: () => set({ items: [], supplierName: "" }),
  total: () => get().items.reduce((acc, item) => acc + item.cost * item.quantity, 0),
}));
