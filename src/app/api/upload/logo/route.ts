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
//         format: "jpg",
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

//     // ✅ Photoshop/ICC/CMYK, EXIF rotate, хэт том хэмжээний асуудлыг дарна
//     const normalizedJpeg = await sharp(input, { failOnError: false })
//       .rotate()
//       .resize({
//         width: 1920,
//         height: 1080,
//         fit: "inside",
//         withoutEnlargement: true,
//       })
//       .toColorspace("srgb")
//       .jpeg({ quality: 82, mozjpeg: true })
//       .toBuffer();

//     const result = await uploadToCloudinary(normalizedJpeg);

//     return NextResponse.json({ url: result.secure_url });
//   } catch (e: unknown) {
//     return NextResponse.json(
//       { error: "Upload failed", details: errMsg(e) },
//       { status: 500 }
//     );
//   }
// }


import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import sharp from "sharp";
import type { UploadApiResponse, UploadApiErrorResponse } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : String(e);
}

function uploadToCloudinary(buffer: Buffer): Promise<UploadApiResponse> {
  return new Promise<UploadApiResponse>((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "vnl-logos",
        resource_type: "image",
        format: "png",
      },
      (error: UploadApiErrorResponse | undefined, result?: UploadApiResponse) => {
        if (error) return reject(error);
        if (!result) return reject(new Error("Cloudinary: no result"));
        resolve(result);
      }
    );

    stream.end(buffer);
  });
}

export async function POST(req: Request) {
  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file" }, { status: 400 });
    }

    const input = Buffer.from(await file.arrayBuffer());

    const normalizedPng = await sharp(input, { failOnError: false })
      .rotate()
      .resize({
        width: 1920,
        height: 1080,
        fit: "inside",
        withoutEnlargement: true,
      })
      .toColorspace("srgb")
      .png()
      .toBuffer();

    const result = await uploadToCloudinary(normalizedPng);

    return NextResponse.json({ url: result.secure_url });
  } catch (e: unknown) {
    return NextResponse.json(
      { error: "Upload failed", details: errMsg(e) },
      { status: 500 }
    );
  }
}