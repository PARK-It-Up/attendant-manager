# Parking Frontend (Operator Console)

Frontend for booth attendants to operate vehicle entry and exit for parking locations.

## Quick Start

1. Install dependencies.

```bash
npm install
```

2. Configure API base URL.

Create `.env.local` in this folder with:

```env
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000
```

3. Run development server.

```bash
npm run dev
```

4. Open the app in browser.

```text
http://localhost:3000
```

## Build Validation

```bash
npm run lint
npm run typecheck
npm run build
```

## Operator Usage Guide

For booth staff instructions, see:

- [OPERATOR_GUIDE.md](OPERATOR_GUIDE.md)

## Main Routes

- `/login`
- `/dashboard`
- `/dashboard/exit-history`
- `/dashboard/active-users`
