# Schema 冻结契约（小激酶宝 Cdkl5Pal · CDKL5 缺乏症 · 罕见病 R3 #11）

- 冻结迁移文件：`schema/0001_initial.sql`
- 全量镜像文件：`schema/schema.sql`
- SHA-256：`2c494dd41fbbc87aa7fa503cae58193bb7ab122065b8b4f520527a1f4ad0d22a`
- 冻结日期：`2026-11-28`

## 不可变契约

1. `0001_initial.sql` 冻结后禁止原地修改，后续变更只能新增 `0002_*.sql` 增量迁移。
2. `schema/schema.sql` 必须与 `schema/0001_initial.sql` 保持逐字节一致。
3. 全库 25 张表严禁出现任何判读类、推算类或入选资格类列名；CDKL5 (Xp22.13) 基因变异、视频脑电图 EEG 报告、发作与呼吸/夜醒分轨原话照录，12 项发育里程碑采用三态（已获得 / 未获得 / 丢失，0 发育商），共病筛查矩阵严格采用四档纯流程词表（未安排 / 已预约 / 已做·结果待核 / 已核对）。
4. 所有私密敏感表均带 `is_private` 字段（`feelings_logs` 缺省为 `1`），看板摘要 / 复诊导出 / AI 对话上下文三出口共享 `lib/privacy.mjs` 强制隔离。
