# 🤝 贡献指南 Contributing Guide

感谢你愿意为 **TrendSight** 贡献力量！本项目对社区保持完全开放，以下规范帮助你我高效协作。

## 1. 提交 Issue

- 提交前请先**搜索**是否已存在相同或相近的 Issue；
- Bug 请附上：复现步骤、运行环境（OS / Node 版本）、报错日志（若有）；
- 功能建议请说明**使用场景**与**期望行为**。

## 2. 提交 Pull Request

1. Fork 本仓库并基于最新 `main` 新建独立分支；
2. 遵循 [Conventional Commits](https://www.conventionalcommits.org/zh-hans/) 风格提交；
3. 改动请同步更新对应自测，合并前必须运行：

```bash
node scripts/selftest.js
```

4. 描述里说明改动动机与影响面。

## 3. 提交信息规范

- `feat:` 新功能
- `fix:` 缺陷修复
- `docs:` 文档
- `refactor:` 重构
- `test:` 测试
- `chore:` 构建 / 杂项

## 4. 开发守则

- 保持**零运行时依赖**：新增功能优先使用 Node 内置模块；
- 前端改动需同时兼顾桌面与移动端；
- 绝不引入半成品：未通过自测的代码不得合入 `main`。

> 💡 所有 review 以友好、共建为原则。感谢你的参与！