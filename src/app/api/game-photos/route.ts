// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import GamePhoto from "@/src/models/GamePhoto";
// import { v2 as cloudinary } from "cloudinary";

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
//   api_key: process.env.CLOUDINARY_API_KEY!,
//   api_secret: process.env.CLOUDINARY_API_SECRET!,
// });

// function uploadToCloudinary(buffer: Buffer): Promise<{
//   secure_url: string;
//   public_id: string;
// }> {
//   return new Promise((resolve, reject) => {
//     cloudinary.uploader
//       .upload_stream(
//         {
//           folder: "game-photos",
//           resource_type: "image",
//         },
//         (error, result) => {
//           if (error || !result) return reject(error);
//           resolve({
//             secure_url: result.secure_url,
//             public_id: result.public_id,
//           });
//         }
//       )
//       .end(buffer);
//   });
// }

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
//     return NextResponse.json({ error: "Зураг авахад алдаа гарлаа" }, { status: 500 });
//   }
// }

// export async function POST(req: Request) {
//   try {
//     await connectDB();

//     const formData = await req.formData();

//     const gameId = formData.get("gameId") as string;
//     const files = formData.getAll("images") as File[];

//     if (!gameId) {
//       return NextResponse.json({ error: "gameId байхгүй байна" }, { status: 400 });
//     }

//     if (!files || files.length === 0) {
//       return NextResponse.json({ error: "Зураг сонгоогүй байна" }, { status: 400 });
//     }

//     const createdPhotos = [];

//     for (let i = 0; i < files.length; i++) {
//       const file = files[i];

//       if (!file.type.startsWith("image/")) continue;

//       const arrayBuffer = await file.arrayBuffer();
//       const buffer = Buffer.from(arrayBuffer);

//       const uploaded = await uploadToCloudinary(buffer);

//       const photo = await GamePhoto.create({
//         gameId,
//         imageUrl: uploaded.secure_url,
//         publicId: uploaded.public_id,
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
//     return NextResponse.json({ error: "Зураг upload хийхэд алдаа гарлаа" }, { status: 500 });
//   }
// }




import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { connectDB } from "@/src/lib/mongodb";
import GamePhoto from "@/src/models/GamePhoto";
import { r2 } from "@/src/lib/r2";

export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const gameId = searchParams.get("gameId");

    if (!gameId) {
      return NextResponse.json([]);
    }

    const photos = await GamePhoto.find({ gameId })
      .sort({ order: 1, createdAt: -1 })
      .lean();

    return NextResponse.json(photos);
  } catch (err) {
    console.error("GET GAME PHOTOS ERROR:", err);
    return NextResponse.json(
      { error: "Зураг авахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await connectDB();

    const formData = await req.formData();
    const gameId = formData.get("gameId") as string;
    const files = formData.getAll("images") as File[];

    if (!gameId) {
      return NextResponse.json(
        { error: "gameId байхгүй байна" },
        { status: 400 }
      );
    }

    if (!files || files.length === 0) {
      return NextResponse.json(
        { error: "Зураг сонгоогүй байна" },
        { status: 400 }
      );
    }

    const createdPhotos = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];

      if (!file.type.startsWith("image/")) continue;

      const buffer = Buffer.from(await file.arrayBuffer());
      const ext = file.name.split(".").pop() || "jpg";

      const key = `game-photos/${Date.now()}-${crypto.randomUUID()}.${ext}`;

      await r2.send(
        new PutObjectCommand({
          Bucket: process.env.R2_BUCKET!,
          Key: key,
          Body: buffer,
          ContentType: file.type,
        })
      );

      const imageUrl = `${process.env.R2_PUBLIC_URL}/${key}`;

      const photo = await GamePhoto.create({
        gameId,
        imageUrl,
        publicId: key,
        order: i,
      });

      createdPhotos.push(photo);
    }

    return NextResponse.json({
      ok: true,
      photos: createdPhotos,
    });
  } catch (err) {
    console.error("UPLOAD GAME PHOTOS ERROR:", err);
    return NextResponse.json(
      { error: "Зураг upload хийхэд алдаа гарлаа" },
      { status: 500 }
    );
  }
}