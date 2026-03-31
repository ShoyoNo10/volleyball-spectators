import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import Match from "../../../models/Match";

export async function GET() {
  await connectDB();
  const data = await Match.find().sort({ createdAt: -1 });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  await connectDB();
  const body = await req.json();
    console.log("API BODY:", body); 

  // 🔥 competition орж ирэхгүй бол default өгнө
  const created = await Match.create({
    ...body,
    competition: body.competition || "VNL",
  });

  return NextResponse.json(created);
}

export async function DELETE(req: Request) {
  await connectDB();
  const { id } = await req.json();
  await Match.findByIdAndDelete(id);
  return NextResponse.json({ success: true });
}

export async function PATCH(req: Request) {
  await connectDB();
  const { id, status, liveUrl, competition } = await req.json();

  const update: {
    status?: string;
    liveUrl?: string;
    competition?: string;
  } = {};

  if (status) update.status = status;
  if (typeof liveUrl === "string") update.liveUrl = liveUrl;
  if (typeof competition === "string")
    update.competition = competition;

  await Match.findByIdAndUpdate(id, update);
  return NextResponse.json({ success: true });
}



// import { NextResponse } from "next/server";
// import { connectDB } from "../../../lib/mongodb";
// import Match from "../../../models/Match";

// export async function GET() {
//   await connectDB();
//   const data = await Match.find().sort({ createdAt: -1 });
//   return NextResponse.json(data);
// }

// export async function POST(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   const created = await Match.create({
//     ...body,
//     competition: body.competition || "VNL",
//     image: body.image || "",
//     title: body.title || "",
//   });

//   return NextResponse.json(created);
// }

// export async function DELETE(req: Request) {
//   await connectDB();
//   const { id } = await req.json();
//   await Match.findByIdAndDelete(id);
//   return NextResponse.json({ success: true });
// }

// export async function PATCH(req: Request) {
//   await connectDB();

//   const { id, status, liveUrl, competition, image, title, gender, time, date } =
//     await req.json();

//   const update: {
//     status?: string;
//     liveUrl?: string;
//     competition?: string;
//     image?: string;
//     title?: string;
//     gender?: string;
//     time?: string;
//     date?: string;
//   } = {};

//   if (typeof status === "string") update.status = status;
//   if (typeof liveUrl === "string") update.liveUrl = liveUrl;
//   if (typeof competition === "string") update.competition = competition;
//   if (typeof image === "string") update.image = image;
//   if (typeof title === "string") update.title = title;
//   if (typeof gender === "string") update.gender = gender;
//   if (typeof time === "string") update.time = time;
//   if (typeof date === "string") update.date = date;

//   await Match.findByIdAndUpdate(id, update);
//   return NextResponse.json({ success: true });
// }
