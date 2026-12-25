import { describe, expect, it, vi } from "vitest";
import { parseArgv } from "@/backend/electron/cliArgs";

vi.mock("electron", () => ({ app: { getName: () => "VOICEVOX" } }));

describe("parseArgv", () => {
  it("元ブランチのインストール引数を扱う", () => {
    expect(
      parseArgv(["--install-engine", "--target", "windows-x64-cpu"], false),
    ).toEqual({
      type: "install-engine",
      target: "windows-x64-cpu",
    });
  });

  it("NSIS向けの情報取得とインストールを扱う", () => {
    expect(
      parseArgv(
        [
          "nsis-fetch-engine-infos",
          "--if-missing",
          "--nsis-list-path",
          "list.ini",
        ],
        false,
      ),
    ).toEqual({
      type: "nsis-fetch-engine-infos",
      ifMissing: true,
      nsisListPath: "list.ini",
    });
    expect(
      parseArgv(
        [
          "nsis-install-engine",
          "--target",
          "windows-x64-cpu",
          "--nsis-status-path",
          "status",
        ],
        false,
      ),
    ).toEqual({
      type: "nsis-install-engine",
      target: "windows-x64-cpu",
      ifMissing: false,
      nsisStatusPath: "status",
    });
    expect(() => parseArgv(["nsis-fetch-engine-infos"], false)).toThrow();
    expect(() =>
      parseArgv(["nsis-install-engine", "--target", "default"], false),
    ).toThrow();
  });
});
