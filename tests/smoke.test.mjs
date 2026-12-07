import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { theme, flavorList } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const themesDir = join(root, "themes");
const gitconfigPath = join(root, `${theme.id}.gitconfig`);

const assertNoBadTokens = (text, label) => {
  assert.doesNotMatch(text, /\b(undefined|NaN)\b/, `${label} must not contain undefined or NaN`);
  assert.doesNotMatch(text, />null<|=\s*"?null"?/, `${label} must not contain null`);
};

for (const f of flavorList) {
  const baseName = `${theme.name} ${f.name}`;
  const tmThemePath = join(themesDir, `${baseName}.tmTheme`);

  test(`${baseName}.tmTheme passes plutil -lint and covers code + diff scopes`, () => {
    const raw = readFileSync(tmThemePath, "utf8");
    assertNoBadTokens(raw, `${baseName}.tmTheme`);

    execFileSync("plutil", ["-lint", tmThemePath], { stdio: "pipe" });
    const parsed = JSON.parse(execFileSync("plutil", ["-convert", "json", "-o", "-", tmThemePath], { encoding: "utf8" }));

    assert.equal(parsed.name, baseName);
    assert.equal(parsed.author, theme.author);
    assert.ok(Array.isArray(parsed.settings) && parsed.settings.length >= 30);
    assert.equal(parsed.settings[0].settings.background, f.colors.base);
    assert.equal(parsed.settings[0].settings.foreground, f.colors.text);

    const byName = Object.fromEntries(parsed.settings.slice(1).map((r) => [r.name, r]));
    // Nebruma style defaults
    assert.equal(byName.Comment.settings.fontStyle, "italic", "comments must be italic");
    assert.equal(byName["Keyword (Declaration)"].settings.fontStyle, "italic", "declaration keywords must be italic");
    assert.equal(byName["Keyword (Control)"].settings.fontStyle ?? "", "", "control flow keywords must be upright");
    assert.equal(byName.Parameter.settings.fontStyle, "italic", "parameters must be italic");
    assert.ok(!(byName.Function.settings.fontStyle ?? "").includes("bold"), "functions must not be bold");

    // Diff scope coverage for bat & delta
    assert.ok(byName["Diff Inserted"].scope.includes("markup.inserted.diff"));
    assert.ok(byName["Diff Deleted"].scope.includes("markup.deleted.diff"));
    assert.ok(byName["Diff Changed"].scope.includes("markup.changed.diff"));
    assert.ok(byName["Diff Header"].scope.includes("meta.diff.header"));
    assert.ok(byName["Diff Range & Index"].scope.includes("meta.diff.range"));
  });
}

test(`${theme.id}.gitconfig is valid git config with nebruma-dark and nebruma-light delta presets`, () => {
  const raw = readFileSync(gitconfigPath, "utf8");
  assertNoBadTokens(raw, `${theme.id}.gitconfig`);

  const listing = execFileSync("git", ["config", "--file", gitconfigPath, "--list"], { encoding: "utf8" });
  const entries = new Map(
    listing
      .trim()
      .split("\n")
      .map((line) => {
        const eq = line.indexOf("=");
        return [line.slice(0, eq), line.slice(eq + 1)];
      }),
  );

  for (const f of flavorList) {
    const prefix = `delta.${theme.id}-${f.id}`;
    assert.equal(entries.get(`${prefix}.syntax-theme`), `${theme.name} ${f.name}`);
    assert.equal(entries.get(`${prefix}.${f.dark ? "dark" : "light"}`), "true");
    assert.ok(entries.get(`${prefix}.plus-style`)?.startsWith("syntax #"), `${prefix} defines plus-style`);
    assert.ok(entries.get(`${prefix}.minus-style`)?.startsWith("syntax #"), `${prefix} defines minus-style`);
    assert.ok(entries.get(`${prefix}.line-numbers-plus-style`) === f.state.added);
    assert.ok(entries.get(`${prefix}.line-numbers-minus-style`) === f.state.removed);
  }
});
