<div align="center">
  <img src="docs/icon.png" alt="瑜伽经" width="80" height="80">

  <h3 align="center">wxapp-PYS 瑜伽经</h3>

  <p align="center">
    帕坦伽利《瑜伽经》中英对照学习微信小程序
    <br />
    微信小程序 · 基础库 3.6+
  </p>

  <img src="docs/qrcode.png" alt="小程序码" width="200" height="200">

  <p align="center">微信扫码直接打开</p>
</div>

## 简介

逐条阅读《瑜伽经》经文，附辨喜（Vivekananda）《Raja-Yoga》（1896，公有领域）注解的中英对照，以及概念、卡片和小测验，帮助系统地学习。

![界面](branding/simulator-screens.png)

## 核心特色

- **经文**：按章节逐条阅读，原文、译文与词汇注释（`gloss`）。
- **注解**：辨喜注解英文原文 + 中文译文，段落一一对应。
- **概念**：核心概念整理成条目。
- **卡片与测验**：复习卡片和选择题自测。
- **我的**：收藏与学习进度。

## 开发

1. 用微信开发者工具打开本目录（`project.config.json` 中 `miniprogramRoot` 为 `miniprogram/`）。
2. 修改注解数据后重新生成：

```bash
python3 tools/build-commentary.py   # source/commentary-*.json → miniprogram/data/commentary.js
```

`.claude/` 里的第三方 AI skills 不在仓库中，可按 `skills-lock.json` 重新安装。
