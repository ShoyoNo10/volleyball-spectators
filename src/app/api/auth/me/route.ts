// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import jwt from "jsonwebtoken";

// interface TokenPayload {
//   userId: string;
//   pro?: boolean;
// }

// const SECRET = process.env.JWT_SECRET as string;

// const emptyMe = {
//   user: null,
//   email: null,
//   hasEmail: false,
//   isPro: false,
//   proExpires: null,
// };

// export async function GET(req: Request) {
//   const cookie = req.headers.get("cookie");
//   const tokenMatch = cookie?.match(/token=([^;]+)/);

//   if (!tokenMatch) {
//     return NextResponse.json(emptyMe);
//   }

//   const token = tokenMatch[1];

//   try {
//     const decoded = jwt.verify(token, SECRET) as TokenPayload;

//     await connectDB();

//     const user = await User.findById(decoded.userId).lean();

//     if (!user) {
//       return NextResponse.json(emptyMe);
//     }

//     const deviceId = req.headers.get("x-device-id");

//     if (user.activeDeviceId && user.activeDeviceId !== deviceId) {
//       return NextResponse.json({
//         ...emptyMe,
//         forceLogout: true,
//       });
//     }

//     const isPro =
//       user.proExpires &&
//       new Date(user.proExpires).getTime() > Date.now();

//     return NextResponse.json({
//       user: user.username,
//       email: user.email || null,
//       hasEmail: !!user.email,
//       isPro: !!isPro,
//       proExpires: user.proExpires || null,
//     });
//   } catch (err) {
//     console.log("ME ERROR:", err);

//     return NextResponse.json(
//       {
//         ...emptyMe,
//         temporaryError: true,
//       },
//       { status: 503 },
//     );
//   }
// }



import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import jwt from "jsonwebtoken";

export const dynamic = "force-dynamic";

interface TokenPayload {
  userId: string;
}

const SECRET = process.env.JWT_SECRET as string;

const emptyMe = {
  user: null,
  email: null,
  hasEmail: false,
  isPro: false,
  proExpires: null,
};

function noStoreJson(data: unknown, status = 200) {
  return NextResponse.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store, no-cache, must-revalidate",
    },
  });
}

export async function GET(req: NextRequest) {
  try {
    const token = req.cookies.get("token")?.value;

    if (!token) {
      return noStoreJson(emptyMe);
    }

    let decoded: TokenPayload;

    try {
      decoded = jwt.verify(token, SECRET) as TokenPayload;
    } catch {
      return noStoreJson(emptyMe);
    }

    const deviceId = req.headers.get("x-device-id");

    await connectDB();

    const user = await User.findById(decoded.userId)
      .select("username email proExpires activeDeviceId")
      .lean();

    if (!user) {
      return noStoreJson(emptyMe);
    }

    if (user.activeDeviceId && user.activeDeviceId !== deviceId) {
      return noStoreJson({
        ...emptyMe,
        forceLogout: true,
      });
    }

    const isPro =
      !!user.proExpires &&
      new Date(user.proExpires).getTime() > Date.now();

    return noStoreJson({
      user: user.username,
      email: user.email || null,
      hasEmail: !!user.email,
      isPro,
      proExpires: user.proExpires || null,
    });
  } catch (err) {
    console.log("ME ERROR:", err);

    return noStoreJson(
      {
        ...emptyMe,
        temporaryError: true,
      },
      503
    );
  }
}