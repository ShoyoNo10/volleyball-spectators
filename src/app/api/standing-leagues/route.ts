




// import { NextResponse } from "next/server";
// import mongoose from "mongoose";

// import { connectDB } from "@/src/lib/mongodb";
// import StandingLeague from "@/src/models/StandingLeague";
// import { getCorsHeaders } from "@/src/lib/cors";

// function normalizeGroups(value: unknown): string[] {
//   if (!Array.isArray(value)) return [];

//   return [
//     ...new Set(
//       value
//         .filter((g): g is string => typeof g === "string")
//         .map((g) => g.trim().toUpperCase())
//         .filter(Boolean),
//     ),
//   ];
// }

// export async function OPTIONS(req: Request) {
//   const origin = req.headers.get("origin");

//   return new NextResponse(null, {
//     status: 204,
//     headers: getCorsHeaders(origin),
//   });
// }

// export async function GET(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const data = await StandingLeague.find({
//       active: true,
//     })
//       .sort({
//         type: 1,
//         order: 1,
//         createdAt: 1,
//       })
//       .lean();

//     return NextResponse.json(data, {
//       headers: corsHeaders,
//     });
//   } catch (error) {
//     console.error("GET STANDING LEAGUES:", error);

//     return NextResponse.json(
//       { error: "League авахад алдаа гарлаа" },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// export async function POST(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const body = await req.json();

//     const created = await StandingLeague.create({
//       name: String(body.name || "").trim(),
//       shortName: String(body.shortName || "").trim(),
//       logo: String(body.logo || ""),

//       type:
//         body.type === "domestic"
//           ? "domestic"
//           : "international",

//       groups: normalizeGroups(body.groups),

//       order: Number(body.order) || 0,
//       active: true,
//     });

//     return NextResponse.json(created, {
//       headers: corsHeaders,
//     });
//   } catch (error) {
//     console.error("CREATE STANDING LEAGUE:", error);

//     return NextResponse.json(
//       { error: "League нэмэхэд алдаа гарлаа" },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// export async function PATCH(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const { id, update } = await req.json();

//     if (
//       !id ||
//       !mongoose.Types.ObjectId.isValid(id) ||
//       !update
//     ) {
//       return NextResponse.json(
//         { error: "Invalid id or update" },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     if (update.groups !== undefined) {
//       update.groups = normalizeGroups(update.groups);
//     }

//     await StandingLeague.findByIdAndUpdate(id, update, {
//       runValidators: true,
//     });

//     return NextResponse.json(
//       { success: true },
//       { headers: corsHeaders },
//     );
//   } catch (error) {
//     console.error("UPDATE STANDING LEAGUE:", error);

//     return NextResponse.json(
//       { error: "Update failed" },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }

// export async function DELETE(req: Request) {
//   const origin = req.headers.get("origin");
//   const corsHeaders = getCorsHeaders(origin);

//   try {
//     await connectDB();

//     const { id } = await req.json();

//     if (!id || !mongoose.Types.ObjectId.isValid(id)) {
//       return NextResponse.json(
//         { error: "Invalid id" },
//         {
//           status: 400,
//           headers: corsHeaders,
//         },
//       );
//     }

//     await StandingLeague.findByIdAndDelete(id);

//     return NextResponse.json(
//       { success: true },
//       { headers: corsHeaders },
//     );
//   } catch (error) {
//     console.error("DELETE STANDING LEAGUE:", error);

//     return NextResponse.json(
//       { error: "Delete failed" },
//       {
//         status: 500,
//         headers: corsHeaders,
//       },
//     );
//   }
// }







import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { connectDB } from "@/src/lib/mongodb";
import StandingLeague from "@/src/models/StandingLeague";
import { getCorsHeaders } from "@/src/lib/cors";

export const dynamic = "force-dynamic";

function normalizeGroups(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  return [
    ...new Set(
      value
        .filter((g): g is string => typeof g === "string")
        .map((g) => g.trim().toUpperCase())
        .filter(Boolean),
    ),
  ];
}

function normalizeOrder(value: unknown): number {
  const order = Number(value);

  if (
    !Number.isInteger(order) ||
    order < 1 ||
    order > 999999
  ) {
    return 999;
  }

  return order;
}

function isValidOrder(value: unknown): boolean {
  const order = Number(value);

  return (
    Number.isInteger(order) &&
    order >= 1 &&
    order <= 999999
  );
}

export async function OPTIONS(req: Request) {
  const origin = req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function GET(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const data = await StandingLeague.find({
      active: true,
    })
      .sort({
        createdAt: 1,
        _id: 1,
      })
      .lean();

    const ranked = data
      .map((league) => ({
        ...league,
        order: normalizeOrder(league.order),
      }))
      .sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === "domestic" ? -1 : 1;
        }

        return a.order - b.order;
      });

    return NextResponse.json(ranked, {
      headers: {
        ...corsHeaders,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("GET STANDING LEAGUES:", error);

    return NextResponse.json(
      { error: "League авахад алдаа гарлаа" },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

export async function POST(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const body = await req.json();

    const name = String(body.name || "").trim();

    if (!name) {
      return NextResponse.json(
        { error: "Тэмцээний нэр оруулна уу" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    if (
      body.order !== undefined &&
      !isValidOrder(body.order)
    ) {
      return NextResponse.json(
        { error: "Дараалал 1-999999 хооронд байх ёстой" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const created = await StandingLeague.create({
      name,

      shortName: String(body.shortName || "").trim(),

      logo: String(body.logo || ""),

      type:
        body.type === "domestic"
          ? "domestic"
          : "international",

      groups: normalizeGroups(body.groups),

      order: normalizeOrder(body.order),

      active: true,
    });

    return NextResponse.json(created, {
      headers: corsHeaders,
    });
  } catch (error) {
    console.error("CREATE STANDING LEAGUE:", error);

    return NextResponse.json(
      { error: "League нэмэхэд алдаа гарлаа" },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

export async function PATCH(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { id, update } = await req.json();

    if (
      !id ||
      !mongoose.Types.ObjectId.isValid(id) ||
      !update ||
      typeof update !== "object" ||
      Array.isArray(update)
    ) {
      return NextResponse.json(
        { error: "Invalid id or update" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    const safeUpdate: Record<string, unknown> = {};

    if (update.name !== undefined) {
      safeUpdate.name = String(update.name).trim();
    }

    if (update.shortName !== undefined) {
      safeUpdate.shortName = String(update.shortName).trim();
    }

    if (update.logo !== undefined) {
      safeUpdate.logo = String(update.logo || "");
    }

    if (update.type !== undefined) {
      safeUpdate.type = update.type;
    }

    if (update.active !== undefined) {
      safeUpdate.active = update.active;
    }

    if (update.groups !== undefined) {
      safeUpdate.groups = normalizeGroups(update.groups);
    }

    if (update.order !== undefined) {
      if (!isValidOrder(update.order)) {
        return NextResponse.json(
          {
            error: "Дараалал 1-999999 хооронд байх ёстой",
          },
          {
            status: 400,
            headers: corsHeaders,
          },
        );
      }

      safeUpdate.order = Number(update.order);
    }

    const updated = await StandingLeague.findByIdAndUpdate(
      id,
      { $set: safeUpdate },
      {
        new: true,
        runValidators: true,
      },
    );

    if (!updated) {
      return NextResponse.json(
        { error: "Тэмцээн олдсонгүй" },
        {
          status: 404,
          headers: corsHeaders,
        },
      );
    }

    return NextResponse.json(
      {
        success: true,
        league: updated,
      },
      {
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error("UPDATE STANDING LEAGUE:", error);

    return NextResponse.json(
      { error: "Тэмцээн шинэчлэхэд алдаа гарлаа" },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}

export async function DELETE(req: Request) {
  const origin = req.headers.get("origin");
  const corsHeaders = getCorsHeaders(origin);

  try {
    await connectDB();

    const { id } = await req.json();

    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { error: "Invalid id" },
        {
          status: 400,
          headers: corsHeaders,
        },
      );
    }

    await StandingLeague.findByIdAndDelete(id);

    return NextResponse.json(
      { success: true },
      {
        headers: corsHeaders,
      },
    );
  } catch (error) {
    console.error("DELETE STANDING LEAGUE:", error);

    return NextResponse.json(
      { error: "Delete failed" },
      {
        status: 500,
        headers: corsHeaders,
      },
    );
  }
}