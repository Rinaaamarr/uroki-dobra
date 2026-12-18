// Format Russian UI literals in source, never the DOM, input values or storage.
import { parsers } from "prettier/plugins/typescript";
import { readFileSync, writeFileSync } from "node:fs";
import { ru } from "../src/ru.ts";
for (const file of [
  "content.ts",
  "main.tsx",
  "home.tsx",
  "player.tsx",
  "board.tsx",
  "ui.tsx",
]) {
  const path = "src/" + file;
  let code = readFileSync(path, "utf8");
  const ast = await parsers.typescript.parse(code, { filepath: path });
  const edits = [];
  function visit(node) {
    if (!node || typeof node !== "object") return;
    if (
      node.type === "VariableDeclarator" &&
      ["groups", "actions", "needs", "teams", "options"].includes(node.id.name)
    )
      return;
    if (node.type === "Literal" || node.type === "JSXText") {
      const [a, b] = node.range;
      const raw = code.slice(a, b);
      if (!/[а-яё]/i.test(raw) || raw.includes("://")) return;
      const next = ru(raw.replace(/(?<=\S)\s*\n\s*(?=\S)/g, " "));
      if (next.includes(" ") && next !== raw) edits.push([a, b, next]);
      return;
    }
    for (const child of Object.values(node))
      if (child?.type) visit(child);
      else if (Array.isArray(child))
        child.forEach((c) => {
          if (c?.type) visit(c);
        });
  }
  visit(ast);
  for (const [a, b, next] of edits.sort((a, b) => b[0] - a[0]))
    code = code.slice(0, a) + next + code.slice(b);
  writeFileSync(path, code);
}
