export type QrType = "url" | "text" | "email" | "phone" | "wifi";
export type Correction = "L" | "M" | "Q" | "H";
export interface QrContent { type: QrType; value: string; subject: string; body: string; ssid: string; password: string; security: "WPA" | "WEP" | "nopass"; hidden: boolean }
export const EMPTY_CONTENT: QrContent = { type: "url", value: "", subject: "", body: "", ssid: "", password: "", security: "WPA", hidden: false };
export function escapeWifi(value: string): string { return value.replace(/([\\;,:"])/g, "\\$1"); }
export function buildPayload(content: QrContent): string {
  let payload = "";
  const value = content.value.trim();
  switch (content.type) {
    case "url": {
      if (!value) throw new Error("Enter a website link.");
      const input = /^[a-z][a-z\d+.-]*:/i.test(value) ? value : `https://${value}`;
      let url: URL;
      try { url = new URL(input); } catch { throw new Error("Enter a valid website link, such as https://example.com."); }
      if (!["https:", "http:"].includes(url.protocol) || !url.hostname.includes(".") || url.username || url.password) throw new Error("Use an HTTP or HTTPS website link without a username or password.");
      payload = url.href; break;
    }
    case "text": if (!value) throw new Error("Enter some text."); payload = content.value; break;
    case "email": {
      if (!/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(value)) throw new Error("Enter a valid email address.");
      const params: string[] = [];
      if (content.subject) params.push(`subject=${encodeURIComponent(content.subject)}`);
      if (content.body) params.push(`body=${encodeURIComponent(content.body)}`);
      payload = `mailto:${value}${params.length ? `?${params.join("&")}` : ""}`; break;
    }
    case "phone": {
      const number = value.replace(/[\s().-]/g, "");
      if (!/^\+?\d{3,15}$/.test(number)) throw new Error("Enter a phone number with 3–15 digits, optionally starting with +.");
      payload = `tel:${number}`; break;
    }
    case "wifi": {
      if (!content.ssid.trim()) throw new Error("Enter the Wi-Fi network name.");
      if (content.security !== "nopass" && !content.password) throw new Error("Enter the Wi-Fi password or choose an open network.");
      payload = `WIFI:T:${content.security};S:${escapeWifi(content.ssid)};${content.security === "nopass" ? "" : `P:${escapeWifi(content.password)};`}H:${content.hidden ? "true" : "false"};;`; break;
    }
  }
  if (new TextEncoder().encode(payload).length > 1800) throw new Error("This content is too long. Keep it under 1,800 bytes; non-English characters can use several bytes each.");
  return payload;
}
function luminance(hex: string): number {
  const c = [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; });
  return c[0]! * .2126 + c[1]! * .7152 + c[2]! * .0722;
}
export function validateColors(foreground: string, background: string): void {
  if (![foreground, background].every((v) => /^#[\da-f]{6}$/i.test(v))) throw new Error("Choose valid six-digit HEX colors.");
  const dark = luminance(foreground), light = luminance(background);
  if (dark >= light || (light + .05) / (dark + .05) < 4.5) throw new Error("Use a darker code and a lighter background with more contrast for reliable scanning.");
}
export interface QrOptions { size: number; foreground: string; background: string; correction: Correction; logo: string }
export async function makeQrSvg(payload: string, options: QrOptions): Promise<string> {
  validateColors(options.foreground, options.background);
  if (![256, 512, 1024, 2048].includes(options.size)) throw new Error("Choose a supported QR size.");
  if (options.logo && !/^data:image\/png;base64,[A-Za-z\d+/=]+$/.test(options.logo)) throw new Error("Choose a valid logo image.");
  const QRCode = await import("qrcode");
  let code;
  try { code = QRCode.create(payload, { errorCorrectionLevel: options.logo ? "H" : options.correction }); }
  catch { throw new Error("This content is too long for the selected correction level. Shorten it or choose a lower level."); }
  const modules = code.modules.size, side = modules + 8;
  let path = "";
  for (let y = 0; y < modules; y++) for (let x = 0; x < modules; x++) {
    if (code.modules.get(y, x)) path += `M${x + 4} ${y + 4}h1v1h-1z`;
  }
  const logoSide = modules * .14, logoStart = (side - logoSide) / 2;
  const logo = options.logo ? `<rect x="${logoStart - .7}" y="${logoStart - .7}" width="${logoSide + 1.4}" height="${logoSide + 1.4}" fill="${options.background}"/><image href="${options.logo}" x="${logoStart}" y="${logoStart}" width="${logoSide}" height="${logoSide}" preserveAspectRatio="xMidYMid meet"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${options.size}" height="${options.size}" viewBox="0 0 ${side} ${side}"><rect width="${side}" height="${side}" fill="${options.background}"/><path d="${path}" fill="${options.foreground}" shape-rendering="crispEdges"/>${logo}</svg>`;
}
export function svgUrl(svg: string): string { return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`; }
export async function pngUrl(svg: string, size: number): Promise<string> {
  const image = new Image();
  await new Promise<void>((resolve, reject) => { image.onload = () => resolve(); image.onerror = () => reject(new Error("Your browser could not prepare the PNG. Try downloading SVG instead.")); image.src = svgUrl(svg); });
  const canvas = document.createElement("canvas"); canvas.width = size; canvas.height = size;
  const context = canvas.getContext("2d"); if (!context) throw new Error("Your browser could not prepare the PNG. Try SVG instead.");
  context.drawImage(image, 0, 0, size, size);
  return canvas.toDataURL("image/png");
}
