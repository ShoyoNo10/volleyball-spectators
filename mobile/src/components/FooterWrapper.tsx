import { useLocation } from "react-router-dom";
import Footer from "./Footer";

const HIDDEN_ROUTES = ["/admin", "/checkout"];

export default function FooterWrapper() {
  const { pathname } = useLocation();

  const hide = HIDDEN_ROUTES.some(
    (route) =>
      pathname === route || pathname.startsWith(route + "/")
  );

  if (hide) return null;

  return <Footer />;
}