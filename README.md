# tablebook

A table booking app for one small venue. Guests book a time slot online; staff manage the day's bookings.

**Status:** in progress. The booking API works and is tested; the guest pages come next.

## Stack

- **API:** Python 3.12, Django 5.2, Django REST Framework, PostgreSQL 16
- **Web:** Next.js 16 (App Router), TypeScript, Tailwind CSS
- **Tooling:** Docker Compose, Pytest, Ruff, ESLint, Prettier

## How to run

You need [Docker Desktop](https://www.docker.com/products/docker-desktop/) (or Docker Engine with Compose).

1. Create your local settings file:

   ```sh
   cp .env.example .env
   ```

2. Start everything:

   ```sh
   docker compose up --build
   ```

3. In a second terminal, add demo time slots and a `staff` user (password: `DEMO_STAFF_PASSWORD` in `.env`):

   ```sh
   docker compose exec api python manage.py seed
   ```

4. Open <http://localhost:3000>. The page should say the API and database are running.

The API is at <http://localhost:8000/api/health>. It returns `200` when the database is reachable and `503` when it isn't.

| Task                               | Command                     |
| ---------------------------------- | --------------------------- |
| Start, and sync your edits on save | `docker compose up --watch` |
| Stop                               | `docker compose down`       |
| Stop and delete the database       | `docker compose down -v`    |

## API

| Request                             | What it does                                         |
| ----------------------------------- | ---------------------------------------------------- |
| `GET /api/slots?date=YYYY-MM-DD`    | Upcoming slots that day, with `spaces_left`          |
| `POST /api/bookings`                | Book: `slot`, `party_size`, `name`, `email`, `phone` |
| `GET /api/bookings/<token>`         | Show the booking behind a cancel link                |
| `POST /api/bookings/<token>/cancel` | Cancel it and free the spaces                        |

Invalid input returns `400`. A valid request that breaks a booking rule, such as a full slot, returns `409`. Confirmation emails are printed to the API log: `docker compose logs api`.

## Tests and code checks

With the stack running:

```sh
docker compose exec api pytest
docker compose exec api ruff check .
docker compose exec api ruff format --check .
docker compose exec web npm run lint
docker compose exec web npm run format:check
docker compose exec web npm run typecheck
```

After changing a model, generate the migration with your code folder mounted, so that the new file is saved to your machine:

```sh
docker compose run --rm -v ./api:/app api python manage.py makemigrations
```

## How it fits together

```
browser ──> web (Next.js, :3000) ──> api (Django, :8000) ──> db (PostgreSQL)
```

The Next.js server calls the API over Docker's internal network, so the browser only talks to one origin and no CORS setup is needed.

## How overbooking is prevented

Each slot stores its capacity and a running total of booked guests. Two things protect it:

1. **A row lock.** Booking runs in a transaction that locks the slot with `select_for_update()`. A second booking for the same slot waits, then sees the updated total and gets a clear "not enough spaces" response.
2. **A database constraint.** PostgreSQL rejects any change that would take the total above the capacity, even if the application code has a bug.

`api/tests/test_race.py` sends eight bookings at the same moment, from separate threads, for a slot with room for five of them.
