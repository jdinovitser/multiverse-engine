#!/usr/bin/env python3
"""Read-only, redacted credential-pattern review; not a safety certificate."""
import json
import re
import subprocess
from pathlib import Path

PATTERNS = {
    "private-key": rb"-----BEGIN (?:RSA |EC |OPENSSH |DSA |ENCRYPTED )?PRIVATE KEY-----",
    "aws-access-key": rb"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b",
    "github-token": rb"\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{50,})\b",
    "openai-style-key": rb"\bsk-(?:proj-|svcacct-)?[A-Za-z0-9_-]{32,}\b",
    "google-api-key": rb"\bAIza[A-Za-z0-9_-]{35}\b",
    "slack-token": rb"\bxox[baprs]-[A-Za-z0-9-]{20,}\b",
    "stripe-key": rb"\b(?:sk|rk)_live_[A-Za-z0-9]{20,}\b",
    "credential-url": rb"[a-z][a-z0-9+.-]*://[^\s/:\"']+:[^\s/@\"']+@[^\s/\"']+",
    "jwt": rb"\beyJ[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\.[A-Za-z0-9_-]{12,}\b",
    "literal-credential": rb"""(?i)\b(?:api[_-]?key|client[_-]?secret|session[_-]?secret|password|access[_-]?token)\s*[:=]\s*["'][^"'\r\n]{20,}["']""",
}
COMPILED = {name: re.compile(pattern) for name, pattern in PATTERNS.items()}
SENSITIVE = re.compile(r"(^|/)(\.env(?:\..*)?|id_rsa(?:\..*)?|id_ed25519(?:\..*)?|credentials(?:\..*)?\.json|secrets\.(?:json|ya?ml|toml))$|\.(?:pem|key|p12|pfx|keystore)$", re.I)


def git(*args, input_data=None):
    return subprocess.check_output(["git", *args], input=input_data)


def review(data, scope, locator):
    if b"\0" in data[:8192]:
        return []
    # Only rule/line/locator reach output. Never emit matches or surrounding text.
    return [
        {"scope": scope, "locator": locator, "rule": name,
         "line": data.count(b"\n", 0, match.start()) + 1}
        for name, pattern in COMPILED.items() for match in pattern.finditer(data)
    ]


def main():
    objects = git("rev-list", "--objects", "--all").decode().splitlines()
    ids = [row.split(" ", 1)[0] for row in objects]
    paths = {row.split(" ", 1)[0]: row.split(" ", 1)[1]
             for row in objects if " " in row}
    raw = git("cat-file", "--batch", input_data=("\n".join(ids) + "\n").encode())
    cursor = 0
    findings = []
    blobs = commits = 0
    for expected in ids:
        end = raw.index(b"\n", cursor)
        oid, kind, length = raw[cursor:end].decode().split()
        assert oid == expected
        cursor = end + 1
        size = int(length)
        data = raw[cursor:cursor + size]
        cursor += size + 1
        if kind == "blob":
            blobs += 1
        elif kind == "commit":
            commits += 1
        else:
            continue
        findings.extend(review(data, "reachable-history", f"{oid[:12]}:{paths.get(oid, kind)}"))
    tracked = [p for p in git("ls-files", "-z").decode().split("\0") if p]
    candidates = [p for p in git("ls-files", "--cached", "--others", "--exclude-standard", "-z").decode().split("\0") if p]
    historical_paths = [p.strip("\n") for p in git("log", "--all", "--format=", "--name-only", "-z").decode().split("\0") if p.strip("\n")]
    for path in candidates:
        file = Path(path)
        if file.is_file() and not file.is_symlink():
            findings.extend(review(file.read_bytes(), "working-tree", path))
    sensitive = sorted({p for p in [*candidates, *historical_paths] if SENSITIVE.search(p)})
    print(json.dumps({
        "head": git("rev-parse", "HEAD").decode().strip(),
        "reachableCommits": commits, "uniqueHistoricalBlobs": blobs,
        "trackedFiles": len(tracked), "workingCandidateFiles": len(candidates),
        "sensitiveFilenameCandidates": sensitive,
        "findings": findings,
        "limitation": "Pattern review only; binary content, unreachable objects, remote-only refs, unknown formats and external storage are not certified.",
    }, indent=2))
    return 2 if findings or sensitive else 0


if __name__ == "__main__":
    raise SystemExit(main())
