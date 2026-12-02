"""Run every fetch_*.py script in this directory in parallel.

Usage (from anywhere):
    python3 icon-generation/run_all_fetchers.py [fetcher ...]

Without arguments all fetchers run. Pass names (e.g. `fetch_icons`) to run a subset.
Scripts run as subprocesses with the repo root as cwd, since they write to
paths relative to it. Output lines are prefixed with the fetcher name.
"""

import subprocess
import sys
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
REPO_ROOT = SCRIPT_DIR.parent

# fetcher -> fetchers that must finish successfully before it starts
DEPENDENCIES: dict[str, list[str]] = {
    # reads public/assets/poe1/items/uniques.json written by fetch_wiki_data
    "fetch_foulborn_data": ["fetch_wiki_data"],
}

print_lock = threading.Lock()


def log(name: str, line: str) -> None:
    with print_lock:
        print(f"[{name}] {line}", flush=True)


def discover_fetchers() -> list[str]:
    return sorted(p.stem for p in SCRIPT_DIR.glob("fetch_*.py"))


def run_fetcher(name: str) -> tuple[int, float]:
    start = time.monotonic()
    proc = subprocess.Popen(
        [sys.executable, "-u", str(SCRIPT_DIR / f"{name}.py")],
        cwd=REPO_ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.STDOUT,
        text=True,
        bufsize=1,
    )
    assert proc.stdout is not None
    for line in proc.stdout:
        log(name, line.rstrip())
    code = proc.wait()
    return code, time.monotonic() - start


def main() -> int:
    available = discover_fetchers()
    selected = sys.argv[1:] or available
    unknown = [n for n in selected if n not in available]
    if unknown:
        print(f"Unknown fetchers: {', '.join(unknown)}. Available: {', '.join(available)}")
        return 2

    results: dict[str, tuple[int, float]] = {}
    done: dict[str, threading.Event] = {n: threading.Event() for n in selected}

    def task(name: str) -> None:
        try:
            for dep in DEPENDENCIES.get(name, []):
                if dep not in done:
                    continue  # dependency not selected; assume its output already exists
                done[dep].wait()
                if results[dep][0] != 0:
                    log(name, f"skipped: dependency {dep} failed")
                    results[name] = (-1, 0.0)
                    return
            log(name, "started")
            results[name] = run_fetcher(name)
        except Exception as e:  # noqa: BLE001
            log(name, f"crashed: {e}")
            results[name] = (-1, 0.0)
        finally:
            done[name].set()

    with ThreadPoolExecutor(max_workers=len(selected)) as pool:
        for name in selected:
            pool.submit(task, name)

    print("\nSummary:")
    failed = False
    for name in selected:
        code, elapsed = results[name]
        status = "ok" if code == 0 else f"FAILED ({code})"
        failed |= code != 0
        print(f"  {name:<28} {status:<12} {elapsed:6.1f}s")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
