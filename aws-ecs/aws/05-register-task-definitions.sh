#!/usr/bin/env bash
# Sustituye ACCOUNT_ID/REGION en las plantillas de task definition y las registra en ECS.
set -euo pipefail
source "$(dirname "$0")/00-variables.sh"

DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

for SVC in fastapi java go; do
  TMP_FILE="task-def-${SVC}.rendered.json"
  sed -e "s/ACCOUNT_ID/${AWS_ACCOUNT_ID}/g" -e "s/REGION/${AWS_REGION}/g" \
    "task-def-${SVC}.json" > "$TMP_FILE"

  aws ecs register-task-definition \
    --cli-input-json "file://${TMP_FILE}" \
    --region "$AWS_REGION" >/dev/null

  echo "Task definition ms-${SVC} registrada."
done
