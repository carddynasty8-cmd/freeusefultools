import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PdfPageTool, type PdfFile } from "./PdfPageTool";
import { usePageThumbnails } from "./PdfPageTools";
import { isOriginalOrder, movePage, parseOrder, reorderPdf } from "./engine";

const LIST_LIMIT = 60;
export function ReorderPdf({ tool }: { tool: Tool }) {
  const [file, setFile] = useState<PdfFile | null>(null),
    [order, setOrder] = useState<number[]>([]),
    [text, setText] = useState(""),
    [textError, setTextError] = useState("");
  const thumbnails = usePageThumbnails(file);
  const changed = order.length > 0 && !isOriginalOrder(order);
  const run = useMemo(
    () => (changed && !textError ? (opened: PdfFile) => reorderPdf(opened.bytes, order) : null),
    [changed, textError, order],
  );
  function apply(next: number[]) {
    setOrder(next);
    setText(next.join(", "));
    setTextError("");
  }
  return (
    <PdfPageTool
      intro={`Move the pages of a PDF into a new order with the free ${tool.name}. Pages are copied as they are, so quality stays the same.`}
      uploadTitle="Add a PDF to reorder"
      settingsTitle="Page order"
      resultTitle="Reordered PDF"
      busyLabel="Reordering your PDF…"
      idleLabel="Change the page order above to prepare your download."
      restartLabel="Reorder another PDF"
      suffix="reordered"
      note="Changing a digitally signed PDF invalidates its signature. Bookmarks and links between pages may not carry over."
      run={run}
      onFile={(opened) => {
        setFile(opened);
        const start = opened ? Array.from({ length: opened.pages }, (_, i) => i + 1) : [];
        setOrder(start);
        setText(start.join(", "));
        setTextError("");
      }}
    >
      {(opened) => (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reorder-pages">New page order</Label>
            <Input
              id="reorder-pages"
              value={text}
              inputMode="text"
              placeholder="Enter the pages in the order you want, e.g. 3, 1, 2"
              onChange={(e) => {
                setText(e.target.value);
                try {
                  setOrder(parseOrder(e.target.value, opened.pages));
                  setTextError("");
                } catch (error) {
                  setTextError(error instanceof Error ? error.message : "Check the page numbers.");
                }
              }}
            />
            <p className="text-xs text-muted-foreground">
              Page numbers or ranges separated by commas. A range can run backwards, such as 5-1.
              Pages you leave out follow at the end.
            </p>
            {textError && (
              <p role="alert" className="text-sm text-destructive">
                {textError}
              </p>
            )}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <Button type="button" variant="outline" disabled={opened.pages < 2} onClick={() => apply([...order].reverse())}>
              Reverse the order
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={!changed}
              onClick={() => apply(Array.from({ length: opened.pages }, (_, i) => i + 1))}
            >
              Back to the original order
            </Button>
          </div>
          {opened.pages <= LIST_LIMIT ? (
            <ol aria-label="Pages in their new order" className="space-y-2">
              {order.map((page, index) => (
                <li key={page} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border p-2">
                  {thumbnails[page] ? (
                    <img src={thumbnails[page]} alt="" className="h-16 w-12 rounded-sm border object-contain" />
                  ) : (
                    <span className="flex h-16 w-12 items-center justify-center rounded-sm border bg-muted text-xs text-muted-foreground">
                      {page}
                    </span>
                  )}
                  <p className="min-w-0 text-sm">
                    <span className="font-semibold">Page {page}</span>
                    <span className="block text-xs text-muted-foreground">Now in position {index + 1}</span>
                  </p>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-11"
                      aria-label={`Move page ${page} earlier`}
                      disabled={index === 0}
                      onClick={() => apply(movePage(order, index, -1))}
                    >
                      <ArrowUp aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      className="size-11"
                      aria-label={`Move page ${page} later`}
                      disabled={index === order.length - 1}
                      onClick={() => apply(movePage(order, index, 1))}
                    >
                      <ArrowDown aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">
              This PDF has more than {LIST_LIMIT} pages, so type the new order in the box above.
            </p>
          )}
        </div>
      )}
    </PdfPageTool>
  );
}
