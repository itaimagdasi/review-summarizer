# Review Summarizer

A full-stack AI-powered product review app. Users can browse products, read customer reviews, generate AI summaries with sentiment analysis, write, edit and delete reviews, and chat with an AI assistant about any product.

## Features

- **Product Catalog** — browse all products with average ratings and review counts
- **AI Review Summarization** — condenses the latest 10 reviews into a paragraph with a sentiment badge (powered by GPT-4.1, cached for 7 days). The model's JSON output is validated against a fixed set of sentiment labels before it is stored
- **Manage Reviews** — create, edit and delete reviews with a star rating; every change invalidates the cached summary. There are no user accounts, so any visitor can edit or delete any review
- **AI Chatbot** — ask questions about a product; answers are based on its details and latest 30 reviews (multi-turn conversation)

## Tech Stack

**Frontend:** React 19, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack React Query, React Hook Form, React Router  
**Backend:** Bun, Express 5, TypeScript, Prisma ORM  
**Database:** MySQL  
**AI:** OpenAI API (GPT-4.1 for summaries, GPT-4o-mini for chat)

---

## Prerequisites

Make sure you have the following installed before starting:

- [Bun](https://bun.sh) — JavaScript runtime (used instead of Node.js)
- [MySQL](https://dev.mysql.com/downloads/mysql/) — version 8.0 or higher, running locally
- An [OpenAI API key](https://platform.openai.com/api-keys)

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/itaimagdasi/review-summarizer.git
cd review-summarizer
```

### 2. Install dependencies

```bash
bun install
```

### 3. Create the database

Open your MySQL client and run:

```sql
CREATE DATABASE review_summarizer;
```

### 4. Configure environment variables

```bash
cd packages/server
cp .env.example .env
```

Open `packages/server/.env` and fill in your values:

```env
OPENAI_API_KEY=your_openai_api_key_here
DATABASE_URL=mysql://root:your_password@localhost:3306/review_summarizer
```

> Replace `root` and `your_password` with your actual MySQL username and password.

### 5. Run database migrations

From `packages/server`:

```bash
npx prisma migrate deploy
npx prisma generate
```

> On Linux or in Docker, MySQL must run with `--lower-case-table-names=1`, because an early migration uses lowercase table names.

### 6. Seed the database

This populates the app with 3 sample products and 15 reviews so you can try all features immediately:

```bash
bun run seed
```

### 7. Start the app

Go back to the root of the project:

```bash
cd ../..
bun run dev
```

The app will be running at **http://localhost:5173**

---

## Project Structure

```
review-summarizer/
├── packages/
│   ├── client/          # React frontend (Vite)
│   │   └── src/
│   │       ├── api/           # Axios API clients
│   │       ├── components/    # Reusable UI components
│   │       └── pages/         # Route-level page components
│   └── server/          # Express backend (Bun)
│       ├── controllers/ # Request handling & validation
│       ├── services/    # Business logic
│       ├── repositories/# Database access (Prisma)
│       ├── llm/         # OpenAI client wrapper
│       └── prisma/      # Schema & migrations
```
