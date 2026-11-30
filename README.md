# LegalMatter

**Enterprise Legal Operations & Matter Management Platform**

LegalMatter gives in-house legal teams and law firms a structured workspace for matter intake, contract operations, deadlines, approvals, external counsel coordination, and legal spend visibility.

## Milestone 1 — Enterprise foundation

- React, TypeScript, Vite and responsive legal-operations workspace shell
- Express + TypeScript API with versioned routing and consistent errors
- MongoDB/Mongoose connection configuration
- Zod-based environment validation
- Helmet, explicit CORS allow-list, bounded JSON parsing and disabled framework fingerprint
- API health and error-contract tests
- Dockerfiles, Compose environment and GitHub Actions validation

## Repository layout

```
apps/
  api/       Express API, configuration and tests
  web/       React/Vite application
.github/
  workflows/ci.yml
docker-compose.yml
```

## Local development

Requirements: Node.js 20.11+ and npm 10.2+.

```bash
cp .env.example .env
npm install
npm run dev
```

The web app runs at http://localhost:5173 and API health at http://localhost:4000/api/v1/health. Start MongoDB locally or run `docker compose up --build`.

## Validation

```bash
npm run typecheck
npm test
npm run build
```

## Security and product boundaries

The dashboard currently uses illustrative sample data; it is not connected to real client matters or documents. This foundation does **not** implement authentication, organization membership, matter-level grants, ethical walls, privileged-document access, retention, immutable audit history, or legal advice. These are explicit later-milestone requirements and must be designed, tested, and reviewed before confidential legal data is introduced.

Document handling is metadata-first: no public file upload or uncontrolled document hosting is included. No legal conclusion, conflict clearance, privilege guarantee, or jurisdiction-specific compliance claim is made.