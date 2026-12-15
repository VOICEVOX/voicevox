/**
 * OSに合ったjactionlintのバイナリとライセンスをダウンロードするスクリプト。
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { retryFetch, verifySha256 } from "./helper.js";

const vendoredPath = path.join(import.meta.dirname, "..", "vendored");
const distPath = path.join(vendoredPath, "jactionlint");
const versionFilePath = path.join(distPath, "version.txt");
const jactionlintVersion = "2.7.1";
const jactionlintReleaseBaseUrl = `https://github.com/jdx/jactionlint/releases/download/v${jactionlintVersion}`;

const platformNames: Partial<Record<NodeJS.Platform, string>> = {
  win32: "windows",
  linux: "linux",
  darwin: "darwin",
};
const archNames: Partial<Record<string, string>> = {
  x64: "amd64",
  arm64: "arm64",
};
// jactionlint_{バージョン}_checksums.txt に記載されているSHA256
const sha256s: Partial<Record<string, string>> = {
  windows_amd64:
    "acf967bc9d07d2094ceb5b7a66f437cc5621dd9d58e3f3b63834e682ef72c21d",
  windows_arm64:
    "94b50464dcea1b498cad7b73de09cc50e40f1d4313c175a8038707a36a6122da",
  linux_amd64:
    "4aea8bb6a67b0a08820d6990a9abcede410ceff0b357d51ae6c854840a53fdbb",
  linux_arm64:
    "a299fff0ccb1aafe4b34ad28912ba0325a45f712ead9cff7ed1a833f3ba78f74",
  darwin_amd64:
    "4da430868f461f8bff338bf2abadbbae1b7efe2b69113df2cd8f2c01c3fbcdd8",
  darwin_arm64:
    "963e891df3b04f4144ce1add18fcb3e7d54d2b56c9d8f2f4546eaadd29960bd7",
};

function getPlatformDownloadInfo(): {
  url: string;
  sha256: string;
  filesToExtract: string[];
} {
  const target = `${platformNames[process.platform]}_${archNames[os.arch()]}`;
  const sha256 = sha256s[target];
  if (sha256 == undefined) {
    throw new Error(`Unsupported platform: ${process.platform} ${os.arch()}`);
  }
  const isWindows = process.platform === "win32";
  const extension = isWindows ? "zip" : "tar.gz";
  return {
    url: `${jactionlintReleaseBaseUrl}/jactionlint_${jactionlintVersion}_${target}.${extension}`,
    sha256,
    // jactionlintはactionlintのフォークなので、LICENSE.txtとNOTICE.mdに両方の著作権表示がある
    filesToExtract: [
      isWindows ? "jactionlint.exe" : "jactionlint",
      "LICENSE.txt",
      "NOTICE.md",
    ],
  };
}

async function shouldDownload(filesToExtract: string[]) {
  const versionMatches = await fs.promises
    .readFile(versionFilePath, "utf-8")
    .then((version) => version === jactionlintVersion)
    .catch(() => false);

  if (!versionMatches) {
    return true;
  }

  const existingFiles = await fs.promises.readdir(distPath);
  return filesToExtract.some((file) => !existingFiles.includes(file));
}

async function downloadBinary(
  url: string,
  outputPath: string,
  expectedSha256: string,
) {
  const res = await retryFetch(url);
  if (!res.ok) {
    throw new Error(`Failed to download binary: ${res.statusText}`);
  }
  const buffer = await res.arrayBuffer();
  verifySha256(buffer, expectedSha256);
  await fs.promises.writeFile(outputPath, Buffer.from(buffer));
}

const { url, sha256, filesToExtract } = getPlatformDownloadInfo();

if (await shouldDownload(filesToExtract)) {
  await fs.promises.rm(distPath, { force: true, recursive: true });
  await fs.promises.mkdir(distPath, { recursive: true });

  console.log("Downloading jactionlint from " + url);
  const archivePath = path.join(distPath, path.basename(url));
  await downloadBinary(url, archivePath, sha256);

  console.log("Extracting jactionlint");
  // Windows用はzipなので、tools/download7z.tsでダウンロードした7zで展開する
  const extractor = archivePath.endsWith(".zip")
    ? spawnSync(
        path.join(vendoredPath, "7z", "7za.exe"),
        ["x", "-y", "-o" + distPath, archivePath, ...filesToExtract],
        {
          stdio: ["ignore", "inherit", "inherit"],
        },
      )
    : spawnSync(
        "tar",
        ["xzf", archivePath, "-C", distPath, ...filesToExtract],
        {
          stdio: ["ignore", "inherit", "inherit"],
        },
      );

  if (extractor.status !== 0) {
    console.error("Failed to extract jactionlint");
    process.exit(1);
  }

  await fs.promises.rm(archivePath);
  await fs.promises.writeFile(versionFilePath, jactionlintVersion);
} else {
  console.log("jactionlint already downloaded");
}
