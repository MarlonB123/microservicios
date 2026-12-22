"""
Microservicio de autenticación básica (registro y login).

Endpoints:
- POST /register : crea un nuevo usuario.
- POST /login     : valida credenciales.
- GET  /health    : healthcheck simple.
"""

import os
from contextlib import asynccontextmanager
from typing import Optional

from fastapi import FastAPI, HTTPException, status
from passlib.context import CryptContext
from pydantic import EmailStr, field_validator
from sqlmodel import Field, Session, SQLModel, create_engine, select

# ---------------------------------------------------------------------------
# Configuración de base de datos
# ---------------------------------------------------------------------------

DATA_DIR = os.getenv("DATA_DIR", "/app/data")
os.makedirs(DATA_DIR, exist_ok=True)

DB_PATH = os.path.join(DATA_DIR, "db.sqlite3")
DATABASE_URL = f"sqlite:///{DB_PATH}"

# check_same_thread=False es necesario porque FastAPI puede usar varios
# threads para atender peticiones con un engine SQLite compartido.
engine = create_engine(DATABASE_URL, echo=False, connect_args={"check_same_thread": False})

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


# ---------------------------------------------------------------------------
# Modelos
# ---------------------------------------------------------------------------

class User(SQLModel, table=True):
    """Modelo de tabla: usuario almacenado en la base de datos."""

    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(index=True, unique=True, nullable=False)
    email: str = Field(index=True, unique=True, nullable=False)
    hashed_password: str = Field(nullable=False)


class UserRegister(SQLModel):
    """Payload de entrada para /register."""

    username: str
    email: EmailStr
    password: str

    @field_validator("username")
    @classmethod
    def username_not_blank(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 3:
            raise ValueError("El username debe tener al menos 3 caracteres")
        return v

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError("El password debe tener al menos 8 caracteres")
        return v


class UserLogin(SQLModel):
    """Payload de entrada para /login. Acepta username o email en 'username'."""

    username: str
    password: str


class UserPublic(SQLModel):
    """Datos públicos del usuario (sin password)."""

    id: int
    username: str
    email: str


# ---------------------------------------------------------------------------
# Utilidades
# ---------------------------------------------------------------------------

def hash_password(password: str) -> str:
    return pwd_context.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    return pwd_context.verify(password, hashed_password)


def create_db_and_tables() -> None:
    SQLModel.metadata.create_all(engine)


def get_session() -> Session:
    return Session(engine)


# ---------------------------------------------------------------------------
# App FastAPI
# ---------------------------------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(title="ms-fastapi-auth", lifespan=lifespan)


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/register", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
def register(payload: UserRegister):
    with get_session() as session:
        existing = session.exec(
            select(User).where(
                (User.username == payload.username) | (User.email == payload.email)
            )
        ).first()

        if existing is not None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="El username o el email ya están registrados",
            )

        user = User(
            username=payload.username,
            email=payload.email,
            hashed_password=hash_password(payload.password),
        )
        session.add(user)
        session.commit()
        session.refresh(user)

        return UserPublic(id=user.id, username=user.username, email=user.email)


@app.post("/login", response_model=UserPublic)
def login(payload: UserLogin):
    with get_session() as session:
        user = session.exec(
            select(User).where(
                (User.username == payload.username) | (User.email == payload.username)
            )
        ).first()

        if user is None or not verify_password(payload.password, user.hashed_password):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Username/email o password incorrectos",
            )

        return UserPublic(id=user.id, username=user.username, email=user.email)
