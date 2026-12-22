#!/usr/bin/env bash
# Construye localmente las 3 imágenes Docker y las sube a sus repos de ECR.
set -euo pipefail
source "$(dirname "$0")/00-variables.sh"

ECR_HOST="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com"

aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$ECR_HOST"

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"

build_and_push () {
  local DIR="$1" REPO="$2"
  echo "== Construyendo $REPO desde $DIR =="
  docker build -t "$REPO:latest" "$ROOT_DIR/$DIR"
  docker tag "$REPO:latest" "$ECR_HOST/$REPO:latest"
  docker push "$ECR_HOST/$REPO:latest"
}

build_and_push "ms-fastapi" "$REPO_FASTAPI"
build_and_push "ms-java"    "$REPO_JAVA"
build_and_push "ms-go"      "$REPO_GO"

echo "Listo. Imágenes disponibles en:"
echo "  $ECR_HOST/$REPO_FASTAPI:latest"
echo "  $ECR_HOST/$REPO_JAVA:latest"
echo "  $ECR_HOST/$REPO_GO:latest"
