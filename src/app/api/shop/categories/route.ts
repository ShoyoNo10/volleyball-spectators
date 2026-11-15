
import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Category from "@/src/models/shop/Category";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    const categories = await Category.find({ active: true })
      .sort({ order: 1, name: 1 })
      .lean();

    return NextResponse.json(categories, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("SHOP CATEGORIES:", error);
    return NextResponse.json(
      { error: "Ангилал татахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}
