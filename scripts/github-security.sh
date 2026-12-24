#!/usr/bin/env bash
# Use a maintainer's GitHub CLI session. Never pass a credential on the command line.
set -eu -o pipefail
case "${1:---check}" in
  --apply) apply=1 ;;
  --check) apply=0 ;;
  *) echo "Usage: bash scripts/github-security.sh [--check|--apply]" >&2; exit 2 ;;
esac
repo=repos/shiliaiwei/riencode
api() { gh api --hostname github.com "$@"; }
if [[ "$(api "$repo" --jq '.permissions.admin')" != true ]]; then
  echo 'An authenticated GitHub CLI session with repository administration access is required.' >&2
  exit 1
fi
failed=0
if ((apply)); then
  for feature in private-vulnerability-reporting vulnerability-alerts automated-security-fixes; do
    api -X PUT "$repo/$feature" --silent || failed=1
  done
  # Enable in order. Unsupported optional features must not prevent push protection.
  for feature in secret_scanning secret_scanning_push_protection secret_scanning_non_provider_patterns secret_scanning_ai_detection; do
    if [[ "$(api "$repo" --jq ".security_and_analysis.$feature.status")" != enabled ]]; then
      printf '{"security_and_analysis":{"%s":{"status":"enabled"}}}\n' "$feature" |
        api -X PATCH "$repo" --input - --silent || failed=1
    fi
  done
fi

check() {
  local state
  state=$(api "$repo$2" --jq "$3") || state=unknown
  printf '%s  %s\n' "$1" "${state:-unknown}"
  [[ "$state" == enabled || "$state" == true ]] || failed=1
}
check 'Private reporting' /private-vulnerability-reporting .enabled
if api "$repo/vulnerability-alerts" --silent; then
  echo 'Dependabot alerts  enabled'
else
  echo 'Dependabot alerts  disabled or unavailable'
  failed=1
fi
check 'Dependabot security updates' /automated-security-fixes .enabled
for feature in secret_scanning secret_scanning_push_protection secret_scanning_non_provider_patterns secret_scanning_ai_detection; do
  check "$feature" '' ".security_and_analysis.$feature.status"
done
# Only emit aggregate counts. No finding descriptions or credential values.
for queue in dependabot code-scanning secret-scanning; do
  if count=$(api "$repo/$queue/alerts?state=open&per_page=100" --paginate --jq 'length' |
      awk '{total+=$1} END {print total+0}'); then
    printf '%s open alerts  %s\n' "$queue" "$count"
  else
    printf '%s alerts unavailable\n' "$queue"
    failed=1
  fi
done
exit "$failed"
