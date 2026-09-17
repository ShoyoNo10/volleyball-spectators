// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import News from "@/src/models/News";

// export async function GET() {
//   await connectDB();
//   const news = await News.find().sort({ createdAt: -1 });
//   return NextResponse.json(news);
// }

// export async function POST(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   const created = await News.create({
//     title: body.title,
//     desc: body.desc,
//     image: body.image,
//     author: body.author || "VNL Admin",
//     createdAt: body.createdAt || new Date(),
//   });

//   return NextResponse.json(created);
// }

// // ✅ NEW: EDIT
// export async function PUT(req: Request) {
//   await connectDB();
//   const body = await req.json();

//   const { id, update } = body as {
//     id: string;
//     update: Partial<{
//       title: string;
//       desc: string;
//       image: string;
//       author: string;
//       createdAt: string | Date;
//     }>;
//   };

//   if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

//   const updated = await News.findByIdAndUpdate(id, update, { new: true });
//   return NextResponse.json(updated);
// }

// export async function DELETE(req: Request) {
//   await connectDB();
//   const { id } = await req.json();

//   await News.findByIdAndDelete(id);
//   return NextResponse.json({ success: true });
// }





import { NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import News from "@/src/models/News";
import { getCorsHeaders } from "@/src/lib/cors";

/* =========================================================
   OPTIONS - CORS PREFLIGHT
========================================================= */

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

/* =========================================================
   GET - NEWS
========================================================= */

export async function GET(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const news = await News.find().sort({
      createdAt: -1,
    });

    return NextResponse.json(news, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("GET NEWS ERROR:", error);

    return NextResponse.json(
      {
        error: "News авахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   POST - CREATE NEWS
========================================================= */

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const created = await News.create({
      title: body.title,
      desc: body.desc,
      image: body.image,
      author: body.author || "VNL Admin",
      createdAt:
        body.createdAt || new Date(),
    });

    return NextResponse.json(created, {
      status: 201,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error(
      "CREATE NEWS ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error: "News нэмэхэд алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   PUT - EDIT NEWS
========================================================= */

export async function PUT(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const { id, update } = body as {
      id: string;

      update: Partial<{
        title: string;
        desc: string;
        image: string;
        author: string;
        createdAt: string | Date;
      }>;
    };

    if (!id) {
      return NextResponse.json(
        {
          error: "id required",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const updated =
      await News.findByIdAndUpdate(
        id,
        update,
        {
          new: true,
        },
      );

    return NextResponse.json(updated, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error(
      "UPDATE NEWS ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error: "News засахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   DELETE NEWS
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
          error: "id required",
        },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    await News.findByIdAndDelete(id);

    return NextResponse.json(
      {
        success: true,
      },
      {
        status: 200,
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error(
      "DELETE NEWS ERROR:",
      error,
    );

    return NextResponse.json(
      {
        error: "News устгахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}