from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Optional
from app.services.sign_generation_service import sign_generation_service

router = APIRouter()

class GenerationRequest(BaseModel):
    text: str
    speed: float = 1.0

class GenerationResponse(BaseModel):
    success: bool
    word: str
    found: bool
    source: str
    description: str
    keyframes: List[Dict]
    duration: int
    category: str
    message: str = ""

class WordListResponse(BaseModel):
    words: List[str]
    count: int

@router.post("/text-to-sign", response_model=GenerationResponse)
async def generate_sign_language(request: GenerationRequest):
    """
    将文字转换为手语动画
    支持的词汇：你好、谢谢、再见、对不起、请、是、不是、我、你、爱
    """
    try:
        # 调用手语生成服务
        result = await sign_generation_service.generate_sign_animation(request.text)

        if result:
            return GenerationResponse(
                success=True,
                word=result["word"],
                found=result["found"],
                source=result["source"],
                description=result["description"],
                keyframes=result["keyframes"],
                duration=result["duration"],
                category=result["category"],
                message="生成成功" if result["found"] else f"'{request.text}'暂无预设动画，使用通用手势"
            )
        else:
            raise HTTPException(status_code=500, detail="生成失败")

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"生成失败: {str(e)}")

@router.get("/supported-words", response_model=WordListResponse)
async def get_supported_words():
    """
    获取所有支持的手语词汇列表
    """
    words = sign_generation_service.get_all_words()
    return WordListResponse(
        words=words,
        count=len(words)
    )
