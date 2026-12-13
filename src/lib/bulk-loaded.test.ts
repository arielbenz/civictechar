import { describe, expect, it } from "vitest";
import { bulkLoaded } from "./types";

const at = (published_at: string | null) => ({ published_at });

describe("bulkLoaded", () => {
  const projects = [
    at("2026-12-01T10:00:05Z"),
    at("2026-12-01T10:00:20Z"),
    at("2026-12-01T10:00:40Z"),
    at("2026-12-01T10:00:55Z"),
    at("2026-12-05T09:15:00Z"),
    at("2026-12-07T18:30:00Z"),
    at("2026-12-07T18:30:30Z"),
    at(null),
  ];
  const isBulk = bulkLoaded(projects);

  it("más de 3 proyectos en el mismo minuto son una carga en bloque", () => {
    expect(isBulk(projects[0])).toBe(true);
    expect(isBulk(projects[3])).toBe(true);
  });

  it("de a uno, o de a dos en el mismo minuto, son recién sumados", () => {
    expect(isBulk(projects[4])).toBe(false);
    expect(isBulk(projects[5])).toBe(false);
    expect(isBulk(projects[6])).toBe(false);
  });

  it("sin fecha de publicación no cuenta como recién sumado", () => {
    expect(isBulk(projects[7])).toBe(true);
  });
});
