import { useMemo } from "react";
import { MapPin } from "lucide-react";
import type { Tool } from "@/types/tool";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { ToolStatus } from "../workspace/ToolStatus";
import { CopyButton } from "../text-tools/TextToolLayout";
import { FileIntake, useLocalFile } from "../text-tools/DataTools";
import { detailsText, MAX_EXIF_BYTES, readPhotoDetails } from "./engine";

export function ExifViewer({ tool }: { tool: Tool }) {
  const source = useLocalFile(MAX_EXIF_BYTES);
  const file = source.file;
  const details = useMemo(() => {
    if (!file) return null;
    try {
      return { ...readPhotoDetails(file.bytes), error: "" };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "This photo could not be read." } as const;
    }
  }, [file]);
  const found = details && "sections" in details ? details.sections.reduce((sum, s) => sum + s.rows.length, 0) : 0;
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        See the hidden details saved inside a photo, such as the camera, the date and where it was
        taken, with the free {tool.name}. Your photo stays on your device.
      </p>
      <FileIntake
        state={source}
        title="Add a photo to see its details"
        hint="JPG, PNG or WebP · Up to 30 MB · The original file, not a screenshot"
      />
      {file && details && (
        <SettingsPanel title="Photo details">
          {"sections" in details ? (
            <>
              {found === 0 ? (
                <ToolStatus success={true}>
                  No hidden details found. This {details.format} photo carries no camera, date or
                  location information.
                </ToolStatus>
              ) : (
                <ToolStatus success={true}>
                  {found} hidden {found === 1 ? "detail" : "details"} found in this {details.format} photo.
                </ToolStatus>
              )}
              {details.location && (
                <div role="alert" className="grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border-2 border-destructive p-4 text-sm">
                  <MapPin aria-hidden="true" className="mt-0.5 size-5 text-destructive" />
                  <div className="space-y-2">
                    <p className="font-semibold">This photo stores where it was taken.</p>
                    <p className="font-mono break-all">
                      {details.location.latitude}, {details.location.longitude}
                    </p>
                    <p className="text-muted-foreground">
                      Anyone you send the original file to can read this. Remove it before sharing
                      if the place is private, such as your home.
                    </p>
                    <a
                      className="font-medium text-primary underline underline-offset-4"
                      target="_blank"
                      rel="noopener noreferrer"
                      href={`https://www.openstreetmap.org/?mlat=${details.location.latitude}&mlon=${details.location.longitude}#map=16/${details.location.latitude}/${details.location.longitude}`}
                    >
                      Show this place on OpenStreetMap
                    </a>
                    <p className="text-xs text-muted-foreground">
                      Opening the map sends these coordinates to openstreetmap.org.
                    </p>
                  </div>
                </div>
              )}
              {details.sections.map((section) => (
                <div key={section.title} className="space-y-2">
                  <h3 className="font-sans text-sm font-semibold">{section.title}</h3>
                  <dl className="divide-y rounded-xl border">
                    {section.rows.map((row) => (
                      <div key={row.label} className="grid gap-1 p-3 text-sm sm:grid-cols-[12rem_minmax(0,1fr)]">
                        <dt className="text-muted-foreground">{row.label}</dt>
                        <dd className="font-medium break-words">{row.value}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
              {found === 0 && (
                <p className="text-sm text-muted-foreground">
                  Photos sent through messaging apps or saved from social media usually have their
                  details removed already. Screenshots never have camera details.
                </p>
              )}
            </>
          ) : (
            <p role="alert" className="text-sm text-destructive">
              {details.error}
            </p>
          )}
          <div className="flex flex-col gap-2">
            {found > 0 && "sections" in details && <CopyButton value={detailsText(details)} label="Copy details" />}
            <RestartButton size="lg" onRestart={source.reset}>
              Check another photo
            </RestartButton>
          </div>
        </SettingsPanel>
      )}
    </ToolWorkspace>
  );
}
