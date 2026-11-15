
import { NextRequest, NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { randomUUID } from "node:crypto";
import { r2 } from "@/src/lib/r2";
import { canManageShop } from "@/src/lib/shop/adminRequest";

export const runtime = "nodejs";

const types: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

export async function POST(req: NextRequest) {
  if (!(await canManageShop(req))) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const form = await req.formData();
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Зураг сонгоно уу" },
        { status: 400 }
      );
    }

    const ext = types[file.type];

    if (!ext || file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { error: "Зөвхөн 8MB хүртэлх зураг зөвшөөрнө" },
        { status: 400 }
      );
    }

    const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());

    const jpg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
    const png = header[0] === 137 && header[1] === 80 &&
      header[2] === 78 && header[3] === 71;
    const webp = String.fromCharCode(...header.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...header.slice(8, 12)) === "WEBP";
    const avif = String.fromCharCode(...header.slice(4, 12)).includes("ftypavif");

    if (
      !(file.type === "image/jpeg" && jpg) &&
      !(file.type === "image/png" && png) &&
      !(file.type === "image/webp" && webp) &&
      !(file.type === "image/avif" && avif)
    ) {
      return NextResponse.json(
        { error: "Зургийн формат буруу" },
        { status: 400 }
      );
    }

    const key = `shop/products/${randomUUID()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    await r2.send(
      new PutObjectCommand({
        Bucket: process.env.R2_BUCKET!,
        Key: key,
        Body: buffer,
        ContentType: file.type,
      })
    );

    return NextResponse.json({
      url: `${process.env.R2_PUBLIC_URL!.replace(/\/$/, "")}/${key}`,
    });
  } catch (error) {
    console.error("SHOP UPLOAD:", error);

    return NextResponse.json(
      { error: "Зураг upload хийхэд алдаа гарлаа" },
      { status: 500 }
    );
  }
}
