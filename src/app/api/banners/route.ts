// import { NextRequest, NextResponse } from "next/server";

// import { connectDB } from "@/src/lib/mongodb";
// import Banner from "@/src/models/Banner";

// export const dynamic = "force-dynamic";

// /* =========================================================
//    GET - PUBLIC ACTIVE BANNERS
// ========================================================= */

// export async function GET() {
//   try {
//     await connectDB();

//     const banners = await Banner.find({
//       active: true,
//     })
//       .sort({
//         order: 1,
//         createdAt: -1,
//       })
//       .lean();

//     return NextResponse.json(banners, {
//       status: 200,
//       headers: {
//         "Cache-Control": "no-store",
//       },
//     });
//   } catch (error) {
//     console.error("GET banners error:", error);

//     return NextResponse.json(
//       {
//         message: "Banner авахад алдаа гарлаа",
//       },
//       {
//         status: 500,
//       },
//     );
//   }
// }

// /* =========================================================
//    POST - CREATE
// ========================================================= */

// export async function POST(req: NextRequest) {
//   try {
//     await connectDB();

//     const body = await req.json();

//     const {
//       image,
//       title = "",
//       link = "",
//       active = true,
//       order = 0,
//     } = body;

//     if (!image?.trim()) {
//       return NextResponse.json(
//         {
//           message: "Banner зураг шаардлагатай",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     const banner = await Banner.create({
//       image: image.trim(),
//       title: title?.trim() || "",
//       link: link?.trim() || "",
//       active: Boolean(active),
//       order: Number(order) || 0,
//     });

//     return NextResponse.json(banner, {
//       status: 201,
//     });
//   } catch (error) {
//     console.error("POST banner error:", error);

//     return NextResponse.json(
//       {
//         message: "Banner нэмэхэд алдаа гарлаа",
//       },
//       {
//         status: 500,
//       },
//     );
//   }
// }

// /* =========================================================
//    PATCH - UPDATE
// ========================================================= */

// export async function PATCH(req: NextRequest) {
//   try {
//     await connectDB();

//     const body = await req.json();

//     const {
//       id,
//       image,
//       title,
//       link,
//       active,
//       order,
//     } = body;

//     if (!id) {
//       return NextResponse.json(
//         {
//           message: "ID шаардлагатай",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     const updateData: Record<string, unknown> = {};

//     if (typeof image === "string") {
//       updateData.image = image.trim();
//     }

//     if (typeof title === "string") {
//       updateData.title = title.trim();
//     }

//     if (typeof link === "string") {
//       updateData.link = link.trim();
//     }

//     if (typeof active === "boolean") {
//       updateData.active = active;
//     }

//     if (order !== undefined) {
//       updateData.order = Number(order) || 0;
//     }

//     const banner = await Banner.findByIdAndUpdate(
//       id,
//       {
//         $set: updateData,
//       },
//       {
//         new: true,
//       },
//     );

//     if (!banner) {
//       return NextResponse.json(
//         {
//           message: "Banner олдсонгүй",
//         },
//         {
//           status: 404,
//         },
//       );
//     }

//     return NextResponse.json(banner);
//   } catch (error) {
//     console.error("PATCH banner error:", error);

//     return NextResponse.json(
//       {
//         message: "Banner засахад алдаа гарлаа",
//       },
//       {
//         status: 500,
//       },
//     );
//   }
// }

// /* =========================================================
//    DELETE
// ========================================================= */

// export async function DELETE(req: NextRequest) {
//   try {
//     await connectDB();

//     const body = await req.json();

//     const { id } = body;

//     if (!id) {
//       return NextResponse.json(
//         {
//           message: "ID шаардлагатай",
//         },
//         {
//           status: 400,
//         },
//       );
//     }

//     const banner = await Banner.findByIdAndDelete(id);

//     if (!banner) {
//       return NextResponse.json(
//         {
//           message: "Banner олдсонгүй",
//         },
//         {
//           status: 404,
//         },
//       );
//     }

//     return NextResponse.json({
//       success: true,
//     });
//   } catch (error) {
//     console.error("DELETE banner error:", error);

//     return NextResponse.json(
//       {
//         message: "Banner устгахад алдаа гарлаа",
//       },
//       {
//         status: 500,
//       },
//     );
//   }
// }





import {
  NextRequest,
  NextResponse,
} from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import Banner from "@/src/models/Banner";
import { getCorsHeaders } from "@/src/lib/cors";

export const dynamic = "force-dynamic";

/* =========================================================
   OPTIONS - CORS PREFLIGHT
========================================================= */

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* =========================================================
   GET - PUBLIC ACTIVE BANNERS
========================================================= */

export async function GET(req: NextRequest) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const banners = await Banner.find({
      active: true,
    })
      .sort({
        order: 1,
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(banners, {
      status: 200,

      headers: {
        ...corsHeaders,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error(
      "GET banners error:",
      error,
    );

    return NextResponse.json(
      {
        message:
          "Banner авахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   POST - CREATE
========================================================= */

export async function POST(
  req: NextRequest,
) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const {
      image,
      title = "",
      link = "",
      active = true,
      order = 0,
    } = body;

    if (!image?.trim()) {
      return NextResponse.json(
        {
          message:
            "Banner зураг шаардлагатай",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const banner =
      await Banner.create({
        image: image.trim(),
        title:
          title?.trim() || "",
        link: link?.trim() || "",
        active: Boolean(active),
        order: Number(order) || 0,
      });

    return NextResponse.json(
      banner,
      {
        status: 201,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "POST banner error:",
      error,
    );

    return NextResponse.json(
      {
        message:
          "Banner нэмэхэд алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   PATCH - UPDATE
========================================================= */

export async function PATCH(
  req: NextRequest,
) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const {
      id,
      image,
      title,
      link,
      active,
      order,
    } = body;

    if (!id) {
      return NextResponse.json(
        {
          message: "ID шаардлагатай",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const updateData: Record<
      string,
      unknown
    > = {};

    if (typeof image === "string") {
      updateData.image =
        image.trim();
    }

    if (typeof title === "string") {
      updateData.title =
        title.trim();
    }

    if (typeof link === "string") {
      updateData.link =
        link.trim();
    }

    if (typeof active === "boolean") {
      updateData.active = active;
    }

    if (order !== undefined) {
      updateData.order =
        Number(order) || 0;
    }

    const banner =
      await Banner.findByIdAndUpdate(
        id,
        {
          $set: updateData,
        },
        {
          new: true,
        },
      );

    if (!banner) {
      return NextResponse.json(
        {
          message:
            "Banner олдсонгүй",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    return NextResponse.json(
      banner,
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "PATCH banner error:",
      error,
    );

    return NextResponse.json(
      {
        message:
          "Banner засахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   DELETE
========================================================= */

export async function DELETE(
  req: NextRequest,
) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const { id } = body;

    if (!id) {
      return NextResponse.json(
        {
          message: "ID шаардлагатай",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const banner =
      await Banner.findByIdAndDelete(
        id,
      );

    if (!banner) {
      return NextResponse.json(
        {
          message:
            "Banner олдсонгүй",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "DELETE banner error:",
      error,
    );

    return NextResponse.json(
      {
        message:
          "Banner устгахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}