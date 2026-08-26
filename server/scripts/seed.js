import dotenv from 'dotenv';
import { getDriver, closeDriver } from '../src/db.js';

dotenv.config();

const candidates = [
  ['c1','Aarav Mehta','Senior Full Stack Engineer','Pune, India',7],
  ['c2','Priya Shah','Backend Engineer','Bengaluru, India',6],
  ['c3','Rohan Kulkarni','Frontend Engineer','Pune, India',5],
  ['c4','Neha Iyer','Data Engineer','Mumbai, India',5],
  ['c5','Vikram Rao','Cloud Engineer','Hyderabad, India',8],
  ['c6','Ananya Deshmukh','AI Engineer','Pune, India',4],
  ['c7','Kabir Singh','Product Engineer','Delhi, India',6],
  ['c8','Meera Nair','Platform Engineer','Bengaluru, India',7]
];
const skills = [
  ['s1','C#','Backend'],['s2','ASP.NET Core','Backend'],['s3','Angular','Frontend'],['s4','TypeScript','Frontend'],
  ['s5','React','Frontend'],['s6','SQL','Data'],['s7','Azure','Cloud'],['s8','Docker','Cloud'],
  ['s9','Python','AI/Data'],['s10','LLM','AI/Data'],['s11','Neo4j','Graph'],['s12','Cypher','Graph']
];
const companies = [
  ['co1','Northstar Bank','FinTech'],['co2','Orbit Health','HealthTech'],['co3','Atlas Retail','Retail'],['co4','Vertex Cloud','Cloud'],['co5','Nova Labs','AI'],['co6','Pioneer Logistics','Logistics']
];
const industries = [['i1','FinTech'],['i2','HealthTech'],['i3','Retail'],['i4','Cloud'],['i5','AI'],['i6','Logistics']];
const projects = [
  ['p1','Digital Payments Platform','Modernized payment workflows and customer onboarding.','Completed','co1'],
  ['p2','Fraud Signal Graph','Connected transaction signals for faster fraud investigation.','Active','co1'],
  ['p3','Claims Automation','Automated claims intake and workflow routing.','Completed','co2'],
  ['p4','Retail Recommendation Engine','Personalized product discovery using behavioral signals.','Active','co3'],
  ['p5','Cloud Cost Control','Centralized cloud usage and cost visibility.','Completed','co4'],
  ['p6','AI Support Copilot','Knowledge-assisted support assistant for operations teams.','Active','co5'],
  ['p7','Route Optimization','Improved delivery planning using operational data.','Completed','co6'],
  ['p8','Data Quality Platform','Reusable validation and observability workflows.','Active','co4']
];
const candidateSkills = {
  c1:['s1','s2','s3','s4','s6','s7','s11','s12'], c2:['s1','s2','s6','s7','s8'], c3:['s3','s4','s5','s6'],
  c4:['s6','s9','s8','s7'], c5:['s7','s8','s6','s2'], c6:['s9','s10','s11','s12','s6'],
  c7:['s5','s4','s8','s6'], c8:['s7','s8','s9','s6','s11']
};
const candidateProjects = {
  c1:['p1','p2'], c2:['p1','p3'], c3:['p1','p4'], c4:['p4','p8'], c5:['p5','p8'], c6:['p2','p6'], c7:['p4','p7'], c8:['p5','p6','p8']
};

const driver = getDriver();
const session = driver.session();
try {
  await session.executeWrite(async tx => {
    await tx.run(`MATCH (n) DETACH DELETE n`);
    await tx.run(`UNWIND $items AS x CREATE (:Candidate {id:x[0], name:x[1], title:x[2], location:x[3], experience:x[4]})`, {items:candidates});
    await tx.run(`UNWIND $items AS x CREATE (:Skill {id:x[0], name:x[1], category:x[2]})`, {items:skills});
    await tx.run(`UNWIND $items AS x CREATE (:Company {id:x[0], name:x[1], industry:x[2]})`, {items:companies});
    await tx.run(`UNWIND $items AS x CREATE (:Industry {id:x[0], name:x[1]})`, {items:industries});
    await tx.run(`UNWIND $items AS x CREATE (:Project {id:x[0], name:x[1], description:x[2], status:x[3]})`, {items:projects.map(p=>p.slice(0,4))});
    await tx.run(`UNWIND $pairs AS p MATCH (c:Candidate {id:p[0]}),(s:Skill {id:p[1]}) CREATE (c)-[:HAS_SKILL]->(s)`, {pairs:Object.entries(candidateSkills).flatMap(([c, ss])=>ss.map(s=>[c,s]))});
    await tx.run(`UNWIND $pairs AS p MATCH (c:Candidate {id:p[0]}),(pr:Project {id:p[1]}) CREATE (c)-[:WORKED_ON]->(pr)`, {pairs:Object.entries(candidateProjects).flatMap(([c, ps])=>ps.map(p=>[c,p]))});
    await tx.run(`UNWIND $items AS x MATCH (p:Project {id:x[0]}),(co:Company {id:x[4]}) CREATE (p)-[:FOR_COMPANY]->(co)` , {items:projects});
    await tx.run(`MATCH (co:Company),(i:Industry) WHERE co.industry=i.name CREATE (co)-[:IN_INDUSTRY]->(i)`);
  });
  console.log('Seed completed successfully.');
} catch (e) {
  console.error('Seed failed:', e.message);
  process.exitCode = 1;
} finally {
  await session.close();
  await closeDriver();
}
