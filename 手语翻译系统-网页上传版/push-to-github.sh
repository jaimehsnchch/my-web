#!/bin/bash
# GitHub推送脚本

echo "================================"
echo "  手语翻译系统 - GitHub推送"
echo "================================"
echo ""

# 检查是否已配置远程仓库
if git remote get-url origin &> /dev/null; then
    echo "✅ 已配置远程仓库"
    git remote -v
else
    echo "⚠️  尚未配置远程仓库"
    echo ""
    echo "请按以下步骤操作："
    echo ""
    echo "1. 在GitHub创建新仓库："
    echo "   访问: https://github.com/new"
    echo "   仓库名: sign-language-translator"
    echo "   描述: 智能手语翻译系统 - 实时识别、3D动画、AI对话"
    echo "   选择: Public 或 Private"
    echo "   不要勾选任何初始化选项"
    echo ""
    echo "2. 创建后，运行以下命令关联仓库："
    echo "   git remote add origin https://github.com/你的用户名/仓库名.git"
    echo ""
    echo "3. 然后再次运行此脚本"
    exit 1
fi

echo ""
echo "准备推送到GitHub..."
echo ""

# 推送到main分支
git branch -M main
git push -u origin main

if [ $? -eq 0 ]; then
    echo ""
    echo "================================"
    echo "  ✅ 推送成功！"
    echo "================================"
    echo ""
    echo "🎉 你的项目已成功上传到GitHub！"
    echo ""
    echo "📝 后续建议："
    echo "  1. 在GitHub仓库页面添加描述和标签"
    echo "  2. 启用Issues功能"
    echo "  3. 添加项目演示截图"
    echo "  4. 考虑部署到Vercel/Netlify"
    echo ""
else
    echo ""
    echo "================================"
    echo "  ❌ 推送失败"
    echo "================================"
    echo ""
    echo "可能的原因："
    echo "  1. 网络连接问题"
    echo "  2. 远程仓库地址错误"
    echo "  3. 没有推送权限"
    echo ""
    echo "请检查错误信息并重试"
fi
