// import { NextResponse } from "next/server";
// import { connectDB } from "@/src/lib/mongodb";
// import User from "@/src/models/User";
// import bcrypt from "bcryptjs";

// type SignupBody = {
//   username?: unknown;
//   password?: unknown;
//   deviceId?: unknown;
// };

// function pickString(x: unknown) {
//   return typeof x === "string" ? x : "";
// }

// export async function POST(req: Request) {
//   try {
//     const raw = (await req.json().catch(() => ({}))) as SignupBody;

//     const username = pickString(raw.username).trim();
//     const password = pickString(raw.password);
//     const deviceId = pickString(raw.deviceId).trim();

//     if (!username || !password) {
//       return NextResponse.json(
//         { error: "Нэвтрэх нэр болон нууц үг оруулна уу" },
//         { status: 400 },
//       );
//     }

//     if (username.length < 3) {
//       return NextResponse.json(
//         { error: "Нэвтрэх нэр хамгийн багадаа 3 тэмдэгт" },
//         { status: 400 },
//       );
//     }

//     if (/\s/.test(username)) {
//       return NextResponse.json(
//         { error: "Нэвтрэх нэр дотор зай ашиглаж болохгүй" },
//         { status: 400 },
//       );
//     }

//     if (!/^[a-zA-Z0-9_]+$/.test(username)) {
//       return NextResponse.json(
//         { error: "Нэвтрэх нэр зөвхөн үсэг, тоо, доогуур зураас ашиглана" },
//         { status: 400 },
//       );
//     }

//     if (password.length < 8) {
//       return NextResponse.json(
//         { error: "Нууц үг 8+ тэмдэгт" },
//         { status: 400 },
//       );
//     }

//     await connectDB();
 
//     const exists = await User.findOne({ username });

//     if (exists) {
//       return NextResponse.json(
//         { error: "Нэвтрэх нэр давхцаж байна" },
//         { status: 400 },
//       );
//     }

//     const hash = await bcrypt.hash(password, 10);

//     // await User.create({
//     //   username,
//     //   password: hash,

//     //   email: "",
//     //   emailVerified: false,

//     //   activeDeviceId: deviceId || "",

//     //   pro: false,
//     //   proExpires: null,
//     // });

//     await User.create({
//       username,
//       password: hash,

//       emailVerified: false,

//       activeDeviceId: deviceId || "",

//       pro: false,
//       proExpires: null,
//     });

//     return NextResponse.json({ ok: true });
//   } catch (err) {
//     console.log("SIGNUP ERROR:", err);

//     return NextResponse.json({ error: "server" }, { status: 500 });
//   }
// }






import { NextResponse } from "next/server";
import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import bcrypt from "bcryptjs";
import { getCorsHeaders } from "@/src/lib/cors";

type SignupBody = {
  username?: unknown;
  password?: unknown;
  deviceId?: unknown;
};

function pickString(x: unknown) {
  return typeof x === "string" ? x : "";
}

function jsonWithCors(
  req: Request,
  data: unknown,
  status = 200,
) {
  return NextResponse.json(data, {
    status,
    headers: getCorsHeaders(req.headers.get("origin")),
  });
}

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req.headers.get("origin")),
  });
}

export async function POST(req: Request) {
  try {
    const raw = (await req.json().catch(() => ({}))) as SignupBody;

    const username = pickString(raw.username).trim();
    const password = pickString(raw.password);
    const deviceId = pickString(raw.deviceId).trim();

    if (!username || !password) {
      return jsonWithCors(
        req,
        { error: "Нэвтрэх нэр болон нууц үг оруулна уу" },
        400,
      );
    }

    if (username.length < 3) {
      return jsonWithCors(
        req,
        { error: "Нэвтрэх нэр хамгийн багадаа 3 тэмдэгт" },
        400,
      );
    }

    if (/\s/.test(username)) {
      return jsonWithCors(
        req,
        { error: "Нэвтрэх нэр дотор зай ашиглаж болохгүй" },
        400,
      );
    }

    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      return jsonWithCors(
        req,
        {
          error:
            "Нэвтрэх нэр зөвхөн үсэг, тоо, доогуур зураас ашиглана",
        },
        400,
      );
    }

    if (password.length < 8) {
      return jsonWithCors(
        req,
        { error: "Нууц үг 8+ тэмдэгт" },
        400,
      );
    }

    await connectDB();

    const exists = await User.findOne({ username });

    if (exists) {
      return jsonWithCors(
        req,
        { error: "Нэвтрэх нэр давхцаж байна" },
        400,
      );
    }

    const hash = await bcrypt.hash(password, 10);

    await User.create({
      username,
      password: hash,
      emailVerified: false,
      activeDeviceId: deviceId || "",
      pro: false,
      proExpires: null,
    });

    return jsonWithCors(req, { ok: true });
  } catch (err) {
    console.log("SIGNUP ERROR:", err);

    return jsonWithCors(
      req,
      { error: "server" },
      500,
    );
  }
}