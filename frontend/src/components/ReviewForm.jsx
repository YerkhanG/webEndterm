import { useState } from "react";
import { errorText } from "../api/client";
import { reviewsService } from "../api/reviewsService";

// Form to write a review. If "review" is given, it edits that review instead.
export default function ReviewForm({ gameId, review, onSaved }) {
  const [rating, setRating] = useState(review ? review.rating : 5);
  const [text, setText] = useState(review ? review.text : "");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (review) {
        await reviewsService.update(review.id, { rating: Number(rating), text });
      } else {
        await reviewsService.create({ game: gameId, rating: Number(rating), text });
      }
      onSaved();
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete your review?")) return;
    try {
      await reviewsService.remove(review.id);
      onSaved();
    } catch (err) {
      setError(errorText(err));
    }
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <h3>{review ? "Your review" : "Write a review"}</h3>
      <label>
        Rating
        <select value={rating} onChange={(e) => setRating(e.target.value)}>
          {[5, 4, 3, 2, 1].map((n) => (
            <option key={n} value={n}>
              {n} / 5
            </option>
          ))}
        </select>
      </label>
      <label>
        Comment (optional)
        <textarea rows="3" value={text} onChange={(e) => setText(e.target.value)} />
      </label>
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button className="btn" disabled={saving}>
          {review ? "Save changes" : "Post review"}
        </button>
        {review && (
          <button type="button" className="btn btn-danger" onClick={handleDelete}>
            Delete review
          </button>
        )}
      </div>
    </form>
  );
}
