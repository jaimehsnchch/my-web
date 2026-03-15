from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from typing import List
from slowapi import Limiter
from slowapi.util import get_remote_address
import logging

logger = logging.getLogger(__name__)
limiter = Limiter(key_func=get_remote_address)

# 优先使用免费服务
try:
    from app.services.free_llm_service import free_llm_service as llm_service
except Exception:
    from app.services.llm_service import llm_service

router = APIRouter()

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[ChatMessage]
    stream: bool = False

class ChatResponse(BaseModel):
    success: bool
    message: str
    response: str = ""

class ExplanationRequest(BaseModel):
    word: str

class GestureCorrectionRequest(BaseModel):
    description: str

class LearningPlanRequest(BaseModel):
    level: str = "beginner"

@router.post("/send", response_model=ChatResponse)
@limiter.limit("20/minute")
async def send_message(request: Request, body: ChatRequest):
    """发送消息给AI助手（每IP每分钟限20次）"""
    try:
        messages = [{"role": m.role, "content": m.content} for m in body.messages]
        response = await llm_service.chat(messages, stream=body.stream)
        return ChatResponse(success=True, message="消息发送成功", response=response)
    except Exception as e:
        logger.error("send_message 失败: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail="AI服务暂时不可用，请稍后重试")

@router.post("/explain")
@limiter.limit("30/minute")
async def explain_sign_language(request: Request, body: ExplanationRequest):
    """获取手语词汇解释"""
    try:
        explanation = await llm_service.get_sign_language_explanation(body.word)
        return {"success": True, "word": body.word, "explanation": explanation}
    except Exception as e:
        logger.error("explain_sign_language 失败: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail="获取解释失败，请稍后重试")

@router.post("/correct")
@limiter.limit("30/minute")
async def correct_gesture(request: Request, body: GestureCorrectionRequest):
    """纠正手语动作"""
    try:
        correction = await llm_service.correct_gesture(body.description)
        return {"success": True, "correction": correction}
    except Exception as e:
        logger.error("correct_gesture 失败: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail="获取纠正建议失败，请稍后重试")

@router.post("/learning-plan")
@limiter.limit("10/minute")
async def get_learning_plan(request: Request, body: LearningPlanRequest):
    """生成学习计划"""
    try:
        plan = await llm_service.get_learning_plan(body.level)
        return {"success": True, "level": body.level, "plan": plan}
    except Exception as e:
        logger.error("get_learning_plan 失败: %s", e, exc_info=True)
        raise HTTPException(status_code=500, detail="生成学习计划失败，请稍后重试")
