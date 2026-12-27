(function (ut) {
  "use strict";
  ut.TANK_HULL=Object.freeze({halfLength:2.58,halfWidth:1.24,blade:3.36,bladeWidth:.93});
  const { clamp: et, rng: ct } = ut,
    V = ut.World,
    St = [
      { id: "bread", name: "敖仓粟米", cost: 20, sell: 40, day: 1, blurb: "募兵补员", n: 8 },
      { id: "blades", name: "青铜戈矛", cost: 32, sell: 64, day: 1, blurb: "换装长兵", n: 15 },
      { id: "shields", name: "藤甲皮盾", cost: 36, sell: 72, day: 2, blurb: "抗揍提速", n: 15 },
      { id: "powder", name: "轻型抛石车", cost: 62, sell: 122, day: 3, blurb: "曲射砸阵", n: 6 },
    ],
    F = [
      { name: "西楚军", king: "项羽" },
      { name: "汉王军", king: "刘邦" },
    ],
    _t = [
      { id: "wagon", name: "增编辎重队", text: "多置 1 辆官道大车。", cost: 170, grow: 2, max: 3 },
      { id: "axle", name: "关中良驹", text: "全部辎重车跑得快 14%。", cost: 90, grow: 1.8, max: 3 },
      { id: "bulk", name: "包圆货源", text: "全线货物进价压低 16%。", cost: 80, grow: 1.8, max: 4 },
      { id: "tongue", name: "纵横游说", text: "楚汉两家出价抬高 12%。", cost: 120, grow: 1.8, max: 5 },
      {
        id: "bonds",
        name: "救急拆借",
        text: "挨打那家肯多出 30% 买货。",
        cost: 110,
        grow: 1.7,
        max: 2,
      },
      {
        id: "crate",
        name: "加宽车厢",
        text: "单车装货量与卖价同涨 15%。",
        cost: 140,
        grow: 1.9,
        max: 3,
      },
      {
        id: "mason",
        name: "夯土筑垒",
        text: "替两家修好大营，城防上限各加 70。",
        cost: 80,
        grow: 1.6,
        max: 6,
      },
      {
        id: "orders",
        name: "假传军报",
        text: "备好 1 份加急假报，逼占优那家撤兵。",
        cost: 70,
        grow: 1.5,
        max: 99,
      },
      {id:"plating", name:"包铁车辕", text:"每辆发出的辎重车多扛 30 点流矢。", cost:98, grow:1.6, max:2, day:3},
      {id:"service", name:"长年包修", text:"卖城防器械与补箭矢的赚头涨 35%。", cost:95, grow:1.7, max:3, day:2},
      {id:"engineers", name:"随行木匠", text:"每送达一车粮草，顺手给大营修 10 点城防。", cost:145, grow:1.8, max:2, day:5},
    ],
    defenses = [
      {id:'ciws', name:'连发防城弩', cost:180, margin:120, capacity:48, threat:'抛石重器',
        text:'拦打来袭石弹；升阶后连火箭、火鸢和飞舟一块打。'},
      {id:'dome', name:'八牛巨弩阵', cost:320, margin:200, capacity:24, threat:'火龙火箭',
        text:'专拦抛石、一窝蜂火箭与飞舟火弹。'},
      {id:'laser', name:'阳燧镜台', cost:480, margin:300, capacity:48, threat:'墨家火鸢',
        text:'聚日火烧落扑阵火鸢，每烧一只耗 1 份火晶。'},
      {id:'patriot', name:'追风重床弩', cost:640, margin:400, capacity:18, threat:'空中飞舟',
        text:'专钉露形的大型战鸢与天枢巨舰。'}
    ],
    at = [
      [-1 / 0, "赔本脚夫"],
      [0, "行商货郎"],
      [1e3, "盐铁牙人"],
      [4e3, "敖仓掌柜"],
      [12e3, "关中大贾"],
      [24e3, "乱世财主"],
      [38e3, "治粟内史"],
      [6e4, "鸿沟停战头号死敌"],
      [85e3, "吕不韦再世"],
      [1e5, "楚汉幕后真天子"],
    ],
    G = (r) => {
      let t = 0;
      for (; t + 1 < at.length && r >= at[t + 1][0]; ) t++;
      const a = at[t + 1];
      return { i: t, name: at[t][1], next: a ? a[1] : "", more: a ? a[0] - r : 0 };
    },
    W = {
      STEP: 1 / 20,
      DAY: 45,
      MAX: 130,
      SQUAD: 6,
      HP: 52,
      DMG: 7,
      SPEED: 3.1,
      CORNERED: 1,
      TIRE: 0.06,
      CAP_DAY: 0.005,
      CAP_EDGE: .24,
      MIN_CORNERED: .38,
      SPAWN: 0.95,
      SPAWN_DAY: 0.08,
      SNOW: 0.16,
      SNOW_DAY: 0.028,
      MAX_EDGE: 0.38,
      HOME: 2,
      DOUBT: 0.15,
      TRUST: 4,
      CLEAVE: 0.6,
      GATE: 120,
      ARMORY_PERCENT: 5,
      WALL_HP: 20,
      GATE_HIT: 0.38,
      SIEGE: 0.06,
      BREACH_RATE: 7,
      BREACH_DAY: .25,
      BREACH_MAX: 11,
      REPAIR: 2.4,
      WAGONS: 3,
      WAGON_SPEED: 8.5,
      PURSE: 130,
      EVENT: 8,
      EVENT_DAY: 3,
      WINNER_PAY: 2.8,
      LOSER_PAY: 0.3,
      SATURATE: 0.8,
      RECOVER: 0.06,
      WANT: 1.6,
      TRUCE: 3.5,
      LETTER_GAP: 5,
      MARKET_DAY: 0.03,
      LETTER_DAY: 0.18,
      NEWS_GAP: 4,
      ROOM: 8,
      RAM_DAY: 4,
      RAM_LEAD: 0.35,
      RAM_HP: 230,
      RAM_DAYS: 35,
      RAM_SPEED: 2.4,
      RAM_HIT: 7,
      TANK_STOP: 8.4,
      TANK_RANGE: 22,
      TANK_RELOAD: 2.3,
      TANK_DELAY: .2,
      RAM_REST: 70,
      RAM_SCARE: 1.2,
    },
    gt = [
      {
        id: "rain",
        name: "秋雨泥泞",
        text: "官道发泥，辎重车慢两成半，重器火药淋潮折半。",
        brief: "车慢、火器折半",
      },
      {
        id: "harvest",
        name: "关中大熟",
        text: "新粮堆满敖仓，粮草进价直接砍半。",
        brief: "粮草半价",
        kind: 1,
      },
      {
        id: "inspection",
        name: "虎符对勘",
        text: "两军严核军令印信，今日假传军报行不通。",
        brief: "禁用假军报",
      },
      {
        id: "payday",
        name: "犒赏三军",
        text: "占优那家刚开府库，买货出手格外阔绰。",
        brief: "胜方加价",
        kind: 1,
      },
      {
        id: "audit",
        name: "萧何核账",
        text: "军需账目查得紧，占优一方不再乱给高价。",
        brief: "胜方压价",
      },
      {
        id: "auction",
        name: "烽火加急",
        text: "两营催货的羽檄不断，赶上急单赚得盆满钵满。",
        brief: "急单不断",
        kind: 1,
      },
    ],
    pt = (r) => Math.max(5, Math.round(r / 5) * 5),
    Z = (r) => (r.lead >= 0 ? 0 : 1),
    S = [
      {
        id: "secrets",
        make: (r, t, a) => ({
          from: F[t].name + "细作",
          text: [
            `出 ${ut.fmt(a)}，把${F[1 - t].name}的布防竹简誊一份给我，落款刮掉就行。`,
            `${F[1 - t].name}明早打算从哪路出兵？透个底，${ut.fmt(a)} 现钱奉上。`,
            `我带了 ${ut.fmt(a)}，你那儿压着${F[1 - t].name}的粮道图。换不换？`,
          ],
          hint: `${F[t].name} 11 秒内杀伤涨 35%。`,
          a: "卖他图",
          b: "免谈",
        }),
        a(r, t) {
          return (
            r.earn(t.n),
            (r.k[t.s].rally = Math.max(r.k[t.s].rally, 11)),
            [
              `${F[t.s].name}把买来的竹简贴进了中军帅帐。`,
              `${F[t.s].name}连你随手涂的算账草稿都当兵法研读。`,
              `${F[t.s].name}夸某位不愿具名的掌柜深明大义。`,
            ]
          );
        },
        b: () => [
          "商行规矩还在：起码今天没卖客人的底细。",
          "竹简锁回暗匣，明儿再看能不能卖更高价。",
          "咱做正经买卖，一张图不能当场卖两回。",
        ],
      },
      {
        id: "deserters",
        make: () => ({
          from: "十二名流散壮丁",
          text: [
            "两家抓丁的差役刚走，咱十二个兄弟蹲在官道口，掌柜指条明路，投哪家？",
            "原说好去修敖仓，结果路断了。咱十二人扛着锄头，你给派去哪边领饷？",
            "听说两边都管饱饭，咱哥儿十二个拿不准主意，掌柜你给掂量掂量。",
          ],
          hint: "选哪家，哪家立得 12 名生力军。",
          a: "送西楚军",
          b: "送汉王军",
        }),
        a(r) {
          return (
            (r.k[0].queue += 12),
            [
              "十二条壮汉扛着麻袋进了彭城大营。",
              "西楚军白捡十二个壮丁，先发矛、饷银下月再说。",
              "霸王点了个头，十二人当场编进前哨。",
            ]
          );
        },
        b(r) {
          return (
            (r.k[1].queue += 12),
            [
              "十二条壮汉揣着干粮进了荥阳大营。",
              "汉王军乐呵呵收下十二人，萧何当场造了花名册。",
              "十二名壮丁进了汉营，先喝上了一碗热粟米粥。",
            ]
          );
        },
      },
      {
        id: "exclusive",
        when: (r) => !r.pact && !r.job,
        make: (r, t, a, e = pt(a * 1.4)) => ({
          n: e,
          from: F[t].name + "军需官",
          text: [
            `先拍 ${ut.fmt(e)} 定金，只要你 15 秒内断了${F[1 - t].name}的货。`,
            `帐下谋士要签独卖契：歇 15 秒别给${F[1 - t].name}发车，这 ${ut.fmt(e)} 归你。`,
            `封道 15 秒，别让一粒米进${F[1 - t].name}大营，现结 ${ut.fmt(e)}。`,
          ],
          hint: `15 秒内敢给${F[1 - t].name}发货，倒赔 ${ut.fmt(e * 2)}。`,
          a: "画押收钱",
          b: "不签",
        }),
        a(r, t) {
          return (
            r.earn(t.n),
            (r.pact = { ban: 1 - t.s, t: 15, fine: t.n * 2 }),
            `15 秒内莫往${F[1 - t.s].name}发车。`
          );
        },
        b: () => [
          "敖仓栈的门朝两面开，谁的钱都一样香。",
          "军需官甩袖而去，骂你见钱眼开。",
          "断粮的契约还没盖印就退回去了。",
        ],
      },
      {
        id: "clerk",
        when: (r) => r.orders < 1 && r.day >= r.clerkDay,
        make: (r, t, a) => ({
          from: "驿站书吏",
          text: [
            `多盖了一方中军火漆印。给 ${ut.fmt(Math.round(a * 0.7))}，这卷空白急报你拿去填。`,
            `昨夜多刻了半块木鱼符。出 ${ut.fmt(Math.round(a * 0.7))}，我帮你送一封退兵假报。`,
            `${ut.fmt(Math.round(a * 0.7))} 买我糊涂一回，驿马替你把假军令跑一趟。`,
          ],
          hint: "得 1 份「假传军报」。",
          a: "买下急报",
          b: "轰出去",
        }),
        can: (r, t) => r.purse >= Math.round(t.n * 0.7) + r.breadMin(),
        a(r, t) {
          const a = Math.round(t.n * 0.7);
          return r.earn(-a), r.orders++, "暗匣多了一卷「假传军报」。";
        },
        b: () => [
          "书吏吓得缩回驿站，连夜把刻刀扔进了鸿沟。",
          "你摆出一副清白掌柜模样，把人打发走了。",
          "驿站连夜贴出告示：严禁私借公马。",
        ],
      },
      {
        id: "truce",
        when: (r) => !r.k[0].rout && !r.k[1].rout,
        make: (r, t, a) => ({
          from: "鸿沟说客",
          text: [
            `两家正商量割鸿沟议和呢！给 ${ut.fmt(Math.round(a * 0.6))}，我去把和书念岔气。`,
            `陆贾马上要递停战表。出 ${ut.fmt(Math.round(a * 0.6))} 茶钱，我挑两句刺让两边再骂起来。`,
            `停战文书就差盖章。给我 ${ut.fmt(Math.round(a * 0.6))}，我当场把砚台打翻。`,
          ],
          hint: "放任议和，两军会同时后撤 3.5 秒。",
          a: "随他议和",
          b: "打点搅局",
        }),
        can: () => !0,
        canB: (r, t) => r.purse >= Math.round(t.n * 0.6) + r.breadMin(),
        a(r) {
          return (r.k[0].rout = r.k[1].rout = W.TRUCE), "两军暂歇干戈，说客美滋滋喝了一壶庆功酒。";
        },
        b(r, t) {
          return r.earn(-Math.round(t.n * 0.6)), "说客三言两语激怒主帅，和书当场撕成了碎条。";
        },
      },
      {
        id: "brigands",
        late: !0,
        when: (r) => !!r.onRoad(),
        side: (r) => r.onRoad().side,
        make(r) {
          const t = r.onRoad(),
            a = pt(t.price * r.r.range(0.65, 1.3));
          return {
            w: t,
            fee: a,
            from: "彭越游骑",
            text: [
              `发往${F[t.side].name}的那车${t.load.name}被咱拦在渡口了。留 ${ut.fmt(a)} 买路钱放车。`,
              `借道鸿沟不拜码头？交 ${ut.fmt(a)}，这车${t.load.name}准你运进${F[t.side].name}。`,
              `渡口新设了过境税！拿 ${ut.fmt(a)} 来，放你这车${t.load.name}过河。`,
            ],
            hint: `不给或拖过时辰，这车货白搭，少赚 ${ut.fmt(t.price)}。`,
            a: "破财放行",
            b: "硬顶不给",
          };
        },
        open(r, t) {
          t.w.held = !0;
        },
        can: (r, t) => r.purse >= t.fee,
        a(r, t) {
          return (
            r.earn(-t.fee),
            (t.w.held = !1),
            [
              "游骑接过钱袋一挥手，辎重车扬鞭过桥。",
              "车轮刚过渡口，那张路引便作废了。",
              "车夫兜里多了一张草草画押的收条。",
            ]
          );
        },
        b(r, t) {
          return (
            (t.w.held = !1),
            (t.w.state = "back"),
            (r.profit -= t.w.cost),
            (r.today.profit -= t.w.cost),
            `游骑扣下了这车${t.w.load.name}，空车灰溜溜赶回栈里。`
          );
        },
      },
      {
        id: "commission",
        when: (r) => r.day > 1 && !r.pact && !r.job && Math.abs(r.lead) < 0.6,
        side: (r) => (Math.abs(r.lead) > 0.08 ? Z(r) : r.r.int(2)),
        make(r, t, a) {
          const e = pt(a * 1.1),
            n = 5;
          return {
            pay: e,
            size: n,
            from: `${F[t].name}粮台`,
            text: [
              `大王 20 秒后要巡仓！赶在那之前送来 ${n} 车货，另赏 ${ut.fmt(e)}。`,
              `库里老鼠都饿哭了，账本却写着满仓。20 秒内塞进 ${n} 车货，加赏 ${ut.fmt(e)}。`,
              `监军 20 秒后查库。只要送够 ${n} 车货充数，再给你 ${ut.fmt(e)} 辛苦钱。`,
            ],
            hint: `啥货都算数。误了时辰倒罚 ${ut.fmt(e)}。`,
            a: "接这急活",
            b: "推掉",
          };
        },
        a(r, t) {
          return (
            (r.job = { side: t.s, left: t.size, size: t.size, t: 20, pay: t.pay }),
            `20 秒内往${F[t.s].name}赶送 ${t.size} 车货。`
          );
        },
        b: () => [
          "粮台只好称病推了巡仓。",
          "账本依旧齐整，仓里依旧跑老鼠。",
          "监军转头去查马厩草料了。",
        ],
      },
      {
        id: "wager",
        when: (r, t) => r.day > 1 && !r.bet && t > 17 && Math.abs(r.lead) > 0.05 && Math.abs(r.lead) < 0.55,
        side: Z,
        make(r, t, a) {
          const e = pt(a * (1.4 + 4 * Math.abs(r.lead))),
            n = pt(a);
          return {
            win: e,
            lose: n,
            from: "关中赌坊掌柜",
            text: [
              `我押 ${ut.fmt(e)} 赌日落时${F[t].name}压着对面打，你敢压 ${ut.fmt(n)} 赌翻盘吗？`,
              `坊间盘口一边倒看好${F[t].name}。我出 ${ut.fmt(e)}，你拿 ${ut.fmt(n)} 买个冷门？`,
              `我把棺材本都押在${F[t].name}身上了。我押 ${ut.fmt(e)}，你跟 ${ut.fmt(n)} 玩一把？`,
            ],
            hint: `日落前 3 秒若${F[1 - t].name}反超，你赢走彩头。`,
            a: "落注对赌",
            b: "不赌",
          };
        },
        can: (r, t) => r.purse >= t.lose + r.breadMin(),
        a(r, t) {
          return (
            (r.bet = { side: 1 - t.s, win: t.win, lose: t.lose }),
            `你把赌注全压在了${F[1 - t.s].name}日落翻盘上。`
          );
        },
        b: () => [
          "赌坊掌柜只好自己跟自己掷骰子解闷。",
          "庄家把筹码揣回袖口，嘟囔你太稳当。",
          "掌柜长舒一口气，他的棺材本暂时保住了。",
        ],
      },
      {
        id: "horses",
        when: (r, t) => r.day > 1 && t > 15 && !r.haste,
        make(r, t, a) {
          const e = pt(a * 0.8);
          return {
            fee: e,
            from: "官道马贩",
            text: [
              `刚从北地倒腾来一批烈性豆料，要价 ${ut.fmt(e)}，马吃了能跑出残影。`,
              `只要 ${ut.fmt(e)}，换一茬西域汗血拉车，叫车夫抓紧缰绳别甩下去。`,
              `熬了锅秘制醒神马药，${ut.fmt(e)} 卖你，管保车队飞着过鸿沟。`,
            ],
            hint: "全部辎重车提速一倍，撑 20 秒。",
            a: "买料催马",
            b: "免了",
          };
        },
        can: (r, t) => r.purse >= t.fee + r.breadMin(),
        a(r, t) {
          return (
            r.earn(-t.fee),
            (r.haste = 20),
            [
              "车轮滚得冒烟，官道上只剩一溜黄尘。",
              "车夫死死抱住车辕，一路嚎着冲过鸿沟。",
              "豆料确实够劲，就是马匹回栈后直打响鼻。",
            ]
          );
        },
        b: () => [
          "老马们松了口气，继续慢悠悠啃草。",
          "车夫谢你留他一条老命。",
          "马贩拎着料袋转头找别人兜售去了。",
        ],
      },
      {
        id: "relics",
        when: (r) => !!r.idle(),
        make(r, t, a) {
          const e = pt(a);
          return {
            pay: e,
            from: "行营礼官",
            text: [
              `大王誓师缺辆气派的仪仗大车绕阵一圈，借你一辆，赏 ${ut.fmt(e)}。`,
              `刚打胜仗要办凯旋礼，车仗凑不齐，租你一辆闲车撑场子，给 ${ut.fmt(e)}。`,
              `谋士说要演一出“粮草绵延十里”给对面看，${ut.fmt(e)} 借你一辆空车晃悠。`,
            ],
            hint: "现钱立刻到手，但 1 辆车至少被借走 24 秒。",
            a: "借他撑场",
            b: "不借",
          };
        },
        can: (r) => !!r.idle(),
        a(r, t) {
          return (
            r.earn(t.pay),
            Object.assign(r.idle(), {
              state: "out",
              side: t.s,
              good: -1,
              t: 0,
              pt: 0,
              price: 0,
              cost: 0,
              load: null,
              trip: null,
              held: false,
              wanted: !1,
            }),
            [
              "大车披红挂彩绕阵三圈，看着倒真像装满了金银。",
              "对面哨探果然被那辆空车唬住了半晌。",
              "车夫混了一顿仪仗酒肉，美滋滋赶车兜风去了。",
            ]
          );
        },
        b: () => [
          "礼官只好叫木匠临时扎了辆纸马车充数。",
          "仪仗队只好排成单列，假装队伍很长。",
          "礼官悻悻回去，改让步卒徒步喊口号了。",
        ],
      },
      {
        id: "scribe",
        late: !0,
        when: (r) => r.forged > 1 && r.forged >= r.trust - 1,
        make(r, t, a) {
          const e = pt(a);
          return {
            fee: e,
            from: "暗哨斥候",
            text: [
              `你伪造的那 ${r.forged} 份退兵急报，字迹全是一个账房写的。给 ${ut.fmt(e)}，我把底稿烧了。`,
              `那 ${r.forged} 份假军令落款都沾着你们商行的油墨味。拿 ${ut.fmt(e)} 封口，不然我呈给主帅。`,
              `你写那 ${r.forged} 份假报末尾还顺手写了个“货款月结”。${ut.fmt(e)} 买我闭嘴。`,
            ],
            hint: `不给钱或超时，假军报撤退时长从 ${r.fooled().toFixed(1)}s 跌到 ${r.fooled(2).toFixed(1)}s。`,
            a: "塞封口钱",
            b: "随他去告",
          };
        },
        can: (r, t) => r.purse >= t.fee + r.breadMin(),
        a(r, t) {
          return (
            r.earn(-t.fee),
            [
              "斥候回营禀报：竹简路上被雨水泡糊，认不清字。",
              "底稿当场化作一撮灰，斥候揣着银子走了。",
              "此事再没人提，账房以后也不敢乱写“货款月结”了。",
            ]
          );
        },
        b(r) {
          return (r.forged += 2), "两军帅帐如今一看你的笔迹就冷笑。";
        },
      },
      {
        id: "astrologer",
        when: (r) => r.day > 2 && !r.tomorrow,
        make(r) {
          const t = r.r.int(2),
            a = gt.filter((w) => (w.kind || 0) === t && w !== r.cond),
            e = a.splice(r.r.int(a.length), 1)[0],
            n = r.r.pick(a);
          return {
            x: e,
            y: n,
            from: "太史占卜官",
            text: t
              ? [
                  "明儿卜出两支上上签，竹简只写得下一支，掌柜挑哪条？",
                  "明日星象大旺商行，两个好兆头你定一个报上去。",
                  "龟甲裂出两条财路，你明天更盼哪一出？",
                ]
              : [
                  "明日卦象不大妙，大王午饭前要听奏报，挑个轻点的吧。",
                  "明儿横竖得挨一刀，两个坏天时你更扛得住哪个？",
                  "两支都是下签，掌柜你挑个没那么硌牙的。",
                ],
            hint: `${e.name}：${e.brief}。${n.name}：${n.brief}。`,
            a: e.name,
            b: n.name,
          };
        },
        a(r, t) {
          return (r.tomorrow = t.x), `明日天时定作「${t.x.name}」。`;
        },
        b(r, t) {
          return (r.tomorrow = t.y), `明日天时定作「${t.y.name}」。`;
        },
      },
      {
        id: "medal",
        when: (r, t) => t > 17 && r.medal < 0 && r.snub() >= 0,
        side: (r) => r.snub(),
        make(r, t) {
          const [a, e] = r.tally(t);
          return {
            from: F[t].king,
            text: [
              `你最近 ${e} 车货，只分给${F[t].name} ${a || "0"} 车。挂上孤赏的匾额，让对面瞧瞧你向着谁。`,
              `连着 ${e} 趟车才给${F[t].name}送了 ${a || "0"} 趟，孤还是封你个御用皇商，敢不敢接？`,
              `近来 ${e} 车货里我们只沾了 ${a || "0"} 车。收下${F[t].name}的赏赐，旧账一笔勾销。`,
            ],
            hint: `今日${F[t].name}出价涨 25%，${F[1 - t].name}压价 25%。`,
            a: "领赏挂匾",
            b: "推辞不受",
          };
        },
        a(r, t) {
          return (r.medal = t.s), `${F[1 - t.s].name}探马一眼就看见了你门头上新挂的金匾。`;
        },
        b: () => [
          "你连连拱手称不敢当，一溜烟躲进了粮垛后面。",
          "使者把金匾抱回大营，脸色铁青。",
          "你客气地把匾额锁进地窖，谁也不得罪。",
        ],
      },
    ],
    j = [
      {
        id: "mercenaries",
        go(r, t, a, e) {
          return (
            (t.queue += e),
            [
              `${F[t.i].name}刚收编了一伙关东游侠。`,
              `一队过路乡勇走岔了官道，被${F[t.i].name}顺手全收进营了。`,
              `${F[t.i].name}许诺入伍分田，营门外排起长队。`,
              `${F[t.i].name}把周边县里的守卒全调上前线了。`,
            ]
          );
        },
      },
      {
        id: "speech",
        go(r, t, a) {
          return (
            (t.rally = Math.min(13,9+r.day)),
            [
              `${F[t.i].king}亲赐烈酒牛肉，${F[t.i].name}嗷嗷往前冲。`,
              `${F[a.i].name}阵前叫骂太难听，${F[t.i].name}红着眼杀出去了。`,
              `${F[t.i].name}传下军令“破敌免赋三年”，士气暴涨。`,
              `${F[t.i].king}拔剑誓师，${F[t.i].name}战力陡增。`,
            ]
          );
        },
      },
      {
        id: "oysters",
        when: (r, t, a) => !a.plague,
        go(r, t, a) {
          return (
            (a.plague = 8),
            [
              `${F[a.i].name}断炊闹肚子，停募 8 秒！快送粮草解围。`,
              `${F[a.i].name}军饷发岔了，送一车粮草或等 8 秒恢复募兵。`,
              `${F[a.i].name}新兵卡在渡口 8 秒，送粮过去立刻放行。`,
              `${F[a.i].name}营中起了楚歌人心惶惶，送粮草立稳军心。`,
            ]
          );
        },
      },
      {
        id: "armoury",
        go(r, t, a, e) {
          return (
            r.stock(t, r.item(1,1), e),
            (t.queue += Math.round(e * 0.6)),
            [
              `${F[t.i].name}撬开了秦朝留下的旧武库，戈矛与新卒齐出。`,
              `${F[t.i].name}地窖里翻出一批陈年青铜戈，火夫都发了一把。`,
              `${F[t.i].name}撤了仪仗卫队，连人带兵器全压上前线。`,
              `${F[t.i].name}在河滩掘出一批旧秦军械，顺手又拉了批壮丁。`,
            ]
          );
        },
      },
      {
        id: "circus",
        when: (r) => r.unlocked(3),
        go(r, t, a, e) {
          return (
            r.stock(t, r.item(3), 2 + Math.round(e * 0.12)),
            [
              `${F[t.i].name}从后方调来了一批额外重器。`,
              `${F[t.i].name}拆开写着“盐巴”的木箱，里头全塞着石弹火药。`,
              `${F[t.i].name}工匠连夜赶造出一批重器，直接推上了土坡。`,
              `${F[t.i].name}截胡了一支过路商队，白捡几车重火器。`,
            ]
          );
        },
      },
      {
        id: "visitors",
        when: (r) => r.day > 1 && !r.k[0].rout && !r.k[1].rout,
        go(r) {
          const t = r.r.int(2);
          return (
            (r.k[t].rout = 2.5 + 0.1 * r.day),
            [
              `${F[t].name}后营误传“大王赏酒”，前排全掉头往回跑。`,
              `鸣金官打了个盹敲错锣，${F[t].name}听令收兵了。`,
              `${F[t].name}大营忽然起烟，前线以为失火纷纷回救。`,
              `${F[t].name}传令兵把“冲锋”喊岔了音，整条战线往回撤。`,
            ]
          );
        },
      },
      {
        id: "treasure",
        go(r, t, a, e) {
          return (
            (t.demand = t.demand.map((n) => n * 1.5)),
            (t.queue += Math.round(e * 0.5)),
            [
              `${F[t.i].name}刚抄了座秦代钱库，扩军又加价。`,
              `${F[t.i].name}后方豪绅献金助饷，出手阔绰了不少。`,
              `${F[t.i].name}加征盐铁税，钱袋鼓了、买货价猛涨。`,
              `${F[t.i].name}变卖了咸阳战利品，连招新兵兼抬收购价。`,
            ]
          );
        },
      },
      {
        id: "rats",
        when: (r) => r.day > 1,
        go(r) {
          const t = r.r.pick(St.map((e, n) => n).filter((e) => r.unlocked(e)));
          r.costMul[t] *= 1.7;
          const a = `你的${r.item(t).name}进货价暂时暴涨。`;
          return [
            `关隘关卡扣了一批货船。${a}`,
            `上游铁匠铺掌柜坐地起价。${a}`,
            `黄河渡口封渡，货源紧俏。${a}`,
            `分号掌柜把账算岔了，货价看涨。${a}`,
          ];
        },
      },
    ],
    u = [
      {
        id: "goose",
        name: "鸿沟对峙",
        text: "楚汉两军隔沟对骂，各拿一张地图指责对方踩过了界。",
      },
      {
        id: "tower",
        name: "深沟高垒",
        text: "两家拼命垒夯土城墙，大营耐打七成，但出价压低 12%。",
        gate: 1.7,
        pay: [0.88, 0.88],
      },
      {
        id: "ladder",
        name: "仓促扎营",
        text: "两家急着分胜负、出价涨 15%，可木栅营门脆得少掉 45% 耐久。",
        gate: 0.55,
        pay: [1.15, 1.15],
      },
      {
        id: "thunder",
        name: "咸阳遗藏",
        text: "首日便开卖甲胄与抛石车，但全线进货价贵 6%。",
        early: !0,
        cost: [1.06, 1.06, 1.06, 1.06],
      },
      {
        id: "bridge",
        name: "栈道绕行",
        text: "开局多配 1 辆辎重车，但绕行栈道让车速慢 20%。",
        wagons: 1,
        speed: 0.8,
      },
      {
        id: "letters",
        name: "谣言满营",
        text: "开局备好 2 份假传军报，但两军主帅格外多疑。",
        orders: 2,
        trust: 2,
      },
      {
        id: "cousins",
        name: "霸王与财主",
        text: "西楚军募兵快 10%；汉王军背靠关中财大气粗，出价高 20%。",
        spawn: [1.1, 1],
        pay: [1, 1.2],
      },
      {
        id: "orchard",
        name: "平准粮市",
        text: "官府平抑粮价，粮草进价便宜 40%，但兵甲器械涨价 35%。",
        cost: [0.6, 1.35, 1.35, 1.35],
      },
    ],
    m = (r, t = 0) => (Array.isArray(r) ? r[t % r.length] : r);
  class p {
    constructor(t = 1, a = "goose") {
      (this.seed = t), (this.r = ct(t)), (this.cause = u.find((n) => n.id === a) || u[0]);
      const e = this.cause;
      (this.time = 0),
        (this.day = 1),
        (this.clock = 0),
        (this.phase = "war"),
        (this.purse = W.PURSE),
        (this.profit = 0),
        (this.today = { profit: 0, dead: 0, sold: 0 }),
        (this.sent = []),
        (this.history = []),
        (this.stats = { fines: 0, dead: 0, sold: 0, crates: [0, 0], bestSale: 0, brink: 0 }),
        (this.upg = {}),
        _t.forEach((n) => (this.upg[n.id] = 0)),
        (this.orders = e.orders || 1),
        (this.trust = e.trust || W.TRUST),
        (this.forged = 0),
        (this.front = 0),
        (this.lead = 0),
        (this.winner = -1),
        (this.loans = 0),
        (this.adRevives = 0),
        (this.dawnAdUsed = !1),
        (this.men = []),
        (this.mechs = []),
        (this.operation = null),
        (this.baseSales = []),
        (this.operationReady = 3),
        (this.fallout = this.emp = 0),
        (this.shots = []),
        (this.tankRounds = []),
        (this.atRounds = []),
        (this.shotNumber = 0),
        (this.events = []),
        (this.offers = []),
        (this.wagons = Array.from({ length: W.WAGONS + (e.wagons || 0) }, (n, w) => this.newWagon(w))),
        (this.k = [0, 1].map((n) => ({
          i: n,
          queue: 6,
          acc: 0,
          blades: 0,
          shields: 0,
          powder: 0,
          fire: 0,
          base: { ciws: 0, dome: 0, laser: 0, patriot: 0 },
          threats: {},
          gate: W.GATE * (e.gate || 1),
          gateMax: W.GATE * (e.gate || 1),
          alive: 0,
          demand: St.map(() => 1),
          rally: 0,
          plague: 0,
          rout: 0,
          hitT: 9,
          breachAt: -1,
          breachRoom: 0,
          ram: null,
          ramT: 0,
          rammed: 0,
        }))),
        (this.costMul = St.map(() => 1)),
        (this.cond = this.tomorrow = null),
        (this.letter = null),
        (this.letterT = 30),
        (this.pact = null),
        (this.seen = []),
        (this.heard = []),
        (this.clerkDay = 2),
        (this.job = this.bet = null),
        (this.haste = 0),
        (this.medal = -1),
        (this.want = null),
        (this.wantT = 7),
        (this.eventT = 16),
        (this.warned = [!1, !1]),
        (this.told = [!1, !1]),
        (this.frontLine = new Float32Array(16));
      this.usedBrick = false;
      this.stats.bricks = this.stats.intercepts = this.stats.hardwareLost = this.stats.airLosses = 0;
      this.bodyNumber=0;this.wreckage=[];this.hulks=[];this.obstacles=ut.solidWrecks;
      for (const team of this.k) this.initSystems(team);

      for (let n = 0; n < 2; n++)
        for (let w = 0; w < 8; w++)
          this.squad(n, 8 + (w % 4) * 6 + this.r.range(-1, 1), V.ZMIN + 3 + ((w * 11) % 27));
    }
    emit(t, a) {
      this.events.push(Object.assign({ type: t }, a));
    }
    drain() {
      const t = this.events;
      return (this.events = []), t;
    }
    newWagon(t) {
      return { i: t, state: "idle", side: 0, good: 0, t: 0, pt: 0, price: 0 };
    }
    terr(t) {
      return et(t === 0 ? this.lead : -this.lead, -1, 1);
    }
    is(t) {
      return !!this.cond && this.cond.id === t;
    }
    // New cargo already carries a higher base price. Raise both sides of
    // each quote at the same rate so margins don't compound with tech.
    marketScale(day = this.day, rate = W.MARKET_DAY) {
      return 1 + rate * (Math.min(day, ut.lastTechDay) - 1);
    }
    cost(t, day = this.day, condition = this.cond, surcharge = this.costMul[t]) {
      return Math.round(
        this.item(t, day).cost *
          this.marketScale(day) *
          surcharge *
          (this.cause.cost ? this.cause.cost[t] : 1) *
          Math.pow(0.84, this.upg.bulk) *
          (t === 0 && condition?.id === "harvest" ? 0.5 : 1),
      );
    }
    rate(t) {
      const a = this.terr(t);
      return (
        (a > 0
          ? 1 + W.WINNER_PAY * (this.is("payday") ? 1.5 : this.is("audit") ? 0.3 : 1) * a
          : 1 + W.LOSER_PAY * a) *
        (a < -0.08 ? 1 + 0.3 * this.upg.bonds : 1) *
        (this.medal < 0 ? 1 : this.medal === t ? 1.25 : 0.75) *
        (this.cause.pay ? this.cause.pay[t] : 1)
      );
    }
    price(t, a) {
      const e = this.k[t];
      let n =
        this.item(a).sell *
        this.marketScale() *
        e.demand[a] *
        Math.pow(1.12, this.upg.tongue) *
        Math.pow(1.15, this.upg.crate);
      return (
        (n *= this.rate(t) * this.glut(t, a) * (1-e.penalty)),
        this.want && this.want.side === t && this.want.good === a && (n *= W.WANT),
        Math.round(n)
      );
    }
    glut(t, a, tier) {
      const e = this.k[t],
        load = this.item(a,tier),
        n = load.n * Math.pow(1.15, this.upg.crate) * W.ROOM;
      return Math.min(1, n / Math.max(1, a===3?(e.supply.powder.find(lot=>lot.tier===load.day)?.n||0):[e.queue, e.blades, e.shields][a]));
    }
    breadMin() {
      // Purchases at dawn must leave enough for tomorrow's first load,
      // even when a discount expires or the next tier costs more.
      return this.phase === "dawn"
        ? this.cost(0, this.day + 1, this.tomorrow)
        : this.cost(0, this.day, this.cond, 1);
    }
    stocked(t) {
      return this.cause.early ? 1 : St[t].day;
    }
    unlocked(t) {
      return this.day >= this.stocked(t);
    }
    idle() {
      return this.wagons.find((t) => t.state === "idle");
    }
    why(t, a) {
      if (!Number.isInteger(a) || !St[a]) return "货目不对";
      return this.phase !== "war"
        ? "栈门已闭"
        : this.unlocked(a)
          ? this.idle()
            ? this.purse < this.cost(a)
              ? "银钱不够"
              : ""
            : "大车全在道上"
          : "第 " + this.stocked(a) + " 天开卖";
    }
    fine(t) {
      const a = Math.min(t, this.purse);
      return this.earn(-a), (this.stats.fines += a), a;
    }
    earn(t) {
      (this.purse += t), (this.profit += t), (this.today.profit += t);
    }
    answer(t) {
      const a = this.letter;
      if (!a || this.phase !== "war") return !1;
      const e = S.find((E) => E.id === a.id),
        n = t ? e.canB : e.can;
      if (n && !n(this, a))
        return (
          this.emit("deny", {
            text: a.id === "relics" ? "大车全在道上" : "银钱不够",
          }),
          !1
        );
      const w = this.profit,
        R = m((t ? e.b : e.a)(this, a), a.turn);
      return (
        (this.letter = null), this.emit("answered", { text: R, gain: this.profit - w, id: a.id, i: t }), !0
      );
    }
    lapse() {
      const t = this.letter;
      t &&
        (S.find((a) => a.id === t.id).late
          ? this.answer(1)
          : ((this.letter = null), this.emit("expired", {})));
    }
    choose(t, a, e, n) {
      const w = a.slice(-e),
        R = t.filter((v) => !w.includes(v.id) && n(v)),
        E = this.r.pick(R),
        D = this.r.pick(R);
      return E && a.lastIndexOf(D.id) < a.lastIndexOf(E.id) ? D : E;
    }
    turnOf(t, a) {
      return t.filter((e) => e === a).length + (this.seed % 3) + 1;
    }
    post() {
      const t = W.DAY - this.clock,
        a = [];
      for (
        let e;
        (e = this.choose(
          S,
          this.seen,
          W.LETTER_GAP,
          (n) => !a.includes(n) && (!n.late || t > 14) && (!n.when || n.when(this, t)),
        ));
        a.push(e)
      ) {
        const n = e.side ? e.side(this) : this.r.int(2),
          w = Math.round((9 + this.r.int(5)) * this.marketScale(this.day, W.LETTER_DAY)) * 5,
          R = Object.assign({ id: e.id, s: n, n: w, t: 13, max: 13 }, e.make(this, n, w));
        if (
          ((R.turn = this.turnOf(this.seen, e.id)),
          (R.text = m(R.text, R.turn)),
          !((e.can && !e.can(this, R)) || (e.canB && !e.canB(this, R))))
        ) {
          e.id === "clerk" && (this.clerkDay = this.day + 4),
            e.open && e.open(this, R),
            this.seen.push(e.id),
            (this.letter = R),
            (this.letterT = this.r.range(17, 26)),
            this.emit("letter", {});
          return;
        }
      }
      this.letterT = 3;
    }
    onRoad() {
      return this.wagons
        .filter((t) => t.state === "out" && t.good >= 0 && t.t > 0.08 && t.t < 0.8 && !t.held)
        .sort((t, a) => a.t - t.t)[0];
    }
    tally(t) {
      const a = this.sent.slice(-12);
      return [a.filter((e) => e.side === t).length, a.length];
    }
    snub() {
      for (const t of [0, 1]) {
        const [a, e] = this.tally(t);
        if (e >= 6 && a <= e * 0.3) return t;
      }
      return -1;
    }
    deals() {
      const t = [],
        a = (n) => F[n].name,
        e = (n) => Math.ceil(n) + "s";
      return (
        this.pact && t.push(`断货契：禁发${a(this.pact.ban)} · ${e(this.pact.t)}`),
        this.job && t.push(`赶送${a(this.job.side)}还差 ${this.job.left} 车 · ${e(this.job.t)}`),
        this.bet && t.push(`对赌：${a(this.bet.side)}日落翻盘`),
        this.haste && t.push(`烈料催马 · ${e(this.haste)}`),
        this.medal >= 0 && t.push(`${a(this.medal)}御商金匾`),
        t
      );
    }
    send(t, a) {
      const e = this.why(t, a);
      if (e) return this.emit("deny", { text: e, side: t, good: a }), !1;
      const n = this.idle(),
        w = this.cost(a),
        R = this.price(t, a);
      if (
        ((this.purse -= w),
        (this.costMul[a] *= 1.05),
        Object.assign(n, { state: "out", side: t, good: a, t: 0, pt: 0, price: R, cost: w, load: this.item(a), hp:45+30*this.upg.plating, held:false, trip:null }),
        (this.k[t].demand[a] *= W.SATURATE),
        this.want && this.want.side === t && this.want.good === a
          ? ((n.wanted = !0), (this.want = null), (this.wantT = this.lull()))
          : (n.wanted = !1),
        this.emit("dispatch", { side: t, good: a, cost: w, price: R, load:n.load }),
        this.pact && this.pact.ban === t)
      ) {
        const E = this.fine(this.pact.fine);
        (this.pact = null), this.emit("breach", { fine: E, side: 1 - t });
      }
      return !0;
    }
    fooled(t = 0) {
      return 6.5 / (1 + W.DOUBT * Math.max(0, this.forged + t + 1 - this.trust));
    }
    forge() {
      if (this.phase !== "war") return !1;
      if (this.orders <= 0) return this.emit("deny", { text: "假军报已用光" }), !1;
      if (this.is("inspection"))
        return this.emit("deny", { text: "今日虎符对勘，假报行不通" }), !1;
      const t = this.lead >= 0 ? 0 : 1;
      return this.k[t].rout > 0
        ? !1
        : (this.orders--,
          (this.k[t].rout = this.fooled()),
          this.forged++,
          this.emit("retreat", { side: t, wary: this.forged + 1 - this.trust }),
          !0);
    }
    // Each HQ buys counters only after encountering that threat. Keep full
    // installations in the catalog so players can see why a bid is closed.
    get baseSale(){return this.baseSales.at(-1)??null}
    defenseStock(side) {
      return defenses.filter(({id})=>this.k.some(k=>(side==null||k.i===side)&&k.threats[id]));
    }
    suggestedDefense() {
      const stock=this.defenseStock();
      // Prefer an actionable contract, then a dry battery or a newly
      // threatened buyer over topping up a nearly full installation.
      let choice=stock[0]?.id??null,best=-1;
      for(const {id} of stock)for(const side of [0,1]){
        const q=this.baseQuote(side,id);
        if(q.reason)continue;
        const rank=q.restock?(q.ammo?1-q.ammo/q.capacity:3):2;
        if(rank>=best){best=rank;choice=id}
      }
      return choice;
    }
    defenseAmmo(side,kind) {
      const team=this.k[side];
      const rack=kind==='ciws'?team?.ciws:team?.defense[kind];
      return rack?.capacity ? {ammo:rack.ammo+rack.reserve,capacity:rack.capacity} : {ammo:0,capacity:0};
    }
    baseQuote(side,kind) {
      const system=defenses.find(d=>d.id===kind);
      if(!system||(side!==0&&side!==1))return null;
      const buyer=this.k[side],level=buyer.base[kind],installed=level>0;
      const unlocked=!!buyer.threats[kind],restock=installed;
      const {ammo}=this.defenseAmmo(side,kind),capacity=system.capacity;
      const quantity=capacity-ammo;
      // A full refill costs half the initial package. Charge and earn on
      // exactly the expended rounds, including incomplete magazines.
      const scale=this.marketScale()*(restock?.5*quantity/capacity:1);
      const cost=Math.round(system.cost*scale);
      const gain=Math.round(system.margin*scale*(1+.6*Math.max(0,this.terr(side)))*
        (1-buyer.penalty)*(1+.35*this.upg.service));
      const reason=this.phase!=="dawn"?"休战盘账时才好谈":
        !unlocked?"对面还没亮出"+system.threat:
        !quantity?"箭矢已满":
        this.purse-(this.operation?.cost||0)<cost?"银钱不够":"";
      return {side,kind,level,installed,unlocked,restock,ammo,capacity,quantity,cost,bid:cost+gain,gain,reason};
    }
    refillQuote() {
      // Buyers pay on the spot. Settle cheaper refills first so their
      // margins can finance later ones. Check the whole batch before selling.
      const orders=[];
      for(const {id} of defenses)for(const {i} of this.k){
        const q=this.baseQuote(i,id);
        if(q.restock&&q.unlocked&&q.quantity>0)orders.push(q);
      }
      orders.sort((a,b)=>a.cost-b.cost);
      let cost=0,totalCost=0,gain=0;
      for(const q of orders){
        cost=Math.max(cost,q.cost-gain);
        totalCost+=q.cost;
        gain+=q.gain;
      }
      const reason=this.phase!=="dawn"?"休战盘账时才好谈":
        !orders.length?"箭矢全满":
        this.purse-(this.operation?.cost||0)<cost?"银钱不够":"";
      return {orders,count:orders.length,cost,totalCost,bid:totalCost+gain,gain,reason};
    }
    refillAll() {
      const batch=this.refillQuote();
      if(batch.reason)return false;
      for(const {side,kind} of batch.orders)this.sellBase(side,kind);
      return true;
    }
    sellBase(side,kind) {
      const quote=this.baseQuote(side,kind);
      if(!quote||quote.reason)return false;
      const buyer=this.k[side];
      this.purse-=quote.cost;
      if(quote.restock)this.restockDefense(buyer,kind,quote.quantity);
      else this.fitDefense(buyer,kind);
      this.purse+=quote.bid;
      this.profit+=quote.gain;
      this.today.profit+=quote.gain;
      this.baseSales.push({...quote,level:buyer.base[kind],installed:true,ammo:quote.capacity});
      this.emit("baseSale",this.baseSale);
      return true;
    }
    // One choice from each line of business, with crisis offers when useful.
    perkOffers() {
      const pool=_t.filter(p=>this.upg[p.id]<p.max&&(!p.day||p.day<=this.day));
      const choose=ids=>{
        const matches=pool.filter(p=>ids.includes(p.id));
        if(!pool.length)return null;
        const p=this.r.pick(matches.length?matches:pool);
        pool.splice(pool.indexOf(p),1);
        return {id:p.id,sold:false};
      };
      const damaged=this.k.some(k=>k.gate<k.gateMax*.75);
      const lost=this.wagons.some(w=>w.state==='repair');
      const pressure=damaged?['mason','engineers']:lost?['plating']:['mason','orders','engineers','plating'];
      return [choose(['wagon','axle','crate']),choose(['tongue','bonds','bulk','service']),choose(pressure)].filter(Boolean);
    }
    upCost(t) {
      const a = _t.find((e) => e.id === t);
      return Math.round(a.cost * Math.pow(a.grow, t === "orders" ? this.ordersBought || 0 : this.upg[t]));
    }
    buy(t) {
      const a = this.offers.find((n) => n.id === t);
      if (this.phase !== "dawn" || !a || a.sold || this.offers.some(o=>o.sold)) return !1;
      const e = this.upCost(t);
      if (this.purse < e) return this.emit("deny", { text: "银钱不够" }), !1;
      if (this.purse - e - (this.operation?.cost||0) < this.breadMin() + 4)
        return this.emit("deny", { text: "得留够明早装车的本钱" }), !1;
      if (
        ((this.purse -= e),
        (a.sold = !0),
        (a.paid = e),
        this.upg[t]++,
        t === "wagon" && this.wagons.push(this.newWagon(this.wagons.length)),
        t === "orders" && (this.orders++, (this.ordersBought = (this.ordersBought || 0) + 1)),
        t === "mason")
      )
        for (const n of this.k) (n.gateMax += 70), (n.gate = n.gateMax), (n.rammed = 0);
      return this.emit("buy", { id: t }), !0;
    }
    nextDay() {
      this.phase === "dawn" &&
        ((this.phase = "war"),
        (this.cond = this.tomorrow),
        (this.tomorrow = null),
        this.day++, this.advanceSystems(),
        (this.baseSales.length=0),
        (this.clock = 0),
        (this.today = { profit: 0, dead: 0, sold: 0 }),
        this.executeOperation(),
        (this.offers = []),
        (this.dawnAdUsed = !1),
        (this.eventT = this.r.range(7, 12)),
        this.emit("day", { day: this.day }),
        St.forEach((t, a) => {
          (this.stocked(a) === this.day || this.item(a,this.day).name !== this.item(a,this.day-1).name) && this.emit("unlock", { good: a });
        }));
    }
    squad(t, a = 0, e = this.r.range(V.ZMIN + 2, V.ZMAX - 2)) {
      const n = this.r.range(0.95, 1.06);
      for (let w = 0; w < W.SQUAD; w++) {
        const R = this.spawn(t, a),
          E = t ? -1 : 1,
          D = Math.floor(w / 3) * 1.5,
          v = [0, 1.5, -1.5][w % 3];
        (R.lane = et(e + v, V.ZMIN, V.ZMAX)),
          (R.spd = n),
          (R.flag = w ? 0 : 1),
          (R.x = R.px = E * (-V.GATE_X + a - D)),
          (R.z = R.pz = a ? R.lane : -1 + v);
      }
    }
    spawn(t, a = 0) {
      const e = this.k[t],
        n = t ? -1 : 1,
        w = this.r.range(-7, 5),
        R = n * (-V.GATE_X + a) + this.r.range(-1, 1),
        E = {
          s: t,
          x: R,
          z: w,
          px: R,
          pz: w,
          y: 0,
          yaw: (n * Math.PI) / 2,
          hp: W.HP,
          weapon: 0,
          atAmmo:0,atAim:false,atFlash:99,atPitch:0,atLock:0,atTier:0,coverTime:0,
          exo: 0,
          armed: 0,
          shield: 0,
          cd: this.r() * 0.8,
          atk: 9,
          hurt: 9,
          tgt: null,
          look: this.r() * 0.3,
          lane: this.r.range(V.ZMIN, V.ZMAX),
          ph: this.r() * 6.28,
          spd: this.r.range(0.9, 1.12),
          mv: 0,
          dead: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          spin: 0,
          flag: 0,
          size: this.r.range(0.93, 1.1),
          born: 0,
        };
      return (
        a && ((E.z = E.pz = E.lane), (E.born = 1)),
        e.blades > 0 && this.equip(E,1,this.withdraw(e,"blades")),
        e.shields > 0 && this.equip(E,2,this.withdraw(e,"shields")),
        this.equipLauncher(e,E),
        e.alive++,
        this.men.push(E),
        E
      );
    }
    kill(t, a = 0, e = 0, n = 0) {
      t.dead ||
        ((t.dead = 0.001),
        (t.tgt = null),
        this.k[t.s].alive--,
        this.today.dead++,
        this.stats.dead++,
        (t.vx = a * n),
        (t.vz = e * n),
        (t.vy = n ? 3 + n * 0.7 : 0),
        (t.spin = n ? this.r.range(-9, 9) : 0),
        this.emit("die", { x: t.x, z: t.z, side: t.s, big: n > 0 }));
    }
    hurt(t, a, e, n, w) {
      if(t.kind==='mech')return this.hitMech(t,a);
      (t.hp -= a), (t.hurt = 0), t.hp <= 0 && this.kill(t, e, n, w);
    }
    cleave(t, a) {
      if(t.tgt.kind==='mech')return;
      const e = this.cells,
        n = t.tgt.x,
        w = t.tgt.z;
      let R = null,
        E = 2.6;
      for (let D = -66; D <= 66; D += 66)
        for (let v = -1; v < 2; v++)
          for (const N of e[t.tgt.c + D + v]) {
            if (N.s === t.s || N.dead || N === t.tgt) continue;
            const I = (N.x - n) ** 2 + (N.z - w) ** 2;
            I < E && !ut.wreckBlocks(t.x,t.z,N.x,N.z,this.obstacles) && ((E = I), (R = N));
          }
      R && (this.hurt(R, a, 0, 0, 0), this.emit("cleave", { x: (n + R.x) / 2, z: (w + R.z) / 2 }));
    }
    lacks(t, a = this.time - 25) {
      const e = this.sent.filter((w) => w.side === t && w.t >= a),
        n = (w) => e.some((R) => R.good === w);
      return e.length < 3
        ? ""
        : n(0)
          ? this.unlocked(3)
            ? n(3)
              ? this.day > 6 && !(n(1) && n(2))
                ? "both"
                : ""
              : "powder"
            : n(1) || n(2)
              ? ""
              : "arms"
          : "bread";
    }
    deliver(t) {
      const a = this.k[t.side],
        e = t.load || this.item(t.good),
        n = 1 + W.HOME * Math.max(0, -this.terr(t.side) - 0.15),
        w = Math.round(e.n * Math.pow(1.15, this.upg.crate) * n);
      this.purse += t.price;
      const R = t.price - t.cost;
      if (
        ((this.profit += R),
        (this.today.profit += R),
        this.today.sold++,
        this.stats.sold++,
        this.stats.crates[t.side]++,
        this.sent.push({ t: this.time, side: t.side, good: t.good }),
        (this.stats.bestSale = Math.max(this.stats.bestSale, R)),
        e.id === "bread" && (a.queue += w),
        e.id === "powder" && this.stock(a,e,this.is("rain") ? Math.ceil(w / 2) : w),
        e.id === "blades" || e.id === "shields")
      ) {
        const E = e.id === "blades" ? "armed" : "shield";
        let D = w;
        const v = t.side ? -1 : 1,
          N = this.men.filter((I) => I.s === t.side && !I.dead && (e.slot===1?I.weapon:I.exo)<e.day)
            .sort((I, st) => I[E]-st[E] || v * (st.x - I.x));
        for (const I of N) {
          if (!D) break;
          D--,
            this.equip(I,e.slot,e.day),
            this.emit("equip", { x: I.x, z: I.z, side: I.s, kind: E });
        }
        this.stock(a,e,D);
      }
      const recruits=t.good===0 && a.plague>0;
      if(recruits)a.plague=0;
      if(t.good===0 && this.upg.engineers && a.gate>0){
        a.gate=Math.min(a.gateMax,a.gate+10*this.upg.engineers);
        if(a.gate===a.gateMax)a.rammed=0;
      }
      this.glut(t.side, t.good, e.day) < 0.8 &&
        !this.told[t.side] &&
        ((this.told[t.side] = !0), this.emit("glut", { side: t.side, good: t.good, load:e })),
        this.receiveTech(t.side,e), this.emit("sale", {load:e,recruits,
          side: t.side,
          good: t.good,
          price: t.price,
          gain: R,
          wanted: t.wanted,
          boost: n,
        });
    }
    news() {
      const t = this.r,
        a = Math.min(38,W.EVENT + W.EVENT_DAY * (this.day - 1)),
        e = t() < 0.5 ? 0 : 1,
        n = this.k[e],
        w = this.k[1 - e],
        R = this.choose(j, this.heard, W.NEWS_GAP, (v) => !v.when || v.when(this, n, w));
      if(!R)return;
      this.heard.push(R.id);
      const E = m(R.go(this, n, w, a), this.turnOf(this.heard, R.id) - 1),
        D = R.id === "oysters" ? 1 - e : R.id === "visitors" ? (this.k[0].rout ? 0 : 1) : e;
      this.emit("news", { side: e, at: D, text: E, kind: R.id });
    }
    step(t) {
      if (this.phase !== "dawn") {
        if (((this.time += t), this.phase === "war")) {
          this.clock = Math.min(W.DAY,this.clock+t);
          this.economy(t);
        } else for (const a of this.wagons) a.pt = a.t;
        for (const a of this.k) {
          if(this.disabled(a.i,2)){
            a.coast+=t;
            for(const key of ['jet','evac','carrier','ac130']){
              const plane=a.hardware[key];
              if(plane&&!plane.dead&&plane.kind!=='medevac')a.air[key]=Math.max(0,a.air[key]-t);
            }
            if(a.ram){
              a.ram.px=a.ram.x;
              a.ram.pyaw=a.ram.yaw;
              a.ram.ppitch=a.ram.pitch;
            }
          }
          else{
            for(const key in a.air)a.air[key]=Math.max(0,a.air[key]-t);
            a.flight+=t;
            a.rapid=Math.max(0,a.rapid-t);
          }
          a.atDelay=Math.max(0,a.atDelay-t);
          this.hardwareStep(a,t);
        }
        this.wreckStep(t);
        for(const a of this.k){
          if(!this.disabled(a.i,4))this.kingdom(a,t);
          this.cover(a,t);
          this.defend(a,t);
        }
        this.landTankRounds(t);
        this.mechStep(t);
        this.fight(t);
        for (const a of this.k) this.siege(a, t);
        this.moveAT(t);
        this.fly(t), this.measure(t);
        if(this.phase==='war')this.hazardStep(t);
        for (const a of this.k) if(a.freeze>0){
          a.freeze = a.freeze<=t+1e-7 ? 0 : a.freeze-t;
          if(!a.freeze){a.brickTier=0;this.emit("restored",{side:a.i});}
        }
        if(this.phase==="war" && this.clock+1e-7>=W.DAY)this.dawn();
      }
    }
    dawn() {
      this.lapse(),
        (this.phase = "dawn"),
        (this.clock = W.DAY),
        (this.medal = -1),
        (this.tomorrow = this.tomorrow
          ? this.tomorrow
          : this.day >= 3 && this.r() < 0.75
            ? this.r.pick(gt.filter((e) => e !== this.cond))
            : null);
      this.offers=this.perkOffers();
      this.emit("dawn",{});
      this.operationBudget=this.purse;
    }
    lull() {
      return this.is("auction") ? this.r.range(0.5, 1.5) : this.r.range(4, 9);
    }
    economy(t) {
      for (let n = 0; n < 4; n++) {
        this.costMul[n] += (1 - this.costMul[n]) * W.RECOVER * t;
        for (const w of this.k) w.demand[n] += (1 - w.demand[n]) * W.RECOVER * t;
      }
      if (this.want) (this.want.t -= t), this.want.t <= 0 && ((this.want = null), (this.wantT = this.lull()));
      else if ((this.wantT -= t) <= 0) {
        const n = St.map((w, R) => R).filter((w) => this.unlocked(w));
        (this.want = { side: this.r.int(2), good: this.r.pick(n), t: 18, max: 18 }),
          this.emit("want", this.want);
      }
      if (
        ((this.eventT -= t) <= 0 &&
          (this.news(), (this.eventT = this.r.range(15, 22) - Math.min(6, this.day * 0.5))),
        this.pact && (this.pact.t -= t) <= 0 && ((this.pact = null), this.emit("pactover", {})),
        this.job && (this.job.t -= t) <= 0)
      ) {
        const n = this.fine(this.job.pay);
        this.emit("job", { won: !1, side: this.job.side, gold: n }), (this.job = null);
      }
      if (this.bet && this.clock > W.DAY - 3) {
        const n = this.bet,
          w = this.terr(n.side) > 0,
          R = w ? n.win : this.fine(n.lose);
        (this.bet = null), w && this.earn(R), this.emit("bet", { won: w, side: n.side, gold: R });
      }
      (this.haste = Math.max(0, this.haste - t)),
        this.letter
          ? (this.letter.t -= t) <= 0 && this.lapse()
          : (this.letterT -= t) <= 0 && W.DAY - this.clock > 6 && this.post();
      const a =
          (W.WAGON_SPEED *
            (this.cause.speed || 1) *
            (this.is("rain") ? 0.75 : 1) *
            (this.haste ? 2 : 1) *
            Math.pow(1.14, this.upg.axle)) /
          V.ROAD_LEN,
        e = 1.625 / 24;
      ut.moveTraffic(this,t,a,e);
      if (this.purse < this.breadMin() && this.wagons.every((n) => n.state !== "out" || n.good < 0)) {
        if (this.loans >= 2) {
          (this.phase = "over"), (this.winner = -1), (this.want = null), this.emit("broke", {});
          return;
        }
        // A single loan must still buy a load of late-game logistics.
        const amount = Math.max(80, this.cost(0)), penalty = Math.ceil(amount * 1.25);
        (this.purse += amount),
          (this.profit -= penalty),
          (this.today.profit -= penalty),
          this.loans++,
          this.emit("loan", { amount, penalty });
      }
    }
    count() {
      const t = this.job;
      if (--t.left > 0) return this.emit("job", { left: t.left, side: t.side, t: t.t });
      (this.job = null),
        this.earn(t.pay),
        this.emit("job", { won: !0, side: t.side, gold: t.pay, size: t.size });
    }
    kingdom(t, a) {
      const e = t.i,
        n = e ? -1 : 1,
        w = this.phase === "war";
      // Keep a front-line advantage, with room for the defender to deploy
      // fresh squads even at maximum enemy territory.
      t.droneFlash+=a;
      for (const R of ["rally", "plague", "rout"]) t[R] = Math.max(0, t[R] - a);
      if (
        ((t.hitT += a),
        w &&
          !t.plague &&
          (t.acc +=
            a *
            W.SPAWN *
            (this.cause.spawn ? this.cause.spawn[e] : 1) *
            (1 + W.SPAWN_DAY * (this.day - 1)) *
            (1 + Math.min(W.MAX_EDGE,W.SNOW + W.SNOW_DAY * (this.day - 1)) * this.terr(e))),
        t.queue > 0 && t.acc < W.SQUAD)
      ) {
        const R = Math.min(t.queue, a * (t.rapid&&!this.offline(e)?7:4));
        (t.queue -= R), (t.acc += R);
      }
      (t.acc >= W.SQUAD &&
          !t.plague &&
          (t.alive + W.SQUAD <= W.MAX * (1 + Math.min(W.CAP_EDGE, W.CAP_DAY * (this.day - 1) ** 2) * this.terr(e))
            ? ((t.acc -= W.SQUAD), this.squad(e))
            : (t.acc = W.SQUAD)));
      if(t.powder&&w&&!this.disabled(e,2)){
        t.fire=Math.max(0,t.fire-a);
        if(!t.fire)this.fireSupport(t,a);
      }
      // Weapons have a separate finite rack. Both carriers can launch into
      // an empty sector. A power cut suspends unlaunched rounds.
      if(w && t.droneQueue && this.hasLauncher(t) && !this.offline(e) && (t.droneFire-=a)<=0 && t.droneFlash>=.1){
        const enemy=this.k[1-e],tank=enemy.ram;
        let target=tank&&-n*tank.x>=0?tank:null;
        if(!target){
          let best=-Infinity;
          const assigned=new Set(this.shots.filter(p=>p.s===e&&p.drone&&!p.done).map(p=>p.tgt));
          for(const unit of this.men){
            if(unit.s===e||unit.dead)continue;
            const score=-n*unit.x-(assigned.has(unit)?100:0)+(unit.armed?2:0);
            if(score>best){best=score;target=unit}
          }
        }
        const tier=this.withdraw(t,'droneQueue');
        this.launch(t,target,tier,1,a);
        t.droneFire=.65-(tier-8)*.1;
      }
      if(t.gate>0&&t.gate<t.gateMax&&t.hitT>3){
        t.gate=Math.min(t.gateMax,t.gate+W.REPAIR*a);
        if(t.gate===t.gateMax)t.rammed=0;
      }
    }
    droneRound(slot,tier){
      return slot===1||tier===7||tier===8||tier===11||tier===12||tier===13||tier===15;
    }
    // One timer per deployed loadout. A disabled carrier, empty target list or
    // destroyed launcher must never stall independent guns or flights.
    fireSupport(team,dt){
      const side=team.i,enemy=this.k[1-side],dir=side?-1:1,queue=team.supply.powder;
      let troops;
      for(let i=queue.length-1;i>=0;i--){
        const lot=queue[i],tier=lot.tier,rack=team.batteries[tier];
        if(!this.canLaunch(team,tier)||(rack.cooldown-=dt)>1e-6)continue;
        const drone=this.droneRound(3,tier),quad=team.hardware.quad;
        troops??=this.men.filter(u=>u.s!==side&&!u.dead);
        const tank=enemy.ram&&-dir*enemy.ram.x>=0?enemy.ram:null;
        const armor=tank||this.mechs.find(m=>m.s!==side&&!m.dead);
        const attackCrowd=[5,6,10,12,13,14,15,16].includes(tier);
        let target=attackCrowd&&troops.length?null:armor;
        if(!target&&!drone&&tier<11)target=this.supportTarget(team,tier,troops.length);
        if(!target&&troops.length){
          // Avoid sending entire salvos after the same squad. The committed
          // targets of rockets or drones already in flight influence the next shot.
          const spread=tier===6||tier===13||tier===15||tier===12;
          const recent=spread?this.shots.filter(p=>p.s===side&&p.tier===tier&&!p.done):null;
          let best=-Infinity;
          for(let j=0;j<7;j++){
            const candidate=this.r.pick(troops);
            let score=-dir*candidate.x*.03;
            for(const u of troops)if((u.x-candidate.x)**2+(u.z-candidate.z)**2<14)score++;
            if(spread)for(const p of recent)
              if((p.x1-candidate.x)**2+(p.z1-candidate.z)**2<19)score-=7;
            if(score>best){best=score;target=candidate}
          }
        }
        if(!target&&!drone)continue;
        team.fireTier=tier;
        if(tier===16||tier===14&&rack.burst%2===0){
          this.gunRun(team,target,tier);
          troops=undefined; // Instant hits can remove candidates for another battery.
        }else this.launch(team,target,tier,3,dt);
        rack.burst++;
        if(drone){
          const size=({7:2,8:3,11:1,12:2,13:5,15:3})[tier];
          const pause=({7:1.05,8:1.05,11:.85,12:1.9,13:.7,15:1.85})[tier];
          rack.cooldown=rack.burst%size?(tier===13?.1:.16):pause;
        }else if(tier===14){
          // Leave room for the turn before the exposed second pass.
          quad.passes++;
          rack.cooldown=quad.passes===5?2.3:.72;
        }else rack.cooldown=({6:.49,9:.58,10:.62,16:.86})[tier]||.75;
        team.powder--;
        if(--lot.n===0){
          queue.splice(i,1);
          delete team.batteries[tier];
        }
      }
    }
    launch(team,target,tier,slot,dt){
      const side=team.i, drone=this.droneRound(slot,tier);
      const rocket=!drone&&tier===6, missile=!drone&&tier>=9;
      const meta={uid:++this.shotNumber,side,tier,slot,drone,rocket,missile};
      // A truck order or unfired stockpile is not evidence of incoming fire.
      const threats=this.k[1-side].threats;
      if(drone)threats.laser=true;
      else if(rocket||!missile)threats.ciws=true;
      if(rocket)threats.dome=true;
      if(slot===3&&ut.flights[tier])threats.patriot=true;
      const port=drone?team.dronePort++%6:-1;
      let source;
      if(tier===12||tier===14){
        source=ut.airMuzzle(team.hardware[ut.flights[tier]],tier===14?(team.hardware.quad.passes%4===1?-1:1):0);
      }else if(drone){
        team.droneFlash=0;
        source=ut.dronePort?.(side,port);
      }else if(missile){
        const kind=tier===9?'gunship':'jet';
        source=ut.airPose?.(kind,side,ut.airTime(team,kind));
      }
      const camp=V.CAMP[side],tank=target&&this.k[1-side].ram===target;
      // Stagger blind launches across the front instead of stacking their
      // search orbits at a single waypoint.
      const fix=target||{x:et(this.front*1.35+(side?-1:1)*(14+port%3*3),-30,30),z:-13+port*3};
      const distance=Math.hypot(fix.x-camp.x,fix.z-camp.z);
      const lead=tank&&!drone&&!missile?(target.x-target.px)/dt*(.9+distance*.02):0;
      const x1=fix.x+lead+(drone||missile?0:this.r.range(-1,1));
      const z1=fix.z+(drone||missile?0:this.r.range(-1,1));
      if(!drone&&!missile)source=ut.tubePose?.(tier,side,x1,z1);
      const {x,z,y=V.height(camp.x,camp.z)+1.6}=source||camp;
      const dx=x1-x,dz=z1-z,range=Math.hypot(dx,dz);
      const y1=target?.key?target.y:V.height(x1,z1);
      const duration=drone?1.25+range*.026:(.9+range*.022)*(rocket||missile ? .8 : 1);
      const yaw=drone?(source?.yaw??(side?-2.06:2.06)):Math.atan2(dx,dz);
      const endurance=drone?8.2+(port%3)*.3:duration;
      this.shots.push({
        ...meta,meta,port,s:side,kind:0,t:0,T:duration,
        x,y,z,px:x,py:y,pz:z,x0:x,y0:y,z0:z,x1,y1,z1,
        h:rocket?6+range*.097:missile?1.4+range*.014:7+range*.16,
        yaw,pitch:drone?(source?.pitch??.25):missile?-.05:.78,
        tgt:drone||missile?target:null,
        release:missile?(source?.yaw??yaw):yaw,heading:yaw,railPitch:source?.pitch??.216,lateral:Math.atan2(dx,dz),span:Math.min(1,range/17),
        spread:drone?[-1,1,-.52,.52,-.78,.78][port]*(slot===1?3.35:4.25):0,
        cruise:Math.max(y+4.25,y1+7.1)+(port%3)*.58,
        diving:false,searching:drone&&!target,loitering:false,
        endurance,fuel:endurance,directTime:duration,
      });
      this.emit('shot',{...meta,x,y,z,tx:x1,ty:y1,tz:z1,duration,endurance});
    }
    droneOrbit(p){
      // Enter tangent to the current heading. The same projectile stays in
      // the normal AA target list and spends its original fuel allocation.
      p.searching=p.loitering=true;
      p.orbitSign=p.port%2?1:-1;
      p.radius=3.8+(p.port%3)*.68;
      p.orbitYaw=p.yaw;
      p.cx=p.x+p.orbitSign*p.radius*Math.cos(p.yaw);
      p.cz=p.z-p.orbitSign*p.radius*Math.sin(p.yaw);
      p.orbitY=p.y;
      p.orbitStart=p.t;
      p.scanAt=p.t+.52+(p.port%3)*.09;
      p.T=p.endurance;
      p.tgt=p.approach=null;
    }
    scanDrone(p){
      const enemy=this.k[1-p.s];
      const assigned=new Set(this.shots.filter(q=>q.s===p.s&&q.drone&&!q.done).map(q=>q.tgt));
      let best=Infinity,lock=null;
      const consider=(target,priority)=>{
        if(!target||target.dead||target.hp<=0)return;
        const dx=target.x-p.x,dz=target.z-p.z,range=Math.hypot(dx,dz);
        const duration=.63+range/24;
        if(range>54||duration+.05>p.fuel)return;
        const heading=Math.atan2(dx,dz);
        const score=priority+range+3*(1-Math.cos(heading-p.yaw))+(assigned.has(target)?8:0);
        if(score<best){best=score;lock={target,duration}}
      };
      consider(enemy.ram,-8);
      for(const m of this.mechs)if(m.s!==p.s)consider(m,-6);
      for(const unit of this.men)if(unit.s!==p.s)consider(unit,0);
      if(!lock&&this.groundTargets){
        for(const target of this.groundTargets(enemy)){
          if(Math.abs(target.x-this.front)>=25)continue;
          consider(target,target.kind==='rover'||target.kind==='medic'?0:75);
        }
      }
      if(!lock)return;
      p.tgt=lock.target;
      p.loitering=p.searching=false;
      p.approach={x:p.x,y:p.y,z:p.z,yaw:p.yaw,start:p.t,
        diveTime:Math.min(.58,p.directTime*.24,lock.duration*.63)};
      p.T=p.t+lock.duration;
    }
    moveDrone(p,dt){
      const valid=p.tgt&&!p.tgt.dead&&p.tgt.hp>0;
      if(!p.diving&&!p.loitering&&!valid){
        p.tgt=null;p.searching=true;
        if(p.approach||p.t>=p.directTime*.7)this.droneOrbit(p);
      }
      p.t=Math.min(p.T,p.t+dt);
      p.fuel=Math.max(0,p.endurance-p.t);
      if(p.fuel<=1e-7&&!p.diving){
        p.fuel=0;p.done=true;
        this.emit('droneLost',{...p.meta,x:p.x,y:p.y,z:p.z,reason:'fuel'});
        return false;
      }
      if(p.loitering){
        p.orbitYaw+=p.orbitSign*dt*10.6/p.radius;
        p.x=p.cx-p.orbitSign*p.radius*Math.cos(p.orbitYaw);
        p.z=p.cz+p.orbitSign*p.radius*Math.sin(p.orbitYaw);
        p.y=p.orbitY+.19*Math.sin((p.t-p.orbitStart)*2.2);
        if(p.t>=p.scanAt&&!this.offline(p.s)){
          p.scanAt=p.t+.18;
          this.scanDrone(p);
        }
      }else{
        if(!p.diving&&valid&&!this.offline(p.s)){
          p.x1=p.tgt.x;p.z1=p.tgt.z;
          p.y1=p.tgt.kind&&Number.isFinite(p.tgt.y)?p.tgt.y:V.height(p.x1,p.z1);
        }
        const a=p.approach;
        const f=a?(p.t-a.start)/(p.T-a.start):Math.min(p.searching ? .7 : 1,p.t/p.T);
        const diveTime=a?.diveTime??p.directTime*.25;
        const dive=Math.max(0,1-(p.T-p.t)/diveTime);
        if(a){
          // Smoothly leave the circle along its tangent. The short downward
          // leg is committed once. It cannot turn back into a search orbit.
          const u=f*f*(2-f),exit=10.6*(p.T-a.start)*f*(1-f)**2;
          const h=Math.max(a.y,p.y1+3.4);
          p.x=a.x+(p.x1-a.x)*u+Math.sin(a.yaw)*exit;
          p.z=a.z+(p.z1-a.z)*u+Math.cos(a.yaw)*exit;
          p.y=a.y+(h-a.y)*Math.min(1,f*3)-(h-p.y1)*dive*dive;
        }else{
          const u=f*f*(2.2-1.2*f);
          const thrust=25*f*(1-f)**3*p.span;
          const fan=p.spread*p.span*Math.sin(Math.PI*f)**2;
          const climb=Math.min(1,f/.26),lift=climb*climb*(3-2*climb);
          const rail=thrust*Math.tan(p.railPitch)*(1-climb)**2;
          p.x=p.x0+(p.x1-p.x0)*u+Math.sin(p.heading)*thrust+Math.cos(p.lateral)*fan;
          p.z=p.z0+(p.z1-p.z0)*u+Math.cos(p.heading)*thrust-Math.sin(p.lateral)*fan;
          p.y=p.y0+(p.cruise-p.y0)*lift+rail-(p.cruise-p.y1)*dive*dive;
        }
        if(!p.searching&&!p.diving&&p.T-p.t<=diveTime+1e-7){
          p.diving=true;
          this.emit('dive',{...p.meta,x:p.x,y:p.y,z:p.z,tx:p.x1,ty:p.y1,tz:p.z1,remaining:p.T-p.t});
        }
        if(p.diving&&p.t>=p.T){p.x=p.x1;p.y=p.y1;p.z=p.z1}
      }
      const dx=p.x-p.px,dz=p.z-p.pz;
      p.yaw=Math.atan2(dx,dz);
      p.pitch=Math.atan2(p.y-p.py,Math.hypot(dx,dz));
      if(p.searching&&!p.loitering&&p.t>=p.directTime*.7)this.droneOrbit(p);
      return p.diving&&p.t>=p.T;
    }
    moveShot(p,dt){
      if(p.done)return false;
      p.px=p.x;p.py=p.y;p.pz=p.z;
      if(p.drone)return this.moveDrone(p,dt);
      p.t=Math.min(p.T,p.t+dt);
      const f=p.t/p.T;
      if(p.tgt&&!p.tgt.dead&&p.tgt.hp>0&&!this.offline(p.s)&&f<.92){
        p.x1=p.tgt.x;p.z1=p.tgt.z;p.y1=p.tgt.key?p.tgt.y:V.height(p.x1,p.z1);
      }
      // Mortars keep a high ballistic arc. Rockets build forward speed out
      // of the launcher. Aircraft missiles descend from their actual pylon.
      let u=f,ox=0,oz=0;
      if(p.rocket){
        u=f*(.25+.75*f);
        p.y=p.y0+(p.y1-p.y0)*u+p.h*Math.sin(Math.PI*f);
      }else if(p.missile){
        // A brief drop follows the flight path before ignition and turn-in.
        const carry=f*(1-f)**3*(p.tier===10?29:15);
        ox=carry*Math.sin(p.release);oz=carry*Math.cos(p.release);
        u=f*f*(1.51-.51*f);
        p.y=p.y0+(p.y1-p.y0)*f*f-5*f*(1-f)**4+p.h*Math.sin(Math.PI*f)**2;
      }else p.y=p.y0+(p.y1-p.y0)*f+p.h*4*f*(1-f);
      p.x=p.x0+(p.x1-p.x0)*u+ox;
      p.z=p.z0+(p.z1-p.z0)*u+oz;
      if(f===1){p.x=p.x1;p.y=p.y1;p.z=p.z1}
      const dx=p.x-p.px,dz=p.z-p.pz;
      p.yaw=Math.atan2(dx,dz);
      p.pitch=Math.atan2(p.y-p.py,Math.hypot(dx,dz));
      return f===1;
    }
    // The gate has limited frontage. The first volley lands at full strength,
    // then only a handful of riflemen can fire through the breach at once.
    // Tanks still inflict their full structural damage on a direct hit.
    breach(home,damage){
      const rate=Math.min(W.BREACH_MAX,W.BREACH_RATE+Math.max(0,this.day-6)*W.BREACH_DAY);
      const room=Math.min(rate,home.breachRoom+(this.time-home.breachAt)*rate);
      const hit=Math.min(room,damage);
      home.breachRoom=room-hit;
      home.breachAt=this.time;
      if(!hit)return false;
      home.gate-=hit;
      home.hitT=0;
      return true;
    }
    siegecraft() {
      return 1 + W.SIEGE * Math.max(0, this.day - 6);
    }
    siege(t, a) {
      const e = t.i,
        n = e ? -1 : 1,
        w = this.k[1 - e],
        R = t.ram,
        E = this.phase === "war",
        frozen = this.disabled(e,2),
        // Both guns project past the blades when aimed head-on.
        clearance = 9.15;
      if (!R) {
        if (E && !frozen && this.day >= W.RAM_DAY && (t.ramT -= a) <= 0 && this.terr(e) > W.RAM_LEAD && !t.rout) {
          const I = n*Math.min(1-V.GATE_X,w.ram?n*w.ram.x-clearance:0),
            // Keep the original curve through day 10, then add a single
            // armor increment per day so late-game counters can keep up.
            st = W.RAM_HP + W.RAM_DAYS * (Math.min(5,Math.max(0,this.day-5))**2 + Math.max(0,this.day-10));
          (t.ram = { s: e, x: I, z: -1, px: I, hp: st, max: st, hit: 9, ph: 0,
            yaw:n*Math.PI/2,pyaw:n*Math.PI/2,pitch:0,ppitch:0,fire:9,aim:null }),
            this.emit("ram", { side: e }),
            this.unlocked(3) && (this.want = { side: 1 - e, good: 3, t: 18, max: 18 });
          this.tankContact(t.ram,a,false);
        }
        return;
      }
      R.px=R.x;
      R.pyaw=R.yaw??=n*Math.PI/2;
      R.ppitch=R.pitch??=0;
      if(frozen){
        this.tankContact(R,a,false);
        return;
      }
      R.fire=(R.fire??R.hit??9)+a;
      R.hit=(R.hit??9)+a;
      let gap=V.GATE_X-n*R.x-W.TANK_STOP;
      for(const h of this.hulks){
        const ahead=n*(h.x-R.x);
        if(ahead>0&&Math.abs(h.z-R.z)<2.7)gap=Math.min(gap,ahead-8.55);
      }
      if(w.ram&&Math.abs(w.ram.z-R.z)<ut.TANK_HULL.halfWidth*2){
        gap=Math.min(gap,n*(w.ram.x-R.x)-clearance);
      }
      if(!t.rout && (E||this.winner===e) && gap>.01){
        const distance=Math.min(gap,W.RAM_SPEED*a);
        R.x+=n*distance;
        R.ph+=distance;
      }
      this.tankContact(R,a,E&&!t.rout&&n*(R.x-R.px)>0);
      if(E&&!t.rout&&w.gate>0)this.tankFire(t,a);
    }
    tankContact(r,dt,moving){
      const dir=r.s?-1:1,{halfLength,halfWidth,blade,bladeWidth}=ut.TANK_HULL;
      const lane=halfWidth+.38;
      for(const u of this.men){
        if(u.dead)continue;
        const x=dir*(u.x-r.x),z=u.z-r.z;
        const prev=dir*((u.px??u.x)-r.px),pz=(u.pz??u.z)-r.z;
        if(x>blade+3.3||prev< -halfLength-3||Math.abs(z)>lane+.25)continue;
        const hostile=u.s!==r.s;
        const sign=Math.sign(z)||Math.sign(u.lane-r.z)||dir;
        // Friendly troops yield early. Troops facing the blade have only
        // a short time to get out of its path, especially in a crowd.
        const alert=hostile&&moving?1.42:3.25;
        if(Math.abs(z)<lane&&x<=blade+alert&&x>=-halfLength-2.8&&!this.disabled(u.s,3)){
          const step=dt*(hostile?2.19*(u.spd??1):3.16*Math.max(.65,u.spd??1));
          u.z+=sign*Math.min(lane-Math.abs(z),step);
        }
        const dz=u.z-r.z;
        if(moving&&hostile&&prev>=0&&x<=blade){
          // Test the moving front faces at the instant of contact in the
          // tank's frame. The plow is narrower than the two tracks.
          const crosses=(reach,width)=>{
            if(x>reach||prev<x)return false;
            const f=prev<=reach?0:(prev-reach)/(prev-x);
            return Math.abs(pz+(dz-pz)*f)<=width;
          };
          if(crosses(blade,bladeWidth)||crosses(halfLength,halfWidth)){
            this.emit('overrun',{side:r.s,x:u.x,y:V.height(u.x,u.z),z:u.z});
            u.hp=0;
            this.kill(u);
            continue;
          }
        }
        if(Math.abs(dz)>=lane||x<=-halfLength-.32)continue;
        const front=Math.abs(dz)<=bladeWidth+(moving&&hostile?0:.25)?blade:halfLength;
        // Resolve against the face approached, never through the chassis.
        // Keep the advancing enemy's actual contact face unobstructed.
        if(x>=front+.32)continue;
        if(moving&&hostile&&x>=0&&x<front){
          // A glancing approach can enter through the side after missing
          // a corner of the blade. Slide it clear instead of counting a hit.
          u.z=r.z+sign*lane;
        }else if(prev>=front-.01&&Math.abs(pz)<lane){
          if(!moving||!hostile)u.x=r.x+dir*(front+.32);
        }else if(prev<=-halfLength+.01&&Math.abs(pz)<lane){
          u.x=r.x-dir*(halfLength+.32);
        }else u.z=r.z+sign*lane;
      }
    }
    tankFire(team,dt){
      const r=team.ram,side=team.i,dir=side?-1:1,forward=dir*Math.PI/2;
      const hq=V.GATE_X-dir*r.x<=W.TANK_STOP+.01;
      if(r.fire<.15)return;
      const enemy=this.k[1-side].ram;
      const armor=!!(!hq&&enemy&&dir*(enemy.x-r.x)>0&&Math.hypot(enemy.x-r.x,enemy.z-r.z)<=W.TANK_RANGE&&!ut.wreckBlocks(r.x,r.z,enemy.x,enemy.z,this.obstacles));
      let target=armor?enemy:null,best=Infinity;
      if(!hq&&!armor){
        for(const unit of this.men){
          if(unit.s===side||unit.dead)continue;
          const dx=dir*(unit.x-r.x),dz=unit.z-r.z;
          if(dx<0||dx>W.TANK_RANGE||Math.abs(dz)>W.TANK_RANGE)continue;
          const distance=Math.hypot(dx,dz);
          if(distance<6||distance>W.TANK_RANGE||ut.wreckBlocks(r.x,r.z,unit.x,unit.z,this.obstacles))continue;
          // Keep the current lock while enemies cross in front of one another.
          const score=distance+Math.abs(dz)*.22-(unit===r.aim?10:0);
          if(score<best){best=score;target=unit}
        }
      }
      r.aim=target;
      const lead=(v,prev)=>et((v-(prev??v))*W.TANK_DELAY/dt,-.78,.78);
      const tx=target?target.x+lead(target.x,target.px)-(armor?dir*1.32:0):dir*V.GATE_X;
      const tz=target?target.z+lead(target.z,target.pz):r.z;
      const ty=V.height(tx,tz)+(hq?1.85:armor?1.28:1);
      const desired=ut.tankAim?.(side,r,tx,ty,tz);
      const yaw=desired?.yaw??Math.atan2(tx-r.x,tz-r.z);
      const pitch=et(desired?.pitch??Math.atan2(ty-V.height(r.x,r.z)-1.64,Math.hypot(tx-r.x,tz-r.z)),-.105,.33);
      const turn=Math.atan2(Math.sin(yaw-forward),Math.cos(yaw-forward));
      const goal=forward+et(turn,-Math.PI/2,Math.PI/2);
      r.yaw+=et(goal-r.yaw,-1.95*dt,1.95*dt);
      r.pitch+=et(pitch-r.pitch,-dt,dt);
      if((!target&&!hq)||Math.abs(goal-r.yaw)>.025||Math.abs(pitch-r.pitch)>.025)return;
      if(r.fire+1e-7<(hq?2:W.TANK_RELOAD))return;
      const muzzle=ut.tankMuzzle?.(side,r)||{
        x:r.x+4.3*Math.sin(r.yaw),y:V.height(r.x,r.z)+1.64+4.3*Math.sin(r.pitch),z:r.z+4.3*Math.cos(r.yaw)
      };
      const uid=++this.shotNumber,duration=W.TANK_DELAY;
      r.fire=0;
      if(hq)r.hit=0;
      this.emit('tankshot',{side,uid,hq,armor,x:muzzle.x,y:muzzle.y,z:muzzle.z,tx,ty,tz,duration});
      this.tankRounds.push({side,uid,hq,armor,x:tx,y:ty,z:tz,remaining:duration,
        damage:hq?W.RAM_HIT*this.siegecraft():armor?84+.1*(enemy.max??W.RAM_HP):56+Math.min(10,2*Math.max(0,this.day-W.RAM_DAY))});
    }
    landTankRounds(dt){
      if(!this.tankRounds.length)return;
      if(this.phase!=='war'){this.tankRounds.length=0;return}
      for(let i=this.tankRounds.length-1;i>=0;i--){
        const shot=this.tankRounds[i];
        shot.remaining-=dt;
        if(shot.remaining>1e-7)continue;
        this.tankRounds.splice(i,1);
        const {side,uid,hq,armor,x,y,z,damage}=shot;
        const enemy=this.k[1-side],r=enemy.ram,h=ut.TANK_HULL;
        const hit=!armor||!!(r&&Math.abs(x-r.x)<=h.halfLength&&Math.abs(z-r.z)<=h.halfWidth);
        this.emit('tankhit',{side,uid,hq,armor,hit,x,y,z});
        if(hq){
          enemy.gate-=damage;
          enemy.rammed+=damage;
          enemy.hitT=0;
          this.emit('ramhit',{side:1-side,uid,x,y,z});
        }else if(armor){
          if(hit)this.batter(enemy,damage);
        }else{
          this.blastHardware(this.k[1-side],x,y,z,2.4,damage);
          for(const unit of this.men){
            if(unit.dead||unit.s===side)continue;
            const dx=unit.x-x,dz=unit.z-z,distance=Math.hypot(dx,dz);
            if(distance>=2.4)continue;
            const force=Math.min(1,(2.4-distance)/1.8);
            this.hurt(unit,damage*force,dx/(distance||1),dz/(distance||1),2.65*force);
          }
        }
      }
    }
    batter(t, a) {
      const e = t.ram;
      if(!e||a<=0)return;
      e.hp=Math.max(0,e.hp-a);
      if(e.hp>0)return;
      e.dead=true;
      this.hulks.push({x:e.x,z:e.z,side:t.i,yaw:e.yaw,ph:e.ph,age:0,duration:9,
        length:2.77,width:1.28,s:1,c:0});
      this.obstacles=ut.solidWrecks.concat(this.hulks);
      t.ram=null;
      t.ramT=W.RAM_REST;
      t.rout=Math.max(t.rout,W.RAM_SCARE);
      this.emit("ramdown",{side:t.i,x:e.x,z:e.z});
    }
    gateThreat(u) {
      const tank=this.k[1-u.s].ram;
      if(!tank||tank.dead||this.phase!=='war'||this.k[u.s].rout)return null;
      // Only divert nearby defenders in the final second of the approach
      // and during the siege. Keep their lock between rifle volleys.
      const gateDistance=V.GATE_X+(u.s?-tank.x:tank.x);
      if(gateDistance>W.TANK_STOP+W.RAM_SPEED||(!u.tgt&&u.cd>0))return null;
      if(Math.hypot(u.x-tank.x,u.z-tank.z)>13||ut.wreckBlocks(u.x,u.z,tank.x,tank.z,this.obstacles))return null;
      return tank;
    }
    fight(t) {
      const a = this.men,
        e = 2 * (V.GATE_X + 3),
        n = 66,
        w = 28,
        R = this.strips || (this.strips = [0, 1].map(() => Array.from({ length: e }, () => []))),
        E = this.cells || (this.cells = Array.from({ length: n * w }, () => []));
      for (const D of a) D.c !== void 0 && ((E[D.c].length = 0), (R[D.s][D.b].length = 0));
      for (const D of a)
        D.dead ||
          ((D.b = et(Math.floor(D.x + V.GATE_X + 2), 0, e - 1)),
          (D.c = et(Math.floor((D.z + 24) / 1.5), 1, w - 2) * n + et(Math.floor((D.x + 47) / 1.5), 1, n - 2)),
          R[D.s][D.b].push(D),
          E[D.c].push(D));
      for (let D = 0; D < a.length; D++) {
        const v = a[D];
        if (((v.px = v.x), (v.pz = v.z), v.dead)) {
          (v.dead += t),
            (v.vy || v.y > 0) &&
              ((v.x += v.vx * t),
              (v.z += v.vz * t),
              (v.y += v.vy * t),
              (v.vy -= 18 * t),
              v.y <= 0 && ((v.y = 0), (v.vy = v.vx = v.vz = 0), (v.spin = 0)));
          continue;
        }
        if(this.disabled(v.s,4)){v.mv=0;v.atk=9;v.hurt+=t;v.atAim=false;v.atLock=0;v.atFlash=99;v.coverTime=0;continue;}
        (v.born += t), (v.atk += t), (v.hurt += t), (v.cd -= t);
        if(v.coverTime>0){
          v.coverTime=Math.max(0,v.coverTime-t);
          v.mv=Math.max(0,v.mv-t*8);continue;
        }
        if((v.atAmmo||v.atAim)&&this.antiArmor(v,t)){
          v.mv=Math.max(0,v.mv-t*8);continue;
        }
        const N = this.k[v.s],
          I = v.s ? -1 : 1,
          st = N.rout > 0;
        if ((v.look -= t) <= 0 || (v.tgt && v.tgt.dead)) {
          v.look = 0.3;
          v.tgt = this.gateThreat(v);
          if (!v.tgt) {
            let Q = 170;
            for(const m of this.mechs){
              if(m.s===v.s||m.dead)continue;
              const score=(m.x-v.x)**2+(m.z-v.z)**2;
              if(score<Q&&!ut.wreckBlocks(v.x,v.z,m.x,m.z,this.obstacles)){
                v.tgt=m;
                Q=score*(v.weapon>=11&&!this.offline(v.s)?.5:.9);
              }
            }
            for (let ot = 0; ot < 14 && !((ot - 1) * (ot - 1) > Q && ot > 1); ot++)
              for (let Pt = ot ? 0 : 1; Pt < 2; Pt++) {
                const ft = R[1 - v.s][v.b + (Pt ? ot : -ot)];
                if (ft)
                  for (const Mt of ft) {
                    if (Mt.dead) continue;
                    const U = Mt.x - v.x,
                      q = Mt.z - v.z,
                      dt = U * U + q * q * 0.8;
                    dt < Q && !ut.wreckBlocks(v.x,v.z,Mt.x,Mt.z,this.obstacles) && ((Q = dt), (v.tgt = Mt));
                  }
              }
          }
        }
        let mt,
          l,
          c = 0;
        const armor=!!v.tgt && v.tgt===this.k[1-v.s].ram,
          weapon=this.offline(v.s)&&v.weapon>=6?1:v.weapon,
          range=(weapon?5.9+Math.max(0,weapon-4)*.31:4.15)+(armor?ut.TANK_HULL.halfWidth:0),
          cadence=weapon>=14?1.02:weapon>=11?.61:weapon===3?.73:weapon>=6?.72:.85;
        const s = this.k[1 - v.s],
          x = I * V.GATE_X - v.x,
          M = s.gate > 0 && I * x < 2.2 && Math.abs(v.z + 1) < 8;
        if (st) (mt = -I * 30), (l = (v.lane - v.z) * 0.2);
        else if (v.tgt) (mt = v.tgt.x - v.x), (l = v.tgt.z - v.z), (c = range-.82);
        else {
          const Q = et(1 - (I * x) / 16, 0, 1);
          (mt = I * 8),
            (l = (v.lane * (1 - Q) + (-1 + v.lane * 0.25) * Q - v.z) * (0.35 + Q)),
            M && ((mt = I * 0.01), (l = 0), (c = 9));
        }
        const $ = Math.hypot(mt, l) || 1;
        let X = Math.atan2(mt, l) - v.yaw;
        X = Math.atan2(Math.sin(X), Math.cos(X));
        v.yaw += X * Math.min(1, t * 9);
        if (!st && (!armor || this.phase==='war') && v.cd <= 0 && Math.abs(X)<.48) {
          const Q = N.rally > 0 ? 1.35 : 1,
            ot =
              W.DMG *
              this.weaponPower(v,v.tgt) *
              (1 + Math.max(W.MIN_CORNERED, W.CORNERED - W.TIRE * (this.day - 1)) * Math.max(0, -this.terr(v.s))) *
              Q *
              this.r.range(0.7, 1.3);
          if (v.tgt && $ < range && !ut.wreckBlocks(v.x,v.z,v.tgt.x,v.tgt.z,this.obstacles)) {
            v.cd = cadence;
            v.atk = 0;
            this.volley(v,v.tgt,weapon);
            if (armor) {
              // Small arms chip tracks, while AP rounds and advanced
              // weapons can pierce armor. Only batter() can wreck a hull.
              const penetration=weapon>=14?1.18:weapon>=11?.68:weapon>=4?.33:.14;
              this.batter(s,ot*penetration);
            } else {
              this.hurt(v.tgt, ot, 0, 0, 0);
              if (v.armed && this.terr(v.s) < -0.1)
                this.cleave(v, ot * W.CLEAVE * Math.min(1, -this.terr(v.s) * 2.5));
            }
            if (this.r() < 0.35) this.emit("hit", { x: v.tgt.x, z: v.tgt.z });
          } else if (M && !v.tgt && this.phase === "war") {
            v.cd = cadence;
            v.atk = 0;
            if(this.breach(s,W.GATE_HIT*this.siegecraft()*this.weaponPower(v,v.tgt)*Q))
              this.emit("gatehit", { side: 1 - v.s, x: v.x, z: v.z });
          }
        }
        if(this.disabled(v.s,3)){v.mv=0;continue;}
        const boost=v.exo&&!(v.exo>=4&&this.offline(v.s))?1+.035+.016*v.exo:1;
        let g = W.SPEED * boost * v.spd * (st ? 1.25 : 1) * (this.phase === "over" ? 0.4 : 1);
        // A newly issued launcher may be inside its minimum range. Back
        // away facing the hull until antiArmor() can take over the shot.
        const backstep=armor && !st && v.atAmmo && $ < c;
        if ($ < c && !backstep) g = 0;
        const speed=backstep?-g:g;
        let h = (mt / $) * speed,
          k = (l / $) * speed;
        for (let Q = -n; Q <= n; Q += n)
          for (let ot = -1; ot < 2; ot++)
            for (const Pt of E[v.c + Q + ot]) {
              if (Pt === v || Pt.dead) continue;
              const ft = v.x - Pt.x,
                Mt = v.z - Pt.z;
              if (Mt > 1.25 || Mt < -1.25) continue;
              const U = ft * ft + Mt * Mt;
              if (U < 1.56 && U > 1e-6) {
                const q = Math.sqrt(U),
                  dt = ((1.25 - q) * 4) / q;
                (h += ft * dt), (k += Mt * dt);
              }
            }
        (v.x = et(v.x + h * t, -V.GATE_X - 1, V.GATE_X + 1)), (v.z = et(v.z + k * t, V.ZMIN - 2, V.ZMAX + 2));
        const H = g > 0 ? 1 : 0;
        (v.mv += (H - v.mv) * Math.min(1, t * 10)), (v.ph += t * 9 * v.spd * (st ? 1.4 : 1) * v.mv);
        ut.routeWreck(v,v.x,v.z,t,this.obstacles);
      }
      // Only live infantry entered this tick's grid. An instant air strike
      // can kill a recruit before it ever receives a cell or strip index.
      if (a.length) this.men = a.filter(unit=>unit.dead<7);
      for (const D of this.k) D.gate <= 0 && this.phase === "war" && this.fall(D.i);
    }
    lostControl() {
      const t = this.history,
        a = this.winner;
      if (a < 0 || !t.length) return null;
      const e = a ? -1 : 1;
      let n = t.length - 1;
      for (; n > 0 && t[n].lead * e >= 0.15; ) n--;
      const w = this.stats.crates;
      return {
        i: n,
        t: t[n].t,
        day: t[n].day,
        won: w[a] - t[n].crates[a],
        lost: w[1 - a] - t[n].crates[1 - a],
      };
    }
    rerollOffersByAd() {
      if (this.phase !== "dawn" || this.dawnAdUsed || this.offers.some((o) => o.sold)) return !1;
      this.dawnAdUsed = !0;
      const bonus = Math.max(45, Math.round(this.breadMin() * 2.2));
      this.purse += bonus;
      this.operationBudget = this.purse;
      const prev = new Set(this.offers.map((o) => o.id));
      const pool = _t.filter((u) => this.upg[u.id] < u.max && (!u.day || this.day >= u.day));
      const fresh = pool.filter((u) => !prev.has(u.id));
      const picked = [];
      const pickFrom = (arr) => {
        while (arr.length && picked.length < 3) {
          const idx = this.r.int(arr.length);
          picked.push({ id: arr.splice(idx, 1)[0].id, sold: !1 });
        }
      };
      pickFrom([...fresh]);
      pickFrom(pool.filter((u) => !picked.some((p) => p.id === u.id)));
      if (picked.length) this.offers = picked;
      return bonus;
    }
    reviveFromAd() {
      if (this.phase !== "over" || this.adRevives >= 1) return !1;
      this.adRevives++;
      const broke = this.winner < 0;
      this.phase = "war";
      if (broke) {
        const rescue = Math.max(120, Math.round(this.breadMin() * 4));
        this.purse = Math.max(this.purse, 0) + rescue;
      } else {
        const loser = 1 - this.winner;
        const winner = this.winner;
        for (const k of this.k) {
          k.gate = Math.max(k.gate, Math.round(k.gateMax * 0.68));
          k.ram = null;
          k.rammed = 0;
        }
        this.k[loser].queue += 18;
        this.k[winner].rout = Math.max(this.k[winner].rout || 0, 6);
        this.k[loser].plague = 0;
      }
      this.winner = -1;
      return !0;
    }
    fall(t) {
      (this.k[t].gate = 0),
        (this.phase = "over"),
        (this.winner = 1 - t),
        (this.want = this.letter = this.pact = this.job = this.bet = null),
        this.emit("fall", { side: t });
    }
    fly(t) {
      for (const a of this.shots) {
        if(a.done)continue;
        if(this.moveShot(a,t)){
            a.done=true;
            if(a.kind!==0)continue;
            this.emit("boom", { ...a.meta,x:a.x1,y:a.y1,z:a.z1,side:a.s,tier:a.tier });
            const n = this.k[1 - a.s],
              w = n.ram;
            const level=Math.max(0,(a.tier||3)-3);
            const light=a.slot===1&&a.drone;
            // Gunships concentrate their warheads on armor. Jets carry a
            // larger fragmentation charge to break up infantry formations.
            const gunship=a.missile&&a.tier===9;
            const hunter=a.drone&&a.tier===11;
            const radius=light?2.35:hunter?2.65:gunship?4.12:a.missile?4.35:a.drone?3.4+Math.min(level,6)*.12:3.4+level*.12;
            const damage=light?42+2*(a.tier-8):hunter?145:gunship?92:a.missile?96:52+Math.min(level,6)*3.5;
            this.blastHardware(n,a.x1,a.y1,a.z1,radius,damage);
            if(w&&Math.hypot(w.x-a.x1,w.z-a.z1)<4){
              this.batter(n,light?49:hunter?276:gunship?282:a.missile?207:80+Math.min(level,6)*9);
            }
            if(a.y1-V.height(a.x1,a.z1)>radius)continue;
            for (const R of this.men) {
              if (R.dead || R.s === a.s) continue;
              const E = R.x - a.x1,
                D = R.z - a.z1,
                v = Math.hypot(E, D);
              v < radius && this.hurt(R, damage * (1 - v / (radius+1.6)), E / (v || 1), D / (v || 1), 6.5 - v);
            }
          }
      }
      this.shots.length && (this.shots = this.shots.filter((a) => !a.done));
    }
    measure(t) {
      if ((this.tick = (this.tick || 0) + 1) % 3) return;
      t *= 3;
      const a = [[], []];
      for (const E of this.men) E.dead || a[E.s].push(E.x);
      a[0].sort((E, D) => D - E), a[1].sort((E, D) => E - D);
      const e = (E, D) => {
          const v = Math.min(9, E.length);
          if (!v) return D;
          let N = 0;
          for (let I = 0; I < v; I++) N += E[I];
          return N / v;
        },
        n = (e(a[0], -V.GATE_X) + e(a[1], V.GATE_X)) / 2;
      (this.front += (n - this.front) * Math.min(1, t * 1.6)),
        (this.lead = et(this.front / (V.GATE_X - 5), -1, 1));
      const w = this.frontLine,
        R = new Float32Array(32);
      for (let E = 0; E < 16; E++) (R[E] = -99), (R[16 + E] = 99);
      for (const E of this.men)
        if (!E.dead) {
          const D = et(Math.floor(((E.z - V.ZMIN + 2) / (V.ZMAX - V.ZMIN + 4)) * 16), 0, 15);
          E.s === 0 ? (R[D] = Math.max(R[D], E.x)) : (R[16 + D] = Math.min(R[16 + D], E.x));
        }
      for (let E = 0; E < 16; E++) {
        const D = R[E],
          v = R[16 + E],
          N = D > -99 && v < 99 ? et((D + v) / 2, this.front - 12, this.front + 12) : this.front;
        w[E] += (N - w[E]) * Math.min(1, t * 1.2);
      }
      for (let E = 0; E < 16; E++)
        w[E] += ((w[Math.max(0, E - 1)] + w[Math.min(15, E + 1)]) / 2 - w[E]) * Math.min(1, t * 3);
      if (
        (this.phase === "war" &&
          this.time >= this.history.length &&
          this.history.push({
            t: this.time,
            day: this.day,
            lead: this.lead,
            crates: this.stats.crates.slice(),
            alive: this.k.map((E) => E.alive),
          }),
        this.phase === "war")
      )
        for (let E = 0; E < 2; E++) {
          const D = this.k[E];
          D.gate < D.gateMax * 0.97 &&
            D.hitT < 1.5 &&
            !this.warned[E] &&
            ((this.warned[E] = !0), this.emit("alarm", { side: E })),
            this.terr(E) > -0.6 && D.hitT > 6 && (this.warned[E] = !1),
            this.terr(E) < -0.7 && (this.stats.brink += t);
        }
    }
  }
  Object.assign(ut, {
    Sim: p,
    CAUSES: u,
    RANKS: at,
    rank: G,
    LETTERS: S,
    NEWS: j,
    CONDITIONS: gt,
    GOODS: St,
    SIDES: F,
    UPGRADES: _t,
    DEFENSES: defenses,
    TUNE: W,
  });
})((globalThis.WG = globalThis.WG || {}));
