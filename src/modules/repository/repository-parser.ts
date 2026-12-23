import { parseGitHubRepositoryInput } from "@/lib/validation";
import type { ParsedRepoInput } from "@/types/repository";

export function parseRepositoryInput(input: string): ParsedRepoInput {
  return parseGitHubRepositoryInput(input);
}
