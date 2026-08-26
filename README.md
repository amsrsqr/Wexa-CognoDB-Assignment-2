# SkillGraph — Wexa AI CognoDB Assignment 2

A polished graph-powered career relationship explorer built for the Wexa AI take-home assignment.

**Stack:** React + Vite, Node.js + Express, official Neo4j JavaScript driver, CognoDB Cloud (openCypher over Bolt).

## Use case

SkillGraph helps a recruiter or engineering manager explore how a candidate connects to **skills, projects, companies, industries, and other people**.

The graph is useful because the important questions are relationship-heavy: *Who has worked on similar projects? Which people share several skills and project history? Which companies and industries are reachable from a candidate through project relationships?*

## Why a graph database?

A relational design could represent the same data, but relationship discovery would require repeated joins across candidate, skill, project, company, and industry tables. In a graph, these relationships are first-class edges, so multi-hop traversal and relationship scoring are natural queries.

The strongest example in this application is the **relationship insight** query. It finds people who share skills with a selected candidate, optionally checks for shared projects, and ranks the connection strength. This type of path-oriented query is awkward to express and maintain as the number of relationship types grows in a traditional relational schema.

## Data model

```mermaid
graph LR
    C[Candidate] -->|HAS_SKILL| S[Skill]
    C -->|WORKED_ON| P[Project]
    P -->|FOR_COMPANY| CO[Company]
    CO -->|IN_INDUSTRY| I[Industry]
    C2[Other Candidate] -->|HAS_SKILL| S
    C2 -->|WORKED_ON| P
```

### Main labels

- `Candidate`: id, name, title, location, experience
- `Skill`: id, name, category
- `Project`: id, name, description, status
- `Company`: id, name, industry
- `Industry`: id, name

### Relationships

- `Candidate -[:HAS_SKILL]-> Skill`
- `Candidate -[:WORKED_ON]-> Project`
- `Project -[:FOR_COMPANY]-> Company`
- `Company -[:IN_INDUSTRY]-> Industry`

## Requirements covered

- Thoughtful labeled graph model and relationship types
- Realistic seed data included in `server/scripts/seed.js`
- Parameterized Cypher through the official Neo4j driver
- 3-hop traversal: Candidate → Project → Company → Industry
- Relationship-heavy query: shared skills + shared projects + connection score
- Functional responsive web UI
- Loading, empty and database error states
- Environment variables for credentials
- Graceful API errors when CognoDB is unreachable
- Cypher examples documented in `server/cypher/queries.cypher`

## Prerequisites

Install:

1. **Node.js 20+** (Node 22 recommended)
2. A free **CognoDB Cloud** instance
3. The CognoDB URI and generated `cognodb` password

The assignment specifies that CognoDB Cloud uses a URI like:

`bolt+s://<instance-id>.databases.cognodb.cloud`

and the username is `cognodb`.

## 1. Create the CognoDB instance

Follow the assignment's CognoDB setup:

1. Open `https://console.cognodb.com/signup`
2. Create an account.
3. Create a free `c0` instance.
4. Copy the generated password immediately — CognoDB shows it only once.
5. Copy the Bolt URI.

## 2. Configure secrets

From the project root:

```bash
copy .env.example .env
```

On macOS/Linux:

```bash
cp .env.example .env
```

Edit `.env`:

```env
COGNODB_URI=bolt+s://YOUR-INSTANCE-ID.databases.cognodb.cloud
COGNODB_USERNAME=cognodb
COGNODB_PASSWORD=YOUR_GENERATED_PASSWORD
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
```

**Never commit `.env`.** It is already ignored by `.gitignore`.

## 3. Install dependencies

From the project root:

```bash
npm install
npm run install:all
```

## 4. Seed the graph

```bash
npm run seed
```

Expected result:

```text
Seed completed successfully.
```

The seed script clears the existing graph in the configured assignment instance and loads the sample dataset. Use it only on the instance created for this assignment.

## 5. Run the application

Open one terminal and run:

```bash
npm run dev
```

This starts:

- API: `http://localhost:4000`
- Web UI: `http://localhost:5173`

Open `http://localhost:5173` in your browser.

## Useful commands

```bash
# Start backend only
npm start

# Seed CognoDB
npm run seed

# Start frontend + backend together
npm run dev

# Build the frontend
npm run build --prefix client
```

## API endpoints

- `GET /api/health` — checks CognoDB connectivity
- `GET /api/candidates?search=` — candidate list/search
- `GET /api/candidates/:id` — candidate overview
- `GET /api/candidates/:id/network` — multi-hop career path
- `GET /api/candidates/:id/connections` — graph relationship scoring
- `GET /api/candidates/:id/graph` — graph summary

## Project structure

```text
Wexa-CognoDB-Assignment-2/
├── client/
│   ├── src/
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── cypher/
│   │   └── queries.cypher
│   ├── scripts/
│   │   └── seed.js
│   ├── src/
│   │   ├── db.js
│   │   ├── queries.js
│   │   └── server.js
│   └── package.json
├── docs/
│   └── screenshots/
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Assignment submission checklist

Before sending the repository:

- [ ] Create and seed your CognoDB instance.
- [ ] Run the application locally and verify the UI.
- [ ] Capture 2–3 screenshots and place them in `docs/screenshots/`.
- [ ] Push the project to GitHub.
- [ ] Deploy the frontend/API to a free hosting provider if possible.
- [ ] Record the required short screen recording.
- [ ] Keep the CognoDB instance running until the company responds.
- [ ] Do not commit `.env` or the CognoDB password.

The assignment requires a GitHub repository, a hosted application demo link, and a short screen recording. Those are account/deployment actions that must be completed by the candidate after receiving this source package.

## Interview walkthrough

Be ready to explain:

1. Why this problem benefits from a graph.
2. Why `Candidate`, `Skill`, `Project`, `Company`, and `Industry` are nodes.
3. Why each relationship is directional and typed.
4. How the 3-hop query works.
5. Why all Cypher parameters are passed separately instead of string concatenation.
6. How credentials are protected with environment variables.
7. How the API behaves when CognoDB is unreachable.
8. How the connection score is calculated.
9. How the UI maps graph results into a non-technical workflow.

## Important assignment note

The supplied assignment explicitly allows AI coding assistants, but says the candidate must be able to explain and defend every part of the submission in the follow-up interview. Review the code before submitting it.
