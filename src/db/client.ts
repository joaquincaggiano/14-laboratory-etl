import "dotenv/config";
import { readFile } from "node:fs/promises";
import pg from "pg";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("Falta DATABASE_URL en el .env");

export const pool = new pg.Pool({ connectionString });

export async function initSchema(): Promise<void> {
  const sql = await readFile(
    new URL("./esquema.sql", import.meta.url),
    "utf-8",
  );
  await pool.query(sql);
}
