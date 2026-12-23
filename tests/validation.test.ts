import { describe, expect, it } from "vitest";
import { parseGitHubRepositoryInput } from "@/lib/validation";
import { AppError } from "@/lib/errors";

describe("parseGitHubRepositoryInput", () => {
  it("parses valid full github.com URLs", () => {
    const res = parseGitHubRepositoryInput("https://github.com/vercel/next.js");
    expect(res).toEqual({
      owner: "vercel",
      repo: "next.js",
      fullName: "vercel/next.js",
      normalizedUrl: "https://github.com/vercel/next.js",
    });
  });

  it("parses valid shorthand owner/repo and strips .git suffix", () => {
    const res = parseGitHubRepositoryInput("facebook/react.git");
    expect(res.fullName).toBe("facebook/react");
  });

  it("accepts github.com URLs with /tree/branch suffix", () => {
    const res = parseGitHubRepositoryInput("https://github.com/vercel/next.js/tree/canary");
    expect(res.fullName).toBe("vercel/next.js");
  });

  it("rejects non-github.com hosts to prevent SSRF", () => {
    expect(() =>
      parseGitHubRepositoryInput("https://gitlab.com/user/repo")
    ).toThrow(AppError);
    expect(() =>
      parseGitHubRepositoryInput("http://127.0.0.1:8080/user/repo")
    ).toThrow(AppError);
    expect(() =>
      parseGitHubRepositoryInput("http://169.254.169.254/latest/meta-data")
    ).toThrow(AppError);
  });

  it("rejects profile-only URLs, embedded credentials, and empty inputs", () => {
    expect(() => parseGitHubRepositoryInput("")).toThrow(AppError);
    expect(() =>
      parseGitHubRepositoryInput("https://github.com/vercel")
    ).toThrow(AppError);
    expect(() =>
      parseGitHubRepositoryInput("https://user:pass@github.com/vercel/next.js")
    ).toThrow(AppError);
    expect(() =>
      parseGitHubRepositoryInput("git@github.com:vercel/next.js.git")
    ).toThrow(AppError);
  });
});
