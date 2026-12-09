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
  local code
  code="$(curl --silent --show-error --location --max-time 20 --output /dev/null --write-out '%{http_code}' "$url" 2>/dev/null || true)"
  if [[ "$code" == "$expected" ]]; then
    echo "| $label | $code | PASS |" >> "$REPORT"
  else
    echo "| $label | ${code:-no response} | FAIL (expected $expected) |" >> "$REPORT"
    FAILED=1
  fi
}

check_url "Website homepage" "$SITE_URL/" "200"
check_url "Ecosystem page" "$SITE_URL/ecosystem" "200"
check_url "Contact page" "$SITE_URL/contact" "200"
check_url "AIVora venture page" "$SITE_URL/ventures/aivora" "200"
check_url "API liveness" "$API_URL/health" "200"
check_url "API readiness + database" "$API_URL/ready" "200"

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
