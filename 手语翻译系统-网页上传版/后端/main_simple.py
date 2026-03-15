from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os

# 加载环境变量
load_dotenv()

# 创建FastAPI应用
app = FastAPI(
    title="手语翻译系统 API",
    description="手语生成和AI对话功能",
    version="1.0.0"
)

# 配置CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 允许所有来源
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 导入路由
from app.api import chat, generation, user, recognition

app.include_router(chat.router, prefix="/api/chat", tags=["AI对话"])
app.include_router(generation.router, prefix="/api/generation", tags=["手语生成"])
app.include_router(user.router, prefix="/api/user", tags=["用户系统"])
app.include_router(recognition.router, prefix="/api/recognition", tags=["手语识别"])

@app.get("/")
async def root():
    return {
        "message": "手语翻译系统 API",
        "version": "1.0.0",
        "status": "running",
        "features": ["手语生成", "AI对话"]
    }

@app.get("/health")
async def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    import sys
    import io

    # 设置UTF-8编码
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

    host = os.getenv("HOST", "0.0.0.0")
    port = int(os.getenv("PORT", 8000))
    print("\n" + "="*50)
    print("  手语翻译系统后端服务")
    print("="*50)
    print(f"服务地址: http://{host}:{port}")
    print(f"API文档: http://{host}:{port}/docs")
    print(f"功能: 手语生成(10个词汇) + AI对话")
    print("="*50 + "\n")
    uvicorn.run("main_simple:app", host=host, port=port, reload=True)
