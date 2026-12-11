import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { errorText } from "../api/client";
import { gamesService } from "../api/gamesService";
import Leaderboard from "../components/Leaderboard";
import Reviews from "../components/Reviews";
import { useAuth } from "../context/AuthContext";
import useApi from "../hooks/useApi";
import { genreLabel, getPage, updateParams } from "../utils";

export default function GameDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [reloadKey, setReloadKey] = useState(0);
  const [deleteError, setDeleteError] = useState("");

  // page numbers of the two lists are in the URL: ?spage=2&rpage=3
  const scoresPage = getPage(searchParams, "spage");
  const reviewsPage = getPage(searchParams, "rpage");

  const { data: game, error, loading } = useApi(() => gamesService.get(id), [id, reloadKey]);

  async function handleDelete() {
    if (!window.confirm("Delete this game with all its scores and reviews?")) return;
    try {
      await gamesService.remove(id);
      navigate("/");
    } catch (err) {
      setDeleteError(errorText(err));
    }
  }

  if (error) {
    return (
      <div>
        <p className="error">{error.status === 404 ? "This game does not exist." : errorText(error)}</p>
        <Link to="/">Back to games</Link>
      </div>
    );
  }
  if (loading && !game) return <p className="muted">Loading...</p>;

  const isOwner = user && user.id === game.user_id;

  return (
    <div>
      <Link to="/">&larr; All games</Link>

      <div className="card game-header">
        <div className="page-head">
          <div>
            <span className="badge">{genreLabel(game.genre)}</span>
            <h1>{game.title}</h1>
            <p className="muted">Added by {game.username}</p>
          </div>
          {isOwner && (
            <div className="row">
              <Link to={`/games/${game.id}/edit`} className="btn btn-light">
                Edit
              </Link>
              <button className="btn btn-danger" onClick={handleDelete}>
                Delete
              </button>
            </div>
          )}
        </div>
        {game.description && <p>{game.description}</p>}
        <div className="stats">
          <span>Top score: {game.scores_count > 0 ? game.top_score : "-"}</span>
          <span>Scores: {game.scores_count}</span>
          <span>
            Rating: {game.reviews_count > 0 ? `${game.average_rating} / 5 (${game.reviews_count} reviews)` : "no reviews"}
          </span>
        </div>
        {deleteError && <p className="error">{deleteError}</p>}
      </div>

      <Leaderboard
        gameId={game.id}
        page={scoresPage}
        onPageChange={(p) => updateParams(setSearchParams, { spage: p > 1 ? String(p) : "" })}
        onChange={() => setReloadKey((key) => key + 1)}
      />
      <Reviews
        gameId={game.id}
        page={reviewsPage}
        onPageChange={(p) => updateParams(setSearchParams, { rpage: p > 1 ? String(p) : "" })}
        onChange={() => setReloadKey((key) => key + 1)}
      />
    </div>
  );
}
