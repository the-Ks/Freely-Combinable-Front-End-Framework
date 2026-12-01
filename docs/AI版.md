# 通用管理后台框架 · AI 版规格（机器可读）

> 面向 AI 编码助手的结构化规格：配置内核、功能注册表、场景决策表、改动指引。
> 人类阅读版见《人阅版》，后端接口契约见《接口说明》。

---

## 1. 一句话定位

Vue 3 + Vite + Element Plus 通用管理后台框架；观感（配色/字体/形态/明暗/密度/圆角/动效）
与结构（布局/模块/页面）全部参数化，业务代码零侵入；配置持久化于 localStorage，
支持整套方案套用、随机搭配、导入导出。

## 2. 配置内核（framework-config.json）

来源：`src/config/framework.js`（注册表）+ `src/store/modules/settings.js`（Pinia store）。

```jsonc
{
  "version": 2,                  // CONFIG_VERSION
  "schemeId": "admin",           // 6 方案 id 之一；null = 自定义组合
  "palette": "mist",             // 16 选 1
  "font": "rounded",             // 4 选 1
  "skin": "plain",               // 4 选 1
  "layout": "top",               // 4 选 1
  "mode": "light",               // light | dark | auto
  "density": "cozy",             // compact | cozy | relaxed
  "radius": "soft",              // none | soft | round
  "motion": "normal",            // off | calm | normal | lively
  "fontScale": 1,                // 0.85 ~ 1.4
  "radiusScale": 1,               // 0.6 ~ 1.8
  "primaryOverride": "",          // HEX 6 位或空串（空 = 跟随配色）
  "showBreadcrumb": true,
  "showHomeButton": true,
  "sidebarCollapsed": false,
  "tagsView": true,              // 多页签导航显隐；false 时退化为普通 keep-alive
  "modules": [                   // 8 模块，顺序即展示顺序
    { "id": "welcome", "enabled": true, "span": 12 }
  ],
  "recent": []                   // 自动维护，最多 8 条，不用手写
}
```

归一化规则（`normalizeConfig`）：任何来源（localStorage / 导入 / 旧版）的非法值自动回退默认，
模块顺序按注册表兜底，span 只接受 4/6/8/12。**改配置一律走 store action，不要直改 config。**

## 3. 功能注册表

| 轴 | id 全集 | 默认 | 生效机制 |
| --- | --- | --- | --- |
| 布局 | `top` `sidebar` `rail` `hybrid` | top | `html[data-layout]` + layout/index.vue 四分支 |
| 配色 | `classic` `tech` `nature` `ink` `mist` `ocean` `dawn` `gold` `brown` `red` `orange` `pink` `purple` `blue` `teal` `green` | mist | `html[data-palette]` + theme.scss 16 组 CSS 变量 |
| 字体 | `rounded` `grotesk` `serif` `kai` | rounded | `html[data-font]` → `--retire-family-*` |
| 形态 | `plain` `tech` `organic` `literati` | plain | `html[data-skin]` → 圆角/纹样/投影 |
| 明暗 | `light` `dark` `auto` | light | `html[data-mode]` + prefers-color-scheme 监听 |
| 密度 | `compact` `cozy` `relaxed` | cozy | `html[data-density]` → 间距变量 |
| 圆角 | `none` `soft` `round` | soft | `html[data-radius]` × radiusScale |
| 动效 | `off` `calm` `normal` `lively` | normal | `html[data-motion]` → `--retire-ease/dur` |

工作台模块（`MODULE_REGISTRY`，`span ∈ {4,6,8,12}`）：

| id | 默认启用 | 默认 span | 组件 |
| --- | --- | --- | --- |
| welcome | ✓ | 12 | WelcomeWidget.vue |
| quick | ✓ | 12 | QuickEntryWidget.vue |
| stats | ✓ | 12 | StatWidget.vue |
| chart | ✓ | 8 | ChartWidget.vue |
| notice | ✓ | 4 | NoticeWidget.vue |
| recent | ✓ | 6 | RecentWidget.vue |
| system | ✓ | 6 | SystemWidget.vue |
| themeTip | ✓ | 12 | ThemeTipWidget.vue |

整套方案（`SCHEMES`）：`admin`(标准后台) `dashboard`(数据看板·深色) `portal`(文档门户·古籍)
`light`(轻量办公) `soft`(柔和工作) `contrast`(高对比·无动效)。

## 4. 页面清单（路由 → 组件）

| 路由 | 组件 | 说明 |
| --- | --- | --- |
| /dashboard | views/dashboard | 工作台，模块按 config.modules 拼装 |
| /nav1/list | views/page/list.vue | 列表页：筛选+表格+分页+弹窗 |
| /nav1/form | views/page/form.vue | 表单页：分组卡片+粘性保存 |
| /nav2/detail | views/page/detail.vue | 详情页：摘要+描述列表+标签页 |
| /nav2/analysis | views/page/analysis.vue | 分析页：指标卡+折线/环形图+排行 |
| /nav3/content | views/page/content.vue | 内容页：图文流+置顶开关 |
| /nav3/setting | views/page/setting.vue | 设置页：分组导航+粘性保存 |
| /nav4/editor | views/page/editor.vue | 编辑器页：工具栏+正文+发布侧栏 |
| /nav4/upload | views/page/upload.vue | 上传页：拖拽+进度+存储仪表盘 |
| /nav4/message | views/page/message.vue | 消息中心：3 栏布局 |
| /demo/components | views/demo/components.vue | 组件示例 |
| /demo/theme | views/demo/theme.vue | 主题预览 |
| /framework/tune | views/framework/tune.vue | 框架调节完整预览页（配置面板+占位预览，可从悬浮窗底部进入） |
| /docs | views/docs/index.vue | 使用文档（人阅版/AI版/接口说明/改进计划 4 Tab） |
| /403 /404 /500 /offline | views/error/*.vue | 错误降级页，白名单免登录 |

动态路由：后端 `/getRouters` 返回菜单树 → permission store 映射为 vue-router 路由，
组件路径自动映射到 `src/views/**/*.vue`（`loadView`），**新增页面零路由代码**。

## 5. 场景决策表（选型参考）

| 场景 | 推荐方案 | 关键配置 |
| --- | --- | --- |
| 通用业务后台 | admin | top + mist + cozy |
| 大屏监控 | dashboard | rail + tech + dark + compact + calm |
| 文档/内容站 | portal | sidebar + ink + serif + literati + relaxed |
| 效率工具 | light | rail + ocean + compact |
| 亲和零售 | soft | hybrid + nature + organic + lively |
| 投屏/适老化 | contrast | top + ocean + fontScale 1.08 + motion off |
| 动效敏感/性能受限 | 任意 + 覆盖 | motion: off |
| 品牌定制主色 | 任意 + 覆盖 | primaryOverride: "#xxxxxx" |

## 6. 改动指引（AI 常见任务）

**任务 A：改观感** → 调 store action（`setPalette/setFont/setSkin/setMode/...`）或直接改
`config/framework.js` 的 `defaultConfig()`；CSS 变量名前缀 `--retire-*`，布局/密度等结构性
分支走 `html[data-*]` 属性，**不要写死颜色或写死布局 class**。

**任务 B：加页面** → ① 写 `src/views/<模块>/<页>.vue`；② mock `ROUTERS`（或后端菜单）加
`{ path, component: '<模块>/<页>', meta: { title, icon } }`；无需改路由表，刷新即生效。

**任务 C：删功能** → 布局/模块/配色：删注册表条目（normalize 自动兜底）；
页面：删菜单项 + 组件文件；顶栏能力：`Navbar.vue` 对应区块整块删。

**任务 D：接真实后端** → ① 移除 mock 插件；② `utils/request.js` 改 baseURL；
③ 按《接口说明》实现 5 个端点（login / getInfo / getRouters / logout / updatePwd）。

**任务 E：改默认值** → `framework.js` 的 `defaultConfig()` 与 `SCHEMES[0]`。

**注意**：`el-sub-menu` 弹层 teleport 到 body，`.top-nav :deep()` 样式对它无效；
EP 横向子菜单用 `menu-trigger="click"`（已在用，勿改回 hover——有点击落空竞态）。

**任务 F：加权限控制** → 权限码常量在 `config/permissions.js`（`域:资源:动作`）。
模板用 `v-permission="PERM.LIST_REMOVE"`，逻辑用 `hasPerm(PERM.LIST_EXPORT)`，
路由用 `meta: { permissions: [...] }`。新增权限码必须同时更新该常量文件与《接口说明》清单。
前端指令仅控制展示，服务端必须独立校验。

## 7. 稳定性与体验能力（P0 / P1）

### 7.1 请求层（`src/utils/request.js`）

| 机制 | 实现 | 注意 |
| --- | --- | --- |
| 全局 loading | `pendingCount` + `subscribeLoading(fn)`，120ms 节流 | `silent: true` 跳过 |
| 请求取消 | `abortInflight()` 遍历 AbortController 全量中止 | 切页 / 登出时调用 |
| GET 重试 | 仅 GET，匹配 `ERR_NETWORK|ECONNABORTED|5xx`，最多 2 次，300·2^n ms | POST 永不重试 |
| 错误映射 | 401 清 token 并回登录；403 跳 403 页 | 响应拦截器内处理 |
| 上传 | `uploadFile(url, file, { onProgress, silent })` | 返回 `onProgress` 百分比 |

### 7.2 骨架屏组件（`src/components/Skeleton/`）

`SkeletonBase / SkeletonTable / SkeletonDetail / SkeletonChart / SkeletonPage`；
主题变量 `--retire-skeleton-base` / `--retire-skeleton-sheen`（明暗两套均已定义）。
页面统一模式：`const loading = useLoading(true)` → `onMounted` 取数后 `loading.value = false`
→ 模板 `<skeleton-x v-if="loading" /><template v-else>…</template>`。
**易漏点**：取数回调里必须显式置 `loading.value = false`，否则骨架永久占位。

### 7.3 错误边界（`src/components/ErrorBoundary.vue`）

`onErrorCaptured` 返回 `false` 阻断向上冒泡；`errorId = 'E' + Date.now().toString(36)`；
dev 显示 stack，prod 只显示 ID；`@retry` 事件由 `AppMain.reload()` 调 `bumpRenderKey()` 强制重渲染。
`main.js` 另挂 `app.config.errorHandler` / `warnHandler` 做控制台记录。

### 7.4 权限（`src/utils/permission.js` + `src/directive/permission.js`）

`hasPerm(value)` / `hasRole(value)` 读 localStorage 的 `frame-permissions` / `frame-roles`；
`'*:*:*'` 为超管通配，roles 含 `admin` 亦放行。指令 `mounted + updated` 双钩子，
默认 `style.display` 切换（可逆），`.disable` 修饰符置灰并置 `aria-disabled`。
权限变更来源以服务端 `getInfo` 为准——每次导航守卫会重新同步，勿直接改 localStorage 做长期授权。

### 7.5 多页签（`src/store/modules/tagsView.js`）

state: `visited[]` / `cached[]`；固定页 `AFFIX_VIEW = { path: '/dashboard', title: '工作台', affix: true }`；
持久化 key `frame-tags`，上限 15。`AppMain` 的 keep-alive `:include="cachedNames"` 必须与
页面 `defineOptions({ name })` 一致——新增页面时两处名字要对齐，否则缓存失效。
`useRenderKey.js` 单例 ref + `bumpRenderKey()` 供「刷新当前页签」使用。

### 7.6 表格增强

`composables/useTable.js`：loading / list / total / query / sort，`requestId` 竞态防护，
`onSortChange` 映射为 `orderBy` / `orderDir`；
`utils/export.js`：`exportCsv(rows, columns, filename)` 带 BOM、引号转义，>5000 行返回 `{ok:false}`；
`components/TableColumnSetting.vue`：列显隐 / 固定，持久化 `frame-cols:<storage-key>`，
通过 `@update:columns` 回传配置。

### 7.7 性能约定

- ECharts：`echarts/core` + 按需 `use([LineChart, PieChart, GridComponent, ...])`，禁止全量 import；
- Element Plus：`main.js` 不 `app.use(ElementPlus)`，走 `unplugin-vue-components` 的 resolver，
  仅手动 import message / message-box 样式；
- 构建：`manualChunks` 拆 vue / element-plus / echarts；
- `App.vue` 用 `el-config-provider :locale="zhCn"` 提供中文语言包。

### 7.8 框架调节悬浮窗（`src/components/FrameworkSettings/FloatingSettings.vue`）
- 挂载点：`App.vue` 中 `<FloatingSettings />`（teleport 到 body），与路由无关，任何页面常驻。
- 状态 store：`src/store/modules/floatWindow.js`，localStorage key = `frame-float-window`，
  持久化 `visible / minimized / tab / x / y`；首次进入默认展开，停靠右侧中部。
- 入口：顶栏齿轮 `Navbar.vue` → `fw.toggle()`；搜索「框架调节」→ `fw.open()`；
  `settings.openSettings(tab)` 已由「路由跳转到 /framework/tune」改为「打开悬浮窗」。
- 拖动用 Pointer Events（鼠标/触屏通用），标题栏按住拖动，坐标 clamp 在视口内；
  按钮需加 `@pointerdown.stop` 防止拖动与点击冲突。z-index = 2500。
- Tab 切换必须走 `fw.setTab()`（v-model 直接赋值不会触发 store 的 `persist()`）。
- 完整预览页 `/framework/tune` 保留：悬浮窗底部「打开完整预览页」可进入，
  页头「悬浮窗调节」可切回（调 `fw.open(tab)` 后回工作台）。

### 7.9 工程护栏

`eslint.config.js`（flat config，vue-eslint-parser）、`.prettierrc.json`、`.editorconfig`、
`.gitlab-ci.yml`（lint → test → build）、`.lintstagedrc.json`、`.husky/pre-commit`；
测试用 vitest@2（与 Vite 5 兼容，vitest@5 需 Vite ≥6），`test.environment = 'node'`。

## 8. 接口契约

详见《接口说明.md》：baseURL `/prod-api`、Bearer token、`{code,msg,data}` 包装、
401 整页回登录。5 个端点 + getRouters 菜单树结构。
