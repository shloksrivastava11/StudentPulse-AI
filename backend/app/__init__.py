# from flask import Flask

# from .config import Config
# from .db import init_db
# from .routes.api import api_bp
# from .routes.health import health_bp
# from .routes.exams import exams
# from .routes.management import management


# def create_app(overrides=None):
#     app = Flask(__name__)
#     app.config.from_object(Config)
#     app.config.update(overrides or {})
#     init_db(app)
#     app.register_blueprint(exams)
#     app.register_blueprint(management)
#     app.register_blueprint(health_bp, url_prefix="/api")
#     app.register_blueprint(api_bp, url_prefix="/api")
#     return app
# from flask import Flask
# from flask_cors import CORS

# from .config import Config
# from .db import init_db
# from .routes.api import api_bp
# from .routes.health import health_bp
# from .routes.exams import exams
# from .routes.management import management


# def create_app(overrides=None):
#     app = Flask(__name__)
#     app.config.from_object(Config)
#     app.config.update(overrides or {})

#     # Allow frontend applications to access the API
#     CORS(
#         app,
#         resources={
#             r"/api/*": {
#                 "origins": [
#                     "https://shloksrivastava11.github.io",
#                     "https://studentpulse-ai-ten.vercel.app"
#                 ]
#             }
#         },
#         supports_credentials=True
#     )

#     init_db(app)

    # app.register_blueprint(exams)
    # app.register_blueprint(management)
    # app.register_blueprint(health_bp, url_prefix="/api")
    # app.register_blueprint(api_bp, url_prefix="/api")

    # return app

from flask import Flask
from flask_cors import CORS

from .config import Config
from .db import init_db
from .routes.api import api_bp
from .routes.health import health_bp
from .routes.exams import exams
from .routes.management import management


def create_app(overrides=None):
    app = Flask(__name__)

    app.config.from_object(Config)
    app.config.update(overrides or {})

    # Allow GitHub Pages and Vercel frontends
    CORS(
        app,
        resources={
            r"/*": {
                "origins": [
                    "https://shloksrivastava11.github.io",
                    "https://studentpulse-ai-ten.vercel.app",
                    "https://student-pulse-ai-git-main-shlok-a398.vercel.app"
                ]
            }
        },
        supports_credentials=True,
        allow_headers=["Content-Type", "Authorization"],
        methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]
    )

    # Initialize MongoDB
    init_db(app)

    # Register application routes
    app.register_blueprint(exams)
    app.register_blueprint(management)
    app.register_blueprint(health_bp, url_prefix="/api")
    app.register_blueprint(api_bp, url_prefix="/api")

    return app
