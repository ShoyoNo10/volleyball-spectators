"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

// ========================================
// TYPES
// ========================================

export type CartProduct = {
  _id: string;
  name: string;
  price: number;
  stock: number;
  image: string;

  variantId?: string;
  color?: string;
  size?: string;
  playerName?: string;
};

export type CartItem = CartProduct & {
  quantity: number;
  cartKey: string;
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

const STORAGE_KEY = "volleylive_shop_cart";

const CartContext = createContext<CartContextType | null>(null);

// ========================================
// CART KEYS
// ========================================

// Variant бүр өөрийн үлдэгдэлтэй. Хуучин ID-гүй мөрөнд нэрийг бас ялгана.
function getStockKey(product: CartProduct) {
  if (product.variantId) {
    return JSON.stringify([
      product._id,
      product.variantId,
    ]);
  }

  if (product.color || product.size) {
    return JSON.stringify([
      product._id,
      product.color || "",
      product.size || "",
      product.playerName?.trim() || "",
    ]);
  }

  return JSON.stringify([product._id, product.playerName?.trim() || ""]);
}

// Variant ID нь өнгө + размер + нэрийн хослолыг илэрхийлнэ.
function getCartKey(product: CartProduct) {
  const baseKey = product.variantId
    ? `${product._id}:${product.variantId}`
    : product.color || product.size
      ? JSON.stringify([
          product._id,
          product.color || "",
          product.size || "",
          product.playerName?.trim() || "",
        ])
      : JSON.stringify([product._id, product.playerName?.trim() || ""]);

  return baseKey;
}

// ========================================
// PER-VARIANT STOCK HELPERS
// ========================================

// Зөвхөн ижил variantId-тай мөрүүдийн тоог нэгтгэнэ.
function getUsedStock(
  items: CartItem[],
  product: CartProduct,
  excludeCartKey?: string
) {
  const stockKey = getStockKey(product);

  return items.reduce((sum, item) => {
    if (
      item.cartKey === excludeCartKey ||
      getStockKey(item) !== stockKey
    ) {
      return sum;
    }

    return sum + item.quantity;
  }, 0);
}

// LocalStorage-д хуучин/давхардсан өгөгдөл байсан ч
// нэг variant-ийн нийт тоо үлдэгдлээс хэтрэхгүй.
function normalizeCart(items: CartItem[]) {
  const normalized: CartItem[] = [];

  for (const item of items) {
    const existing = normalized.find(
      (entry) => entry.cartKey === item.cartKey
    );

    if (existing) {
      const usedByOthers = getUsedStock(
        normalized,
        item,
        item.cartKey
      );

      const available = Math.max(
        0,
        item.stock - usedByOthers
      );

      existing.quantity = Math.min(
        existing.quantity + item.quantity,
        available
      );

      continue;
    }

    const used = getUsedStock(normalized, item);
    const available = Math.max(0, item.stock - used);
    const quantity = Math.min(item.quantity, available);

    if (quantity > 0) {
      normalized.push({
        ...item,
        quantity,
      });
    }
  }

  return normalized;
}

// ========================================
// CART PROVIDER
// ========================================

export function CartProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  // ====================================
  // LOAD CART
  // ====================================

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (saved) {
        const parsed: unknown = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          const restored: CartItem[] = [];

          for (const raw of parsed) {
            if (!raw || typeof raw !== "object") {
              continue;
            }

            const item = raw as Partial<CartItem>;

            if (
              typeof item._id !== "string" ||
              typeof item.name !== "string" ||
              typeof item.price !== "number" ||
              !Number.isFinite(item.price) ||
              item.price < 0 ||
              typeof item.stock !== "number" ||
              !Number.isSafeInteger(item.stock) ||
              item.stock <= 0 ||
              typeof item.quantity !== "number" ||
              !Number.isSafeInteger(item.quantity) ||
              item.quantity <= 0
            ) {
              continue;
            }

            const product: CartProduct = {
              _id: item._id,
              name: item.name,
              price: item.price,
              stock: item.stock,

              image:
                typeof item.image === "string"
                  ? item.image
                  : "",

              variantId:
                typeof item.variantId === "string"
                  ? item.variantId
                  : undefined,

              color:
                typeof item.color === "string"
                  ? item.color
                  : undefined,

              size:
                typeof item.size === "string"
                  ? item.size
                  : undefined,

              playerName:
                typeof item.playerName === "string" &&
                item.playerName.trim()
                  ? item.playerName.trim()
                  : undefined,
            };

            restored.push({
              ...product,
              cartKey: getCartKey(product),
              quantity: item.quantity,
            });
          }

          setItems(normalizeCart(restored));
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }

    setLoaded(true);
  }, []);

  // ====================================
  // SAVE CART
  // ====================================

  useEffect(() => {
    if (!loaded) return;

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(items)
    );
  }, [items, loaded]);

  // ====================================
  // ADD ITEM
  // ====================================

  const addItem = (
    product: CartProduct,
    quantity = 1
  ) => {
    if (
      !Number.isSafeInteger(product.stock) ||
      product.stock <= 0 ||
      !Number.isSafeInteger(quantity) ||
      quantity <= 0
    ) {
      return;
    }

    const normalizedProduct: CartProduct = {
      ...product,
      playerName:
        product.playerName?.trim() || undefined,
    };

    const cartKey = getCartKey(normalizedProduct);

    setItems((current) => {
      const usedByOthers = getUsedStock(
        current,
        normalizedProduct,
        cartKey
      );

      const available = Math.max(
        0,
        normalizedProduct.stock - usedByOthers
      );

      const existing = current.find(
        (item) => item.cartKey === cartKey
      );

      if (existing) {
        const nextQuantity = Math.min(
          existing.quantity + quantity,
          available
        );

        if (nextQuantity === existing.quantity) {
          return current;
        }

        return current.map((item) =>
          item.cartKey === cartKey
            ? {
                ...item,
                ...normalizedProduct,
                cartKey,
                quantity: nextQuantity,
              }
            : item
        );
      }

      const addQuantity = Math.min(quantity, available);

      if (addQuantity <= 0) {
        return current;
      }

      return [
        ...current,
        {
          ...normalizedProduct,
          cartKey,
          quantity: addQuantity,
        },
      ];
    });
  };

  // ====================================
  // REMOVE ITEM
  // ====================================

  const removeItem = (id: string) => {
    setItems((current) =>
      current.filter(
        (item) => item.cartKey !== id
      )
    );
  };

  // ====================================
  // CHANGE QUANTITY
  // ====================================

  const changeQuantity = (
    id: string,
    quantity: number
  ) => {
    if (!Number.isSafeInteger(quantity)) return;

    setItems((current) => {
      const target = current.find(
        (item) => item.cartKey === id
      );

      if (!target) return current;

      const usedByOthers = getUsedStock(
        current,
        target,
        id
      );

      const available = Math.max(
        1,
        target.stock - usedByOthers
      );

      const nextQuantity = Math.max(
        1,
        Math.min(quantity, available)
      );

      if (nextQuantity === target.quantity) {
        return current;
      }

      return current.map((item) =>
        item.cartKey === id
          ? {
              ...item,
              quantity: nextQuantity,
            }
          : item
      );
    });
  };

  // ====================================
  // CLEAR CART
  // ====================================

  const clearCart = () => {
    setItems([]);
  };

  // ====================================
  // TOTALS
  // ====================================

  const count = items.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const total = items.reduce(
    (sum, item) =>
      sum + item.price * item.quantity,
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

// ========================================
// USE CART
// ========================================

export function useShopCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error(
      "useShopCart must be used inside CartProvider"
    );
  }

  return context;
}
