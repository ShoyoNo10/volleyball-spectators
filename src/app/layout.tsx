import "./globals.css";
import Navbar from "../components/Navbar";
import Navbar2Wrapper from "../components/Navbar2Wrapper";
import FooterWrapper from "../components/FooterWrapper";
import { Analytics } from "@vercel/analytics/next";
import PushNotifications from "../components/PushNotifications";

export const metadata = {
  title: "VolleyLive – Volleyball Live Stream & Volleyball Schedule Mongolia",
  description:
    "VolleyLive.mn – Volleyball live үзэх, волейболын хуваарь, багууд, тоглогчдын статистик. Монголын волейболын live платформ.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Navbar />
        <Navbar2Wrapper />
        {children}
        <FooterWrapper />
        <Analytics />
        <PushNotifications />
      </body>
    </html>
  );
}
