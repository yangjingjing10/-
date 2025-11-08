# 酒馆一起听 🎵

一个为 SillyTavern 设计的音乐播放和计时插件，让你在和角色聊天时可以一起听歌并记录聊天时间。

## 功能特点

- 🎵 **音乐播放**：支持通过 URL 或本地文件上传音乐
- ⏱️ **独立计时**：每个角色都有独立的计时器，时间可以累计
- 💾 **数据持久化**：使用 localStorage 保存每个角色的音乐和计时数据
- 🎨 **简洁界面**：美观易用的用户界面
- 🌙 **主题支持**：支持亮色和暗色主题

## 安装方法

### 方法一：通过 GitHub 安装（推荐）

1. 将本仓库上传到 GitHub（确保仓库是公开的）
2. 在 SillyTavern 中打开扩展管理界面
3. 点击"从 GitHub 安装"
4. 输入你的 GitHub 仓库地址：`https://github.com/yourusername/酒馆一起听`
5. 点击安装

### 方法二：本地安装

1. 将整个插件文件夹复制到 SillyTavern 的 `extensions` 目录
2. 重启 SillyTavern
3. 在扩展管理界面中启用"酒馆一起听"插件

## 使用方法

1. **加载音乐**：
   - 方式一：点击"选择文件"按钮，从本地选择音频文件
   - 方式二：在输入框中输入音乐 URL，然后点击"加载URL"

2. **播放音乐**：
   - 点击"播放"按钮开始播放音乐
   - 音乐播放时会自动开始计时

3. **查看计时**：
   - 界面顶部显示当前角色的累计时间和本次聊天时间
   - 每个角色的计时数据是独立保存的

4. **切换角色**：
   - 切换角色时，计时器会自动停止
   - 每个角色可以设置不同的音乐

## 文件结构

```
酒馆一起听/
├── manifest.json      # 插件清单文件
├── index.js          # 主插件逻辑
├── style.css         # 样式文件
└── README.md         # 说明文档
```

## 技术说明

- 使用 `window.SillyTavern.registerExtension` API 注册插件
- 使用 HTML5 Audio API 播放音乐
- 使用 localStorage 存储数据
- 支持自动检测角色切换

## 注意事项

- 音乐 URL 必须是可访问的公开链接
- 本地文件上传后会在浏览器中创建临时 URL，刷新页面后需要重新上传
- 计时数据保存在浏览器的 localStorage 中，清除浏览器数据会丢失

## 开发说明

### manifest.json 配置

```json
{
    "display_name": "酒馆一起听",
    "version": "1.0.0",
    "author": "Your Name",
    "description": "在和角色聊天时一起听歌并计时",
    "entry": "index.js"
}
```

### 主要 API

- `window.SillyTavern.registerExtension()` - 注册扩展
- `localStorage` - 数据存储
- `HTMLAudioElement` - 音频播放

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！

## 更新日志

### v1.0.0
- 初始版本
- 支持音乐播放和计时功能
- 支持 URL 和本地上传
- 每个角色独立计时

