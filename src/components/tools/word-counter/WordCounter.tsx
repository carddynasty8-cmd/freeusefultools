import { useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { countText, limitRemaining, timeLabel } from "./engine";
export function WordCounter({ tool }: { tool: Tool }) {
  const [text, setText] = useState(""),
    [wordLimit, setWordLimit] = useState(""),
    [charLimit, setCharLimit] = useState(""),
    [copied, setCopied] = useState(false),
    [error, setError] = useState("");
  const stats = countText(text),
    remainingWords = limitRemaining(stats.words, Number(wordLimit)),
    remainingChars = limitRemaining(stats.characters, Number(charLimit));
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Use the free {tool.name} to count words, characters, sentences and paragraphs as you type.
        Text stays on your device.
      </p>
      <SettingsPanel title="Your text">
        <Label htmlFor="word-counter-text">Text to count</Label>
        <Textarea
          id="word-counter-text"
          rows={10}
          value={text}
          placeholder="Type or paste your text here…"
          className="min-h-64"
          onChange={(e) => {
            setText(e.target.value);
            setCopied(false);
          }}
        />
        <p className="text-xs text-muted-foreground">
          Sentence counts are estimates based on punctuation. Paragraphs are separated by a blank
          line. Unicode symbols and emoji are counted as visible characters.
        </p>
      </SettingsPanel>
      <SettingsPanel title="Text statistics">
        <div aria-live="polite" className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { label: "Words", value: stats.words },
            { label: "Characters", value: stats.characters },
            { label: "Characters without spaces", value: stats.charactersNoSpaces },
            { label: "Sentences", value: stats.sentences },
            { label: "Paragraphs", value: stats.paragraphs },
            { label: "Reading time", value: timeLabel(stats.readingSeconds) },
            { label: "Speaking time", value: timeLabel(stats.speakingSeconds) },
          ].map((item) => (
            <div key={item.label} className="rounded-xl border bg-accent p-4">
              <p className="text-xs text-muted-foreground">{item.label}</p>
              <p className="mt-1 break-words text-2xl font-bold text-primary">{item.value}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          Reading time assumes 200 words per minute; speaking time assumes 130. Actual times vary.
        </p>
      </SettingsPanel>
      <SettingsPanel title="Optional length limits">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="word-limit">Word limit</Label>
            <Input
              id="word-limit"
              type="number"
              min={1}
              value={wordLimit}
              placeholder="No limit"
              onChange={(e) => setWordLimit(e.target.value)}
            />
            {remainingWords !== undefined && (
              <p
                role="status"
                className={
                  remainingWords < 0 ? "text-sm text-destructive" : "text-sm text-muted-foreground"
                }
              >
                {remainingWords < 0
                  ? `${-remainingWords} words over limit`
                  : `${remainingWords} words remaining`}
              </p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="char-limit">Character limit</Label>
            <Input
              id="char-limit"
              type="number"
              min={1}
              value={charLimit}
              placeholder="No limit"
              onChange={(e) => setCharLimit(e.target.value)}
            />
            {remainingChars !== undefined && (
              <p
                role="status"
                className={
                  remainingChars < 0 ? "text-sm text-destructive" : "text-sm text-muted-foreground"
                }
              >
                {remainingChars < 0
                  ? `${-remainingChars} characters over limit`
                  : `${remainingChars} characters remaining`}
              </p>
            )}
          </div>
        </div>
        <Button
          disabled={!text}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              setError("");
            } catch {
              setError("Copy was blocked. Select and copy your text above.");
            }
          }}
        >
          {copied ? "Text copied" : "Copy text"}
        </Button>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <RestartButton
          onRestart={() => {
            setText("");
            setWordLimit("");
            setCharLimit("");
            setCopied(false);
            setError("");
          }}
        >
          Start another text
        </RestartButton>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
