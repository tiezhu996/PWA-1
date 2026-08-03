# 宠物健康管理系统

为宠物建立终身健康档案的纯前端 PWA 应用，重点是多维度数据可视化与离线可用。所有数据用 IndexedDB 持久化在本地，不上传任何服务器，主打"数据归用户所有"。

## 快速启动

### Docker Compose 一键部署

```bash
docker compose up -d
```

部署完成后访问：http://localhost:22007

## 本地开发

### 1. 进入前端目录
```bash
cd frontend
```

### 2. 安装依赖
```bash
npm install
```

### 3. 启动开发服务器
```bash
npm run dev
```

### 4. 访问应用
开发服务器启动后访问：http://localhost:22007

## 主要功能

- **宠物健康档案**：基础信息、体重曲线、体温曲线、疫苗记录、驱虫记录、病史、过敏史
- **每日记录**：饮食量、饮水量、排便情况、运动量、情绪状态，快速录入面板
- **可视化分析仪表盘**：
  - 体重趋势折线图（含品种标准带）
  - 饮食/饮水量双轴折线
  - 30 天活动量热力图（GitHub 贡献图风格）
  - 健康综合评分雷达图（饮食/运动/精神/排便/体重 5 维）
  - 疫苗/驱虫到期甘特图
  - 月度健康卡片摘要
- **疫苗与驱虫日历**：智能计算下次时间，到期前 Web Push 通知
- **用药管理**：服药计划、剂量、频次、冲突检测、打卡
- **体检报告归档**：上传 PDF/图片体检报告（IndexedDB 存 Blob）
- **数据导入/导出**：JSON 完整备份、CSV 导出指标数据
- **PWA 与离线模式**：Service Worker 缓存，飞机模式可用；多宠物档案切换

## 技术栈

| 技术 | 版本 | 说明 |
|------|------|------|
| Vue | 3 | 前端框架 |
| TypeScript | 5 | 类型安全 |
| Vite | 5 | 构建工具 |
| Element Plus | 2 | UI 组件库 |
| ECharts | 5 | 数据可视化 |
| Pinia | 2 | 状态管理 |
| IndexedDB (idb) | 8 | 本地数据存储 |
| PWA (vite-plugin-pwa) | 0.17 | 离线支持 |

## 项目目录结构

```
宠物健康管理系统/
├── frontend/
│   ├── src/
│   │   ├── components/     # 通用组件
│   │   ├── data/          # mock 数据
│   │   ├── router/        # 路由配置
│   │   ├── stores/        # Pinia 状态管理
│   │   ├── storage/     # IndexedDB 存储封装
│   │   ├── styles/       # 全局样式
│   │   ├── types/        # 类型定义
│   │   ├── utils/        # 工具函数
│   │   ├── views/        # 页面组件
│   │   ├── App.vue
│   │   └── main.ts
│   ├── Dockerfile       # 多阶段构建 Dockerfile
│   ├── nginx.conf       # Nginx 配置
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── .env.example       # 环境变量示例
├── docker-compose.yml  # Docker Compose 配置
└── README.md
```

## 环境变量说明

本项目为纯前端应用，无需运行时环境变量。所有配置在构建期可通过 `.env` 文件配置：

- 本项目无必填环境变量。如需自定义构建配置，可在 `vite.config.ts` 中修改。

## Docker 部署说明

### 端口映射

| 服务 | 容器端口 | 主机端口 |
|------|---------|---------|
| 前端 | 80 | 22007 |

### 常用命令

```bash
# 启动服务
docker compose up -d

# 查看日志
docker compose logs -f

# 停止服务
docker compose down

# 重新构建并启动
docker compose up -d --build
```

### 常见问题

**Q: 应用无法访问？
A: 请检查端口 22007 是否被其他进程占用，或在 `docker-compose.yml` 中修改端口映射。

**Q: 数据会上传服务器吗？
A: 不会。所有数据存储在浏览器本地（IndexedDB 和 localStorage），应用不与任何服务器通信。

**Q: 如何备份数据？
A: 在「数据管理」页面可以导出 JSON 完整备份，也可以导出 CSV 格式的记录数据。

**Q: 换浏览器后数据怎么办？
A: 数据存储在浏览器中，换浏览器或清理浏览器数据会丢失。请定期导出备份。

## License

MIT License
