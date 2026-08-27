// import { NextRequest, NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import jwt from "jsonwebtoken";

// export const dynamic = "force-dynamic";

// interface TokenPayload {
//   userId: string;
// }

// const SECRET = process.env.JWT_SECRET as string;

// const emptyMe = {
//   user: null,
//   email: null,
//   hasEmail: false,
//   isPro: false,
//   proExpires: null,
// };

// function noStoreJson(data: unknown, status = 200) {
//   return NextResponse.json(data, {
//     status,
//     headers: {
//       "Cache-Control": "no-store, no-cache, must-revalidate",
//     },
//   });
// }

// export async function GET(req: NextRequest) {
//   try {
//     const token = req.cookies.get("token")?.value;

//     if (!token) {
//       return noStoreJson(emptyMe);
//     }

//     let decoded: TokenPayload;

//     try {
//       decoded = jwt.verify(token, SECRET) as TokenPayload;
//     } catch {
//       return noStoreJson(emptyMe);
//     }

//     const deviceId = req.headers.get("x-device-id");

//     await connectDB();

//     const user = await User.findById(decoded.userId)
//       .select("username email proExpires activeDeviceId")
//       .lean();

//     if (!user) {
//       return noStoreJson(emptyMe);
//     }

//     if (user.activeDeviceId && user.activeDeviceId !== deviceId) {
//       return noStoreJson({
//         ...emptyMe,
//         forceLogout: true,
//       });
//     }

//     const isPro =
//       !!user.proExpires &&
//       new Date(user.proExpires).getTime() > Date.now();

//     return noStoreJson({
//       user: user.username,
//       email: user.email || null,
//       hasEmail: !!user.email,
//       isPro,
//       proExpires: user.proExpires || null,
//     });
//   } catch (err) {
//     console.log("ME ERROR:", err);

//     return noStoreJson(
//       {
//         ...emptyMe,
//         temporaryError: true,
//       },
//       503
//     );
//   }
// }





import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import { getCorsHeaders } from "@/src/lib/cors";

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

function getTokenFromRequest(req: NextRequest) {
  // APP → Authorization: Bearer <token>
  const authorization =
    req.headers.get("authorization");

  if (
    authorization?.startsWith("Bearer ")
  ) {
    return authorization.slice(7);
  }

  // WEB → HttpOnly cookie
  return req.cookies.get("token")?.value || null;
}

function noStoreJson(
  data: unknown,
  req: NextRequest,
  status = 200,
) {
  const origin =
    req.headers.get("origin");

  return NextResponse.json(data, {
    status,

    headers: {
      ...getCorsHeaders(origin),

      "Cache-Control":
        "no-store, no-cache, must-revalidate",
    },
  });
}

export async function OPTIONS(
  req: NextRequest,
) {
  const origin =
    req.headers.get("origin");

  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(origin),
  });
}

export async function GET(
  req: NextRequest,
) {
  try {
    const token =
      getTokenFromRequest(req);

    if (!token) {
      return noStoreJson(
        emptyMe,
        req,
      );
    }

    let decoded: TokenPayload;

    try {
      decoded = jwt.verify(
        token,
        SECRET,
      ) as TokenPayload;
    } catch {
      return noStoreJson(
        emptyMe,
        req,
      );
    }

    const deviceId =
      req.headers.get(
        "x-device-id",
      );

    await connectDB();

    const user =
      await User.findById(
        decoded.userId,
      )
        .select(
          "username email proExpires activeDeviceId",
        )
        .lean();

    if (!user) {
      return noStoreJson(
        emptyMe,
        req,
      );
    }

    /*
     * Device check.
     * Хэрэв deviceId ирсэн үед л шалгана.
     * Ингэснээр зарим web request дээр
     * device header байхгүйгээс forceLogout
     * буруу болохгүй.
     */

    if (
      deviceId &&
      user.activeDeviceId &&
      user.activeDeviceId !==
        deviceId
    ) {
      return noStoreJson(
        {
          ...emptyMe,
          forceLogout: true,
        },
        req,
      );
    }

    const isPro =
      !!user.proExpires &&
      new Date(
        user.proExpires,
      ).getTime() >
        Date.now();

    return noStoreJson(
      {
        user: user.username,

        email:
          user.email || null,

        hasEmail:
          !!user.email,

        isPro,

        proExpires:
          user.proExpires ||
          null,
      },
      req,
    );
  } catch (err) {
    console.log(
      "ME ERROR:",
      err,
    );

    return noStoreJson(
      {
        ...emptyMe,
        temporaryError: true,
      },
      req,
      503,
    );
  }
}