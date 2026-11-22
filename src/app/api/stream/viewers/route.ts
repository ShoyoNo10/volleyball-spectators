
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const rawUrl = req.nextUrl.searchParams.get("url");

    if (!rawUrl) {
      return NextResponse.json(
        { error: "URL шаардлагатай" },
        { status: 400 }
      );
    }

    const parsed = new URL(rawUrl);

    if (parsed.protocol !== "https:") {
      return NextResponse.json(
        { error: "Invalid protocol" },
        { status: 400 }
      );
    }

    const host = parsed.hostname.toLowerCase();

    if (
      !/^customer-[a-z0-9-]+\.cloudflarestream\.com$/.test(host)
    ) {
      return NextResponse.json(
        { error: "Invalid Cloudflare URL" },
        { status: 400 }
      );
    }

    const parts = parsed.pathname.split("/").filter(Boolean);
    const inputId = parts[0];

    if (
      !inputId ||
      !/^[a-zA-Z0-9_-]{1,128}$/.test(inputId)
    ) {
      return NextResponse.json(
        { error: "Invalid stream ID" },
        { status: 400 }
      );
    }

    const endpoint = `https://${host}/${inputId}/views`;

    const response = await fetch(endpoint, {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: "Viewer count unavailable" },
        { status: 502 }
      );
    }

    const data = await response.json();

    if (
      typeof data.liveViewers !== "number" ||
      !Number.isFinite(data.liveViewers)
    ) {
      return NextResponse.json(
        { error: "Invalid viewer count" },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { liveViewers: data.liveViewers },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Viewer count unavailable" },
      { status: 502 }
    );
  }
}
