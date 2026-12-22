# Etapa 1: Build
FROM golang:1.22-alpine AS build
WORKDIR /app
COPY go.mod main.go ./
RUN GONOSUMCHECK=* GOFLAGS=-mod=mod go mod tidy && go build -o plans-service .

# Etapa 2: Runtime
FROM alpine:latest
WORKDIR /app
COPY --from=build /app/plans-service .
EXPOSE 8003
CMD ["./plans-service"]
