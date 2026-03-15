# -*- coding: utf-8 -*-
"""
手语识别准确率测试脚本
"""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.services.improved_recognition import improved_recognizer
import numpy as np

def generate_test_gesture(gesture_type: str) -> list:
    """生成测试手势数据"""
    # 基础手部姿态（21个关键点）
    base_hand = [
        [0.5, 0.5, 0],      # 0: 手腕
        [0.45, 0.45, 0],    # 1-4: 大拇指
        [0.4, 0.4, 0],
        [0.35, 0.35, 0],
        [0.3, 0.3, 0],
        [0.5, 0.4, 0],      # 5-8: 食指
        [0.5, 0.3, 0],
        [0.5, 0.2, 0],
        [0.5, 0.1, 0],
        [0.55, 0.4, 0],     # 9-12: 中指
        [0.55, 0.3, 0],
        [0.55, 0.2, 0],
        [0.55, 0.1, 0],
        [0.6, 0.4, 0],      # 13-16: 无名指
        [0.6, 0.3, 0],
        [0.6, 0.2, 0],
        [0.6, 0.1, 0],
        [0.65, 0.4, 0],     # 17-20: 小指
        [0.65, 0.3, 0],
        [0.65, 0.2, 0],
        [0.65, 0.1, 0],
    ]

    # 根据手势类型调整
    if gesture_type == "thumbs_up":
        # 大拇指向上，其他手指弯曲
        base_hand[4] = [0.3, 0.2, 0]  # 大拇指尖向上
        base_hand[8] = [0.5, 0.5, 0]  # 食指尖弯曲
        base_hand[12] = [0.55, 0.5, 0]
        base_hand[16] = [0.6, 0.5, 0]
        base_hand[20] = [0.65, 0.5, 0]

    elif gesture_type == "peace":
        # V字手势：食指和中指伸展，分开
        base_hand[4] = [0.3, 0.5, 0]  # 大拇指弯曲
        base_hand[8] = [0.45, 0.05, 0]  # 食指伸展，向左
        base_hand[12] = [0.6, 0.05, 0]  # 中指伸展，向右
        base_hand[16] = [0.6, 0.5, 0]  # 无名指弯曲
        base_hand[20] = [0.65, 0.5, 0]  # 小指弯曲

    elif gesture_type == "fist":
        # 握拳：所有手指弯曲
        base_hand[4] = [0.3, 0.5, 0]
        base_hand[8] = [0.5, 0.5, 0]
        base_hand[12] = [0.55, 0.5, 0]
        base_hand[16] = [0.6, 0.5, 0]
        base_hand[20] = [0.65, 0.5, 0]

    elif gesture_type == "number_1":
        # 只有食指伸展
        base_hand[4] = [0.3, 0.5, 0]  # 大拇指弯曲
        base_hand[8] = [0.5, 0.05, 0]  # 食指伸展
        base_hand[12] = [0.55, 0.5, 0]  # 中指弯曲
        base_hand[16] = [0.6, 0.5, 0]
        base_hand[20] = [0.65, 0.5, 0]

    elif gesture_type == "number_2":
        # 食指和中指伸展，靠近（间距小）
        base_hand[4] = [0.3, 0.5, 0]  # 大拇指弯曲
        base_hand[8] = [0.5, 0.05, 0]  # 食指伸展
        base_hand[12] = [0.51, 0.05, 0]  # 中指伸展，非常靠近食指
        base_hand[16] = [0.6, 0.5, 0]  # 无名指弯曲
        base_hand[20] = [0.65, 0.5, 0]  # 小指弯曲

    elif gesture_type == "number_3":
        # 大拇指、食指、中指伸展
        base_hand[4] = [0.3, 0.25, 0]  # 大拇指伸展
        base_hand[8] = [0.5, 0.05, 0]  # 食指伸展
        base_hand[12] = [0.55, 0.05, 0]  # 中指伸展
        base_hand[16] = [0.6, 0.5, 0]  # 无名指弯曲
        base_hand[20] = [0.65, 0.5, 0]  # 小指弯曲

    elif gesture_type == "number_4":
        # 食指、中指、无名指、小指伸展（大拇指弯曲）
        base_hand[4] = [0.3, 0.5, 0]  # 大拇指弯曲
        base_hand[8] = [0.5, 0.05, 0]
        base_hand[12] = [0.55, 0.05, 0]
        base_hand[16] = [0.6, 0.05, 0]
        base_hand[20] = [0.65, 0.05, 0]

    elif gesture_type == "number_5":
        # 所有手指伸展
        base_hand[4] = [0.3, 0.25, 0]
        base_hand[8] = [0.5, 0.05, 0]
        base_hand[12] = [0.55, 0.05, 0]
        base_hand[16] = [0.6, 0.05, 0]
        base_hand[20] = [0.65, 0.05, 0]

    return base_hand

def test_recognition_accuracy():
    """测试识别准确率"""
    print("="*60)
    print("  手语识别准确率测试")
    print("="*60)
    print()

    # 测试用例
    test_cases = [
        ("thumbs_up", "好"),
        ("peace", "和平"),
        ("fist", "加油"),
        ("number_1", "一"),
        ("number_2", "二"),
        ("number_3", "三"),
        ("number_4", "四"),
        ("number_5", "五"),
    ]

    correct = 0
    total = len(test_cases)

    print(f"测试用例数量: {total}\n")

    for gesture_type, expected in test_cases:
        # 生成测试数据
        landmarks = generate_test_gesture(gesture_type)

        # 识别
        result, confidence = improved_recognizer.recognize_static_gesture(landmarks)

        # 判断是否正确
        is_correct = result == expected
        if is_correct:
            correct += 1

        # 输出结果
        status = "✓" if is_correct else "✗"
        print(f"{status} {gesture_type:15} -> 预期: {expected:6} | 识别: {result:6} | 置信度: {confidence:.2f}")

    # 计算准确率
    accuracy = (correct / total) * 100

    print("\n" + "="*60)
    print(f"  测试结果")
    print("="*60)
    print(f"正确: {correct}/{total}")
    print(f"准确率: {accuracy:.1f}%")
    print("="*60)

    return accuracy

def test_supported_gestures():
    """测试支持的手势列表"""
    print("\n" + "="*60)
    print("  支持的手势列表")
    print("="*60)

    gestures = improved_recognizer.get_supported_gestures()
    print(f"\n总计: {len(gestures)} 个手势\n")

    # 按类型分类
    static_gestures = [g for g, v in improved_recognizer.sign_vocabulary.items() if v["type"] == "static"]
    dynamic_gestures = [g for g, v in improved_recognizer.sign_vocabulary.items() if v["type"] == "dynamic"]

    print(f"静态手势 ({len(static_gestures)}个):")
    for i, gesture in enumerate(static_gestures, 1):
        print(f"  {i}. {gesture}")

    print(f"\n动态手势 ({len(dynamic_gestures)}个):")
    for i, gesture in enumerate(dynamic_gestures, 1):
        print(f"  {i}. {gesture}")

    print("="*60)

if __name__ == "__main__":
    import io
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

    # 测试识别准确率
    accuracy = test_recognition_accuracy()

    # 显示支持的手势
    test_supported_gestures()

    print(f"\n✓ 测试完成！当前准确率: {accuracy:.1f}%")

    if accuracy >= 90:
        print("✓ 已达到目标准确率（>90%）")
    else:
        print(f"⚠ 距离目标准确率还差 {90 - accuracy:.1f}%")
