import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import PredictionSeason from "@/src/models/PredictionSeason";
import { getCorsHeaders } from "@/src/lib/cors";

export const dynamic = "force-dynamic";

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req.headers.get("origin")),
  });
}

export async function GET(req: Request) {
  const headers = {
    ...getCorsHeaders(req.headers.get("origin")),
    "Cache-Control": "no-store",
  };

  try {
    await connectDB();

    const seasons = await PredictionSeason.find({
      finished: true,
    })
      .select("name slug winners endedAt")
      .sort({ endedAt: -1, createdAt: -1 })
      .lean();

    return NextResponse.json(seasons, { headers });
  } catch (err) {
    console.error("PUBLIC PREDICTION SEASONS ERROR:", err);

    return NextResponse.json(
      { error: "Failed to load archived seasons" },
      { status: 500, headers },
    );
  }
}