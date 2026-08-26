export const listCandidates = `
MATCH (c:Candidate)
WHERE $search = '' OR toLower(c.name) CONTAINS toLower($search)
RETURN c { .id, .name, .title, .location, .experience } AS candidate
ORDER BY c.name
LIMIT 50`;

export const candidateOverview = `
MATCH (c:Candidate {id: $id})
OPTIONAL MATCH (c)-[:HAS_SKILL]->(s:Skill)
OPTIONAL MATCH (c)-[:WORKED_ON]->(p:Project)-[:FOR_COMPANY]->(co:Company)
RETURN c { .id, .name, .title, .location, .experience } AS candidate,
       collect(DISTINCT s { .id, .name, .category }) AS skills,
       collect(DISTINCT p { .id, .name, .description, .status }) AS projects,
       collect(DISTINCT co { .id, .name, .industry }) AS companies`;

// 3-hop graph traversal: Candidate -> Project -> Company -> Industry
export const careerNetwork = `
MATCH (c:Candidate {id: $id})-[:WORKED_ON]->(p:Project)-[:FOR_COMPANY]->(co:Company)
OPTIONAL MATCH (co)-[:IN_INDUSTRY]->(i:Industry)
RETURN p { .id, .name, .description, .status } AS project,
       co { .id, .name, .industry } AS company,
       i.name AS industry
ORDER BY project.name`;

// Relationally awkward: find people connected through both shared skills and shared projects,
// then rank the strength of the relationship.
export const connectedPeople = `
MATCH (c:Candidate {id: $id})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(other:Candidate)
WHERE other.id <> c.id
OPTIONAL MATCH (c)-[:WORKED_ON]->(p:Project)<-[:WORKED_ON]-(other)
WITH other, count(DISTINCT s) AS sharedSkills, count(DISTINCT p) AS sharedProjects
RETURN other { .id, .name, .title, .location, .experience } AS candidate,
       sharedSkills, sharedProjects,
       (sharedSkills * 2 + sharedProjects * 3) AS connectionScore
ORDER BY connectionScore DESC, candidate.name
LIMIT 8`;

export const graphForCandidate = `
MATCH (c:Candidate {id: $id})
OPTIONAL MATCH (c)-[:HAS_SKILL]->(s:Skill)
OPTIONAL MATCH (c)-[:WORKED_ON]->(p:Project)
OPTIONAL MATCH (p)-[:FOR_COMPANY]->(co:Company)
RETURN c { .id, .name } AS center,
       collect(DISTINCT s { .id, .name, .category }) AS skills,
       collect(DISTINCT p { .id, .name }) AS projects,
       collect(DISTINCT co { .id, .name, .industry }) AS companies`;
