import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { errorText } from "../api/client";
import { reviewsService } from "../api/reviewsService";
import { useAuth } from "../context/AuthContext";
import useApi from "../hooks/useApi";
import { formatDate } from "../utils";
import Pagination from "./Pagination";
import ReviewForm from "./ReviewForm";

const PAGE_SIZE = 5;

const stars = (rating) => "★".repeat(rating) + "☆".repeat(5 - rating);

// Reviews of one game + the form for the logged in user
export default function Reviews({ gameId, page, onPageChange, onChange }) {
  const { user } = useAuth();
  const [reloadKey, setReloadKey] = useState(0);

  const { data, error, loading } = useApi(
    () => reviewsService.list({ game: gameId, page, page_size: PAGE_SIZE }),
    [gameId, page, reloadKey]
  );

  // the review of the current user for this game (if there is one)
  const { data: mine } = useApi(
    () =>
      user
        ? reviewsService.list({ game: gameId, username: user.username })
        : Promise.resolve(null),
    [gameId, user, reloadKey]
  );
  const myReview = mine && mine.results.length > 0 ? mine.results[0] : null;

  useEffect(() => {
    if (error && error.status === 404 && page > 1) onPageChange(1);
  }, [error]);

  function refresh() {
    setReloadKey((key) => key + 1);
    onChange(); // the average rating changed
  }

  return (
    <section className="card">
      <h2>Reviews</h2>

      {user ? (
        mine ? (
          // "key" makes the form start fresh when the review changes
          <ReviewForm key={myReview ? myReview.id : "new"} gameId={gameId} review={myReview} onSaved={refresh} />
        ) : (
          <p className="muted">Loading...</p>
        )
      ) : (
        <p className="notice">
          <Link to="/login">Log in</Link> to write a review.
        </p>
      )}

      {error && error.status !== 404 && <p className="error">{errorText(error)}</p>}
      {loading && !data && <p className="muted">Loading reviews...</p>}
      {data && data.count === 0 && <p className="muted">No reviews yet.</p>}

      {data && data.count > 0 && (
        <>
          <ul className="review-list">
            {data.results.map((review) => (
              <li key={review.id}>
                <div className="review-head">
                  <strong>{review.username}</strong>
                  <span className="stars">{stars(review.rating)}</span>
                  <span className="muted">{formatDate(review.created_at)}</span>
                </div>
                {review.text && <p>{review.text}</p>}
              </li>
            ))}
          </ul>
          <Pagination page={page} count={data.count} pageSize={PAGE_SIZE} onChange={onPageChange} />
        </>
      )}
    </section>
  );
}
