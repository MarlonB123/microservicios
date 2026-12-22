#!/usr/bin/env bash
# Variables comunes para todos los scripts de despliegue.
# Edita estos valores antes de ejecutar cualquier otro script.
set -euo pipefail

export AWS_REGION="us-east-1"
export AWS_ACCOUNT_ID="$(aws sts get-caller-identity --query Account --output text)"

# Red existente donde se desplegará todo (usa tu VPC default o una propia)
export VPC_ID="vpc-REEMPLAZAR"
export SUBNET_IDS="subnet-REEMPLAZAR1,subnet-REEMPLAZAR2"   # al menos 2 subnets en AZs distintas
export SECURITY_GROUP_ID="sg-REEMPLAZAR"                # SG que permita 8001-8003 entrantes desde el ALB

export CLUSTER_NAME="ms-cluster"
export ALB_NAME="ms-alb"

# Repos ECR
export REPO_FASTAPI="ms-fastapi"
export REPO_JAVA="ms-java"
export REPO_GO="ms-go"

# Nombres de servicios ECS
export SERVICE_FASTAPI="svc-fastapi"
export SERVICE_JAVA="svc-java"
export SERVICE_GO="svc-go"

echo "AWS_ACCOUNT_ID=$AWS_ACCOUNT_ID"
echo "AWS_REGION=$AWS_REGION"
