import { MongoClient } from "mongodb";

const uri = "mongodb+srv://vasupansotra:vasu1020@cluster0.uqiymys.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0";

const client = new MongoClient(uri);

let db;

export async function connectToMongo() {
  if (!db) {
    await client.connect();
    db = client.db("CineSuggest");
    console.log("Connected to MongoDB");
  }
  return db;
}

export function getDb() {
  if (!db) {
    throw new Error("MongoDB not connected. Call connectToMongo first.");
  }
  return db;
}
