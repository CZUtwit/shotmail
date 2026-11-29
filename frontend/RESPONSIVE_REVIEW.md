# Frontend responsive review

## Scope

This pass focuses on responsive presentation and interaction feedback for the existing Vue 3 + Naive UI frontend. It preserves the existing routes, API requests, validation, state management, and business actions.

## Findings addressed

1. The application shell used fixed `100vh` heights for its main content wrappers. Long pages and admin forms could feel constrained by the viewport height. The shell now uses a natural document flow with a viewport-sized minimum height.
2. The original responsive rules were concentrated around the 640px breakpoint. The new responsive layer adds tablet, mobile, and narrow-phone breakpoints, fluid spacing, and safer minimum-width behavior for nested page content.
3. Tab navigation, admin data tables, and long text can exceed a narrow viewport. Tabs now support horizontal touch scrolling, tables scroll within their own region, and long content can wrap without widening the page.
4. Fixed-width dialogs and drawers need viewport constraints on mobile. Their maximum widths/heights are now bounded by the available viewport.
5. Button hover feedback could remain visually active on touch devices. Hover animation is now limited to fine-pointer devices; pressed, keyboard-focus, disabled, and touch-target states have been refined.

## Files changed

- `src/App.vue` — app-shell sizing and normal document flow.
- `src/main.js` — loads the responsive style layer.
- `src/styles/neo-brutalist.css` — button interaction states.
- `src/styles/responsive.css` — new global responsive rules.

No API, routing, store, data model, or business component logic was changed.

## Suggested viewport checks

- Desktop: 1440px and 1280px wide.
- Small laptop/tablet: 1024px and 768px wide.
- Phone: 390px and 360px wide; optionally 320px for the narrowest layout.
- Verify header navigation, address controls, inbox list/reader, tabs, forms, dialogs, data tables, and multi-action buttons.

## Validation status

- CSS syntax parsing: passed for both `neo-brutalist.css` and `responsive.css`.
- Production build and Vitest suite: not run in this environment because package installation timed out before dependencies were available.
- A browser-level visual pass is still recommended after importing the project into the normal development environment.

## 第二轮：手机与电脑界面优化

### 修复原因
- 二级标签错乱：一级卡片标签的样式用了后代选择器，套用到了内层标签（包括滑块里的占位标签）。已改为只作用于直接的导航栏。
- 右侧边框和阴影被裁：手机左右仅 2px 边距，且 `n-layout` 裁掉了硬阴影。
- 输入框双层边框：组件库内部边框叠在主题边框上。

### 界面调整
- 邮箱列表：手机显示卡片，电脑显示表格；空列表显示提示和添加按钮；总数为 0 时隐藏分页。
- 查询栏统一高度；注册邮箱的组合输入框在窄屏换行。
- 手机收件箱、发件箱增加空状态。
- 紧凑的用户栏和手机标签；页脚分隔线变淡；电脑端内容最宽 1200px（管理页除外）。
- 适配 iPhone 安全区域。

接口请求、路由、状态存储未改动。新增两条空状态文案（6 种语言）。

### 验证状态
- 已做：脚本语法检查、模板标签配对、请求代码比对、用模拟页面结构检查部分样式选择器。
- 未做：安装依赖、生产构建、Vitest、真实页面的浏览器检查。
