import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { authService } from "../api/authService";
import { errorText } from "../api/client";
import { gamesService } from "../api/gamesService";
import { scoresService } from "../api/scoresService";
import Pagination from "../components/Pagination";
import useApi from "../hooks/useApi";
import { formatDate, genreLabel, getPage, updateParams } from "../utils";

const PAGE_SIZE = 5;

export default function ProfilePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [reloadKey, setReloadKey] = useState(0);

  // ?spage=2&gpage=3 -> page of "my scores" and page of "my games"
  const scoresPage = getPage(searchParams, "spage");
  const gamesPage = getPage(searchParams, "gpage");

  // load the user again from the server, so the numbers are up to date
  const { data: me, error } = useApi(() => authService.me(), [reloadKey]);

  if (error) return <p className="error">{errorText(error)}</p>;
  if (!me) return <p className="muted">Loading...</p>;

  return (
    <div>
      <h1>My profile</h1>
      <div className="card">
        <p>
          <strong>Username:</strong> {me.username}
        </p>
        <p>
          <strong>Email:</strong> {me.email}
        </p>
        <p>
          <strong>Joined:</strong> {formatDate(me.date_joined)}
        </p>
        <div className="stats">
          <span>Games added: {me.games_count}</span>
          <span>Scores: {me.scores_count}</span>
          <span>Reviews: {me.reviews_count}</span>
        </div>
      </div>

      <MyScores
        username={me.username}
        page={scoresPage}
        reloadKey={reloadKey}
        onPageChange={(p) => updateParams(setSearchParams, { spage: p > 1 ? String(p) : "" })}
        onChange={() => setReloadKey((key) => key + 1)}
      />
      <MyGames
        username={me.username}
        page={gamesPage}
        reloadKey={reloadKey}
        onPageChange={(p) => updateParams(setSearchParams, { gpage: p > 1 ? String(p) : "" })}
      />
    </div>
  );
}

function MyScores({ username, page, reloadKey, onPageChange, onChange }) {
  const [deleteError, setDeleteError] = useState("");
  const { data, error } = useApi(
    () => scoresService.list({ username, ordering: "-created_at", page, page_size: PAGE_SIZE }),
    [username, page, reloadKey]
  );

  useEffect(() => {
    if (error && error.status === 404 && page > 1) onPageChange(1);
  }, [error]);

  async function handleDelete(scoreId) {
    if (!window.confirm("Delete this score?")) return;
    try {
      await scoresService.remove(scoreId);
      onChange();
    } catch (err) {
      setDeleteError(errorText(err));
    }
  }

  return (
    <section className="card">
      <h2>My scores</h2>
      {deleteError && <p className="error">{deleteError}</p>}
      {error && error.status !== 404 && <p className="error">{errorText(error)}</p>}
      {data && data.count === 0 && <p className="muted">You have not submitted any scores yet.</p>}
      {data && data.count > 0 && (
        <>
          <table>
            <thead>
              <tr>
                <th>Game</th>
                <th>Points</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {data.results.map((score) => (
                <tr key={score.id}>
                  <td>
                    <Link to={`/games/${score.game}`}>{score.game_title}</Link>
                  </td>
                  <td>
                    <strong>{score.points}</strong>
                  </td>
                  <td>{formatDate(score.created_at)}</td>
                  <td>
                    <button className="btn btn-danger btn-small" onClick={() => handleDelete(score.id)}>
                      Delete
                    </button>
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

function MyGames({ username, page, reloadKey, onPageChange }) {
  const { data, error } = useApi(
    () => gamesService.list({ username, page, page_size: PAGE_SIZE }),
    [username, page, reloadKey]
  );

  useEffect(() => {
    if (error && error.status === 404 && page > 1) onPageChange(1);
  }, [error]);

  return (
    <section className="card">
      <div className="page-head">
        <h2>My games</h2>
        <Link to="/games/new" className="btn btn-light">
          + New game
        </Link>
      </div>
      {error && error.status !== 404 && <p className="error">{errorText(error)}</p>}
      {data && data.count === 0 && <p className="muted">You have not added any games yet.</p>}
      {data && data.count > 0 && (
        <>
          <ul className="plain-list">
            {data.results.map((game) => (
              <li key={game.id}>
                <Link to={`/games/${game.id}`}>{game.title}</Link>
                <span className="badge">{genreLabel(game.genre)}</span>
                <span className="muted">{game.scores_count} scores</span>
              </li>
            ))}
          </ul>
          <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onChange={onPageChange} />
        </>
      )}
    </section>
  );
}
