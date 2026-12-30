const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const findings = [];

function walk(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if ([".git", ".github", "node_modules"].includes(entry.name)) return [];
      return walk(fullPath);
    }
    return [fullPath];
  });
}

for (const file of walk(root)) {
  const relative = path.relative(root, file).replace(/\\/g, "/");
  if (relative === "scripts/check-security.js") continue;
  if (!/\.(html|js|css|json)$/.test(relative)) continue;
  const content = fs.readFileSync(file, "utf8");

  if (/\.innerHTML\s*=/.test(content)) {
    findings.push(`${relative}: innerHTML assignment detected`);
  }
  if (/\beval\s*\(/.test(content)) {
    findings.push(`${relative}: eval() detected`);
  }
  if (/(api[_-]?key|password|secret|token)\s*[:=]/i.test(content)) {
    findings.push(`${relative}: possible embedded secret`);
  }
  if (/http:\/\/(?!localhost|127\.0\.0\.1)/i.test(content)) {
    findings.push(`${relative}: insecure http:// URL detected`);
  }
}

if (findings.length) {
  console.error("Security check findings:");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}

console.log("Security check passed.");

