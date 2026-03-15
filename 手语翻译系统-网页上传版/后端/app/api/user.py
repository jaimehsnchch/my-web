# -*- coding: utf-8 -*-
from fastapi import APIRouter, Depends, HTTPException, Header
from pydantic import BaseModel, EmailStr, field_validator
from sqlalchemy.orm import Session
from typing import Optional
from datetime import datetime

from app.models.db_session import get_db
from app.models.database import User, LearningProgress, PracticeRecord
from app.services.auth_service import auth_service

router = APIRouter()

# ========== 请求/响应模型 ==========

class RegisterRequest(BaseModel):
    username: str
    email: EmailStr
    password: str
    nickname: Optional[str] = None

    @field_validator('username')
    @classmethod
    def username_valid(cls, v: str) -> str:
        v = v.strip()
        if len(v) < 2 or len(v) > 30:
            raise ValueError('用户名长度须在 2-30 个字符之间')
        if not v.replace('_', '').replace('-', '').isalnum():
            raise ValueError('用户名只能包含字母、数字、下划线和连字符')
        return v

    @field_validator('password')
    @classmethod
    def password_valid(cls, v: str) -> str:
        if len(v) < 8:
            raise ValueError('密码长度不能少于 8 个字符')
        if len(v) > 128:
            raise ValueError('密码长度不能超过 128 个字符')
        return v

    @field_validator('nickname')
    @classmethod
    def nickname_valid(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and len(v.strip()) > 30:
            raise ValueError('昵称长度不能超过 30 个字符')
        return v.strip() if v else v

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    success: bool
    token: str
    user: dict
    message: str

class UserProfileResponse(BaseModel):
    user: dict
    stats: dict

class ProgressUpdateRequest(BaseModel):
    word: str
    mastery_level: int
    practice_count: int

class PracticeRecordRequest(BaseModel):
    word: str
    practice_type: str
    accuracy: float
    duration: int
    notes: Optional[str] = None

# ========== 辅助函数 ==========

def get_current_user(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)) -> User:
    """获取当前登录用户"""
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="未登录")

    token = authorization.replace("Bearer ", "")
    user_id = auth_service.get_current_user_id(token)

    if not user_id:
        raise HTTPException(status_code=401, detail="令牌无效或已过期")

    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="用户不存在")

    return user

# ========== API接口 ==========

@router.post("/register", response_model=LoginResponse)
async def register(request: RegisterRequest, db: Session = Depends(get_db)):
    """用户注册"""
    # 检查用户名是否已存在
    existing_user = db.query(User).filter(User.username == request.username).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="用户名已存在")

    # 检查邮箱是否已存在
    existing_email = db.query(User).filter(User.email == request.email).first()
    if existing_email:
        raise HTTPException(status_code=400, detail="邮箱已被注册")

    # 创建新用户
    user = User(
        username=request.username,
        email=request.email,
        nickname=request.nickname or request.username
    )
    user.set_password(request.password)

    db.add(user)
    db.commit()
    db.refresh(user)

    # 生成令牌
    token = auth_service.create_access_token(user.id, user.username)

    return LoginResponse(
        success=True,
        token=token,
        user=user.to_dict(),
        message="注册成功"
    )

@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest, db: Session = Depends(get_db)):
    """用户登录"""
    # 查找用户
    user = db.query(User).filter(User.username == request.username).first()
    if not user:
        raise HTTPException(status_code=401, detail="用户名或密码错误")

    # 验证密码
    if not user.check_password(request.password):
        raise HTTPException(status_code=401, detail="用户名或密码错误")

    # 更新最后登录时间
    user.last_login = datetime.utcnow()
    db.commit()

    # 生成令牌
    token = auth_service.create_access_token(user.id, user.username)

    return LoginResponse(
        success=True,
        token=token,
        user=user.to_dict(),
        message="登录成功"
    )

@router.get("/profile", response_model=UserProfileResponse)
async def get_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """获取用户信息和学习统计"""
    # 获取学习进度
    progress_list = db.query(LearningProgress).filter(
        LearningProgress.user_id == current_user.id
    ).all()

    # 获取练习记录
    practice_records = db.query(PracticeRecord).filter(
        PracticeRecord.user_id == current_user.id
    ).all()

    # 计算统计数据
    total_words = len(progress_list)
    mastered_words = len([p for p in progress_list if p.mastery_level >= 80])
    total_practice = sum(p.practice_count for p in progress_list)
    avg_accuracy = sum(r.accuracy for r in practice_records) / len(practice_records) if practice_records else 0

    stats = {
        "total_words": total_words,
        "mastered_words": mastered_words,
        "total_practice": total_practice,
        "avg_accuracy": round(avg_accuracy * 100, 1),
        "practice_days": len(set(r.created_at.date() for r in practice_records)) if practice_records else 0
    }

    return UserProfileResponse(
        user=current_user.to_dict(),
        stats=stats
    )

@router.get("/progress")
async def get_learning_progress(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """获取学习进度列表"""
    progress_list = db.query(LearningProgress).filter(
        LearningProgress.user_id == current_user.id
    ).order_by(LearningProgress.updated_at.desc()).all()

    return {
        "success": True,
        "data": [p.to_dict() for p in progress_list]
    }

@router.post("/progress")
async def update_progress(
    request: ProgressUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """更新学习进度"""
    # 查找或创建进度记录
    progress = db.query(LearningProgress).filter(
        LearningProgress.user_id == current_user.id,
        LearningProgress.word == request.word
    ).first()

    if progress:
        progress.mastery_level = request.mastery_level
        progress.practice_count = request.practice_count
        progress.last_practiced = datetime.utcnow()
        progress.updated_at = datetime.utcnow()
    else:
        progress = LearningProgress(
            user_id=current_user.id,
            word=request.word,
            mastery_level=request.mastery_level,
            practice_count=request.practice_count,
            last_practiced=datetime.utcnow()
        )
        db.add(progress)

    db.commit()
    db.refresh(progress)

    return {
        "success": True,
        "message": "进度更新成功",
        "data": progress.to_dict()
    }

@router.post("/practice")
async def add_practice_record(
    request: PracticeRecordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """添加练习记录"""
    record = PracticeRecord(
        user_id=current_user.id,
        word=request.word,
        practice_type=request.practice_type,
        accuracy=request.accuracy,
        duration=request.duration,
        notes=request.notes
    )

    db.add(record)
    db.commit()
    db.refresh(record)

    return {
        "success": True,
        "message": "练习记录已保存",
        "data": record.to_dict()
    }

@router.get("/practice/history")
async def get_practice_history(
    limit: int = 50,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """获取练习历史"""
    records = db.query(PracticeRecord).filter(
        PracticeRecord.user_id == current_user.id
    ).order_by(PracticeRecord.created_at.desc()).limit(limit).all()

    return {
        "success": True,
        "data": [r.to_dict() for r in records]
    }

@router.get("/stats")
async def get_user_stats(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """获取用户统计数据"""
    # 学习进度统计
    progress_list = db.query(LearningProgress).filter(
        LearningProgress.user_id == current_user.id
    ).all()

    # 练习记录统计
    practice_records = db.query(PracticeRecord).filter(
        PracticeRecord.user_id == current_user.id
    ).all()

    # 按类别统计
    category_stats = {}
    for p in progress_list:
        if p.category:
            if p.category not in category_stats:
                category_stats[p.category] = {"total": 0, "mastered": 0}
            category_stats[p.category]["total"] += 1
            if p.mastery_level >= 80:
                category_stats[p.category]["mastered"] += 1

    # 最近7天练习统计
    from datetime import timedelta
    seven_days_ago = datetime.utcnow() - timedelta(days=7)
    recent_practice = [r for r in practice_records if r.created_at >= seven_days_ago]

    return {
        "success": True,
        "data": {
            "total_words": len(progress_list),
            "mastered_words": len([p for p in progress_list if p.mastery_level >= 80]),
            "total_practice": sum(p.practice_count for p in progress_list),
            "avg_accuracy": round(sum(r.accuracy for r in practice_records) / len(practice_records) * 100, 1) if practice_records else 0,
            "practice_days": len(set(r.created_at.date() for r in practice_records)) if practice_records else 0,
            "recent_practice_count": len(recent_practice),
            "category_stats": category_stats
        }
    }
