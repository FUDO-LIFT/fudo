import clientPromise from "./client";

export async function getDb() {
  const client = await clientPromise;
  return client.db(); // Uses the database name from the URI
}

export async function getCollection(name) {
  const db = await getDb();
  return db.collection(name);
}
