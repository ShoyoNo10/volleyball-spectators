// import { NextResponse } from "next/server";
// import { DeleteObjectCommand } from "@aws-sdk/client-s3";
// import { connectDB } from "@/src/lib/mongodb";
// import GamePhoto from "@/src/models/GamePhoto";
// import { r2 } from "@/src/lib/r2";

// export async function DELETE(
//   req: Request,
//   { params }: { params: Promise<{ id: string }> }
// ) {
//   try {
//     await connectDB();

//     const { id } = await params;
//     const photo = await GamePhoto.findById(id);

//     if (!photo) {
//       return NextResponse.json(
//         { error: "Зураг олдсонгүй" },
//         { status: 404 }
//       );
//     }

//     if (photo.publicId) {
//       try {
//         await r2.send(
//           new DeleteObjectCommand({
//             Bucket: process.env.R2_BUCKET!,
//             Key: photo.publicId,
//           })
//         );
//       } catch (err) {
//         console.warn("R2 delete skipped:", err);
//       }
//     }

//     await GamePhoto.findByIdAndDelete(id);

//     return NextResponse.json({ ok: true });
//   } catch (err) {
//     console.error("DELETE GAME PHOTO ERROR:", err);
//     return NextResponse.json(
//       { error: "Зураг устгахад алдаа гарлаа" },
//       { status: 500 }
//     );
//   }
// }








import { NextResponse } from "next/server";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";

import { connectDB } from "@/src/lib/mongodb";
import GamePhoto from "@/src/models/GamePhoto";
import { r2 } from "@/src/lib/r2";
import { getCorsHeaders } from "@/src/lib/cors";

type Context = {
  params: Promise<{
    id: string;
  }>;
};

/* =========================================================
   OPTIONS — CORS
========================================================= */

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* =========================================================
   DELETE
========================================================= */

export async function DELETE(
  req: Request,
  { params }: Context,
) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { id } = await params;

    const photo =
      await GamePhoto.findById(id);

    if (!photo) {
      return NextResponse.json(
        {
          error: "Зураг олдсонгүй",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    /* ================= R2 DELETE ================= */

    if (photo.publicId) {
      try {
        await r2.send(
          new DeleteObjectCommand({
            Bucket: process.env.R2_BUCKET!,
            Key: photo.publicId,
          }),
        );
      } catch (err) {
        console.warn(
          "R2 delete skipped:",
          err,
        );
      }
    }

    /* ================= DB DELETE ================= */

    await GamePhoto.findByIdAndDelete(id);

    return NextResponse.json(
      {
        ok: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (err) {
    console.error(
      "DELETE GAME PHOTO ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error:
          "Зураг устгахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}