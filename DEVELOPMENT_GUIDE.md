# 开发流程和版本管理指南

## 🎯 当前状态
- ✅ 项目已初始化git仓库
- ✅ 完成V1.3.0基线版本提交
- ✅ 创建版本标签 `v1.3.0`
- ⏳ 待推送到GitHub远程仓库

## 📋 日常开发流程

### 1. 功能开发
```bash
# 1. 从主分支创建功能分支
git checkout main
git pull origin main  # 如果已连接远程仓库
git checkout -b feature/功能名称

# 2. 开发过程中定期提交
git add .
git commit -m "feat: 添加新功能描述"

# 3. 功能完成后合并到主分支
git checkout main
git merge feature/功能名称
git branch -d feature/功能名称  # 删除功能分支
```

### 2. 版本发布
```bash
# 1. 更新版本号（在manifest.json中）
# 2. 提交版本更新
git add .
git commit -m "chore: 更新版本到v1.4.0"

# 3. 创建版本标签
git tag -a v1.4.0 -m "版本1.4.0 - 新功能描述"

# 4. 推送到远程（如果已配置）
git push origin main
git push origin v1.4.0
```

### 3. 紧急修复
```bash
# 1. 从最新稳定版本创建修复分支
git checkout v1.3.0
git checkout -b hotfix/修复描述

# 2. 修复问题并测试
git add .
git commit -m "fix: 修复具体问题描述"

# 3. 合并到主分支
git checkout main
git merge hotfix/修复描述

# 4. 创建补丁版本
git tag -a v1.3.1 -m "版本1.3.1 - 修复问题"
```

## 🔄 回溯和恢复操作

### 回到指定版本
```bash
# 查看所有版本标签
git tag

# 查看版本间的差异
git diff v1.2.0 v1.3.0

# 临时切换到指定版本（只读）
git checkout v1.3.0

# 从指定版本创建新分支继续开发
git checkout -b recovery/from-v1.3.0 v1.3.0
```

### 撤销操作
```bash
# 撤销最后一次提交（保留修改）
git reset --soft HEAD~1

# 撤销最后一次提交（丢弃修改）
git reset --hard HEAD~1

# 撤销到指定提交
git reset --hard <commit-hash>
```

## 📝 提交信息规范

使用语义化提交信息：
- `feat:` 新功能
- `fix:` 修复问题
- `docs:` 文档更新
- `style:` 代码格式调整
- `refactor:` 代码重构
- `test:` 测试相关
- `chore:` 构建过程或辅助工具的变动

示例：
```
feat: 添加批量文本处理功能
fix: 修复剪贴板权限检测问题
docs: 更新API配置说明
refactor: 重构AI服务调用逻辑
```

## 🚀 GitHub集成步骤

1. **创建GitHub仓库**
   - 仓库名：`college-counselor-chrome-extension`
   - 描述：`高校辅导员提效Chrome插件`

2. **连接远程仓库**
   ```bash
   git remote add origin https://github.com/你的用户名/college-counselor-chrome-extension.git
   ```

3. **首次推送**
   ```bash
   git push -u origin main
   git push origin --tags
   ```

## 📂 文件结构说明

```
zhanshi/
├── .git/                 # Git版本控制文件
├── .gitignore           # 忽略文件配置
├── manifest.json        # Chrome扩展配置文件
├── background.js        # 后台服务脚本
├── popup.html/js/css    # 插件弹窗界面
├── content.js/css       # 页面内容脚本
├── icons/               # 插件图标
├── README.md            # 用户使用指南
├── fdy_prd.md          # 产品需求文档
├── rules.md            # 业务规则文档
├── test.html           # 测试页面
└── SETUP_GITHUB.md     # GitHub设置指南
```

## ⚠️ 注意事项

1. **敏感信息**：不要提交API密钥等敏感信息
2. **定期备份**：定期推送到远程仓库
3. **分支管理**：保持主分支稳定，在功能分支开发
4. **版本标签**：每个重要版本都要打标签
5. **提交频率**：小步快跑，频繁提交

## 🎉 当前里程碑

- ✅ **V1.3.0** - 完整功能实现（2025-08-12）
  - 智能通讯助手
  - 多AI服务商支持
  - 完善的用户界面
  - 安全特性实现
