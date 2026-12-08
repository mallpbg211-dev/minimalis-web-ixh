import { execFile } from "child_process";
import { promisify } from "util";
import { config } from "./config.js";

const execFileAsync = promisify(execFile);

export async function commitContentChange(message: string, paths: string[]) {
  if (!config.gitCommitEnabled || paths.length === 0) {
    return { committed: false, reason: "Git commit dinonaktifkan" };
  }

  try {
    await execFileAsync("git", ["add", "--", ...paths], {
      cwd: config.repoRoot,
    });
    const { stdout: statusOut } = await execFileAsync(
      "git",
      ["status", "--porcelain", "--", ...paths],
      { cwd: config.repoRoot }
    );
    if (!statusOut.trim()) {
      return { committed: false, reason: "Tidak ada perubahan konten" };
    }

    await execFileAsync(
      "git",
      [
        "-c",
        `user.name=${config.gitAuthorName}`,
        "-c",
        `user.email=${config.gitAuthorEmail}`,
        "commit",
        "-m",
        message,
      ],
      { cwd: config.repoRoot }
    );
    return { committed: true };
  } catch (err) {
    return {
      committed: false,
      reason: err instanceof Error ? err.message : "Gagal mencatat commit Git",
    };
  }
}

export async function getGitHistory(limit = 10) {
  try {
    const { stdout } = await execFileAsync(
      "git",
      [
        "log",
        `-${limit}`,
        "--pretty=format:%h|%an|%aI|%s",
        "--",
        "web/content",
      ],
      { cwd: config.repoRoot }
    );
    if (!stdout.trim()) return [];
    return stdout
      .trim()
      .split("\n")
      .map((line) => {
        const [hash, author, date, ...msgParts] = line.split("|");
        return {
          hash,
          author,
          date,
          message: msgParts.join("|"),
        };
      });
  } catch {
    return [];
  }
}
