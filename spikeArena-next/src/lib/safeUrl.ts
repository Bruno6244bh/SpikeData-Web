/**
 * Aceita apenas links http(s). Dados vindos do scraper/API são externos:
 * `javascript:`, `data:` etc. nunca devem chegar a um href.
 */
export function safeExternalUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}
