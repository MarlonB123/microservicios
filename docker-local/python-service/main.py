from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Field, Session, SQLModel, create_engine, select
from typing import Optional
import bcrypt

app = FastAPI(title="User Auth Service")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

DATABASE_URL = "sqlite:///./users.db"
engine = create_engine(DATABASE_URL)


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    username: str = Field(index=True, unique=True)
    email: str = Field(index=True, unique=True)
    password_hash: str


class UserRegister(SQLModel):
    username: str
    email: str
    password: str


class UserLogin(SQLModel):
    username: str
    password: str


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()


def verify_password(password: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(password.encode(), hashed.encode())
    except ValueError:
        return False


@app.on_event("startup")
def on_startup():
    SQLModel.metadata.create_all(engine)


@app.get("/health")
def health():
    return {"status": "ok", "service": "python-auth"}


@app.post("/register", status_code=201)
def register(user: UserRegister):
    with Session(engine) as session:
        existing = session.exec(
            select(User).where(User.username == user.username)
        ).first()
        if existing:
            raise HTTPException(status_code=400, detail="El usuario ya existe")

        email_exists = session.exec(
            select(User).where(User.email == user.email)
        ).first()
        if email_exists:
            raise HTTPException(status_code=400, detail="El email ya está registrado")

        db_user = User(
            username=user.username,
            email=user.email,
            password_hash=hash_password(user.password),
        )
        session.add(db_user)
        session.commit()
        session.refresh(db_user)
        return {"message": "Usuario registrado exitosamente", "id": db_user.id, "username": db_user.username}


@app.post("/login")
def login(credentials: UserLogin):
    with Session(engine) as session:
        user = session.exec(
            select(User).where(User.username == credentials.username)
        ).first()
        if not user or not verify_password(credentials.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Credenciales inválidas")
        return {
            "message": "Login exitoso",
            "username": user.username,
            "email": user.email,
            "id": user.id,
        }


@app.get("/users")
def list_users():
    with Session(engine) as session:
        users = session.exec(select(User)).all()
        return [{"id": u.id, "username": u.username, "email": u.email} for u in users]
