# PhishCamp - Phishing Campaign Management Platform

Multi-tenant SaaS platform for managing phishing awareness campaigns, built with GoPhish as the core engine.

## Tech Stack

- **Frontend**: Next.js 15, React 18, shadcn/ui, Tailwind CSS
- **Backend**: NestJS, Prisma, PostgreSQL
- **Queue**: BullMQ, Redis
- **Core**: GoPhish

## Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- npm

### Development Setup

```bash
# 1. Start infrastructure (PostgreSQL, Redis, GoPhish, MailHog)
docker-compose up -d

# 2. Install dependencies
npm install

# 3. Setup environment
cp apps/api/.env.example apps/api/.env

# 4. Run database migrations
cd apps/api && npx prisma migrate dev

# 5. Start development servers
npm run dev
```

### Services

| Service | URL | Description |
|---------|-----|-------------|
| Web App | http://localhost:3000 | Frontend dashboard |
| API | http://localhost:4000 | Backend API |
| API Docs | http://localhost:4000/api/docs | Swagger documentation |
| GoPhish Admin | http://localhost:3333 | GoPhish admin interface |
| MailHog | http://localhost:8025 | Email testing UI |

## Project Structure

```
phishcamp/
├── apps/
│   ├── web/          # Next.js Frontend
│   └── api/          # NestJS Backend
├── packages/
│   └── ui/           # Shared UI components
└── docker-compose.yml
```

## License

Private - All rights reserved
