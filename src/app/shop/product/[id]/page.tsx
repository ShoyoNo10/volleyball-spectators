


// "use client";

// import { use, useEffect, useState } from "react";
// import Link from "next/link";
// import {
//   ArrowLeft,
//   ShoppingCart,
//   Star,
//   Package,
//   Minus,
//   Plus,
//   CheckCircle2,
// } from "lucide-react";

// import ProductGallery from "../../components/ProductGallery";
// import { ShopProduct, money } from "../../components/ProductCard";
// import { useShopCart } from "../../components/CartProvider";

// type ProductVariant = {
//   _id?: string;
//   color: string;
//   size: string;
//   stock: number;
//   price: number | null;
// };

// type VariantProduct = ShopProduct & {
//   hasColors?: boolean;
//   hasSizes?: boolean;
//   colors?: string[];
//   sizes?: string[];
//   variants?: ProductVariant[];
// };

// export default function ProductDetailPage({
//   params,
// }: {
//   params: Promise<{ id: string }>;
// }) {
//   const { id } = use(params);
//   const { addItem } = useShopCart();

//   const [product, setProduct] = useState<VariantProduct | null>(null);
//   const [loading, setLoading] = useState(true);

//   const [selectedColor, setSelectedColor] = useState("");
//   const [selectedSize, setSelectedSize] = useState("");

//   const [quantity, setQuantity] = useState(1);
//   const [added, setAdded] = useState(false);
//   const [cartError, setCartError] = useState("");

//   // ========================================
//   // LOAD PRODUCT
//   // ========================================

//   useEffect(() => {
//     let cancelled = false;

//     setLoading(true);

//     fetch(`/api/shop/products/${id}`, {
//       cache: "no-store",
//     })
//       .then((r) => {
//         if (!r.ok) {
//           throw new Error("Not found");
//         }

//         return r.json();
//       })
//       .then((data: VariantProduct) => {
//         if (cancelled) return;

//         setProduct(data);
//         setSelectedColor("");
//         setSelectedSize("");
//         setQuantity(1);
//         setAdded(false);
//         setCartError("");
//       })
//       .catch(() => {
//         if (!cancelled) {
//           setProduct(null);
//         }
//       })
//       .finally(() => {
//         if (!cancelled) {
//           setLoading(false);
//         }
//       });

//     return () => {
//       cancelled = true;
//     };
//   }, [id]);

//   // ========================================
//   // LOADING
//   // ========================================

//   if (loading) {
//     return (
//       <div className="mx-auto max-w-5xl p-5">
//         <div className="aspect-square max-w-lg animate-pulse rounded-3xl bg-white/5" />
//       </div>
//     );
//   }

//   // ========================================
//   // NOT FOUND
//   // ========================================

//   if (!product) {
//     return (
//       <div className="mx-auto max-w-md px-5 py-24 text-center">
//         <Package
//           size={48}
//           className="mx-auto mb-4 text-white/30"
//         />

//         <h1 className="text-xl font-black">
//           Бараа олдсонгүй
//         </h1>

//         <Link
//           href="/shop"
//           className="mt-5 inline-block text-violet-300"
//         >
//           Дэлгүүр рүү буцах
//         </Link>
//       </div>
//     );
//   }

//   // ========================================
//   // PRODUCT OPTIONS
//   // ========================================

//   const hasColors = product.hasColors === true;
//   const hasSizes = product.hasSizes === true;
//   const hasVariants = hasColors || hasSizes;

//   const colors = hasColors ? product.colors || [] : [];
//   const sizes = hasSizes ? product.sizes || [] : [];

//   const variants = product.variants || [];

//   const selectedVariant = hasVariants
//     ? variants.find(
//         (variant) =>
//           variant.color ===
//             (hasColors ? selectedColor : "") &&
//           variant.size ===
//             (hasSizes ? selectedSize : "")
//       )
//     : null;

//   const selectionComplete =
//     (!hasColors || Boolean(selectedColor)) &&
//     (!hasSizes || Boolean(selectedSize));

//   const currentStock = hasVariants
//     ? selectionComplete
//       ? selectedVariant?.stock ?? 0
//       : 0
//     : product.stock;

// const basePrice =
//   hasVariants && selectedVariant?.price != null
//     ? selectedVariant.price
//     : product.price;

// const hasDiscount =
//   typeof product.salePrice === "number" &&
//   product.salePrice >= 0 &&
//   product.salePrice < product.price &&
//   (!hasVariants || selectedVariant?.price == null);

// const currentPrice = hasDiscount
//   ? product.salePrice!
//   : basePrice;

// const discountPercent = hasDiscount
//   ? Math.round(
//       ((basePrice - currentPrice) / basePrice) * 100
//     )
//   : 0;

//   const rating = product.ratingCount
//     ? product.ratingSum / product.ratingCount
//     : 0;

//   // ========================================
//   // SELECT COLOR
//   // ========================================

//   function selectColor(color: string) {
//     setSelectedColor(color);
//     setQuantity(1);
//     setAdded(false);
//     setCartError("");
//   }

//   // ========================================
//   // SELECT SIZE
//   // ========================================

//   function selectSize(size: string) {
//     setSelectedSize(size);
//     setQuantity(1);
//     setAdded(false);
//     setCartError("");
//   }

//   // ========================================
//   // ADD TO CART
//   // ========================================


// function addToCart() {
//   if (!product) return;

//   if (!selectionComplete) {
//     setCartError("Өнгө, размераа бүрэн сонгоно уу");
//     return;
//   }

//   if (currentStock <= 0) {
//     setCartError("Сонгосон бараа дууссан байна");
//     return;
//   }

//   if (hasVariants && !selectedVariant?._id) {
//     setCartError("Барааны хувилбар олдсонгүй");
//     return;
//   }

//   addItem(
//     {
//       _id: product._id,
//       name: product.name,
//       price: currentPrice,
//       stock: currentStock,
//       image: product.images?.[0] || "",

//       variantId: selectedVariant?._id,
//       color: hasColors ? selectedColor : undefined,
//       size: hasSizes ? selectedSize : undefined,
//     },
//     Math.min(quantity, currentStock)
//   );

//   setCartError("");
//   setAdded(true);

//   setTimeout(() => {
//     setAdded(false);
//   }, 2000);
// }


//   // ========================================
//   // UI
//   // ========================================

//   return (
//     <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-6">
//       {/* BACK */}
//       <Link
//         href="/shop"
//         className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-white/50"
//       >
//         <ArrowLeft size={17} />
//         Бараанууд
//       </Link>

//       <div className="grid gap-7 md:grid-cols-2">
//         {/* PRODUCT IMAGES */}
//         <ProductGallery
//           images={product.images || []}
//           realImages={product.realImages || []}
//           name={product.name}
//         />

//         <div>
//           {/* CATEGORY */}
//           <p className="mb-3 text-xs font-bold text-violet-300">
//             {typeof product.categoryId === "object"
//               ? product.categoryId?.name || "Бүтээгдэхүүн"
//               : "Бүтээгдэхүүн"}
//           </p>

//           {/* NAME */}
//           <h1 className="text-2xl font-black leading-tight sm:text-3xl">
//             {product.name}
//           </h1>

//           {/* QUALITY & RATING */}
//           <div className="mt-4 flex flex-wrap items-center gap-3">
//             <span className="rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-black text-violet-200">
//               {product.quality === "original"
//                 ? "100% ORIGINAL"
//                 : product.quality === "master_copy"
//                   ? "MASTER COPY"
//                   : "БУСАД"}
//             </span>

//             <span className="flex items-center gap-1 text-xs">
//               <Star
//                 size={15}
//                 className="fill-amber-400 text-amber-400"
//               />

//               {rating
//                 ? rating.toFixed(1)
//                 : "Үнэлгээгүй"}

//               <span className="text-white/35">
//                 ({product.ratingCount || 0})
//               </span>
//             </span>
//           </div>

//           {/* PRICE & STOCK */}
//           <div className="mt-7 border-y border-white/10 py-6">
//    <div className="flex flex-wrap items-center gap-3">
//   <p
//     className={`text-3xl font-black ${
//       hasDiscount ? "text-red-400" : "text-white"
//     }`}
//   >
//     {money(currentPrice)}
//   </p>

//   {hasDiscount && (
//     <>
//       <span className="text-sm text-white/40 line-through">
//         {money(basePrice)}
//       </span>

//       <span className="rounded-lg bg-red-500/15 px-2.5 py-1 text-xs font-black text-red-400">
//         -{discountPercent}%
//       </span>
//     </>
//   )}
// </div>

//             <p
//               className={`mt-2 text-xs font-semibold ${
//                 !selectionComplete
//                   ? "text-white/40"
//                   : currentStock > 0
//                     ? "text-emerald-400"
//                     : "text-red-400"
//               }`}
//             >
//               {!selectionComplete
//                 ? "Өнгө, размераа сонгоно уу"
//                 : currentStock > 0
//                   ? `Бэлэн байгаа: ${currentStock} ширхэг`
//                   : "Бараа дууссан"}
//             </p>
//           </div>

//           {/* COLOR SELECTION */}
//           {hasColors && (
//             <div className="mt-6">
//               <div className="mb-3 flex items-center justify-between">
//                 <h3 className="text-sm font-black">
//                   Өнгө сонгох
//                 </h3>

//                 <span className="text-xs text-violet-300">
//                   {selectedColor || "Сонгоогүй"}
//                 </span>
//               </div>

//               <div className="flex flex-wrap gap-2">
//                 {colors.map((color) => {
//                   const active =
//                     selectedColor === color;

//                   const available = variants.some(
//                     (v) =>
//                       v.color === color &&
//                       v.stock > 0 &&
//                       (!hasSizes ||
//                         !selectedSize ||
//                         v.size === selectedSize)
//                   );

//                   return (
//                     <button
//                       key={color}
//                       type="button"
//                       disabled={!available}
//                       onClick={() => selectColor(color)}
//                       className={`rounded-xl border px-4 py-3 text-xs font-bold transition ${
//                         active
//                           ? "border-violet-400 bg-violet-500/20 text-violet-200"
//                           : "border-white/10 bg-[#222130] text-white/60"
//                       } disabled:cursor-not-allowed disabled:opacity-30`}
//                     >
//                       {color}
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//           )}

//           {/* SIZE SELECTION */}
//           {hasSizes && (
//             <div className="mt-6">
//               <div className="mb-3 flex items-center justify-between">
//                 <h3 className="text-sm font-black">
//                   Размер сонгох
//                 </h3>

//                 <span className="text-xs text-violet-300">
//                   {selectedSize || "Сонгоогүй"}
//                 </span>
//               </div>

//               <div className="flex flex-wrap gap-2">
//                 {sizes.map((size) => {
//                   const active =
//                     selectedSize === size;

//                   const available = variants.some(
//                     (v) =>
//                       v.size === size &&
//                       v.stock > 0 &&
//                       (!hasColors ||
//                         !selectedColor ||
//                         v.color === selectedColor)
//                   );

//                   return (
//                     <button
//                       key={size}
//                       type="button"
//                       disabled={!available}
//                       onClick={() => selectSize(size)}
//                       className={`min-w-12 rounded-xl border px-4 py-3 text-xs font-bold transition ${
//                         active
//                           ? "border-violet-400 bg-violet-500/20 text-violet-200"
//                           : "border-white/10 bg-[#222130] text-white/60"
//                       } disabled:cursor-not-allowed disabled:opacity-30`}
//                     >
//                       {size}
//                     </button>
//                   );
//                 })}
//               </div>
//             </div>
//           )}

//           {/* QUANTITY */}
//           {selectionComplete && currentStock > 0 && (
//             <div className="mt-6">
//               <p className="mb-3 text-xs font-bold text-white/60">
//                 Тоо ширхэг
//               </p>

//               <div className="flex w-fit items-center rounded-xl border border-white/10 bg-[#222130]">
//                 <button
//                   type="button"
//                   onClick={() =>
//                     setQuantity((q) =>
//                       Math.max(1, q - 1)
//                     )
//                   }
//                   className="p-3"
//                   aria-label="Хасах"
//                 >
//                   <Minus size={17} />
//                 </button>

//                 <span className="min-w-12 text-center text-sm font-bold">
//                   {Math.min(quantity, currentStock)}
//                 </span>

//                 <button
//                   type="button"
//                   onClick={() =>
//                     setQuantity((q) =>
//                       Math.min(currentStock, q + 1)
//                     )
//                   }
//                   className="p-3"
//                   aria-label="Нэмэх"
//                 >
//                   <Plus size={17} />
//                 </button>
//               </div>
//             </div>
//           )}

//           {/* ADD TO CART BUTTON */}
//           {product.stock > 0 && (
//             <button
//               type="button"
//               onClick={addToCart}
//               disabled={
//                 !selectionComplete ||
//                 currentStock <= 0
//               }
//               className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl bg-violet-600 py-4 text-sm font-black transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
//             >
//               {added ? (
//                 <>
//                   <CheckCircle2 size={19} />
//                   Сагсанд нэмэгдлээ
//                 </>
//               ) : (
//                 <>
//                   <ShoppingCart size={19} />
//                   Сагсанд нэмэх ·{" "}
//                   {money(
//                     currentPrice *
//                       Math.min(quantity, currentStock)
//                   )}
//                 </>
//               )}
//             </button>
//           )}

//           {/* CART ERROR */}
//           {cartError && (
//             <p className="mt-3 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">
//               {cartError}
//             </p>
//           )}

//           {/* DESCRIPTION */}
//           <div className="mt-9">
//             <h2 className="mb-3 text-base font-black">
//               Барааны тайлбар
//             </h2>

//             <p className="whitespace-pre-line text-sm leading-7 text-white/55">
//               {product.description ||
//                 "Тайлбар оруулаагүй байна."}
//             </p>
//           </div>
//         </div>
//       </div>
//     </main>
//   );
// }













"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingCart,
  Star,
  Package,
  Minus,
  Plus,
  CheckCircle2,
  Clock3,
} from "lucide-react";

import ProductGallery from "../../components/ProductGallery";
import { ShopProduct, money } from "../../components/ProductCard";
import { useShopCart } from "../../components/CartProvider";

type ProductVariant = {
  _id?: string;
  color: string;
  size: string;
  stock: number;
  price: number | null;
};

type VariantProduct = ShopProduct & {
  hasColors?: boolean;
  hasSizes?: boolean;
  colors?: string[];
  sizes?: string[];
  variants?: ProductVariant[];
  availability?: "in_stock" | "preorder";
};

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { addItem } = useShopCart();

  const [product, setProduct] = useState<VariantProduct | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [cartError, setCartError] = useState("");

  // ========================================
  // LOAD PRODUCT
  // ========================================

  useEffect(() => {
    let cancelled = false;

    setLoading(true);

    fetch(`/api/shop/products/${id}`, {
      cache: "no-store",
    })
      .then((r) => {
        if (!r.ok) {
          throw new Error("Not found");
        }

        return r.json();
      })
      .then((data: VariantProduct) => {
        if (cancelled) return;

        setProduct(data);
        setSelectedColor("");
        setSelectedSize("");
        setQuantity(1);
        setAdded(false);
        setCartError("");
      })
      .catch(() => {
        if (!cancelled) {
          setProduct(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // ========================================
  // LOADING
  // ========================================

  if (loading) {
    return (
      <div className="mx-auto max-w-5xl p-5">
        <div className="aspect-square max-w-lg animate-pulse rounded-3xl bg-white/5" />
      </div>
    );
  }

  // ========================================
  // NOT FOUND
  // ========================================

  if (!product) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center">
        <Package
          size={48}
          className="mx-auto mb-4 text-white/30"
        />

        <h1 className="text-xl font-black">
          Бараа олдсонгүй
        </h1>

        <Link
          href="/shop"
          className="mt-5 inline-block text-violet-300"
        >
          Дэлгүүр рүү буцах
        </Link>
      </div>
    );
  }

  // ========================================
  // PRODUCT OPTIONS
  // ========================================

  const isPreorder = product.availability === "preorder";
  const hasColors = product.hasColors === true;
  const hasSizes = product.hasSizes === true;
  const hasVariants = hasColors || hasSizes;

  const colors = hasColors ? product.colors || [] : [];
  const sizes = hasSizes ? product.sizes || [] : [];

  const variants = product.variants || [];

  const selectedVariant = hasVariants
    ? variants.find(
        (variant) =>
          variant.color ===
            (hasColors ? selectedColor : "") &&
          variant.size ===
            (hasSizes ? selectedSize : "")
      )
    : null;

  const selectionComplete =
    (!hasColors || Boolean(selectedColor)) &&
    (!hasSizes || Boolean(selectedSize));

  const currentStock = hasVariants
    ? selectionComplete
      ? selectedVariant?.stock ?? 0
      : 0
    : product.stock;

const basePrice =
  hasVariants && selectedVariant?.price != null
    ? selectedVariant.price
    : product.price;

const hasDiscount =
  typeof product.salePrice === "number" &&
  product.salePrice >= 0 &&
  product.salePrice < product.price &&
  (!hasVariants || selectedVariant?.price == null);

const currentPrice = hasDiscount
  ? product.salePrice!
  : basePrice;

const discountPercent = hasDiscount
  ? Math.round(
      ((basePrice - currentPrice) / basePrice) * 100
    )
  : 0;

  const preorderQuantity = Math.max(1, Math.min(quantity, 100));
  const preorderTotal = currentPrice * preorderQuantity;
  const preorderDeposit = Math.ceil(preorderTotal / 2);
  const preorderRemaining = preorderTotal - preorderDeposit;

  const preorderHref = `/shop/preorder?${new URLSearchParams({
    productId: product._id,
    ...(selectedVariant?._id ? { variantId: selectedVariant._id } : {}),
    quantity: String(preorderQuantity),
  }).toString()}`;

  const rating = product.ratingCount
    ? product.ratingSum / product.ratingCount
    : 0;

  // ========================================
  // SELECT COLOR
  // ========================================

  function selectColor(color: string) {
    setSelectedColor(color);
    setQuantity(1);
    setAdded(false);
    setCartError("");
  }

  // ========================================
  // SELECT SIZE
  // ========================================

  function selectSize(size: string) {
    setSelectedSize(size);
    setQuantity(1);
    setAdded(false);
    setCartError("");
  }

  // ========================================
  // ADD TO CART
  // ========================================


function addToCart() {
  if (!product || isPreorder) return;

  if (!selectionComplete) {
    setCartError("Өнгө, размераа бүрэн сонгоно уу");
    return;
  }

  if (currentStock <= 0) {
    setCartError("Сонгосон бараа дууссан байна");
    return;
  }

  if (hasVariants && !selectedVariant?._id) {
    setCartError("Барааны хувилбар олдсонгүй");
    return;
  }

  addItem(
    {
      _id: product._id,
      name: product.name,
      price: currentPrice,
      stock: currentStock,
      image: product.images?.[0] || "",

      variantId: selectedVariant?._id,
      color: hasColors ? selectedColor : undefined,
      size: hasSizes ? selectedSize : undefined,
    },
    Math.min(quantity, currentStock)
  );

  setCartError("");
  setAdded(true);

  setTimeout(() => {
    setAdded(false);
  }, 2000);
}


  // ========================================
  // UI
  // ========================================

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-4 pb-36 pt-6">
      {/* BACK */}
      <Link
        href="/shop"
        className="mb-6 inline-flex items-center gap-2 text-xs font-semibold text-white/50"
      >
        <ArrowLeft size={17} />
        Бараанууд
      </Link>

      <div className="grid gap-7 md:grid-cols-2">
        {/* PRODUCT IMAGES */}
        <ProductGallery
          images={product.images || []}
          realImages={product.realImages || []}
          name={product.name}
        />

        <div>
          {/* CATEGORY */}
          <p className="mb-3 text-xs font-bold text-violet-300">
            {typeof product.categoryId === "object"
              ? product.categoryId?.name || "Бүтээгдэхүүн"
              : "Бүтээгдэхүүн"}
          </p>

          {/* NAME */}
          <h1 className="text-2xl font-black leading-tight sm:text-3xl">
            {product.name}
          </h1>

          {/* QUALITY & RATING */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="rounded-lg border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-[10px] font-black text-violet-200">
              {product.quality === "original"
                ? "100% ORIGINAL"
                : product.quality === "master_copy"
                  ? "MASTER COPY"
                  : "БУСАД"}
            </span>

            <span className="flex items-center gap-1 text-xs">
              <Star
                size={15}
                className="fill-amber-400 text-amber-400"
              />

              {rating
                ? rating.toFixed(1)
                : "Үнэлгээгүй"}

              <span className="text-white/35">
                ({product.ratingCount || 0})
              </span>
            </span>
          </div>

          {/* PRICE & STOCK */}
          <div className="mt-7 border-y border-white/10 py-6">
   <div className="flex flex-wrap items-center gap-3">
  <p
    className={`text-3xl font-black ${
      hasDiscount ? "text-red-400" : "text-white"
    }`}
  >
    {money(currentPrice)}
  </p>

  {hasDiscount && (
    <>
      <span className="text-sm text-white/40 line-through">
        {money(basePrice)}
      </span>

      <span className="rounded-lg bg-red-500/15 px-2.5 py-1 text-xs font-black text-red-400">
        -{discountPercent}%
      </span>
    </>
  )}
</div>

            <p
              className={`mt-2 text-xs font-semibold ${
                isPreorder
                  ? "text-violet-300"
                  : !selectionComplete
                  ? "text-white/40"
                  : currentStock > 0
                    ? "text-emerald-400"
                    : "text-red-400"
              }`}
            >
              {isPreorder
                ? "Захиалгаар авах · 50% урьдчилгаа"
                : !selectionComplete
                ? "Өнгө, размераа сонгоно уу"
                : currentStock > 0
                  ? `Бэлэн байгаа: ${currentStock} ширхэг`
                  : "Бараа дууссан"}
            </p>
          </div>

          {/* COLOR SELECTION */}
          {hasColors && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-black">
                  Өнгө сонгох
                </h3>

                <span className="text-xs text-violet-300">
                  {selectedColor || "Сонгоогүй"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {colors.map((color) => {
                  const active =
                    selectedColor === color;

                  const available = variants.some(
                    (v) =>
                      v.color === color &&
                      (isPreorder || v.stock > 0) &&
                      (!hasSizes ||
                        !selectedSize ||
                        v.size === selectedSize)
                  );

                  return (
                    <button
                      key={color}
                      type="button"
                      disabled={!available}
                      onClick={() => selectColor(color)}
                      className={`rounded-xl border px-4 py-3 text-xs font-bold transition ${
                        active
                          ? "border-violet-400 bg-violet-500/20 text-violet-200"
                          : "border-white/10 bg-[#222130] text-white/60"
                      } disabled:cursor-not-allowed disabled:opacity-30`}
                    >
                      {color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SIZE SELECTION */}
          {hasSizes && (
            <div className="mt-6">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-black">
                  Размер сонгох
                </h3>

                <span className="text-xs text-violet-300">
                  {selectedSize || "Сонгоогүй"}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => {
                  const active =
                    selectedSize === size;

                  const available = variants.some(
                    (v) =>
                      v.size === size &&
                      (isPreorder || v.stock > 0) &&
                      (!hasColors ||
                        !selectedColor ||
                        v.color === selectedColor)
                  );

                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={!available}
                      onClick={() => selectSize(size)}
                      className={`min-w-12 rounded-xl border px-4 py-3 text-xs font-bold transition ${
                        active
                          ? "border-violet-400 bg-violet-500/20 text-violet-200"
                          : "border-white/10 bg-[#222130] text-white/60"
                      } disabled:cursor-not-allowed disabled:opacity-30`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* QUANTITY */}
          {selectionComplete && (isPreorder || currentStock > 0) && (
            <div className="mt-6">
              <p className="mb-3 text-xs font-bold text-white/60">
                Тоо ширхэг
              </p>

              <div className="flex w-fit items-center rounded-xl border border-white/10 bg-[#222130]">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.max(1, q - 1)
                    )
                  }
                  className="p-3"
                  aria-label="Хасах"
                >
                  <Minus size={17} />
                </button>

                <span className="min-w-12 text-center text-sm font-bold">
                  {isPreorder ? preorderQuantity : Math.min(quantity, currentStock)}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(isPreorder ? 100 : currentStock, q + 1)
                    )
                  }
                  className="p-3"
                  aria-label="Нэмэх"
                >
                  <Plus size={17} />
                </button>
              </div>
            </div>
          )}

          {/* ADD TO CART BUTTON */}
          {!isPreorder && product.stock > 0 && (
            <button
              type="button"
              onClick={addToCart}
              disabled={
                !selectionComplete ||
                currentStock <= 0
              }
              className="mt-5 flex w-full items-center justify-center gap-3 rounded-2xl bg-violet-600 py-4 text-sm font-black transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {added ? (
                <>
                  <CheckCircle2 size={19} />
                  Сагсанд нэмэгдлээ
                </>
              ) : (
                <>
                  <ShoppingCart size={19} />
                  Сагсанд нэмэх ·{" "}
                  {money(
                    currentPrice *
                      Math.min(quantity, currentStock)
                  )}
                </>
              )}
            </button>
          )}

           {isPreorder && (
             <div className="mt-5 space-y-4">
               <div className="rounded-2xl border border-violet-400/20 bg-[#222130] p-4">
                 <div className="mb-3 flex items-center gap-2 text-xs font-black text-violet-300">
                   <Clock3 size={17} />
                   ЗАХИАЛГААР АВАХ
                 </div>
                 <div className="space-y-3 text-sm">
                   <div className="flex justify-between gap-3 text-white/60">
                     <span>Нийт үнэ ({preorderQuantity} ш)</span>
                     <span className="font-bold text-white">{money(preorderTotal)}</span>
                   </div>
                   <div className="flex justify-between gap-3 text-white/60">
                     <span>Одоо төлөх урьдчилгаа (50%)</span>
                     <span className="font-black text-emerald-400">{money(preorderDeposit)}</span>
                   </div>
                   <div className="flex justify-between gap-3 border-t border-white/10 pt-3 text-white/60">
                     <span>Дараа төлөх үлдэгдэл</span>
                     <span className="font-bold text-white">{money(preorderRemaining)}</span>
                   </div>
                 </div>
                 <p className="mt-3 text-[11px] leading-5 text-white/40">
                   Урьдчилгаа төлөгдсөний дараа захиалга баталгаажна. Үлдэгдэл төлбөрийг бараа ирэхэд төлнө.
                 </p>
               </div>
               {selectionComplete && (!hasVariants || selectedVariant?._id) ? (
                 <Link
                   href={preorderHref}
                   className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-600 py-4 text-sm font-black transition hover:bg-violet-500"
                 >
                   <Clock3 size={19} />
                   50% урьдчилгаа төлж захиалах
                 </Link>
               ) : (
                 <button
                   type="button"
                   disabled
                   className="w-full rounded-2xl bg-violet-600 py-4 text-sm font-black opacity-40"
                 >
                   Эхлээд өнгө, размераа сонгоно уу
                 </button>
               )}
             </div>
           )}

          {/* CART ERROR */}
          {cartError && (
            <p className="mt-3 rounded-xl bg-amber-500/10 p-3 text-xs text-amber-300">
              {cartError}
            </p>
          )}

          {/* DESCRIPTION */}
          <div className="mt-9">
            <h2 className="mb-3 text-base font-black">
              Барааны тайлбар
            </h2>

            <p className="whitespace-pre-line text-sm leading-7 text-white/55">
              {product.description ||
                "Тайлбар оруулаагүй байна."}
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
