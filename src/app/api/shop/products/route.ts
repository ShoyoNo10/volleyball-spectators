
// import { NextRequest, NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import Product from "@/src/models/shop/Product";
// import "@/src/models/shop/Category";

// export const dynamic = "force-dynamic";

// export async function GET(req: NextRequest) {
//   try {
//     await connectDB();

//     const search = req.nextUrl.searchParams.get("search")?.trim() || "";
//     const category = req.nextUrl.searchParams.get("category") || "";

//     const filter: Record<string, unknown> = {
//       active: true,
//     };

//     if (search) {
//       filter.$text = { $search: search };
//     }

//     if (category && /^[a-f\d]{24}$/i.test(category)) {
//       filter.categoryId = category;
//     }

//     const products = await Product.find(filter)
//       .populate("categoryId", "name slug")
//       .sort({ createdAt: -1 })
//       .limit(100)
//       .lean();

//     return NextResponse.json(products, {
//       headers: { "Cache-Control": "no-store" },
//     });
//   } catch (error) {
//     console.error("SHOP PRODUCTS:", error);
//     return NextResponse.json(
//       { error: "Бараа татахад алдаа гарлаа" },
//       { status: 500 }
//     );
//   }
// }






import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Product from "@/src/models/shop/Product";
import "@/src/models/shop/Category";
import "@/src/models/shop/Brand";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const search =
      req.nextUrl.searchParams.get("search")?.trim() || "";

    const category =
      req.nextUrl.searchParams.get("category") || "";

    const brand =
      req.nextUrl.searchParams.get("brand") || "";

    const filter: Record<string, unknown> = {
      active: true,
    };

    if (search) {
      filter.$text = { $search: search };
    }

    if (category) {
      if (!/^[a-f\d]{24}$/i.test(category)) {
        return NextResponse.json([]);
      }

      filter.categoryId = category;
    }

    if (brand) {
      if (!/^[a-f\d]{24}$/i.test(brand)) {
        return NextResponse.json([]);
      }

      filter.brandId = brand;
    }

    const products = await Product.find(filter)
      .populate("categoryId", "name slug")
      .populate("brandId", "name slug image")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json(products, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("SHOP PRODUCTS:", error);

    return NextResponse.json(
      { error: "Бараа татахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}
