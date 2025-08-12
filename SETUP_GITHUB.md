# GitHub仓库设置指南

## 1. 在GitHub上创建新仓库

1. 访问 https://github.com/new
2. 仓库名称建议：`college-counselor-chrome-extension`
3. 描述：`高校辅导员提效Chrome插件 - AI驱动的智能通讯助手`
4. 选择 Public 或 Private（根据需要）
5. 不要初始化README、.gitignore或LICENSE（因为本地已有）
6. 点击"Create repository"

## 2. 添加远程仓库（将下面的USERNAME替换为你的GitHub用户名）

```bash
git remote add origin https://github.com/USERNAME/college-counselor-chrome-extension.git
```

## 3. 推送到GitHub

```bash
# 推送主分支
git push -u origin main

# 如果遇到权限问题，可能需要使用personal access token
# 在GitHub Settings > Developer settings > Personal access tokens 创建token
```

## 4. 后续开发流程建议

### 功能开发分支策略
```bash
# 创建新功能分支
git checkout -b feature/新功能名称

# 开发完成后合并到主分支
git checkout main
git merge feature/新功能名称
git branch -d feature/新功能名称
```

### 版本标签管理
```bash
# 发布新版本时打标签
git tag -a v1.3.0 -m "版本1.3.0 - 完整功能实现"
git push origin v1.3.0
```

### 紧急回溯操作
```bash
# 查看提交历史
git log --oneline

# 回退到指定提交（软回退，保留修改）
git reset --soft <commit-hash>

# 回退到指定提交（硬回退，丢弃修改）
git reset --hard <commit-hash>

# 创建新分支从指定提交开始
git checkout -b hotfix/回溯修复 <commit-hash>
```
