import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { connectDB } from "@/src/lib/mongodb";

import User from "@/src/models/User";
import Access from "@/src/models/Access";
import Invoice from "@/src/models/Invoice";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const username = String(body?.username || "").trim();
    const password = String(body?.password || "");

    if (!username || !password) {
      return NextResponse.json(
        {
          error: "Хэрэглэгчийн нэр болон нууц үг шаардлагатай.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ username });

    if (!user) {
      return NextResponse.json(
        {
          error: "Хэрэглэгчийн нэр эсвэл нууц үг буруу байна.",
        },
        { status: 401 }
      );
    }

    const passwordMatches = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatches) {
      return NextResponse.json(
        {
          error: "Хэрэглэгчийн нэр эсвэл нууц үг буруу байна.",
        },
        { status: 401 }
      );
    }

    const userId = user._id;

    // 1. Access устгах
    await Access.deleteMany({ userId });

    // 2. Invoice устгах
    await Invoice.deleteMany({ userId });

    // 3. User account устгах
    await User.deleteOne({ _id: userId });

    return NextResponse.json({
      success: true,
      message: "Бүртгэл амжилттай устлаа.",
    });
  } catch (error) {
    console.error("DELETE ACCOUNT ERROR:", error);

    return NextResponse.json(
      {
        error: "Бүртгэл устгахад серверийн алдаа гарлаа.",
      },
      { status: 500 }
    );
  }
}