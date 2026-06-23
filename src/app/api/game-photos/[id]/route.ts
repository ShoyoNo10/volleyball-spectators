// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import GamePhoto from "@/src/models/GamePhoto";
// import { v2 as cloudinary } from "cloudinary";

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
//   api_key: process.env.CLOUDINARY_API_KEY!,
//   api_secret: process.env.CLOUDINARY_API_SECRET!,
// });

// export async function DELETE(
//   req: Request,
//   { params }: { params: Promise<{ id: string }> }
// ) {
//   try {
//     await connectDB();

//     const { id } = await params;

//     const photo = await GamePhoto.findById(id);

//     if (!photo) {
//       return NextResponse.json({ error: "Зураг олдсонгүй" }, { status: 404 });
//     }

//     if (photo.publicId) {
//       await cloudinary.uploader.destroy(photo.publicId);
//     }

//     await GamePhoto.findByIdAndDelete(id);

//     return NextResponse.json({ ok: true });
//   } catch (err) {
//     console.error("DELETE GAME PHOTO ERROR:", err);
//     return NextResponse.json({ error: "Зураг устгахад алдаа гарлаа" }, { status: 500 });
//   }
// }




import { NextResponse } from "next/server";
import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { connectDB } from "@/src/lib/mongodb";
import GamePhoto from "@/src/models/GamePhoto";
import { r2 } from "@/src/lib/r2";

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const { id } = await params;
    const photo = await GamePhoto.findById(id);

    if (!photo) {
      return NextResponse.json(
        { error: "Зураг олдсонгүй" },
        { status: 404 }
      );
    }

    if (photo.publicId) {
      try {
        await r2.send(
          new DeleteObjectCommand({
            Bucket: process.env.R2_BUCKET!,
            Key: photo.publicId,
          })
        );
      } catch (err) {
        console.warn("R2 delete skipped:", err);
      }
    }

    await GamePhoto.findByIdAndDelete(id);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE GAME PHOTO ERROR:", err);
    return NextResponse.json(
      { error: "Зураг устгахад алдаа гарлаа" },
      { status: 500 }
    );
  }
}