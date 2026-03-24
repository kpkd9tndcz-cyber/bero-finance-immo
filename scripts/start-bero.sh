#!/bin/zsh

set -e

PROJECT_DIR="/Users/jo/Documents/New project"
PORT_VALUE="${PORT:-3001}"

cd "$PROJECT_DIR"

if lsof -ti tcp:"$PORT_VALUE" >/dev/null 2>&1; then
  echo "Fermeture de l'ancienne instance sur le port ${PORT_VALUE}..."
  lsof -ti tcp:"$PORT_VALUE" | xargs kill -9
  sleep 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installation des dependances..."
  npm install
fi

echo "Preparation d'un build propre..."
rm -rf .next
npm run build

echo ""
echo "BERO Finance Immo se lance sur http://localhost:${PORT_VALUE}"
echo "Laissez cette fenetre ouverte pendant l'utilisation."
echo ""

PORT="$PORT_VALUE" npm run start
