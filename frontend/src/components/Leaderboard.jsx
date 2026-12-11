import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { errorText } from "../api/client";
import { scoresService } from "../api/scoresService";
import { useAuth } from "../context/AuthContext";
import useApi from "../hooks/useApi";
import { formatDate } from "../utils";
import Pagination from "./Pagination";

const PAGE_SIZE = 10;

// Score table for one game + the form to submit a new score (logged in users only)
export default function Leaderboard({ gameId, page, onPageChange, onChange }) {
  const { user } = useAuth();
  const [reloadKey, setReloadKey] = useState(0);
  const [points, setPoints] = useState("");
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const { data, error, loading } = useApi(
    () => scoresService.list({ game: gameId, page, page_size: PAGE_SIZE }), // best score first (API default)
    [gameId, page, reloadKey]
  );

  // if this page doesn't exist anymore (for example the last score was deleted), go to page 1
  useEffect(() => {
    if (error && error.status === 404 && page > 1) onPageChange(1);
  }, [error]);

  function refresh() {
    setReloadKey((key) => key + 1);
    onChange(); // the game stats (top score, count) changed
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      await scoresService.create({ game: gameId, points: Number(points) });
      setPoints("");
      refresh();
    } catch (err) {
      setFormError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(scoreId) {
    if (!window.confirm("Delete this score?")) return;
    try {
      await scoresService.remove(scoreId);
      refresh();
    } catch (err) {
      setFormError(errorText(err));
    }
  }

  return (
    <section className="card">
      <h2>Leaderboard</h2>

      {user ? (
        <form className="inline-form" onSubmit={handleSubmit}>
          <input
            type="number"
            min="0"
            step="1"
            placeholder="Your score"
            value={points}
            onChange={(e) => setPoints(e.target.value)}
            required
          />
          <button className="btn" disabled={saving}>
            Submit score
          </button>
        </form>
      ) : (
        <p className="notice">
          <Link to="/login">Log in</Link> to submit your own score.
        </p>
      )}
      {formError && <p className="error">{formError}</p>}

      {error && error.status !== 404 && <p className="error">{errorText(error)}</p>}
      {loading && !data && <p className="muted">Loading scores...</p>}
      {data && data.count === 0 && <p className="muted">No scores yet. Be the first!</p>}

      {data && data.count > 0 && (
        <>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Player</th>
                <th>Points</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.results.map((score, index) => (
                <tr key={score.id}>
                  <td>{(page - 1) * PAGE_SIZE + index + 1}</td>
                  <td>{score.username}</td>
                  <td>
                    <strong>{score.points}</strong>
                  </td>
                  <td>{formatDate(score.created_at)}</td>
                  <td>
                    {user && user.id === score.user_id && (
                      <button className="btn btn-danger btn-small" onClick={() => handleDelete(score.id)}>
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onChange={onPageChange} />
        </>
      )}
    </section>
  );
}
