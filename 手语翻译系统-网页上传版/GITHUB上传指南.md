# GitHub上传指南

## 📋 准备工作

### 1. 确认文件清理
已完成以下清理：
- ✅ 删除 node_modules 目录
- ✅ 删除 dist 构建目录
- ✅ 删除 __pycache__ 缓存
- ✅ 删除 .env 敏感配置文件
- ✅ 删除 .db 数据库文件

### 2. 已创建的文件
- ✅ README.md - 完整的项目说明文档
- ✅ .gitignore - Git忽略规则
- ✅ LICENSE - MIT开源许可证
- ✅ .env.example - 配置文件模板

---

## 🚀 上传步骤

### 方法一：使用命令行（推荐）

#### 1. 初始化Git仓库
```bash
cd "/c/Users/Luc/Desktop/手语翻译系统-GitHub版"
git init
```

#### 2. 添加所有文件
```bash
git add .
```

#### 3. 创建首次提交
```bash
git commit -m "Initial commit: 手语翻译系统 v1.0

- 完整的Web前端（React + TypeScript + Vite）
- FastAPI后端服务
- Android和iOS移动端
- 嵌入式设备支持
- 手语识别和生成功能
- AI智能对话集成
- 完整的文档和配置"
```

#### 4. 在GitHub创建新仓库
1. 访问 https://github.com/new
2. 仓库名称：`sign-language-translator` 或 `手语翻译系统`
3. 描述：智能手语翻译系统 - 支持实时识别、3D动画生成、AI对话
4. 选择 Public（公开）或 Private（私有）
5. **不要**勾选 "Add a README file"（我们已经有了）
6. **不要**勾选 "Add .gitignore"（我们已经有了）
7. 选择 "MIT License"（或跳过，我们已经有了）
8. 点击 "Create repository"

#### 5. 关联远程仓库
```bash
# 替换 yourusername 为你的GitHub用户名
git remote add origin https://github.com/yourusername/sign-language-translator.git
```

#### 6. 推送到GitHub
```bash
# 推送主分支
git branch -M main
git push -u origin main
```

---

### 方法二：使用GitHub Desktop

#### 1. 打开GitHub Desktop
- 下载地址：https://desktop.github.com/

#### 2. 添加本地仓库
- File -> Add Local Repository
- 选择：`C:\Users\Luc\Desktop\手语翻译系统-GitHub版`
- 点击 "create a repository" 如果提示

#### 3. 创建提交
- 在左下角输入提交信息：
  - Summary: `Initial commit: 手语翻译系统 v1.0`
  - Description: 添加功能描述
- 点击 "Commit to main"

#### 4. 发布到GitHub
- 点击顶部的 "Publish repository"
- 填写仓库名称和描述
- 选择公开或私有
- 点击 "Publish Repository"

---

## 📝 上传后的配置

### 1. 添加仓库描述和标签
在GitHub仓库页面：
- 点击右上角的 ⚙️ Settings
- 在 About 部分添加：
  - Description: `智能手语翻译系统 - 实时识别、3D动画、AI对话`
  - Website: 你的演示网站（如果有）
  - Topics: `sign-language`, `react`, `typescript`, `fastapi`, `mediapipe`, `threejs`, `ai`, `accessibility`

### 2. 启用GitHub Pages（可选）
如果要部署Web前端：
1. Settings -> Pages
2. Source: Deploy from a branch
3. Branch: main -> /网页端/dist
4. Save

### 3. 添加项目徽章
在README.md顶部已经添加了徽章，上传后会自动显示。

---

## ⚠️ 重要提醒

### 安全检查清单
- ✅ 确认没有上传 .env 文件
- ✅ 确认没有上传 API密钥
- ✅ 确认没有上传数据库文件
- ✅ 确认没有上传 node_modules
- ✅ 确认 .gitignore 正确配置

### 如果不小心上传了敏感信息
```bash
# 从Git历史中删除文件
git filter-branch --force --index-filter \
  "git rm --cached --ignore-unmatch 后端/.env" \
  --prune-empty --tag-name-filter cat -- --all

# 强制推送
git push origin --force --all
```

---

## 📦 后续维护

### 更新代码
```bash
# 添加修改
git add .

# 提交
git commit -m "描述你的修改"

# 推送
git push
```

### 创建发布版本
```bash
# 创建标签
git tag -a v1.0.0 -m "Release version 1.0.0"

# 推送标签
git push origin v1.0.0
```

### 分支管理
```bash
# 创建开发分支
git checkout -b develop

# 推送分支
git push -u origin develop
```

---

## 🎯 推荐的仓库设置

### 1. 保护主分支
Settings -> Branches -> Add rule:
- Branch name pattern: `main`
- ✅ Require pull request reviews before merging
- ✅ Require status checks to pass before merging

### 2. 启用Issues
Settings -> General -> Features:
- ✅ Issues

### 3. 添加贡献指南
创建 CONTRIBUTING.md 文件说明如何贡献代码

---

## 📞 需要帮助？

如果遇到问题：
1. 检查 .gitignore 是否正确
2. 确认 Git 已正确安装
3. 检查网络连接
4. 查看 GitHub 文档：https://docs.github.com

---

**准备好了吗？开始上传吧！** 🚀
