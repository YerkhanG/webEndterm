# Game Leaderboard

A website where players can add games, submit their scores to a leaderboard and write reviews.

## What can you do on the site?

**Guest (not logged in)**
- See the list of games and search, filter by genre, sort and use pages
- Open a game and see its leaderboard and reviews

**Logged in user**
- Everything a guest can do, plus:
- Add a game, and edit or delete your own games
- Submit scores and delete your own scores
- Write a review (1 to 5 stars), edit or delete your own review (one review per game)
- Profile page with your info and lists of your scores and games

Sign up, log in and log out are all done on the site. There are no ready-made accounts, so you need to sign up first.

## Technologies

- Backend: Python, Django, Django REST Framework
- Database: PostgreSQL
- Frontend: React (Vite) and React Router
- Docker and Docker Compose (3 containers: database, backend, frontend)

## How to run it (Docker)

You need Docker and Docker Compose installed.

1. Copy the example settings file and make your own `.env`:
   ```
   cp .env.example .env
   ```
2. Open `.env` and change `SECRET_KEY` to a long random text and `POSTGRES_PASSWORD` to your own password. (The `.env` file is in `.gitignore`, so it is not uploaded to GitHub.)
3. Start everything:
   ```
   docker compose up --build
   ```
4. Open the site: http://localhost:3000
   (the API is also available at http://localhost:8000/api)

To stop: press `Ctrl+C` and run `docker compose down`.

If you change `POSTGRES_PASSWORD` after the first run, the old database still has the old password. Run `docker compose down -v` to delete the database and start again.

## Run without Docker (optional, for development)

1. Install PostgreSQL and create a database and a user.
2. Backend: set the variables from `.env.example` in your terminal (use `POSTGRES_HOST=localhost`), then:
   ```
   cd backend
   pip install -r requirements.txt
   python manage.py migrate
   python manage.py runserver
   ```
3. Frontend (in a second terminal):
   ```
   cd frontend
   npm install
   npm run dev
   ```
   Open http://localhost:5173 (the `/api` requests are forwarded to port 8000).

## Project structure

```
backend/
  config/           Django settings and main urls
  leaderboard/
    models.py       Game, Score, Review
    serializers.py  validation and JSON format
    views.py        the API endpoints
    permissions.py  only the owner can edit or delete
    pagination.py   page size settings
    urls.py         API routes
frontend/
  src/
    api/            all API calls (services), separate from the UI
    context/        AuthContext (login state)
    components/     Navbar, ProtectedRoute, Leaderboard, Reviews, ...
    pages/          Games, GameDetail, GameForm, Login, Register, Profile
docker-compose.yml  runs db + backend + frontend
postman_collection.json
API_DOCS.md
```

## How it works (short)

- **Database:** PostgreSQL with 3 own models (Game, Score, Review) and Django's User. A User has many Games, Scores and Reviews. A Game has many Scores and Reviews.
- **Login:** Django REST Framework token authentication. After login or sign up the server returns a token, the frontend saves it in `localStorage` and sends it in the `Authorization: Token ...` header. Logout deletes the token on the server.
- **Permissions:** guests can only read. Only the owner of a game, score or review can change or delete it (`IsOwnerOrReadOnly`).
- **Protected pages:** `ProtectedRoute` sends guests to the login page. After login they go back to the page they wanted.
- **Query parameters:** search, genre, sorting and page numbers are saved in the URL (for example `/?genre=puzzle&ordering=title&page=2`), so everything stays the same after reload.
- **Frontend and API:** all `fetch` calls are in `frontend/src/api/`. The components only call these services.
- **Docker:** nginx serves the built React app and sends `/api` requests to the Django container.

## API documentation and Postman

- API documentation: [API_DOCS.md](API_DOCS.md)
- Postman collection: [postman_collection.json](postman_collection.json)
  1. Start the app with Docker.
  2. In Postman choose Import and select the file.
  3. Open the collection and click Run. Run all requests in the given order.
  4. The first request creates two new test users with random names and passwords, so nothing is hardcoded. If your backend is not on `http://localhost:8000/api`, change the collection variable `baseUrl`.
