// import { NextResponse } from "next/server";

// import { connectDB } from "../../../lib/mongodb";
// import Team from "../../../models/Team";
// import { getCorsHeaders } from "@/src/lib/cors";

// /* =========================================================
//    OPTIONS - CORS PREFLIGHT
// ========================================================= */

// export async function OPTIONS(req: Request) {
//   const origin = req.headers.get("origin");

//   return new NextResponse(null, {
//     status: 204,
//     headers: getCorsHeaders(origin),
//   });
// }

// /* =========================================================
//    GET - TEAMS
// ========================================================= */

// export async function GET(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders =
//     getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const data = await Team.find().sort({
//       createdAt: 1,
//     });

//     return NextResponse.json(data, {
//       status: 200,
//       headers: corsHeaders,
//     });
//   } catch (error) {
//     console.error(
//       "GET TEAMS ERROR:",
//       error,
//     );

//     return NextResponse.json(
//       {
//         error:
//           "Багуудын мэдээлэл авахад алдаа гарлаа",
//       },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// /* =========================================================
//    POST - CREATE TEAM
// ========================================================= */

// export async function POST(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders =
//     getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const body = await req.json();

//     const created =
//       await Team.create(body);

//     return NextResponse.json(
//       created,
//       {
//         status: 201,
//         headers: corsHeaders,
//       },
//     );
//   } catch (error) {
//     console.error(
//       "CREATE TEAM ERROR:",
//       error,
//     );

//     return NextResponse.json(
//       {
//         error:
//           "Баг нэмэхэд алдаа гарлаа",
//       },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// /* =========================================================
//    PUT - EDIT TEAM
// ========================================================= */

// export async function PUT(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders =
//     getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const body = await req.json();

//     const { id, update } = body as {
//       id: string;

//       update: Partial<{
//         name: string;
//         code: string;
//         gender:
//           | "men"
//           | "women";
//         flagUrl: string;
//       }>;
//     };

//     if (!id) {
//       return NextResponse.json(
//         {
//           error: "id required",
//         },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     const updated =
//       await Team.findByIdAndUpdate(
//         id,
//         update,
//         {
//           new: true,
//         },
//       );

//     if (!updated) {
//       return NextResponse.json(
//         {
//           error:
//             "Team олдсонгүй",
//         },
//         {
//           status: 404,
//           headers: corsHeaders,
//         },
//       );
//     }

//     return NextResponse.json(
//       updated,
//       {
//         status: 200,
//         headers: corsHeaders,
//       },
//     );
//   } catch (error) {
//     console.error(
//       "UPDATE TEAM ERROR:",
//       error,
//     );

//     return NextResponse.json(
//       {
//         error:
//           "Баг засахад алдаа гарлаа",
//       },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// /* =========================================================
//    DELETE TEAM
// ========================================================= */

// export async function DELETE(
//   req: Request,
// ) {
//   const origin = req.headers.get("origin");
//   const corsHeaders =
//     getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const { id } =
//       await req.json();

//     if (!id) {
//       return NextResponse.json(
//         {
//           error: "id required",
//         },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     const deleted =
//       await Team.findByIdAndDelete(
//         id,
//       );

//     if (!deleted) {
//       return NextResponse.json(
//         {
//           error:
//             "Team олдсонгүй",
//         },
//         {
//           status: 404,
//           headers: corsHeaders,
//         },
//       );
//     }

//     return NextResponse.json(
//       {
//         success: true,
//       },
//       {
//         status: 200,
//         headers: corsHeaders,
//       },
//     );
//   } catch (error) {
//     console.error(
//       "DELETE TEAM ERROR:",
//       error,
//     );

//     return NextResponse.json(
//       {
//         error:
//           "Баг устгахад алдаа гарлаа",
//       },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }






import { NextResponse } from "next/server";

import { connectDB } from "../../../lib/mongodb";
import Team from "../../../models/Team";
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
   GET - TEAMS
========================================================= */

export async function GET(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const data = await Team.find().sort({
      createdAt: 1,
    });

    return NextResponse.json(data, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("GET TEAMS ERROR:", error);

    return NextResponse.json(
      {
        error: "Багуудын мэдээлэл авахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   POST - CREATE TEAM
========================================================= */

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const created = await Team.create(body);

    return NextResponse.json(created, {
      status: 201,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("CREATE TEAM ERROR:", error);

    return NextResponse.json(
      {
        error: "Баг нэмэхэд алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   PUT - EDIT TEAM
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
        name: string;
        code: string;
        gender: "men" | "women";
        competition:
          | "vnl"
          | "top_league"
          | "development_league";
        flagUrl: string;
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

    const updated = await Team.findByIdAndUpdate(
      id,
      update,
      {
        new: true,
      },
    );

    if (!updated) {
      return NextResponse.json(
        {
          error: "Team олдсонгүй",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    return NextResponse.json(updated, {
      status: 200,
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("UPDATE TEAM ERROR:", error);

    return NextResponse.json(
      {
        error: "Баг засахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

/* =========================================================
   DELETE TEAM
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

    const deleted = await Team.findByIdAndDelete(id);

    if (!deleted) {
      return NextResponse.json(
        {
          error: "Team олдсонгүй",
        },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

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
    console.error("DELETE TEAM ERROR:", error);

    return NextResponse.json(
      {
        error: "Баг устгахад алдаа гарлаа",
      },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}