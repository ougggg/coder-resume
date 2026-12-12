# Personal Profile Website

基于 Astro + TypeScript 静态构建的个人名片网站，以月下山水为背景，呈现一个安静而灵动的个人数字花园。

## 页面与动效

- 原创月夜山水、分层流雾、呼吸光晕、Canvas 流萤与轻微鼠标 / 滚动视差。
- 保留完整技能、经历、项目、简历下载和联系方式，重新组织排版与视觉层次。
- 姓名和核心岗位固定展示，正文 14–15px、技术标签 11px；560px 以下的技能区采用单列。
- 手机折叠菜单、当前章节高亮、键盘焦点与滚动入场。
- 项目优先展示简历中的成果，通过原生折叠控件查看完整技术细节，无需 JavaScript。
- 导航栏可暂停动效，包括场景、悬停位移和页面平滑滚动；选择会在本机保存，且遵循系统“减少动态效果”设置。
- 流萤按远、中、近景分层，正文及导航区域自动避让；字体加载和视窗变化时重新计算阅读区域。
- 场景离开视口或页面进入后台时停止绘制；手机减少粒子，限制画布像素比和绘制频率。
- 无 JavaScript 时正文和导航仍可访问；外部字体加载失败时回退到系统字体。

背景使用本地 `public/assets/fairyland.webp`（约 223 KB）；原始 PNG 和完整生成提示词见 `public/assets/`。浏览器端不加载 UI 框架。

## 个人特色

- 项目区加入 RAG 系统探索：四个可选择节点展示提问、检索、生成与输出，支持鼠标、触屏和方向键 / Home / End。
- 链路基于智慧便民服务平台的已有技术记录，是本地交互示意，不调用模型或收集用户输入。
- 新增缓存、多租户知识隔离、预约并发三个工程决策故事，区分已有实现、项目指标与设计考虑。
- 访问顺序为首屏 → 精选项目 → 经历 → 技能 → 完整项目与工程资料 → 联系方式。精选概览保留成果与实现重点，完整技术说明放在项目详情；RAG、源码证据、工程决策和发布手记按需展开，深链接会自动打开目标所在的折叠区域。
- 以本站的公开源码作为可核验作品，代码节选固定链接至已发布提交；如实标注 AI 辅助协作。
- 工程决策提供可展开的通用方案对照，不将其表述为已发生的备选方案测试。
- 迭代手记引用本站 2026-10-13 的实际 Pages 发布失败与修复记录，不虚构个人开发经历。
- 无 JavaScript 时展示完整链路说明；打印时展开全部节点；光点遵循全局暂停与系统减少动态设置，离开视口或进入后台时停止动画。

## 技术栈

- **核心**: Astro 7.4.2 静态输出、TypeScript strict、原生 CSS 与浏览器交互
- **图标**: FontAwesome 6
- **字体**: Inter, Noto Sans SC (Google Fonts)；标题使用本地 Noto Serif SC 400 子集（约 25 KB）
- **容器化**: Docker 多阶段构建（Node → Alpine Nginx）

## 快速开始

### 本地运行

Windows 可双击根目录的 `启动网站.cmd`，自动打开本地网页；保留终端窗口运行，按 `Ctrl+C` 停止。脚本使用项目自带 Node，不自动安装依赖。需要仅启动服务时可传入 `--no-open`。

使用 npm 9.6.5+ 安装。系统 Node 22.11 可用于安装；项目固定了 Node 22.23.4 开发依赖，npm scripts 自动使用项目运行时，不修改系统 Node。首次安装时外层 npm 可能提示 engine warning；实际构建由项目 Node 执行。

```bash
npm ci
npm run dev
# http://127.0.0.1:4321
npm run check
npm run build
npm test
npm run preview
```

生产产物在 `dist/`；不能再直接打开源码 HTML 或把仓库根目录当作网站发布。开发服务仅监听本机。

### 内容维护

- `src/pages/index.astro`：页面组合；`src/layouts/BaseLayout.astro`：元信息、全局资源及脚本入口。
- `src/components/`：导航、首屏、项目、技能、经历、联系区域；保持原 DOM 类名与锚点。
- `src/data/projects.json`：项目数据。字段为 id、type、number、title、period、outcome（value/unit/label/note）、description、technologies、details，以及可选的 featured（是否精选，默认 false）。
- `src/data/experience.json`：经历数据。字段为 id、period、role、company、可选 description、details。
- `src/data/skills.ts`：技能原文、技术标签与作品锚点；顺序同时驱动技术经纬图和阅读索引。图示表达能力与作品的关联，不表示熟练度评分。新增超过四个方向时自动改为网格索引。
- details 每项包含 text 和可选 label。新增记录可复制相应现有对象并填写真实资料；不要提交占位履历。数组顺序决定完整列表与精选候选顺序。首页最多选取前 3 个 featured 项目，未设置任何精选时回退选取前 3 个；选中案例按 `project-stories.ts` 的叙事顺序展示，未配置叙事的新项目保持原顺序。全部项目入口始终包含完整列表。首屏技术节点从 technologies 自动生成，无需修改背景或布局。
- `src/data/schema.ts`：必填非空、ID 格式与唯一性、月份及起止顺序、非空技术和职责列表校验；构建遇到非法数据会失败。
- 项目 id 同时是标题锚点，更改时须同步技能区及 RAG 的内部链接。工程决策、RAG 示意与事实说明仍在 Projects 组件中，涉及项目事实的更新要同步核对。
- `src/scripts/site.ts`：原生交互，已添加类型；不引入客户端框架。
- `src/scripts/reading-path.ts`：展开锚点目标所在的阅读折叠，支持初始深链接与历史导航。
- `src/scripts/project-rails.ts`：项目章节锚点、阅读位置提示，以及按实际节点位置计算的首屏 SVG 连线。首屏固定呈现当前主项目的技术切片，避免阅读其他章节时因技术名长度不同而发生布局移动；`src/data/profile.ts` 维护首屏身份信息。
- `src/data/project-stories.ts`：精选案例的展示顺序、分层 / 工程链图示与实现记录关联。`ProjectDiagram.astro` 按数据生成节点和连线；无专属叙事的新项目自动显示真实实现重点，不要求修改组件。`project-diagram.ts` 处理技术焦点切换和键盘操作。
- 容量验证可用 `npm run test:scenarios`，仅在忽略目录 `.astro/scenarios/` 生成 1、3、9 项隔离样本，不会改写真实数据，也不要发布这些测试构建。
- `public/style.css` 与 `public/assets/`：原样迁移的样式、图片、字体及许可。

### 部署路径

默认部署在域名根路径 `/`。GitHub Pages 项目站点需在构建前配置（PowerShell）：

```powershell
$env:SITE_BASE='/coder-resume/'
$env:SITE_URL='https://ougggg.github.io'
npm run build
npm test
```

本站 [GitHub Pages](https://ougggg.github.io/coder-resume/) 使用 `gh-pages` 分支根目录。构建和测试通过后，将 `dist/` 内的文件发布到该分支根目录，并保留空文件 `.nojekyll`，确保 `_astro/` 资源可访问。发布提交注明对应源码 SHA。仅推送源码不会更新线上站点。

资源入口使用 Astro BASE_URL，CSS 中图片和字体保持相对路径。切回根路径前清除 SITE_BASE 或设为 `/`。

简历 PDF 沿用原来的远程地址；跨域链接是否直接下载取决于远程响应头和浏览器，可能在浏览器内打开。

标题字体覆盖当前标题、装饰文案及 ASCII 字符。修改标题后请按 `public/assets/fonts/SOURCE.md` 更新子集；字体来源和 OFL 许可证同目录保留。项目指标沿用原简历内容，仓库未提供项目演示地址和真实截图。

### Docker 运行
```bash
# 构建镜像
docker build -t my-profile .

# 运行容器
docker run -d -p 8080:80 --name my-profile-container my-profile
```

访问 `http://localhost:8080` 查看效果。

## License

MIT

---

