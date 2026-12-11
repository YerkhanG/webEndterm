# API Documentation

Base URL: `http://localhost:8000/api` (when using Docker you can also use `http://localhost:3000/api`, nginx sends it to the backend).

All requests and responses use JSON.

## Authentication

The API uses tokens. When you sign up or log in you get a `token`. For the endpoints that need login, send it in the header:

```
Authorization: Token <your token>
```

The token is deleted on the server when you log out.

Who can do what:

| Action | Guest | Logged in user |
|---|---|---|
| Read games, scores, reviews | yes | yes |
| Create games, scores, reviews | no (401) | yes |
| Edit or delete | no (401) | only your own (403 for other people's) |

## All endpoints (18)

| # | Method | URL | Login needed | What it does |
|---|---|---|---|---|
| 1 | POST | `/auth/register/` | no | Sign up |
| 2 | POST | `/auth/login/` | no | Log in |
| 3 | POST | `/auth/logout/` | yes | Log out (deletes the token) |
| 4 | GET | `/auth/me/` | yes | Info about the current user |
| 5 | GET | `/games/` | no | List games (filter, search, sort, pages) |
| 6 | POST | `/games/` | yes | Create a game |
| 7 | GET | `/games/{id}/` | no | One game |
| 8 | PUT | `/games/{id}/` | owner | Update a game (all fields) |
| 9 | PATCH | `/games/{id}/` | owner | Update a game (some fields) |
| 10 | DELETE | `/games/{id}/` | owner | Delete a game with its scores and reviews |
| 11 | GET | `/scores/` | no | List scores (the leaderboard) |
| 12 | POST | `/scores/` | yes | Submit a score |
| 13 | DELETE | `/scores/{id}/` | owner | Delete a score |
| 14 | GET | `/reviews/` | no | List reviews |
| 15 | POST | `/reviews/` | yes | Write a review |
| 16 | PUT | `/reviews/{id}/` | owner | Update a review (all fields) |
| 17 | PATCH | `/reviews/{id}/` | owner | Update a review (some fields) |
| 18 | DELETE | `/reviews/{id}/` | owner | Delete a review |

## Data models

- **User** (Django's built-in user): username, email, password
- **Game**: title (unique), description, genre, owner (User)
- **Score**: game, user, points
- **Review**: game, user, rating (1 to 5), text. One review per user per game.

Relationships: a User has many Games, Scores and Reviews. A Game has many Scores and Reviews. Deleting a Game deletes its Scores and Reviews.

Genres: `action`, `puzzle`, `rpg`, `strategy`, `sports`, `other`.

---

## Auth

### POST `/auth/register/`

Body:
```json
{ "username": "alex", "email": "alex@mail.com", "password": "MyStrongPass9" }
```
Rules: username and email are required and unique. The password must be at least 8 characters, not only numbers and not a very common password.

Success `201`:
```json
{
  "token": "fa5b674553d663ba41abd2914ecaf83166b2ce77",
  "user": {
    "id": 18,
    "username": "alex",
    "email": "alex@mail.com",
    "date_joined": "2026-12-07T03:24:29.032540Z",
    "games_count": 0,
    "scores_count": 0,
    "reviews_count": 0
  }
}
```
Errors: `400` with the errors for each field, for example `{ "password": ["This password is too common."] }`.

### POST `/auth/login/`

Body: `{ "username": "alex", "password": "MyStrongPass9" }`

Success `200`: same as register (token + user).
Errors: `400` `{ "non_field_errors": ["Invalid username or password."] }`

### POST `/auth/logout/`

No body. Needs the token.
Success `204` (empty). After this the old token gives `401`.

### GET `/auth/me/`

Needs the token. Success `200`: the user object (same as `user` above).

---

## Games

### GET `/games/`

Public. Query parameters (all optional):

| Parameter | Example | Meaning |
|---|---|---|
| `search` | `?search=tetris` | Looks in title and description |
| `genre` | `?genre=puzzle` | Only this genre |
| `username` | `?username=alex` | Only games added by this user |
| `ordering` | `?ordering=-top_score` | Sort. Options: `title`, `created_at`, `top_score`, `average_rating`, `scores_count`. A `-` in front means descending. Default is `-created_at` (newest first) |
| `page` | `?page=2` | Page number (default 1) |
| `page_size` | `?page_size=10` | Items per page (default 6, max 50) |

Success `200`:
```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 46,
      "title": "Tetris",
      "description": "Falling blocks",
      "genre": "puzzle",
      "user_id": 18,
      "username": "alex",
      "created_at": "2026-12-07T03:24:29.183043Z",
      "scores_count": 1,
      "reviews_count": 1,
      "top_score": 1200,
      "average_rating": 5.0
    }
  ]
}
```
`scores_count`, `reviews_count`, `top_score` and `average_rating` are calculated from the related scores and reviews (they are 0 when there are none).

Errors: `404` `{ "detail": "Invalid page." }` if the page does not exist.

### POST `/games/`

Needs the token. Body:
```json
{ "title": "Tetris", "genre": "puzzle", "description": "Falling blocks" }
```
`title` is required (max 100 characters, must be unique). `genre` is optional (default `other`). `description` is optional.

Success `201`: the game object (see above). The owner is the logged in user.
Errors: `400` (for example `{ "title": ["game with this title already exists."] }`), `401` if not logged in.

### GET `/games/{id}/`

Public. Success `200`: the game object. Error `404` if it does not exist.

### PUT `/games/{id}/` and PATCH `/games/{id}/`

Only the owner. PUT needs `title` (and you send all the fields), PATCH can send only the fields you want to change, for example `{ "description": "New text" }`.
Success `200`: the updated game object.
Errors: `400` validation, `401` not logged in, `403` not the owner, `404` not found.

### DELETE `/games/{id}/`

Only the owner. Success `204`. Its scores and reviews are deleted too.
Errors: `401`, `403`, `404`.

---

## Scores

### GET `/scores/`

Public. Query parameters (all optional):

| Parameter | Example | Meaning |
|---|---|---|
| `game` | `?game=46` | Only scores of this game (must be a number, otherwise `400`) |
| `username` | `?username=alex` | Only scores of this player |
| `search` | `?search=ale` | Looks in the player name |
| `ordering` | `?ordering=-created_at` | Options: `points`, `created_at` (`-` = descending). Default: highest points first, and for equal points the older score first |
| `page`, `page_size` | `?page=2&page_size=10` | Pagination (default 6 per page, max 50) |

Success `200` (paginated like the games list):
```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 77,
      "game": 46,
      "game_title": "Tetris",
      "user_id": 18,
      "username": "alex",
      "points": 1200,
      "created_at": "2026-12-07T03:24:29.195586Z"
    }
  ]
}
```

### POST `/scores/`

Needs the token. Body: `{ "game": 46, "points": 1200 }`
`points` must be a whole number from 0 up. The game must exist.
Success `201`: the score object.
Errors: `400` (for example `{ "points": ["Ensure this value is greater than or equal to 0."] }`), `401`.

### DELETE `/scores/{id}/`

Only the owner of the score. Success `204`. Errors: `401`, `403`, `404`.

---

## Reviews

### GET `/reviews/`

Public. Query parameters (all optional):

| Parameter | Example | Meaning |
|---|---|---|
| `game` | `?game=46` | Only reviews of this game (must be a number) |
| `username` | `?username=alex` | Only reviews written by this user |
| `search` | `?search=great` | Looks in the review text |
| `ordering` | `?ordering=-rating` | Options: `rating`, `created_at` (`-` = descending). Default: newest first |
| `page`, `page_size` | `?page=2` | Pagination (default 6 per page, max 50) |

Success `200` (paginated):
```json
{
  "count": 1,
  "next": null,
  "previous": null,
  "results": [
    {
      "id": 12,
      "game": 46,
      "user_id": 18,
      "username": "alex",
      "rating": 5,
      "text": "Great",
      "created_at": "2026-12-07T03:24:29.210393Z"
    }
  ]
}
```

### POST `/reviews/`

Needs the token. Body: `{ "game": 46, "rating": 5, "text": "Great" }`
`rating` must be from 1 to 5. `text` is optional. You can review a game only once.
Success `201`: the review object.
Errors: `400` (for example `{ "non_field_errors": ["You already reviewed this game."] }` or a rating error), `401`.

### PUT `/reviews/{id}/` and PATCH `/reviews/{id}/`

Only the author. Body example: `{ "rating": 4, "text": "Still good" }`. The game of a review cannot be changed (the `game` value is ignored on update).
Success `200`: the updated review.
Errors: `400`, `401`, `403`, `404`.

### DELETE `/reviews/{id}/`

Only the author. Success `204`. Errors: `401`, `403`, `404`.

---

## Status codes used

| Code | When |
|---|---|
| 200 | OK (read or update) |
| 201 | Created |
| 204 | Deleted / logged out (no body) |
| 400 | Wrong data (validation) |
| 401 | Not logged in or wrong token: `{ "detail": "Authentication credentials were not provided." }` |
| 403 | Logged in but not the owner: `{ "detail": "You do not have permission to perform this action." }` |
| 404 | Not found: `{ "detail": "No Game matches the given query." }` |
