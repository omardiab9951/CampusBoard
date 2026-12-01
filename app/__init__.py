import os
from flask import Flask
from .database import init_db
from .routes import main

def create_app():
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(
        DATABASE_URL=os.environ.get(
            "DATABASE_URL",
            "postgresql://postgres:postgres@localhost:5432/course_notice_board",
        ),
        JSON_SORT_KEYS=False,
    )
    init_db(app)
    app.register_blueprint(main)
    return app
