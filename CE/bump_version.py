"""Bump VERSION in a data file when that version is already in git (Dec 4 2026).

build_all_CE.bat runs this before it copies the data file to renown_data.py:
    python bump_version.py renown_data_d10.py [git.exe]
"Already in git" = a tag v<VERSION>, or a commit whose subject starts "v<VERSION> " (the build's own
commit message, "v0.5.0.21 (d10): ..."). Then the last number goes up by one (0.5.0.21 -> 0.5.0.22),
repeated until the version is unused, and the VERSION line is rewritten in place (line endings kept).
An unused version is left alone, so building twice without a commit keeps one version.
"""
import re
import subprocess
import sys

VER_RE = re.compile(r'^(VERSION\s*=\s*f?")([0-9][0-9.]*)(")', re.M)


def git_lines(git, *args):
    try:
        out = subprocess.run([git, *args], capture_output=True, text=True, encoding="utf-8", errors="replace")
        return out.stdout.splitlines() if out.returncode == 0 else []
    except OSError:
        return []


def used_versions(git):
    tags = {t.strip()[1:] for t in git_lines(git, "tag", "--list", "v*")}
    subjects = set()
    for s in git_lines(git, "log", "--all", "--format=%s"):
        m = re.match(r"v([0-9][0-9.]*[0-9]) ", s)
        if m:
            subjects.add(m.group(1))
    return tags | subjects


def bump(v):
    parts = v.split(".")
    parts[-1] = str(int(parts[-1]) + 1)
    return ".".join(parts)


def main():
    path = sys.argv[1]
    git = sys.argv[2] if len(sys.argv) > 2 else "git"
    with open(path, encoding="utf-8", newline="") as f:
        text = f.read()
    m = VER_RE.search(text)
    if not m:
        print(f"    version: no VERSION line in {path}, left as is")
        return
    old = new = m.group(2)
    used = used_versions(git)
    while new in used:
        new = bump(new)
    if new == old:
        print(f"    version: {old} (unused)")
        return
    text = text[:m.start(2)] + new + text[m.end(2):]
    with open(path, "w", encoding="utf-8", newline="") as f:
        f.write(text)
    print(f"    version: {old} already in git -> {new} (written to {path})")


if __name__ == "__main__":
    main()
