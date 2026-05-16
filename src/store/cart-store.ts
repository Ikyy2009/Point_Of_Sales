import { create } from "zustand";

export interface CartItem {
  id: number;
  name: string;
  sku: string;
  price: number;
  quantity: number;
}

interface CartStore {
  items: CartItem[];
  addItem: (product: { id: number; name: string; sku: string; sellingPrice: number }) => void;
  removeItem: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  subtotal: () => number;
  tax: () => number;
  total: () => number;
}

export const useCartStore = create<CartStore>((set, get) => ({
  items: [],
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
            price: product.sellingPrice,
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
  clearCart: () => set({ items: [] }),
  subtotal: () => get().items.reduce((acc, item) => acc + item.price * item.quantity, 0),
  tax: () => get().subtotal() * 0.1, // 10% Tax
  total: () => get().subtotal() + get().tax(),
}));
