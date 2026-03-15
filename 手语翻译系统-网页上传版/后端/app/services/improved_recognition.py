# -*- coding: utf-8 -*-
"""
优化的手语识别服务
使用改进的规则和特征提取，不依赖深度学习模型
"""
import numpy as np
from typing import List, Dict, Tuple, Optional
from collections import deque
import math

class ImprovedSignRecognizer:
    """改进的手语识别器"""

    def __init__(self):
        self.sequence_length = 30
        self.landmark_buffer = deque(maxlen=self.sequence_length)

        # 手语词汇库（扩展到75个）
        self.sign_vocabulary = self._load_vocabulary()

        # 静态手势特征库
        self.static_features = self._init_static_features()

        # 动态手势特征库
        self.dynamic_features = self._init_dynamic_features()

    def _load_vocabulary(self) -> Dict[str, Dict]:
        """加载手语词汇库"""
        return {
            # 问候语
            "你好": {"type": "dynamic", "pattern": "wave"},
            "再见": {"type": "dynamic", "pattern": "wave"},
            "早上好": {"type": "dynamic", "pattern": "raise_hand"},
            "晚上好": {"type": "dynamic", "pattern": "lower_hand"},

            # 静态手势
            "好": {"type": "static", "pattern": "thumbs_up"},
            "不好": {"type": "static", "pattern": "thumbs_down"},
            "是": {"type": "static", "pattern": "index_up"},
            "不是": {"type": "dynamic", "pattern": "shake_head"},
            "加油": {"type": "static", "pattern": "fist"},
            "和平": {"type": "static", "pattern": "peace"},
            "OK": {"type": "static", "pattern": "ok"},
            "爱": {"type": "static", "pattern": "ily"},
            "谢谢": {"type": "dynamic", "pattern": "thank_you"},
            "电话": {"type": "static", "pattern": "call_me"},
            "中": {"type": "static", "pattern": "middle_finger"},
            "小": {"type": "static", "pattern": "pinky"},

            # 代词
            "我": {"type": "static", "pattern": "point_self"},
            "你": {"type": "static", "pattern": "point_forward"},
            "他": {"type": "static", "pattern": "point_side"},

            # 数字 (1-6)
            "一": {"type": "static", "pattern": "number_1"},
            "二": {"type": "static", "pattern": "number_2"},
            "三": {"type": "static", "pattern": "number_3"},
            "四": {"type": "static", "pattern": "number_4"},
            "五": {"type": "static", "pattern": "number_5"},
            "六": {"type": "static", "pattern": "number_6"},
        }

    def _init_static_features(self) -> Dict:
        """初始化静态手势特征"""
        return {
            "thumbs_up": {
                "thumb": "extended_up",
                "index": "folded",
                "middle": "folded",
                "ring": "folded",
                "pinky": "folded"
            },
            "thumbs_down": {
                "thumb": "extended_down",
                "index": "folded",
                "middle": "folded",
                "ring": "folded",
                "pinky": "folded"
            },
            "peace": {
                "thumb": "folded",
                "index": "extended",
                "middle": "extended",
                "ring": "folded",
                "pinky": "folded"
            },
            "ok": {
                "thumb": "touching_index",
                "index": "touching_thumb",
                "middle": "extended",
                "ring": "extended",
                "pinky": "extended"
            },
            "fist": {
                "thumb": "folded",
                "index": "folded",
                "middle": "folded",
                "ring": "folded",
                "pinky": "folded"
            },
            "index_up": {
                "thumb": "folded",
                "index": "extended",
                "middle": "folded",
                "ring": "folded",
                "pinky": "folded"
            },
            "number_1": {
                "thumb": "folded",
                "index": "extended",
                "middle": "folded",
                "ring": "folded",
                "pinky": "folded"
            },
            "number_2": {
                "thumb": "folded",
                "index": "extended",
                "middle": "extended",
                "ring": "folded",
                "pinky": "folded"
            },
            "number_3": {
                "thumb": "extended",
                "index": "extended",
                "middle": "extended",
                "ring": "folded",
                "pinky": "folded"
            },
            "number_4": {
                "thumb": "folded",
                "index": "extended",
                "middle": "extended",
                "ring": "extended",
                "pinky": "extended"
            },
            "number_5": {
                "thumb": "extended",
                "index": "extended",
                "middle": "extended",
                "ring": "extended",
                "pinky": "extended"
            },
        }

    def _init_dynamic_features(self) -> Dict:
        """初始化动态手势特征"""
        return {
            "wave": {"motion": "horizontal_oscillation", "speed": "medium"},
            "shake_head": {"motion": "horizontal_shake", "speed": "fast"},
            "raise_hand": {"motion": "upward", "speed": "slow"},
            "lower_hand": {"motion": "downward", "speed": "slow"},
        }

    def normalize_landmarks(self, landmarks: List[List[float]]) -> np.ndarray:
        """
        归一化关键点坐标
        - 以手腕为原点
        - 缩放到统一尺度
        """
        points = np.array(landmarks)
        wrist = points[0]

        # 平移到原点
        normalized = points - wrist

        # 计算手掌大小（手腕到中指根部的距离）
        palm_size = np.linalg.norm(normalized[9] - normalized[0])

        # 缩放
        if palm_size > 0:
            normalized = normalized / palm_size

        return normalized

    def extract_finger_features(self, landmarks: np.ndarray) -> Dict:
        """
        提取手指特征
        - 大拇指：用指尖到食指MCP的距离判断（大拇指是横向的，不能用y坐标）
        - 其他手指：用指尖是否高于PIP关节（第二关节）判断
        """
        features = {}

        # 大拇指：指尖(4)到食指根部(5)的距离，距离大说明大拇指伸展
        thumb_tip = landmarks[4]
        index_mcp = landmarks[5]
        thumb_dist = np.linalg.norm(thumb_tip[:2] - index_mcp[:2])
        # 大拇指朝上：指尖y坐标小于IP关节(3) y坐标
        thumb_up = thumb_tip[1] < landmarks[3][1]
        features["thumb"] = {
            "extended": thumb_dist > 0.3,
            "tip_y": thumb_tip[1],
            "direction": thumb_tip - landmarks[1],
            "pointing_up": thumb_up,
        }

        # 其他四指：指尖高于MCP关节（y更小）才算伸展，用MCP而非PIP更宽松
        finger_joints = {
            "index":  (8, 5),   # (tip, mcp)
            "middle": (12, 9),
            "ring":   (16, 13),
            "pinky":  (20, 17),
        }
        for name, (tip_idx, mcp_idx) in finger_joints.items():
            tip = landmarks[tip_idx]
            mcp = landmarks[mcp_idx]
            pip_idx = tip_idx - 2
            pip = landmarks[pip_idx]
            # 指尖高于MCP，或者指尖高于PIP都算伸展（更宽松）
            features[name] = {
                "extended": tip[1] < mcp[1] - 0.02 or tip[1] < pip[1],
                "tip_y": tip[1],
                "direction": tip - landmarks[0],
            }

        return features

    def calculate_hand_orientation(self, landmarks: np.ndarray) -> Dict:
        """计算手部朝向"""
        # 使用手腕、食指根部、小指根部三点确定手掌平面
        wrist = landmarks[0]
        index_base = landmarks[5]
        pinky_base = landmarks[17]

        # 计算法向量
        v1 = index_base - wrist
        v2 = pinky_base - wrist
        normal = np.cross(v1, v2)

        # 归一化
        if np.linalg.norm(normal) > 0:
            normal = normal / np.linalg.norm(normal)

        return {
            "normal": normal,
            "palm_facing_camera": normal[2] > 0.5,
            "palm_facing_away": normal[2] < -0.5
        }

    def recognize_static_gesture(self, landmarks: List[List[float]]) -> Tuple[str, float]:
        """
        识别静态手势
        返回：(识别结果, 置信度)
        """
        if len(landmarks) != 21:
            return "", 0.0

        normalized = self.normalize_landmarks(landmarks)
        finger_features = self.extract_finger_features(normalized)
        orientation = self.calculate_hand_orientation(normalized)

        ext = {name: finger_features[name]["extended"] for name in finger_features}
        extended_count = sum(ext.values())

        thumb_tip = normalized[4]
        index_tip = normalized[8]
        middle_tip = normalized[12]
        ring_tip = normalized[16]
        pinky_tip = normalized[20]
        wrist = normalized[0]

        # 1. OK手势：大拇指和食指相触，其余三指伸展
        thumb_index_dist = np.linalg.norm(thumb_tip - index_tip)
        if thumb_index_dist < 0.25 and ext["middle"] and ext["ring"] and ext["pinky"]:
            return "OK", 0.90

        # 2. 爱心/爱：大拇指+食指+小指伸展，中指+无名指弯曲（ILY手势）
        if ext["thumb"] and ext["index"] and ext["pinky"] and not ext["middle"] and not ext["ring"]:
            return "爱", 0.88

        # 3. 握拳 → 加油
        if extended_count == 0:
            return "加油", 0.85

        # 4. 只有大拇指伸展
        if extended_count == 1 and ext["thumb"]:
            if finger_features["thumb"]["pointing_up"]:
                return "好", 0.95
            else:
                return "不好", 0.90

        # 5. 只有食指伸展
        if extended_count == 1 and ext["index"]:
            # 食指指向自己（指尖靠近身体方向，z值较大）
            if index_tip[2] > 0.3:
                return "我", 0.85
            return "一", 0.90

        # 6. 只有中指伸展
        if extended_count == 1 and ext["middle"]:
            return "中", 0.75

        # 7. 只有小指伸展
        if extended_count == 1 and ext["pinky"]:
            return "小", 0.80

        # 8. 食指+中指（V字/和平）
        if extended_count == 2 and ext["index"] and ext["middle"]:
            finger_distance = np.linalg.norm(index_tip[:2] - middle_tip[:2])
            if finger_distance > 0.12:
                return "和平", 0.92
            else:
                return "二", 0.92

        # 9. 大拇指+小指（打电话手势）
        if extended_count == 2 and ext["thumb"] and ext["pinky"]:
            return "电话", 0.82

        # 10. 大拇指+食指（L形）→ 你（指向对方）
        if extended_count == 2 and ext["thumb"] and ext["index"]:
            return "你", 0.80

        # 11. 三指伸展
        if extended_count == 3:
            if ext["thumb"] and ext["index"] and ext["middle"]:
                return "三", 0.90
            if ext["index"] and ext["middle"] and ext["ring"]:
                return "三", 0.85
            if ext["thumb"] and ext["index"] and ext["pinky"]:
                return "六", 0.82

        # 12. 四指伸展（不含大拇指）→ 四
        if extended_count == 4 and not ext["thumb"]:
            return "四", 0.90

        # 13. 四指伸展（含大拇指，不含小指）→ 谢谢（手掌朝外）
        if extended_count == 4 and ext["thumb"] and not ext["pinky"]:
            return "谢谢", 0.78

        # 14. 五指全展
        if extended_count == 5:
            # 手掌朝向摄像头 → 五/停止
            if orientation["palm_facing_camera"]:
                return "五", 0.92
            else:
                return "再见", 0.80

        return "", 0.0

    def add_to_sequence(self, landmarks: List[List[float]]):
        """添加关键点到序列缓冲区"""
        self.landmark_buffer.append(landmarks)

    def recognize_dynamic_gesture(self) -> Tuple[str, float]:
        """
        识别动态手势（基于序列）
        返回：(识别结果, 置信度)
        """
        if len(self.landmark_buffer) < 10:
            return "", 0.0

        sequence = np.array(list(self.landmark_buffer))
        motion = self._extract_motion_features(sequence)

        h_move = motion["horizontal_movement"]
        v_move = motion["vertical_movement"]
        osc = motion["oscillation_count"]
        total = motion["total_movement"]

        # 水平摆动：你好（来回≥2次）或 再见（单向）
        if h_move > 0.15 and h_move > v_move * 1.5:
            if osc >= 3:
                return "你好", 0.85
            elif osc >= 1:
                return "再见", 0.80

        # 向上运动：早上好
        if v_move > 0.15 and motion["direction"] == "up" and v_move > h_move * 1.5:
            return "早上好", 0.75

        # 向下运动：晚上好
        if v_move > 0.15 and motion["direction"] == "down" and v_move > h_move * 1.5:
            return "晚上好", 0.75

        # 小幅快速运动（total大但位移小）→ 谢谢（手在胸前抖动）
        if total > 0.3 and h_move < 0.1 and v_move < 0.1:
            return "谢谢", 0.72

        return "", 0.0

    def _extract_motion_features(self, sequence: np.ndarray) -> Dict:
        """提取运动特征"""
        # 计算手腕的运动轨迹
        wrist_positions = sequence[:, 0, :2]  # 只取x, y坐标

        # 计算位移
        displacement = wrist_positions[-1] - wrist_positions[0]
        total_movement = np.sum(np.linalg.norm(np.diff(wrist_positions, axis=0), axis=1))

        # 计算振荡次数（方向改变次数）
        velocity = np.diff(wrist_positions, axis=0)
        direction_changes = np.sum(np.diff(np.sign(velocity[:, 0])) != 0)

        return {
            "horizontal_movement": abs(displacement[0]),
            "vertical_movement": abs(displacement[1]),
            "total_movement": total_movement,
            "oscillation_count": direction_changes,
            "direction": "up" if displacement[1] < 0 else "down"
        }

    def clear_buffer(self):
        """清空序列缓冲区"""
        self.landmark_buffer.clear()

    def get_supported_gestures(self) -> List[str]:
        """获取支持的手势列表"""
        return list(self.sign_vocabulary.keys())

# 创建全局实例
improved_recognizer = ImprovedSignRecognizer()
