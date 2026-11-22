
// import { NextRequest, NextResponse } from "next/server";
// import mongoose from "mongoose";
// import { connectDB } from "@/src/lib/mongodb";
// import Product from "@/src/models/shop/Product";
// import Category from "@/src/models/shop/Category";
// import Brand from "@/src/models/shop/Brand";
// import { isShopAdmin } from "@/src/lib/shop/auth";
// import { canManageShop } from "@/src/lib/shop/adminRequest";

// export const runtime = "nodejs";
// export const dynamic = "force-dynamic";

// const qualities = ["original", "master_copy", "other"] as const;
// const availabilities = ["in_stock", "preorder"] as const;

// type VariantInput = {
//   _id?: mongoose.Types.ObjectId;

//   color: string;

//   size: string;

//   playerName: string;

//   stock: number;

//   price: number | null;
// };

// type ParsedProduct = {
//   name: string;

//   description: string;

//   price: number;

//   salePrice: number | null;

//   stock: number;

//   categoryId: string;

//   brandId: string | null;

//   quality: string;

//   images: string[];

//   realImages: string[];

//   featured: boolean;

//   availability: string;

//   hasColors: boolean;

//   hasSizes: boolean;

//   colors: string[];

//   sizes: string[];

//   variants: VariantInput[];

//   // Тоглогчийн нэр

//   hasPlayerNames: boolean;

//   playerNames: string[];

//   active: boolean;
// };

// // ========================================

// // VALIDATE PRODUCT

// // ========================================

// function parseProduct(body: Record<string, unknown>): ParsedProduct {
//   const name = typeof body.name === "string" ? body.name.trim() : "";

//   const description =
//     typeof body.description === "string" ? body.description.trim() : "";

//   const price = body.price;

//   const stock = body.stock;

//   const categoryId = body.categoryId;

//   const quality = body.quality;

//   const images = body.images;

//   const realImages = body.realImages;

//   const hasColors = body.hasColors === true;

//   const hasSizes = body.hasSizes === true;

//   // Шинэ нэрийн сонголт

//   const hasPlayerNames = body.hasPlayerNames === true;

//   const brandId =
//     body.brandId === undefined || body.brandId === null || body.brandId === ""
//       ? null
//       : body.brandId;

//   const salePrice =
//     body.salePrice === undefined ||
//     body.salePrice === null ||
//     body.salePrice === ""
//       ? null
//       : body.salePrice;

//   const featured = body.featured === true;

//   const availability =
//     body.availability === undefined ? "in_stock" : body.availability;

//   if (
//     !name ||
//     name.length > 200 ||
//     description.length > 10000 ||
//     typeof price !== "number" ||
//     !Number.isSafeInteger(price) ||
//     price < 0 ||
//     typeof stock !== "number" ||
//     !Number.isSafeInteger(stock) ||
//     stock < 0 ||
//     typeof categoryId !== "string" ||
//     !mongoose.isValidObjectId(categoryId) ||
//     typeof quality !== "string" ||
//     !qualities.includes(quality as (typeof qualities)[number]) ||
//     !Array.isArray(images) ||
//     !Array.isArray(realImages) ||
//     images.length > 20 ||
//     realImages.length > 20
//   ) {
//     throw new Error("Барааны мэдээлэл буруу байна");
//   }

//   if (
//     brandId !== null &&
//     (typeof brandId !== "string" || !mongoose.isValidObjectId(brandId))
//   ) {
//     throw new Error("Брэндийн мэдээлэл буруу байна");
//   }

//   if (
//     salePrice !== null &&
//     (typeof salePrice !== "number" ||
//       !Number.isSafeInteger(salePrice) ||
//       salePrice < 0 ||
//       salePrice >= price)
//   ) {
//     throw new Error("Хямдарсан үнэ үндсэн үнээс бага байх ёстой");
//   }

//   if (
//     typeof availability !== "string" ||
//     !availabilities.includes(availability as (typeof availabilities)[number])
//   ) {
//     throw new Error("Барааны төлөв буруу байна");
//   }

//   // ========================================

//   // IMAGES

//   // ========================================

//   const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

//   function cleanImages(values: unknown[]): string[] {
//     return values.map((value) => {
//       if (
//         typeof value !== "string" ||
//         !publicUrl ||
//         !value.startsWith(`${publicUrl}/shop/products/`)
//       ) {
//         throw new Error("Зургийн URL буруу");
//       }

//       return value;
//     });
//   }

//   // ========================================

//   // COLORS / SIZES

//   // ========================================

//   function cleanOptions(
//     value: unknown,

//     enabled: boolean,
//   ): string[] {
//     if (!enabled) return [];

//     if (!Array.isArray(value)) {
//       throw new Error("Өнгө эсвэл размерын мэдээлэл буруу");
//     }

//     const options = value.map((v) => {
//       if (typeof v !== "string") {
//         throw new Error("Сонголтын утга буруу");
//       }

//       const text = v.trim();

//       if (!text || text.length > 50) {
//         throw new Error("Сонголтын нэр буруу");
//       }

//       return text;
//     });

//     if (
//       options.length === 0 ||
//       options.length > 30 ||
//       new Set(options).size !== options.length
//     ) {
//       throw new Error("Сонголтууд давхардсан эсвэл хоосон байна");
//     }

//     return options;
//   }

//   const colors = cleanOptions(
//     body.colors,

//     hasColors,
//   );

//   const sizes = cleanOptions(
//     body.sizes,

//     hasSizes,
//   );

//   // ========================================

//   // PLAYER NAMES

//   // ========================================

//   function cleanPlayerNames(
//     value: unknown,

//     enabled: boolean,
//   ): string[] {
//     if (!enabled) return [];

//     if (!Array.isArray(value)) {
//       throw new Error("Тоглогчийн нэрсийн мэдээлэл буруу байна");
//     }

//     if (value.length > 100) {
//       throw new Error("1-100 тоглогчийн нэр оруулна уу");
//     }

//     const names = value.map((item) => {
//       if (typeof item !== "string") {
//         throw new Error("Тоглогчийн нэр текст байх ёстой");
//       }

//       const text = item.trim();

//       if (text.length === 0 || text.length > 100) {
//         throw new Error("Тоглогчийн нэр 1-100 тэмдэгт байна");
//       }

//       return text;
//     });

//     const normalized = names.map((name) => name.toLowerCase());

//     if (new Set(normalized).size !== names.length) {
//       throw new Error("Ижил тоглогчийн нэр давхардсан байна");
//     }

//     return names;
//   }

//   const playerNames = cleanPlayerNames(
//     body.playerNames,

//     hasPlayerNames,
//   );

//   // ========================================

//   // VARIANTS

//   // ========================================

//   const variants: VariantInput[] = [];

//   if (hasColors || hasSizes || hasPlayerNames) {
//     if (
//       !Array.isArray(body.variants) ||
//       body.variants.length === 0 ||
//       body.variants.length > 3000
//     ) {
//       throw new Error("Барааны хувилбарууд буруу байна");
//     }

//     const used = new Set<string>();

//     for (const raw of body.variants) {
//       if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
//         throw new Error("Хувилбарын мэдээлэл буруу");
//       }

//       const item = raw as Record<string, unknown>;

//       const color = typeof item.color === "string" ? item.color.trim() : "";

//       const size = typeof item.size === "string" ? item.size.trim() : "";

//       const playerName =
//         typeof item.playerName === "string" ? item.playerName.trim() : "";

//       const variantStock = item.stock;

//       const variantPrice =
//         item.price === null || item.price === undefined || item.price === ""
//           ? null
//           : item.price;

//       if (
//         (hasColors && !colors.includes(color)) ||
//         (!hasColors && color !== "") ||
//         (hasSizes && !sizes.includes(size)) ||
//         (!hasSizes && size !== "") ||
//         (hasPlayerNames &&
//           playerName !== "" &&
//           !playerNames.includes(playerName)) ||
//         (!hasPlayerNames && playerName !== "") ||
//         typeof variantStock !== "number" ||
//         !Number.isSafeInteger(variantStock) ||
//         variantStock < 0 ||
//         (variantPrice !== null &&
//           (typeof variantPrice !== "number" ||
//             !Number.isSafeInteger(variantPrice) ||
//             variantPrice < 0))
//       ) {
//         throw new Error("Хувилбарын утга буруу байна");
//       }

//       const key = JSON.stringify([color, size, playerName]);

//       if (used.has(key)) {
//         throw new Error("Ижил өнгө, размер, тоглогчийн нэр давхардсан байна");
//       }

//       used.add(key);

//       variants.push({
//         color,

//         size,

//         playerName,

//         stock: variantStock,

//         price: variantPrice as number | null,
//       });
//     }

//     const hasUnnamedVariant =
//       hasPlayerNames && variants.some((v) => v.playerName === "");
//     if (hasPlayerNames && playerNames.length === 0 && !hasUnnamedVariant)
//       throw new Error("Тоглогчийн нэр эсвэл нэргүй өмсгөл нэмнэ үү");
//     const expected =
//       (hasColors ? colors.length : 1) *
//       (hasSizes ? sizes.length : 1) *
//       (hasPlayerNames ? playerNames.length + (hasUnnamedVariant ? 1 : 0) : 1);

//     if (variants.length !== expected) {
//       throw new Error(
//         "Өнгө, размер, тоглогчийн нэрийн бүх хослолын үлдэгдлийг оруулна уу",
//       );
//     }
//   }

//   const totalStock =
//     hasColors || hasSizes || hasPlayerNames
//       ? variants.reduce(
//           (sum, variant) => sum + variant.stock,

//           0,
//         )
//       : stock;

//   if (!Number.isSafeInteger(totalStock)) {
//     throw new Error("Нийт үлдэгдэл хэт их байна");
//   }

//   return {
//     name,

//     description,

//     price,

//     salePrice: salePrice as number | null,

//     stock: totalStock,

//     categoryId,

//     brandId: brandId as string | null,

//     quality,

//     images: cleanImages(images),

//     realImages: cleanImages(realImages),

//     featured,

//     availability,

//     hasColors,

//     hasSizes,

//     colors,

//     sizes,

//     variants,

//     hasPlayerNames,

//     playerNames,

//     active: body.active !== false,
//   };
// }

// // ========================================

// // VALIDATE CATEGORY / BRAND

// // ========================================

// async function validateReferences(
//   data: ParsedProduct,

//   requireActive: boolean,
// ) {
//   const category = await Category.findOne({
//     _id: data.categoryId,

//     ...(requireActive ? { active: true } : {}),
//   });

//   if (!category) {
//     throw new Error("Ангилал олдсонгүй");
//   }

//   if (data.brandId) {
//     const brand = await Brand.findOne({
//       _id: data.brandId,

//       ...(requireActive ? { active: true } : {}),
//     });

//     if (!brand) {
//       throw new Error("Брэнд олдсонгүй");
//     }
//   }
// }

// // ========================================

// // GET PRODUCTS

// // ========================================

// export async function GET() {
//   if (!(await isShopAdmin())) {
//     return NextResponse.json(
//       { error: "Unauthorized" },

//       { status: 401 },
//     );
//   }

//   try {
//     await connectDB();

//     const products = await Product.find()

//       .populate(
//         "categoryId",

//         "name slug active",
//       )

//       .populate(
//         "brandId",

//         "name slug image active",
//       )

//       .sort({ createdAt: -1 })

//       .lean();

//     return NextResponse.json(products, {
//       headers: {
//         "Cache-Control": "no-store",
//       },
//     });
//   } catch (error) {
//     console.error(
//       "ADMIN SHOP PRODUCTS GET:",

//       error,
//     );

//     return NextResponse.json(
//       { error: "Бараа татахад алдаа гарлаа" },

//       { status: 500 },
//     );
//   }
// }

// // ========================================

// // CREATE PRODUCT

// // ========================================

// export async function POST(req: NextRequest) {
//   if (!(await canManageShop(req))) {
//     return NextResponse.json(
//       { error: "Unauthorized" },

//       { status: 401 },
//     );
//   }

//   try {
//     const body = await req.json();

//     if (!body || typeof body !== "object" || Array.isArray(body)) {
//       throw new Error("Мэдээлэл буруу");
//     }

//     const data = parseProduct(body);

//     await connectDB();

//     await validateReferences(data, true);

//     const product = await Product.create(data);

//     return NextResponse.json(product, {
//       status: 201,
//     });
//   } catch (error) {
//     console.error(
//       "ADMIN SHOP PRODUCT CREATE:",

//       error,
//     );

//     return NextResponse.json(
//       {
//         error: error instanceof Error ? error.message : "Алдаа гарлаа",
//       },

//       { status: 400 },
//     );
//   }
// }

// // ========================================

// // UPDATE PRODUCT

// // ========================================

// export async function PATCH(req: NextRequest) {
//   if (!(await canManageShop(req))) {
//     return NextResponse.json(
//       { error: "Unauthorized" },

//       { status: 401 },
//     );
//   }

//   try {
//     const body = await req.json();

//     if (
//       !body ||
//       typeof body !== "object" ||
//       Array.isArray(body) ||
//       typeof body.id !== "string" ||
//       !mongoose.isValidObjectId(body.id)
//     ) {
//       return NextResponse.json(
//         { error: "ID буруу" },

//         { status: 400 },
//       );
//     }

//     const data = parseProduct(body);

//     await connectDB();

//     await validateReferences(data, false);

//     const existing = await Product.findById(body.id);

//     if (!existing) {
//       return NextResponse.json(
//         { error: "Бараа олдсонгүй" },

//         { status: 404 },
//       );
//     }

//     // Хуучин variant ID-г хадгална

//     const oldVariants = new Map<string, mongoose.Types.ObjectId>();

//     for (const variant of existing.variants || []) {
//       const key = JSON.stringify([
//         variant.color || "",

//         variant.size || "",

//         variant.playerName || "",
//       ]);

//       oldVariants.set(
//         key,

//         variant._id as mongoose.Types.ObjectId,
//       );
//     }

//     data.variants = data.variants.map((variant) => {
//       const key = JSON.stringify([
//         variant.color,

//         variant.size,

//         variant.playerName || "",
//       ]);

//       const oldId = oldVariants.get(key);

//       return oldId ? { ...variant, _id: oldId } : variant;
//     });

//     existing.set(data);

//     await existing.save();

//     await existing.populate(
//       "categoryId",

//       "name slug active",
//     );

//     await existing.populate(
//       "brandId",

//       "name slug image active",
//     );

//     return NextResponse.json(existing);
//   } catch (error) {
//     console.error(
//       "ADMIN SHOP PRODUCT UPDATE:",

//       error,
//     );

//     return NextResponse.json(
//       {
//         error: error instanceof Error ? error.message : "Алдаа гарлаа",
//       },

//       { status: 400 },
//     );
//   }
// }

// // ========================================

// // HIDE PRODUCT

// // ========================================

// export async function DELETE(req: NextRequest) {
//   if (!(await canManageShop(req))) {
//     return NextResponse.json(
//       { error: "Unauthorized" },

//       { status: 401 },
//     );
//   }

//   const id = req.nextUrl.searchParams.get("id");

//   if (!id || !mongoose.isValidObjectId(id)) {
//     return NextResponse.json(
//       { error: "ID буруу" },

//       { status: 400 },
//     );
//   }

//   try {
//     await connectDB();

//     const product = await Product.findByIdAndUpdate(
//       id,

//       {
//         $set: {
//           active: false,
//         },
//       },

//       {
//         new: true,
//       },
//     );

//     if (!product) {
//       return NextResponse.json(
//         { error: "Бараа олдсонгүй" },

//         { status: 404 },
//       );
//     }

//     return NextResponse.json({
//       success: true,
//     });
//   } catch (error) {
//     console.error(
//       "ADMIN SHOP PRODUCT DELETE:",

//       error,
//     );

//     return NextResponse.json(
//       { error: "Бараа нуухад алдаа гарлаа" },

//       { status: 500 },
//     );
//   }
// }








import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";

import Product from "@/src/models/shop/Product";

import Category from "@/src/models/shop/Category";

import Brand from "@/src/models/shop/Brand";

import { isShopAdmin } from "@/src/lib/shop/auth";

import { canManageShop } from "@/src/lib/shop/adminRequest";

export const runtime = "nodejs";

export const dynamic = "force-dynamic";

const qualities = ["original", "master_copy", "other"] as const;

const availabilities = ["in_stock", "preorder"] as const;

type VariantInput = {

  _id?: mongoose.Types.ObjectId;

  color: string;

  size: string;

  playerName: string;

  stock: number;

  price: number | null;

};

type ParsedProduct = {

  name: string;

  description: string;
  description2: string;

  price: number;

  salePrice: number | null;

  stock: number;

  categoryId: string;

  brandId: string | null;

  quality: string;

  images: string[];

  realImages: string[];

  featured: boolean;

  availability: string;

  hasColors: boolean;

  hasSizes: boolean;

  colors: string[];

  sizes: string[];

  variants: VariantInput[];

  // Тоглогчийн нэр

  hasPlayerNames: boolean;

  playerNames: string[];

  active: boolean;

};

// ========================================

// VALIDATE PRODUCT

// ========================================

function parseProduct(body: Record<string, unknown>): ParsedProduct {

  const name = typeof body.name === "string" ? body.name.trim() : "";

  const description =

    typeof body.description === "string" ? body.description.trim() : "";

  const description2 =
    typeof body.description2 === "string" ? body.description2.trim() : "";

  const price = body.price;

  const stock = body.stock;

  const categoryId = body.categoryId;

  const quality = body.quality;

  const images = body.images;

  const realImages = body.realImages;

  const hasColors = body.hasColors === true;

  const hasSizes = body.hasSizes === true;

  // Шинэ нэрийн сонголт

  const hasPlayerNames = body.hasPlayerNames === true;

  const brandId =

    body.brandId === undefined || body.brandId === null || body.brandId === ""

      ? null

      : body.brandId;

  const salePrice =

    body.salePrice === undefined ||

    body.salePrice === null ||

    body.salePrice === ""

      ? null

      : body.salePrice;

  const featured = body.featured === true;

  const availability =

    body.availability === undefined ? "in_stock" : body.availability;

  if (

    !name ||

    name.length > 200 ||

    description.length > 10000 ||
    (body.description2 !== undefined && typeof body.description2 !== "string") ||
    description2.length > 20000 ||

    typeof price !== "number" ||

    !Number.isSafeInteger(price) ||

    price < 0 ||

    typeof stock !== "number" ||

    !Number.isSafeInteger(stock) ||

    stock < 0 ||

    typeof categoryId !== "string" ||

    !mongoose.isValidObjectId(categoryId) ||

    typeof quality !== "string" ||

    !qualities.includes(quality as (typeof qualities)[number]) ||

    !Array.isArray(images) ||

    !Array.isArray(realImages) ||

    images.length > 20 ||

    realImages.length > 20

  ) {

    throw new Error("Барааны мэдээлэл буруу байна");

  }

  if (

    brandId !== null &&

    (typeof brandId !== "string" || !mongoose.isValidObjectId(brandId))

  ) {

    throw new Error("Брэндийн мэдээлэл буруу байна");

  }

  if (

    salePrice !== null &&

    (typeof salePrice !== "number" ||

      !Number.isSafeInteger(salePrice) ||

      salePrice < 0 ||

      salePrice >= price)

  ) {

    throw new Error("Хямдарсан үнэ үндсэн үнээс бага байх ёстой");

  }

  if (

    typeof availability !== "string" ||

    !availabilities.includes(availability as (typeof availabilities)[number])

  ) {

    throw new Error("Барааны төлөв буруу байна");

  }

  // ========================================

  // IMAGES

  // ========================================

  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

  function cleanImages(values: unknown[]): string[] {

    return values.map((value) => {

      if (

        typeof value !== "string" ||

        !publicUrl ||

        !value.startsWith(`${publicUrl}/shop/products/`)

      ) {

        throw new Error("Зургийн URL буруу");

      }

      return value;

    });

  }

  // ========================================

  // COLORS / SIZES

  // ========================================

  function cleanOptions(

    value: unknown,

    enabled: boolean,

  ): string[] {

    if (!enabled) return [];

    if (!Array.isArray(value)) {

      throw new Error("Өнгө эсвэл размерын мэдээлэл буруу");

    }

    const options = value.map((v) => {

      if (typeof v !== "string") {

        throw new Error("Сонголтын утга буруу");

      }

      const text = v.trim();

      if (!text || text.length > 50) {

        throw new Error("Сонголтын нэр буруу");

      }

      return text;

    });

    if (

      options.length === 0 ||

      options.length > 30 ||

      new Set(options).size !== options.length

    ) {

      throw new Error("Сонголтууд давхардсан эсвэл хоосон байна");

    }

    return options;

  }

  const colors = cleanOptions(

    body.colors,

    hasColors,

  );

  const sizes = cleanOptions(

    body.sizes,

    hasSizes,

  );

  // ========================================

  // PLAYER NAMES

  // ========================================

  function cleanPlayerNames(

    value: unknown,

    enabled: boolean,

  ): string[] {

    if (!enabled) return [];

    if (!Array.isArray(value)) {

      throw new Error("Тоглогчийн нэрсийн мэдээлэл буруу байна");

    }

    if (value.length > 100) {

      throw new Error("1-100 тоглогчийн нэр оруулна уу");

    }

    const names = value.map((item) => {

      if (typeof item !== "string") {

        throw new Error("Тоглогчийн нэр текст байх ёстой");

      }

      const text = item.trim();

      if (text.length === 0 || text.length > 100) {

        throw new Error("Тоглогчийн нэр 1-100 тэмдэгт байна");

      }

      return text;

    });

    const normalized = names.map((name) => name.toLowerCase());

    if (new Set(normalized).size !== names.length) {

      throw new Error("Ижил тоглогчийн нэр давхардсан байна");

    }

    return names;

  }

  const playerNames = cleanPlayerNames(

    body.playerNames,

    hasPlayerNames,

  );

  // ========================================

  // VARIANTS

  // ========================================

  const variants: VariantInput[] = [];

  if (hasColors || hasSizes || hasPlayerNames) {

    if (

      !Array.isArray(body.variants) ||

      body.variants.length === 0 ||

      body.variants.length > 3000

    ) {

      throw new Error("Барааны хувилбарууд буруу байна");

    }

    const used = new Set<string>();

    for (const raw of body.variants) {

      if (!raw || typeof raw !== "object" || Array.isArray(raw)) {

        throw new Error("Хувилбарын мэдээлэл буруу");

      }

      const item = raw as Record<string, unknown>;

      const color = typeof item.color === "string" ? item.color.trim() : "";

      const size = typeof item.size === "string" ? item.size.trim() : "";

      const playerName =

        typeof item.playerName === "string" ? item.playerName.trim() : "";

      const variantStock = item.stock;

      const variantPrice =

        item.price === null || item.price === undefined || item.price === ""

          ? null

          : item.price;

      if (

        (hasColors && !colors.includes(color)) ||

        (!hasColors && color !== "") ||

        (hasSizes && !sizes.includes(size)) ||

        (!hasSizes && size !== "") ||

        (hasPlayerNames &&

          playerName !== "" &&

          !playerNames.includes(playerName)) ||

        (!hasPlayerNames && playerName !== "") ||

        typeof variantStock !== "number" ||

        !Number.isSafeInteger(variantStock) ||

        variantStock < 0 ||

        (variantPrice !== null &&

          (typeof variantPrice !== "number" ||

            !Number.isSafeInteger(variantPrice) ||

            variantPrice < 0))

      ) {

        throw new Error("Хувилбарын утга буруу байна");

      }

      const key = JSON.stringify([color, size, playerName]);

      if (used.has(key)) {

        throw new Error("Ижил өнгө, размер, тоглогчийн нэр давхардсан байна");

      }

      used.add(key);

      variants.push({

        color,

        size,

        playerName,

        stock: variantStock,

        price: variantPrice as number | null,

      });

    }

    const hasUnnamedVariant =

      hasPlayerNames && variants.some((v) => v.playerName === "");

    if (hasPlayerNames && playerNames.length === 0 && !hasUnnamedVariant)

      throw new Error("Тоглогчийн нэр эсвэл нэргүй өмсгөл нэмнэ үү");

    const expected =

      (hasColors ? colors.length : 1) *

      (hasSizes ? sizes.length : 1) *

      (hasPlayerNames ? playerNames.length + (hasUnnamedVariant ? 1 : 0) : 1);

    if (variants.length !== expected) {

      throw new Error(

        "Өнгө, размер, тоглогчийн нэрийн бүх хослолын үлдэгдлийг оруулна уу",

      );

    }

  }

  const totalStock =

    hasColors || hasSizes || hasPlayerNames

      ? variants.reduce(

          (sum, variant) => sum + variant.stock,

          0,

        )

      : stock;

  if (!Number.isSafeInteger(totalStock)) {

    throw new Error("Нийт үлдэгдэл хэт их байна");

  }

  return {

    name,

    description,
    description2,

    price,

    salePrice: salePrice as number | null,

    stock: totalStock,

    categoryId,

    brandId: brandId as string | null,

    quality,

    images: cleanImages(images),

    realImages: cleanImages(realImages),

    featured,

    availability,

    hasColors,

    hasSizes,

    colors,

    sizes,

    variants,

    hasPlayerNames,

    playerNames,

    active: body.active !== false,

  };

}

// ========================================

// VALIDATE CATEGORY / BRAND

// ========================================

async function validateReferences(

  data: ParsedProduct,

  requireActive: boolean,

) {

  const category = await Category.findOne({

    _id: data.categoryId,

    ...(requireActive ? { active: true } : {}),

  });

  if (!category) {

    throw new Error("Ангилал олдсонгүй");

  }

  if (data.brandId) {

    const brand = await Brand.findOne({

      _id: data.brandId,

      ...(requireActive ? { active: true } : {}),

    });

    if (!brand) {

      throw new Error("Брэнд олдсонгүй");

    }

  }

}

// ========================================

// GET PRODUCTS

// ========================================

export async function GET() {

  if (!(await isShopAdmin())) {

    return NextResponse.json(

      { error: "Unauthorized" },

      { status: 401 },

    );

  }

  try {

    await connectDB();

    const products = await Product.find()

      .populate(

        "categoryId",

        "name slug active",

      )

      .populate(

        "brandId",

        "name slug image active",

      )

      .sort({ createdAt: -1 })

      .lean();

    return NextResponse.json(products, {

      headers: {

        "Cache-Control": "no-store",

      },

    });

  } catch (error) {

    console.error(

      "ADMIN SHOP PRODUCTS GET:",

      error,

    );

    return NextResponse.json(

      { error: "Бараа татахад алдаа гарлаа" },

      { status: 500 },

    );

  }

}

// ========================================

// CREATE PRODUCT

// ========================================

export async function POST(req: NextRequest) {

  if (!(await canManageShop(req))) {

    return NextResponse.json(

      { error: "Unauthorized" },

      { status: 401 },

    );

  }

  try {

    const body = await req.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {

      throw new Error("Мэдээлэл буруу");

    }

    const data = parseProduct(body);

    await connectDB();

    await validateReferences(data, true);

    const product = await Product.create(data);

    return NextResponse.json(product, {

      status: 201,

    });

  } catch (error) {

    console.error(

      "ADMIN SHOP PRODUCT CREATE:",

      error,

    );

    return NextResponse.json(

      {

        error: error instanceof Error ? error.message : "Алдаа гарлаа",

      },

      { status: 400 },

    );

  }

}

// ========================================

// UPDATE PRODUCT

// ========================================

export async function PATCH(req: NextRequest) {

  if (!(await canManageShop(req))) {

    return NextResponse.json(

      { error: "Unauthorized" },

      { status: 401 },

    );

  }

  try {

    const body = await req.json();

    if (

      !body ||

      typeof body !== "object" ||

      Array.isArray(body) ||

      typeof body.id !== "string" ||

      !mongoose.isValidObjectId(body.id)

    ) {

      return NextResponse.json(

        { error: "ID буруу" },

        { status: 400 },

      );

    }

    const data = parseProduct(body);

    await connectDB();

    await validateReferences(data, false);

    const existing = await Product.findById(body.id);

    if (!existing) {

      return NextResponse.json(

        { error: "Бараа олдсонгүй" },

        { status: 404 },

      );

    }

    // Хуучин variant ID-г хадгална

    const oldVariants = new Map<string, mongoose.Types.ObjectId>();

    for (const variant of existing.variants || []) {

      const key = JSON.stringify([

        variant.color || "",

        variant.size || "",

        variant.playerName || "",

      ]);

      oldVariants.set(

        key,

        variant._id as mongoose.Types.ObjectId,

      );

    }

    data.variants = data.variants.map((variant) => {

      const key = JSON.stringify([

        variant.color,

        variant.size,

        variant.playerName || "",

      ]);

      const oldId = oldVariants.get(key);

      return oldId ? { ...variant, _id: oldId } : variant;

    });

    existing.set(data);

    await existing.save();

    await existing.populate(

      "categoryId",

      "name slug active",

    );

    await existing.populate(

      "brandId",

      "name slug image active",

    );

    return NextResponse.json(existing);

  } catch (error) {

    console.error(

      "ADMIN SHOP PRODUCT UPDATE:",

      error,

    );

    return NextResponse.json(

      {

        error: error instanceof Error ? error.message : "Алдаа гарлаа",

      },

      { status: 400 },

    );

  }

}

// ========================================

// HIDE PRODUCT

// ========================================

export async function DELETE(req: NextRequest) {

  if (!(await canManageShop(req))) {

    return NextResponse.json(

      { error: "Unauthorized" },

      { status: 401 },

    );

  }

  const id = req.nextUrl.searchParams.get("id");

  if (!id || !mongoose.isValidObjectId(id)) {

    return NextResponse.json(

      { error: "ID буруу" },

      { status: 400 },

    );

  }

  try {

    await connectDB();

    const product = await Product.findByIdAndUpdate(

      id,

      {

        $set: {

          active: false,

        },

      },

      {

        new: true,

      },

    );

    if (!product) {

      return NextResponse.json(

        { error: "Бараа олдсонгүй" },

        { status: 404 },

      );

    }

    return NextResponse.json({

      success: true,

    });

  } catch (error) {

    console.error(

      "ADMIN SHOP PRODUCT DELETE:",

      error,

    );

    return NextResponse.json(

      { error: "Бараа нуухад алдаа гарлаа" },

      { status: 500 },

    );

  }

}
