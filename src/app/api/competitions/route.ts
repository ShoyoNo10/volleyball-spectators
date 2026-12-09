// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import Competition from "@/src/models/Competition";
// import { getCorsHeaders } from "@/src/lib/cors";

// type Category = "international" | "leagues";

// function validCategory(value: unknown): Category {
//   return value === "leagues" ? "leagues" : "international";
// }

// function jsonWithCors(req: Request, data: unknown, status = 200) {
//   return NextResponse.json(data, {
//     status,
//     headers: getCorsHeaders(req.headers.get("origin")),
//   });
// }

// export async function OPTIONS(req: Request) {
//   return new NextResponse(null, {
//     status: 204,
//     headers: getCorsHeaders(req.headers.get("origin")),
//   });
// }

// export async function GET(req: Request) {
//   await connectDB();

//   const data = await Competition.find().sort({
//     order: 1,
//     createdAt: 1,
//   });

//   return jsonWithCors(req, data);
// }

// export async function POST(req: Request) {
//   await connectDB();

//   const body = await req.json();

//   const created = await Competition.create({
//     ...body,
//     category: validCategory(body.category),
//   });

//   return jsonWithCors(req, created);
// }

// export async function PATCH(req: Request) {
//   await connectDB();

//   const { id, name, logo, category } = await req.json();

//   if (!id) {
//     return jsonWithCors(req, { error: "ID шаардлагатай" }, 400);
//   }

//   await Competition.findByIdAndUpdate(id, {
//     ...(name !== undefined && { name }),
//     ...(logo !== undefined && { logo }),
//     ...(category !== undefined && {
//       category: validCategory(category),
//     }),
//   });

//   return jsonWithCors(req, { success: true });
// }

// export async function PUT(req: Request) {
//   await connectDB();

//   const { items } = await req.json();

//   const updates = items.map((id: string, index: number) =>
//     Competition.findByIdAndUpdate(id, { order: index })
//   );

//   await Promise.all(updates);

//   return jsonWithCors(req, { success: true });
// }

// export async function DELETE(req: Request) {
//   await connectDB();

//   const { id } = await req.json();

//   await Competition.findByIdAndDelete(id);

//   return jsonWithCors(req, { success: true });
// }

import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import Competition from "@/src/models/Competition";
import { getCorsHeaders } from "@/src/lib/cors";
import mongoose from "mongoose";

export const dynamic = "force-dynamic";

type Category = "international" | "leagues";

function validCategory(value: unknown): Category {
  return value === "leagues" ? "leagues" : "international";
}

function validOrder(value: unknown): boolean {
  if (typeof value !== "number") return false;

  return Number.isInteger(value) && value >= 1 && value <= 999999;
}

function normalizeOrder(value: unknown): number {
  return validOrder(value) ? Number(value) : 999;
}

function jsonWithCors(req: Request, data: unknown, status = 200) {
  const headers = new Headers(getCorsHeaders(req.headers.get("origin")));

  headers.set("Cache-Control", "no-store");

  return NextResponse.json(data, {
    status,
    headers,
  });
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req.headers.get("origin")),
  });
}

export async function GET(req: Request) {
  await connectDB();

  const data = await Competition.find().sort({ createdAt: 1, _id: 1 }).lean();

  const sorted = data
    .map((item) => ({
      ...item,
      category: validCategory(item.category),
      order: normalizeOrder(item.order),
    }))
    .sort((a, b) => a.order - b.order);

  return jsonWithCors(req, sorted);
}

export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();

  if (typeof body.name !== "string" || !body.name.trim()) {
    return jsonWithCors(req, { error: "Нэр шаардлагатай" }, 400);
  }

  if (body.order !== undefined && !validOrder(body.order)) {
    return jsonWithCors(req, { error: "Дарааллын дугаар буруу байна" }, 400);
  }

  const created = await Competition.create({
    name: body.name.trim(),
    logo: body.logo || "",
    category: validCategory(body.category),
    order: normalizeOrder(body.order),
  });

  return jsonWithCors(req, created);
}

export async function PATCH(req: Request) {
  await connectDB();

  const { id, name, logo, category, order } = await req.json();

  if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
    return jsonWithCors(req, { error: "ID буруу байна" }, 400);
  }

  if (order !== undefined && !validOrder(order)) {
    return jsonWithCors(req, { error: "Дарааллын дугаар буруу байна" }, 400);
  }

  if (name !== undefined && (typeof name !== "string" || !name.trim())) {
    return jsonWithCors(req, { error: "Нэр хоосон байна" }, 400);
  }

  const updated = await Competition.findByIdAndUpdate(
    id,
    {
      ...(name !== undefined && {
        name: name.trim(),
      }),

      ...(logo !== undefined && { logo }),

      ...(category !== undefined && {
        category: validCategory(category),
      }),

      ...(order !== undefined && { order }),
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!updated) {
    return jsonWithCors(req, { error: "Тэмцээн олдсонгүй" }, 404);
  }

  return jsonWithCors(req, {
    success: true,
    competition: updated,
  });
}

export async function PUT(req: Request) {
  await connectDB();

  const { items } = await req.json();

  if (!Array.isArray(items) || !items.length) {
    return jsonWithCors(req, { error: "Дарааллын мэдээлэл байхгүй" }, 400);
  }

  const normalized = items.map((item, index) =>
    typeof item === "string"
      ? { id: item, order: index + 1 }
      : {
          id: item?.id,
          order: item?.order,
        },
  );

  const invalid = normalized.some(
    (item) =>
      typeof item.id !== "string" ||
      !mongoose.Types.ObjectId.isValid(item.id) ||
      !validOrder(item.order),
  );

  if (invalid) {
    return jsonWithCors(req, { error: "Дарааллын мэдээлэл буруу байна" }, 400);
  }

  const ids = normalized.map((item) => item.id);

  if (new Set(ids).size !== ids.length) {
    return jsonWithCors(req, { error: "ID давхардсан байна" }, 400);
  }

  const count = await Competition.countDocuments({
    _id: { $in: ids },
  });

  if (count !== ids.length) {
    return jsonWithCors(req, { error: "Зарим тэмцээн олдсонгүй" }, 404);
  }

  await Competition.bulkWrite(
    normalized.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: {
          $set: { order: item.order },
        },
      },
    })),
  );

  return jsonWithCors(req, {
    success: true,
  });
}

export async function DELETE(req: Request) {
  await connectDB();

  const { id } = await req.json();

  if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
    return jsonWithCors(req, { error: "ID буруу байна" }, 400);
  }

  await Competition.findByIdAndDelete(id);

  return jsonWithCors(req, {
    success: true,
  });
}
