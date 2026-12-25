export type QrKind = "link" | "wifi" | "email" | "phone" | "message" | "contact" | "place" | "event" | "text";
export interface QrContent {
  kind: QrKind;
  /** What the code holds, in plain words. */
  label: string;
  rows: { label: string; value: string }[];
  /** A web address that is safe to offer as a link (http or https only). */
  link?: string;
}
const unescape = (value: string) => value.replace(/\\([\\;,:"])/g, "$1");
/** Splits "T:WPA;S:My\;Net;P:pw;;" into its fields, honoring backslash escapes. */
function wifiFields(body: string): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const part of body.match(/(?:\\.|[^;\\])+/g) ?? []) {
    const at = part.indexOf(":");
    if (at > 0) fields[part.slice(0, at).toUpperCase()] = unescape(part.slice(at + 1));
  }
  return fields;
}
/** Works out what kind of content a decoded QR code holds. */
export function describeQr(text: string): QrContent {
  const value = text.trim();
  if (/^https?:\/\/\S+$/i.test(value))
    return { kind: "link", label: "Web link", rows: [{ label: "Address", value }], link: value };
  if (/^WIFI:/i.test(value)) {
    const f = wifiFields(value.slice(5));
    const security = (f["T"] ?? "").toUpperCase();
    return {
      kind: "wifi",
      label: "Wi-Fi network",
      rows: [
        { label: "Network name", value: f["S"] ?? "" },
        { label: "Password", value: f["P"] ?? "(none)" },
        { label: "Security", value: !security || security === "NOPASS" ? "None (open network)" : security },
        ...(f["H"]?.toLowerCase() === "true" ? [{ label: "Hidden network", value: "Yes" }] : []),
      ],
    };
  }
  if (/^mailto:/i.test(value)) {
    const [address = "", query = ""] = value.slice(7).split("?");
    const params = new URLSearchParams(query);
    return {
      kind: "email",
      label: "Email",
      rows: [
        { label: "To", value: decodeURIComponent(address) },
        ...(params.get("subject") ? [{ label: "Subject", value: params.get("subject") ?? "" }] : []),
        ...(params.get("body") ? [{ label: "Message", value: params.get("body") ?? "" }] : []),
      ],
    };
  }
  if (/^tel:/i.test(value)) return { kind: "phone", label: "Phone number", rows: [{ label: "Number", value: value.slice(4) }] };
  if (/^(sms|smsto):/i.test(value)) {
    const [number = "", ...rest] = value.replace(/^(sms|smsto):/i, "").split(/[:?]/);
    return {
      kind: "message",
      label: "Text message",
      rows: [
        { label: "To", value: number },
        ...(rest.length ? [{ label: "Message", value: rest.join(":").replace(/^body=/i, "") }] : []),
      ],
    };
  }
  if (/^geo:/i.test(value)) {
    const [latitude = "", longitude = ""] = value.slice(4).split(/[,;?]/);
    return {
      kind: "place",
      label: "Map location",
      rows: [
        { label: "Latitude", value: latitude },
        { label: "Longitude", value: longitude },
      ],
    };
  }
  if (/^BEGIN:VCARD/i.test(value) || /^MECARD:/i.test(value))
    return { kind: "contact", label: "Contact card", rows: [{ label: "Details", value }] };
  if (/^BEGIN:VEVENT/i.test(value) || /^BEGIN:VCALENDAR/i.test(value))
    return { kind: "event", label: "Calendar event", rows: [{ label: "Details", value }] };
  return { kind: "text", label: "Text", rows: [{ label: "Text", value: text }] };
}
/** Widths to try, largest first: very large or very small codes read better at another size. */
export function scanWidths(width: number, height: number): number[] {
  const longest = Math.max(width, height);
  return [...new Set([Math.min(longest, 1600), 1000, 600, 300].filter((size) => size <= longest))];
}
