# Spire Joy · 构筑图谱

[浏览图谱](https://arlene036.github.io/spire-joy-graph/) · [战士 / 撕裂](https://arlene036.github.io/spire-joy-graph/#RUPTURE) · [猎人 / 腐蚀波](https://arlene036.github.io/spire-joy-graph/#CORROSIVE_WAVE)

玩家制作的《杀戮尖塔 2》选牌参考。选一张牌作为起点，沿箭头查看两到三步内的配合。点击第一步会重新计算候选，点击更远的节点能看到汇合到它的不同路线。「分享路线」保留抓牌顺序、候选组、列容量、联机选项与预览深度。数据保存在链接的片段里，无需登录。

- v0.115.0 共有 90 张战士牌、91 张猎人牌和两张生成牌。1,313 条有向关联描述先拿某牌后可以找什么。牌池依据为本机版本的逻辑类型 `MegaCrit.Sts2.Core.Models.CardPools/IroncladCardPool.cs`、`MegaCrit.Sts2.Core.Models.CardPools/SilentCardPool.cs`。卡牌与能力条件参见 `MegaCrit.Sts2.Core.Models.Cards/` 和 `MegaCrit.Sts2.Core.Models.Powers/`，包括 `RupturePower.cs` 与 `CorrosiveWavePower.cs`。
- 底层允许相互推荐。每张局部图只保留指向下一层的边，同一张牌合并为一个节点。第一层来自当前牌组的候选排名。第二、三层只使用直接关联，按有限宽度筛选，再调整位置减少交叉。预览图优先保留每个分支的后继和共用节点。
- 真人录像索引关联到 22 份实况观察，部分来自旧版本。它们用于理解玩法，不代表已经验证某一抓牌顺序。排序来自规则，尚未校准至真人偏好或胜率。

网站无第三方运行时依赖。可直接打开 `index.html`，用 Node.js 运行 `node test.mjs` 检查覆盖、路径、方向、合并和链接还原。
