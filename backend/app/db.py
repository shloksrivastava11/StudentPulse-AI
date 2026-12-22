import certifi
from pymongo import MongoClient
from pymongo.errors import PyMongoError


def init_db(app):
    """Create one shared client. It connects lazily, on first use."""
    uri = app.config["MONGODB_URI"]
    app.extensions["mongo"] = None
    if not uri:
        return
    options = {"serverSelectionTimeoutMS": 5000}
    if uri.startswith("mongodb+srv://"):
        options["tlsCAFile"] = certifi.where()
    try:
        app.extensions["mongo"] = MongoClient(uri, **options)
    except (PyMongoError, ValueError):
        app.logger.error("Invalid MONGODB_URI")
        app.extensions["mongo"] = False


def db_status(app):
    client = app.extensions["mongo"]
    if client is None:
        return "not_configured"
    if client is False:
        return "disconnected"
    try:
        client.admin.command("ping")
        return "connected"
    except PyMongoError as error:
        app.logger.error("MongoDB ping failed: %s", type(error).__name__)
        return "disconnected"
