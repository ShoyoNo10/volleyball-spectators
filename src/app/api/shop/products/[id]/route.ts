
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/src/lib/mongodb";
import Product from "@/src/models/shop/Product";
import "@/src/models/shop/Category";

export const dynamic = "force-dynamic";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { error: "Invalid product ID" },
        { status: 400 }
      );
    }

    await connectDB();

    const product = await Product.findOne({
      _id: id,
      active: true,
    })
      .populate("categoryId", "name slug")
      .lean();

    if (!product) {
      return NextResponse.json(
        { error: "Бараа олдсонгүй" },
        { status: 404 }
      );
    }

    return NextResponse.json(product, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("SHOP PRODUCT DETAIL:", error);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
