package com.signlanguage.translator.viewmodel

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.signlanguage.translator.data.ApiService
import com.signlanguage.translator.data.GenerationRequest
import com.signlanguage.translator.data.SignAnimation
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

data class GenerationState(
    val inputText: String = "",
    val isGenerating: Boolean = false,
    val animation: SignAnimation? = null,
    val error: String? = null
)

class GenerationViewModel : ViewModel() {

    private val apiService = ApiService.create()
    private val _state = MutableStateFlow(GenerationState())
    val state: StateFlow<GenerationState> = _state

    fun updateInputText(text: String) {
        _state.value = _state.value.copy(inputText = text)
    }

    fun generateSign() {
        val text = _state.value.inputText.trim()
        if (text.isEmpty()) {
            _state.value = _state.value.copy(error = "请输入要生成的文字")
            return
        }

        viewModelScope.launch {
            _state.value = _state.value.copy(isGenerating = true, error = null)
            try {
                val response = apiService.generateSign(GenerationRequest(text))
                if (response.success && response.animation != null) {
                    _state.value = _state.value.copy(
                        animation = response.animation,
                        isGenerating = false
                    )
                } else {
                    _state.value = _state.value.copy(
                        error = "生成失败",
                        isGenerating = false
                    )
                }
            } catch (e: Exception) {
                _state.value = _state.value.copy(
                    error = "生成失败: ${e.message}",
                    isGenerating = false
                )
            }
        }
    }
}
