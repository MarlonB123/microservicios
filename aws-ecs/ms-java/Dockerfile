# ---------- Etapa 1: build ----------
FROM maven:3.9-eclipse-temurin-17 AS build

WORKDIR /build

COPY pom.xml .
COPY src ./src

RUN mvn clean package -DskipTests

# ---------- Etapa 2: runtime ----------
FROM eclipse-temurin:17-jre-jammy

WORKDIR /app

# Carpeta para la base de datos SQLite con permisos de escritura
RUN mkdir -p /app/data && chmod -R 777 /app/data

COPY --from=build /build/target/ms-citas.jar /app/ms-citas.jar

EXPOSE 8002

CMD ["java", "-jar", "/app/ms-citas.jar"]
