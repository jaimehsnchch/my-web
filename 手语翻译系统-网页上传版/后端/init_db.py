# -*- coding: utf-8 -*-
"""
数据库初始化脚本
"""
import sys
import os

# 添加项目根目录到路径
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.models.db_session import init_database, reset_database, get_db_session
from app.models.database import User, SignVocabulary
import json

def init_db():
    """初始化数据库"""
    print("正在初始化数据库...")
    init_database()
    print("✓ 数据库表创建完成")

def create_test_user():
    """创建测试用户"""
    print("\n正在创建测试用户...")
    with get_db_session() as db:
        # 检查是否已存在
        existing = db.query(User).filter(User.username == "test").first()
        if existing:
            print("测试用户已存在")
            return

        user = User(
            username="test",
            email="test@example.com",
            nickname="测试用户"
        )
        user.set_password("123456")
        db.add(user)
        print("✓ 测试用户创建成功")
        print("  用户名: test")
        print("  密码: 123456")

def import_vocabulary():
    """导入词汇数据"""
    print("\n正在导入词汇数据...")

    # 从sign_generation_service导入词汇
    from app.services.sign_generation_service import sign_generation_service

    with get_db_session() as db:
        words = sign_generation_service.get_all_words()
        count = 0

        for word in words:
            # 检查是否已存在
            existing = db.query(SignVocabulary).filter(SignVocabulary.word == word).first()
            if existing:
                continue

            vocab = SignVocabulary(
                word=word,
                category="基础词汇",
                difficulty=1,
                description=f"手语词汇：{word}"
            )
            db.add(vocab)
            count += 1

        print(f"✓ 导入了 {count} 个新词汇")

    # 导入扩展词汇（如果存在）
    extended_file = "extended_sign_database.json"
    if os.path.exists(extended_file):
        print(f"\n正在导入扩展词汇数据...")
        try:
            with open(extended_file, 'r', encoding='utf-8') as f:
                extended_data = json.load(f)

            with get_db_session() as db:
                count = 0
                for item in extended_data:
                    word = item.get('word')
                    if not word:
                        continue

                    # 检查是否已存在
                    existing = db.query(SignVocabulary).filter(SignVocabulary.word == word).first()
                    if existing:
                        continue

                    vocab = SignVocabulary(
                        word=word,
                        category=item.get('category', '扩展词汇'),
                        difficulty=2,
                        description=item.get('description', ''),
                        animation_data=json.dumps(item.get('keyframes', []))
                    )
                    db.add(vocab)
                    count += 1

                print(f"✓ 导入了 {count} 个扩展词汇")
        except Exception as e:
            print(f"导入扩展词汇失败: {e}")

def main():
    """主函数"""
    import sys
    import io

    # 设置UTF-8编码
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

    print("="*60)
    print("  手语翻译系统 - 数据库初始化")
    print("="*60)

    # 初始化数据库
    init_db()

    # 创建测试用户
    create_test_user()

    # 导入词汇数据
    import_vocabulary()

    print("\n" + "="*60)
    print("  初始化完成！")
    print("="*60)
    print("\n测试账号:")
    print("  用户名: test")
    print("  密码: 123456")
    print("\n数据库文件: sign_language.db")
    print("="*60 + "\n")

if __name__ == "__main__":
    main()
