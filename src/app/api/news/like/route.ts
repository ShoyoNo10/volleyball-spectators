// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import News from "@/src/models/News";
// import mongoose from "mongoose";

// export async function POST(req: Request) {
//   try {
//     await connectDB();

// const { id, liked } = await req.json();

//     // 🔥 ID шалгалт
//     if (!id || !mongoose.Types.ObjectId.isValid(id)) {
//       return NextResponse.json(
//         { error: "Invalid news id" },
//         { status: 400 }
//       );
//     }

// const updated = await News.findByIdAndUpdate(
//   id,
//   { $inc: { likes: liked ? 1 : -1 } },
//   { new: true }
// );

//     if (!updated) {
//       return NextResponse.json(
//         { error: "News not found" },
//         { status: 404 }
//       );
//     }

//     return NextResponse.json({
//       likes: updated.likes,
//     });
//   } catch (err) {
//     console.error("LIKE API ERROR:", err);
//     return NextResponse.json(
//       { error: "Server error" },
//       { status: 500 }
//     );
//   }
// }





import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import News from "@/src/models/News";
import { getCorsHeaders } from "@/src/lib/cors";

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
   POST - LIKE / UNLIKE
========================================================= */

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { id, liked } =
      await req.json();

    if (
      !id ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      return NextResponse.json(
        {
          error: "Invalid news id",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const updated =
      await News.findByIdAndUpdate(
        id,
        {
          $inc: {
            likes: liked ? 1 : -1,
          },
        },
        {
          new: true,
        },
      );

    if (!updated) {
      return NextResponse.json(
        {
          error: "News not found",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    return NextResponse.json(
      {
        likes: updated.likes,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (err) {
    console.error(
      "LIKE API ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error: "Server error",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}