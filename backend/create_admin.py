from getpass import getpass

from werkzeug.security import generate_password_hash

from app import create_app

app = create_app()
client = app.extensions["mongo"]
if not client:
    raise SystemExit("Set MONGODB_URI in .env first")
email = input("Admin email: ").strip().lower()
password = getpass("Password (8+ characters): ").strip()
if "@" not in email or len(password) < 8:
    raise SystemExit("Invalid email or password")
users = client[app.config["MONGODB_DB"]].users
if users.find_one({"email": email}):
    raise SystemExit("This email is already registered")
users.insert_one({"name": "Admin", "email": email, "role": "admin",
                  "password": generate_password_hash(password), "profile": {}})
print("Admin created")
