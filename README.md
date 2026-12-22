# Microservicios en Python, Java y Go

Sistema de citas y planes dividido en tres servicios independientes. Cada uno está hecho en un lenguaje distinto y tiene su propia base de datos SQLite.

Proyecto académico de la carrera de Ingeniería en Sistemas de la Información, Universidad Internacional del Ecuador (UIDE), 2026.

| Servicio | Lenguaje | Puerto | Función |
|---|---|---|---|
| Autenticación | Python con FastAPI | 8001 | Registro e inicio de sesión |
| Citas | Java con Spring Boot | 8002 | Crear, listar y eliminar citas |
| Planes | Go | 8003 | Listar planes y registrar compras |

El repositorio tiene dos versiones:

## `docker-local`: en una sola computadora

Los tres servicios y un frontend en React, levantados con Docker Compose.

```bash
cd docker-local
docker compose up --build
```

El frontend queda en `http://localhost:3000`.

## `aws-ecs`: en la nube

Los mismos tres servicios preparados para AWS, con scripts que hacen el despliegue paso a paso:

1. Crear los repositorios de imágenes en ECR
2. Construir y subir las imágenes
3. Crear el clúster de ECS
4. Crear el balanceador de carga y sus grupos de destino
5. Registrar las definiciones de tareas
6. Crear los servicios en Fargate

```mermaid
flowchart LR
    U[Usuario] --> B[Balanceador de carga]
    B -->|8001| A[Autenticación - Python]
    B -->|8002| C[Citas - Java]
    B -->|8003| P[Planes - Go]
```

Antes de usarlos hay que poner la VPC, las subredes y el grupo de seguridad propios en `aws-ecs/aws/00-variables.sh`. Estos recursos generan costos en AWS.
