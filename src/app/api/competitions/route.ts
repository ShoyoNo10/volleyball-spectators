// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import Competition from "@/src/models/Competition";

// // export async function GET() {
// //   await connectDB();
// //   const data = await Competition.find().sort({ order: 1 });
// //   return NextResponse.json(data);
// // }

// export async function GET() {
//   await connectDB();

//   const data = await Competition.find().sort({
//     order: 1,
//     createdAt: 1,
//   });

//   return NextResponse.json(data);
// }

// export async function POST(req: Request) {
//   await connectDB();
//   const body = await req.json();
//   const created = await Competition.create(body);
//   return NextResponse.json(created);
// }

// export async function PATCH(req: Request) {
//   await connectDB();
//   const { id, name, logo } = await req.json();

//   await Competition.findByIdAndUpdate(id, {
//     ...(name && { name }),
//     ...(logo && { logo }),
//   });

//   return NextResponse.json({ success: true });
// }

// export async function PUT(req: Request) {
//   await connectDB();
//   const { items } = await req.json();

//   const updates = items.map((id: string, index: number) =>
//     Competition.findByIdAndUpdate(id, { order: index })
//   );

//   await Promise.all(updates);

//   return NextResponse.json({ success: true });
// }

// export async function DELETE(req: Request) {
//   await connectDB();
//   const { id } = await req.json();
//   await Competition.findByIdAndDelete(id);
//   return NextResponse.json({ success: true });
// }




import { NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import Competition from "@/src/models/Competition";
import { getCorsHeaders } from "@/src/lib/cors";

function jsonWithCors(
  req: Request,
  data: unknown,
  status = 200
) {
  return NextResponse.json(data, {
    status,
    headers: getCorsHeaders(req.headers.get("origin")),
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

  const data = await Competition.find().sort({
    order: 1,
    createdAt: 1,
  });

  return jsonWithCors(req, data);
}

export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();

  const created = await Competition.create(body);

  return jsonWithCors(req, created);
}

export async function PATCH(req: Request) {
  await connectDB();

  const { id, name, logo } = await req.json();

  await Competition.findByIdAndUpdate(id, {
    ...(name && { name }),
    ...(logo && { logo }),
  });

  return jsonWithCors(req, { success: true });
}

export async function PUT(req: Request) {
  await connectDB();

  const { items } = await req.json();

  const updates = items.map((id: string, index: number) =>
    Competition.findByIdAndUpdate(id, { order: index })
  );

  await Promise.all(updates);

  return jsonWithCors(req, { success: true });
}

export async function DELETE(req: Request) {
  await connectDB();

  const { id } = await req.json();

  await Competition.findByIdAndDelete(id);

  return jsonWithCors(req, { success: true });
}