# """Run the built web app and API together for a local walkthrough."""
# import argparse
# from pathlib import Path

# from flask import send_from_directory

# from app import create_app

# DIST = Path(__file__).resolve().parents[1] / "frontend" / "dist"


# def web_app(demo=False):
#     if not (DIST / "index.html").exists():
#         raise SystemExit("Build the frontend first with npm ci and npm run build in frontend/")
#     app = create_app({"MONGODB_URI": ""} if demo else None)
#     if demo:
#         import mongomock
#         app.extensions["mongo"] = mongomock.MongoClient()
#         from demo_data import seed
#         seed(app.extensions["mongo"][app.config["MONGODB_DB"]])
#         print("Demo mode. Data is stored in memory until this process stops.")
#     elif not app.extensions["mongo"]:
#         raise SystemExit("Configure MONGODB_URI in backend/.env or use --demo for temporary data.")

#     @app.get("/")
#     def index():
#         return send_from_directory(DIST, "index.html")

#     @app.get("/assets/<path:filename>")
#     def asset(filename):
#         return send_from_directory(DIST / "assets", filename)

#     return app


# if __name__ == "__main__":
#     parser = argparse.ArgumentParser()
#     parser.add_argument("--demo", action="store_true", help="Use temporary in-memory data")
#     parser.add_argument("--host", default="127.0.0.1")
#     parser.add_argument("--port", type=int, default=3000)
#     args = parser.parse_args()
#     web_app(args.demo).run(host=args.host, port=args.port, debug=False)

"""Run the Flask API backend independently."""

import argparse
from app import create_app


def web_app():
    app = create_app()

    if not app.extensions.get("mongo"):
        raise SystemExit(
            "Configure MONGODB_URI in Render environment variables."
        )

    return app


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--host", default="0.0.0.0")
    parser.add_argument("--port", type=int, default=5000)
    args = parser.parse_args()

    web_app().run(
        host=args.host,
        port=args.port,
        debug=False
    )
