#!/usr/bin/env python3
"""
Smart Swap 三民转转 — Local Setup & Run Script
================================================
This script will:
  1. Check your system for required tools (Node.js v24, pnpm v10)
  2. Fix platform-specific package overrides in pnpm-workspace.yaml
  3. Install all project dependencies via pnpm
  4. Optionally push the database schema (if DATABASE_URL is set)
  5. Launch the frontend (and optionally the API server) in the background

Usage:
  python setup.py            — frontend only (no database needed)
  python setup.py --full     — frontend + API server (requires PostgreSQL)
  python setup.py --build    — production build only (no dev servers)
"""

import os
import sys
import shutil
import subprocess
import platform
import argparse
import textwrap
import re
from pathlib import Path

# ─── Colours ──────────────────────────────────────────────────────────────────

GREEN  = "\033[92m"
YELLOW = "\033[93m"
RED    = "\033[91m"
CYAN   = "\033[96m"
BOLD   = "\033[1m"
RESET  = "\033[0m"

def ok(msg):   print(f"{GREEN}  ✔  {msg}{RESET}")
def warn(msg): print(f"{YELLOW}  ⚠  {msg}{RESET}")
def err(msg):  print(f"{RED}  ✘  {msg}{RESET}")
def info(msg): print(f"{CYAN}  ▸  {msg}{RESET}")
def header(msg):
    print(f"\n{BOLD}{CYAN}{'─'*60}{RESET}")
    print(f"{BOLD}{CYAN}  {msg}{RESET}")
    print(f"{BOLD}{CYAN}{'─'*60}{RESET}")

# ─── Helpers ──────────────────────────────────────────────────────────────────

def run(cmd, **kwargs):
    """Run a shell command and return (returncode, stdout, stderr)."""
    result = subprocess.run(
        cmd, shell=True, capture_output=True, text=True, **kwargs
    )
    return result.returncode, result.stdout.strip(), result.stderr.strip()

def run_live(cmd, env=None):
    """Run a command with live output (for installs etc.)."""
    merged_env = {**os.environ, **(env or {})}
    return subprocess.call(cmd, shell=True, env=merged_env)

def check_python():
    header("Checking Python")
    version = sys.version_info
    if version.major < 3 or (version.major == 3 and version.minor < 8):
        err(f"Python 3.8+ required. You have {sys.version}")
        sys.exit(1)
    ok(f"Python {version.major}.{version.minor}.{version.micro}")

def check_node():
    header("Checking Node.js")
    if not shutil.which("node"):
        err("Node.js not found.")
        print(textwrap.dedent("""
            Install Node.js v24 from: https://nodejs.org
            Or use a version manager:
              • nvm (macOS/Linux): https://github.com/nvm-sh/nvm
              • nvm-windows:       https://github.com/coreybutler/nvm-windows
        """))
        sys.exit(1)
    code, out, _ = run("node --version")
    major = int(re.match(r"v(\d+)", out).group(1))
    if major < 22:
        err(f"Node.js v24 is required. You have {out}.")
        warn("Download the latest LTS from https://nodejs.org")
        sys.exit(1)
    if major < 24:
        warn(f"Node.js {out} detected. v24 is recommended — things should still work.")
    else:
        ok(f"Node.js {out}")

def check_pnpm():
    header("Checking pnpm")
    if not shutil.which("pnpm"):
        warn("pnpm not found. Installing via npm...")
        code = run_live("npm install -g pnpm@10")
        if code != 0:
            err("Failed to install pnpm. Run: npm install -g pnpm@10")
            sys.exit(1)
    code, out, _ = run("pnpm --version")
    ok(f"pnpm {out}")

# ─── Platform fix ─────────────────────────────────────────────────────────────

LINUX_OVERRIDE_PATTERN = re.compile(
    r'^  "(?:esbuild|lightningcss|rollup|@tailwindcss/oxide|@expo/ngrok-bin)>.*": ".*"\n',
    re.MULTILINE,
)

def fix_platform_overrides():
    header("Checking platform overrides")
    system = platform.system()

    if system == "Linux":
        ok("Running on Linux — no changes needed.")
        return

    workspace_file = Path("pnpm-workspace.yaml")
    if not workspace_file.exists():
        warn("pnpm-workspace.yaml not found — skipping.")
        return

    content = workspace_file.read_text()

    if "overrides:" not in content:
        ok("No overrides block found — nothing to patch.")
        return

    # Remove the entire overrides block
    # Split on 'overrides:' and keep everything before it
    parts = content.split("\noverrides:", 1)
    if len(parts) == 2:
        # Keep only everything before the overrides block
        cleaned = parts[0].rstrip() + "\n"
        workspace_file.write_text(cleaned)
        ok(f"Removed Linux-only binary overrides for {system}.")
        warn("A backup was NOT made — re-clone the repo to restore the original.")
    else:
        ok("Overrides block not found in expected format — skipping.")

# ─── Environment variables ────────────────────────────────────────────────────

def setup_env(full_mode):
    header("Environment variables")

    frontend_env = {
        "PORT": os.environ.get("PORT", "3000"),
        "BASE_PATH": os.environ.get("BASE_PATH", "/"),
    }

    api_env = {}
    if full_mode:
        db_url = os.environ.get("DATABASE_URL", "")
        session_secret = os.environ.get("SESSION_SECRET", "change-me-in-production")
        if not db_url:
            warn("DATABASE_URL is not set.")
            print(textwrap.dedent("""
            The API server (chat/WebSocket) requires a PostgreSQL database.
            Set DATABASE_URL before running this script, for example:

              export DATABASE_URL=postgresql://user:password@localhost:5432/smartswap
              python setup.py --full

            Or create a local database first:
              createdb smartswap
              export DATABASE_URL=postgresql://localhost/smartswap
            """))
            choice = input("  Continue without the API server? [y/N] ").strip().lower()
            if choice != "y":
                sys.exit(0)
            full_mode = False
        else:
            api_env = {
                "PORT": os.environ.get("API_PORT", "8080"),
                "DATABASE_URL": db_url,
                "SESSION_SECRET": session_secret,
            }
            ok(f"DATABASE_URL is set.")

    ok(f"Frontend will run on http://localhost:{frontend_env['PORT']}")
    if api_env:
        ok(f"API server will run on http://localhost:{api_env['PORT']}/api")

    return frontend_env, api_env, full_mode

# ─── Install ──────────────────────────────────────────────────────────────────

def install_dependencies():
    header("Installing dependencies")
    info("Running pnpm install (this may take a minute)...")
    code = run_live("pnpm install")
    if code != 0:
        err("pnpm install failed.")
        print(textwrap.dedent("""
        Common fixes:
          • On macOS/Windows: make sure you removed the 'overrides:' block
            from pnpm-workspace.yaml (this script does it automatically).
          • Try deleting node_modules and pnpm-lock.yaml, then re-run.
          • Make sure you are in the project root directory.
        """))
        sys.exit(1)
    ok("Dependencies installed.")

# ─── Database ─────────────────────────────────────────────────────────────────

def push_database(api_env):
    header("Pushing database schema")
    info("Running drizzle-kit push...")
    env = {**os.environ, **api_env}
    code = run_live("pnpm --filter @workspace/db run push", env=env)
    if code != 0:
        warn("Database push failed. Check your DATABASE_URL and try again.")
        warn("You can run it manually: DATABASE_URL=... pnpm --filter @workspace/db run push")
    else:
        ok("Database schema pushed.")

# ─── Build (production) ───────────────────────────────────────────────────────

def build_production(frontend_env):
    header("Building for production")
    env = {**os.environ, **frontend_env}
    info("Building frontend...")
    code = run_live("pnpm --filter @workspace/smart-swap run build", env=env)
    if code != 0:
        err("Build failed. Check the output above.")
        sys.exit(1)
    ok("Frontend built → artifacts/smart-swap/dist/public/")
    print(textwrap.dedent("""
    To serve the built files locally:
      npx serve artifacts/smart-swap/dist/public

    Or copy artifacts/smart-swap/dist/public/ to any static web host.
    """))

# ─── Dev servers ─────────────────────────────────────────────────────────────

def start_dev_servers(frontend_env, api_env, full_mode):
    header("Starting development servers")

    processes = []

    # Frontend
    frontend_cmd = "pnpm --filter @workspace/smart-swap run dev"
    fe_env = {**os.environ, **frontend_env}
    info(f"Starting frontend on http://localhost:{frontend_env['PORT']} ...")
    fe_proc = subprocess.Popen(frontend_cmd, shell=True, env=fe_env)
    processes.append(("Frontend", fe_proc))

    # API server
    if full_mode and api_env:
        api_cmd = "pnpm --filter @workspace/api-server run dev"
        a_env = {**os.environ, **api_env}
        info(f"Starting API server on http://localhost:{api_env['PORT']}/api ...")
        api_proc = subprocess.Popen(api_cmd, shell=True, env=a_env)
        processes.append(("API Server", api_proc))

    print(f"\n{BOLD}{GREEN}  ✔  All servers started!{RESET}")
    print(f"{GREEN}  Open http://localhost:{frontend_env['PORT']} in your browser.{RESET}")
    print(f"\n  Press Ctrl+C to stop all servers.\n")

    try:
        for name, proc in processes:
            proc.wait()
    except KeyboardInterrupt:
        print(f"\n{YELLOW}  Stopping servers...{RESET}")
        for name, proc in processes:
            proc.terminate()
        for name, proc in processes:
            proc.wait()
        ok("All servers stopped.")

# ─── Main ─────────────────────────────────────────────────────────────────────

def main():
    parser = argparse.ArgumentParser(
        description="Smart Swap 三民转转 — Local Setup & Run",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog=textwrap.dedent("""
        Examples:
          python setup.py            # frontend only (no database needed)
          python setup.py --full     # frontend + API server (needs PostgreSQL)
          python setup.py --build    # production build only
        """)
    )
    parser.add_argument(
        "--full", action="store_true",
        help="Also start the API server (requires PostgreSQL + DATABASE_URL)"
    )
    parser.add_argument(
        "--build", action="store_true",
        help="Create a production build instead of starting dev servers"
    )
    args = parser.parse_args()

    print(f"\n{BOLD}{CYAN}  Smart Swap 三民转转 — Local Setup{RESET}")
    print(f"{CYAN}  {'='*38}{RESET}\n")

    check_python()
    check_node()
    check_pnpm()
    fix_platform_overrides()
    frontend_env, api_env, full_mode = setup_env(args.full)
    install_dependencies()

    if args.build:
        build_production(frontend_env)
        return

    if full_mode and api_env:
        push_database(api_env)

    start_dev_servers(frontend_env, api_env, full_mode)


if __name__ == "__main__":
    main()
