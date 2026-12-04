import { describe, expect, it } from "vitest";

import { safeExternalUrl } from "./safeUrl";

describe("safeExternalUrl", () => {
  it("aceita http e https", () => {
    expect(safeExternalUrl("https://vlr.gg/player/1")).toBe("https://vlr.gg/player/1");
    expect(safeExternalUrl("http://example.com/")).toBe("http://example.com/");
  });
  it("rejeita esquemas perigosos e entradas inválidas", () => {
    expect(safeExternalUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeExternalUrl(" JaVaScRiPt:alert(1)")).toBeUndefined();
    expect(safeExternalUrl("data:text/html,<script>")).toBeUndefined();
    expect(safeExternalUrl("//evil.com")).toBeUndefined();
    expect(safeExternalUrl("")).toBeUndefined();
    expect(safeExternalUrl(null)).toBeUndefined();
  });
});
