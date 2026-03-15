package com.signlanguage.translator.data

import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import retrofit2.http.*
import java.util.concurrent.TimeUnit

interface ApiService {

    @POST("api/recognition/recognize")
    suspend fun recognizeGesture(@Body request: RecognitionRequest): RecognitionResponse

    @POST("api/generation/generate")
    suspend fun generateSign(@Body request: GenerationRequest): GenerationResponse

    @POST("api/chat/message")
    suspend fun sendChatMessage(@Body request: ChatRequest): ChatResponse

    @POST("api/user/register")
    suspend fun register(@Body request: RegisterRequest): AuthResponse

    @POST("api/user/login")
    suspend fun login(@Body request: LoginRequest): AuthResponse

    @GET("api/user/profile")
    suspend fun getProfile(@Header("Authorization") token: String): UserProfile

    @GET("api/user/progress")
    suspend fun getLearningProgress(@Header("Authorization") token: String): List<LearningProgress>

    companion object {
        private const val BASE_URL = "http://10.0.2.2:8000/" // Android模拟器访问本机

        fun create(): ApiService {
            val logging = HttpLoggingInterceptor().apply {
                level = HttpLoggingInterceptor.Level.BODY
            }

            val client = OkHttpClient.Builder()
                .addInterceptor(logging)
                .connectTimeout(30, TimeUnit.SECONDS)
                .readTimeout(30, TimeUnit.SECONDS)
                .writeTimeout(30, TimeUnit.SECONDS)
                .build()

            val retrofit = Retrofit.Builder()
                .baseUrl(BASE_URL)
                .client(client)
                .addConverterFactory(GsonConverterFactory.create())
                .build()

            return retrofit.create(ApiService::class.java)
        }
    }
}
