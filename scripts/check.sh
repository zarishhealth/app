#!/bin/sh
# Local validation for `app` (GOVERNANCE.md section 6.6).
#
# This repository commits no workflows: every check runs on the machine that made
# the change. Run from anywhere:
#
#   scripts/check.sh                  # every check
#   scripts/check.sh rust json        # only the named checks
#
# No check builds the application: a Tauri build needs the platform webview
# libraries, Xcode, or the Android SDK and JDK (rule 14 build-time exception).
#
# Exit code: 0 every check passed, 1 one or more failed, 2 usage error.
set -eu

root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

default_checks="rust json naming reuse gitleaks"
if [ "$#" -gt 0 ]; then
  checks="$*"
else
  checks="$default_checks"
fi

builder="${BUILDER:-$(cd "$root/.." && pwd)/builder}"

failures=""
skips=""

pass() { echo "==> $1: ok"; }
fail() { echo "==> $1: FAILED" >&2; failures="$failures $1"; }
skip() { echo "==> $1: skipped ($2)"; skips="$skips $1"; }

for check in $checks; do
  case "$check" in
  rust)
    # rustfmt parses the files directly, so this needs no dependency resolution
    # and no platform libraries.
    if ! command -v rustfmt >/dev/null 2>&1; then
      skip rust "rustfmt is not installed"
    elif rustfmt --edition 2024 --check src-tauri/build.rs src-tauri/src/*.rs; then
      pass rust
    else
      fail rust
    fi
    ;;
  json)
    status=0
    for file in $(find . -name '*.json' -not -path './.git/*' -not -path './node_modules/*' \
      -not -path './ui/node_modules/*' | sort); do
      if python3 -m json.tool "$file" >/dev/null 2>&1; then
        echo "    valid JSON: $file"
      else
        echo "    invalid JSON: $file" >&2
        status=1
      fi
    done
    if [ "$status" -eq 0 ]; then pass json; else fail json; fi
    ;;
  naming)
    lint="$builder/target/debug/zarish-naming-lint"
    if [ ! -x "$lint" ]; then
      skip naming "build it with: cargo build -p zarish-naming-lint (in builder)"
    elif "$lint" check --repo "$root" --name app \
      --config "$builder/policies/naming.toml"; then
      pass naming
    else
      fail naming
    fi
    ;;
  reuse)
    if ! command -v reuse >/dev/null 2>&1; then
      skip reuse "reuse is not installed"
    elif reuse lint; then
      pass reuse
    else
      fail reuse
    fi
    ;;
  gitleaks)
    if ! command -v gitleaks >/dev/null 2>&1; then
      skip gitleaks "gitleaks is not installed"
    elif gitleaks detect --no-git --redact --source .; then
      pass gitleaks
    else
      fail gitleaks
    fi
    ;;
  *)
    echo "unknown check: $check" >&2
    echo "known checks: $default_checks" >&2
    exit 2
    ;;
  esac
done

echo
if [ -n "$skips" ]; then
  echo "skipped:$skips"
fi
if [ -n "$failures" ]; then
  echo "failed:$failures" >&2
  exit 1
fi
echo "all checks passed"
