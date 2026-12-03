#!/usr/bin/env node
import { readFile, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";

const root = process.argv[2] ?? "..";
let failed = 0;

/** exec JAR 版本随 dsh-java pom 演进，从 target 目录解析，避免脚本硬编码版本号。 */
async function resolve_exec_jar() {
  const target = join(root, "dsh-java/dsh-java-app/target");
  const jars = (await readdir(target)).filter((name) =>
    /^dsh-java-app-\d+\.\d+\.\d+-exec\.jar$/.test(name),
  );
  if (jars.length !== 1) {
    throw new Error(`target 下 exec JAR 缺失或不唯一：${jars.join(", ") || "(无)"}`);
  }
  return join(target, jars[0]);
}

const sha256 = async (path) => {
  const buf = await readFile(path);
  return createHash("sha256").update(buf).digest("hex");
};

const metaHash = async (path) => {
  const meta = JSON.parse(await readFile(path, "utf8"));
  return meta.content_hash;
};

async function compare(label, leftPath, rightPath, readHash) {
  try {
    const [left, right] = await Promise.all([readHash(leftPath), readHash(rightPath)]);
    if (left === right) {
      console.log(`PASS  ${label}: ${left.slice(0, 12)}…`);
    } else {
      failed += 1;
      console.error(`FAIL  ${label}: ${left.slice(0, 12)}… != ${right.slice(0, 12)}…`);
    }
  } catch (error) {
    failed += 1;
    console.error(`FAIL  ${label}: ${error instanceof Error ? error.message : error}`);
  }
}

console.log(`一致性校验根目录：${root}\n`);

let exec_jar;
try {
  exec_jar = await resolve_exec_jar();
} catch (error) {
  failed += 1;
  console.error(`FAIL  主工程 exec JAR 定位: ${error instanceof Error ? error.message : error}`);
}

if (exec_jar) {
  await compare(
    "主工程 exec JAR vs desktop 内嵌",
    exec_jar,
    join(root, "dsh-desktop/resources/agent/dsh-java-app.jar"),
    sha256,
  );

  await compare(
    "主工程 exec JAR vs release dist",
    exec_jar,
    join(root, "dsh-java-release/dist/dsh-java-app.jar"),
    sha256,
  );
}

await compare(
  "release 根 JAR vs release dist",
  join(root, "dsh-java-release/dsh-java-app.jar"),
  join(root, "dsh-java-release/dist/dsh-java-app.jar"),
  sha256,
);

if (failed > 0) {
  console.error(`\n一致性校验失败：${failed} 项`);
  process.exit(1);
}

console.log("\n一致性校验通过");