import os
import asyncio
import httpx
from dotenv import load_dotenv

# 加载环境变量
load_dotenv()

async def test_siliconflow():
    """测试硅基流动API"""
    api_key = os.getenv("SILICONFLOW_API_KEY")

    if not api_key:
        print("❌ 未找到SILICONFLOW_API_KEY")
        return False

    print(f"✅ 找到API密钥: {api_key[:10]}...")
    print("🔄 正在测试连接...")

    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(
                "https://api.siliconflow.cn/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json"
                },
                json={
                    "model": "Qwen/Qwen2.5-7B-Instruct",
                    "messages": [
                        {"role": "user", "content": "你好，请用一句话介绍你自己"}
                    ],
                    "max_tokens": 100
                },
                timeout=30.0
            )

            if response.status_code == 200:
                data = response.json()
                reply = data["choices"][0]["message"]["content"]
                print("\n✅ AI连接成功！")
                print(f"📝 AI回复: {reply}")
                return True
            else:
                print(f"\n❌ API错误: {response.status_code}")
                print(f"错误信息: {response.text}")
                return False

    except Exception as e:
        print(f"\n❌ 连接失败: {e}")
        return False

if __name__ == "__main__":
    print("========================================")
    print("    测试硅基流动AI连接")
    print("========================================\n")

    result = asyncio.run(test_siliconflow())

    print("\n========================================")
    if result:
        print("✅ 配置成功！AI已经可以使用了！")
        print("\n下一步：")
        print("1. 打开Web界面: http://localhost:5174")
        print("2. 进入'AI助手'模块")
        print("3. 开始对话测试")
    else:
        print("❌ 配置失败，请检查API密钥是否正确")
    print("========================================\n")
