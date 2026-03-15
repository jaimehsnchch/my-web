import os
import logging
from typing import List, Dict
import anthropic
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

class LLMService:
    """大模型服务 - 支持Claude API（全异步）"""

    def __init__(self):
        self.api_key = os.getenv("CLAUDE_API_KEY")
        if not self.api_key:
            logger.warning("CLAUDE_API_KEY 未设置，AI对话功能将不可用")
            self.client = None
        else:
            self.client = anthropic.AsyncAnthropic(api_key=self.api_key)

        # 手语学习助手的系统提示词
        self.system_prompt = """你是一个专业、友好的中国手语学习助手。

## 你的能力
- 解释中国手语（CSL）的手势动作、语法规则和使用场景
- 提供分步骤的手势学习指导
- 制定个性化学习计划
- 纠正手语动作错误
- 介绍聋人文化和手语历史

## 回答规范
- 用中文回答，语气亲切自然
- 回答要具体实用，避免空话
- 描述手势时要清晰：手形 → 位置 → 运动方向
- 适当使用 emoji 让回答更生动
- 如果问题不涉及手语，简短回应后引导回手语话题

## 手势描述格式（描述具体手势时使用）
**手形**：手指的形状和弯曲程度
**位置**：手在身体的位置（胸前/面部/腰部等）
**动作**：运动方式（向上/向下/画圆/抖动等）"""

    async def chat(
        self,
        messages: List[Dict[str, str]],
        stream: bool = False
    ) -> str:
        """
        发送对话消息

        Args:
            messages: 对话历史 [{"role": "user", "content": "..."}, ...]
            stream: 是否使用流式响应

        Returns:
            AI的回复内容
        """
        if not self.client:
            return "抱歉，AI服务暂时不可用。请检查API密钥配置。"

        try:
            # 过滤掉system角色的消息（Claude API不支持）
            filtered_messages = [
                msg for msg in messages
                if msg.get("role") in ["user", "assistant"]
            ]

            if stream:
                # 流式响应（异步）
                response_text = ""
                async with self.client.messages.stream(
                    model="claude-sonnet-4-6",
                    max_tokens=2048,
                    system=self.system_prompt,
                    messages=filtered_messages,
                ) as s:
                    async for text in s.text_stream:
                        response_text += text
                return response_text
            else:
                # 普通响应（异步）
                response = await self.client.messages.create(
                    model="claude-sonnet-4-6",
                    max_tokens=2048,
                    system=self.system_prompt,
                    messages=filtered_messages,
                )
                return response.content[0].text

        except Exception as e:
            import logging
            logging.getLogger(__name__).error("AI对话错误: %s", e, exc_info=True)
            return "抱歉，AI服务暂时出现问题，请稍后重试。"

    async def get_sign_language_explanation(self, word: str) -> str:
        """
        获取手语词汇的详细解释

        Args:
            word: 要查询的词汇

        Returns:
            词汇的手语解释
        """
        messages = [{
            "role": "user",
            "content": f"请详细解释"{word}"这个词的手语表达方式，包括手势动作、注意事项和使用场景。"
        }]
        return await self.chat(messages)

    async def correct_gesture(self, description: str) -> str:
        """
        根据用户描述纠正手语动作

        Args:
            description: 用户对自己手势的描述

        Returns:
            纠正建议
        """
        messages = [{
            "role": "user",
            "content": f"我在做手语时：{description}。请帮我分析是否正确，如果有问题请给出纠正建议。"
        }]
        return await self.chat(messages)

    async def get_learning_plan(self, level: str = "beginner") -> str:
        """
        生成个性化学习计划

        Args:
            level: 学习水平 (beginner/intermediate/advanced)

        Returns:
            学习计划
        """
        level_map = {
            "beginner": "初学者",
            "intermediate": "中级学习者",
            "advanced": "高级学习者"
        }
        level_cn = level_map.get(level, "初学者")

        messages = [{
            "role": "user",
            "content": f"我是一个手语{level_cn}，请为我制定一个详细的学习计划，包括学习目标、学习内容和练习建议。"
        }]
        return await self.chat(messages)

# 创建全局实例
llm_service = LLMService()
