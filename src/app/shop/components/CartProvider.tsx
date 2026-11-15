
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type CartProduct = {
  _id: string;
  name: string;
  price: number;
  stock: number;
  image: string;
};

export type CartItem = CartProduct & {
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
addItem: (product: CartProduct, quantity?: number) => void;
  removeItem: (id: string) => void;
  changeQuantity: (id: string, quantity: number) => void;
  clearCart: () => void;
  count: number;
  total: number;
};

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("volleylive_shop_cart");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setItems(parsed);
      }
    } catch {
      localStorage.removeItem("volleylive_shop_cart");
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) {
      localStorage.setItem("volleylive_shop_cart", JSON.stringify(items));
    }
  }, [items, loaded]);


const addItem = (product: CartProduct, quantity = 1) => {
  if (product.stock <= 0 || quantity <= 0) return;

  setItems((current) => {
    const existing = current.find(
      (item) => item._id === product._id
    );

    if (existing) {
      return current.map((item) =>
        item._id === product._id
          ? {
              ...item,
              quantity: Math.min(
                item.quantity + quantity,
                product.stock
              ),
            }
          : item
      );
    }

    return [
      ...current,
      {
        ...product,
        quantity: Math.min(quantity, product.stock),
      },
    ];
  });
};


  const removeItem = (id: string) => {
    setItems((current) => current.filter((item) => item._id !== id));
  };

  const changeQuantity = (id: string, quantity: number) => {
    setItems((current) =>
      current.map((item) =>
        item._id === id
          ? {
              ...item,
              quantity: Math.max(1, Math.min(quantity, item.stock)),
            }
          : item
      )
    );
  };

  const clearCart = () => setItems([]);

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        changeQuantity,
        clearCart,
        count,
        total,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useShopCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useShopCart must be used inside CartProvider");
  }

  return context;
}
