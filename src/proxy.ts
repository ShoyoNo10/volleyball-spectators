import { NextRequest, NextResponse } from "next/server";

const CLOUDINARY_HOST = "res.cloudinary.com";

export function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  // next/image-ээр дамжин ачаалагдаж буй зураг
  if (pathname === "/_next/image") {
    const imageUrl = searchParams.get("url");

    if (imageUrl) {
      try {
        const decodedUrl = decodeURIComponent(imageUrl);
        const parsedUrl = new URL(decodedUrl);

        if (parsedUrl.hostname === CLOUDINARY_HOST) {
          return new NextResponse("Cloudinary image disabled", {
            status: 404,
          });
        }
      } catch {
        // Local зураг эсвэл буруу URL байвал хэвийн үргэлжлүүлнэ
      }
    }
  }

  const response = NextResponse.next();

  // Энгийн <img> ашигласан Cloudinary зургуудыг бас хаана
  response.headers.set(
    "Content-Security-Policy",
    [
      "default-src 'self'",
      "img-src 'self' data: blob: https://*.r2.dev https://pub-*.r2.dev",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "font-src 'self' data:",
      "connect-src 'self' https: wss:",
      "media-src 'self' https: blob:",
      "frame-src 'self' https:",
    ].join("; ")
  );

  return response;
}

export const config = {
  matcher: [
    /*
     * API болон static файлуудаас бусад бүх хүсэлт.
     * _next/image-ийг зориуд оруулсан.
     */
    "/((?!api|_next/static|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};