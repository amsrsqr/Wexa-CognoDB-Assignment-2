// 1. Candidate overview
MATCH (c:Candidate {id: $id})
OPTIONAL MATCH (c)-[:HAS_SKILL]->(s:Skill)
OPTIONAL MATCH (c)-[:WORKED_ON]->(p:Project)-[:FOR_COMPANY]->(co:Company)
RETURN c, collect(DISTINCT s), collect(DISTINCT p), collect(DISTINCT co);

// 2. Multi-hop: candidate -> project -> company -> industry
MATCH (c:Candidate {id: $id})-[:WORKED_ON]->(p:Project)-[:FOR_COMPANY]->(co:Company)-[:IN_INDUSTRY]->(i:Industry)
RETURN p.name, co.name, i.name;

// 3. Relationally awkward relationship discovery:
// people who share skills AND projects with the selected candidate.
MATCH (c:Candidate {id: $id})-[:HAS_SKILL]->(s:Skill)<-[:HAS_SKILL]-(other:Candidate)
WHERE other.id <> c.id
OPTIONAL MATCH (c)-[:WORKED_ON]->(p:Project)<-[:WORKED_ON]-(other)
WITH other, count(DISTINCT s) AS sharedSkills, count(DISTINCT p) AS sharedProjects
RETURN other.name, sharedSkills, sharedProjects,
       sharedSkills * 2 + sharedProjects * 3 AS connectionScore
ORDER BY connectionScore DESC;
