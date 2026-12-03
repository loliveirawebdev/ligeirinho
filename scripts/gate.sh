#!/usr/bin/env bash
# Runs the project gate (commands.gate in .ligeirinho.yml), or its e2e, with:
#   - a machine-wide lock: one gate or e2e run at a time across parallel sessions (they compete for the same Docker
#     VM, which otherwise runs out of memory);
#   - an out-of-memory warning when something dies with exit 137;
#   - a green stamp with the current commit that the close stage checks: .ligeirinho/gate-green for the gate,
#     .ligeirinho/e2e-green for the e2e.
# Usage: gate.sh [full|e2e]
#   (none)  commands.gate
#   full    commands.full_gate (stamps gate-green too)
#   e2e     commands.e2e_changed, or commands.e2e when the project has no e2e_changed. e2e_changed passes (and
#           stamps) when the change touches no journey and no screen: it selects nothing and skips.
set -uo pipefail
source "$(dirname "$0")/lib.sh"

if ! project_uses_ligeirinho; then
  echo "ligeirinho: this repository has no .ligeirinho.yml." >&2
  exit 1
fi

mode="${1:-gate}"
case "$mode" in
  gate) config_key="commands.gate"; stamp="gate-green"; label="gate" ;;
  full) config_key="commands.full_gate"; stamp="gate-green"; label="full gate" ;;
  e2e) config_key="commands.e2e_changed"; stamp="e2e-green"; label="e2e" ;;
  *) echo "usage: gate.sh [full|e2e]" >&2; exit 2 ;;
esac
gate_command="$(read_config "$config_key")"
if [ -z "$gate_command" ] && [ "$mode" = "e2e" ]; then
  config_key="commands.e2e"
  gate_command="$(read_config "$config_key")"
fi
if [ -z "$gate_command" ]; then
  echo "ligeirinho: .ligeirinho.yml does not define $config_key." >&2
  exit 1
fi

cd "$(project_root)" || exit 1
if [ -n "$(git status --porcelain)" ]; then
  echo "ligeirinho: there are uncommitted changes. The $label runs on a commit so the stamp means something." >&2
  exit 1
fi

lock_dir="${LIGEIRINHO_LOCK:-$HOME/.cache/ligeirinho/gate.lock}"
mkdir -p "$(dirname "$lock_dir")"

lock_is_abandoned() {
  local owner
  owner="$(cat "$lock_dir/pid" 2>/dev/null || echo)"
  [ -z "$owner" ] || ! kill -0 "$owner" 2>/dev/null
}

announced_wait=false
until mkdir "$lock_dir" 2>/dev/null; do
  if lock_is_abandoned; then
    rm -rf "$lock_dir"
    continue
  fi
  if [ "$announced_wait" = false ]; then
    echo "ligeirinho: another gate or e2e run is in progress ($(cat "$lock_dir/project" 2>/dev/null)). Waiting for its turn…"
    announced_wait=true
  fi
  sleep 5
done
echo $$ > "$lock_dir/pid"
project_root > "$lock_dir/project"
trap 'rm -rf "$lock_dir"' EXIT

echo "ligeirinho: running the $label: $gate_command"
bash -c "$gate_command"
exit_code=$?

if [ "$exit_code" -eq 0 ]; then
  ensure_state_dir
  git rev-parse HEAD > "$(state_dir)/$stamp"
  echo "ligeirinho: $label green at $(git rev-parse --short HEAD)."
  exit 0
fi

if [ "$exit_code" -eq 137 ]; then
  echo "ligeirinho: the $label died with exit 137 (out of memory), most likely not a bug." >&2
  echo "Check the Docker VM memory and whether a dev stack is still up." >&2
fi
echo "ligeirinho: $label red (exit $exit_code)." >&2
exit "$exit_code"
