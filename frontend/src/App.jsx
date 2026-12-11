import { Route, Routes } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import GameDetailPage from "./pages/GameDetailPage";
import GameFormPage from "./pages/GameFormPage";
import GamesPage from "./pages/GamesPage";
import LoginPage from "./pages/LoginPage";
import NotFoundPage from "./pages/NotFoundPage";
import ProfilePage from "./pages/ProfilePage";
import RegisterPage from "./pages/RegisterPage";

export default function App() {
  return (
    <>
      <Navbar />
      <main className="container">
        <Routes>
          {/* public pages (guests can open them) */}
          <Route path="/" element={<GamesPage />} />
          <Route path="/games/:id" element={<GameDetailPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* pages only for logged in users */}
          <Route
            path="/games/new"
            element={
              <ProtectedRoute>
                <GameFormPage key="new" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/games/:id/edit"
            element={
              <ProtectedRoute>
                <GameFormPage key="edit" />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </main>
    </>
  );
}
