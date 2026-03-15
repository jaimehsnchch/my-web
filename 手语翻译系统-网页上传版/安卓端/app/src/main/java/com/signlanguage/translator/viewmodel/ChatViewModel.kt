package com.signlanguage.translator.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.signlanguage.translator.data.ApiService
import com.signlanguage.translator.data.ChatRequest
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

data class ChatMessage(
    val text: String,
    val isUser: Boolean,
    val timestamp: Long = System.currentTimeMillis()
)

data class ChatState(
    val messages: List<ChatMessage> = emptyList(),
    val inputText: String = "",
    val isSending: Boolean = false,
    val error: String? = null
)

class ChatViewModel : ViewModel() {

    private val apiService = ApiService.create()
    private val _state = MutableStateFlow(ChatState())
    val state: StateFlow<ChatState> = _state

    fun updateInputText(text: String) {
        _state.value = _state.value.copy(inputText = text)
    }

    fun sendMessage() {
        val text = _state.value.inputText.trim()
        if (text.isEmpty()) return

        val userMessage = ChatMessage(text, isUser = true)
        _state.value = _state.value.copy(
            messages = _state.value.messages + userMessage,
            inputText = "",
            isSending = true,
            error = null
        )

        viewModelScope.launch {
            try {
                val response = apiService.sendChatMessage(ChatRequest(text))
                val aiMessage = ChatMessage(response.response, isUser = false)
                _state.value = _state.value.copy(
                    messages = _state.value.messages + aiMessage,
                    isSending = false
                )
            } catch (e: Exception) {
                _state.value = _state.value.copy(
                    error = "发送失败: ${e.message}",
                    isSending = false
                )
            }
        }
    }
}
