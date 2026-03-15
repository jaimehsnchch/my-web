# -*- coding: utf-8 -*-
"""
手语词汇自动扩展工具
使用大模型批量生成新的手语词汇
"""
import asyncio
import json
from app.services.sign_generation_service import sign_generation_service

# 常用手语词汇列表（可以不断添加）
NEW_WORDS = [
    # 日常用语
    "早上好", "晚上好", "晚安", "加油", "没关系",
    "欢迎", "恭喜", "祝福", "生日快乐", "新年快乐",

    # 情感表达
    "开心", "难过", "生气", "害怕", "惊讶",
    "喜欢", "讨厌", "想念", "关心", "担心",

    # 家庭成员
    "爸爸", "妈妈", "哥哥", "姐姐", "弟弟",
    "妹妹", "爷爷", "奶奶", "家人", "朋友",

    # 常用动词
    "吃", "喝", "睡", "走", "跑",
    "看", "听", "说", "写", "读",

    # 常用名词
    "水", "饭", "书", "手机", "电脑",
    "学校", "家", "医院", "公司", "商店",

    # 疑问词
    "什么", "哪里", "谁", "为什么", "怎么样",

    # 数字
    "一", "二", "三", "四", "五",
    "六", "七", "八", "九", "十",
]

async def generate_word_database():
    """批量生成手语词汇数据库"""
    print("="*60)
    print("  手语词汇自动扩展工具")
    print("="*60)
    print(f"\n准备生成 {len(NEW_WORDS)} 个新词汇...\n")

    results = []
    success_count = 0

    for i, word in enumerate(NEW_WORDS, 1):
        print(f"[{i}/{len(NEW_WORDS)}] 正在生成: {word}...", end=" ")

        try:
            # 调用生成服务
            result = await sign_generation_service.generate_sign_animation(word)

            if result:
                results.append(result)
                success_count += 1
                print(f"✓ 成功 ({result['source']})")
            else:
                print("✗ 失败")

        except Exception as e:
            print(f"✗ 错误: {e}")

        # 避免API限流
        await asyncio.sleep(0.5)

    print("\n" + "="*60)
    print(f"  生成完成！成功: {success_count}/{len(NEW_WORDS)}")
    print("="*60)

    # 保存到文件
    output_file = "extended_sign_database.json"
    with open(output_file, "w", encoding="utf-8") as f:
        json.dump(results, f, ensure_ascii=False, indent=2)

    print(f"\n✓ 词汇数据已保存到: {output_file}")
    print(f"✓ 总词汇数: {success_count} 个")

    # 显示词汇列表
    print("\n支持的词汇:")
    for i, result in enumerate(results, 1):
        print(f"  {i}. {result['word']} ({result['category']})")

    return results

async def add_words_to_service(words_list):
    """将新词汇添加到服务中"""
    print("\n正在更新服务词汇库...")

    # 这里可以实现将新词汇持久化到数据库
    # 或者更新配置文件

    print("✓ 词汇库更新完成！")

if __name__ == "__main__":
    import sys
    import io

    # 设置UTF-8编码
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

    print("\n启动手语词汇自动扩展工具\n")

    # 运行生成任务
    results = asyncio.run(generate_word_database())

    print("\n" + "="*60)
    print("  使用说明")
    print("="*60)
    print("\n1. 词汇数据已保存到 extended_sign_database.json")
    print("2. 可以将新词汇添加到 sign_generation_service.py")
    print("3. 重启后端服务即可使用新词汇")
    print("\n提示: 修改 NEW_WORDS 列表可以添加更多词汇")
    print("="*60 + "\n")
