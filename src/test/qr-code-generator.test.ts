import { describe, expect, it } from "vitest";
import { buildPayload, EMPTY_CONTENT, escapeWifi, makeQrSvg, validateColors, type QrContent } from "@/components/tools/qr-code-generator/engine";
const content = (overrides: Partial<QrContent>) => ({ ...EMPTY_CONTENT, ...overrides });
const options = { size: 512, foreground: "#000000", background: "#FFFFFF", correction: "M" as const, logo: "" };
describe("QR code generator", () => {
  it("normalizes website links to HTTPS", () => {
    expect(buildPayload(content({ value: "example.com" }))).toBe("https://example.com/");
    expect(buildPayload(content({ value: "http://example.com/a?x=1" }))).toBe("http://example.com/a?x=1");
  });
  it("rejects invalid and non-HTTP links", () => {
    for (const value of ["", "not a link", "javascript:alert(1)", "ftp://example.com", "https://user:pass@example.com"]) expect(() => buildPayload(content({ value }))).toThrow();
  });
  it("preserves text and Unicode", () => { expect(buildPayload(content({ type: "text", value: " Hello 🌍\nworld " }))).toBe(" Hello 🌍\nworld "); });
  it("rejects empty text and oversized content", () => {
    expect(() => buildPayload(content({ type: "text", value: "  " }))).toThrow("Enter some text");
    expect(() => buildPayload(content({ type: "text", value: "a".repeat(1801) }))).toThrow("too long");
  });
  it("encodes email subject and message safely", () => {
    expect(buildPayload(content({ type: "email", value: "test@example.com", subject: "A & B", body: "Hello\nthere" }))).toBe("mailto:test@example.com?subject=A%20%26%20B&body=Hello%0Athere");
    expect(() => buildPayload(content({ type: "email", value: "invalid" }))).toThrow("email");
  });
  it("normalizes phone numbers and rejects invalid numbers", () => {
    expect(buildPayload(content({ type: "phone", value: "+1 (202) 555-0123" }))).toBe("tel:+12025550123");
    expect(() => buildPayload(content({ type: "phone", value: "abc" }))).toThrow("phone");
  });
  it("escapes Wi-Fi special characters and preserves hidden network flag", () => {
    expect(escapeWifi('a;:,"\\')).toBe('a\\;\\:\\,\\"\\\\');
    expect(buildPayload(content({ type: "wifi", ssid: "Guest;Net", password: "a:b", hidden: true }))).toBe("WIFI:T:WPA;S:Guest\\;Net;P:a\\:b;H:true;;");
  });
  it("omits passwords for open Wi-Fi and requires them for secured Wi-Fi", () => {
    expect(buildPayload(content({ type: "wifi", ssid: "Guest", security: "nopass", password: "old" }))).toBe("WIFI:T:nopass;S:Guest;H:false;;");
    expect(() => buildPayload(content({ type: "wifi", ssid: "Guest" }))).toThrow("password");
    expect(() => buildPayload(content({ type: "wifi" }))).toThrow("network name");
  });
  it("requires dark-on-light contrasting colors", () => {
    expect(() => validateColors("#000000", "#FFFFFF")).not.toThrow();
    expect(() => validateColors("#EEEEEE", "#FFFFFF")).toThrow("contrast");
    expect(() => validateColors("#FFFFFF", "#000000")).toThrow("contrast");
  });
  it("generates real QR modules with a four-module quiet zone", async () => {
    const svg = await makeQrSvg("https://example.com/", options);
    expect(svg).toContain('width="512" height="512"');
    expect(svg).toContain('viewBox="0 0 33 33"');
    expect(svg).toContain('M4 4h1v1h-1z');
    expect(svg).not.toContain("https://example.com/");
  });
  it("rejects unsafe logo data and unsupported sizes", async () => {
    await expect(makeQrSvg("test", { ...options, logo: 'https://example.com/logo.svg' })).rejects.toThrow("valid logo");
    await expect(makeQrSvg("test", { ...options, size: 12 })).rejects.toThrow("supported");
  });
});
