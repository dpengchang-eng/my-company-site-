# 番茄钟（Pomodoro）

基于 [Next.js 14](https://nextjs.org/)（App Router + TypeScript）的极简番茄钟，作为星河科技站点的子项目。

## 功能

- 三种模式：专注 25 分钟 / 短休息 5 分钟 / 长休息 15 分钟
- 每完成 4 个专注番茄自动进入长休息
- 进度环动画 + 模式切换时背景渐变
- 浏览器标签页同步显示倒计时
- 完成时蜂鸣提示（Web Audio，无需音频文件）
- 可自定义各模式时长（1–120 分钟）

## 本地开发

```bash
cd pomodoro
npm install
npm run dev
```

打开 <http://localhost:3000>。

## 生产构建

```bash
npm run build
npm run start
```
