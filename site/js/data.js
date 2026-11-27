/* 项目与个人信息数据。普通脚本，直接挂到 window 上——这样双击 index.html 也能跑。 */

window.SITE_DATA = {
  name: "picked_ash",
  age: 19,
  school: "郑州大学",
  city: "郑州",

  /* 首页那句话，换成了一句看起来很高深的名人名言 */
  quote: { text: "人生如逆旅，我亦是行人。", from: "苏轼" },

  contacts: [
    { label: "电话", value: "191-3818-0067", href: "tel:19138180067" },
    { label: "GitHub", value: "@PickedAshi", href: "https://github.com/PickedAshi" },
    { label: "作品", value: "b23.tv/ZLmt6m4", href: "https://b23.tv/ZLmt6m4" }
  ],

  /* 导航：索引列表与抽屉菜单都从这里生成。desc 是悬停时从大字右侧滑出的那行小字 */
  nav: [
    { key: "home", word: "首页", note: "个人信息", desc: "这个人", icon: "home" },
    { key: "skills", word: "技能展示", note: "SKILLS", desc: "我的一些特长", icon: "bars" },
    { key: "projects", word: "项目展示", note: "PROJECTS", desc: "做过的东西", icon: "grid" },
    { key: "now", word: "正在沉迷于…", note: "CURRENTLY INTO", desc: "后续也许可以改成实时的？", icon: "ring" },
    { key: "more", word: "更多", note: "留白", desc: "空着", icon: "dots" }
  ],

  /* 技能：level 满分 5，只用来画小圆环 */
  skills: [
    {
      group: "前端",
      level: 4,
      note: "新建收藏夹.jpg"
    },
    {
      group: "AI 工具",
      level: 4,
      note: "震惊瘫坐，仿佛看到核弹爆炸"
    },
    {
      group: "绘画",
      level: 2,
      note: "不过是在纸上…"
    },
    {
      group: "小提琴",
      level: 4,
      note: "7 级，不过好久没拉了。"
    }
  ],

  /* 项目：demo: true 的会在卡片上标出来；link 为 null 显示「暂无链接」 */
  projects: [
    {
      id: "eeg-chart",
      name: "脑电波写音游自制谱",
      category: "AI智能",
      summary:
        "还在发愁写不出大神级谱面？脑电波写谱已经作为模组实装，支持任何带制谱器的游戏。马斯克看了在厕所哭了三天，他老母亲死活叫不出来。",
      link: "https://b23.tv/ZLmt6m4",
      linkText: "看演示",
      media: [
        {
          src: "assets/p1-brain.jpg",
          alt: "蓝金配色的发光人像，手指点着额角，脑中延展出电路和波形"
        },
        {
          src: "assets/p1-dragon.jpg",
          alt: "金龙与猛虎在火里对峙，中间写着「重大成果！！！！」",
          caption: "发布时的封面"
        }
      ]
    },
    {
      id: "dsh-taskbar",
      name: "dsh 任务栏工作状态显示",
      category: "AI智能",
      summary:
        "用 Windows 纯原生的思路，把工作状态放进任务栏灯条。摸鱼不过头，效率更上一层楼。",
      link: "https://github.com/PickedAshi/DSH-taskbar-status-display",
      linkText: "仓库",
      media: []
    },
    {
      id: "chart-archive",
      name: "自制谱归档 · 十二张",
      category: "音乐 / 创作",
      demo: true,
      summary: "十二张自制谱和一点写谱笔记。定速、手型、判定线都自己调。",
      link: null,
      media: []
    },
    {
      id: "violin",
      name: "小提琴低手",
      category: "音乐 / 创作",
      demo: true,
      summary: "七级。给路过的听众一个坦白：我刚拉一秒时大家的反应，如图。",
      link: null,
      media: [
        {
          src: "assets/p4-violin.jpg",
          alt: "金碧辉煌的孔雀和龙盘在钻石与音符之间，华丽到夸张",
          caption: "我刚拉一秒时大家的反应"
        }
      ]
    }
  ],

  /* 正在沉迷于…：往数组里加一条，沉迷页就会多一张卡 */
  now: [
    { title: "星塔旅人", kind: "游戏", note: "关注星塔旅人谢谢喵。" },
    { title: "hyperflip", kind: "音乐", note: "好爽啊，没放过这种音乐的手机就是一块砖头" },
    { title: "引诱", kind: "游戏", note: "谁大引诱谁啥比" }
  ]
};