# -*- coding: utf-8 -*-
"""
手语生成服务 - 使用国内多模态AI生成手语动作序列
"""
import os
import httpx
from typing import List, Dict, Optional
from dotenv import load_dotenv

load_dotenv()

class SignGenerationService:
    """手语生成服务 - 集成国内多模态模型"""

    def __init__(self):
        # 配置多个国内AI服务
        self.siliconflow_key = os.getenv("SILICONFLOW_API_KEY")
        self.zhipu_key = os.getenv("ZHIPU_API_KEY")

        # 手语动作数据库（基础词汇）
        self.sign_database = self._load_sign_database()

    def _load_sign_database(self) -> Dict[str, Dict]:
        """加载手语动作数据库"""
        return {
            "你好": {
                "description": "右手举起，手掌向外，轻轻摆动",
                "keyframes": self._generate_hello_keyframes(),
                "duration": 2000,
                "category": "问候"
            },
            "谢谢": {
                "description": "右手放在胸前，手掌向下，向前推出",
                "keyframes": self._generate_thanks_keyframes(),
                "duration": 1500,
                "category": "礼貌用语"
            },
            "再见": {
                "description": "右手举起，手掌向外，左右摆动",
                "keyframes": self._generate_goodbye_keyframes(),
                "duration": 2000,
                "category": "问候"
            },
            "对不起": {
                "description": "右手握拳，放在胸前，轻轻点头",
                "keyframes": self._generate_sorry_keyframes(),
                "duration": 1800,
                "category": "礼貌用语"
            },
            "请": {
                "description": "右手手掌向上，从胸前向外推",
                "keyframes": self._generate_please_keyframes(),
                "duration": 1500,
                "category": "礼貌用语"
            },
            "是": {
                "description": "右手食指竖起，点头",
                "keyframes": self._generate_yes_keyframes(),
                "duration": 1000,
                "category": "回答"
            },
            "不是": {
                "description": "右手食指左右摆动，摇头",
                "keyframes": self._generate_no_keyframes(),
                "duration": 1200,
                "category": "回答"
            },
            "我": {
                "description": "右手食指指向自己",
                "keyframes": self._generate_me_keyframes(),
                "duration": 800,
                "category": "代词"
            },
            "你": {
                "description": "右手食指指向对方",
                "keyframes": self._generate_you_keyframes(),
                "duration": 800,
                "category": "代词"
            },
            "爱": {
                "description": "双手交叉放在胸前，呈心形",
                "keyframes": self._generate_love_keyframes(),
                "duration": 2000,
                "category": "情感"
            },
        }

    async def generate_sign_animation(self, text: str) -> Optional[Dict]:
        """
        生成手语动画
        1. 先查找数据库
        2. 如果没有，使用AI生成
        """
        # 清理文本
        text = text.strip()

        # 1. 查找预设数据库
        if text in self.sign_database:
            return {
                "word": text,
                "found": True,
                "source": "database",
                **self.sign_database[text]
            }

        # 2. 使用AI生成（如果配置了API密钥）
        if self.siliconflow_key or self.zhipu_key:
            ai_result = await self._generate_with_ai(text)
            if ai_result:
                return ai_result

        # 3. 返回通用手势
        return {
            "word": text,
            "found": False,
            "source": "generic",
            "description": f"通用手势：表达'{text}'",
            "keyframes": self._generate_generic_keyframes(),
            "duration": 1500,
            "category": "通用"
        }

    async def _generate_with_ai(self, text: str) -> Optional[Dict]:
        """使用AI生成手语描述"""
        try:
            # 构建提示词
            prompt = f"""请描述中国手语中"{text}"这个词的标准手势动作。

要求：
1. 描述要简洁清晰
2. 包含手的位置、形状、动作方向
3. 适合转换为3D动画

格式：
- 起始姿势：[描述]
- 动作过程：[描述]
- 结束姿势：[描述]
- 动作时长：[毫秒]"""

            # 调用AI API
            if self.siliconflow_key:
                description = await self._call_siliconflow(prompt)
            elif self.zhipu_key:
                description = await self._call_zhipu(prompt)
            else:
                return None

            if description:
                # 解析AI返回的描述，生成关键帧
                keyframes = self._parse_ai_description_to_keyframes(description)
                return {
                    "word": text,
                    "found": True,
                    "source": "ai_generated",
                    "description": description,
                    "keyframes": keyframes,
                    "duration": 1500,
                    "category": "AI生成"
                }
        except Exception as e:
            print(f"AI生成失败: {e}")
            return None

    async def _call_siliconflow(self, prompt: str) -> Optional[str]:
        """调用硅基流动API"""
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "https://api.siliconflow.cn/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.siliconflow_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": "Qwen/Qwen2.5-7B-Instruct",
                        "messages": [
                            {"role": "system", "content": "你是一个专业的手语翻译专家。"},
                            {"role": "user", "content": prompt}
                        ],
                        "max_tokens": 500,
                        "temperature": 0.7
                    },
                    timeout=30.0
                )

                if response.status_code == 200:
                    data = response.json()
                    return data["choices"][0]["message"]["content"]
        except Exception as e:
            print(f"硅基流动API调用失败: {e}")
        return None

    async def _call_zhipu(self, prompt: str) -> Optional[str]:
        """调用智谱AI API"""
        try:
            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "https://open.bigmodel.cn/api/paas/v4/chat/completions",
                    headers={
                        "Authorization": f"Bearer {self.zhipu_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": "glm-4",
                        "messages": [
                            {"role": "system", "content": "你是一个专业的手语翻译专家。"},
                            {"role": "user", "content": prompt}
                        ],
                        "max_tokens": 500,
                        "temperature": 0.7
                    },
                    timeout=30.0
                )

                if response.status_code == 200:
                    data = response.json()
                    return data["choices"][0]["message"]["content"]
        except Exception as e:
            print(f"智谱AI API调用失败: {e}")
        return None

    def _parse_ai_description_to_keyframes(self, description: str) -> List[Dict]:
        """将AI描述转换为关键帧（简化版）"""
        # 这里使用简化的转换逻辑
        # 实际应用中可以使用更复杂的NLP解析
        return self._generate_generic_keyframes()

    # ========== 预设手势生成函数 ==========

    def _generate_hello_keyframes(self) -> List[Dict]:
        """生成'你好'的关键帧"""
        return [
            {"time": 0, "handedness": "Right", "landmarks": self._get_wave_pose(0)},
            {"time": 0.25, "handedness": "Right", "landmarks": self._get_wave_pose(0.25)},
            {"time": 0.5, "handedness": "Right", "landmarks": self._get_wave_pose(0.5)},
            {"time": 0.75, "handedness": "Right", "landmarks": self._get_wave_pose(0.75)},
            {"time": 1, "handedness": "Right", "landmarks": self._get_wave_pose(1)},
        ]

    def _generate_thanks_keyframes(self) -> List[Dict]:
        """生成'谢谢'的关键帧"""
        return [
            {"time": 0, "handedness": "Right", "landmarks": self._get_thanks_pose(0)},
            {"time": 0.5, "handedness": "Right", "landmarks": self._get_thanks_pose(0.5)},
            {"time": 1, "handedness": "Right", "landmarks": self._get_thanks_pose(1)},
        ]

    def _generate_goodbye_keyframes(self) -> List[Dict]:
        """生成'再见'的关键帧"""
        return [
            {"time": 0, "handedness": "Right", "landmarks": self._get_goodbye_pose(0)},
            {"time": 0.33, "handedness": "Right", "landmarks": self._get_goodbye_pose(0.33)},
            {"time": 0.66, "handedness": "Right", "landmarks": self._get_goodbye_pose(0.66)},
            {"time": 1, "handedness": "Right", "landmarks": self._get_goodbye_pose(1)},
        ]

    def _generate_sorry_keyframes(self) -> List[Dict]:
        """生成'对不起'的关键帧"""
        import math
        base = self._get_base_hand_pose()
        return [
            {"time": 0, "handedness": "Right", "landmarks": base},
            {"time": 0.5, "handedness": "Right", "landmarks": [[p[0], p[1] - 0.1, p[2]] for p in base]},
            {"time": 1, "handedness": "Right", "landmarks": base},
        ]

    def _generate_please_keyframes(self) -> List[Dict]:
        """生成'请'的关键帧"""
        base = self._get_base_hand_pose()
        return [
            {"time": 0, "handedness": "Right", "landmarks": base},
            {"time": 1, "handedness": "Right", "landmarks": [[p[0] + 0.2, p[1], p[2] - 0.1] for p in base]},
        ]

    def _generate_yes_keyframes(self) -> List[Dict]:
        """生成'是'的关键帧"""
        base = self._get_base_hand_pose()
        return [
            {"time": 0, "handedness": "Right", "landmarks": base},
            {"time": 0.5, "handedness": "Right", "landmarks": [[p[0], p[1] - 0.05, p[2]] for p in base]},
            {"time": 1, "handedness": "Right", "landmarks": base},
        ]

    def _generate_no_keyframes(self) -> List[Dict]:
        """生成'不是'的关键帧"""
        import math
        base = self._get_base_hand_pose()
        return [
            {"time": 0, "handedness": "Right", "landmarks": [[p[0] - 0.1, p[1], p[2]] for p in base]},
            {"time": 0.5, "handedness": "Right", "landmarks": [[p[0] + 0.1, p[1], p[2]] for p in base]},
            {"time": 1, "handedness": "Right", "landmarks": [[p[0] - 0.1, p[1], p[2]] for p in base]},
        ]

    def _generate_me_keyframes(self) -> List[Dict]:
        """生成'我'的关键帧"""
        base = self._get_base_hand_pose()
        return [
            {"time": 0, "handedness": "Right", "landmarks": base},
            {"time": 1, "handedness": "Right", "landmarks": [[p[0] - 0.2, p[1], p[2]] for p in base]},
        ]

    def _generate_you_keyframes(self) -> List[Dict]:
        """生成'你'的关键帧"""
        base = self._get_base_hand_pose()
        return [
            {"time": 0, "handedness": "Right", "landmarks": base},
            {"time": 1, "handedness": "Right", "landmarks": [[p[0] + 0.3, p[1], p[2] - 0.2] for p in base]},
        ]

    def _generate_love_keyframes(self) -> List[Dict]:
        """生成'爱'的关键帧"""
        base = self._get_base_hand_pose()
        return [
            {"time": 0, "handedness": "Both", "landmarks": [[p[0] - 0.2, p[1] + 0.1, p[2]] for p in base]},
            {"time": 0.5, "handedness": "Both", "landmarks": [[p[0], p[1], p[2]] for p in base]},
            {"time": 1, "handedness": "Both", "landmarks": [[p[0] - 0.2, p[1] + 0.1, p[2]] for p in base]},
        ]

    def _generate_generic_keyframes(self) -> List[Dict]:
        """生成通用手势关键帧"""
        return self._generate_hello_keyframes()

    # ========== 辅助函数 ==========

    def _get_wave_pose(self, progress: float) -> List[List[float]]:
        """挥手姿势"""
        import math
        base = self._get_base_hand_pose()
        angle = math.sin(progress * math.pi * 4) * 0.3
        return [[p[0] + angle, p[1] - 0.2, p[2]] if i >= 5 else p for i, p in enumerate(base)]

    def _get_thanks_pose(self, progress: float) -> List[List[float]]:
        """谢谢姿势"""
        base = self._get_base_hand_pose()
        return [[p[0] + progress * 0.3, p[1] - 0.1, p[2] - progress * 0.2] for p in base]

    def _get_goodbye_pose(self, progress: float) -> List[List[float]]:
        """再见姿势"""
        import math
        base = self._get_base_hand_pose()
        wave = math.sin(progress * math.pi * 6) * 0.2
        return [[p[0] + wave, p[1] + 0.1, p[2]] if i >= 5 else p for i, p in enumerate(base)]

    def _get_base_hand_pose(self) -> List[List[float]]:
        """基础手部姿态"""
        return [
            [0.5, 0.5, 0],      # 0: 手腕
            [0.45, 0.4, 0],     # 1-4: 大拇指
            [0.4, 0.35, 0],
            [0.35, 0.3, 0],
            [0.3, 0.25, 0],
            [0.5, 0.35, 0],     # 5-8: 食指
            [0.5, 0.25, 0],
            [0.5, 0.15, 0],
            [0.5, 0.05, 0],
            [0.55, 0.35, 0],    # 9-12: 中指
            [0.55, 0.25, 0],
            [0.55, 0.15, 0],
            [0.55, 0.05, 0],
            [0.6, 0.35, 0],     # 13-16: 无名指
            [0.6, 0.25, 0],
            [0.6, 0.15, 0],
            [0.6, 0.05, 0],
            [0.65, 0.35, 0],    # 17-20: 小指
            [0.65, 0.25, 0],
            [0.65, 0.15, 0],
            [0.65, 0.05, 0],
        ]

    def get_all_words(self) -> List[str]:
        """获取所有支持的词汇"""
        return list(self.sign_database.keys())

# 创建全局实例
sign_generation_service = SignGenerationService()
