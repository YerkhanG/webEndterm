import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { errorText } from "../api/client";
import { gamesService } from "../api/gamesService";
import Pagination from "../components/Pagination";
import { useAuth } from "../context/AuthContext";
import useApi from "../hooks/useApi";
import { GENRES, genreLabel, getPage, updateParams } from "../utils";

const PAGE_SIZE = 6;

const SORT_OPTIONS = [
  { value: "-created_at", label: "Newest" },
  { value: "created_at", label: "Oldest" },
  { value: "title", label: "Title A-Z" },
  { value: "-top_score", label: "Highest top score" },
  { value: "-average_rating", label: "Best rated" },
  { value: "-scores_count", label: "Most scores" },
];

export default function GamesPage() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // everything the user chose is saved in the URL, so a reload keeps it
  const search = searchParams.get("search") || "";
  const genre = searchParams.get("genre") || "";
  const ordering = searchParams.get("ordering") || "-created_at";
  const page = getPage(searchParams);

  const [searchText, setSearchText] = useState(search);
  useEffect(() => setSearchText(search), [search]); // keep the input in sync with the URL

  const { data, error, loading } = useApi(
    () => gamesService.list({ search, genre, ordering, page, page_size: PAGE_SIZE }),
    [search, genre, ordering, page]
  );

  // if the page number is too big, go back to page 1
  useEffect(() => {
    if (error && error.status === 404 && page > 1) updateParams(setSearchParams, { page: "" });
  }, [error]);

  function handleSearch(event) {
    event.preventDefault();
    updateParams(setSearchParams, { search: searchText.trim(), page: "" });
  }

  return (
    <div>
      <div className="page-head">
        <h1>Games</h1>
        {user && (
          <Link to="/games/new" className="btn">
            + New game
          </Link>
        )}
      </div>
      {!user && (
        <p className="notice">
          You are browsing as a guest. <Link to="/login">Log in</Link> or <Link to="/register">sign up</Link> to add
          games, submit scores and write reviews.
        </p>
      )}

      <div className="toolbar">
        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Search games..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
          <button className="btn">Search</button>
        </form>
        <select value={genre} onChange={(e) => updateParams(setSearchParams, { genre: e.target.value, page: "" })}>
          <option value="">All genres</option>
          {GENRES.map((g) => (
            <option key={g.value} value={g.value}>
              {g.label}
            </option>
          ))}
        </select>
        <select
          value={ordering}
          onChange={(e) => updateParams(setSearchParams, { ordering: e.target.value, page: "" })}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              Sort: {option.label}
            </option>
          ))}
        </select>
      </div>

      {error && error.status !== 404 && <p className="error">{errorText(error)}</p>}
      {loading && !data && <p className="muted">Loading games...</p>}
      {data && data.count === 0 && <p className="muted">No games found.</p>}

      {data && data.count > 0 && (
        <>
          <div className="grid">
            {data.results.map((game) => (
              <Link to={`/games/${game.id}`} className="card game-card" key={game.id}>
                <span className="badge">{genreLabel(game.genre)}</span>
                <h3>{game.title}</h3>
                <p className="muted">by {game.username}</p>
                <div className="stats">
                  <span>Top score: {game.scores_count > 0 ? game.top_score : "-"}</span>
                  <span>
                    Rating: {game.reviews_count > 0 ? `${game.average_rating} (${game.reviews_count})` : "-"}
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <Pagination
            page={page}
            count={data.count}
            pageSize={PAGE_SIZE}
            onChange={(newPage) => updateParams(setSearchParams, { page: newPage > 1 ? String(newPage) : "" })}
          />
        </>
      )}
    </div>
  );
}
