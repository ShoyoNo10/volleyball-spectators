// import { NextResponse } from "next/server";
// import { PutObjectCommand } from "@aws-sdk/client-s3";
// import { connectDB } from "@/src/lib/mongodb";
// import GamePhoto from "@/src/models/GamePhoto";
// import { r2 } from "@/src/lib/r2";

// export async function GET(req: Request) {
//   try {
//     await connectDB();

//     const { searchParams } = new URL(req.url);
//     const gameId = searchParams.get("gameId");

//     if (!gameId) {
//       return NextResponse.json([]);
//     }

//     const photos = await GamePhoto.find({ gameId })
//       .sort({ order: 1, createdAt: -1 })
//       .lean();

//     return NextResponse.json(photos);
//   } catch (err) {
//     console.error("GET GAME PHOTOS ERROR:", err);
//     return NextResponse.json(
//       { error: "Зураг авахад алдаа гарлаа" },
//       { status: 500 }
//     );
//   }
// }

// export async function POST(req: Request) {
//   try {
//     await connectDB();

//     const formData = await req.formData();
//     const gameId = formData.get("gameId") as string;
//     const files = formData.getAll("images") as File[];

//     if (!gameId) {
//       return NextResponse.json(
//         { error: "gameId байхгүй байна" },
//         { status: 400 }
//       );
//     }

//     if (!files || files.length === 0) {
//       return NextResponse.json(
//         { error: "Зураг сонгоогүй байна" },
//         { status: 400 }
//       );
//     }

//     const createdPhotos = [];

//     for (let i = 0; i < files.length; i++) {
//       const file = files[i];

//       if (!file.type.startsWith("image/")) continue;

//       const buffer = Buffer.from(await file.arrayBuffer());
//       const ext = file.name.split(".").pop() || "jpg";

//       const key = `game-photos/${Date.now()}-${crypto.randomUUID()}.${ext}`;

//       await r2.send(
//         new PutObjectCommand({
//           Bucket: process.env.R2_BUCKET!,
//           Key: key,
//           Body: buffer,
//           ContentType: file.type,
//         })
//       );

//       const imageUrl = `${process.env.R2_PUBLIC_URL}/${key}`;

//       const photo = await GamePhoto.create({
//         gameId,
//         imageUrl,
//         publicId: key,
//         order: i,
//       });

//       createdPhotos.push(photo);
//     }

//     return NextResponse.json({
//       ok: true,
//       photos: createdPhotos,
//     });
//   } catch (err) {
//     console.error("UPLOAD GAME PHOTOS ERROR:", err);
//     return NextResponse.json(
//       { error: "Зураг upload хийхэд алдаа гарлаа" },
//       { status: 500 }
//     );
//   }
// }








import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";

import { connectDB } from "@/src/lib/mongodb";
import GamePhoto from "@/src/models/GamePhoto";
import { r2 } from "@/src/lib/r2";
import { getCorsHeaders } from "@/src/lib/cors";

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
   GET
========================================================= */

export async function GET(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const gameId = searchParams.get("gameId");

    if (!gameId) {
      return NextResponse.json([], {
        status: 200,
        headers: corsHeaders,
      });
    }

    const photos = await GamePhoto.find({
      gameId,
    })
      .sort({
        order: 1,
        createdAt: -1,
      })
      .lean();

    return NextResponse.json(photos, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err) {
    console.error(
      "GET GAME PHOTOS ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error: "Зураг авахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   POST
========================================================= */

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const formData = await req.formData();

    const gameId = formData.get(
      "gameId",
    ) as string;

    const files = formData.getAll(
      "images",
    ) as File[];

    if (!gameId) {
      return NextResponse.json(
        {
          error: "gameId байхгүй байна",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    if (!files || files.length === 0) {
      return NextResponse.json(
        {
          error: "Зураг сонгоогүй байна",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const createdPhotos = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (!file.type.startsWith("image/")) {
        continue;
      }

      const buffer = Buffer.from(
        await file.arrayBuffer(),
      );

      const ext =
        file.name.split(".").pop() || "jpg";

      const key =
        `game-photos/${Date.now()}-${crypto.randomUUID()}.${ext}`;

      await r2.send(
        new PutObjectCommand({
          Bucket: process.env.R2_BUCKET!,
          Key: key,
          Body: buffer,
          ContentType: file.type,
        }),
      );

      const imageUrl =
        `${process.env.R2_PUBLIC_URL}/${key}`;

      const photo = await GamePhoto.create({
        gameId,
        imageUrl,
        publicId: key,
        order: i,
      });

      createdPhotos.push(photo);
    }

    return NextResponse.json(
      {
        ok: true,
        photos: createdPhotos,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (err) {
    console.error(
      "UPLOAD GAME PHOTOS ERROR:",
      err,
    );

    return NextResponse.json(
      {
        error:
          "Зураг upload хийхэд алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}