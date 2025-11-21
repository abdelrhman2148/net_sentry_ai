from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
import base64
import os
from typing import Optional
from database import get_db, User
from sqlalchemy.orm import Session
from auth import get_current_user

router = APIRouter()

# Simplified WebAuthn implementation (production would use webauthn library)
class WebAuthnRegisterRequest(BaseModel):
    credential_id: str
    public_key: str
    
class WebAuthnAuthRequest(BaseModel):
    credential_id: str
    signature: str
    challenge: str

# Store challenges temporarily (production: use Redis with TTL)
active_challenges = {}

@router.post("/webauthn/register-challenge")
async def register_challenge(current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    """Generate a challenge for WebAuthn registration"""
    challenge = base64.urlsafe_b64encode(os.urandom(32)).decode('utf-8')
    active_challenges[current_user] = challenge
    
    return {
        "challenge": challenge,
        "rp": {"name": "NetSentry AI", "id": "localhost"},
        "user": {
            "id": current_user,
            "name": current_user,
            "displayName": current_user
        },
        "pubKeyCredParams": [{"type": "public-key", "alg": -7}],
        "timeout": 60000,
        "attestation": "none"
    }

@router.post("/webauthn/register")
async def register_webauthn(
    request: WebAuthnRegisterRequest,
    current_user: str = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Register a WebAuthn credential"""
    user = db.query(User).filter(User.username == current_user).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # In production: verify attestation, store credential properly
    # For now, we simply store the credential ID
    user.webauthn_credential = request.credential_id
    db.commit()
    
    return {"status": "registered", "credential_id": request.credential_id}

@router.post("/webauthn/auth-challenge")
async def auth_challenge(username: str):
    """Generate a challenge for WebAuthn authentication"""
    challenge = base64.urlsafe_b64encode(os.urandom(32)).decode('utf-8')
    active_challenges[username] = challenge
    
    return {
        "challenge": challenge,
        "timeout": 60000,
        "rpId": "localhost",
        "allowCredentials": []  # In production: fetch user's registered credentials
    }

@router.post("/webauthn/auth")
async def authenticate_webauthn(request: WebAuthnAuthRequest, db: Session = Depends(get_db)):
    """Authenticate using WebAuthn"""
    # In production: verify signature against stored public key
    # For this demo, we'll do basic validation
    
    if request.challenge not in active_challenges.values():
        raise HTTPException(status_code=401, detail="Invalid challenge")
    
    # Clean up used challenge
    for user, challenge in list(active_challenges.items()):
        if challenge == request.challenge:
            del active_challenges[user]
            return {"status": "authenticated", "username": user}
    
    raise HTTPException(status_code=401, detail="Authentication failed")

@router.get("/webauthn/status")
async def webauthn_status(current_user: str = Depends(get_current_user), db: Session = Depends(get_db)):
    """Check if user has WebAuthn enabled"""
    user = db.query(User).filter(User.username == current_user).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    return {
        "enabled": bool(user.webauthn_credential),
        "credential_id": user.webauthn_credential if user.webauthn_credential else None
    }
