import { Outlet } from "react-router-dom";
import Navbar from "../components/Navbar";
import Navbar2Wrapper from "../components/Navbar2Wrapper";
import FooterWrapper from "../components/FooterWrapper";

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-[#05070D] text-white">
      <Navbar />
      <Navbar2Wrapper />

      <main className="pb-20">
        <Outlet />
      </main>

      <FooterWrapper />
    </div>
  );
}