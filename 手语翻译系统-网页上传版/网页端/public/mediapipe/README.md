# MediaPipe 模型文件说明

## ⚠️ 重要提示

由于GitHub网页上传限制（单个文件<25MB），以下大文件已被移除：

### 已移除的文件
- `vision_wasm_internal.wasm` (11MB)
- `vision_wasm_nosimd_internal.wasm` (11MB)
- `hand_landmarker.task` (7.5MB)

### 📦 如何获取这些文件

**方法1：自动下载（推荐）**

项目首次运行时会自动从CDN下载这些文件。无需手动操作。

**方法2：手动下载**

如果自动下载失败，可以手动下载：

1. **MediaPipe WASM文件**
   - 下载地址：https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm/
   - 下载文件：
     - `vision_wasm_internal.wasm`
     - `vision_wasm_internal.js`
     - `vision_wasm_nosimd_internal.wasm`
     - `vision_wasm_nosimd_internal.js`
   - 放置位置：`网页端/public/mediapipe/`

2. **Hand Landmarker模型**
   - 下载地址：https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task
   - 放置位置：`网页端/public/models/hand_landmarker.task`

**方法3：使用npm安装**

```bash
cd 网页端
npm install
# MediaPipe文件会自动复制到public目录
```

### 🔧 配置说明

项目已配置为优先使用CDN加载，如果CDN不可用，会自动回退到本地文件。

### 📝 .gitignore配置

这些大文件已添加到`.gitignore`，不会被提交到Git仓库：

```
# MediaPipe大文件
网页端/public/mediapipe/*.wasm
网页端/public/models/*.task
```

### ✅ 验证安装

运行项目后，检查浏览器控制台：
- 如果看到"MediaPipe loaded successfully"，说明加载成功
- 如果看到错误，请按照上述方法手动下载文件

---

**注意**：这些文件仅在开发和运行时需要，不影响代码的查看和学习。
