// import { NextResponse } from "next/server";
// import mongoose from "mongoose";

// import { connectDB } from "@/src/lib/mongodb";
// import Player from "@/src/models/Player";
// import { getCorsHeaders } from "@/src/lib/cors";

// /* ================= OPTIONS ================= */

// export async function OPTIONS(
//   req: Request,
// ) {
//   const origin =
//     req.headers.get("origin");

//   return new NextResponse(null, {
//     status: 204,
//     headers: getCorsHeaders(origin),
//   });
// }

// /* ================= POST ================= */

// export async function POST(
//   req: Request,
// ) {
//   const origin =
//     req.headers.get("origin");

//   const corsHeaders =
//     getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const {
//       playerId,
//       deviceId,
//     } = (await req.json()) as {
//       playerId: string;
//       deviceId: string;
//     };

//     if (!playerId || !deviceId) {
//       return NextResponse.json(
//         {
//           error:
//             "Missing playerId/deviceId",
//         },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     if (
//       !mongoose.Types.ObjectId.isValid(
//         playerId,
//       )
//     ) {
//       return NextResponse.json(
//         {
//           error:
//             "Invalid playerId",
//         },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     const p =
//       await Player.findById(
//         playerId,
//       );

//     if (!p) {
//       return NextResponse.json(
//         {
//           error:
//             "Player not found",
//         },
//         {
//           status: 404,
//           headers: corsHeaders,
//         },
//       );
//     }

//     const liked = (
//       p.likedBy || []
//     ).includes(deviceId);

//     if (liked) {
//       p.likedBy = (
//         p.likedBy || []
//       ).filter(
//         (x: string) =>
//           x !== deviceId,
//       );

//       p.likes = Math.max(
//         0,
//         (p.likes || 0) - 1,
//       );
//     } else {
//       p.likedBy = [
//         ...(p.likedBy || []),
//         deviceId,
//       ];

//       p.likes =
//         (p.likes || 0) + 1;
//     }

//     await p.save();

//     return NextResponse.json(
//       {
//         likes: p.likes,
//         liked: !liked,
//       },
//       {
//         status: 200,
//         headers: corsHeaders,
//       },
//     );
// } catch (error) {
//   console.error("PLAYER LIKE ERROR:", error);

//   return NextResponse.json(
//     {
//       error: "Server error",
//       details:
//         error instanceof Error
//           ? error.message
//           : String(error),
//     },
//     {
//       status: 500,
//       headers: corsHeaders,
//     },
//   );
// }
// }







import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import Player from "@/src/models/Player";
import { getCorsHeaders } from "@/src/lib/cors";

/* ================= OPTIONS ================= */

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* ================= POST ================= */

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const { playerId, deviceId } = body;

    /* ================= VALIDATION ================= */

    if (
      typeof playerId !== "string" ||
      typeof deviceId !== "string" ||
      !playerId ||
      !deviceId
    ) {
      return NextResponse.json(
        { error: "Missing playerId/deviceId" },
        { status: 400, headers: corsHeaders }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(playerId)) {
      return NextResponse.json(
        { error: "Invalid playerId" },
        { status: 400, headers: corsHeaders }
      );
    }

    const _id = new mongoose.Types.ObjectId(playerId);

    /* ================= FIND PLAYER ================= */

    // Native MongoDB collection ашиглана.
    // Ингэснээр createdAt: {} алдаа like-д нөлөөлөхгүй.

const collection =
  mongoose.connection.db!.collection<{
    likes?: number;
    likedBy?: string[];
  }>(Player.collection.name);

    const player = await collection.findOne(
      { _id },
      {
        projection: {
          _id: 1,
          likes: 1,
          likedBy: 1,
        },
      }
    );

    if (!player) {
      return NextResponse.json(
        { error: "Player not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    /* ================= LIKE / UNLIKE ================= */

    // MongoDB atomic update.
    // Давхар хүсэлтээс үүсэх тоолуурын алдааг багасгана.

    const likeResult = await collection.updateOne(
      {
        _id,
        likedBy: { $ne: deviceId },
      },
      {
        $addToSet: {
          likedBy: deviceId,
        },
        $inc: {
          likes: 1,
        },
      }
    );

    let liked: boolean;

    if (likeResult.modifiedCount > 0) {
      liked = true;
    } else {
      const unlikeResult = await collection.updateOne(
        {
          _id,
          likedBy: deviceId,
        },
{
  $pull: {
    likedBy: deviceId,
  },
  $inc: {
    likes: -1,
  },
}
      );

      liked = unlikeResult.modifiedCount === 0;
    }

    /* ================= GET UPDATED LIKES ================= */

    const updatedPlayer = await collection.findOne(
      { _id },
      {
        projection: {
          likes: 1,
          likedBy: 1,
        },
      }
    );

    if (!updatedPlayer) {
      return NextResponse.json(
        { error: "Player not found" },
        { status: 404, headers: corsHeaders }
      );
    }

    const likes = Math.max(0, updatedPlayer.likes ?? 0);

    const isLiked = Array.isArray(updatedPlayer.likedBy)
      ? updatedPlayer.likedBy.includes(deviceId)
      : liked;

    /* ================= SUCCESS ================= */

    return NextResponse.json(
      {
        likes,
        liked: isLiked,
      },
      {
        status: 200,
        headers: corsHeaders,
      }
    );
  } catch (error) {
    console.error("PLAYER LIKE ERROR:", error);

    return NextResponse.json(
      {
        error: "Server error",
      },
      {
        status: 500,
        headers: corsHeaders,
      }
    );
  }
}
