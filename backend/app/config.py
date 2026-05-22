import os
from dotenv import load_dotenv

# Load environment variables from .env file
base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
env_file = os.path.join(base_dir, ".env")
load_dotenv(env_file)

class Settings:
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/taskflow")
    SECRET_KEY: str = os.getenv("SECRET_KEY", "4fa8d9e685f0c4391b1a7d6560938fbfdb16498ec56dbda38101fb1cf6b39bfb")
    ALGORITHM: str = os.getenv("ALGORITHM", "HS256")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60"))

settings = Settings()
