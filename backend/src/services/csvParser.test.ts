import { describe, expect, it } from "vitest";
import { parseCsv } from "./csvParser.js";

describe("parseCsv", () => {
  it("parses standard CSV with headers", () => {
    const csv = Buffer.from(
      "name,email,phone\nJohn Doe,john@example.com,9876543210\nJane,jane@example.com,9876543211",
    );
    const rows = parseCsv(csv);
    expect(rows).toHaveLength(2);
    expect(rows[0].name).toBe("John Doe");
    expect(rows[0].email).toBe("john@example.com");
  });

  it("handles BOM and trims values", () => {
    const csv = Buffer.from("\uFEFFname , email \n Alice , alice@test.com ");
    const rows = parseCsv(csv);
    expect(rows[0].name).toBe("Alice");
    expect(rows[0].email).toBe("alice@test.com");
  });
});