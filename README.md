# Spire Joy · 构筑图谱

[完整图谱](https://arlene036.github.io/spire-joy-graph/#all) · [战士 / 撕裂](https://arlene036.github.io/spire-joy-graph/#RUPTURE) · [猎人 / 腐蚀波](https://arlene036.github.io/spire-joy-graph/#CORROSIVE_WAVE)

玩家制作的《杀戮尖塔 2》选牌参考。完整图谱保留战士和猎人的所有节点、双向和单向关联。指向牌名可分别高亮它推荐的牌和推荐它的牌。点击任意一张，查看按配合机制分组的全部直接候选。默认展示联机牌，可取消勾选「包含联机牌」只看单人候选。「分享路线」会保留拿牌顺序、联机选项和视图。

- v0.115.0 共有 90 张战士牌、91 张猎人牌和两张生成牌。1,313 条有向关联描述先拿某牌后可以找什么。牌池依据为本机版本的逻辑类型 `MegaCrit.Sts2.Core.Models.CardPools/IroncladCardPool.cs`、`MegaCrit.Sts2.Core.Models.CardPools/SilentCardPool.cs`。卡牌与能力条件参见 `MegaCrit.Sts2.Core.Models.Cards/` 和 `MegaCrit.Sts2.Core.Models.Powers/`，包括 `RupturePower.cs` 与 `CorrosiveWavePower.cs`。
- 在选牌视图中点击下一张会按已选牌组重新计算。两步与三步视图按最短距离分层，每张牌出现一次，保留全部相邻层的前向连线，点击较远的牌即可查看所有最短路线。原图中的同层或返回更早层的连线可在完整图谱中查看。所有视图均不分页，也不按数量截断分支。
- 真人录像索引关联到 22 份实况观察，部分来自旧版本。它们用于理解玩法，不代表已经验证某一抓牌顺序。排序来自规则，尚未校准至真人偏好或胜率。

网站无第三方运行时依赖。可直接打开 `index.html`，用 Node.js 运行 `node test.mjs` 检查覆盖、路径、方向、合并和链接还原。
