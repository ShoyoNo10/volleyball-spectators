// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import ReplayVideo from "@/src/models/ReplayVideo";

// export async function GET(req: Request) {
//   try {
//     await connectDB();

//     const { searchParams } = new URL(req.url);
//     const competitionId = searchParams.get("competitionId");

//     const query = competitionId
//       ? { competitionId }
//       : {};

//     const videos = await ReplayVideo.find(query).sort({
//       createdAt: -1,
//     });

//     return NextResponse.json(videos);
//   } catch (err) {
//     console.error("REPLAY GET ERROR:", err);
//     return NextResponse.json(
//       { error: "Failed to load videos" },
//       { status: 500 }
//     );
//   }
// }

// export async function POST(req: Request) {
//   try {
//     await connectDB();
//     const body = await req.json();

//     if (!body?.videoUrl || !String(body.videoUrl).trim()) {
//       return NextResponse.json({ error: "videoUrl is required" }, { status: 400 });
//     }

//     const created = await ReplayVideo.create({
//       title: body.title,
//       thumbnail: body.thumbnail,
//       videoUrl: body.videoUrl,
//       competitionId: body.competitionId,
//     });

//     return NextResponse.json(created);
//   } catch (err) {
//     console.error("REPLAY POST ERROR:", err);
//     return NextResponse.json(
//       { error: "Failed to create replay video" },
//       { status: 500 }
//     );
//   }
// }

// export async function PATCH(req: Request) {
//   try {
//     await connectDB();
//     const body = await req.json();

//     // admin-аас ирэх: { id, title, thumbnail, videoUrl, competitionId }
//     if (!body?.id) {
//       return NextResponse.json(
//         { error: "Missing id" },
//         { status: 400 }
//       );
//     }

//     const updated = await ReplayVideo.findByIdAndUpdate(
//       body.id,
//       {
//         title: body.title,
//         thumbnail: body.thumbnail,
//         videoUrl: body.videoUrl,
//         competitionId: body.competitionId,
//       },
//       { new: true }
//     );

//     if (!updated) {
//       return NextResponse.json(
//         { error: "Video not found" },
//         { status: 404 }
//       );
//     }

//     return NextResponse.json(updated);
//   } catch (err) {
//     console.error("REPLAY PATCH ERROR:", err);
//     return NextResponse.json(
//       { error: "Failed to update replay video" },
//       { status: 500 }
//     );
//   }
// }

// export async function DELETE(req: Request) {
//   try {
//     await connectDB();
//     const { id } = await req.json();

//     await ReplayVideo.findByIdAndDelete(id);
//     return NextResponse.json({ success: true });
//   } catch (err) {
//     console.error("REPLAY DELETE ERROR:", err);
//     return NextResponse.json(
//       { error: "Failed to delete video" },
//       { status: 500 }
//     );
//   }
// }




import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import ReplayVideo from "@/src/models/ReplayVideo";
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

// ================================
// CORS PREFLIGHT
// ================================
export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req.headers.get("origin")),
  });
}

// ================================
// GET REPLAYS
// ================================
export async function GET(req: Request) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const competitionId = searchParams.get("competitionId");

    const query = competitionId
      ? { competitionId }
      : {};

    const videos = await ReplayVideo.find(query).sort({
      createdAt: -1,
    });

    return jsonWithCors(req, videos);
  } catch (err) {
    console.error("REPLAY GET ERROR:", err);

    return jsonWithCors(
      req,
      { error: "Failed to load videos" },
      500
    );
  }
}

// ================================
// POST REPLAY
// ================================
export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();

    if (!body?.videoUrl || !String(body.videoUrl).trim()) {
      return jsonWithCors(
        req,
        { error: "videoUrl is required" },
        400
      );
    }

    const created = await ReplayVideo.create({
      title: body.title,
      thumbnail: body.thumbnail,
      videoUrl: body.videoUrl,
      competitionId: body.competitionId,
    });

    return jsonWithCors(req, created);
  } catch (err) {
    console.error("REPLAY POST ERROR:", err);

    return jsonWithCors(
      req,
      { error: "Failed to create replay video" },
      500
    );
  }
}

// ================================
// PATCH REPLAY
// ================================
export async function PATCH(req: Request) {
  try {
    await connectDB();

    const body = await req.json();

    if (!body?.id) {
      return jsonWithCors(
        req,
        { error: "Missing id" },
        400
      );
    }

    const updated = await ReplayVideo.findByIdAndUpdate(
      body.id,
      {
        title: body.title,
        thumbnail: body.thumbnail,
        videoUrl: body.videoUrl,
        competitionId: body.competitionId,
      },
      { new: true }
    );

    if (!updated) {
      return jsonWithCors(
        req,
        { error: "Video not found" },
        404
      );
    }

    return jsonWithCors(req, updated);
  } catch (err) {
    console.error("REPLAY PATCH ERROR:", err);

    return jsonWithCors(
      req,
      { error: "Failed to update replay video" },
      500
    );
  }
}

// ================================
// DELETE REPLAY
// ================================
export async function DELETE(req: Request) {
  try {
    await connectDB();

    const { id } = await req.json();

    await ReplayVideo.findByIdAndDelete(id);

    return jsonWithCors(req, {
      success: true,
    });
  } catch (err) {
    console.error("REPLAY DELETE ERROR:", err);

    return jsonWithCors(
      req,
      { error: "Failed to delete video" },
      500
    );
  }
}