// import { NextResponse } from "next/server";
// import cloudinary from "@/src/lib/cloudinary";

// export async function POST(req: Request) {
//   const data = await req.formData();
//   const file = data.get("file") as File;

//   const bytes = await file.arrayBuffer();
//   const buffer = Buffer.from(bytes);

//   const upload = await new Promise((resolve, reject) => {
//     cloudinary.uploader
//       .upload_stream({}, (err, result) => {
//         if (err) reject(err);
//         resolve(result);
//       })
//       .end(buffer);
//   });

//   return NextResponse.json(upload);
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