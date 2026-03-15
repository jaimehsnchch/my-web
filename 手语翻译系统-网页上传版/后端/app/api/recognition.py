# -*- coding: utf-8 -*-
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from datetime import datetime

from app.services.improved_recognition import improved_recognizer

router = APIRouter()

class RecognitionRequest(BaseModel):
    landmarks: List[List[float]]
    handedness: str = "Right"

@router.post("/static")
async def recognize_static(request: RecognitionRequest):
    """
    识别静态手势
    改进版：更高的准确率和更多手势支持
    """
    try:
        if len(request.landmarks) != 21:
            raise HTTPException(status_code=400, detail="关键点数量必须为21个")

        # 使用改进的识别器
        text, confidence = improved_recognizer.recognize_static_gesture(request.landmarks)

        return {
            "success": True,
            "text": text,
            "confidence": confidence,
            "handedness": request.handedness,
            "timestamp": int(datetime.now().timestamp() * 1000)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"识别失败: {str(e)}")

@router.post("/sequence")
async def recognize_sequence(request: RecognitionRequest):
    """
    识别动态手语序列
    改进版：支持更复杂的动态手势
    """
    try:
        if len(request.landmarks) != 21:
            raise HTTPException(status_code=400, detail="关键点数量必须为21个")

        # 添加到序列缓冲区
        improved_recognizer.add_to_sequence(request.landmarks)

        # 尝试识别动态手势
        text, confidence = improved_recognizer.recognize_dynamic_gesture()

        return {
            "success": True,
            "text": text if text else "",
            "confidence": confidence,
            "buffer_size": len(improved_recognizer.landmark_buffer),
            "handedness": request.handedness,
            "timestamp": int(datetime.now().timestamp() * 1000)
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"识别失败: {str(e)}")

@router.post("/clear")
async def clear_buffer():
    """清空识别缓冲区"""
    try:
        improved_recognizer.clear_buffer()
        return {
            "success": True,
            "message": "缓冲区已清空"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/vocabulary")
async def get_vocabulary():
    """获取支持的手语词汇列表"""
    gestures = improved_recognizer.get_supported_gestures()
    return {
        "success": True,
        "count": len(gestures),
        "gestures": gestures,
        "categories": {
            "static": [g for g, v in improved_recognizer.sign_vocabulary.items() if v["type"] == "static"],
            "dynamic": [g for g, v in improved_recognizer.sign_vocabulary.items() if v["type"] == "dynamic"]
        }
    }

@router.get("/stats")
async def get_recognition_stats():
    """获取识别统计信息"""
    return {
        "success": True,
        "stats": {
            "total_gestures": len(improved_recognizer.sign_vocabulary),
            "static_gestures": len([v for v in improved_recognizer.sign_vocabulary.values() if v["type"] == "static"]),
            "dynamic_gestures": len([v for v in improved_recognizer.sign_vocabulary.values() if v["type"] == "dynamic"]),
            "buffer_size": len(improved_recognizer.landmark_buffer),
            "max_buffer_size": improved_recognizer.sequence_length
        }
    }
