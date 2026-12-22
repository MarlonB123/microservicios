FROM python:3.11-slim

WORKDIR /app

# Dependencias de sistema mínimas para compilar bcrypt si no hay wheel disponible
RUN apt-get update \
    && apt-get install -y --no-install-recommends gcc \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY main.py .

# Carpeta donde vivirá la base de datos SQLite dentro del contenedor
RUN mkdir -p /app/data && chmod 777 /app/data

ENV DATA_DIR=/app/data

EXPOSE 8001

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8001"]
