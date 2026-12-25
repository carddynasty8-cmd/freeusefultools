import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Choice } from "../workspace/EditorControls";
import { openLocalImage } from "../workspace/image-file";
import { inkBounds } from "./engine";

export interface Signature {
  png: Uint8Array;
  url: string;
  /** Width divided by height. */
  aspect: number;
}
const INKS = [
  { value: "#111827", label: "Black" },
  { value: "#1d4ed8", label: "Blue" },
  { value: "#1e3a8a", label: "Dark blue" },
];
const FONTS = [
  { value: "Signature Script", label: "Handwriting" },
  { value: "Signature Serif", label: "Elegant italic" },
];
const PAD_WIDTH = 1200,
  PAD_HEIGHT = 420;
type Point = { x: number; y: number };

/** Cuts the empty space from around the ink and returns it as a PNG. */
async function trimmed(canvas: HTMLCanvasElement): Promise<Omit<Signature, "url"> & { blob: Blob } | null> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const bounds = inkBounds(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height);
  if (!bounds || bounds.width < 4 || bounds.height < 4) return null;
  const out = document.createElement("canvas");
  out.width = bounds.width;
  out.height = bounds.height;
  out.getContext("2d")?.drawImage(canvas, bounds.x, bounds.y, bounds.width, bounds.height, 0, 0, bounds.width, bounds.height);
  const blob = await new Promise<Blob | null>((resolve) => out.toBlob(resolve, "image/png"));
  if (!blob) return null;
  return { blob, png: new Uint8Array(await blob.arrayBuffer()), aspect: bounds.width / bounds.height };
}
function strokesOn(canvas: HTMLCanvasElement, strokes: Point[][], ink: string) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const stroke of strokes) {
    const first = stroke[0];
    if (!first) continue;
    if (stroke.length === 1) {
      ctx.beginPath();
      ctx.arc(first.x, first.y, 3.5, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(first.x, first.y);
    for (let i = 1; i < stroke.length; i++) {
      const point = stroke[i],
        before = stroke[i - 1];
      if (!point || !before) continue;
      // Curving through the midpoints keeps a quick signature smooth.
      ctx.quadraticCurveTo(before.x, before.y, (before.x + point.x) / 2, (before.y + point.y) / 2);
    }
    const last = stroke[stroke.length - 1];
    if (last) ctx.lineTo(last.x, last.y);
    ctx.stroke();
  }
}

/** Draw, type or pick a picture of a signature. Reports a trimmed, see-through PNG. */
export function SignatureMaker({ onChange }: { onChange: (signature: Signature | null) => void }) {
  const [mode, setMode] = useState("draw"),
    [ink, setInk] = useState("#111827"),
    [name, setName] = useState(""),
    [font, setFont] = useState("Signature Script"),
    [fontsReady, setFontsReady] = useState(false),
    [hasInk, setHasInk] = useState(false),
    [picture, setPicture] = useState<HTMLCanvasElement | null>(null),
    [error, setError] = useState("");
  const pad = useRef<HTMLCanvasElement>(null),
    strokes = useRef<Point[][]>([]),
    drawing = useRef(false),
    files = useRef<HTMLInputElement>(null),
    url = useRef(""),
    round = useRef(0);
  const report = useRef(onChange);
  report.current = onChange;
  useEffect(
    () => () => {
      round.current++;
      if (url.current) URL.revokeObjectURL(url.current);
    },
    [],
  );
  // The bundled handwriting fonts are registered so the canvas can draw typed names.
  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const loaded = await Promise.all([
          import("@fontsource/pacifico/files/pacifico-latin-400-normal.woff?url"),
          import("@fontsource/playfair-display/files/playfair-display-latin-400-italic.woff?url"),
        ]);
        const faces = [
          new FontFace("Signature Script", `url(${loaded[0].default})`),
          new FontFace("Signature Serif", `url(${loaded[1].default})`, { style: "italic" }),
        ];
        for (const face of faces) document.fonts.add(await face.load());
      } catch {
        // The device's own cursive font is used instead.
      }
      if (!cancelled) setFontsReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);
  async function publish(canvas: HTMLCanvasElement | null) {
    const current = ++round.current;
    const made = canvas ? await trimmed(canvas) : null;
    if (current !== round.current) return;
    if (url.current) URL.revokeObjectURL(url.current);
    url.current = made ? URL.createObjectURL(made.blob) : "";
    report.current(made ? { png: made.png, aspect: made.aspect, url: url.current } : null);
  }
  // Each way of signing keeps its own work; switching shows that one's signature.
  useEffect(() => {
    if (mode === "draw") {
      if (pad.current) strokesOn(pad.current, strokes.current, ink);
      void publish(strokes.current.length ? pad.current : null);
    } else if (mode === "type") {
      const text = name.trim();
      if (!text || !fontsReady) {
        void publish(null);
        return;
      }
      const canvas = document.createElement("canvas");
      const style = `${font === "Signature Serif" ? "italic " : ""}160px "${font}", cursive`;
      const measure = canvas.getContext("2d");
      if (!measure) return;
      measure.font = style;
      canvas.width = Math.min(4000, Math.ceil(measure.measureText(text).width) + 160);
      canvas.height = 420;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.font = style;
      ctx.fillStyle = ink;
      ctx.textBaseline = "middle";
      ctx.fillText(text, 80, 210, canvas.width - 160);
      void publish(canvas);
    } else void publish(picture);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, ink, name, font, fontsReady, picture]);
  function point(event: PointerEvent<HTMLCanvasElement>): Point {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * PAD_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * PAD_HEIGHT,
    };
  }
  function finish() {
    if (!drawing.current) return;
    drawing.current = false;
    void publish(pad.current);
  }
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Choice
          label="How to sign"
          value={mode}
          onChange={setMode}
          options={[
            { value: "draw", label: "Draw it" },
            { value: "type", label: "Type my name" },
            { value: "picture", label: "Use a picture of my signature" },
          ]}
        />
        {mode !== "picture" && <Choice label="Ink color" value={ink} onChange={setInk} options={INKS} />}
      </div>
      {mode === "draw" && (
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">
            Sign inside the box with your finger, a stylus or the mouse.
          </p>
          <canvas
            ref={pad}
            width={PAD_WIDTH}
            height={PAD_HEIGHT}
            role="img"
            aria-label="Signature drawing area"
            className="block w-full touch-none rounded-xl border-2 border-dashed bg-background"
            style={{ aspectRatio: `${PAD_WIDTH} / ${PAD_HEIGHT}`, cursor: "crosshair" }}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              drawing.current = true;
              strokes.current.push([point(event)]);
              strokesOn(event.currentTarget, strokes.current, ink);
              setHasInk(true);
            }}
            onPointerMove={(event) => {
              if (!drawing.current) return;
              strokes.current[strokes.current.length - 1]?.push(point(event));
              strokesOn(event.currentTarget, strokes.current, ink);
            }}
            onPointerUp={finish}
            onPointerCancel={finish}
          />
          <Button
            type="button"
            variant="outline"
            disabled={!hasInk}
            onClick={() => {
              strokes.current = [];
              setHasInk(false);
              if (pad.current) strokesOn(pad.current, [], ink);
              void publish(null);
            }}
          >
            Clear and sign again
          </Button>
        </div>
      )}
      {mode === "type" && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="signature-name">Your name</Label>
            <Input
              id="signature-name"
              value={name}
              maxLength={60}
              placeholder="Type your name here"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <Choice label="Handwriting style" value={font} onChange={setFont} options={FONTS} />
        </div>
      )}
      {mode === "picture" && (
        <div className="space-y-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (files.current) files.current.value = "";
              files.current?.click();
            }}
          >
            {picture ? "Choose a different picture" : "Choose a picture of your signature"}
          </Button>
          <input
            ref={files}
            type="file"
            accept="image/*"
            aria-label="Signature picture"
            className="sr-only"
            tabIndex={-1}
            onChange={async (e) => {
              const chosen = e.target.files?.[0];
              if (!chosen) return;
              try {
                setPicture((await openLocalImage(chosen)).canvas);
                setError("");
              } catch (problem) {
                setError(problem instanceof Error ? problem.message : "This picture could not be opened.");
              }
            }}
          />
          <p className="text-xs text-muted-foreground">
            A PNG with a see-through background looks best. A photo of a signature on paper keeps its
            paper background.
          </p>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
