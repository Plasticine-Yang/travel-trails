# travel-trails

个人旅行全景实景路线库，部署于 GitHub Pages。

- **在线门户首页**：https://plasticine-yang.github.io/travel-trails/
- **2026 元旦河南 4 天 3 晚**：https://plasticine-yang.github.io/travel-trails/trips/2026-12-henan/

## 目录结构

- `data/trips.json`：行程注册表（门户首页卡片与检索数据源）
- `trips/<slug>/`：每次独立行程页面及其本地实景图片 `assets/`
- `scripts/build.py`：生成行程页与首页门户（`python3 scripts/build.py`）
- `.agents/skills/travel-trails/`：项目内嵌 Skill（在工作区内调用 `/travel-trails` 规划新行程并发布）
