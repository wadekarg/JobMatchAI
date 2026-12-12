#!/usr/bin/env bash
# Print the permission surface of the extension manifest for a checkout, as
# sorted JSON. Used by the manifest guard (AGENTS §9) to compare a PR's
# manifest with its base branch.
#
# Usage: scripts/manifest-surface.sh <checkout-dir>
#
# WXT checkouts (wxt.config.ts present) are built and the generated manifest
# is read; older checkouts are read from their root manifest.json.
set -euo pipefail

dir="${1:?usage: manifest-surface.sh <checkout-dir>}"

surface='{
  permissions, optional_permissions,
  host_permissions, optional_host_permissions,
  content_scripts: [(.content_scripts // [])[] | {matches, exclude_matches, all_frames, match_about_blank, world}],
  web_accessible_resources, content_security_policy,
  externally_connectable, sandbox
}'

if [ -f "$dir/wxt.config.ts" ]; then
  (cd "$dir" && npm ci --no-audit --no-fund >&2 && npx wxt build >&2)
  manifest="$dir/.output/chrome-mv3/manifest.json"
else
  manifest="$dir/manifest.json"
fi

jq -S "$surface" "$manifest"
