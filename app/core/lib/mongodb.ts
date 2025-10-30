import { MongoClient, Db, Collection, Document } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI as string;
const DBNAME = process.env.DBNAME as string;

if (!MONGODB_URI) {
  throw new Error("❌ Please define the MONGODB_URI environment variable in .env.local");
}

if (!DBNAME) {
  throw new Error("❌ Please define the DBNAME environment variable in .env.local");
}

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;

export async function connectDB(): Promise<{ client: MongoClient; db: Db }> {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  const client = new MongoClient(MONGODB_URI);
  await client.connect();

  const db = client.db(DBNAME);

  cachedClient = client;
  cachedDb = db;

  console.log("✅ Connected to MongoDB:", DBNAME);

  return { client, db };
}

export async function getCollection<T extends Document = Document>(name: string): Promise<Collection<T>> {
  const { db } = await connectDB();
  return db.collection<T>(name);
}
