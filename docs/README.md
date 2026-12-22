---
title: 服务器百科
description: TrystageServer 服务器百科，收录 TSMP、2B2T 与各类小游戏的玩法、机制、配方与物品图鉴。
---

本百科收录了 **TrystageServer** 服务器内各项更改与功能的使用方法。不同服务器的玩法各有侧重，请从对应的章节开始阅读。

- **[TSMP 生存服（TSMP）](./TSMP/README.md)** — 由原 TrystageSMP 合并而来，可用 `/smp` 进入；保留地图、聊天发送图片与公共网盘等功能。
- **[2B2T 无政府服（2B2T）](./2B2T/README.md)** — 保留无政府玩法，新增自定义工具、装备与简化配方，让新玩家能更快投入 PvP 与团队建设。
- **[起床战争（BEDWARS）](./Bedwars/README.md)** — 经典模式、双人模式、4v4v4v4 模式与疾速模式。收录各模式玩法、地图信息、商店价格与团队升级。
- **[空岛战争（SKYWARS）](./Skywars/README.md)** — 收录箱子中随机生成的物品组、数量与权重。
- **[决斗游戏（DUELS）](./Duels/README.md)** — Hypixel 风格决斗地图与套装，包括拆床决斗（Bedfight）。
- **[排位起床战争（RANKED）](./RankedBedwars/README.md)** — 在 QQ 群机器人中排队、选人与计分的 4v4 竞技排位，收录流程规则、ELO 段位与全部指令。
- **[服务器 Rank（RANK）](./Rank/README.md)** — 名俗称谓、视频创作者 Rank（BiliBili / YouTube）的申请条件与申请方式，以及管理组规范。

## 添加新的服务器章节

`docs/` 下的每个文件夹就是一个服务器章节：新建文件夹（例如 `docs/NewServer/`）并在其中放入 `README.md`，它就会自动出现在首页卡片、左侧目录和页脚导航中。

可选地在文件夹内添加 `config.json` 来自定义章节信息，所有字段均可省略（缺省时使用文件夹名等默认值）：

```json
{
  "label": "显示名称",
  "shortLabel": "导航里显示的简称",
  "code": "章节代码",
  "order": 4,
  "description": "首页卡片与侧栏头部显示的简介",
  "quickLinks": [{ "label": "快速链接", "href": "/NewServer/Guide.html" }],
  "sidebar": [
    {
      "text": "分组标题",
      "en": "GROUP",
      "items": [{ "text": "页面标题", "en": "Page", "link": "/NewServer/Guide.html" }]
    }
  ]
}
```

`index`（两位编号，如 `"04"`）默认按 `order` 排序后的位置自动生成，一般无需手动填写。