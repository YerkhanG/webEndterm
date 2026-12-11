import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { errorText } from "../api/client";
import { gamesService } from "../api/gamesService";
import { useAuth } from "../context/AuthContext";
import { GENRES } from "../utils";

// Used for both "create game" (/games/new) and "edit game" (/games/:id/edit)
export default function GameFormPage() {
  const { id } = useParams(); // only exists on the edit route
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ title: "", genre: "other", description: "" });
  const [ownerId, setOwnerId] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  // edit mode: load the game and fill the form
  useEffect(() => {
    if (!isEdit) return;
    gamesService
      .get(id)
      .then((game) => {
        setForm({ title: game.title, genre: game.genre, description: game.description });
        setOwnerId(game.user_id);
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoading(false));
  }, [id]);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      const saved = isEdit ? await gamesService.update(id, form) : await gamesService.create(form);
      navigate(`/games/${saved.id}`);
    } catch (err) {
      setError(errorText(err));
      setSaving(false);
    }
  }

  if (loading) return <p className="muted">Loading...</p>;
  if (isEdit && ownerId !== null && ownerId !== user.id) {
    return (
      <div>
        <p className="error">You can only edit your own games.</p>
        <Link to={`/games/${id}`}>Back to the game</Link>
      </div>
    );
  }
  if (isEdit && ownerId === null) {
    return (
      <div>
        <p className="error">{error || "This game does not exist."}</p>
        <Link to="/">Back to games</Link>
      </div>
    );
  }

  return (
    <div className="narrow">
      <h1>{isEdit ? "Edit game" : "New game"}</h1>
      <form className="card form" onSubmit={handleSubmit}>
        <label>
          Title
          <input name="title" value={form.title} onChange={handleChange} maxLength="100" required />
        </label>
        <label>
          Genre
          <select name="genre" value={form.genre} onChange={handleChange}>
            {GENRES.map((g) => (
              <option key={g.value} value={g.value}>
                {g.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Description
          <textarea name="description" rows="4" value={form.description} onChange={handleChange} />
        </label>
        {error && <p className="error">{error}</p>}
        <div className="row">
          <button className="btn" disabled={saving}>
            {isEdit ? "Save changes" : "Create game"}
          </button>
          <Link to={isEdit ? `/games/${id}` : "/"} className="btn btn-light">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
