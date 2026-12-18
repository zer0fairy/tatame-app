#!/usr/bin/env bash
# Aponta deploy/vercel-index.html para o index.html de um commit já enviado ao GitHub.
# Uso: deploy/fixar-versao.sh [commit]   (padrão: o último commit que mexeu no index.html)
set -euo pipefail
cd "$(dirname "$0")/.."
c=$(git rev-parse "${1:-$(git log -1 --format=%H -- index.html)}")
h=$(git show "$c:index.html" | openssl dgst -sha256 -binary | base64)
sed -i -E "s/^const COMMIT = \"[0-9a-f]+\";/const COMMIT = \"$c\";/; s|^const SHA256 = \"[^\"]+\";|const SHA256 = \"$h\";|" deploy/vercel-index.html
echo "Fixado em $c ($h). Publique deploy/vercel-index.html na Vercel."
