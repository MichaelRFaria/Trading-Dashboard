# Trading-Dashboard
A full-stack trading dashboard for simulating stock trading, managing portfolios, and tracking investment performance.

### Features
- Real-time market data integration via Finnhub and Twelve Data
- Account and balance management systems
- Rich portfolio performance metrics and analytics including realised and unrealised profit/loss tracking utilising a weighted-average cost basis
- Stock watchlist system with the ability to add tracked price targets and notes to stocks
- Stock searching system retrieving comprehensive company data including quarterly earnings, analyst recommendations, insider transactions, SEC filings, patents and more.
- Simulated stock trading (buy and sell market orders)
- JWT-based authentication and session management
- Custom caching system to reduce external API requests mitigating rate limiting and speeding up response times
- API security using custom [NestJS guards](https://docs.nestjs.com/guards)

## Gallery
<p align="center">
<img width="640" height="360" alt="login" src="https://github.com/user-attachments/assets/99378fbd-86e0-453d-a6e8-8016b572fb89" />
<img width="640" height="360" alt="registration" src="https://github.com/user-attachments/assets/7add92a5-ef14-4b23-8ccb-1b0aa963b087" />
 <br>
 <em>Login/registration pages</em>
</p>
<hr/>
<p align="center">

  <img width="640" height="360" alt="dashboard" src="https://github.com/user-attachments/assets/58c5adb2-f8ea-4b52-8c28-417302211fc8" />
<br>
 <em>Dashboard page</em>
</p>
<hr/>
<p align="center">
<img width="640" height="360" alt="portfolio" src="https://github.com/user-attachments/assets/ff4c761b-89b2-4854-92c5-28a5ebc515c1" />

  <br>
 <em>Portfolio section</em>
</p>
<hr/>
<p align="center">
<img width="640" height="360" alt="watchlist" src="https://github.com/user-attachments/assets/f3610b0d-ef8e-4cdd-84ce-bd3d7e2040ba" />
 <br>
 <em>Watchlist section</em>
</p>
<hr/>
<p align="center">
<img width="640" height="360" alt="search1" src="https://github.com/user-attachments/assets/ac1606ac-8232-45a8-bf03-ea0dadaa40fa" />
<img width="640" height="360" alt="search2" src="https://github.com/user-attachments/assets/3b258fa2-8ae8-4e12-978e-9f94ba940819" />
<img width="640" height="360" alt="search3" src="https://github.com/user-attachments/assets/e115a416-03ac-44bb-8710-d98d18b84eee" />
<img width="640" height="360" alt="search4" src="https://github.com/user-attachments/assets/8b808aef-feff-4d39-b515-1afaf3ddf816" />
<img width="640" height="360" alt="search5" src="https://github.com/user-attachments/assets/f5538f93-416f-440b-b759-d48c8cebed02" />
<img width="640" height="360" alt="search6" src="https://github.com/user-attachments/assets/7bd625a7-58c3-450e-b89e-f69962d3feda" />
<img width="640" height="360" alt="search7" src="https://github.com/user-attachments/assets/49505558-7c6f-403c-9ce0-1e4529d66111" />
<img width="640" height="360" alt="search8" src="https://github.com/user-attachments/assets/7930620e-1388-4f6c-9780-bf094a13a7f2" />

 <br>
 <em>Search section</em>
</p>
<hr/>
<p align="center">
<img width="640" height="360" alt="trade" src="https://github.com/user-attachments/assets/9df2415e-b65d-4f1b-92c6-1734aac12e70" />
 <br>
 <em>Trade section</em>
</p>
<hr/>
<p align="center">

  <img width="640" height="360" alt="history" src="https://github.com/user-attachments/assets/c9efeb27-5eb8-487c-bf74-f9dfa334692f" />
<br>
 <em>Trade history section</em>
</p>
<hr/>
<p align="center">
 <img width="640" height="360" alt="news" src="https://github.com/user-attachments/assets/4017ac0b-0a81-4b38-8314-5b3f5bd05789" />
<br>
 <em>News section</em>
</p>
<hr/>
<p align="center">
 <img width="640" height="360" alt="settings" src="https://github.com/user-attachments/assets/f647834b-8afd-42f9-930f-949f4b64962c" />
<br>
 <em>Settings section</em>
</p>
<hr/>
<p align="center">
<img width="640" height="360" alt="accounts" src="https://github.com/user-attachments/assets/e82e8c94-3141-41b0-8f27-fa95a08dff0d" />

  <br>
 <em>Accounts page</em>
</p>

## Tech Stack
### Frontend
- Next.js
- TypeScript
- Tailwind CSS

### Backend
- NestJS
- TypeScript
- Prisma ORM
- JWT Authentication
- Jest

### Database
- PostgreSQL
- Docker

### External APIs
- Finnhub API
- Twelve Data API

## Project Structure
The application is split into a Next.js frontend and a NestJS backend, with a PostgreSQL database containerised using Docker.

```text
trading-dashboard/
├── frontend/          # Next.js frontend
├── backend/           # NestJS backend
└── docker-compose.yml # Docker container with PostgreSQL database
```

## Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- [npm](https://www.npmjs.com/)
- [Docker](https://www.docker.com/) and Docker Compose
- [Git](https://git-scm.com/)

Make sure you also have the following:
- a Finnhub API key - [free here](https://finnhub.io/dashboard).
- a Twelve Data API key - [free here](https://twelvedata.com/register).

### 1. Clone the Repository

```bash
git clone https://github.com/MichaelRFaria/Trading-Dashboard.git
cd Trading-Dashboard
```

### 2. Environment Variables

The backend requires environment variables to be configured.

Create `.env` files using the respective `sample.env` files as templates:

```bash
cp backend/sample.env backend/.env
cp sample.env .env
```

Populate the files with the required configuration, including database credentials, API keys and authentication secrets.

### 3. Start the Database

Start the PostgreSQL database using Docker Compose:

```bash
docker compose up -d
```

Check that the database container is running:

```bash
docker compose ps
```

### 4. Set Up the Backend

Navigate to the backend directory:

```bash
cd backend
```

Install dependencies:

```bash
npm install
```

Generate the Prisma Client:

```bash
npx prisma generate
```

Apply database migrations:

```bash
npx prisma migrate deploy
```

Start the development server:

```bash
npm run start:dev
```

The NestJS backend should now be running.

### 5. Set Up the Frontend

Open a separate terminal and navigate to the frontend directory:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the Next.js development server:

```bash
npm run dev
```

The frontend should now be accessible at `http://localhost:3000`.

### Running the Application

Once all three components are running:

- **Frontend:** `http://localhost:3000`
- **Backend:** `http://localhost:3001`
- **Database:** PostgreSQL running inside Docker.

To stop the database container:

```bash
docker compose down
```

To stop the application servers, press `Ctrl+C` in their respective terminals.
