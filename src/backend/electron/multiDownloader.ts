import fs from "node:fs";
import path from "node:path";
import { net } from "electron";
import { createLogger } from "@/helpers/log";
import type { ProgressCallback } from "@/helpers/progressHelper";

const log = createLogger("multiDownloader");

export type RemoteFileInfo = {
  url: string;
  size: number;
  name: string;
};

/**
 * 複数のファイルを並列にダウンロードするクラス。
 * ファイルは、`downloadDir`の中に作る専用の一時フォルダに`name`の名前で保存される。
 * 一時フォルダは、[Symbol.asyncDispose]で中身ごと削除される。
 */
export class MultiDownloader {
  private internalDownloadedPaths: string[] = [];
  private temporaryDir: string | undefined = undefined;
  public readonly totalBytes: number;

  constructor(
    public downloadDir: string,
    public remoteFiles: RemoteFileInfo[],
    private callbacks?: { onProgress: ProgressCallback<"download"> },
  ) {
    // ダウンロード進捗の初期化
    callbacks?.onProgress?.({ type: "download", progress: 0 });

    let totalBytes = 0;
    for (const file of remoteFiles) {
      totalBytes += file.size;
    }

    this.totalBytes = totalBytes;
  }

  async download() {
    // 利用者の同名ファイルを上書き・削除しないように、専用のフォルダに保存する
    const temporaryDir = await fs.promises.mkdtemp(
      path.join(this.downloadDir, "voicevox-download-"),
    );
    this.temporaryDir = temporaryDir;

    let downloadedBytes = 0;
    const abort = new AbortController();
    // 書き込み中のファイルが残らないように、失敗しても全部止まるのを待つ
    await Promise.allSettled(
      this.remoteFiles.map(async (p, i) => {
        try {
          const { url, name } = p;
          log.info(`Download ${name} from ${url}`);

          const res = await net.fetch(url, { signal: abort.signal });
          if (!res.ok || res.body == null)
            throw new Error(`Failed to download ${name} from ${url}`);
          const downloadPath = path.join(temporaryDir, name);
          this.internalDownloadedPaths[i] = downloadPath;

          // ファイルに書き込む
          await using file = await fs.promises.open(downloadPath, "w");
          for await (const chunk of res.body) {
            await file.appendFile(chunk);
            downloadedBytes += chunk.length;
            this.callbacks?.onProgress?.({
              type: "download",
              progress: (downloadedBytes / this.totalBytes) * 100,
            });
          }

          log.info(`Downloaded ${name} to ${downloadPath}`);

          // TODO: ハッシュチェック
        } catch (error) {
          abort.abort(error);
          throw error;
        }
      }),
    );
    // 失敗していた場合は、最初のエラーを投げる
    abort.signal.throwIfAborted();
  }

  get downloadedPaths() {
    return this.internalDownloadedPaths.filter((p) => p != undefined);
  }

  async [Symbol.asyncDispose]() {
    if (this.temporaryDir == undefined) return;
    log.info(`Delete temporary download directory: ${this.temporaryDir}`);
    await fs.promises.rm(this.temporaryDir, { recursive: true, force: true });
  }
}
