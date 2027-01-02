import nodeFs from "node:fs";
import fs from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import http from "node:http";
import { expect, onTestFinished, test, vi } from "vitest";
import { MultiDownloader } from "@/backend/electron/multiDownloader";

// TODO: setTimeoutを使うとテストの実行時間が伸びたりテストが不安定になってしまうので、
// setTimeoutを使わないテストに変更する

vi.mock("electron", () => ({
  net: { fetch: fetch },
}));

function isClientDisconnectedError(err: unknown): boolean {
  return (
    typeof err === "object" &&
    err != null &&
    "code" in err &&
    err.code === "ECONNRESET"
  );
}

class TestServer {
  server: http.Server;

  constructor(
    private endpoints: Record<
      string,
      (req: http.IncomingMessage, res: http.ServerResponse) => Promise<void>
    >,
  ) {
    this.server = http.createServer(this.requestListener.bind(this));
    this.server.listen(0);
  }

  get url() {
    const address = this.server.address();
    if (address && typeof address === "object") {
      return `http://localhost:${address.port}`;
    } else {
      throw new Error("Server is not running");
    }
  }

  requestListener(req: http.IncomingMessage, res: http.ServerResponse) {
    const url = req.url ?? "";
    const parsedUrl = new URL(url, "http://localhost");
    const pathname = parsedUrl.pathname;
    const handler = this.endpoints[pathname];
    if (handler) {
      void handler(req, res).catch((err: unknown) => {
        if (isClientDisconnectedError(err)) {
          // クライアントが切断した場合は無視
          return;
        }
        throw err;
      });
    } else {
      res.statusCode = 404;
      res.end("Not Found");
    }
  }

  [Symbol.asyncDispose]() {
    return new Promise<void>((resolve) => {
      this.server.close(() => {
        resolve();
      });
    });
  }
}

/** CORSのプリフライトに応答した場合はtrueを返す */
function respondToPreflight(
  req: http.IncomingMessage,
  res: http.ServerResponse,
) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  if (req.method !== "OPTIONS") return false;
  res.end();
  return true;
}

/** ディスクの空きがないときのように、ファイルへの書き込みを失敗させる */
function mockWriteFailure() {
  const open = nodeFs.promises.open;
  const spy = vi
    .spyOn(nodeFs.promises, "open")
    .mockImplementation(async (...args) => {
      const file = await open(...args);
      vi.spyOn(file, "appendFile").mockRejectedValue(
        Object.assign(new Error("ENOSPC"), { code: "ENOSPC" }),
      );
      return file;
    });
  onTestFinished(() => spy.mockRestore());
}

async function temporaryDirectory() {
  const tempDir = await fs.mkdtemp(
    path.join(tmpdir(), "multi-downloader-test-"),
  );
  return {
    [Symbol.asyncDispose]: async () => {
      await fs.rm(tempDir, { recursive: true, force: true });
    },
    path: tempDir,
  };
}

test("テストサーバーが動いている", async () => {
  await using dummyServer = new TestServer({
    "/simple": async (_req, res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.statusCode = 200;
      res.end("Hello, World!");
    },
  });
  const response = await fetch(`${dummyServer.url}/simple`);
  const text = await response.text();
  expect(text).toBe("Hello, World!");
});

test("ダウンロードしたファイルはSymbol.asyncDisposeで自動削除される", async () => {
  await using tempDir = await temporaryDirectory();
  await using dummyServer = new TestServer({
    "/simple": async (_req, res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.statusCode = 200;
      res.end("Hello, World!");
    },
    "/simple2": async (_req, res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.statusCode = 200;
      res.end("Hello, World!!");
    },
  });
  {
    await using downloader = new MultiDownloader(tempDir.path, [
      {
        name: "simple.txt",
        size: 13,
        url: `${dummyServer.url}/simple`,
      },
      {
        name: "simple2.txt",
        size: 14,
        url: `${dummyServer.url}/simple2`,
      },
    ]);
    await downloader.download();
    expect(
      downloader.downloadedPaths.map((p) => path.basename(p)),
    ).toStrictEqual(["simple.txt", "simple2.txt"]);
    // 分割VVPPを結合できるように、全ファイルが同じフォルダに並ぶ
    expect(
      new Set(downloader.downloadedPaths.map((p) => path.dirname(p))).size,
    ).toBe(1);
    for (const filePath of downloader.downloadedPaths) {
      const stat = await fs.stat(filePath);
      expect(stat.isFile()).toBe(true);
    }
  }

  // スコープを抜けると削除される
  expect(await fs.readdir(tempDir.path)).toStrictEqual([]);
});

test("複数ファイルを同時にダウンロードできる", async () => {
  await using tempDir = await temporaryDirectory();
  let inFlight = 0;
  let maxConcurrent = 0;
  await using dummyServer = new TestServer({
    "/slow": async (_req, res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      inFlight += 1;
      maxConcurrent = Math.max(maxConcurrent, inFlight);
      await new Promise((r) => setTimeout(r, 200));
      inFlight -= 1;
      res.statusCode = 200;
      res.end("Hello, World!\n");
    },
  });
  {
    await using downloader = new MultiDownloader(tempDir.path, [
      {
        name: "slow1.txt",
        size: 14,
        url: `${dummyServer.url}/slow`,
      },
      {
        name: "slow2.txt",
        size: 14,
        url: `${dummyServer.url}/slow`,
      },
      {
        name: "slow3.txt",
        size: 14,
        url: `${dummyServer.url}/slow`,
      },
    ]);
    await downloader.download();

    expect(maxConcurrent).toBe(3);
  }
});

test("一つエラーが起きると全体が失敗し、かつそのときでもクリーンアップされる", async () => {
  await using tempDir = await temporaryDirectory();
  let slow1000State: "notStarted" | "pending" | "completed" = "notStarted";
  const { promise: slow1000Settled, resolve: slow1000SettledResolve } =
    Promise.withResolvers<void>();
  await using dummyServer = new TestServer({
    "/slow-100": async (_req, res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      await new Promise((r) => setTimeout(r, 100));
      res.statusCode = 200;
      res.end("Hello, World!\n");
    },
    "/slow-1000": async (req, res) => {
      // happy-domはプリフライト中のabortが効かないので、プリフライトは待たせない
      if (respondToPreflight(req, res)) return;
      slow1000State = "pending";
      await new Promise((r) => setTimeout(r, 1000));
      if (res.destroyed || res.writableEnded) {
        slow1000SettledResolve();
        return;
      }
      res.statusCode = 200;
      try {
        res.end("Hello, World!\n");
        slow1000SettledResolve();
      } catch (err: unknown) {
        if (isClientDisconnectedError(err)) {
          slow1000SettledResolve();
          return;
        }
        throw err;
      } finally {
        slow1000State = "completed";
      }
    },
    "/slow-fail": async (req, res) => {
      if (respondToPreflight(req, res)) return;
      await new Promise((r) => setTimeout(r, 500));
      res.statusCode = 500;
      res.end("Internal Server Error\n");
    },
  });
  {
    await using downloader = new MultiDownloader(tempDir.path, [
      {
        name: "slow1.txt",
        size: 14,
        url: `${dummyServer.url}/slow-100`,
      },
      {
        name: "fail.txt",
        size: 14,
        url: `${dummyServer.url}/slow-fail`,
      },
      {
        name: "slow3.txt",
        size: 14,
        url: `${dummyServer.url}/slow-1000`,
      },
    ]);

    const downloadResult = downloader.download();
    const winner = await Promise.race([
      downloadResult.then(
        () => "download-resolved" as const,
        () => "download-rejected" as const,
      ),
      slow1000Settled.then(() => "slow1000-settled" as const),
    ]);

    expect(winner).toBe("download-rejected");
    await expect(downloadResult).rejects.toThrow();
    // 他の長いリクエストを待たずにすぐに失敗しているはず
    expect(slow1000State).toBe("pending");
  }

  // スコープを抜けると削除される
  expect(await fs.readdir(tempDir.path)).toStrictEqual([]);
});

test("同名のファイルが先にある場合、ダウンロードに成功してもそのファイルは残される", async () => {
  await using tempDir = await temporaryDirectory();
  const existingPath = path.join(tempDir.path, "simple.txt");
  await fs.writeFile(existingPath, "existing");
  await using dummyServer = new TestServer({
    "/simple": async (_req, res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.statusCode = 200;
      res.end("Hello, World!");
    },
  });
  {
    await using downloader = new MultiDownloader(tempDir.path, [
      { name: "simple.txt", size: 13, url: `${dummyServer.url}/simple` },
    ]);
    await downloader.download();
  }

  expect(await fs.readdir(tempDir.path)).toStrictEqual(["simple.txt"]);
  expect(await fs.readFile(existingPath, "utf-8")).toBe("existing");
});

test("同名のファイルが先にある場合、ダウンロードに失敗してもそのファイルは残される", async () => {
  await using tempDir = await temporaryDirectory();
  const existingPath = path.join(tempDir.path, "simple.txt");
  await fs.writeFile(existingPath, "existing");
  const { promise: writingStarted, resolve: notifyWritingStarted } =
    Promise.withResolvers<void>();
  await using dummyServer = new TestServer({
    // 本文を途中まで送って止まる
    "/partial": async (req, res) => {
      if (respondToPreflight(req, res)) return;
      res.statusCode = 200;
      res.write("Hello");
    },
    "/fail": async (req, res) => {
      if (respondToPreflight(req, res)) return;
      await writingStarted;
      res.statusCode = 500;
      res.end("Internal Server Error");
    },
  });
  {
    await using downloader = new MultiDownloader(
      tempDir.path,
      [
        { name: "simple.txt", size: 13, url: `${dummyServer.url}/partial` },
        { name: "fail.txt", size: 13, url: `${dummyServer.url}/fail` },
      ],
      {
        onProgress: ({ progress }) => {
          if (progress > 0) notifyWritingStarted();
        },
      },
    );
    await expect(downloader.download()).rejects.toThrow();
  }

  expect(await fs.readdir(tempDir.path)).toStrictEqual(["simple.txt"]);
  expect(await fs.readFile(existingPath, "utf-8")).toBe("existing");
});

test("同じ名前のファイルを同時にダウンロードしても、互いに影響しない", async () => {
  await using tempDir = await temporaryDirectory();
  let arrivedCount = 0;
  const { promise: bothArrived, resolve: notifyBothArrived } =
    Promise.withResolvers<void>();
  const respondAfterBothArrived = async (
    req: http.IncomingMessage,
    res: http.ServerResponse,
    body: string,
  ) => {
    if (respondToPreflight(req, res)) return;
    arrivedCount += 1;
    if (arrivedCount === 2) notifyBothArrived();
    await bothArrived;
    res.statusCode = 200;
    res.end(body);
  };
  await using dummyServer = new TestServer({
    "/first": async (req, res) => respondAfterBothArrived(req, res, "first"),
    "/second": async (req, res) => respondAfterBothArrived(req, res, "second"),
  });
  await using secondDownloader = new MultiDownloader(tempDir.path, [
    { name: "same.txt", size: 6, url: `${dummyServer.url}/second` },
  ]);
  {
    await using firstDownloader = new MultiDownloader(tempDir.path, [
      { name: "same.txt", size: 5, url: `${dummyServer.url}/first` },
    ]);
    await Promise.all([
      firstDownloader.download(),
      secondDownloader.download(),
    ]);
    expect(await fs.readFile(firstDownloader.downloadedPaths[0], "utf-8")).toBe(
      "first",
    );
  }

  // 片方を削除しても、もう片方は残る
  expect(await fs.readFile(secondDownloader.downloadedPaths[0], "utf-8")).toBe(
    "second",
  );
});

test("失敗した場合、書き込み中のファイルが閉じられてから元のエラーが投げられる", async () => {
  await using tempDir = await temporaryDirectory();
  const { promise: writingStarted, resolve: notifyWritingStarted } =
    Promise.withResolvers<void>();
  await using dummyServer = new TestServer({
    // 本文を途中まで送って止まる
    "/partial": async (req, res) => {
      if (respondToPreflight(req, res)) return;
      res.statusCode = 200;
      res.write("Hello");
    },
    "/fail": async (req, res) => {
      if (respondToPreflight(req, res)) return;
      await writingStarted;
      res.statusCode = 500;
      res.end("Internal Server Error");
    },
  });
  const openSpy = vi.spyOn(nodeFs.promises, "open");
  try {
    await using downloader = new MultiDownloader(
      tempDir.path,
      [
        { name: "partial.txt", size: 13, url: `${dummyServer.url}/partial` },
        { name: "fail.txt", size: 13, url: `${dummyServer.url}/fail` },
      ],
      {
        onProgress: ({ progress }) => {
          if (progress > 0) notifyWritingStarted();
        },
      },
    );
    await expect(downloader.download()).rejects.toThrow(
      "Failed to download fail.txt",
    );

    // 閉じたFileHandleのfdは-1になる
    expect(
      openSpy.mock.settledResults.map(
        (result) => (result.value as fs.FileHandle).fd,
      ),
    ).toStrictEqual([-1]);
  } finally {
    openSpy.mockRestore();
  }
});

test("書き込みに失敗した場合、元のエラーが投げられる", async () => {
  await using tempDir = await temporaryDirectory();
  await using dummyServer = new TestServer({
    "/simple": async (_req, res) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.statusCode = 200;
      res.end("Hello, World!");
    },
  });
  mockWriteFailure();
  {
    await using downloader = new MultiDownloader(tempDir.path, [
      { name: "simple.txt", size: 13, url: `${dummyServer.url}/simple` },
    ]);
    await expect(downloader.download()).rejects.toMatchObject({
      code: "ENOSPC",
    });
  }

  expect(await fs.readdir(tempDir.path)).toStrictEqual([]);
});

test("受信中に書き込みに失敗した場合、本文や別の応答が止まっていても元のエラーが投げられる", async () => {
  await using tempDir = await temporaryDirectory();
  await using dummyServer = new TestServer({
    // 本文を途中まで送って止まる
    "/partial": async (req, res) => {
      if (respondToPreflight(req, res)) return;
      res.statusCode = 200;
      res.write("Hello");
    },
    "/never": async (req, res) => {
      respondToPreflight(req, res);
    },
  });
  mockWriteFailure();
  {
    await using downloader = new MultiDownloader(tempDir.path, [
      { name: "partial.txt", size: 13, url: `${dummyServer.url}/partial` },
      { name: "never.txt", size: 13, url: `${dummyServer.url}/never` },
    ]);
    await expect(downloader.download()).rejects.toMatchObject({
      code: "ENOSPC",
    });
  }

  expect(await fs.readdir(tempDir.path)).toStrictEqual([]);
});
