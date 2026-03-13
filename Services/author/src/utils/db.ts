import { neon } from "@neondatabase/serverless";
import dotenv from "dotenv";

dotenv.config();
const conn_str = process.env.NEONDB_CONN_STRING?.toString();
console.log("type of :", typeof conn_str);
console.log("type of :", conn_str);
export const sql = neon(conn_str as string);
