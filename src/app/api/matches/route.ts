// import { NextResponse } from "next/server";
// import { connectDB } from "../../../lib/mongodb";
// import Match from "../../../models/Match";
// import { getCorsHeaders } from "@/src/lib/cors";

// type MatchStatus = "live" | "upcoming" | "finished";

// type PatchBody = {
//   id?: string;
//   date?: string;
//   time?: string;
//   teamA?: string;
//   teamB?: string;
//   gender?: string;
//   status?: MatchStatus;
//   liveUrl?: string;
//   competition?: string;
//   coverImage?: string;
// };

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
//   const data = await Match.find().sort({ createdAt: -1 });
//   return jsonWithCors(req, data);
// }

// export async function POST(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   const created = await Match.create({
//     ...body,
//     competition: body.competition || "VNL",
//     coverImage: body.coverImage || "",
//   });

//   return jsonWithCors(req, created);
// }

// export async function DELETE(req: Request) {
//   await connectDB();
//   const { id }: { id?: string } = await req.json();

//   if (!id) {
//     return jsonWithCors(req, { success: false, message: "id required" }, 400);
//   }

//   await Match.findByIdAndDelete(id);
//   return jsonWithCors(req, { success: true });
// }

// export async function PATCH(req: Request) {
//   await connectDB();
//   const body: PatchBody = await req.json();
//   const { id } = body;

//   if (!id) {
//     return jsonWithCors(req, { success: false, message: "id required" }, 400);
//   }

//   const update: Omit<PatchBody, "id"> = {};

//   if (typeof body.date === "string") update.date = body.date;
//   if (typeof body.time === "string") update.time = body.time;
//   if (typeof body.teamA === "string") update.teamA = body.teamA;
//   if (typeof body.teamB === "string") update.teamB = body.teamB;
//   if (typeof body.gender === "string") update.gender = body.gender;
//   if (typeof body.status === "string") update.status = body.status;
//   if (typeof body.liveUrl === "string") update.liveUrl = body.liveUrl;
//   if (typeof body.competition === "string") update.competition = body.competition;
//   if (typeof body.coverImage === "string") update.coverImage = body.coverImage;

//   const updated = await Match.findByIdAndUpdate(id, update, { new: true });

//   return jsonWithCors(req, {
//     success: true,
//     data: updated,
//   });
// }






import { NextResponse } from "next/server";
import { connectDB } from "../../../lib/mongodb";
import Match from "../../../models/Match";
import { getCorsHeaders } from "@/src/lib/cors";

type MatchStatus = "live" | "upcoming" | "finished";
type MatchCategory = "international" | "leagues";

type PatchBody = {
  id?: string;
  date?: string;
  time?: string;
  teamA?: string;
  teamB?: string;
  gender?: string;
  status?: MatchStatus;
  category?: MatchCategory;
  liveUrl?: string;
  competition?: string;
  coverImage?: string;
};

function jsonWithCors(req: Request, data: unknown, status = 200) {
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

  const data = await Match.find().sort({ createdAt: -1 });

  return jsonWithCors(req, data);
}

export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();

  const created = await Match.create({
    ...body,
    category:
      body.category === "leagues" ? "leagues" : "international",
    competition: body.competition || "VNL",
    coverImage: body.coverImage || "",
  });

  return jsonWithCors(req, created);
}

export async function DELETE(req: Request) {
  await connectDB();

  const { id }: { id?: string } = await req.json();

  if (!id) {
    return jsonWithCors(
      req,
      { success: false, message: "id required" },
      400
    );
  }

  await Match.findByIdAndDelete(id);

  return jsonWithCors(req, { success: true });
}

export async function PATCH(req: Request) {
  await connectDB();

  const body: PatchBody = await req.json();
  const { id } = body;

  if (!id) {
    return jsonWithCors(
      req,
      { success: false, message: "id required" },
      400
    );
  }

  const update: Omit<PatchBody, "id"> = {};

  if (typeof body.date === "string") update.date = body.date;
  if (typeof body.time === "string") update.time = body.time;
  if (typeof body.teamA === "string") update.teamA = body.teamA;
  if (typeof body.teamB === "string") update.teamB = body.teamB;
  if (typeof body.gender === "string") update.gender = body.gender;
  if (typeof body.status === "string") update.status = body.status;
  if (typeof body.liveUrl === "string") update.liveUrl = body.liveUrl;
  if (typeof body.competition === "string")
    update.competition = body.competition;
  if (typeof body.coverImage === "string")
    update.coverImage = body.coverImage;

  if (
    body.category === "international" ||
    body.category === "leagues"
  ) {
    update.category = body.category;
  }

  const updated = await Match.findByIdAndUpdate(id, update, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    return jsonWithCors(
      req,
      { success: false, message: "Match not found" },
      404
    );
  }

  return jsonWithCors(req, {
    success: true,
    data: updated,
  });
}
