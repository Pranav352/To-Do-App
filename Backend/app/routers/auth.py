from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, EmailStr
from typing import Optional
import uuid

router = APIRouter(
    tags=["auth"],
    responses={404: {"description": "Not found"}},
)

class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class User(BaseModel):
    id: str
    username: str
    email: EmailStr

class Token(BaseModel):
    access_token: str
    token_type: str

# Mock database
users_db = {}

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(user: UserRegister):
    if user.email in users_db:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    users_db[user.email] = {
        "id": user_id,
        "username": user.username,
        "email": user.email,
        "password": user.password # In real app, hash this!
    }
    return {"message": "User registered successfully"}

@router.post("/login", response_model=Token)
async def login(user_credentials: UserLogin):
    user = users_db.get(user_credentials.email)
    if not user or user["password"] != user_credentials.password:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Mock token
    return {"access_token": f"mock-token-{user['id']}", "token_type": "bearer"}

@router.get("/me", response_model=User)
async def get_me():
    # In real app, get user from token
    # For now, return a mock user or the first one
    if not users_db:
        raise HTTPException(status_code=401, detail="Not authenticated")
    
    first_user = list(users_db.values())[0]
    return {
        "id": first_user["id"],
        "username": first_user["username"],
        "email": first_user["email"]
    }
