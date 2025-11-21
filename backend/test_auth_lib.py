from auth import get_password_hash, verify_password, create_access_token

print("Testing hashing...")
try:
    hash = get_password_hash("secret")
    print(f"Hash: {hash}")
    print(f"Verify: {verify_password('secret', hash)}")
except Exception as e:
    print(f"Hashing failed: {e}")

print("Testing token...")
try:
    token = create_access_token({"sub": "user"})
    print(f"Token: {token}")
except Exception as e:
    print(f"Token failed: {e}")
