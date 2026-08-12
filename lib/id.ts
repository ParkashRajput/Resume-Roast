// lib/id.ts
import { customAlphabet } from "nanoid";

// Lowercase letters + digits, no ambiguous chars (0/O, 1/l/I) — good for shareable URLs
const alphabet = "23456789abcdefghjkmnpqrstuvwxyz";
export const generateRoastId = customAlphabet(alphabet, 8);