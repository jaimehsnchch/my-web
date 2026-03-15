# 手语翻译系统

<div align="center">

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Platform](https://img.shields.io/badge/platform-Web%20%7C%20Android%20%7C%20iOS%20%7C%20Embedded-brightgreen)
![Status](https://img.shields.io/badge/status-Active-success)

一个功能完整的跨平台智能手语翻译系统，支持实时手语识别、文字转手语动画、AI智能对话等功能。

[功能特性](#功能特性) • [技术栈](#技术栈) • [快速开始](#快速开始) • [项目结构](#项目结构) • [部署](#部署) • [贡献](#贡献)

</div>

---

## ✨ 功能特性

### 核心功能
- 🎥 **实时手语识别** - 基于MediaPipe的高精度手语识别（支持20+静态手势，8种动态手势）
- 🤟 **手语生成动画** - 3D手语动画展示（83个词汇库，支持5档速度控制）
- 🤖 **AI智能助手** - 集成大语言模型，提供智能对话和学习辅导
- 📚 **手语学习中心** - 完整的手语词典、分级学习课程、练习模式

### 平台支持
- 🌐 **Web网站** - 响应式设计，支持所有现代浏览器
- 📱 **Android应用** - 原生Kotlin开发
- 🍎 **iOS应用** - 原生Swift开发
- 🔌 **嵌入式设备** - 支持Raspberry Pi、Jetson Nano等

---

## 🛠️ 技术栈

### 前端 (Web)
- **框架**: React 19 + TypeScript 5.9
- **构建工具**: Vite 7.3
- **3D渲染**: Three.js + React Three Fiber
- **手势识别**: MediaPipe Tasks Vision
- **AI推理**: TensorFlow.js
- **状态管理**: Zustand
- **样式**: Tailwind CSS 4.2

### 后端
- **框架**: Python FastAPI
- **数据库**: SQLite (开发) / PostgreSQL (生产)
- **缓存**: Redis
- **认证**: JWT
- **AI集成**: 支持多种大模型API（硅基流动、智谱AI、通义千问等）

### 移动端
- **Android**: Kotlin + Jetpack Compose + CameraX + MediaPipe
- **iOS**: Swift + SwiftUI + AVFoundation + MediaPipe

### 嵌入式
- **语言**: C/C++ + Python
- **AI框架**: TensorFlow Lite
- **硬件支持**: Raspberry Pi 4、Jetson Nano

---

## 📁 项目结构

```
sign-language-translator/
├── 网页端/              # Web前端应用
│   ├── src/
│   │   ├── components/  # React组件
│   │   ├── hooks/       # 自定义Hooks
│   │   ├── utils/       # 工具函数
│   │   ├── stores/      # 状态管理
│   │   └── types/       # TypeScript类型
│   ├── package.json
│   └── vite.config.ts
├── 后端/                # 后端服务
│   ├── app/
│   │   ├── api/         # API路由
│   │   ├── models/      # 数据模型
│   │   ├── services/    # 业务逻辑
│   │   └── utils/       # 工具函数
│   ├── main.py
│   └── requirements.txt
├── 安卓端/              # Android应用
├── 苹果端/              # iOS应用
├── 嵌入式/              # 嵌入式代码
├── AI模型/              # 机器学习模型
├── 共享代码/            # 跨平台共享代码
└── 文档/                # 项目文档
```

---

## 🚀 快速开始

### 前置要求
- Node.js 18+ 和 npm/yarn/pnpm
- Python 3.10+
- Git

### 1. 克隆项目
```bash
git clone https://github.com/yourusername/sign-language-translator.git
cd sign-language-translator
```

### 2. 启动Web前端

```bash
cd 网页端
npm install
cp .env.example .env
npm run dev
```

访问 http://localhost:5173

### 3. 启动后端服务

```bash
cd 后端
pip install -r requirements.txt
cp .env.example .env
# 编辑 .env 文件，配置API密钥
python main.py
```

后端运行在 http://localhost:8000

---

## ⚙️ 配置说明

### 前端配置 (.env)
```env
VITE_API_URL=http://localhost:8000
```

### 后端配置 (.env)
```env
# 数据库配置
DATABASE_URL=sqlite:///sign_language.db
REDIS_URL=redis://localhost:6379/0

# JWT配置（生产环境请使用随机密钥）
SECRET_KEY=your-secret-key-change-this-in-production
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# 大模型API配置（选择一个配置即可）

# 硅基流动（推荐，国内访问快）
# 注册地址：https://cloud.siliconflow.cn
SILICONFLOW_API_KEY=your_api_key_here

# 智谱AI GLM-4
# 注册地址：https://open.bigmodel.cn
ZHIPU_API_KEY=your_api_key_here

# 阿里通义千问
# 注册地址：https://dashscope.aliyun.com
QWEN_API_KEY=your_api_key_here

# 服务器配置
HOST=0.0.0.0
PORT=8000
DEBUG=True

# CORS配置
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
```

---

## 📊 性能指标

| 指标 | 数值 | 说明 |
|------|------|------|
| 构建时间 | ~5秒 | 生产环境构建 |
| 首次加载 | ~1秒 | Gzip后383KB |
| 识别延迟 | ~100ms | 实时手语识别 |
| 动画帧率 | 60fps | 3D手语动画 |
| 支持手势 | 28+ | 静态+动态手势 |
| 词汇库 | 83个 | 持续扩充中 |

---

## 🎯 功能演示

### 手语识别
实时识别用户的手语动作并转换为文字，支持：
- 静态手势识别（数字、字母、常用词）
- 动态手势识别（挥手、点赞等）
- 多手势连续识别
- 识别结果平滑处理

### 手语生成
将文字转换为3D手语动画：
- 83个常用词汇
- 流畅的3D动画展示
- 可调节播放速度（5档）
- 支持多词连续播放

### AI对话
集成大语言模型的智能助手：
- 自然语言对话
- 手语学习辅导
- 对话历史记录
- 多模型支持

---

## 🔧 开发指南

### 代码规范
- 前端：遵循 ESLint + TypeScript 规范
- 后端：遵循 PEP 8 Python 规范
- 提交：使用语义化提交信息

### 构建优化
项目已实施以下优化：
- ✅ 代码分割（主bundle仅117KB）
- ✅ 生产环境自动移除console
- ✅ Tree-shaking优化
- ✅ Gzip压缩

### 测试
```bash
# 前端测试
cd 网页端
npm run test

# 后端测试
cd 后端
pytest
```

---

## 📦 部署

### Web前端部署
```bash
cd 网页端
npm run build
# 将 dist/ 目录部署到Web服务器
```

支持部署到：
- Vercel / Netlify（推荐）
- Nginx / Apache
- 云服务器（阿里云、腾讯云等）

### 后端部署
```bash
cd 后端
# 使用 gunicorn 或 uvicorn
uvicorn main:app --host 0.0.0.0 --port 8000
```

推荐使用 Docker 部署：
```bash
docker-compose up -d
```

---

## 🤝 贡献

欢迎贡献代码、报告问题或提出建议！

### 贡献流程
1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

### 开发计划
- [ ] 扩充手语词汇库（目标500+）
- [ ] 优化识别算法准确率
- [ ] 添加多语言支持
- [ ] 实现离线模式
- [ ] 添加社区分享功能

---

## 📄 许可证

本项目采用 MIT 许可证 - 查看 [LICENSE](LICENSE) 文件了解详情

---

## 🙏 致谢

- [MediaPipe](https://mediapipe.dev/) - 手势识别框架
- [Three.js](https://threejs.org/) - 3D渲染引擎
- [FastAPI](https://fastapi.tiangolo.com/) - 现代Python Web框架
- [React](https://react.dev/) - 用户界面库

---

## 📞 联系方式

- 项目主页：[GitHub](https://github.com/yourusername/sign-language-translator)
- 问题反馈：[Issues](https://github.com/yourusername/sign-language-translator/issues)
- 邮箱：your.email@example.com

---

<div align="center">

**如果这个项目对你有帮助，请给一个 ⭐️ Star！**

Made with ❤️ by [Your Name]

</div>
