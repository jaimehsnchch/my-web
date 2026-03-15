# 开发指南

## 环境要求

### Web端
- Node.js 18+
- npm 或 yarn

### 后端
- Python 3.10+
- pip

### 移动端
- Android: Android Studio, JDK 17+
- iOS: Xcode 14+, macOS

### 嵌入式
- 硬件：Raspberry Pi 4 或 Jetson Nano
- 操作系统：Ubuntu 20.04+

## 快速开始

### 1. Web端开发

```bash
cd web
npm install
npm run dev
```

访问 http://localhost:5173

### 2. 后端开发

```bash
cd backend

# 创建虚拟环境
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# 安装依赖
pip install -r requirements.txt

# 复制环境变量配置
cp .env.example .env
# 编辑 .env 文件，填入实际配置

# 启动服务器
python main.py
```

访问 http://localhost:8000/docs 查看API文档

### 3. Android开发

```bash
cd android
# 使用Android Studio打开项目
```

### 4. iOS开发

```bash
cd ios
# 使用Xcode打开项目
```

## 项目结构

```
sign-language-translator/
├── web/                    # Web前端
│   ├── src/
│   │   ├── components/     # React组件
│   │   ├── hooks/          # 自定义Hooks
│   │   ├── stores/         # 状态管理
│   │   ├── types/          # TypeScript类型
│   │   └── utils/          # 工具函数
│   └── package.json
│
├── backend/                # 后端服务
│   ├── app/
│   │   ├── api/            # API路由
│   │   ├── models/         # 数据模型
│   │   ├── services/       # 业务逻辑
│   │   └── utils/          # 工具函数
│   ├── main.py             # 入口文件
│   └── requirements.txt
│
├── android/                # Android应用
├── ios/                    # iOS应用
├── embedded/               # 嵌入式代码
├── ai-models/              # AI模型
└── docs/                   # 文档
```

## 核心功能实现

### 手语识别流程

1. 摄像头捕获视频流
2. MediaPipe提取手部关键点（21个点）
3. 关键点数据输入识别模型
4. 模型输出识别结果
5. 显示识别文字

### 手语生成流程

1. 用户输入文字
2. 文字分词和语义分析
3. 查询手语词典
4. 生成手语动作序列
5. 3D动画渲染展示

### AI对话流程

1. 用户发送消息
2. 后端调用大模型API
3. 大模型返回回复
4. 前端展示对话内容

## API接口

### 手语识别

```
POST /api/recognition/video
POST /api/recognition/realtime
```

### 手语生成

```
POST /api/generation/text-to-sign
```

### AI对话

```
POST /api/chat/send
```

### 用户管理

```
GET /api/user/profile
POST /api/user/progress
```

## 技术要点

### MediaPipe集成

MediaPipe是Google开发的机器学习框架，提供手部关键点检测功能。

```typescript
// Web端使用示例
import { HandLandmarker } from '@mediapipe/tasks-vision';

const landmarker = await HandLandmarker.createFromOptions(vision, {
  numHands: 2,
  minHandDetectionConfidence: 0.5,
});
```

### Three.js 3D渲染

用于展示手语动画的3D虚拟人物。

```typescript
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
```

### 大模型集成

支持多种大模型API：

- Claude API (Anthropic)
- OpenAI GPT-4
- 国内大模型（文心一言、通义千问等）

## 部署

### Web端部署

```bash
cd web
npm run build
# 将dist目录部署到静态服务器
```

### 后端部署

```bash
# 使用Docker
docker build -t sign-language-api .
docker run -p 8000:8000 sign-language-api

# 或使用Gunicorn
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker
```

### 移动端发布

- Android: 生成APK或AAB文件，上传到Google Play
- iOS: 打包IPA文件，上传到App Store

### 嵌入式部署

1. 准备硬件设备（Raspberry Pi/Jetson Nano）
2. 安装操作系统
3. 部署模型和代码
4. 配置自动启动

## 常见问题

### Q: 摄像头无法访问？
A: 检查浏览器权限设置，确保允许访问摄像头。

### Q: 识别准确率低？
A: 确保光线充足，手势清晰，距离摄像头适中。

### Q: 大模型API调用失败？
A: 检查API密钥是否正确，网络连接是否正常。

## 贡献指南

欢迎提交Issue和Pull Request！

## 许可证

MIT License
