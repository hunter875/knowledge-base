/**
 * Pure vault-relative path resolution (zero Node/Electron dependencies — 100% Android compatible).
 */

export function normalizePosixPath(p: string): string {
  const parts = p.replace(/\\/g, "/").split("/");
  const stack: string[] = [];
  for (const seg of parts) {
    if (!seg || seg === ".") continue;
    if (seg === "..") {
      if (stack.length > 0) stack.pop();
    } else {
      stack.push(seg);
    }
  }
  return stack.join("/");
}

/**
 * Resolve a Markdown relative link (including %5B, %5D, Unicode, spaces)
 * relative to the source Markdown file's vault path.
 * Returns { vaultPath, fragment } or null if external URL.
 */
export function resolveVaultRelativePath(
  sourceMarkdownPath: string,
  rawHref: string
): { vaultPath: string; fragment: string } | null {
  const trimmed = rawHref.trim();
  if (
    !trimmed ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("mailto:") ||
    trimmed.startsWith("#")
  ) {
    return null;
  }

  const hashIdx = trimmed.indexOf("#");
  const pathPart = hashIdx >= 0 ? trimmed.slice(0, hashIdx) : trimmed;
  const fragment = hashIdx >= 0 ? trimmed.slice(hashIdx + 1) : "";

  let decoded = pathPart;
  try {
    decoded = decodeURIComponent(pathPart);
  } catch {
    // Keep original if malformed percent-encoding
  }

  const sourceNorm = sourceMarkdownPath.replace(/\\/g, "/");
  const dir = sourceNorm.includes("/")
    ? sourceNorm.slice(0, sourceNorm.lastIndexOf("/"))
    : "";

  const combined = dir ? `${dir}/${decoded}` : decoded;
  return {
    vaultPath: normalizePosixPath(combined),
    fragment,
  };
}

export function extractPdfPage(fragment: string): number {
  const m = fragment.match(/^page=(\d+)$/i);
  return m ? Math.max(1, parseInt(m[1], 10)) : 1;
}
