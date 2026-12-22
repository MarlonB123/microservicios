#!/usr/bin/env bash
# Crea los 3 servicios ECS Fargate, cada uno enganchado a su target group del ALB.
# Requiere haber corrido antes 03 (cluster), 04 (alb/target groups) y 05 (task defs).
set -euo pipefail
source "$(dirname "$0")/00-variables.sh"

TG_FASTAPI=$(cat /tmp/tg_8001.arn)
TG_JAVA=$(cat /tmp/tg_8002.arn)
TG_GO=$(cat /tmp/tg_8003.arn)

create_service () {
  local NAME="$1" FAMILY="$2" CONTAINER="$3" PORT="$4" TG_ARN="$5"

  aws ecs create-service \
    --cluster "$CLUSTER_NAME" \
    --service-name "$NAME" \
    --task-definition "$FAMILY" \
    --desired-count 1 \
    --launch-type FARGATE \
    --network-configuration "awsvpcConfiguration={subnets=[${SUBNET_IDS}],securityGroups=[${SECURITY_GROUP_ID}],assignPublicIp=ENABLED}" \
    --load-balancers "targetGroupArn=${TG_ARN},containerName=${CONTAINER},containerPort=${PORT}" \
    --region "$AWS_REGION" >/dev/null

  echo "Servicio $NAME creado en el cluster $CLUSTER_NAME."
}

create_service "$SERVICE_FASTAPI" "ms-fastapi" "ms-fastapi" 8001 "$TG_FASTAPI"
create_service "$SERVICE_JAVA"    "ms-java"    "ms-java"    8002 "$TG_JAVA"
create_service "$SERVICE_GO"      "ms-go"      "ms-go"      8003 "$TG_GO"

echo "Todos los servicios fueron creados. Verifica el estado con:"
echo "  aws ecs describe-services --cluster $CLUSTER_NAME --services $SERVICE_FASTAPI $SERVICE_JAVA $SERVICE_GO --region $AWS_REGION"
