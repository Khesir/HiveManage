#!/usr/bin/env python3
"""
Run every service defined in dev.config.json concurrently, streaming their
output interleaved with a colored, docker-compose-style prefix per line.

Usage:
    python dev.py                  # run every service in dev.config.json
    python dev.py --only backend   # run just one (or a few, comma-separated)
    python dev.py --config other.json
"""

import argparse
import json
import os
import subprocess
import sys
import threading
from pathlib import Path

COLORS = {
    "black": "30",
    "red": "31",
    "green": "32",
    "yellow": "33",
    "blue": "34",
    "magenta": "35",
    "cyan": "36",
    "white": "37",
}
RESET = "\033[0m"
BOLD = "\033[1m"

_print_lock = threading.Lock()


def enable_windows_ansi() -> None:
    if os.name != "nt":
        return
    # Turn on ENABLE_VIRTUAL_TERMINAL_PROCESSING so the console host
    # interprets our ANSI/VT100 color escape sequences instead of printing
    # them literally.
    import ctypes

    ENABLE_VIRTUAL_TERMINAL_PROCESSING = 0x0004
    STD_OUTPUT_HANDLE = -11
    kernel32 = ctypes.windll.kernel32  # type: ignore[attr-defined]
    handle = kernel32.GetStdHandle(STD_OUTPUT_HANDLE)
    mode = ctypes.c_uint32()
    if kernel32.GetConsoleMode(handle, ctypes.byref(mode)):
        kernel32.SetConsoleMode(handle, mode.value | ENABLE_VIRTUAL_TERMINAL_PROCESSING)


def load_config(path: Path) -> list[dict]:
    with path.open("r", encoding="utf-8") as f:
        data = json.load(f)
    services = data.get("services", [])
    if not services:
        raise ValueError(f"No services defined in {path}")
    return services


def color_code(name: str) -> str:
    return COLORS.get(name, COLORS["white"])


def stream_output(proc: subprocess.Popen, label: str, code: str, width: int) -> None:
    prefix = f"{BOLD}\033[{code}m{label.ljust(width)}{RESET} \033[{code}m|{RESET} "
    assert proc.stdout is not None
    for line in proc.stdout:
        with _print_lock:
            sys.stdout.write(prefix + line.rstrip("\n") + "\n")
            sys.stdout.flush()


def kill_process_tree(proc: subprocess.Popen) -> None:
    if proc.poll() is not None:
        return
    if os.name == "nt":
        subprocess.run(
            ["taskkill", "/PID", str(proc.pid), "/T", "/F"],
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
    else:
        import signal

        try:
            os.killpg(os.getpgid(proc.pid), signal.SIGTERM)
        except ProcessLookupError:
            pass


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "--config",
        default="dev.config.json",
        help="Path to the dev config file (default: dev.config.json)",
    )
    parser.add_argument(
        "--only",
        default=None,
        help="Comma-separated subset of service names to run (default: all)",
    )
    args = parser.parse_args()

    enable_windows_ansi()
    # Child tools (npm/vite/etc.) print UTF-8 (checkmarks, arrows, ...)
    # regardless of the OS's default codepage. Force both our own stdout and
    # every child's decoded stream to UTF-8 so those bytes render correctly
    # instead of being mis-decoded into mojibake.
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

    root = Path(__file__).resolve().parent
    config_path = Path(args.config)
    if not config_path.is_absolute():
        config_path = root / config_path

    services = load_config(config_path)

    if args.only:
        wanted = {n.strip() for n in args.only.split(",")}
        services = [s for s in services if s["name"] in wanted]
        missing = wanted - {s["name"] for s in services}
        if missing:
            print(f"Unknown service(s): {', '.join(sorted(missing))}", file=sys.stderr)
            return 1

    if not services:
        print("Nothing to run.", file=sys.stderr)
        return 1

    width = max(len(s["name"]) for s in services)

    print(f"{BOLD}Starting {len(services)} service(s):{RESET}")
    for s in services:
        code = color_code(s.get("color", "white"))
        print(f"  \033[{code}m{s['name']}{RESET}  ({s['command']}  in ./{s['cwd']})")
    print(f"{BOLD}Press Ctrl+C to stop all.{RESET}\n")

    procs: list[tuple[dict, subprocess.Popen]] = []
    threads: list[threading.Thread] = []

    creationflags = 0
    if os.name == "nt":
        creationflags = subprocess.CREATE_NEW_PROCESS_GROUP

    try:
        # If a service's own command happens to be a Python script, make
        # sure *it* also writes UTF-8 on its end (Python defaults to the
        # console codepage for a piped, non-tty stdout on Windows, which can
        # raise UnicodeEncodeError on non-ASCII output otherwise). Node-based
        # tools like npm/vite are unaffected by this — they always write
        # UTF-8 regardless of codepage — but this is a cheap, harmless
        # safeguard either way.
        child_env = os.environ.copy()
        child_env["PYTHONIOENCODING"] = "utf-8"

        for s in services:
            cwd = root / s["cwd"]
            proc = subprocess.Popen(
                s["command"],
                cwd=cwd,
                shell=True,
                stdout=subprocess.PIPE,
                stderr=subprocess.STDOUT,
                encoding="utf-8",
                errors="replace",
                bufsize=1,
                creationflags=creationflags,
                env=child_env,
            )
            procs.append((s, proc))

            code = color_code(s.get("color", "white"))
            t = threading.Thread(
                target=stream_output,
                args=(proc, s["name"], code, width),
                daemon=True,
            )
            t.start()
            threads.append(t)

        # Poll until every process has exited on its own, or Ctrl+C fires.
        # Exit codes are reported in the same tick a process finishes, even
        # if it finishes before the very first poll (a plain `while any(...)`
        # guard would skip reporting in that case since the loop body would
        # never run).
        while True:
            all_done = True
            for s, proc in procs:
                if proc.poll() is None:
                    all_done = False
                elif not getattr(proc, "_reported", False):
                    proc._reported = True  # type: ignore[attr-defined]
                    code = color_code(s.get("color", "white"))
                    with _print_lock:
                        print(
                            f"\033[{code}m{s['name']}{RESET} exited with code {proc.returncode}"
                        )
            if all_done:
                break
            threading.Event().wait(0.3)

    except KeyboardInterrupt:
        print(f"\n{BOLD}Stopping all services...{RESET}")
        for _, proc in procs:
            kill_process_tree(proc)
        for t in threads:
            t.join(timeout=2)
        print(f"{BOLD}Stopped.{RESET}")
        return 0

    return max((proc.returncode or 0) for _, proc in procs)


if __name__ == "__main__":
    sys.exit(main())
