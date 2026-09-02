import {
  NextRequest,
  NextResponse,
} from "next/server";

import jwt from "jsonwebtoken";

import { connectDB } from "@/src/lib/mongodb";

import Prediction from "@/src/models/Prediction";

interface TokenPayload {
  userId: string;
}

const SECRET =
  process.env.JWT_SECRET as string;

function getToken(req: NextRequest) {
  const authorization =
    req.headers.get("authorization");

  if (
    authorization?.startsWith("Bearer ")
  ) {
    return authorization.slice(7);
  }

  return (
    req.cookies.get("token")?.value ||
    null
  );
}

export async function GET(
  req: NextRequest,
) {
  try {
    const token = getToken(req);

    if (!token) {
      return NextResponse.json([]);
    }

    let decoded: TokenPayload;

    try {
      decoded = jwt.verify(
        token,
        SECRET,
      ) as TokenPayload;
    } catch {
      return NextResponse.json([]);
    }

    await connectDB();

    const predictions =
      await Prediction.find({
        userId: decoded.userId,
      })
        .sort({
          createdAt: -1,
        })
        .lean();

    return NextResponse.json(
      predictions,
      {
        headers: {
          "Cache-Control": "no-store",
        },
      },
    );
  } catch (err) {
    console.error(
      "PREDICTION ME ERROR:",
      err,
    );

    return NextResponse.json([]);
  }
}