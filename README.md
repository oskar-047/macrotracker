# MacroTrack

MacroTrack is a multi-user web app for logging meals, comparing daily calories and macronutrients against your goals, and tracking body weight over time. The interface is available in English and Spanish.

## Why MacroTrack?

Logging a meal is something you might do several times a day. MacroTrack keeps that routine short: save a food once, enter how much you ate, and see how it fits your daily goals. The focus is on making those everyday tasks quick rather than packing more features into each screen.

## Demo

Want to try it out? [Open MacroTrack](https://macrotrack.oscarpg.com)

- **Log a meal.**
  ![Searching for “chickn” finds grilled chicken breast. Logging 150 g for dinner brings the daily total to 1,598 kcal.](docs/assets/log-a-meal.gif)

- **Review your progress.**

  ![Browsing previous days and hovering over the chart to see weight and calorie intake for the same date.](docs/assets/review-progress.gif)

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Backend | Python, FastAPI, SQLAlchemy |
| Database | PostgreSQL, Alembic |
| Authentication | Google OAuth 2.0 |
| Infrastructure | Docker Compose, Nginx |

## Getting started

You need Git, Docker Compose, Make, and a Google Cloud project for sign-in.

```sh
git clone https://github.com/oskar-047/macrotracker.git
cd macrotracker
cp .env.example .env
```

### Configure Google sign-in

In the [Google Cloud console](https://console.cloud.google.com/), select your project, configure the OAuth consent screen, and create an OAuth client of type **Web application**. Register the exact redirect URI for your environment:

- Local development: `http://localhost:5173/auth/google/callback`
- Production: `https://your-domain.example/auth/google/callback` (replace `your-domain.example` with your public hostname)

If your OAuth app is in testing mode, add the Google accounts you want to use as test users.

### Configure the environment

Edit `.env` before starting the application:

- Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to the credentials from your OAuth client.
- Replace `POSTGRES_PASSWORD` and `OAUTH_SESSION_SECRET` with separate random values. You can generate each one by running `openssl rand -hex 32`.

### Run locally

Keep `APP_ENV=development` and `OAUTH_DEV=true`. Apply the database migrations, then start the development services:

```sh
make alembic-dev-upgrade-head
make dev-build
```

Open [http://localhost:5173](http://localhost:5173). To stop the services, run `make down-dev`.

### Deploy to production

Set `APP_ENV=production` and `OAUTH_DEV=false`. The production stack serves HTTP on `127.0.0.1:8080` and uses secure cookies. Configure an HTTPS reverse proxy on the same host to forward requests to that address, preserve the public `Host` header, and set `X-Forwarded-Proto` to `https`.

Apply the migrations before starting the application. `make prod` does not run them automatically.

```sh
make alembic-prod-upgrade-head
make prod
```

## Testing

### Backend

Run the pytest suite from the repository root. Docker Compose starts a separate PostgreSQL test database and applies migrations before running the tests.

```sh
make test
```

Run `make down-test` to remove the test containers afterward.

### Frontend

With Node.js 24 and npm installed, run the Vitest suite from the frontend directory:

```sh
cd app/frontend
npm ci
npm test
```

## Roadmap

- Add a statistics page with:
  - A ranking of foods by how often they are consumed.
  - A comparison of the amounts consumed for each food.
  - Historical charts of daily protein, carbohydrate, and fat intake compared with daily goals.
  - Weekly averages of daily calorie and macronutrient intake.

## License

MacroTrack is licensed under the [MIT License](LICENSE).
