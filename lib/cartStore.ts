import { create } from "zustand";
import { persist } from "zustand/middleware"; // saves the cart in localStorage

// one line in the cart
export type CartItem = {
  productId: string;
  name: string;
  price: number; // final price (discount already applied)
  image: string;
  size: string;
  qty: number;
};

type CartState = {
  items: CartItem[];
  addItem: (item: Omit<CartItem, "qty">) => void;
  removeItem: (productId: string, size: string) => void;
  updateQty: (productId: string, size: string, qty: number) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],

      // same product + same size = bump qty, otherwise add a new line
      addItem: (item) =>
        set((state) => {
          const existing = state.items.find(
            (i) => i.productId === item.productId && i.size === item.size
          );
          if (existing) {
            return {
              items: state.items.map((i) =>
                i === existing ? { ...i, qty: i.qty + 1 } : i
              ),
            };
          }
          return { items: [...state.items, { ...item, qty: 1 }] };
        }),

      removeItem: (productId, size) =>
        set((state) => ({
          items: state.items.filter(
            (i) => !(i.productId === productId && i.size === size)
          ),
        })),

      // qty below 1 removes the line
      updateQty: (productId, size, qty) =>
        set((state) => ({
          items: state.items
            .map((i) =>
              i.productId === productId && i.size === size ? { ...i, qty } : i
            )
            .filter((i) => i.qty > 0),
        })),

      clear: () => set({ items: [] }),
    }),
    { name: "auren-cart" } // localStorage key
  )
);