import { NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import Banner from "@/src/models/Banner";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectDB();

    const banners = await Banner.find({})
      .sort({
        order: 1,
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(banners, {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Admin banner error:", error);

    return NextResponse.json(
      {
        message: "Banner авахад алдаа гарлаа",
      },
      {
        status: 500,
      },
    );
  }
}