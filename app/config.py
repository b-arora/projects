import os

class Config:
    # Use absolute path for sqlite db to avoid issues
    basedir = os.path.abspath(os.path.dirname(__file__))
    SQLALCHEMY_DATABASE_URI = 'sqlite:///' + os.path.join(basedir, '../mess.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
