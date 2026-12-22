# Etapa 1: build
FROM golang:1.25-alpine AS builder

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY main.go ./

# modernc.org/sqlite es 100% Go (sin CGO), por lo que el binario se compila
# de forma totalmente estatica sin necesitar gcc ni libs nativas de sqlite.
ENV CGO_ENABLED=0
RUN go build -o /app/ms-go .

# Etapa 2: imagen final minima
FROM alpine:latest

WORKDIR /app

COPY --from=builder /app/ms-go /app/ms-go

RUN mkdir -p /app/data

EXPOSE 8003

CMD ["/app/ms-go"]
