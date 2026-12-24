import fs from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const srcDir = path.join(root, "src");
const distDir = path.join(root, "dist");

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

async function removeDir(targetPath) {
  if (await exists(targetPath)) {
    await fs.rm(targetPath, { recursive: true, force: true });
  }
}

async function copyDir(source, destination) {
  await fs.mkdir(destination, { recursive: true });
  const entries = await fs.readdir(source, { withFileTypes: true });

  for (const entry of entries) {
    const sourcePath = path.join(source, entry.name);
    const destinationPath = path.join(destination, entry.name);

    if (entry.isDirectory()) {
      await copyDir(sourcePath, destinationPath);
      continue;
    }

    await fs.copyFile(sourcePath, destinationPath);
  }
}

async function build(target) {
  const outDir = path.join(distDir, target);
  await removeDir(outDir);
  await fs.mkdir(outDir, { recursive: true });
  await copyDir(srcDir, path.join(outDir, "src"));

  const manifestName = target === "firefox" ? "manifest.firefox.json" : "manifest.chrome.json";
  await fs.copyFile(path.join(root, manifestName), path.join(outDir, "manifest.json"));

  console.log(`Built ${target} extension into ${path.relative(root, outDir)}`);
}

async function main() {
  const mode = process.argv[2] || "all";

  if (mode === "clean") {
    await removeDir(distDir);
    console.log("Cleaned dist directory");
    return;
  }

  if (mode === "chrome") {
    await build("chrome");
    return;
  }

  if (mode === "firefox") {
    await build("firefox");
    return;
  }

  await build("chrome");
  await build("firefox");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
