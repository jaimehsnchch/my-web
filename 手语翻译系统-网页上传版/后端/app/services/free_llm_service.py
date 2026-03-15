# -*- coding: utf-8 -*-
import os
from typing import List, Dict
from dotenv import load_dotenv

load_dotenv()

class FreeLLMService:
    """免费大模型服务 - 支持多个免费API"""

    def __init__(self):
        # 尝试多个免费API（优先使用国内服务）
        self.api_providers = []

        # 1. 硅基流动（推荐！国内快速）
        siliconflow_key = os.getenv("SILICONFLOW_API_KEY")
        if siliconflow_key:
            self.api_providers.append(("siliconflow", siliconflow_key))

        # 2. 智谱AI GLM-4
        zhipu_key = os.getenv("ZHIPU_API_KEY")
        if zhipu_key:
            self.api_providers.append(("zhipu", zhipu_key))

        # 3. 阿里通义千问
        qwen_key = os.getenv("QWEN_API_KEY")
        if qwen_key:
            self.api_providers.append(("qwen", qwen_key))

        # 4. 百度文心一言
        wenxin_key = os.getenv("WENXIN_API_KEY")
        wenxin_secret = os.getenv("WENXIN_SECRET_KEY")
        if wenxin_key and wenxin_secret:
            self.api_providers.append(("wenxin", (wenxin_key, wenxin_secret)))

        # 5. Groq（国际服务，免费且快速）
        groq_key = os.getenv("GROQ_API_KEY")
        if groq_key:
            self.api_providers.append(("groq", groq_key))

        # 6. Together AI（有免费额度）
        together_key = os.getenv("TOGETHER_API_KEY")
        if together_key:
            self.api_providers.append(("together", together_key))

        # 7. OpenRouter（聚合多个免费模型）
        openrouter_key = os.getenv("OPENROUTER_API_KEY")
        if openrouter_key:
            self.api_providers.append(("openrouter", openrouter_key))

        # 8. 使用本地模拟（无需API密钥）
        self.api_providers.append(("local", None))

        self.current_provider = self.api_providers[0] if self.api_providers else ("local", None)
        try:
            print(f"✅ 当前使用AI服务: {self.current_provider[0]}")
        except:
            print(f"Current AI service: {self.current_provider[0]}")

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

    async def chat(self, messages: List[Dict[str, str]], stream: bool = False) -> str:
        """发送对话消息"""

        provider_name, api_key = self.current_provider

        # 根据不同的provider调用不同的API
        if provider_name == "siliconflow":
            return await self._chat_siliconflow(messages, api_key)
        elif provider_name == "zhipu":
            return await self._chat_zhipu(messages, api_key)
        elif provider_name == "qwen":
            return await self._chat_qwen(messages, api_key)
        elif provider_name == "wenxin":
            return await self._chat_wenxin(messages, api_key)
        elif provider_name == "groq":
            return await self._chat_groq(messages, api_key)
        elif provider_name == "together":
            return await self._chat_together(messages, api_key)
        elif provider_name == "openrouter":
            return await self._chat_openrouter(messages, api_key)
        else:
            return await self._chat_local(messages)

    async def _chat_siliconflow(self, messages: List[Dict[str, str]], api_key: str) -> str:
        """使用硅基流动API（国内推荐）"""
        try:
            import httpx

            full_messages = [{"role": "system", "content": self.system_prompt}] + messages

            async with httpx.AsyncClient() as client:
                response = await client.post(
                    "https://api.siliconflow.cn/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json"
                    },
                    json={
                        "model": "Qwen/Qwen2.5-7B-Instruct",
                        "messages": full_messages,
                        "max_tokens": 2048,
                        "temperature": 0.7
                    },
                    timeout=30.0
                )

                if response.status_code == 200:
                    data = response.json()
                    return data["choices"][0]["message"]["content"]
                else:
                    print(f"Siliconflow API error: {response.status_code}")
                    return await self._fallback_to_next(messages)

        except Exception as e:
            print(f"Siliconflow call failed: {e}")
            return await self._fallback_to_next(messages)

    async def _fallback_to_next(self, messages: List[Dict[str, str]]) -> str:
        """切换到下一个可用的API"""
        current_index = next((i for i, (name, _) in enumerate(self.api_providers)
                             if name == self.current_provider[0]), -1)

        if current_index < len(self.api_providers) - 1:
            self.current_provider = self.api_providers[current_index + 1]
            try:
                print(f"⚠️ 切换到备用服务: {self.current_provider[0]}")
            except:
                print(f"Switching to backup service: {self.current_provider[0]}")
            return await self.chat(messages)
        else:
            return await self._chat_local(messages)

    async def _chat_local(self, messages: List[Dict[str, str]]) -> str:
        """本地模拟回复（无需API，质量较好的预设回答）"""
        last = messages[-1]["content"] if messages else ""
        q = last.lower()

        if any(k in q for k in ["你好", "hello", "hi", "嗨"]):
            return "你好！👋 我是手语学习助手，很高兴认识你！\n\n我可以帮你：\n- 🤟 学习中国手语基础手势\n- 📖 解释手语词汇的做法\n- 📅 制定学习计划\n- ✅ 纠正手势动作\n\n你想从哪里开始？"

        if any(k in q for k in ["怎么学", "如何学", "学习手语", "入门", "开始"]):
            return "学习手语的推荐路径 🗺️\n\n**第一阶段：基础（1-2周）**\n- 学习数字 1-10\n- 掌握常用问候：你好、谢谢、再见\n- 练习基本手形（握拳、张开、指向）\n\n**第二阶段：日常用语（1个月）**\n- 家庭成员称呼\n- 日常动词：吃、喝、走、来\n- 简单形容词：好、坏、大、小\n\n**学习技巧 💡**\n- 每天练习 15-20 分钟比一次练 2 小时效果好\n- 对着镜子练习，观察自己的手形\n- 用我们的「学习中心」跟着练习\n\n要我详细讲解某个阶段吗？"

        if any(k in q for k in ["你好手势", "你好怎么做", "打你好"]):
            return "「你好」的手语做法 👋\n\n**手形**：五指伸展，手掌朝外\n**位置**：手举到面部右侧\n**动作**：手腕向外转动，像挥手一样左右摆动 2-3 次\n\n💡 小贴士：表情要自然微笑，手语不只是手，表情也很重要！\n\n想学其他问候语吗？比如「谢谢」「再见」？"

        if any(k in q for k in ["谢谢", "感谢"]):
            return "「谢谢」的手语做法 🙏\n\n**手形**：五指并拢伸展\n**位置**：手放在嘴唇前方\n**动作**：手向前下方推出，像把感谢送给对方\n\n也可以双手合十放在胸前，向前鞠躬，这是更正式的感谢方式。\n\n还想学什么？"

        if any(k in q for k in ["数字", "1", "2", "3", "一二三"]):
            return "中国手语数字 🔢\n\n- **1**：食指伸直，其余弯曲\n- **2**：食指+中指伸直（V字）\n- **3**：拇指+食指+中指伸直\n- **4**：除拇指外四指伸直\n- **5**：五指全展\n- **6**：拇指+小指伸展（打电话手势）\n- **7**：拇指+食指+中指捏在一起\n- **8**：拇指+食指形成圆圈，其余伸展\n- **9**：食指弯曲钩住，其余弯曲\n- **10**：握拳，拇指朝上\n\n数字是手语的基础，建议先把 1-10 练熟！"

        if any(k in q for k in ["语法", "结构", "句子", "和普通话"]):
            return "手语语法 vs 普通话 📚\n\n手语有自己独特的语法，和普通话不同：\n\n**语序差异**\n- 普通话：「我去学校」\n- 手语：「学校 我 去」（时间/地点优先）\n\n**省略主语**\n手语常省略明显的主语，靠上下文理解\n\n**表情是语法的一部分**\n- 眉毛上扬 = 疑问句\n- 摇头 = 否定\n- 点头 = 肯定\n\n**没有时态变化**\n通过加时间词（昨天/明天）来表示时态\n\n这是手语最有趣的地方之一！想深入了解哪方面？"

        if any(k in q for k in ["聋", "听障", "沟通", "技巧"]):
            return "与聋人朋友沟通的技巧 💬\n\n**基本礼仪**\n- 说话前先引起对方注意（轻拍肩膀或挥手）\n- 保持眼神接触，不要低头\n- 说话时不要遮住嘴巴（方便读唇语）\n\n**沟通方式**\n- 学几个基础手语手势\n- 可以用纸笔或手机打字\n- 说话清晰，语速适中（不要夸张地慢）\n- 不要大声喊叫（没有帮助）\n\n**态度最重要**\n耐心和尊重比完美的手语更重要 😊\n\n想学一些实用的日常沟通手势吗？"

        return "我是手语学习助手！🤟\n\n你可以问我：\n- 某个手势怎么做（如「你好怎么做」）\n- 手语学习方法和计划\n- 手语语法规则\n- 与聋人沟通的技巧\n\n请告诉我你想了解什么！"

    async def get_sign_language_explanation(self, word: str) -> str:
        """获取手语词汇的详细解释"""
        messages = [{
            "role": "user",
            "content": f"请详细解释'{word}'这个词的手语表达方式，包括手势动作、注意事项和使用场景。"
        }]
        return await self.chat(messages)

    async def correct_gesture(self, description: str) -> str:
        """根据用户描述纠正手语动作"""
        messages = [{
            "role": "user",
            "content": f"我在做手语时：{description}。请帮我分析是否正确，如果有问题请给出纠正建议。"
        }]
        return await self.chat(messages)

    async def get_learning_plan(self, level: str = "beginner") -> str:
        """生成个性化学习计划"""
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
free_llm_service = FreeLLMService()
