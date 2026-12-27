# MacroTrack

MacroTrack is a multi-user web app for logging meals, charting daily calorie and macronutrient intake against your goals, and tracking body weight over time. The interface is available in English and Spanish.

## Why MacroTrack?

Logging a meal is something you might do several times a day. MacroTrack keeps that routine short: save a food once, enter how much you ate, and see how it fits your daily goals. The focus is on making those everyday tasks quick rather than packing more features into each screen.

## Try MacroTrack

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
| Database | PostgreSQL |
| Authentication | Google OAuth 2.0 |
| Infrastructure | Docker Compose, Nginx |

## Getting started

You need Git, Docker Compose, Make, and a Google Cloud project for sign-in.

Clone the repository and create the environment file:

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
- Replace `POSTGRES_PASSWORD` and `OAUTH_SESSION_SECRET` with separate random values.

### Run locally

Keep `APP_ENV=development` and `OAUTH_DEV=true`. Apply the database migrations, then start the development services:

```sh
make alembic-upgrade
make dev-build
```

Open [http://localhost:5173](http://localhost:5173). To stop the services, run `make down-dev`.

[Deploy to production](docs/deployment.md)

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

## Documentation

- [Project documentation](docs/README.md): architecture, development, deployment, and project conventions.
- [Swagger UI](http://localhost:8000/docs): interactive API reference available when the development stack is running.

## Roadmap

- Rank foods by how often they are logged.
- Compare the total amounts logged for each food.
- Show weekly averages of daily calorie and macronutrient intake.

## Versioning

This project follows [Semantic Versioning](https://semver.org/).

## License

MacroTrack is licensed under the [MIT License](LICENSE).
