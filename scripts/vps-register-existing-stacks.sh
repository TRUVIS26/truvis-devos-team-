#!/bin/sh
# Create a non-invasive, product-oriented registry of existing Compose files.
# Does not move, restart, rename, or delete any runtime resource.
# Run as an authorized host operator. ROOT may be a bind mount of /srv.
set -eu
umask 022
ROOT=${ROOT:-/srv}
ensure_dir() {
  if [ -L "$1" ]; then echo "Refuse symlink directory: $1" >&2; exit 1; fi
  if [ ! -d "$1" ]; then mkdir "$1"; fi
}
ensure_dir "$ROOT/truvis"
ensure_dir "$ROOT/truvis/registry"
BASE="$ROOT/truvis/registry/vps-1632017"
ensure_dir "$BASE"
link() {
  ensure_dir "$BASE/$1"
  p="$BASE/$1/$2"
  if [ -L "$p" ]; then
    [ "$(readlink "$p")" = "$3" ] || { echo "Conflict: $p" >&2; exit 1; }
  elif [ -e "$p" ]; then
    echo "Conflict: $p" >&2; exit 1
  else
    ln -s "$3" "$p"
  fi
  printf '%s -> %s\n' "$p" "$3"
}
link emiralx dev.compose.yaml /docker/emiralx-dev/docker-compose.yml
link emiralx downloads.compose.yaml /docker/emiralx-pipeline/download/docker-compose.yml
link emiralx qa.compose.yaml /docker/emx-qa108-private-api-1205/docker-compose.yml
link embex engine.compose.yaml /root/projects/embex-ae/engine/docker-compose.yml
link amna graphiti.compose.yaml /root/AMNA/active/graphiti/mcp_server/docker-compose-amna.yml
link amna oauth.compose.yaml /root/AMNA/active/marketing/oauth-receiver/docker-compose.yml
link g9x database.compose.yaml /root/g9x/infra/docker-compose.yml
link automation n8n.compose.yaml /docker/n8n-v1ri/docker-compose.yml
link corporate-infrastructure ingress.compose.yaml /docker/traefik/docker-compose.yml
link unclassified postgres.compose.yaml /docker/postgresql-5g9h/docker-compose.yml
echo REGISTRY_COMPLETE
