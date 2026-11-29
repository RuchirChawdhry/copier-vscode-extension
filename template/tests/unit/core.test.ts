import { expect, test } from "vitest";
test("extension runtime", () => expect(typeof process.versions.node).toBe("string"));
