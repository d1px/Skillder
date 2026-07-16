# Skillder — project report (≈500 words)

> Draft for the CMS22204 written submission. Word count ≈500 excluding this
> note and headings; adjust names/links before submitting.

## Objectives

Skillder addresses a real economic barrier to learning: people rich in skills
but not in money. It is a peer-to-peer skill exchange marketplace — a member
who teaches React can learn Spanish in return — built as a Tinder-style
matching product with three roles: free users, premium subscribers, and
administrators. My target users are students and early-career professionals
who barter knowledge rather than pay for tuition.

## Requirements

Analysing that problem produced functional requirements — registration and
secure authentication, profile onboarding, searchable skill listings, mutual
swipe-based matching, real-time chat, a session lifecycle with reviews and
endorsements, premium subscription gating, notifications, member reporting,
and an administration console — and non-functional ones: security (hashed
credentials, role-based access, input sanitisation), responsiveness
(real-time updates, sub-second queries), testability, and deployability
(LO1).

## Design decisions

I selected the stack against those requirements (LO2). Express provides an
unopinionated HTTP layer whose middleware model matches the taught
authentication pattern; I organised it as routes → controllers → services →
models so business rules stay testable. MongoDB suits the document-shaped
domain — a profile embeds its skills and preferences and is read whole on
every card — while unique compound indexes enforce relational-style
invariants (one swipe per pair, one review per session). Authentication
follows the taught JWT flow — register, login, `jwt.sign`, middleware
`jwt.verify` attaching `req.user` — upgraded to production grade: bcrypt
hashing, a fifteen-minute stateless access token, and a rotating httpOnly
refresh cookie with reuse detection replacing the server-side session store.
React with TypeScript, TanStack Query and a shared Zod contract package
ensures the client and API cannot disagree about what is valid.

## Implementation highlights

The artefact (LO3) delivers the full loop: aggregation-driven browse
(search, filters, sort and pagination executed in the database via
`$lookup`/`$facet`), a physics-based swipe deck with server-enforced daily
limits, Socket.io chat with presence and read receipts, a server-owned
session state machine (proposed → accepted → completed) feeding
recompute-on-write ratings, a mock-provider subscription system behind a
Stripe-ready interface, persistent notifications with transactional email,
and an admin console with aggregation analytics, user suspension and a
report-moderation queue.

## Testing and deployment

Testing follows the module taxonomy: 143 automated tests (unit and Supertest
integration on the API; React Testing Library on the client) run by GitHub
Actions on every push, complemented by a manual test plan containing
black-box tables, XSS and injection pattern tests, state-transition testing
of the session machine, and a regression checklist. Deployment is
PaaS-first, as taught: the application ships as a single Docker container
(API, WebSockets and the built SPA served same-origin) deployed to Railway
from GitHub with health-checked, blue-green-style switchover, with the same
image portable to IaaS (EC2). Continuous integration also builds the image
on every push.

## Documentation

The repository documents the journey (LO4): ninety-plus conventional
commits, a per-phase engineering journal with design rationale, an API map,
deployment and demo runbooks, and a Postman collection — evidence of
professional, reflective full-stack practice.
