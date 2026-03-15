# Android 手语翻译应用

## 项目说明

这是手语翻译系统的Android客户端，使用Kotlin和Jetpack Compose开发。

## 技术栈

- **语言**: Kotlin
- **UI框架**: Jetpack Compose
- **架构**: MVVM
- **相机**: CameraX
- **手势识别**: MediaPipe Android SDK
- **网络**: Retrofit + OkHttp
- **异步**: Kotlin Coroutines

## 功能模块

1. **手语识别** - 使用摄像头实时识别手语
2. **手语生成** - 文字转手语动画展示
3. **AI助手** - 智能对话和学习辅导
4. **学习中心** - 手语词典和学习资源

## 开发环境要求

- Android Studio Hedgehog | 2023.1.1 或更高版本
- JDK 17
- Android SDK 26+ (最低支持Android 8.0)
- Gradle 8.0+

## 快速开始

### 1. 打开项目

```bash
# 使用Android Studio打开项目
File -> Open -> 选择 android 目录
```

### 2. 同步依赖

Android Studio会自动同步Gradle依赖，如果没有自动同步：

```
File -> Sync Project with Gradle Files
```

### 3. 配置API地址

在 `app/src/main/java/com/signlanguage/translator/utils/Constants.kt` 中配置后端API地址：

```kotlin
const val API_BASE_URL = "http://your-backend-url:8000"
```

### 4. 运行应用

1. 连接Android设备或启动模拟器
2. 点击 Run 按钮（绿色三角形）
3. 选择目标设备
4. 等待应用安装和启动

## 项目结构

```
android/
├── app/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/signlanguage/translator/
│   │   │   │   ├── MainActivity.kt          # 主Activity
│   │   │   │   ├── ui/
│   │   │   │   │   ├── screens/            # 界面组件
│   │   │   │   │   └── theme/              # 主题配置
│   │   │   │   ├── data/                   # 数据层
│   │   │   │   └── utils/                  # 工具类
│   │   │   ├── res/                        # 资源文件
│   │   │   └── AndroidManifest.xml         # 清单文件
│   │   └── test/                           # 测试代码
│   └── build.gradle                        # 应用级构建配置
├── build.gradle                            # 项目级构建配置
└── settings.gradle                         # 项目设置
```

## 权限说明

应用需要以下权限：

- `CAMERA` - 用于手语识别功能
- `INTERNET` - 用于API通信
- `ACCESS_NETWORK_STATE` - 检查网络状态

## 开发状态

- ✅ 项目框架搭建完成
- ✅ 基础UI界面完成
- ⏳ 摄像头功能开发中
- ⏳ MediaPipe集成开发中
- ⏳ API对接开发中

## 下一步开发计划

1. 集成CameraX实现摄像头预览
2. 集成MediaPipe进行手势检测
3. 实现与后端API的通信
4. 完善四大功能模块
5. 添加本地数据存储
6. 性能优化和测试

## 构建APK

### Debug版本

```bash
./gradlew assembleDebug
```

APK位置: `app/build/outputs/apk/debug/app-debug.apk`

### Release版本

```bash
./gradlew assembleRelease
```

需要配置签名密钥。

## 常见问题

### Q: Gradle同步失败？
A: 检查网络连接，确保可以访问Maven仓库。可以配置国内镜像。

### Q: 模拟器无法使用摄像头？
A: 在AVD设置中启用摄像头，或使用真实设备测试。

### Q: 编译错误？
A: 确保JDK版本为17，Android SDK已正确安装。

## 贡献指南

欢迎提交Issue和Pull Request！

## 许可证

MIT License
