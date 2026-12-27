import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { seed, type Config } from "./model";
mkdirSync("data", { recursive: true });
export const db = new DatabaseSync("data/athar.sqlite");
db.exec(`PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS config(id INTEGER PRIMARY KEY,json TEXT);
CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,created INTEGER,status TEXT,details TEXT,total TEXT);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,expires INTEGER);
CREATE TABLE IF NOT EXISTS limits(key TEXT PRIMARY KEY,count INTEGER,expires INTEGER);
PRAGMA user_version=1;`);
db.prepare("INSERT OR IGNORE INTO config VALUES(1,?)").run(
  JSON.stringify(seed),
);
export const config = (): Config =>
  JSON.parse(db.prepare("SELECT json FROM config").get()!.json as string);
export function purge() {
  db.prepare("DELETE FROM orders WHERE created<?").run(
    Date.now() - 180 * 86400000,
  );
  for (const t of ["sessions", "limits"])
    db.prepare("DELETE FROM " + t + " WHERE expires<?").run(Date.now());
}
