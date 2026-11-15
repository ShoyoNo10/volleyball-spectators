
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import Category from "@/src/models/shop/Category";
import Product from "@/src/models/shop/Product";
import { isShopAdmin } from "@/src/lib/shop/auth";
import { canManageShop } from "@/src/lib/shop/adminRequest";

export const dynamic = "force-dynamic";

function validName(name: unknown): name is string {
  return typeof name === "string" &&
    name.trim().length > 0 &&
    name.trim().length <= 100;
}

export async function GET() {
  if (!(await isShopAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await connectDB();

  const categories = await Category.find()
    .sort({ order: 1, name: 1 })
    .lean();

  return NextResponse.json(categories, {
    headers: { "Cache-Control": "no-store" },
  });
}

export async function POST(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (!validName(body.name)) {
      return NextResponse.json({ error: "Нэр буруу" }, { status: 400 });
    }

    const name = body.name.trim();
    const slug = `category-${crypto.randomUUID()}`;

    await connectDB();

    const category = await Category.create({
      name,
      slug,
      image: typeof body.image === "string" ? body.image : "",
      order: Number.isInteger(body.order) ? body.order : 0,
      active: true,
    });

    return NextResponse.json(category, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Ангилал нэмэгдсэнгүй" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();

    if (!mongoose.isValidObjectId(body.id) || !validName(body.name)) {
      return NextResponse.json({ error: "Мэдээлэл буруу" }, { status: 400 });
    }

    await connectDB();

    const category = await Category.findByIdAndUpdate(
      body.id,
      {
        $set: {
          name: body.name.trim(),
          image: typeof body.image === "string" ? body.image : "",
          order: Number.isInteger(body.order) ? body.order : 0,
          active: body.active === true,
        },
      },
      { new: true, runValidators: true }
    );

    if (!category) {
      return NextResponse.json({ error: "Олдсонгүй" }, { status: 404 });
    }

    return NextResponse.json(category);
  } catch {
    return NextResponse.json({ error: "Засахад алдаа гарлаа" }, { status: 500 });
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

  const count = await Product.countDocuments({ categoryId: id });

  if (count > 0) {
    return NextResponse.json(
      { error: "Энэ ангилалд бараа байгаа тул устгах боломжгүй" },
      { status: 409 }
    );
  }

  await Category.findByIdAndDelete(id);

  return NextResponse.json({ success: true });
}
