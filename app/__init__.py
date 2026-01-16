from flask import Flask
from flask_sqlalchemy import SQLAlchemy
from app.config import Config

db = SQLAlchemy()

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)

    # Enable CORS
    from flask_cors import CORS
    CORS(app)

    with app.app_context():
        from app import models
        db.create_all()

    # Register Blueprint
    from app.routes import main
    app.register_blueprint(main)

    return app
