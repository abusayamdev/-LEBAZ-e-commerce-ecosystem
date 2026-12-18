# Backend Developer Learning & Practice Roadmap

| Field | Value |
|---|---|
| Purpose | Save the owner's self-reported backend learning areas and guide step-by-step practice |
| Status | Personal learning plan; not a LEBAZ product/architecture approval |
| Stack alignment | Follow the approved workspace/component instructions and current LEBAZ architecture before changing project code |

## 1. Learner profile (owner-reported)

The owner has explored or learned the technologies and concepts listed below and wants to become a professional backend developer. This is a self-report, not a verified proficiency assessment. Start each topic with a short diagnostic and adjust the pace; do not assume mastery or restart from zero unnecessarily.

- **Core:** JavaScript (ES6+), Node.js, Express.js, npm, Nodemon.
- **Data:** MongoDB, native driver, Mongoose, schema/data modelling, CRUD, relationships, indexes and query optimization.
- **API:** REST, HTTP methods/status codes, request/response handling, routing, versioning, documentation and Postman.
- **Identity/security:** JWT, access/refresh tokens, password hashing, bcrypt, Better Auth, RBAC, sessions and protected routes.
- **Express/architecture:** middleware, validation, centralized errors, controller-service separation, async/await, MVC/modular architecture, repository pattern, separation of concerns and configuration.
- **Security:** environment variables, CORS, Helmet, rate limiting, validation, sanitization, password storage and API security.
- **Quality/tools:** Git/GitHub, VS Code, ESLint, Prettier, Jest or Vitest, Supertest, debugging and error handling.
- **Advanced/deployment:** uploads, pagination, filtering/sorting/search, email, third-party integrations, payment gateways, logging, caching, jobs, WebSockets, production configuration, deployment, Atlas and monitoring.
- **Stated preferred stack:** JavaScript + Node.js + Express.js + TypeScript + MongoDB + Mongoose + REST API + JWT.

## 2. LEBAZ project guardrails

Learning may cover alternatives, but project implementation must follow the approved stack and decisions:

- The workspace baseline is Node.js + Express.js + **TypeScript**, MongoDB via **Mongoose**, with Better Auth as the authentication seam. Keep JavaScript fundamentals as learning prerequisites; write project backend code in TypeScript.
- JWT/access/refresh-token concepts can be learned in isolated exercises. Do not replace Better Auth or invent a JWT contract in LEBAZ without explicit owner approval and corresponding decision/document updates.
- Use backend adapters for unselected external providers. Do not make real payment, SMS, or other provider calls in exercises or development.
- Do not invent business rules, prices, delivery policy, timers, eligibility, or permissions. Consult `DECISIONS.md` and the relevant requirements before product changes; leave OPEN items configurable or blocked.
- Prices, payment state, stock and order totals are server-authoritative. Money is integer poisha; stock operations must preserve atomicity. These are project invariants, not optional exercises.
- Follow the nearest `AGENTS.md`, `docs/09-testing/TESTING-STRATEGY.md`, and component documentation before editing application code.

## 3. Step-by-step roadmap

Each phase begins with a brief diagnostic. Move forward when the learner can explain the concept, implement the exercise, test expected failures, and debug a deliberately introduced defect.

| Phase | Concepts and why they matter | Beginner-friendly practice | Practical project / exit check |
|---|---|---|---|
| 0. Baseline assessment | Check JavaScript, async control flow, HTTP, Git, TypeScript and test-reading skills to find gaps and avoid redundant teaching. | Explain a small async function; trace a request from route to response; read a failing test and state what it expects. | Record strengths/gaps and make a personalized sequence. No LEBAZ code changes during assessment. |
| 1. JavaScript, Node.js and npm | Runtime, modules, promises, errors, environment, package scripts and process lifecycle underpin the server. Nodemon is a development restart tool, not a production process manager. | Build a small CLI that reads validated input, uses async functions, and reports errors without leaking internals. | A typed Express-free Node service; explain event loop and async error propagation at a practical level. |
| 2. TypeScript and Express foundations | Types improve refactoring confidence; Express routes and middleware compose HTTP behavior. | Create health and CRUD routes, typed request/response shapes, configuration parsing, and a final error handler. | Small REST API with route/controller/service separation, linting and clear HTTP status codes. |
| 3. MongoDB, native driver and Mongoose | Documents, indexes, references/embedding, validation and transactions determine integrity and query behavior. The native driver helps explain what ODMs abstract. | Model a simple collection using the native driver, then implement equivalent Mongoose schema/model/repository operations. | CRUD service with indexes, pagination, explain-plan inspection and tests for duplicate/invalid data. |
| 4. REST design, validation and errors | Stable resource routes, correct status codes and validated boundaries make APIs predictable and safe. | Add filtering, sorting and pagination with allowlisted fields; reject malformed and oversized inputs. | Versioned API outline plus OpenAPI/Postman documentation; centralized, non-leaking error responses. |
| 5. Authentication and authorization | Hashing, sessions/tokens, identity and deny-by-default authorization solve different problems. Better Auth, JWT and refresh tokens are not interchangeable labels. | In an isolated local exercise, compare signed JWT claims with opaque server-side sessions; test password-hash verification and role-denial cases. | LEBAZ practice follows its documented Better Auth seam and approved auth decisions; add protected-route and authorization tests without inventing permissions. |
| 6. Security and operational safety | CORS, Helmet, rate limits, input handling, secret management, logging and audit trails reduce common attack and incident risks. | Threat-model one endpoint; add safe request validation and redacted structured logs; test throttling in a local environment. | Security checklist and tests. Never put secrets in source control or log passwords/tokens/PII. |
| 7. Testing and debugging | Unit, integration and API tests catch regressions; debugging needs reproducible evidence rather than guesswork. | Use Jest or Vitest and Supertest; diagnose a failing async test and a database constraint failure. | CI-ready suite for success, validation, auth, database errors and concurrency-sensitive behavior. Use the project's selected test tooling when working in LEBAZ. |
| 8. Real-world backend capstone | Combine modules, repository boundaries, search, uploads, email, jobs, caching and external adapters without coupling business logic to providers. | Build a sandbox catalogue API with search and pagination, a local-only upload adapter, and a fake email/payment adapter. | A documented modular backend with adapter boundaries, audit logging, tests and no real-money/provider calls. LEBAZ business rules remain governed by its docs. |
| 9. Deployment and monitoring | Production configuration, build/start, health checks, logs, metrics, database connectivity, backups and rollback keep services operable. | Deploy a non-production sample with environment-based config and a health endpoint; simulate a missing secret and database outage. | Deployment runbook, smoke tests, monitoring checklist and rollback rehearsal. Hosting/provider choices for LEBAZ remain subject to their OPEN decisions. |

## 4. How future lessons should work

1. Begin with a small diagnostic for the next topic; ask only questions needed to locate gaps.
2. Explain the concept and the reason for it, then show a small runnable example.
3. Give an exercise with expected behavior and tests; let the learner attempt it before providing a complete solution when practical.
4. Introduce one realistic failure at a time and teach how to inspect logs, stack traces, requests and tests.
5. Apply the skill to a real project task only when its component instructions and business decisions permit it.
6. End with a short review: what works, what remains uncertain, and the next step.

## 5. First assessment checklist

Use a short conversation or code-reading exercise to assess:

- Can the learner trace `request → middleware → route → service → database → response`?
- Can they explain `async/await`, rejected promises, `try/catch`, and centralized Express error handling?
- Can they distinguish authentication from authorization, and JWT from a server-side session?
- Can they model a MongoDB document, choose an index, and explain when a transaction is needed?
- Can they write and run a test for a success case and a failure case?
- Can they debug from a reproducible failing test or log without exposing secrets?

No score or proficiency level is assigned until this assessment is actually completed.
