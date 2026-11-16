
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import Brand from "@/src/models/shop/Brand";
import { isShopAdmin } from "@/src/lib/shop/auth";
import { canManageShop } from "@/src/lib/shop/adminRequest";

export const dynamic = "force-dynamic";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9а-яөүё-]/gi, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function parseBrand(body: Record<string, unknown>) {
  const name =
    typeof body.name === "string"
      ? body.name.trim()
      : "";

  const slug =
    typeof body.slug === "string" && body.slug.trim()
      ? slugify(body.slug)
      : slugify(name);

  const image =
    typeof body.image === "string"
      ? body.image.trim()
      : "";

  const sortOrder = body.sortOrder ?? 0;

  if (
    !name ||
    name.length > 100 ||
    !slug ||
    slug.length > 120 ||
    typeof sortOrder !== "number" ||
    !Number.isSafeInteger(sortOrder) ||
    sortOrder < 0
  ) {
    throw new Error("Брэндийн мэдээлэл буруу байна");
  }

  if (image) {
    const publicUrl =
      process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

    if (
      !publicUrl ||
      !image.startsWith(`${publicUrl}/shop/products/`)
    ) {
      throw new Error("Брэндийн зургийн URL буруу байна");
    }
  }

  return {
    name,
    slug,
    image,
    sortOrder,
    active: body.active !== false,
  };
}

// ========================================
// GET
// ========================================

export async function GET() {
  if (!(await isShopAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    await connectDB();

    const brands = await Brand.find()
      .sort({ sortOrder: 1, name: 1 })
      .lean();

    return NextResponse.json(brands, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Брэндүүдийг татаж чадсангүй" },
      { status: 500 }
    );
  }
}

// ========================================
// CREATE
// ========================================

export async function POST(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const data = parseBrand(body);

    await connectDB();

    const existing = await Brand.findOne({
      slug: data.slug,
    });

    if (existing) {
      return NextResponse.json(
        { error: "Ийм slug-тай брэнд байна" },
        { status: 409 }
      );
    }

    const brand = await Brand.create(data);

    return NextResponse.json(brand, {
      status: 201,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Брэнд нэмэхэд алдаа гарлаа",
      },
      { status: 400 }
    );
  }
}

// ========================================
// UPDATE
// ========================================

export async function PATCH(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();

    if (
      typeof body.id !== "string" ||
      !mongoose.isValidObjectId(body.id)
    ) {
      return NextResponse.json(
        { error: "ID буруу" },
        { status: 400 }
      );
    }

    const data = parseBrand(body);

    await connectDB();

    const duplicate = await Brand.findOne({
      slug: data.slug,
      _id: { $ne: body.id },
    });

    if (duplicate) {
      return NextResponse.json(
        { error: "Ийм slug-тай брэнд байна" },
        { status: 409 }
      );
    }

    const brand = await Brand.findByIdAndUpdate(
      body.id,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!brand) {
      return NextResponse.json(
        { error: "Брэнд олдсонгүй" },
        { status: 404 }
      );
    }

    return NextResponse.json(brand);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Брэнд засахад алдаа гарлаа",
      },
      { status: 400 }
    );
  }
}

// ========================================
// HIDE
// ========================================

export async function DELETE(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const id = req.nextUrl.searchParams.get("id");

  if (!id || !mongoose.isValidObjectId(id)) {
    return NextResponse.json(
      { error: "ID буруу" },
      { status: 400 }
    );
  }

  await connectDB();

  const brand = await Brand.findByIdAndUpdate(
    id,
    { $set: { active: false } },
    { new: true }
  );

  if (!brand) {
    return NextResponse.json(
      { error: "Брэнд олдсонгүй" },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true });
}
