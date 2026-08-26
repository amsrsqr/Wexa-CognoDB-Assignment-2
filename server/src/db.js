import neo4j from 'neo4j-driver';
import dotenv from 'dotenv';

dotenv.config();

const uri = process.env.COGNODB_URI;
const username = process.env.COGNODB_USERNAME || 'cognodb';
const password = process.env.COGNODB_PASSWORD;

let driver;

export function getDriver() {
  if (!uri || !password) {
    throw new Error('CognoDB is not configured. Set COGNODB_URI and COGNODB_PASSWORD.');
  }
  if (!driver) {
    driver = neo4j.driver(uri, neo4j.auth.basic(username, password), {
      maxConnectionPoolSize: 20,
      connectionAcquisitionTimeout: 5000
    });
  }
  return driver;
}

export async function verifyConnection() {
  const d = getDriver();
  await d.verifyConnectivity();
  return true;
}

export async function closeDriver() {
  if (driver) await driver.close();
}

export function toPlain(value) {
  if (neo4j.isInt(value)) return value.toNumber();
  if (Array.isArray(value)) return value.map(toPlain);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, toPlain(v)]));
  }
  return value;
}
