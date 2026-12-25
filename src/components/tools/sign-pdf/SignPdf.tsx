import { useEffect, useMemo, useState } from "react";
import { ReactCrop, type PercentCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import type { Tool } from "@/types/tool";
import { NumberControl } from "../workspace/EditorControls";
import { ToolStatus } from "../workspace/ToolStatus";
import { PdfPageTool, type PdfFile } from "../pdf-tools/PdfPageTool";
import { renderPdfPage } from "../pdf-tools/render";
import { fitBox, signPdf, type Box } from "./engine";
import { SignatureMaker, type Signature } from "./SignatureMaker";

interface Preview {
  url: string;
  width: number;
  height: number;
}
export function SignPdf({ tool }: { tool: Tool }) {
  const [file, setFile] = useState<PdfFile | null>(null),
    [signature, setSignature] = useState<Signature | null>(null),
    [pageNumber, setPageNumber] = useState(1),
    [box, setBox] = useState<Box | null>(null),
    [preview, setPreview] = useState<Preview | null>(null),
    [previewError, setPreviewError] = useState("");
  const pages = file?.pages ?? 1;
  const page = Number.isInteger(pageNumber) && pageNumber >= 1 && pageNumber <= pages ? pageNumber : null;
  // A picture of the chosen page, so the signature can be placed by eye.
  useEffect(() => {
    setPreview(null);
    setPreviewError("");
    if (!file || !page) return;
    let cancelled = false,
      url = "";
    void (async () => {
      try {
        const picture = await renderPdfPage(file.bytes, page);
        if (cancelled) return;
        url = URL.createObjectURL(picture.blob);
        setPreview({ url, width: picture.width, height: picture.height });
      } catch {
        if (!cancelled) setPreviewError("This page could not be shown. Try another page or another PDF.");
      }
    })();
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [file, page]);
  // The box always has the signature's shape; a new signature keeps the place already chosen.
  const aspect = signature?.aspect,
    pageAspect = preview ? preview.width / preview.height : undefined;
  useEffect(() => {
    if (!aspect || !pageAspect) return;
    setBox((current) => fitBox(aspect, pageAspect, current ?? undefined));
  }, [aspect, pageAspect]);
  const run = useMemo(
    () =>
      signature && box && page && preview
        ? (opened: PdfFile) => signPdf(opened.bytes, page, signature.png, box)
        : null,
    [signature, box, page, preview],
  );
  const crop: PercentCrop | undefined = box
    ? { unit: "%", x: box.x * 100, y: box.y * 100, width: box.width * 100, height: box.height * 100 }
    : undefined;
  return (
    <PdfPageTool
      intro={`Draw or type your signature and place it on any page with the free ${tool.name}. No account and no printing or scanning.`}
      uploadTitle="Add a PDF to sign"
      settingsTitle="Sign your PDF"
      resultTitle="Signed PDF"
      busyLabel="Adding your signature…"
      idleLabel="Create your signature above to prepare your download."
      restartLabel="Sign another PDF"
      suffix="signed"
      note="This adds a picture of your signature to the page, which is what most forms and letters need. It is not a certificate-based digital signature, so check what the recipient requires for legal or official documents."
      run={run}
      onFile={(opened) => {
        setFile(opened);
        setPageNumber(1);
        setBox(null);
        setSignature(null);
      }}
    >
      {(opened) => (
        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="font-sans text-sm font-semibold">1. Create your signature</h3>
            <SignatureMaker onChange={setSignature} />
          </div>
          <div className="space-y-3">
            <h3 className="font-sans text-sm font-semibold">2. Place it on the page</h3>
            {opened.pages > 1 && (
              <div className="sm:max-w-xs">
                <NumberControl
                  label={`Page to sign (1 to ${opened.pages})`}
                  value={pageNumber}
                  min={1}
                  max={opened.pages}
                  onChange={setPageNumber}
                />
              </div>
            )}
            {!page ? (
              <p role="alert" className="text-sm text-destructive">
                Choose a page from 1 to {opened.pages}.
              </p>
            ) : previewError ? (
              <p role="alert" className="text-sm text-destructive">
                {previewError}
              </p>
            ) : !preview ? (
              <ToolStatus>Showing page {page}…</ToolStatus>
            ) : (
              <>
                <p className="text-xs text-muted-foreground">
                  {signature
                    ? "Drag the signature to where it belongs and pull a corner to make it bigger or smaller."
                    : "Your signature appears on this page once you have drawn or typed it."}
                </p>
                <div className="signature-placement flex justify-center rounded-xl border bg-muted p-2">
                  <ReactCrop
                    {...(crop && signature ? { crop } : {})}
                    {...(aspect ? { aspect } : {})}
                    disabled={!signature}
                    keepSelection
                    minWidth={24}
                    minHeight={8}
                    ariaLabels={{
                      cropArea: "Your signature. Use the arrow keys to move it",
                      nwDragHandle: "Resize from the top left corner",
                      nDragHandle: "Resize from the top edge",
                      neDragHandle: "Resize from the top right corner",
                      eDragHandle: "Resize from the right edge",
                      seDragHandle: "Resize from the bottom right corner",
                      sDragHandle: "Resize from the bottom edge",
                      swDragHandle: "Resize from the bottom left corner",
                      wDragHandle: "Resize from the left edge",
                    }}
                    onChange={(_, p) => {
                      if (p.width <= 0 || p.height <= 0) return;
                      setBox({ x: p.x / 100, y: p.y / 100, width: p.width / 100, height: p.height / 100 });
                    }}
                  >
                    {/* The wrapper lets a finger scroll the page over the preview; only the signature drags. */}
                    <div className="relative">
                      <img
                        src={preview.url}
                        alt={`Page ${page} of your PDF`}
                        width={preview.width}
                        height={preview.height}
                        className="block h-auto w-auto max-h-[40rem] max-w-full"
                      />
                      {signature && box && (
                        <img
                          src={signature.url}
                          alt=""
                          className="pointer-events-none absolute"
                          style={{
                            left: `${box.x * 100}%`,
                            top: `${box.y * 100}%`,
                            width: `${box.width * 100}%`,
                            height: `${box.height * 100}%`,
                          }}
                        />
                      )}
                    </div>
                  </ReactCrop>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </PdfPageTool>
  );
}
