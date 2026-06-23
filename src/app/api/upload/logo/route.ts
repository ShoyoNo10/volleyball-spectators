// import { NextResponse } from "next/server";
// import { v2 as cloudinary } from "cloudinary";
// import sharp from "sharp";
// import type { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
//   api_key: process.env.CLOUDINARY_API_KEY!,
//   api_secret: process.env.CLOUDINARY_API_SECRET!,
// });

// function errMsg(e: unknown): string {
//   return e instanceof Error ? e.message : String(e);
// }

// function uploadToCloudinary(buffer: Buffer): Promise<UploadApiResponse> {
//   return new Promise<UploadApiResponse>((resolve, reject) => {
//     const stream = cloudinary.uploader.upload_stream(
//       {
//         folder: "vnl-logos",
//         resource_type: "image",
//         format: "png",
//       },
//       (error: UploadApiErrorResponse | undefined, result?: UploadApiResponse) => {
//         if (error) return reject(error);
//         if (!result) return reject(new Error("Cloudinary: no result"));
//         resolve(result);
//       }
//     );

//     stream.end(buffer);
//   });
// }

// export async function POST(req: Request) {
//   try {
//     const form = await req.formData();
//     const file = form.get("file");

//     if (!(file instanceof File)) {
//       return NextResponse.json({ error: "No file" }, { status: 400 });
//     }

//     const input = Buffer.from(await file.arrayBuffer());

//     const normalizedPng = await sharp(input, { failOnError: false })
//       .rotate()
//       .resize({
//         width: 1920,
//         height: 1080,
//         fit: "inside",
//         withoutEnlargement: true,
//       })
//       .toColorspace("srgb")
//       .png()
//       .toBuffer();

//     const result = await uploadToCloudinary(normalizedPng);

//     return NextResponse.json({ url: result.secure_url });
//   } catch (e: unknown) {
//     return NextResponse.json(
//       { error: "Upload failed", details: errMsg(e) },
//       { status: 500 }
//     );
//   }
// }

import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { r2 } from "@/src/lib/r2";

export async function POST(req: Request) {
  const formData = await req.formData();
  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json(
      { error: "No file uploaded" },
      { status: 400 }
    );
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const ext = file.name.split(".").pop() || "jpg";
  const key = `uploads/${Date.now()}-${crypto.randomUUID()}.${ext}`;

  await r2.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET!,
      Key: key,
      Body: buffer,
      ContentType: file.type,
    })
  );

  return NextResponse.json({
    url: `${process.env.R2_PUBLIC_URL}/${key}`,
  });
}