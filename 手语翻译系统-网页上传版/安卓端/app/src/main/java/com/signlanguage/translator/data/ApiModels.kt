package com.signlanguage.translator.data

import com.google.gson.annotations.SerializedName

// 手语识别请求
data class RecognitionRequest(
    val landmarks: List<List<Float>>
)

// 手语识别响应
data class RecognitionResponse(
    val gesture: String,
    val confidence: Float
)

// 手语生成请求
data class GenerationRequest(
    val text: String
)

// 手语生成响应
data class GenerationResponse(
    val success: Boolean,
    val animation: SignAnimation?
)

data class SignAnimation(
    val word: String,
    val frames: List<Frame>
)

data class Frame(
    val landmarks: List<List<Float>>,
    val duration: Int
)

// AI对话请求
data class ChatRequest(
    val message: String,
    @SerializedName("user_id") val userId: String? = null
)

// AI对话响应
data class ChatResponse(
    val response: String
)

// 用户注册请求
data class RegisterRequest(
    val username: String,
    val password: String,
    val email: String? = null
)

// 用户登录请求
data class LoginRequest(
    val username: String,
    val password: String
)

// 认证响应
data class AuthResponse(
    @SerializedName("access_token") val accessToken: String,
    @SerializedName("token_type") val tokenType: String,
    val username: String
)

// 用户信息
data class UserProfile(
    val username: String,
    val email: String?,
    @SerializedName("created_at") val createdAt: String
)

// 学习进度
data class LearningProgress(
    val word: String,
    val proficiency: Int,
    @SerializedName("practice_count") val practiceCount: Int
)
