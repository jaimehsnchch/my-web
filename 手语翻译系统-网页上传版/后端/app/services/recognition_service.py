import numpy as np
from typing import List, Dict, Tuple
import tensorflow as tf
from collections import deque

class SignLanguageRecognizer:
    """手语识别服务"""

    def __init__(self):
        self.model = None
        self.sequence_length = 30  # 序列长度（帧数）
        self.landmark_buffer = deque(maxlen=self.sequence_length)

        # 手语词汇映射（示例）
        self.sign_vocabulary = {
            0: "你好",
            1: "谢谢",
            2: "再见",
            3: "对不起",
            4: "我",
            5: "你",
            6: "他",
            7: "是",
            8: "不是",
            9: "好",
            10: "不好",
            # 可以扩展更多词汇
        }

        # 静态手势映射（字母和数字）
        self.static_gestures = self._init_static_gestures()

    def _init_static_gestures(self) -> Dict:
        """初始化静态手势识别规则"""
        return {
            "thumbs_up": "👍 好",
            "peace": "✌️ 和平",
            "ok": "👌 OK",
            "fist": "✊ 加油",
        }

    def load_model(self, model_path: str = None):
        """
        加载训练好的模型

        Args:
            model_path: 模型文件路径
        """
        if model_path:
            try:
                self.model = tf.keras.models.load_model(model_path)
                print(f"模型加载成功: {model_path}")
            except Exception as e:
                print(f"模型加载失败: {e}")
                self.model = None
        else:
            # 如果没有模型，使用规则基础的识别
            print("未加载模型，使用规则基础识别")

    def recognize_static_gesture(self, landmarks: List[List[float]]) -> str:
        """
        识别静态手势（基于规则）

        Args:
            landmarks: 手部关键点 [[x, y, z], ...]

        Returns:
            识别结果
        """
        if len(landmarks) != 21:
            return ""

        # 转换为numpy数组
        points = np.array(landmarks)

        # 提取关键点
        thumb_tip = points[4]
        index_tip = points[8]
        middle_tip = points[12]
        ring_tip = points[16]
        pinky_tip = points[20]
        wrist = points[0]

        # 计算手指伸展状态
        thumb_extended = thumb_tip[1] < points[3][1]
        index_extended = index_tip[1] < points[6][1]
        middle_extended = middle_tip[1] < points[10][1]
        ring_extended = ring_tip[1] < points[14][1]
        pinky_extended = pinky_tip[1] < points[18][1]

        # 规则判断
        # 竖起大拇指
        if thumb_extended and not index_extended and not middle_extended:
            return "👍 好"

        # V字手势（胜利/和平）
        if index_extended and middle_extended and not ring_extended and not pinky_extended:
            return "✌️ 和平"

        # OK手势
        thumb_index_distance = np.linalg.norm(thumb_tip - index_tip)
        if thumb_index_distance < 0.05 and middle_extended and ring_extended and pinky_extended:
            return "👌 OK"

        # 握拳
        if not index_extended and not middle_extended and not ring_extended and not pinky_extended:
            return "✊ 加油"

        return ""

    def add_landmarks(self, landmarks: List[List[float]]):
        """
        添加关键点到缓冲区（用于序列识别）

        Args:
            landmarks: 手部关键点
        """
        # 归一化关键点
        normalized = self._normalize_landmarks(landmarks)
        self.landmark_buffer.append(normalized)

    def _normalize_landmarks(self, landmarks: List[List[float]]) -> np.ndarray:
        """
        归一化关键点坐标

        Args:
            landmarks: 原始关键点

        Returns:
            归一化后的关键点
        """
        points = np.array(landmarks)

        # 以手腕为中心归一化
        wrist = points[0]
        centered = points - wrist

        # 缩放到单位范围
        max_dist = np.max(np.linalg.norm(centered, axis=1))
        if max_dist > 0:
            normalized = centered / max_dist
        else:
            normalized = centered

        return normalized.flatten()

    def recognize_sequence(self) -> Tuple[str, float]:
        """
        识别动态手语序列

        Returns:
            (识别结果, 置信度)
        """
        if len(self.landmark_buffer) < self.sequence_length:
            return "", 0.0

        if self.model is None:
            # 没有模型时返回示例结果
            return "检测到手势序列", 0.75

        try:
            # 准备输入数据
            sequence = np.array(list(self.landmark_buffer))
            sequence = np.expand_dims(sequence, axis=0)

            # 模型预测
            predictions = self.model.predict(sequence, verbose=0)
            predicted_class = np.argmax(predictions[0])
            confidence = float(predictions[0][predicted_class])

            # 获取词汇
            word = self.sign_vocabulary.get(predicted_class, "未知手势")

            return word, confidence

        except Exception as e:
            print(f"序列识别错误: {e}")
            return "", 0.0

    def clear_buffer(self):
        """清空关键点缓冲区"""
        self.landmark_buffer.clear()

    def get_feature_vector(self, landmarks: List[List[float]]) -> np.ndarray:
        """
        提取手势特征向量

        Args:
            landmarks: 手部关键点

        Returns:
            特征向量
        """
        points = np.array(landmarks)

        features = []

        # 1. 手指间距离
        finger_tips = [4, 8, 12, 16, 20]
        for i in range(len(finger_tips)):
            for j in range(i + 1, len(finger_tips)):
                dist = np.linalg.norm(points[finger_tips[i]] - points[finger_tips[j]])
                features.append(dist)

        # 2. 手指与手腕的距离
        wrist = points[0]
        for tip in finger_tips:
            dist = np.linalg.norm(points[tip] - wrist)
            features.append(dist)

        # 3. 手指弯曲角度（简化版）
        for i in [4, 8, 12, 16, 20]:
            if i == 4:  # 大拇指
                v1 = points[i] - points[i-1]
                v2 = points[i-2] - points[i-1]
            else:
                v1 = points[i] - points[i-1]
                v2 = points[i-2] - points[i-1]

            cos_angle = np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2) + 1e-6)
            features.append(cos_angle)

        return np.array(features)

# 创建全局实例
recognizer = SignLanguageRecognizer()
