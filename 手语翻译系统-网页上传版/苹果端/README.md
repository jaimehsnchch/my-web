# iOS 手语翻译应用

## 项目说明

这是手语翻译系统的iOS客户端，使用Swift和SwiftUI开发。

## 技术栈

- **语言**: Swift 5.9+
- **UI框架**: SwiftUI
- **架构**: MVVM
- **相机**: AVFoundation
- **手势识别**: Vision Framework + CoreML
- **网络**: URLSession / Alamofire
- **异步**: Swift Concurrency (async/await)

## 功能模块

1. **手语识别** - 使用摄像头实时识别手语
2. **手语生成** - 文字转手语动画展示
3. **AI助手** - 智能对话和学习辅导
4. **学习中心** - 手语词典和学习资源

## 开发环境要求

- macOS 13.0+ (Ventura)
- Xcode 15.0+
- iOS 14.0+ (最低支持版本)
- Swift 5.9+

## 快速开始

### 1. 打开项目

```bash
# 使用Xcode打开项目
open SignLanguageTranslator.xcodeproj
```

### 2. 安装依赖（如果使用CocoaPods）

```bash
cd ios
pod install
open SignLanguageTranslator.xcworkspace
```

### 3. 配置API地址

在 `Config.swift` 中配置后端API地址：

```swift
struct Config {
    static let apiBaseURL = "http://your-backend-url:8000"
}
```

### 4. 运行应用

1. 选择目标设备（模拟器或真机）
2. 点击 Run 按钮（⌘R）
3. 等待应用编译和启动

## 项目结构

```
ios/
├── SignLanguageTranslator/
│   ├── App/
│   │   ├── SignLanguageTranslatorApp.swift  # 应用入口
│   │   └── ContentView.swift                # 主视图
│   ├── Views/
│   │   ├── RecognitionView.swift           # 识别界面
│   │   ├── GenerationView.swift            # 生成界面
│   │   ├── ChatView.swift                  # 对话界面
│   │   └── LearnView.swift                 # 学习界面
│   ├── ViewModels/
│   │   ├── RecognitionViewModel.swift
│   │   ├── GenerationViewModel.swift
│   │   ├── ChatViewModel.swift
│   │   └── LearnViewModel.swift
│   ├── Models/
│   │   ├── SignWord.swift
│   │   ├── ChatMessage.swift
│   │   └── RecognitionResult.swift
│   ├── Services/
│   │   ├── CameraService.swift
│   │   ├── HandDetectionService.swift
│   │   └── APIService.swift
│   ├── Utils/
│   │   └── Extensions.swift
│   └── Resources/
│       ├── Assets.xcassets
│       └── Info.plist
├── SignLanguageTranslator.xcodeproj
└── Podfile (可选)
```

## 权限说明

应用需要在 `Info.plist` 中添加以下权限：

```xml
<key>NSCameraUsageDescription</key>
<string>需要使用摄像头进行手语识别</string>

<key>NSMicrophoneUsageDescription</key>
<string>需要使用麦克风进行语音输入</string>
```

## 主要代码示例

### 应用入口 (SignLanguageTranslatorApp.swift)

```swift
import SwiftUI

@main
struct SignLanguageTranslatorApp: App {
    var body: some Scene {
        WindowGroup {
            ContentView()
        }
    }
}
```

### 主视图 (ContentView.swift)

```swift
import SwiftUI

struct ContentView: View {
    @State private var selectedTab = 0

    var body: some View {
        TabView(selection: $selectedTab) {
            RecognitionView()
                .tabItem {
                    Label("识别", systemImage: "video")
                }
                .tag(0)

            GenerationView()
                .tabItem {
                    Label("生成", systemImage: "hand.raised")
                }
                .tag(1)

            ChatView()
                .tabItem {
                    Label("AI助手", systemImage: "message")
                }
                .tag(2)

            LearnView()
                .tabItem {
                    Label("学习", systemImage: "book")
                }
                .tag(3)
        }
    }
}
```

### 识别视图 (RecognitionView.swift)

```swift
import SwiftUI

struct RecognitionView: View {
    @StateObject private var viewModel = RecognitionViewModel()

    var body: some View {
        NavigationView {
            VStack {
                Text("🎥 手语识别")
                    .font(.largeTitle)
                    .padding()

                Text("摄像头功能开发中...")
                    .foregroundColor(.gray)

                Spacer()

                Button(action: {
                    viewModel.startRecognition()
                }) {
                    Text("开始识别")
                        .font(.headline)
                        .foregroundColor(.white)
                        .padding()
                        .background(Color.blue)
                        .cornerRadius(10)
                }
                .padding()
            }
            .navigationTitle("手语识别")
        }
    }
}
```

## 开发状态

- ✅ 项目框架规划完成
- ⏳ Xcode项目创建中
- ⏳ 基础UI界面开发中
- ⏳ 摄像头功能开发中
- ⏳ Vision Framework集成开发中
- ⏳ API对接开发中

## 下一步开发计划

1. 创建Xcode项目
2. 实现基础UI界面
3. 集成AVFoundation实现摄像头
4. 集成Vision Framework进行手势检测
5. 实现与后端API的通信
6. 完善四大功能模块
7. 添加本地数据存储（CoreData/Realm）
8. 性能优化和测试

## 构建和发布

### 开发版本

1. 选择开发证书和Provisioning Profile
2. 选择真机设备
3. 点击 Run (⌘R)

### TestFlight测试

1. Archive项目 (Product -> Archive)
2. 上传到App Store Connect
3. 配置TestFlight测试
4. 邀请测试用户

### App Store发布

1. 准备应用截图和描述
2. 配置App Store Connect
3. 提交审核
4. 等待审核通过

## 常见问题

### Q: 真机调试失败？
A: 检查开发者证书和Provisioning Profile是否正确配置。

### Q: 模拟器无法使用摄像头？
A: 模拟器不支持真实摄像头，需要使用真机测试。

### Q: 编译错误？
A: 确保Xcode版本和Swift版本符合要求。

## 性能优化建议

1. 使用 Instruments 进行性能分析
2. 优化图像处理性能
3. 合理使用缓存
4. 异步处理耗时操作
5. 减少内存占用

## 贡献指南

欢迎提交Issue和Pull Request！

## 许可证

MIT License

---

**注意**: 由于iOS开发需要macOS和Xcode环境，完整的项目文件需要在Mac上使用Xcode创建。本文档提供了项目结构和代码示例，可以作为开发参考。
