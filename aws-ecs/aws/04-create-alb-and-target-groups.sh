#!/usr/bin/env bash
# Crea el Application Load Balancer, 3 target groups (uno por microservicio)
# y 3 listeners (8001, 8002, 8003) que enrutan cada puerto a su target group.
# Cada target group usa target-type "ip" porque los servicios corren en Fargate.
set -euo pipefail
export MSYS_NO_PATHCONV=1
source "$(dirname "$0")/00-variables.sh"

SUBNET_LIST=$(echo "$SUBNET_IDS" | tr ',' ' ')

if ALB_ARN=$(aws elbv2 describe-load-balancers --names "$ALB_NAME" --region "$AWS_REGION" --query 'LoadBalancers[0].LoadBalancerArn' --output text 2>/dev/null) && [ -n "$ALB_ARN" ] && [ "$ALB_ARN" != "None" ]; then
  echo "ALB ya existe: $ALB_ARN"
else
  ALB_ARN=$(aws elbv2 create-load-balancer \
    --name "$ALB_NAME" \
    --subnets $SUBNET_LIST \
    --security-groups "$SECURITY_GROUP_ID" \
    --scheme internet-facing \
    --type application \
    --region "$AWS_REGION" \
    --query 'LoadBalancers[0].LoadBalancerArn' --output text)
  echo "ALB creado: $ALB_ARN"
fi

create_tg_and_listener () {
  local NAME="$1" PORT="$2"

  TG_ARN=$(aws elbv2 create-target-group \
    --name "$NAME" \
    --protocol HTTP \
    --port "$PORT" \
    --vpc-id "$VPC_ID" \
    --target-type ip \
    --health-check-path "/health" \
    --health-check-protocol HTTP \
    --region "$AWS_REGION" \
    --query 'TargetGroups[0].TargetGroupArn' --output text)

  aws elbv2 create-listener \
    --load-balancer-arn "$ALB_ARN" \
    --protocol HTTP \
    --port "$PORT" \
    --default-actions Type=forward,TargetGroupArn="$TG_ARN" \
    --region "$AWS_REGION" >/dev/null

  echo "Target group $NAME ($TG_ARN) -> listener puerto $PORT creado."
  echo "$TG_ARN" > "/tmp/tg_${PORT}.arn"
}

create_tg_and_listener "tg-fastapi-8001" 8001
create_tg_and_listener "tg-java-8002"    8002
create_tg_and_listener "tg-go-8003"      8003

echo "$ALB_ARN" > /tmp/alb.arn
echo "Listo. ARNs de target groups guardados en /tmp/tg_8001.arn, /tmp/tg_8002.arn, /tmp/tg_8003.arn"
