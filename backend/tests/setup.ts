import { afterEach, beforeEach } from "vitest";

import { resetDatabase } from "../src/db/connection.js";

process.env.DATABASE_URL = ":memory:";
process.env.NODE_ENV = "test";

beforeEach(() => {
  resetDatabase();
});

afterEach(() => {
  resetDatabase();
  process.env.NODE_ENV = "test";
});
