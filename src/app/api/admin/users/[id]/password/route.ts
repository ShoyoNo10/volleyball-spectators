import { NextRequest, NextResponse } from "next/server";

import bcrypt from "bcryptjs";

import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import { isAdminRequest } from "@/src/lib/adminApiAuth";

export const dynamic = "force-dynamic";

type Body = {
  password?: string;
};

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    if (!isAdminRequest(req)) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const { id } = await params;

    const body = (await req.json()) as Body;

    const password = body.password?.trim();

    if (!password) {
      return NextResponse.json(
        {
          error: "Password оруулна уу",
        },
        {
          status: 400,
        }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        {
          error:
            "Password хамгийн багадаа 8 тэмдэгт байна",
        },
        {
          status: 400,
        }
      );
    }

    // const hasUppercase = /[A-Z]/.test(password);

    // const hasLowercase = /[a-z]/.test(password);

    // const hasSpecial =
    //   /[^A-Za-z0-9]/.test(password);

    // if (
    //   !hasUppercase ||
    //   !hasLowercase ||
    //   !hasSpecial
    // ) {
    //   return NextResponse.json(
    //     {
    //       error:
    //         "Password том үсэг, жижиг үсэг, тусгай тэмдэгт агуулсан байх ёстой",
    //     },
    //     {
    //       status: 400,
    //     }
    //   );
    // }


if (/\s/.test(password)) {
  return NextResponse.json(
    {
      error: "Password зай агуулж болохгүй",
    },
    {
      status: 400,
    }
  );
}

    
    await connectDB();

    const user = await User.findById(id);

    if (!user) {
      return NextResponse.json(
        {
          error: "User олдсонгүй",
        },
        {
          status: 404,
        }
      );
    }

    const hashedPassword =
      await bcrypt.hash(password, 12);

    user.password = hashedPassword;

    await user.save();

    return NextResponse.json({
      success: true,

      message:
        "Password амжилттай солигдлоо",
    });
  } catch (error) {
    console.error(
      "ADMIN PASSWORD ERROR:",
      error
    );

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