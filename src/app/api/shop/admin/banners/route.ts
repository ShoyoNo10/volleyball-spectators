
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import Banner from "@/src/models/shop/Banner";
import Product from "@/src/models/shop/Product";
import { isShopAdmin } from "@/src/lib/shop/auth";
import { canManageShop } from "@/src/lib/shop/adminRequest";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseBanner(body: Record<string, unknown>) {
  const title =
    typeof body.title === "string"
      ? body.title.trim()
      : "";

  const subtitle =
    typeof body.subtitle === "string"
      ? body.subtitle.trim()
      : "";

  const buttonText =
    typeof body.buttonText === "string"
      ? body.buttonText.trim()
      : "Бараа үзэх";

  const image =
    typeof body.image === "string"
      ? body.image.trim()
      : "";

  const productId =
    typeof body.productId === "string"
      ? body.productId.trim()
      : "";

  const sortOrder = body.sortOrder ?? 0;

  if (
    !title ||
    title.length > 120 ||
    subtitle.length > 240 ||
    !buttonText ||
    buttonText.length > 40 ||
    !mongoose.isValidObjectId(productId) ||
    !Number.isSafeInteger(sortOrder) ||
    (sortOrder as number) < 0
  ) {
    throw new Error("Баннерын мэдээлэл буруу байна");
  }

  const publicUrl = process.env.R2_PUBLIC_URL;

  if (
    !publicUrl ||
    !image.startsWith(
     `${publicUrl.replace(/\/$/, "")}/shop/products/`
    )
  ) {
    throw new Error("Эхлээд баннерын зургаа upload хийнэ үү");
  }

  return {
    title,
    subtitle,
    buttonText,
    image,
    productId,
    sortOrder: Number(sortOrder),
    active: body.active !== false,
  };
}

export async function GET() {
  if (!(await isShopAdmin())) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    await connectDB();

    const banners = await Banner.find()
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    return NextResponse.json(banners, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("ADMIN BANNERS GET:", error);

    return NextResponse.json(
      { error: "Баннер татаж чадсангүй" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const data = parseBanner(await req.json());

    await connectDB();

    const product = await Product.exists({
      _id: data.productId,
      active: true,
    });

    if (!product) {
      return NextResponse.json(
        { error: "Холбох бараа олдсонгүй" },
        { status: 404 }
      );
    }

    const banner = await Banner.create(data);

    return NextResponse.json(banner, {
      status: 201,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Баннер нэмэхэд алдаа гарлаа",
      },
      { status: 400 }
    );
  }
}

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

    const data = parseBanner(body);

    await connectDB();

    const product = await Product.exists({
      _id: data.productId,
      active: true,
    });

    if (!product) {
      return NextResponse.json(
        { error: "Холбох бараа олдсонгүй" },
        { status: 404 }
      );
    }

    const banner = await Banner.findByIdAndUpdate(
      body.id,
      { $set: data },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!banner) {
      return NextResponse.json(
        { error: "Баннер олдсонгүй" },
        { status: 404 }
      );
    }

    return NextResponse.json(banner);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Баннер засахад алдаа гарлаа",
      },
      { status: 400 }
    );
  }
}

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

  try {
    await connectDB();

    const banner = await Banner.findByIdAndDelete(id);

    if (!banner) {
      return NextResponse.json(
        { error: "Баннер олдсонгүй" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("ADMIN BANNERS DELETE:", error);

    return NextResponse.json(
      { error: "Баннер устгаж чадсангүй" },
      { status: 500 }
    );
  }
}
