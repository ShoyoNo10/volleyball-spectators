import { useLocation } from "react-router-dom";
import Navbar2 from "./Navbar2";

const HIDDEN_ROUTES = ["/live", "/packages", "/checkout"];

export default function Navbar2Wrapper() {
  const { pathname } = useLocation();

  const hide = HIDDEN_ROUTES.some(
    (route) =>
      pathname === route || pathname.startsWith(route + "/")
  );

  if (hide) return null;

  return <Navbar2 />;
}