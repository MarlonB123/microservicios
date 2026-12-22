#!/usr/bin/env bash
# Crea el ECS Cluster (Fargate) que alojará los 3 servicios.
set -euo pipefail
source "$(dirname "$0")/00-variables.sh"

aws ecs create-cluster \
  --cluster-name "$CLUSTER_NAME" \
  --capacity-providers FARGATE FARGATE_SPOT \
  --default-capacity-provider-strategy capacityProvider=FARGATE,weight=1 \
  --region "$AWS_REGION"

echo "Cluster $CLUSTER_NAME creado."
