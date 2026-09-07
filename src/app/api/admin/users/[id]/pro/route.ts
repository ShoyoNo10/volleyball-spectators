import { NextRequest, NextResponse } from "next/server";

import { connectDB } from "@/src/lib/mongodb";
import User from "@/src/models/User";
import { isAdminRequest } from "@/src/lib/adminApiAuth";

export const dynamic = "force-dynamic";

type Body = {
  action?: "grant" | "remove";
  months?: number;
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

    // =========================
    // PRO REMOVE
    // =========================

    if (body.action === "remove") {
      user.proExpires = null;

      await user.save();

      return NextResponse.json({
        success: true,
        message: "Pro эрх хасагдлаа",
        isPro: false,
        proExpires: null,
      });
    }

    // =========================
    // PRO GRANT
    // =========================

    if (body.action === "grant") {
      const months = Number(body.months);

      if (
        !months ||
        months < 1 ||
        months > 120
      ) {
        return NextResponse.json(
          {
            error: "Буруу хугацаа",
          },
          {
            status: 400,
          }
        );
      }

      const now = new Date();

      /*
       * Хэрэв одоо Pro байгаа бол
       * одоогийн expiry дээр нэмж сунгана.
       *
       * Хэрэв Pro дууссан бол
       * өнөөдрөөс эхэлж тооцно.
       */

      let baseDate = now;

      if (
        user.proExpires &&
        new Date(user.proExpires).getTime() >
          now.getTime()
      ) {
        baseDate = new Date(user.proExpires);
      }

      const newExpiry = new Date(baseDate);

      newExpiry.setMonth(
        newExpiry.getMonth() + months
      );

      user.proExpires = newExpiry;

      await user.save();

      return NextResponse.json({
        success: true,

        message: `${months} сарын Pro эрх нэмэгдлээ`,

        isPro: true,

        proExpires: user.proExpires,
      });
    }

    return NextResponse.json(
      {
        error: "Action буруу байна",
      },
      {
        status: 400,
      }
    );
  } catch (error) {
    console.error(
      "ADMIN USER PRO ERROR:",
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