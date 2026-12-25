#!/usr/bin/env bash
set -uo pipefail

SITE_URL="${SITE_URL:-https://r-alpha-global-website.vercel.app}"
API_URL="${API_URL:-https://r-alpha-api.onrender.com}"
FAILED=0
REPORT="$RUNNER_TEMP/ralpha-health-report.md"

{
  echo "# R-Alpha automated health check"
  echo
  echo "- Checked at: $(date -u '+%Y-%m-%d %H:%M:%S UTC')"
  echo "- Website: $SITE_URL"
  echo "- API: $API_URL"
  echo
  echo "| Check | HTTP | Result |"
  echo "|---|---:|---|"
} > "$REPORT"

check_url() {
  local label="$1"
  local url="$2"
  local expected="$3"
  local timeout="${4:-20}"
  local max_attempts="${5:-1}"
  local retry_delay="${6:-0}"
  local code=""
  local error
  local attempt=1
  error="$(mktemp)"
  while (( attempt <= max_attempts )); do
    : > "$error"
    code="$(curl --silent --show-error --location --connect-timeout 10 --max-time "$timeout" --output /dev/null --write-out '%{http_code}' "$url" 2>"$error" || true)"
    [[ "$code" == "$expected" ]] && break
    # Render Free services can return a fast 502/503 while waking from sleep.
    # Retry transient server/transport failures, but do not hide persistent 4xx
    # responses such as a missing route or a broken configuration.
    if (( attempt >= max_attempts )) || [[ ! "$code" =~ ^(5[0-9]{2}|000)?$ ]]; then
      break
    fi
    sleep "$retry_delay"
    ((attempt += 1))
  done
  if [[ "$code" == "$expected" ]]; then
    echo "| $label | $code | PASS (attempt $attempt/$max_attempts) |" >> "$REPORT"
  else
    local detail
    detail="$(tr '\n|' '  ' < "$error" | cut -c1-180)"
    echo "| $label | ${code:-no response} | FAIL after $attempt attempt(s) (expected $expected)${detail:+: $detail} |" >> "$REPORT"
    FAILED=1
  fi
  rm -f "$error"
}

check_url "Website homepage" "$SITE_URL/" "200"
check_url "Ecosystem page" "$SITE_URL/ecosystem" "200"
check_url "Contact page" "$SITE_URL/contact" "200"
check_url "AIVora venture page" "$SITE_URL/ventures/aivora" "200"

# Readiness is checked first: Render's free service may be asleep and need
# time to cold-start before it can answer. Readiness also verifies the DB.
check_url "API readiness + database" "$API_URL/ready" "200" 25 10 10
check_url "API liveness" "$API_URL/health" "200" 15 4 5

if [[ "$FAILED" -eq 0 ]]; then
  echo >> "$REPORT"
  echo "All monitored endpoints passed." >> "$REPORT"
else
  echo >> "$REPORT"
  echo "One or more endpoints failed. The workflow will open or update a GitHub incident issue. No production code or database changes are made automatically." >> "$REPORT"
fi

cat "$REPORT"
echo
cat "$REPORT" >> "$GITHUB_STEP_SUMMARY"
exit "$FAILED"
