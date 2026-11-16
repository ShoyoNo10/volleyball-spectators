
// "use client";

// import {
//   createContext,
//   useContext,
//   useEffect,
//   useState,
//   type ReactNode,
// } from "react";

// export type CartProduct = {
//   _id: string;
//   name: string;
//   price: number;
//   stock: number;
//   image: string;
// };

// export type CartItem = CartProduct & {
//   quantity: number;
// };

// type CartContextType = {
//   items: CartItem[];
// addItem: (product: CartProduct, quantity?: number) => void;
//   removeItem: (id: string) => void;
//   changeQuantity: (id: string, quantity: number) => void;
//   clearCart: () => void;
//   count: number;
//   total: number;
// };

// const CartContext = createContext<CartContextType | null>(null);

// export function CartProvider({ children }: { children: ReactNode }) {
//   const [items, setItems] = useState<CartItem[]>([]);
//   const [loaded, setLoaded] = useState(false);

//   useEffect(() => {
//     try {
//       const saved = localStorage.getItem("volleylive_shop_cart");
//       if (saved) {
//         const parsed = JSON.parse(saved);
//         if (Array.isArray(parsed)) setItems(parsed);
//       }
//     } catch {
//       localStorage.removeItem("volleylive_shop_cart");
//     }
//     setLoaded(true);
//   }, []);

//   useEffect(() => {
//     if (loaded) {
//       localStorage.setItem("volleylive_shop_cart", JSON.stringify(items));
//     }
//   }, [items, loaded]);


// const addItem = (product: CartProduct, quantity = 1) => {
//   if (product.stock <= 0 || quantity <= 0) return;

//   setItems((current) => {
//     const existing = current.find(
//       (item) => item._id === product._id
//     );

//     if (existing) {
//       return current.map((item) =>
//         item._id === product._id
//           ? {
//               ...item,
//               quantity: Math.min(
//                 item.quantity + quantity,
//                 product.stock
//               ),
//             }
//           : item
//       );
//     }

//     return [
//       ...current,
//       {
//         ...product,
//         quantity: Math.min(quantity, product.stock),
//       },
//     ];
//   });
// };


//   const removeItem = (id: string) => {
//     setItems((current) => current.filter((item) => item._id !== id));
//   };

//   const changeQuantity = (id: string, quantity: number) => {
//     setItems((current) =>
//       current.map((item) =>
//         item._id === id
//           ? {
//               ...item,
//               quantity: Math.max(1, Math.min(quantity, item.stock)),
//             }
//           : item
//       )
//     );
//   };

//   const clearCart = () => setItems([]);

//   const count = items.reduce((sum, item) => sum + item.quantity, 0);
//   const total = items.reduce(
//     (sum, item) => sum + item.price * item.quantity,
//     0
//   );

//   return (
//     <CartContext.Provider
//       value={{
//         items,
//         addItem,
//         removeItem,
//         changeQuantity,
//         clearCart,
//         count,
//         total,
//       }}
//     >
//       {children}
//     </CartContext.Provider>
//   );
// }

// export function useShopCart() {
//   const context = useContext(CartContext);

//   if (!context) {
//     throw new Error("useShopCart must be used inside CartProvider");
//   }

//   return context;
// }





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

  // Шинэ сонголтууд
  variantId?: string;
  color?: string;
  size?: string;
};

export type CartItem = CartProduct & {
  quantity: number;

  // Сагсны мөр бүрийн давтагдашгүй ID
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
// CART KEY
// ========================================

function getCartKey(product: CartProduct) {
  if (product.variantId) {
    return `${product._id}:${product.variantId}`;
  }

  if (product.color || product.size) {
    return JSON.stringify([
      product._id,
      product.color || "",
      product.size || "",
    ]);
  }

  return product._id;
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
            if (!raw || typeof raw !== "object") continue;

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
            };

            const cartKey = getCartKey(product);

            const existing = restored.find(
              (entry) => entry.cartKey === cartKey
            );

            if (existing) {
              existing.quantity = Math.min(
                existing.quantity + item.quantity,
                product.stock
              );
            } else {
              restored.push({
                ...product,
                cartKey,
                quantity: Math.min(
                  item.quantity,
                  product.stock
                ),
              });
            }
          }

          setItems(restored);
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

    const cartKey = getCartKey(product);

    setItems((current) => {
      const existing = current.find(
        (item) => item.cartKey === cartKey
      );

      if (existing) {
        return current.map((item) =>
          item.cartKey === cartKey
            ? {
                ...item,
                ...product,
                cartKey,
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
          cartKey,
          quantity: Math.min(
            quantity,
            product.stock
          ),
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

    setItems((current) =>
      current.map((item) =>
        item.cartKey === id
          ? {
              ...item,
              quantity: Math.max(
                1,
                Math.min(quantity, item.stock)
              ),
            }
          : item
      )
    );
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
