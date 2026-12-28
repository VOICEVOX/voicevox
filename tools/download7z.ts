/**
 * OSに合った7-Zipのバイナリとライセンスをダウンロードするスクリプト。
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { retryFetch, verifySha256 } from "./helper.js";

const distPath = path.join(import.meta.dirname, "..", "vendored", "7z");
const versionFilePath = path.join(distPath, "version.txt");
const sevenZipVersion = "26.06";
const sevenZipAssetVersion = sevenZipVersion.replace(".", "");
const sevenZipReleaseBaseUrl =
  "https://github.com/ip7z/7zip/releases/download/" + sevenZipVersion;

function getPlatformDownloadInfo(): {
  url: string;
  sha256: string;
  filesToExtract: string[];
  bootstrap?: { url: string; sha256: string };
} {
  switch (process.platform) {
    case "win32": {
      let sevenZAPath: string;
      switch (os.arch()) {
        case "x64":
          sevenZAPath = "x64/7za.exe";
          break;
        case "arm64":
          sevenZAPath = "arm64/7za.exe";
          break;
        default:
          throw new Error("Unsupported architecture for Windows");
      }
      return {
        // 7za.exeは7z形式で圧縮されているので、展開用に7zr.exeも取得する。
        bootstrap: {
          url: `${sevenZipReleaseBaseUrl}/7zr.exe`,
          sha256:
            "e80db2dad715a6c5adabe292d31ed54e11f4e9b99ca349827b50573b175891bc",
        },
        url: `${sevenZipReleaseBaseUrl}/7z${sevenZipAssetVersion}-extra.7z`,
        // 7za.dll、7zxa.dllはなくても動くので、除外する
        sha256:
          "396c180f12d2247c24b0b1fcd482c6fc2a2700f61211ffede1061dd971f5e104",
        filesToExtract: [sevenZAPath, "License.txt"],
      };
    }
    case "linux": {
      switch (os.arch()) {
        case "arm64": {
          return {
            url: `${sevenZipReleaseBaseUrl}/7z${sevenZipAssetVersion}-linux-arm64.tar.xz`,
            sha256:
              "edcc408aacce77da5223728f2eceb5e9f6dc713b8a9df934ad21e2a7f7560627",
            filesToExtract: ["7zzs", "License.txt"],
          };
        }
        case "x64": {
          return {
            url: `${sevenZipReleaseBaseUrl}/7z${sevenZipAssetVersion}-linux-x64.tar.xz`,
            sha256:
              "2b539cf067b2ad48e1baa5093dbaa8818b73542d1222a0ffde9dc5f2922ea62e",
            filesToExtract: ["7zzs", "License.txt"],
          };
        }
        default: {
          throw new Error("Unsupported architecture for Linux");
        }
      }
    }
    case "darwin": {
      switch (os.arch()) {
        case "arm64": {
          return {
            url: `${sevenZipReleaseBaseUrl}/7z${sevenZipAssetVersion}-mac.tar.xz`,
            sha256:
              "b6f17920b4240940461dac8ef4009891881ac44d2a5ead625ede2ec8472185dd",
            filesToExtract: ["7zz", "License.txt"],
          };
        }
        case "x64": {
          return {
            url: `${sevenZipReleaseBaseUrl}/7z${sevenZipAssetVersion}-mac-x64.tar.xz`,
            sha256:
              "3af68b124052da7fc2a246c96b0bea6a68bfee389baa788f4cead1a133445586",
            filesToExtract: ["7zz", "License.txt"],
          };
        }
        default: {
          throw new Error("Unsupported architecture for macOS");
        }
      }
    }
    default: {
      throw new Error("Unsupported platform");
    }
  }
}

async function shouldDownload(filesToExtract: string[]) {
  const versionMatches = await fs.promises
    .readFile(versionFilePath, "utf-8")
    .then((version) => version === sevenZipVersion)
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

const { url, sha256, filesToExtract, bootstrap } = getPlatformDownloadInfo();

if (await shouldDownload(filesToExtract)) {
  await fs.promises.rm(distPath, { force: true, recursive: true });
  await fs.promises.mkdir(distPath, { recursive: true });

  if (bootstrap) {
    const sevenzrPath = path.join(distPath, "7zr.exe");
    console.log("Downloading 7zr from " + bootstrap.url);
    await downloadBinary(bootstrap.url, sevenzrPath, bootstrap.sha256);
  }

  console.log("Downloading 7z from " + url);
  const sevenZipPath = path.join(distPath, path.basename(url));
  await downloadBinary(url, sevenZipPath, sha256);

  console.log("Extracting 7z");
  const extractor = url.endsWith(".7z")
    ? spawnSync(
        path.join(distPath, "7zr.exe"),
        ["e", "-y", "-o" + distPath, sevenZipPath, ...filesToExtract],
        {
          stdio: ["ignore", "inherit", "inherit"],
        },
      )
    : spawnSync(
        "tar",
        ["xvf", sevenZipPath, "-v", "-C", distPath, ...filesToExtract],
        {
          stdio: ["ignore", "inherit", "inherit"],
        },
      );

  if (extractor.status !== 0) {
    console.error("Failed to extract 7z");
    process.exit(1);
  }

  await fs.promises.writeFile(versionFilePath, sevenZipVersion);
} else {
  console.log("7z already downloaded");
}
