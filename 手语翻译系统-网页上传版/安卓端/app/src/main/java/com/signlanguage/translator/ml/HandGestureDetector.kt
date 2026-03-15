package com.signlanguage.translator.ml

import android.content.Context
import android.graphics.Bitmap
import com.google.mediapipe.framework.image.BitmapImageBuilder
import com.google.mediapipe.tasks.core.BaseOptions
import com.google.mediapipe.tasks.vision.core.RunningMode
import com.google.mediapipe.tasks.vision.handlandmarker.HandLandmarker
import com.google.mediapipe.tasks.vision.handlandmarker.HandLandmarkerResult

class HandGestureDetector(context: Context) {

    private var handLandmarker: HandLandmarker? = null
    private var detectionListener: ((List<List<Float>>) -> Unit)? = null

    init {
        setupHandLandmarker(context)
    }

    private fun setupHandLandmarker(context: Context) {
        val baseOptions = BaseOptions.builder()
            .setModelAssetPath("hand_landmarker.task")
            .build()

        val options = HandLandmarker.HandLandmarkerOptions.builder()
            .setBaseOptions(baseOptions)
            .setRunningMode(RunningMode.LIVE_STREAM)
            .setNumHands(1)
            .setMinHandDetectionConfidence(0.5f)
            .setMinHandPresenceConfidence(0.5f)
            .setMinTrackingConfidence(0.5f)
            .setResultListener { result, _ ->
                processResult(result)
            }
            .build()

        handLandmarker = HandLandmarker.createFromOptions(context, options)
    }

    fun detectAsync(bitmap: Bitmap, timestampMs: Long) {
        val mpImage = BitmapImageBuilder(bitmap).build()
        handLandmarker?.detectAsync(mpImage, timestampMs)
    }

    private fun processResult(result: HandLandmarkerResult) {
        if (result.landmarks().isNotEmpty()) {
            val landmarks = result.landmarks()[0]
            val landmarkList = landmarks.map { landmark ->
                listOf(landmark.x(), landmark.y(), landmark.z())
            }
            detectionListener?.invoke(landmarkList)
        }
    }

    fun setDetectionListener(listener: (List<List<Float>>) -> Unit) {
        detectionListener = listener
    }

    fun close() {
        handLandmarker?.close()
        handLandmarker = null
    }
}
