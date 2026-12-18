import { MongoClient } from 'mongodb';
import { env } from './env.js';

if (!env.MONGODB_URI) {
  console.warn('[DB] Warning: MONGODB_URI is not set in environment variables.');
}

export const mongoClient = new MongoClient(env.MONGODB_URI || 'mongodb://127.0.0.1:27017');

let dbInstance = null;
let connectPromise = null;

export async function connectToMongoDB() {
  if (dbInstance) return dbInstance;
  if (!connectPromise) {
    connectPromise = mongoClient
      .connect()
      .then(() => {
        dbInstance = mongoClient.db(env.DB_NAME);
        console.log(`[DB] Connected to MongoDB (${env.DB_NAME})`);
        return dbInstance;
      })
      .catch((err) => {
        connectPromise = null;
        console.error('[DB] MongoDB connection failed:', err.message);
        throw err;
      });
  }
  return connectPromise;
}

export function getDb() {
  if (!dbInstance) {
    dbInstance = mongoClient.db(env.DB_NAME);
  }
  return dbInstance;
}

export function getCollections() {
  const db = getDb();
  return {
    users: db.collection('user'),
    donationRequests: db.collection('donation_requests'),
    fundings: db.collection('fundings'),
    contacts: db.collection('contacts'),
  };
}
