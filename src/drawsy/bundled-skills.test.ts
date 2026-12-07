import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import {
  autoLoadedBundledSkills,
  CodexAppServer,
  codexSkillInputs,
  loadBundledSkillPrompt,
  loadBundledSkill,
  loadBundledSkills
} from "./codex-app-server.js";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../.."
);

// Skills whose SKILL.md body is inlined into the prompt for OpenCode, Pi,
// ACP and DeepSeek. Only the body reaches those models, so it must stand alone.
const INLINED_SKILLS = [
  "drawsy-beautify-diagrams",
  "drawsy-fast-diagrams",
  "drawsy-teaching-diagrams",
];

const registeredMcpNames = async () => {
  const source = await readFile(
    path.join(repoRoot, "src/drawsy/mcp.ts"),
    "utf8"
  );
  const tools = [...source.matchAll(/registerTool\(\s*"([a-z_]+)"/g)].map(
    (match) => match[1]!
  );
  const actionEnum = source.match(/action:\s*z\.enum\(\[([\s\S]*?)\]\)/);
  assert.ok(actionEnum, "control_canvas action enum was not found in mcp.ts.");
  const actions = [...actionEnum[1]!.matchAll(/"([a-z_]+)"/g)].map(
    (match) => match[1]!
  );
  return { tools: new Set(tools), actions: new Set(actions) };
};

test("the beautify skill is bundled with its name and description", async () => {
  const skills = await loadBundledSkills();
  const beautify = skills.find(
    (skill) => skill.name === "drawsy-beautify-diagrams"
  );
  assert.ok(beautify, "drawsy-beautify-diagrams is not bundled.");
  assert.match(beautify.description, /beautify/i);
  assert.equal(
    path.resolve(beautify.path),
    path.join(repoRoot, "skills", "drawsy-beautify-diagrams", "SKILL.md")
  );
});

test("inlined bundled skills load as a self-contained body", async () => {
  for (const name of INLINED_SKILLS) {
    const body = await loadBundledSkill(name);
    assert.ok(body, `${name} did not load.`);
    assert.doesNotMatch(body, /^---/, `${name} kept its frontmatter.`);
    assert.match(body, /^# /, `${name} does not start with its title.`);
    const localLinks = [...body.matchAll(/\]\(([^)]+)\)/g)]
      .map((match) => match[1]!)
      .filter((target) => !/^https?:\/\//.test(target));
    assert.deepEqual(
      localLinks,
      [],
      `${name} links to local files that inlined prompts cannot reach.`
    );
  }
});

test("the beautify skill names only Drawsy MCP tools and canvas actions that exist", async () => {
  const body = await loadBundledSkill("drawsy-beautify-diagrams");
  assert.ok(body);
  const { tools, actions } = await registeredMcpNames();
  // Layout finding kinds reported by inspect_current_canvas_layout.
  const findingKinds = new Set(["connector_collision"]);
  const named = [...body.matchAll(/`([a-z]+(?:_[a-z]+)+)`/g)].map(
    (match) => match[1]!
  );
  assert.ok(named.length > 0);
  const unknown = [...new Set(named)].filter(
    (name) => !tools.has(name) && !actions.has(name) && !findingKinds.has(name)
  );
  assert.deepEqual(unknown, [], `Unknown tools or actions: ${unknown.join(", ")}`);
});

test("the beautify skill auto-loads on canvas and presentation turns outside Fast Mode", async () => {
  const skillPath = path.join(
    repoRoot,
    "skills",
    "drawsy-beautify-diagrams",
    "SKILL.md"
  );
  for (const surface of ["canvas", "presentation"] as const) {
    const skills = await autoLoadedBundledSkills(surface, "draw", []);
    assert.deepEqual(
      skills.map((skill) => ({ ...skill, path: path.resolve(skill.path) })),
      [{ name: "drawsy-beautify-diagrams", path: skillPath }]
    );
  }
});

test("the beautify skill does not auto-load in Fast Mode, off-canvas, or twice", async () => {
  for (const surface of ["canvas", "presentation"] as const) {
    assert.deepEqual(await autoLoadedBundledSkills(surface, "fast", []), []);
  }
  for (const surface of ["kanban", "jira", "neutral"] as const) {
    assert.deepEqual(await autoLoadedBundledSkills(surface, "draw", []), []);
  }
  const [beautify] = await autoLoadedBundledSkills("canvas", "draw", []);
  assert.ok(beautify);
  assert.deepEqual(
    await autoLoadedBundledSkills("canvas", "draw", [beautify]),
    []
  );
});

test("Codex receives every bundled skill as inline text with a usable folder", async () => {
  const bundled = await loadBundledSkills();
  assert.ok(bundled.some((skill) => skill.name === "drawsy-browser-use"));
  const inputs = await codexSkillInputs(
    bundled.map(({ name, path: skillPath }) => ({ name, path: skillPath }))
  );
  for (const [index, input] of inputs.entries()) {
    const name = bundled[index]!.name;
    assert.equal(input.type, "text", `${name} was not inlined for Codex.`);
    const text = (input as { text: string }).text;
    assert.ok(text.startsWith(`Selected Drawsy skill "${name}":\n# `));
    assert.doesNotMatch(text, /^---/m, `${name} kept its frontmatter.`);
    const folder = text.match(/Relative paths in this skill resolve from (.+)\.$/);
    const links = [...text.matchAll(/\]\(([^)]+)\)/g)]
      .map((match) => match[1]!)
      .filter((target) => !/^https?:\/\//.test(target));
    if (links.length) {
      assert.ok(folder, `${name} has relative links but no folder note.`);
      for (const link of links) {
        await access(path.join(folder[1]!, link));
      }
    } else {
      assert.equal(folder, null);
    }
  }
});

test("Codex keeps native skill inputs for skills outside the bundled folder", async () => {
  const native = { name: "documents", path: "/plugins/documents/skills/documents/SKILL.md" };
  const lookalike = { name: "drawsy-beautify-diagrams", path: "/elsewhere/drawsy-beautify-diagrams/SKILL.md" };
  assert.deepEqual(await codexSkillInputs([native, lookalike]), [
    { type: "skill", ...native },
    { type: "skill", ...lookalike }
  ]);
});

test("every engine gets each bundled skill's text, with a folder for its relative links", async () => {
  const bundled = await loadBundledSkills();
  assert.ok(bundled.some((skill) => skill.name === "drawsy-browser-use"));
  for (const skill of bundled) {
    const text = await loadBundledSkillPrompt({ name: skill.name, path: skill.path });
    assert.ok(text, `${skill.name} does not reach non-Codex engines.`);
    assert.doesNotMatch(text, /^---/, `${skill.name} kept its frontmatter.`);
    assert.match(text, /^# /);
    const links = [...text.matchAll(/\]\(([^)]+)\)/g)]
      .map((match) => match[1]!)
      .filter((target) => !/^https?:\/\//.test(target));
    const folder = text.match(/Relative paths in this skill resolve from (.+)\.$/);
    if (links.length) {
      assert.ok(folder, `${skill.name} has relative links but no folder note.`);
      for (const link of links) await access(path.join(folder[1]!, link));
    }
  }
});

test("skills outside the bundled folder are not treated as bundled", async () => {
  assert.equal(
    await loadBundledSkillPrompt({ name: "documents", path: "/plugins/documents/skills/documents/SKILL.md" }),
    null
  );
  assert.equal(
    await loadBundledSkillPrompt({ name: "drawsy-browser-use", path: "/elsewhere/drawsy-browser-use/SKILL.md" }),
    null
  );
});

const CANVAS_ACTION_SKILLS = ["enhance", "explain", "initiate", "neatup"] as const;

test("canvas action skills are bundled with reachable supporting references", async () => {
  const skills = await loadBundledSkills();
  for (const name of CANVAS_ACTION_SKILLS) {
    const matches = skills.filter((skill) => skill.name === name);
    assert.equal(matches.length, 1, `${name} must appear exactly once in the catalog.`);
    const skill = matches[0]!;
    assert.ok(skill.description.trim());
    assert.equal(path.resolve(skill.path), path.join(repoRoot, "skills", name, "SKILL.md"));
    const prompt = await loadBundledSkillPrompt(skill);
    assert.ok(prompt, `${name} was not inlined.`);
    const folder = prompt.match(/Relative paths in this skill resolve from (.+)\.$/);
    assert.ok(folder, `${name} must provide a base folder for supporting references.`);
    const references = [...prompt.matchAll(/\]\((references\/[^)]+\.md)\)/g)]
      .map((match) => match[1]!);
    assert.ok(references.length > 0, `${name} must expose its supporting reference links.`);
    for (const reference of references) {
      const referencePath = path.resolve(folder[1]!, reference);
      assert.ok(referencePath.startsWith(`${path.resolve(folder[1]!)}${path.sep}`));
      assert.ok((await readFile(referencePath, "utf8")).trim());
    }
  }
});

test("canvas action skills can be invoked alone and reach Codex exactly once in either mode", async () => {
  const skills = await loadBundledSkills();
  for (const name of CANVAS_ACTION_SKILLS) {
    const skill = skills.find((item) => item.name === name)!;
    assert.ok(skill);
    const expected = await loadBundledSkillPrompt(skill);
    for (const generationMode of ["draw", "fast"] as const) {
      const calls: Array<{ method: string; params: Record<string, unknown> }> = [];
      const server = Object.assign(Object.create(CodexAppServer.prototype), {
        threadId: "canvas-skill-test", turnActive: false, folderPath: repoRoot,
        session: { surfaceKind: "canvas" },
        lastControls: { models: [], skills, plugins: [], mcpServers: [], apiKeyProviders: [] },
        request: async (method: string, params: Record<string, unknown>) => {
          calls.push({ method, params });
          return { turn: { id: "skill-turn" } };
        }
      }) as CodexAppServer;
      await server.startTurn(`$${name}`, { skills: [skill], plugins: [] }, [], [], [], true, null, null, generationMode);
      assert.equal(calls.length, 1);
      assert.equal(calls[0]!.method, "turn/start");
      const input = calls[0]!.params.input as Array<{ type: string; text?: string }>;
      assert.equal(input.filter((item) => item.text === `Selected Drawsy skill "${name}":\n${expected}`).length, 1);
      assert.equal(input.at(-1)?.text, `$${name}`);
      assert.ok(!input.some((item) => item.type === "skill"), "Bundled skills must reach Codex as text.");
    }
  }
});

test("native lookalikes of canvas action skills keep their native paths", async () => {
  const native = CANVAS_ACTION_SKILLS.map((name) => ({ name, path: path.join(repoRoot, "native-skills", name, "SKILL.md") }));
  assert.deepEqual(await codexSkillInputs(native), native.map((skill) => ({ type: "skill", ...skill })));
});
