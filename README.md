# GitHub Pages 静态个人网站

这是一个可直接部署到 GitHub Pages 的纯静态版本。网页最终只由 HTML、CSS、JavaScript 和 JSON 组成；不需要 Express 服务器。

## 发布一篇文章

1. 将 Markdown 文件放到 `content/posts/`。
2. 提交并推送到 GitHub 的 `main` 分支。
3. GitHub Actions 会自动生成 `dist/` 并部署到 GitHub Pages。

本地构建命令：

```powershell
npm run build
```

构建完成后，用任意静态网页服务器打开 `dist/`。部署时在 GitHub 仓库的 **Settings → Pages → Build and deployment** 中选择 **GitHub Actions**。

## 个人信息

修改 `site/data/profile.json` 可以更新昵称、简介、头像和社交链接。
