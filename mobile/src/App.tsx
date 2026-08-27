import { HashRouter, Navigate, Route, Routes } from "react-router-dom";

import LivePage from "./pages/Live";
import AppLayout from "./layout/AppLayout";

function Placeholder({ title }: { title: string }) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <h1 className="text-2xl font-black">{title}</h1>
    </div>
  );
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/news" element={<Placeholder title="Мэдээ" />} />

          <Route path="/teams" element={<Placeholder title="Багууд" />} />

          <Route path="/schedule" element={<Placeholder title="Хуваарь" />} />

          <Route
            path="/statistics"
            element={<Placeholder title="Статистик" />}
          />

          <Route path="/standings" element={<Placeholder title="Хүснэгт" />} />
          
          <Route path="/live" element={<LivePage />} />

          <Route path="/packages" element={<Placeholder title="Pro эрх" />} />

          <Route path="/login" element={<Placeholder title="Нэвтрэх" />} />

          <Route path="/signup" element={<Placeholder title="Бүртгүүлэх" />} />

          <Route
            path="/ranking"
            element={<Placeholder title="Дэлхийн чансаа" />}
          />

          <Route path="/contact" element={<Placeholder title="Холбогдох" />} />
        </Route>

        <Route path="/" element={<Navigate to="/news" replace />} />

        <Route path="*" element={<Navigate to="/news" replace />} />
      </Routes>
    </HashRouter>
  );
}
