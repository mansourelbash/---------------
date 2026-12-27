import type { Client } from "@libsql/client";
import { cache } from "react";
import { seed, type Config } from "./model";
const url = process.env.TURSO_DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;
export const cloud = !!(process.env.VERCEL || url || authToken);
export const unavailable = cloud && (!url || !authToken);
const initial = cloud ? { ...seed, gallery: [] } : seed;
async function connect() {
  if (unavailable) throw Error("Set TURSO_DATABASE_URL and TURSO_AUTH_TOKEN");
  let db: Client;
  if (cloud) {
    if (!/^libsql:\/\/|^https:\/\//.test(url!))
      throw Error("Expected a Turso HTTPS or libsql URL");
    db = (await import("@libsql/client/web")).createClient({
      url: url!.replace(/^libsql:/, "https:"),
      authToken,
    });
  } else {
    await (await import("node:fs/promises")).mkdir("data", { recursive: true });
    db = (await import("@libsql/client")).createClient({
      url: "file:data/athar.sqlite",
    });
  }
  await db.batch(
    [
      "CREATE TABLE IF NOT EXISTS config(id INTEGER PRIMARY KEY,json TEXT)",
      "CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,created INTEGER,status TEXT,details TEXT,total TEXT)",
      "CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,expires INTEGER)",
      "CREATE TABLE IF NOT EXISTS limits(key TEXT PRIMARY KEY,count INTEGER,expires INTEGER)",
      "CREATE TABLE IF NOT EXISTS photos(id TEXT PRIMARY KEY,image BLOB NOT NULL)",
      {
        sql: "INSERT OR IGNORE INTO config VALUES(1,?)",
        args: [JSON.stringify(initial)],
      },
    ],
    "write",
  );
  return db;
}
let connection: Promise<Client> | undefined;
export function database() {
  return (connection ??= connect().catch((e) => {
    connection = undefined;
    throw e;
  }));
}
export const config = cache(async (): Promise<Config> => {
  if (unavailable) return initial;
  const db = await database();
  return JSON.parse(
    (await db.execute("SELECT json FROM config WHERE id=1")).rows[0]
      .json as string,
  );
});
export async function purge(db: Client) {
  const now = Date.now();
  await db.batch(
    [
      {
        sql: "DELETE FROM orders WHERE created<?",
        args: [now - 180 * 86400000],
      },
      ...["sessions", "limits"].map((t) => ({
        sql: "DELETE FROM " + t + " WHERE expires<?",
        args: [now],
      })),
    ],
    "write",
  );
}
