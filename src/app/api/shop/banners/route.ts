
import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Banner from "@/src/models/shop/Banner";
import Product from "@/src/models/shop/Product";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    const banners = await Banner.find({
      active: true,
    })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();

    const ids = banners.map((b) => b.productId);

    const products = await Product.find({
      _id: { $in: ids },
      active: true,
    })
      .select("_id")
      .lean();

    const available = new Set(
      products.map((p) => String(p._id))
    );

    return NextResponse.json(
      banners.filter((b) =>
        available.has(String(b.productId))
      ),
      {
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  } catch (error) {
    console.error("BANNERS GET:", error);

    return NextResponse.json(
      { error: "Баннер ачаалж чадсангүй" },
      { status: 500 }
    );
  }
}
