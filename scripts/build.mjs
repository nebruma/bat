// Generates bat/delta themes (themes/Nebruma Dark.tmTheme, themes/Nebruma Light.tmTheme, nebruma.gitconfig) from @nebruma/palette.
import { mkdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { theme, flavorList, version, mix } from "@nebruma/palette";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "themes");

const deterministicUuid = (seed) => {
  const bytes = createHash("sha256").update(seed).digest();
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const h = bytes.subarray(0, 16).toString("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`.toUpperCase();
};

const escapeXml = (str) =>
  String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");

function buildTmTheme(f) {
  const c = f.colors;
  const s = f.state;
  const ui = f.ui;
  const sx = f.syntax;
  const tint = (hex, t) => mix(c.base, hex, t);

  const fullName = `${theme.name} ${f.name}`;
  const uuid = deterministicUuid(`nebruma-bat-${f.id}`);

  const globals = {
    background: c.base,
    caret: c.text,
    foreground: c.text,
    invisibles: c.surface2,
    lineHighlight: ui.cursorline,
    selection: ui.selection,
    selectionBorder: ui.border,
    findHighlight: ui.search,
    findHighlightForeground: c.crust,
    gutter: c.base,
    gutterForeground: ui.line_nr,
    guide: ui.indent,
    activeGuide: c.overlay0,
    stackGuide: c.surface2,
    bracketsForeground: c.nova,
    bracketsOptions: "underline",
  };

  const rules = [
    // Comments (italic)
    {
      name: "Comment",
      scope: "comment, punctuation.definition.comment",
      foreground: sx.comment,
      fontStyle: "italic",
    },
    {
      name: "Doc Comment",
      scope: "comment.block.documentation, comment.line.documentation",
      foreground: sx.comment,
      fontStyle: "italic",
    },
    {
      name: "Doc Comment Tag",
      scope: "comment.block.documentation keyword, comment.block.documentation storage.type.class",
      foreground: sx.meta,
      fontStyle: "italic",
    },

    // Declaration keywords & storage (italic)
    {
      name: "Keyword (Declaration)",
      scope:
        "keyword, keyword.declaration, keyword.other, storage, storage.type, storage.modifier, keyword.operator.word, keyword.operator.expression, keyword.operator.new, keyword.operator.logical",
      foreground: sx.keyword,
      fontStyle: "italic",
    },

    // Control flow keywords (upright)
    {
      name: "Keyword (Control)",
      scope:
        "keyword.control, keyword.control.conditional, keyword.control.loop, keyword.control.repeat, keyword.control.switch, keyword.control.case",
      foreground: sx.control,
    },

    // Flow, return, import/export (upright)
    {
      name: "Keyword (Flow & Module)",
      scope:
        "keyword.control.flow, keyword.control.return, keyword.control.import, keyword.control.export, keyword.control.from, keyword.control.as, keyword.control.yield, keyword.control.await, keyword.control.async, keyword.other.import, keyword.other.using, meta.import keyword",
      foreground: sx.flow,
    },

    // Exception keywords (upright)
    {
      name: "Keyword (Exception)",
      scope:
        "keyword.control.trycatch, keyword.control.exception, keyword.control.throw, keyword.control.catch, keyword.control.finally",
      foreground: sx.exception,
    },

    // Preprocessor, directives & attributes
    {
      name: "Preprocessor & Directives",
      scope:
        "keyword.control.directive, meta.preprocessor, entity.name.function.preprocessor, punctuation.definition.directive",
      foreground: sx.meta,
    },
    {
      name: "Attributes & Decorators",
      scope: "meta.annotation, meta.decorator, entity.name.decorator, punctuation.definition.annotation",
      foreground: sx.meta,
    },

    // Functions & methods (NOT bold)
    {
      name: "Function",
      scope:
        "entity.name.function, meta.function-call, meta.function-call entity.name.function, variable.function, support.function",
      foreground: sx.function,
    },
    {
      name: "Function (Built-in)",
      scope: "support.function.builtin, support.function.magic",
      foreground: sx.builtin,
    },
    {
      name: "Macro",
      scope: "entity.name.function.macro, support.macro",
      foreground: sx.meta,
    },

    // Types, classes, namespaces
    {
      name: "Type & Class",
      scope:
        "entity.name.type, entity.name.class, entity.name.struct, entity.name.enum, entity.name.interface, entity.name.trait, entity.name.union, entity.other.inherited-class, support.type, support.class, storage.type.primitive, storage.type.built-in",
      foreground: sx.type,
    },
    {
      name: "Namespace & Module",
      scope: "entity.name.namespace, entity.name.module, support.module",
      foreground: sx.type,
    },

    // Variables, parameters (italic), properties
    {
      name: "Variable",
      scope: "variable, variable.other, variable.other.readwrite",
      foreground: sx.variable,
    },
    {
      name: "Parameter",
      scope: "variable.parameter, meta.function.parameters variable",
      foreground: sx.param,
      fontStyle: "italic",
    },
    {
      name: "Language Variable",
      scope: "variable.language, variable.other.this, variable.parameter.language",
      foreground: sx.builtin,
      fontStyle: "italic",
    },
    {
      name: "Property & Member",
      scope:
        "variable.other.member, variable.other.property, variable.other.object.property, meta.property-name, support.type.property-name",
      foreground: sx.property,
    },

    // Numbers, booleans & constants
    {
      name: "Number & Boolean",
      scope: "constant.numeric, constant.language, constant.language.boolean, constant.language.null",
      foreground: sx.number,
    },
    {
      name: "Constant",
      scope: "constant, constant.other, variable.other.constant, support.constant",
      foreground: sx.constant,
    },

    // Strings, escapes & regex
    {
      name: "String",
      scope: "string, string.quoted, string.template, string.unquoted",
      foreground: sx.string,
    },
    {
      name: "String Escape & Regexp",
      scope:
        "constant.character.escape, string.regexp, punctuation.section.interpolation, punctuation.definition.template-expression",
      foreground: sx.escape,
    },
    {
      name: "String Symbol",
      scope: "constant.other.symbol, string.other.symbol",
      foreground: sx.constant,
    },

    // Operators & punctuation
    {
      name: "Operator",
      scope: "keyword.operator, keyword.operator.arithmetic, keyword.operator.comparison, keyword.operator.assignment",
      foreground: sx.operator,
    },
    {
      name: "Punctuation",
      scope:
        "punctuation, punctuation.separator, punctuation.terminator, punctuation.accessor, punctuation.section, meta.brace",
      foreground: sx.punct,
    },
    {
      name: "Special Punctuation",
      scope: "punctuation.definition.interpolation, punctuation.section.embedded",
      foreground: sx.escape,
    },

    // HTML / XML / JSX tags
    {
      name: "Tag",
      scope: "entity.name.tag, meta.tag entity.name.tag",
      foreground: sx.tag,
    },
    {
      name: "Tag Attribute",
      scope: "entity.other.attribute-name",
      foreground: sx.attr,
      fontStyle: "italic",
    },
    {
      name: "Tag Punctuation",
      scope: "punctuation.definition.tag",
      foreground: sx.punct,
    },

    // CSS / Stylesheets
    {
      name: "CSS Selector",
      scope: "entity.other.attribute-name.class.css, entity.other.attribute-name.id.css",
      foreground: sx.type,
    },
    {
      name: "CSS Pseudo-class",
      scope: "entity.other.attribute-name.pseudo-class.css, entity.other.attribute-name.pseudo-element.css",
      foreground: sx.meta,
    },
    {
      name: "CSS Property",
      scope: "support.type.property-name.css",
      foreground: sx.property,
    },
    {
      name: "CSS Unit",
      scope: "keyword.other.unit",
      foreground: sx.builtin,
    },

    // JSON / YAML / TOML / INI keys & sections
    {
      name: "Data Key",
      scope:
        "meta.mapping.key string, support.type.property-name.json, entity.name.tag.yaml, entity.name.tag.toml, keyword.other.definition.ini",
      foreground: sx.property,
    },
    {
      name: "Config Section",
      scope: "entity.name.section.group-title, entity.name.section.toml, entity.name.section.ini",
      foreground: sx.heading,
      fontStyle: "bold",
    },

    // Shell / CLI
    {
      name: "Shell Built-in",
      scope: "support.function.builtin.shell, keyword.operator.redirect.shell",
      foreground: sx.builtin,
    },
    {
      name: "Shell Option",
      scope: "constant.other.option, variable.parameter.option",
      foreground: sx.param,
      fontStyle: "italic",
    },

    // Markdown / Markup
    {
      name: "Markup Heading 1",
      scope: "markup.heading.1, heading.1.markdown entity.name",
      foreground: c.nova,
      fontStyle: "bold",
    },
    {
      name: "Markup Heading 2",
      scope: "markup.heading.2, heading.2.markdown entity.name",
      foreground: c.lavender,
      fontStyle: "bold",
    },
    {
      name: "Markup Heading 3",
      scope: "markup.heading.3, heading.3.markdown entity.name",
      foreground: c.comet,
      fontStyle: "bold",
    },
    {
      name: "Markup Heading 4",
      scope: "markup.heading.4, heading.4.markdown entity.name",
      foreground: c.sky,
      fontStyle: "bold",
    },
    {
      name: "Markup Heading 5",
      scope: "markup.heading.5, heading.5.markdown entity.name",
      foreground: c.pink,
      fontStyle: "bold",
    },
    {
      name: "Markup Heading 6",
      scope: "markup.heading.6, heading.6.markdown entity.name",
      foreground: c.subtext,
      fontStyle: "bold",
    },
    {
      name: "Markup Heading",
      scope: "markup.heading, entity.name.section",
      foreground: sx.heading,
      fontStyle: "bold",
    },
    {
      name: "Markup Bold",
      scope: "markup.bold",
      foreground: c.text,
      fontStyle: "bold",
    },
    {
      name: "Markup Italic",
      scope: "markup.italic",
      foreground: c.text,
      fontStyle: "italic",
    },
    {
      name: "Markup Bold Italic",
      scope: "markup.bold markup.italic, markup.italic markup.bold",
      foreground: c.text,
      fontStyle: "bold italic",
    },
    {
      name: "Markup Strikethrough",
      scope: "markup.strikethrough",
      foreground: c.overlay1,
    },
    {
      name: "Markup Inline Code",
      scope: "markup.raw.inline, markup.inline.raw",
      foreground: c.flare,
    },
    {
      name: "Markup Code Block",
      scope: "markup.raw.block, markup.fenced_code.block",
      foreground: c.text,
    },
    {
      name: "Markup Quote",
      scope: "markup.quote",
      foreground: c.comment,
      fontStyle: "italic",
    },
    {
      name: "Markup List",
      scope: "markup.list punctuation.definition.list_item, punctuation.definition.list.begin",
      foreground: sx.flow,
    },
    {
      name: "Markup Link Text",
      scope: "string.other.link, markup.underline.link.title",
      foreground: c.lavender,
    },
    {
      name: "Markup Link URL",
      scope: "markup.underline.link, meta.link.inline.markdown string.other.link.destination",
      foreground: sx.link,
      fontStyle: "underline",
    },

    // Comprehensive diff scopes for bat & git-delta
    {
      name: "Diff Inserted",
      scope: "markup.inserted, markup.inserted.diff, meta.diff.header.to-file",
      foreground: s.added,
      background: tint(s.added, 0.14),
    },
    {
      name: "Diff Inserted Marker",
      scope: "punctuation.definition.inserted.diff",
      foreground: s.added,
      fontStyle: "bold",
    },
    {
      name: "Diff Deleted",
      scope: "markup.deleted, markup.deleted.diff, meta.diff.header.from-file",
      foreground: s.removed,
      background: tint(s.removed, 0.14),
    },
    {
      name: "Diff Deleted Marker",
      scope: "punctuation.definition.deleted.diff",
      foreground: s.removed,
      fontStyle: "bold",
    },
    {
      name: "Diff Changed",
      scope: "markup.changed, markup.changed.diff",
      foreground: s.changed,
      background: tint(s.changed, 0.14),
    },
    {
      name: "Diff Changed Marker",
      scope: "punctuation.definition.changed.diff",
      foreground: s.changed,
      fontStyle: "bold",
    },
    {
      name: "Diff Header",
      scope: "meta.diff, meta.diff.header, meta.diff.header.git",
      foreground: c.lavender,
      fontStyle: "bold",
    },
    {
      name: "Diff Range & Index",
      scope: "meta.diff.range, meta.diff.range.unified, meta.diff.index",
      foreground: c.comment,
      fontStyle: "italic",
    },

    // Invalid & deprecated
    {
      name: "Invalid",
      scope: "invalid, invalid.illegal",
      foreground: s.error,
      background: tint(s.error, 0.18),
    },
    {
      name: "Deprecated",
      scope: "invalid.deprecated",
      foreground: s.warn,
      background: tint(s.warn, 0.18),
      fontStyle: "italic",
    },
  ];

  const dictEntries = (obj, indent) =>
    Object.entries(obj)
      .map(
        ([k, val]) =>
          `${indent}<key>${escapeXml(k)}</key>\n${indent}<string>${escapeXml(val)}</string>`,
      )
      .join("\n");

  const ruleDicts = rules.map((r) => {
    const settings = {};
    if (r.foreground) settings.foreground = r.foreground;
    if (r.background) settings.background = r.background;
    if (r.fontStyle) settings.fontStyle = r.fontStyle;
    return [
      "    <dict>",
      "      <key>name</key>",
      `      <string>${escapeXml(r.name)}</string>`,
      "      <key>scope</key>",
      `      <string>${escapeXml(r.scope)}</string>`,
      "      <key>settings</key>",
      "      <dict>",
      dictEntries(settings, "        "),
      "      </dict>",
      "    </dict>",
    ].join("\n");
  });

  return {
    ruleCount: rules.length,
    xml: [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
      '<plist version="1.0">',
      "<dict>",
      "  <key>author</key>",
      `  <string>${escapeXml(theme.author)}</string>`,
      "  <key>colorSpaceName</key>",
      "  <string>sRGB</string>",
      "  <key>name</key>",
      `  <string>${escapeXml(fullName)}</string>`,
      "  <key>semanticClass</key>",
      `  <string>theme.${f.appearance}.${theme.id}</string>`,
      "  <key>uuid</key>",
      `  <string>${uuid}</string>`,
      "  <key>settings</key>",
      "  <array>",
      "    <dict>",
      "      <key>settings</key>",
      "      <dict>",
      dictEntries(globals, "        "),
      "      </dict>",
      "    </dict>",
      ...ruleDicts,
      "  </array>",
      "</dict>",
      "</plist>",
      "",
    ].join("\n"),
  };
}

function buildDeltaSection(f) {
  const c = f.colors;
  const s = f.state;
  const ui = f.ui;
  const tint = (hex, t) => mix(c.base, hex, t);

  const plusBg = tint(s.added, 0.14);
  const plusEmphBg = tint(s.added, 0.28);
  const minusBg = tint(s.removed, 0.14);
  const minusEmphBg = tint(s.removed, 0.28);
  const movedPurpleBg = tint(c.nebula, 0.16);
  const movedBlueBg = tint(c.ion, 0.16);
  const movedCyanBg = tint(c.comet, 0.16);
  const movedYellowBg = tint(c.nova, 0.16);

  const section = `${theme.id}-${f.id}`;
  const syntaxTheme = `${theme.name} ${f.name}`;
  const appearanceFlag = f.dark ? "\tdark = true" : "\tlight = true";

  return [
    `[delta "${section}"]`,
    `\tblame-palette = "${c.base} ${c.mantle} ${c.surface0} ${c.surface1}"`,
    `\tcommit-decoration-style = "${c.overlay0} box ul"`,
    `\tcommit-style = "${c.nova} bold"`,
    appearanceFlag,
    `\tfile-added-label = [+]`,
    `\tfile-copied-label = [==]`,
    `\tfile-decoration-style = "${c.lavender} ul"`,
    `\tfile-modified-label = [*]`,
    `\tfile-removed-label = [-]`,
    `\tfile-renamed-label = [->]`,
    `\tfile-style = "${c.lavender} bold"`,
    `\thunk-header-decoration-style = "${ui.border} box"`,
    `\thunk-header-file-style = "${c.lavender}"`,
    `\thunk-header-line-number-style = "${c.nova} bold"`,
    `\thunk-header-style = "file line-number syntax"`,
    `\tline-numbers = true`,
    `\tline-numbers-left-style = "${ui.line_nr}"`,
    `\tline-numbers-minus-style = "${s.removed}"`,
    `\tline-numbers-plus-style = "${s.added}"`,
    `\tline-numbers-right-style = "${ui.line_nr}"`,
    `\tline-numbers-zero-style = "${ui.line_nr}"`,
    `\tmap-styles = "bold purple => syntax ${movedPurpleBg}, bold blue => syntax ${movedBlueBg}, bold cyan => syntax ${movedCyanBg}, bold yellow => syntax ${movedYellowBg}"`,
    `\tmerge-conflict-begin-symbol = ~`,
    `\tmerge-conflict-end-symbol = ~`,
    `\tmerge-conflict-ours-diff-header-decoration-style = "${c.comet} box"`,
    `\tmerge-conflict-ours-diff-header-style = "${c.comet} bold"`,
    `\tmerge-conflict-theirs-diff-header-decoration-style = "${c.plasma} box"`,
    `\tmerge-conflict-theirs-diff-header-style = "${c.plasma} bold"`,
    `\tminus-emph-style = "syntax ${minusEmphBg}"`,
    `\tminus-empty-line-marker-style = "normal ${minusBg}"`,
    `\tminus-non-emph-style = "syntax ${minusBg}"`,
    `\tminus-style = "syntax ${minusBg}"`,
    `\tplus-emph-style = "syntax ${plusEmphBg}"`,
    `\tplus-empty-line-marker-style = "normal ${plusBg}"`,
    `\tplus-non-emph-style = "syntax ${plusBg}"`,
    `\tplus-style = "syntax ${plusBg}"`,
    `\tsyntax-theme = "${syntaxTheme}"`,
    `\twhitespace-error-style = "${c.crust} ${s.error}"`,
    `\tzero-style = "syntax"`,
  ].join("\n");
}

mkdirSync(outDir, { recursive: true });

for (const f of flavorList) {
  const baseName = `${theme.name} ${f.name}`;
  const { xml, ruleCount } = buildTmTheme(f);
  writeFileSync(join(outDir, `${baseName}.tmTheme`), xml);
  console.log(`bat: wrote themes/${baseName}.tmTheme (${ruleCount} rules, palette v${version})`);
}

const gitconfig = [
  `# ${theme.name} presets for git-delta (generated from @nebruma/palette v${version})`,
  `# Include this file from ~/.gitconfig and set [delta] features = nebruma-dark (or nebruma-light).`,
  "",
  ...flavorList.map((f) => buildDeltaSection(f) + "\n"),
].join("\n");

writeFileSync(join(root, `${theme.id}.gitconfig`), gitconfig);
console.log(`bat: wrote ${theme.id}.gitconfig (${flavorList.length} delta presets, palette v${version})`);
