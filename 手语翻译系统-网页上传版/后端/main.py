from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded
from dotenv import load_dotenv
import os

# 加载环境变量
load_dotenv()

# 速率限制器（按 IP）
limiter = Limiter(key_func=get_remote_address)

# 创建FastAPI应用
app = FastAPI(
    title="手语翻译系统 API",
    description="提供手语识别、生成和AI对话功能的后端服务",
    version="1.0.0"
)
app.state.limiter = limiter
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

# 配置CORS
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

# 导入路由
from app.api import recognition, generation, chat, user

app.include_router(recognition.router, prefix="/api/recognition", tags=["手语识别"])
app.include_router(generation.router, prefix="/api/generation", tags=["手语生成"])
app.include_router(chat.router, prefix="/api/chat", tags=["AI对话"])
app.include_router(user.router, prefix="/api/user", tags=["用户"])

@app.get("/")
async def root():
    return {
        "message": "手语翻译系统 API",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    reload = os.getenv("ENV", "production") == "development"
    uvicorn.run("main:app", host=host, port=port, reload=reload)
