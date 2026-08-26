import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getDriver, verifyConnection, toPlain } from './db.js';
import { listCandidates, candidateOverview, careerNetwork, connectedPeople, graphForCandidate } from './queries.js';

dotenv.config();
const app = express();
const port = Number(process.env.PORT || 4000);
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'https://wexa-cogno-db-assignment.vercel.app/' }));
app.use(express.json());

async function runQuery(cypher, params = {}) {
  const session = getDriver().session();
  try {
    const result = await session.run(cypher, params);
    return result.records.map(record => toPlain(record.toObject()));
  } finally {
    await session.close();
  }
}

app.get('/api/health', async (_req, res) => {
  try {
    await verifyConnection();
    res.json({ ok: true, database: 'connected' });
  } catch (error) {
    res.status(503).json({ ok: false, database: 'unavailable', message: error.message });
  }
});

app.get('/api/candidates', async (req, res) => {
  try {
    const rows = await runQuery(listCandidates, { search: String(req.query.search || '') });
    res.json(rows.map(r => r.candidate));
  } catch (error) {
    res.status(503).json({ error: 'Unable to load candidates.', detail: error.message });
  }
});

app.get('/api/candidates/:id', async (req, res) => {
  try {
    const rows = await runQuery(candidateOverview, { id: req.params.id });
    if (!rows.length || !rows[0].candidate) return res.status(404).json({ error: 'Candidate not found.' });
    res.json(rows[0]);
  } catch (error) {
    res.status(503).json({ error: 'Unable to load candidate.', detail: error.message });
  }
});

app.get('/api/candidates/:id/network', async (req, res) => {
  try {
    res.json(await runQuery(careerNetwork, { id: req.params.id }));
  } catch (error) {
    res.status(503).json({ error: 'Unable to load career network.', detail: error.message });
  }
});

app.get('/api/candidates/:id/connections', async (req, res) => {
  try {
    res.json(await runQuery(connectedPeople, { id: req.params.id }));
  } catch (error) {
    res.status(503).json({ error: 'Unable to load connections.', detail: error.message });
  }
});

app.get('/api/candidates/:id/graph', async (req, res) => {
  try {
    const rows = await runQuery(graphForCandidate, { id: req.params.id });
    res.json(rows[0] || { center: null, skills: [], projects: [], companies: [] });
  } catch (error) {
    res.status(503).json({ error: 'Unable to load graph.', detail: error.message });
  }
});

app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Unexpected server error.' });
});

const server = app.listen(port, () => console.log(`SkillGraph API running on http://localhost:${port}`));

process.on('SIGTERM', async () => { server.close(); process.exit(0); });
