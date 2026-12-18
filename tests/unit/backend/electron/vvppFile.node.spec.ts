import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { afterAll, beforeAll, expect, test } from "vitest";
import { createVvppFile } from "./helper";
import { VvppFileExtractor } from "@/backend/electron/vvppFile";
import { uuid4 } from "@/helpers/random";

let tmpDir: string;
beforeAll(() => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), uuid4()));
});
afterAll(() => {
  fs.rmdirSync(tmpDir, { recursive: true });
});

test("正しいVVPPファイルからエンジンを切り出せる", async () => {
  const targetName = "perfect.vvpp";
  const vvppFilePath = await createVvppFile(targetName, tmpDir);

  const outputDir = buildOutputDir();
  await new VvppFileExtractor({
    vvppLikeFilePath: vvppFilePath,
    outputDir,
    tmpDir,
  }).extract();
  expectIsEngineDir(outputDir);
});

test("分割されたVVPPファイルからエンジンを切り出せる", async () => {
  const targetName = "perfect.vvpp";
  const vvppFilePath = await createVvppFile(targetName, tmpDir);

  const vvpppFilePath1 = vvppFilePath + ".1.vvppp";
  const vvpppFilePath2 = vvppFilePath + ".2.vvppp";
  splitFile(vvppFilePath, vvpppFilePath1, vvpppFilePath2);

  const outputDir = buildOutputDir();
  await new VvppFileExtractor({
    vvppLikeFilePath: vvpppFilePath1,
    outputDir,
    tmpDir,
  }).extract();
  expectIsEngineDir(outputDir);
});

test("VVPPファイルを展開せずにmanifestを読み取れる", async () => {
  const targetName = "perfect.vvpp";
  const vvppFilePath = await createVvppFile(targetName, tmpDir);

  const manifest = await new VvppFileExtractor({
    vvppLikeFilePath: vvppFilePath,
    outputDir: buildOutputDir(),
    tmpDir,
  }).readManifestWithoutExtracting();
  expect(manifest.uuid).toBe("00000000-0000-0000-0000-000000000001");
});

test("分割されたVVPPファイルを展開せずにmanifestを読み取れる", async () => {
  const targetName = "perfect.vvpp";
  const vvppFilePath = await createVvppFile(targetName, tmpDir);

  const vvpppFilePath1 = vvppFilePath + ".1.vvppp";
  const vvpppFilePath2 = vvppFilePath + ".2.vvppp";
  splitFile(vvppFilePath, vvpppFilePath1, vvpppFilePath2);

  const manifest = await new VvppFileExtractor({
    vvppLikeFilePath: vvpppFilePath1,
    outputDir: buildOutputDir(),
    tmpDir,
  }).readManifestWithoutExtracting();
  expect(manifest.uuid).toBe("00000000-0000-0000-0000-000000000001");
});

test("manifestが無いVVPPファイルは展開せずに読み取れない", async () => {
  const vvppFilePath = await createVvppFile("no_manifest.vvpp", tmpDir);

  await expect(
    new VvppFileExtractor({
      vvppLikeFilePath: vvppFilePath,
      outputDir: buildOutputDir(),
      tmpDir,
    }).readManifestWithoutExtracting(),
  ).rejects.toThrow();
});

test.each([
  ["invalid_manifest.vvpp", /SyntaxError|is not valid JSON/],
  ["no_engine_id.vvpp", undefined], // TODO: エンジンIDが見つからない専用のエラーを用意する
  ["no_manifest.vvpp", /ENOENT|engine_manifest.json/],
])(
  "不正なVVPPファイルからエンジンを切り出せない: %s",
  async (targetName, expectedError) => {
    const outputFilePath = await createVvppFile(targetName, tmpDir);
    await expect(
      new VvppFileExtractor({
        vvppLikeFilePath: outputFilePath,
        outputDir: buildOutputDir(),
        tmpDir,
      }).extract(),
    ).rejects.toThrow(expectedError);
  },
);

function buildOutputDir() {
  const dir = path.join(tmpDir, uuid4());
  fs.mkdirSync(dir);
  return dir;
}

/**
 * エンジンディレクトリであることを確認する。
 */
function expectIsEngineDir(vvppEngineDir: string) {
  const files = fs.readdirSync(vvppEngineDir, { recursive: true });
  const manifestExists = files.some(
    (file) =>
      typeof file === "string" &&
      path.basename(file) === "engine_manifest.json",
  );
  expect(manifestExists).toBe(true);
}

/** ファイルを2つに分割する */
function splitFile(
  inputFilePath: string,
  outputFilePath1: string,
  outputFilePath2: string,
) {
  const data = fs.readFileSync(inputFilePath);
  const midPoint = Math.floor(data.length / 2);
  fs.writeFileSync(outputFilePath1, data.subarray(0, midPoint));
  fs.writeFileSync(outputFilePath2, data.subarray(midPoint));
}
