// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import Ranking from "@/src/models/Ranking";

// export async function GET() {
//   await connectDB();
//   const data = await Ranking.find();
//   return NextResponse.json(data);
// }

// export async function POST(req: Request) {
//   await connectDB();
//   const body = await req.json();
//   const created = await Ranking.create(body);
//   return NextResponse.json(created);
// }

// export async function DELETE(req: Request) {
//   await connectDB();
//   const { id } = await req.json();
//   await Ranking.findByIdAndDelete(id);
//   return NextResponse.json({ success: true });
// }

// export async function PATCH(req: Request) {
//   await connectDB();
//   const { id, update } = await req.json();
//   await Ranking.findByIdAndUpdate(id, update);
//   return NextResponse.json({ success: true });
// }





import { NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import Ranking from "@/src/models/Ranking";
import { getCorsHeaders } from "@/src/lib/cors";

/* =========================================================
   OPTIONS — CORS PREFLIGHT
========================================================= */

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* =========================================================
   GET
========================================================= */

export async function GET(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const data = await Ranking.find();

    return NextResponse.json(data, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err) {
    console.error("GET RANKING ERROR:", err);

    return NextResponse.json(
      {
        error: "Ranking мэдээлэл авахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   POST
========================================================= */

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const created = await Ranking.create(body);

    return NextResponse.json(created, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (err) {
    console.error("POST RANKING ERROR:", err);

    return NextResponse.json(
      {
        error: "Ranking нэмэхэд алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   PATCH
========================================================= */

export async function PATCH(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { id, update } = await req.json();

    if (!id) {
      return NextResponse.json(
        {
          error: "id байхгүй байна",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    await Ranking.findByIdAndUpdate(id, update);

    return NextResponse.json(
      {
        success: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (err) {
    console.error("PATCH RANKING ERROR:", err);

    return NextResponse.json(
      {
        error: "Ranking шинэчлэхэд алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   DELETE
========================================================= */

export async function DELETE(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { id } = await req.json();

    if (!id) {
      return NextResponse.json(
        {
          error: "id байхгүй байна",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    await Ranking.findByIdAndDelete(id);

    return NextResponse.json(
      {
        success: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (err) {
    console.error("DELETE RANKING ERROR:", err);

    return NextResponse.json(
      {
        error: "Ranking устгахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}