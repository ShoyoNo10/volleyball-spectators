
import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Brand from "@/src/models/shop/Brand";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    const brands = await Brand.find({
      active: true,
    })
      .select("name slug image")
      .sort({ sortOrder: 1, name: 1 })
      .limit(100)
      .lean();

    return NextResponse.json(brands, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("SHOP BRANDS:", error);

    return NextResponse.json(
      { error: "Брэндүүдийг татахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}
