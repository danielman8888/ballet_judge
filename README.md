# Ballet Variation Judge

Automated ballet variation performance feedback system that analyzes recorded performances and provides structured feedback on technical elements.

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- Redis (v6 or higher)

## Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. Set up PostgreSQL database:
```bash
createdb ballet_judge
```

4. Start Redis server:
```bash
redis-server
```

## Development

Start the development server:
```bash
npm run dev
```

## Testing

Run all tests:
```bash
npm test
```

Run tests in watch mode:
```bash
npm run test:watch
```

Run tests with coverage:
```bash
npm run test:coverage
```

## Build

Build for production:
```bash
npm run build
```

Start production server:
```bash
npm start
```

## Project Structure

```
src/
├── api/          # API routes and controllers
├── models/       # Data models and interfaces
├── services/     # Business logic services
├── analysis/     # Video analysis engine
├── tests/        # Test utilities and fixtures
├── config/       # Configuration files
└── index.ts      # Application entry point
```

## API Endpoints

- `GET /health` - Health check endpoint
- `GET /api` - API information

Additional endpoints will be added as features are implemented.
