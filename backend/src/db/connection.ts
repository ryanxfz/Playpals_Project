import { MongoClient, ServerApiVersion } from 'mongodb';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const uri = process.env.DATABASE_URI;
export const DATABASE_NAME = process.env.DATABASE_NAME || 'playpals';

if (!uri) {
  throw new Error('Please define DATABASE_URI in .env file');
}

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  }
});

let clientPromise: Promise<MongoClient>;

// Initialize connection
async function connect() {
  try {
    if (!clientPromise) {
      clientPromise = client.connect();
      
      // Verify connection works
      const connectedClient = await clientPromise;
      await connectedClient.db("admin").command({ ping: 1 });
      console.log("Successfully connected to MongoDB!");
    }
    return clientPromise;
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    throw error;
  }
}

// Get a database instance
export async function getDb(dbName: string) {
  const connectedClient = await connect();
  return connectedClient.db(dbName);
}

// Get a collection from a specific database
export async function getCollection(dbName: string, collectionName: string) {
  const db = await getDb(dbName);
  return db.collection(collectionName);
}

connect().catch(console.dir);

export default client;