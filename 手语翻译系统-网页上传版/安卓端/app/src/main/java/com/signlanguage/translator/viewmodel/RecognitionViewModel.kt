package com.signlanguage.translator.viewmodel

import android.graphics.Bitmap
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.signlanguage.translator.data.ApiService
import com.signlanguage.translator.data.RecognitionRequest
import com.signlanguage.translator.ml.HandGestureDetector
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

data class RecognitionState(
    val isDetecting: Boolean = false,
    val detectedGesture: String = "",
    val confidence: Float = 0f,
    val error: String? = null
)

class RecognitionViewModel : ViewModel() {

    private val apiService = ApiService.create()
    private val _state = MutableStateFlow(RecognitionState())
    val state: StateFlow<RecognitionState> = _state

    private var gestureDetector: HandGestureDetector? = null

    fun initDetector(detector: HandGestureDetector) {
        gestureDetector = detector
        detector.setDetectionListener { landmarks ->
            recognizeGesture(landmarks)
        }
    }

    fun startDetection() {
        _state.value = _state.value.copy(isDetecting = true, error = null)
    }

    fun stopDetection() {
        _state.value = _state.value.copy(isDetecting = false)
    }

    private fun recognizeGesture(landmarks: List<List<Float>>) {
        if (!_state.value.isDetecting) return

        viewModelScope.launch {
            try {
                val response = apiService.recognizeGesture(
                    RecognitionRequest(landmarks)
                )
                _state.value = _state.value.copy(
                    detectedGesture = response.gesture,
                    confidence = response.confidence,
                    error = null
                )
            } catch (e: Exception) {
                _state.value = _state.value.copy(
                    error = "识别失败: ${e.message}"
                )
            }
        }
    }

    override fun onCleared() {
        super.onCleared()
        gestureDetector?.close()
    }
}
