
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import Product from "@/src/models/shop/Product";
import Category from "@/src/models/shop/Category";
import { isShopAdmin } from "@/src/lib/shop/auth";
import { canManageShop } from "@/src/lib/shop/adminRequest";

export const dynamic = "force-dynamic";

const qualities = ["original", "master_copy", "other"];

function parseProduct(body: Record<string, unknown>) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";

  const price = Number(body.price);
  const stock = Number(body.stock);
  const categoryId = body.categoryId;
  const quality = body.quality;

  const images = body.images;
  const realImages = body.realImages;

  if (
    !name || name.length > 200 ||
    description.length > 10000 ||
    !Number.isSafeInteger(price) || price < 0 ||
    !Number.isSafeInteger(stock) || stock < 0 ||
    typeof categoryId !== "string" ||
    !mongoose.isValidObjectId(categoryId) ||
    typeof quality !== "string" ||
    !qualities.includes(quality) ||
    !Array.isArray(images) ||
    !Array.isArray(realImages) ||
    images.length > 20 ||
    realImages.length > 20
  ) {
    throw new Error("Барааны мэдээлэл буруу байна");
  }

  const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");

  function cleanImages(values: unknown[]) {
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

  return {
    name,
    description,
    price,
    stock,
    categoryId,
    quality,
    images: cleanImages(images),
    realImages: cleanImages(realImages),
    active: body.active !== false,
  };
}

export async function GET() {
  if (!(await isShopAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const products = await Product.find()
    .populate("categoryId", "name slug")
    .sort({ createdAt: -1 })
    .lean();

  return NextResponse.json(products, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const data = parseProduct(body);

    await connectDB();

    const category = await Category.findOne({
      _id: data.categoryId,
      active: true,
    });

    if (!category) {
      return NextResponse.json(
        { error: "Ангилал олдсонгүй" },
        { status: 400 }
      );
    }

    const product = await Product.create(data);

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Алдаа" },
      { status: 400 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (!mongoose.isValidObjectId(body.id)) {
      return NextResponse.json({ error: "ID буруу" }, { status: 400 });
    }

    const data = parseProduct(body);

    await connectDB();

    const category = await Category.findById(data.categoryId);
    if (!category) {
      return NextResponse.json({ error: "Ангилал олдсонгүй" }, { status: 400 });
    }

    const product = await Product.findByIdAndUpdate(
      body.id,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!product) {
      return NextResponse.json({ error: "Бараа олдсонгүй" }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Алдаа" },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = req.nextUrl.searchParams.get("id");

  if (!id || !mongoose.isValidObjectId(id)) {
    return NextResponse.json({ error: "ID буруу" }, { status: 400 });
  }

  await connectDB();

  const product = await Product.findByIdAndUpdate(
    id,
    { $set: { active: false } },
    { new: true }
  );

  if (!product) {
    return NextResponse.json({ error: "Бараа олдсонгүй" }, { status: 404 });
  }

  return NextResponse.json({ success: true });
}
