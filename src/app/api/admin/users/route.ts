// import { NextRequest, NextResponse } from "next/server";

// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import { isAdminRequest } from "@/src/lib/adminApiAuth";

// export const dynamic = "force-dynamic";

// export async function GET(req: NextRequest) {
//   try {
//     if (!isAdminRequest(req)) {
//       return NextResponse.json(
//         { error: "Unauthorized" },
//         { status: 401 }
//       );
//     }

//     await connectDB();

//     const { searchParams } = new URL(req.url);

//     const search = searchParams.get("search")?.trim() || "";

//     const query = search
//       ? {
//           $or: [
//             {
//               username: {
//                 $regex: search,
//                 $options: "i",
//               },
//             },
//             {
//               email: {
//                 $regex: search,
//                 $options: "i",
//               },
//             },
//           ],
//         }
//       : {};

//     const users = await User.find(query)
//       .select(
//         "_id username email proExpires emailVerified createdAt activeDeviceId"
//       )
//       .sort({ createdAt: -1 })
//       .limit(300)
//       .lean();

//     const now = Date.now();

//     const result = users.map((user: any) => ({
//       _id: user._id.toString(),

//       username: user.username || null,
//       email: user.email || null,

//       emailVerified: !!user.emailVerified,

//       proExpires: user.proExpires || null,

//       isPro:
//         !!user.proExpires &&
//         new Date(user.proExpires).getTime() > now,

//       createdAt: user.createdAt || null,

//       hasActiveDevice: !!user.activeDeviceId,
//     }));

//     return NextResponse.json({
//       users: result,
//     });
//   } catch (error) {
//     console.error("ADMIN USERS GET ERROR:", error);

//     return NextResponse.json(
//       {
//         error: "Server error",
//       },
//       {
//         status: 500,
//       }
//     );
//   }
// }



import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import { isAdminRequest } from "@/src/lib/adminApiAuth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    await connectDB();

    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search")?.trim() || "";

    const query = search
      ? {
          $or: [
            {
              username: {
                $regex: search,
                $options: "i",
              },
            },
            {
              email: {
                $regex: search,
                $options: "i",
              },
            },
          ],
        }
      : {};

    const nowDate = new Date();
    const now = Date.now();

    const [users, totalUsers, totalPro] = await Promise.all([
      User.find(query)
        .select(
          "_id username email proExpires emailVerified createdAt activeDeviceId"
        )
        .sort({ createdAt: -1 })
        .limit(300)
        .lean(),

      User.countDocuments({}),

      User.countDocuments({
        proExpires: { $gt: nowDate },
      }),
    ]);

    const result = users.map((user: any) => ({
      _id: user._id.toString(),

      username: user.username || null,
      email: user.email || null,

      emailVerified: !!user.emailVerified,

      proExpires: user.proExpires || null,

      isPro:
        !!user.proExpires &&
        new Date(user.proExpires).getTime() > now,

      createdAt: user.createdAt || null,

      hasActiveDevice: !!user.activeDeviceId,
    }));

    return NextResponse.json({
      users: result,
      totalUsers,
      totalPro,
    });
  } catch (error) {
    console.error("ADMIN USERS GET ERROR:", error);

    return NextResponse.json(
      {
        error: "Server error",
      },
      {
        status: 500,
      }
    );
  }
}