// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import Player from "@/src/models/Player";

// export async function POST(req: Request) {
//   await connectDB();

//   const { playerId, deviceId } = (await req.json()) as {
//     playerId: string;
//     deviceId: string;
//   };

//   if (!playerId || !deviceId) {
//     return NextResponse.json({ error: "Missing playerId/deviceId" }, { status: 400 });
//   }

//   const p = await Player.findById(playerId);
//   if (!p) return NextResponse.json({ error: "Player not found" }, { status: 404 });

//   const liked = (p.likedBy || []).includes(deviceId);

//   if (liked) {
//     p.likedBy = (p.likedBy || []).filter((x: string) => x !== deviceId);
//     p.likes = Math.max(0, (p.likes || 0) - 1);
//   } else {
//     p.likedBy = [...(p.likedBy || []), deviceId];
//     p.likes = (p.likes || 0) + 1;
//   }

//   await p.save();

//   return NextResponse.json({
//     likes: p.likes,
//     liked: !liked,
//   });
// }



import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import Player from "@/src/models/Player";
import { getCorsHeaders } from "@/src/lib/cors";

/* ================= OPTIONS ================= */

export async function OPTIONS(
  req: Request,
) {
  const origin =
    req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* ================= POST ================= */

export async function POST(
  req: Request,
) {
  const origin =
    req.headers.get("origin");

  const corsHeaders =
    getCorsHeaders(origin);

  try {
    await connectDB();

    const {
      playerId,
      deviceId,
    } = (await req.json()) as {
      playerId: string;
      deviceId: string;
    };

    if (!playerId || !deviceId) {
      return NextResponse.json(
        {
          error:
            "Missing playerId/deviceId",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    if (
      !mongoose.Types.ObjectId.isValid(
        playerId,
      )
    ) {
      return NextResponse.json(
        {
          error:
            "Invalid playerId",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const p =
      await Player.findById(
        playerId,
      );

    if (!p) {
      return NextResponse.json(
        {
          error:
            "Player not found",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    const liked = (
      p.likedBy || []
    ).includes(deviceId);

    if (liked) {
      p.likedBy = (
        p.likedBy || []
      ).filter(
        (x: string) =>
          x !== deviceId,
      );

      p.likes = Math.max(
        0,
        (p.likes || 0) - 1,
      );
    } else {
      p.likedBy = [
        ...(p.likedBy || []),
        deviceId,
      ];

      p.likes =
        (p.likes || 0) + 1;
    }

    await p.save();

    return NextResponse.json(
      {
        likes: p.likes,
        liked: !liked,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "PLAYER LIKE ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error: "Server error",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}





