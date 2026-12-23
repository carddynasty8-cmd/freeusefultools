import { ToolStatus } from "@/components/tools/workspace/ToolStatus";
import { useEffect, useState } from "react";
import type { Tool } from "@/types/tool";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { RestartButton, SettingsPanel, ToolWorkspace } from "../workspace";
import { DEFAULT_PASSWORD, generatePasswords, type PasswordOptions } from "./engine";
export function PasswordGenerator({ tool }: { tool: Tool }) {
  const [options, setOptions] = useState(DEFAULT_PASSWORD),
    [passwords, setPasswords] = useState<string[]>([]),
    [visible, setVisible] = useState(false),
    [copied, setCopied] = useState<number>(),
    [error, setError] = useState("");
  function generate(o = options) {
    try {
      setPasswords(generatePasswords(o));
      setCopied(undefined);
      setError("");
    } catch (e) {
      setPasswords([]);
      setError(e instanceof Error ? e.message : "Could not generate passwords securely.");
    }
  }
  useEffect(() => {
    try {
      setPasswords(generatePasswords(options));
      setCopied(undefined);
      setError("");
    } catch (e) {
      setPasswords([]);
      setError(e instanceof Error ? e.message : "Could not generate passwords securely.");
    }
  }, [options]);
  const update = (patch: Partial<PasswordOptions>) => setOptions((o) => ({ ...o, ...patch }));
  return (
    <ToolWorkspace>
      <p className="rounded-xl border bg-accent p-4 text-sm text-accent-foreground">
        Use the free {tool.name} to create random passwords with your device’s cryptographic random
        generator. Passwords are not saved or sent anywhere by this tool.
      </p>
      <SettingsPanel title="Password settings">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="password-length">Password length</Label>
            <Input
              id="password-length"
              type="number"
              min={8}
              max={64}
              value={options.length}
              onChange={(e) => update({ length: Number(e.target.value) })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password-count">Number of passwords</Label>
            <Input
              id="password-count"
              type="number"
              min={1}
              max={10}
              value={options.count}
              onChange={(e) => update({ count: Number(e.target.value) })}
            />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              { key: "uppercase", label: "Uppercase letters" },
              { key: "lowercase", label: "Lowercase letters" },
              { key: "digits", label: "Numbers" },
              { key: "symbols", label: "Symbols" },
              { key: "excludeSimilar", label: "Exclude similar characters (I, l, 1, O, 0, o)" },
            ] as const
          ).map(({ key, label }) => (
            <div key={key} className="flex items-center gap-2">
              <Switch
                id={`password-${key}`}
                checked={options[key]}
                onCheckedChange={(v) => update({ [key]: v })}
              />
              <Label htmlFor={`password-${key}`}>{label}</Label>
            </div>
          ))}
        </div>
        <Button onClick={() => generate()}>Generate new passwords</Button>
      </SettingsPanel>
      <SettingsPanel title="Generated passwords">
        <div className="flex items-center gap-2">
          <Switch id="password-visible" checked={visible} onCheckedChange={setVisible} />
          <Label htmlFor="password-visible">Show passwords</Label>
        </div>
        {passwords.map((password, i) => (
          <div
            key={i}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-xl border p-3"
          >
            <Input
              aria-label={`Generated password ${i + 1}`}
              type={visible ? "text" : "password"}
              readOnly
              value={password}
              className="min-w-0 font-mono"
            />
            <Button
              variant="outline"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(password);
                  setCopied(i);
                } catch {
                  setError("Copy was blocked. Show and select the password to copy it manually.");
                }
              }}
            >
              {copied === i ? "Copied" : `Copy ${i + 1}`}
            </Button>
          </div>
        ))}
        <ToolStatus success={passwords.length > 0 && !error}>
          {passwords.length
            ? `${passwords.length} random ${passwords.length === 1 ? "password" : "passwords"} ready · ${options.length} characters each`
            : "Choose at least one character type."}
        </ToolStatus>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <RestartButton
          onRestart={() => {
            setOptions(DEFAULT_PASSWORD);
            setVisible(false);
            generate(DEFAULT_PASSWORD);
          }}
        >
          Start over
        </RestartButton>
        <p className="text-xs text-muted-foreground">
          Each password includes at least one character from every selected type. Use a unique
          password for each account, store it in a password manager and enable multi-factor
          authentication when available.
        </p>
      </SettingsPanel>
    </ToolWorkspace>
  );
}
