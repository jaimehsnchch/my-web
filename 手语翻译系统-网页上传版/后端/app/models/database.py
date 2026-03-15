# -*- coding: utf-8 -*-
"""
数据库模型定义
使用SQLAlchemy ORM
"""
from sqlalchemy import Column, Integer, String, DateTime, Float, ForeignKey, Text, Boolean
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import relationship
from datetime import datetime
from passlib.context import CryptContext

Base = declarative_base()
_pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class User(Base):
    """用户表"""
    __tablename__ = 'users'

    id = Column(Integer, primary_key=True, autoincrement=True)
    username = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(100), unique=True, nullable=False, index=True)
    password_hash = Column(String(128), nullable=False)
    nickname = Column(String(50))
    avatar_url = Column(String(255))
    created_at = Column(DateTime, default=datetime.utcnow)
    last_login = Column(DateTime)
    is_active = Column(Boolean, default=True)

    # 关系
    learning_progress = relationship("LearningProgress", back_populates="user", cascade="all, delete-orphan")
    practice_records = relationship("PracticeRecord", back_populates="user", cascade="all, delete-orphan")

    def set_password(self, password: str):
        """设置密码（bcrypt 加密存储）"""
        self.password_hash = _pwd_context.hash(password)

    def check_password(self, password: str) -> bool:
        """验证密码"""
        try:
            return _pwd_context.verify(password, self.password_hash)
        except Exception:
            return False

    def to_dict(self):
        """转换为字典"""
        return {
            'id': self.id,
            'username': self.username,
            'email': self.email,
            'nickname': self.nickname,
            'avatar_url': self.avatar_url,
            'created_at': self.created_at.isoformat() if self.created_at else None,
            'last_login': self.last_login.isoformat() if self.last_login else None,
        }


class LearningProgress(Base):
    """学习进度表"""
    __tablename__ = 'learning_progress'

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False, index=True)
    word = Column(String(50), nullable=False)
    category = Column(String(50))
    mastery_level = Column(Integer, default=0)  # 0-100
    practice_count = Column(Integer, default=0)
    last_practiced = Column(DateTime)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # 关系
    user = relationship("User", back_populates="learning_progress")

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'word': self.word,
            'category': self.category,
            'mastery_level': self.mastery_level,
            'practice_count': self.practice_count,
            'last_practiced': self.last_practiced.isoformat() if self.last_practiced else None,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class PracticeRecord(Base):
    """练习记录表"""
    __tablename__ = 'practice_records'

    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(Integer, ForeignKey('users.id'), nullable=False, index=True)
    word = Column(String(50), nullable=False)
    practice_type = Column(String(20))  # recognition, generation
    accuracy = Column(Float)  # 0-1
    duration = Column(Integer)  # 秒
    notes = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

    # 关系
    user = relationship("User", back_populates="practice_records")

    def to_dict(self):
        return {
            'id': self.id,
            'user_id': self.user_id,
            'word': self.word,
            'practice_type': self.practice_type,
            'accuracy': self.accuracy,
            'duration': self.duration,
            'notes': self.notes,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }


class SignVocabulary(Base):
    """手语词汇表"""
    __tablename__ = 'sign_vocabulary'

    id = Column(Integer, primary_key=True, autoincrement=True)
    word = Column(String(50), unique=True, nullable=False, index=True)
    category = Column(String(50), index=True)
    difficulty = Column(Integer, default=1)  # 1-5
    description = Column(Text)
    video_url = Column(String(255))
    animation_data = Column(Text)  # JSON格式的动画数据
    usage_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'word': self.word,
            'category': self.category,
            'difficulty': self.difficulty,
            'description': self.description,
            'video_url': self.video_url,
            'usage_count': self.usage_count,
            'created_at': self.created_at.isoformat() if self.created_at else None,
        }
