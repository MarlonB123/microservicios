#!/usr/bin/env bash
# Crea los 3 repositorios en ECR (uno por microservicio).
set -euo pipefail
source "$(dirname "$0")/00-variables.sh"

for REPO in "$REPO_FASTAPI" "$REPO_JAVA" "$REPO_GO"; do
  if aws ecr describe-repositories --repository-names "$REPO" --region "$AWS_REGION" >/dev/null 2>&1; then
    echo "Repo $REPO ya existe."
  else
    aws ecr create-repository \
      --repository-name "$REPO" \
      --region "$AWS_REGION" \
      --image-scanning-configuration scanOnPush=true
    echo "Repo $REPO creado."
  fi
done
