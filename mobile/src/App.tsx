import { HashRouter, Navigate, Route, Routes } from "react-router-dom";

import LivePage from "./pages/Live";
import AppLayout from "./layout/AppLayout";
import LoginPage from "./pages/Login";
import SignupPage from "./pages/Signup";
import PackagesPage from "./pages/Packages";
import CheckoutPage from "./pages/Checkout";
import ForgotPasswordPage from "./pages/ForgotPassword";
import NewsPage from "./pages/News";
import TeamDetailPage from "./pages/TeamDetail";
import TeamsPage from "./pages/Teams";
import PlayerDetailPage from "./pages/PlayerDetail";
import SchedulePage from "./pages/Schedule";
import GameDetailPage from "./pages/GameDetail";
import StatisticsPage from "./pages/Statistics";
import StandingsPage from "./pages/Standings";
import ContactPage from "./pages/Contact";
import RankingPage from "./pages/Ranking";
import PredictionPage from "./pages/Prediction";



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
          <Route path="/teams" element={<TeamsPage />} />
<Route
  path="/schedule"
  element={<SchedulePage />}
/>
<Route
  path="/statistics"
  element={<StatisticsPage />}
/>
<Route
  path="/standings"
  element={<StandingsPage />}
/>
<Route
  path="/contact"
  element={<ContactPage />}
/>
<Route
  path="/ranking"
  element={<RankingPage />}
/>
<Route
  path="/predictions"
  element={<PredictionPage />}
/>
          <Route path="/schedule" element={<Placeholder title="Хуваарь" />} />

          <Route
            path="/statistics"
            element={<Placeholder title="Статистик" />}
          />

          <Route
  path="/games/:gameId"
  element={<GameDetailPage />}
/>

          <Route path="/teams/:teamId" element={<TeamDetailPage />} />
          <Route path="/players/:playerId" element={<PlayerDetailPage />} />
          <Route path="/standings" element={<Placeholder title="Хүснэгт" />} />

          <Route path="/live" element={<LivePage />} />

          <Route path="/packages" element={<PackagesPage />} />

          <Route path="/checkout" element={<CheckoutPage />} />

          <Route path="/login" element={<LoginPage />} />

          <Route path="/signup" element={<SignupPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/news" element={<NewsPage />} />
          <Route
            path="/ranking"
            element={<Placeholder title="Дэлхийн чансаа" />}
          />

         
        </Route>

        <Route path="/" element={<Navigate to="/news" replace />} />

        <Route path="*" element={<Navigate to="/news" replace />} />
      </Routes>
    </HashRouter>
  );
}
