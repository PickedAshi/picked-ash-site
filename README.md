# picked-ash-site

picked_ash 的个人网站。原生 HTML / CSS / JavaScript，没有框架，也没有构建步骤。

- **方向**：前端软件
- **目标**：一个能展示个人信息、技能和项目的单页网站；支持分类筛选、深浅色主题（刷新保留）和响应式布局；评阅人 clone 下来就能跑。
- **当前版本**：v0.1.0

## 目录

```
picked-ash-site/
├─ README.md
├─ .gitignore
├─ site/                    # 网站源码，站点根目录
│  ├─ index.html            # 唯一入口：五个视图 + 底部索引
│  ├─ css/style.css         # 主题变量、封面、索引、卡片、抽屉、动画
│  ├─ js/data.js            # 个人信息 / 技能 / 项目数据（与展示逻辑分离）
│  ├─ js/main.js            # 主题、路由、渲染、筛选、索引动画、抽屉
│  ├─ picked_ash-单文件.html # 手机直开的单文件版（生成物，见下）
│  └─ assets/               # 头像与三张项目配图
├─ tools/                   # build-single-file.py：把 site/ 打包成单文件
├─ docs/                    # 需求、Git 说明、AI 协作记录、验收与测试记录
└─ screenshots/             # 360px / 1280px 页面截图
```

入口只有 `site/index.html`。脚本是普通 `<script defer>`，不是 ES Module，`file://` 下也能跑。

## 环境

| 项 | 版本 / 说明 |
| --- | --- |
| 系统 | Windows 11（制作与截图）、Ubuntu 24.04（G3 复现） |
| 浏览器 | Microsoft Edge 145 |
| Python | 3.12（只用 `http.server` 起静态服务，无第三方依赖） |
| Git | 2.43 及以上 |

没有 npm 依赖，没有构建产物，不需要 `npm install`。

## 启动

### 方式一：本地 HTTP 服务（推荐，验收用这个）

```bash
cd picked-ash-site/site
python3 -m http.server 8080 --bind 127.0.0.1
# 浏览器打开 http://127.0.0.1:8080/
```

Windows 下 `python -m http.server 8080` 同理。端口被占就换 8081。

### 方式二：直接双击

双击 `site/index.html` 用浏览器打开即可。`file://` 下浏览器会禁用 `localStorage`，主题仍可切换，只是刷新后不记忆；控制台不会有未捕获异常。

## 单文件版

`site/picked_ash-单文件.html` 把 CSS、JS 和四张图片全部内联，打开时没有任何外部请求，适合发到手机、在微信/文件管理器里直接预览。功能和 `site/index.html` 完全一致。

改完源码后重新生成：

```bash
python3 tools/build-single-file.py
```

脚本会检查有没有漏掉的外部引用，输出文件大小。

## 验收要点

1. 首页有个人信息与联系方式；底部索引可进技能、项目、更多。
2. 项目页 4 个项目、2 个分类；点分类只显示该类，点「全部」恢复；地址栏会带上 `?cat=` 参数，刷新或直接打开链接仍保持筛选。
3. 右上角切换深浅色，刷新后保持；存储不可用时仍可切换。
4. 360px 与 1280px 视口下无横向滚动，导航与按钮可操作。

详细记录见 `docs/验收记录.md`、`docs/测试记录-G2.md`。

## 文档

- `docs/Git基础说明.md`：Git 与 GitHub 的区别、工作区 / 提交 / 远程仓库。
- `docs/需求与目录.md`：需求、目录规划、入口判定与忽略规则。
- `docs/AI协作记录.md`：AI 辅助开发记录。
- `docs/验收记录.md`：F3 验收记录（Edge 145 实测）。
- `docs/测试记录-G2.md`：分类深链功能的验收条件与测试结果。
- `docs/恢复与复现-G3.md`：revert 练习、新目录 clone 复现、v0.1.0 标签。

## 已知问题

- 项目 3、4 为演示数据，卡片上有「演示」标；项目 3 没有配图，用斜线占位。
- 未部署到静态托管；只在 Edge 上测过，Safari 未测。
- 字体使用系统字体栈，不引外部字体，少一个加载失败来源。

## 提交说明

本项目与 G1—G3 使用同一个仓库；`main` 为默认分支，功能开发走 `feature/*` 分支 + Pull Request，恢复练习在 `exercise/recovery` 分支，最终版本打 `v0.1.0` 标签。
