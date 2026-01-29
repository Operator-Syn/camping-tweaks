const fs = require("fs");

const manifests = [
  "CampingTweaksBP/manifest.json",
  "CampingTweaksRP/manifest.json",
];

const args = process.argv.slice(2);

// Default is patch
let mode = "patch";
if (args.includes("--major")) mode = "major";
else if (args.includes("--minor")) mode = "minor";
else if (args.includes("--patch")) mode = "patch";

function bumpSemver([maj, min, pat]) {
  if (mode === "major") return [maj + 1, 0, 0];
  if (mode === "minor") return [maj, min + 1, 0];
  return [maj, min, pat + 1]; // patch
}

for (const path of manifests) {
  const m = JSON.parse(fs.readFileSync(path, "utf8"));

  const oldV = m.header?.version;
  if (!Array.isArray(oldV) || oldV.length < 3) {
    throw new Error(`${path}: header.version must be an array like [1,0,0]`);
  }

  const newV = bumpSemver(oldV);

  // bump header version
  m.header.version = newV;

  // keep module versions in sync (important for Bedrock)
  for (const mod of m.modules ?? []) {
    if (Array.isArray(mod.version)) mod.version = [...newV];
  }

  // keep dependency versions aligned too (only those that use array versions)
  for (const dep of m.dependencies ?? []) {
    if (Array.isArray(dep.version)) dep.version = [...newV];
  }

  fs.writeFileSync(path, JSON.stringify(m, null, 2));
  console.log(`Bumped ${path} → ${newV.join(".")} (${mode})`);
}
