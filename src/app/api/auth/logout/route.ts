// import { NextResponse } from "next/server";

// export async function POST() {
//   const res = NextResponse.json({ ok: true });

//   res.cookies.set("token", "", {
//     path: "/",
//     maxAge: 0,
//   });

//   return res;
// }



import { NextResponse } from "next/server";
import { getCorsHeaders } from "@/src/lib/cors";

export async function OPTIONS(req: Request) {
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(req.headers.get("origin")),
  });
}

export async function POST(req: Request) {
  const res = NextResponse.json(
    { ok: true },
    {
      headers: getCorsHeaders(req.headers.get("origin")),
    },
  );

  // Web cookie logout
  res.cookies.set("token", "", {
    path: "/",
    maxAge: 0,
  });

  return res;
}