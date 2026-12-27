(function (ut) {
    "use strict";
    const { Sim: et, SIDES: ct, UI: V, World: St, clamp: F } = ut,
      _t = (g) => document.getElementById(g),
      at = _t("c"),
      G = ut.Audio || { init() {}, play() {}, update() {}, setMuted() {} },
      W = ut.TUNE.STEP,
      gt = new URLSearchParams(location.search),
      pt = Octant.store("chuhan.goodbusiness.1.");
    let Z;
    try {
      Z = new ut.Renderer(at);
    } catch (g) {
      throw (
        (V.show(
          `<div class="page"><h2>无法渲染战场</h2><p>${g.message.replace(/</g, "&lt;")}</p></div>`,
        ),
        g)
      );
    }
    const S = (ut.game = {
      sim: null,
      R: Z,
      mode: "title",
      paused: !1,
      best: pt.get("best", 0),
      frames: [],
      tip: 0,
    });
    let j = pt.get("muted", !1),
      u = 0;
    const m = new Set(),
      p = Octant.fixedSteps(W),
      r = Octant.slowWatch(() => {
        if (Z.tier > 1 || gt.has("gfx")) return !1;
        Z.setTier(Z.tier + 1), t();
        ut.stats.event("reduced", S.sim.day);
      });
    G.setMuted(j);
    // Tier 0 is High on both touch and desktop. Only a manual change is saved.
    Z.setTier(gt.has("gfx") ? +gt.get("gfx") : pt.get("gfx", 0));
    const t = () => {
        V.settings(j,Z.q.name,S.paused);
      },
      a = (g) => new et(gt.has("seed") ? +gt.get("seed") : (Math.random() * 1e9) | 0, g),
      e = () => {
        if (gt.has("war") || gt.has("seed")) return gt.get("war") || void 0;
        const g = ut.CAUSES.map((T) => T.id),
          h = pt.get("causes", []).filter((T) => g.includes(T)),
          k = g.filter((T) => !h.includes(T)),
          H = pt.get("taught", !1) ? k[(Math.random() * k.length) | 0] : g[0];
        return pt.set("causes", [H, ...h.filter((T) => T !== H)].slice(0, 5)), H;
      },
      n = () => {
        const g = Z.cam;
        (g.tx = 0), (g.tz = 11), (g.tdist = 113), (g.tyaw = 0), (g.tlow = 0), (w = !0);
      };
    let w = !0;
    function R() {
      m.clear();
      G.init(),
        G.play("horn"),
        (S.sim = a(e())),
        Z.reset(),
        (Z.dayU = 0.03),
        (S.mode = "play"),
        (S.paused = !1),
        (S.tip = 0),
        (S.alertAt = 0),
        p.reset(),
        (u = 5),
        (document.body.className = ""),
        V.hide(),Z.resize(),
        n(),Object.assign(Z.cam,{x:0,z:Z.cam.tz,dist:Z.cam.tdist,yaw:0,low:0}),
        t(),V.update(S.sim,0,S.best),
        (V.teach = pt.get("taught", !1) ? null : { step: 0, rescue: 0, forge: 0, until: 0 }),
        (V.gold = void 0),
        V.ticker.clear(),
        V.news(
          V.teach
            ? ut.touch?"点「敖仓粟米」下面的西楚或汉军，先发第一辆粮车！":"两头供货才发财！按 1 给西楚发粮，按 7 给汉军发粮。"
            : `${S.sim.cause.name}：${S.sim.cause.text}`,
          "big",
          8,
        );
      ut.stats.start();
    }
    function E() {
      (S.mode = "title"), (S.sim = a()), Z.reset();
      document.body.className="title";S.paused=false;V.title(S.best);t();
    }
    function D(reason) {
      m.clear();
      if (S.mode !== "play" || S.sim.phase !== "war" || S.lost || (S.paused && document.hidden)) return;
      // Flush any dispatch that landed between the last frame and Pause.
      if (!S.paused) for (const event of S.sim.drain()) c(event);
      S.paused = !S.paused;
      if (S.paused) ut.stats.pause(reason);
      else ut.stats.resume();
      G.play("click");
      S.paused ? V.pause(S.sim) : V.hide();
      t();
    }
    function v() {
      if (S.sim.phase !== "dawn") return;
      // A purchase and Continue can land between frames. Process its receipt
      // while the shop's day is still current, before nextDay clears it.
      for (const event of S.sim.drain()) c(event);
      V.hide();
      V.ticker.clear();
      S.sim.nextDay();
      // Record Day 2+ immediately, even if the tab is hidden before the next frame.
      for (const event of S.sim.drain()) c(event);
    }
    const N = (V.act = {
      send(g, h) {
        S.mode !== "play" || S.paused || (V.press(g, h), S.sim.send(g, h), (V.t = 0));
      },
      brick(g){if(S.mode==="play"&&!S.paused){S.sim.brick(g);V.t=0}},
      overview:n,
      focus(){Z.cam.tx=S.sim.front;Z.cam.tz=-2;Z.cam.tdist=48;w=false;},
      help(){V.help()},
      home(){m.clear();E();},
      retire(){
        if (S.mode !== "play" || !S.paused || S.sim.phase !== "war") return;
        ut.stats.retire();
        N.home();
      },
      fullscreen(){V.fullscreen()},
      forge() {
        S.mode === "play" && !S.paused && (S.sim.forge(), (V.t = 0));
      },
      answer(g) {
        S.mode === "play" && !S.paused && S.sim.answer(g) && (V.t = 0);
      },
      pause: D,
      start: R,
      next: v,
      taught() {
        pt.set("taught", !0);
      },
      mute() {
        (j = !j), G.init(), G.setMuted(j), pt.set("muted", j), t();
      },
      gfx() {
        Z.setTier((Z.tier + 1) % 3), pt.set("gfx", Z.tier), r.rest(), t();
      },
      buy(g) {
        if (S.sim.buy(g)) {
          const h = V.shownAt;
          V.dawn(S.sim), (V.shownAt = h);
        }
      },
      sellBase(side,kind) {
        if(!S.sim.sellBase(side,kind))return;
        const shown=V.shownAt;
        V.dawn(S.sim);
        V.shownAt=shown;
      },
      refill() {
        if(!S.sim.refillAll())return;
        const shown=V.shownAt;
        V.dawn(S.sim);
        V.shownAt=shown;
      },
      order(kind) {
        if(S.sim.selectOperation(kind)){
          const shown=V.shownAt;
          G.play('click');
          V.dawn(S.sim);
          V.shownAt=shown;
        }
      },
      async adReroll() {
        const g = S.sim;
        if (g.phase !== "dawn" || g.dawnAdUsed || g.offers.some((o) => o.sold) || N._adBusy) return;
        N._adBusy = true;
        try {
          const res = await window.TapBridge.showRewardedVideo("dawn_reroll_bonus");
          if (res.rewarded) {
            const bonus = g.rerollOffersByAd();
            if (bonus) {
              G.play("coin");
              const shown = V.shownAt;
              V.dawn(g, `门路打通！秘术已换新，另筹得急钱 ${ut.fmt(bonus, true)}。`);
              V.shownAt = shown;
            }
          }
        } finally {
          N._adBusy = false;
        }
      },
      async adRevive() {
        const g = S.sim;
        if (S.mode !== "over" || g.adRevives >= 1 || N._adBusy) return;
        N._adBusy = true;
        try {
          const res = await window.TapBridge.showRewardedVideo("over_honggou_revive");
          if (res.rewarded && g.reviveFromAd()) {
            S.mode = "play";
            S.paused = false;
            u = 5;
            document.body.className = "";
            V.hide();
            Z.resize();
            n();
            G.play("horn");
            V.ticker.clear();
            V.news("鸿沟之约重签！大营抢修完毕，生力军火速驰援，买卖接着做！", "big", 6, 2);
            V.update(g, 0, S.best);
          }
        } finally {
          N._adBusy = false;
        }
      },
    });
    V.init(),
      t(),
      (_t("track").onclick = () => {
        S.mode === "play" && n();
      }),
      _t("screen").addEventListener("click", (g) => {
        const h = g.target.closest("button");
        if(h){h.blur();G.init(); if(h.dataset.a)N[h.dataset.a](); if(h.dataset.buy)N.buy(h.dataset.buy);if(h.dataset.order)N.order(h.dataset.order);if(h.dataset.base)N.sellBase(+h.dataset.side,h.dataset.base);if(h.dataset.system)V.selectSystem(h.dataset.system,g.detail===0)}
      });
    function c(g) {
      const h = S.sim,
        k = S.mode === "play",
        H = g.x !== void 0 ? F(g.x / 45, -1, 1) : g.side !== void 0 ? (g.side ? 0.6 : -0.6) : 0,
        T = (X, Q = 1) => {
          k && G.play(X, { pan: H, gain: Q });
        };
      if(k){
        G.event(g,h);
        ut.stats.event(g.type,h.day,g);
      }
      switch ((Z.event(g), g.type)) {
        case 'unitdown':{
          const title={quad:'夜枭战鸢',carrier:'飞鸢母船',ac130:'天枢巨舰',jet:'火龙飞舟',gunship:'玄铁战鸢',medevac:'飞鸢医队',airlift:'急递飞援',medic:'机关药傀',rover:'木牛流马',launcher:'重器土坡',ciws:'连发防城弩'};
          if(g.kind==='truck')V.news('一辆辎重车挨了流矢散架，5 秒后再套新车。','bad',3,2);
          else if(g.air||g.rebuild)V.news(ct[g.side].name+' · '+title[g.kind]+(g.air?'被打落了。':'被砸毁，抢修需 '+g.rebuild+' 秒。'),'bad',2.8,1);
          break;
        }
        case 'operation': V.news(g.kind==='nuke'?'连营大火烧清前线，毒烟滚滚，快给两家补兵送药！':'墨家总闸拉下，两家机关兽与飞鸢全趴窝了，步卒照打。','big',4,2);break;
        case 'brick': V.news(ct[g.side].name+'破口大骂，今日余下时辰出价压低 25%。','bad',4,2);break;
        case 'restored': V.news(ct[g.side].name+'的机关已修好复动。','',3);break;
        case 'intercept': if(h.stats.intercepts===1)V.news(g.escort?'护驾弩车射落一只火鸢。':g.defense==='laser'?'阳燧镜台烧落一只火鸢。':g.defense==='dome'?'八牛巨弩阵拦下来袭火箭。':'连发防城弩挡下了石弹。','',4);break;

        case "hit":
          T("hit", 0.5);
          break;
        case "gatehit":
          Math.random() < 0.4 && T("hit", 0.8);
          break;
        case "ram":
          k &&
            (T("drums"),
            V.news(
              `${ct[g.side].name}推出了攻城冲车！快给${ct[1 - g.side].name}送破甲兵械或抛石重器。`,
              "bad",
              7,
              2,
            ));
          break;
        case "ramdown":
          if(k)V.news(ct[g.side].name+'的攻城冲车被砸了个稀烂，士气一滞。', 'big', 4);
          break;
        case "dispatch":
          if(k&&V.teach&&!V.teach.step){
            V.teach.step=1;V.ticker.clear();
            V.news("辎重车上道了，货进大营才见现钱。", "big", 3.7);
          }
          T("dispatch");
          break;
        case "deny":
          if(_t('denial')){T("deny");_t('denial').textContent=g.text;_t('denial').className='neg';break}
          g.text !== "closed" && (T("deny"), V.flash("purse", "no"), V.news(g.text.replace(/[.!?。！？]?$/,"。"), "bad", 2.2, 2));
          break;
        case "sale":
          if (k) {
            if(V.teach&&V.teach.step===1){
              V.teach.step=2;V.ticker.clear();
              V.news("切记别让哪边打赢！谁快撑不住，就赶紧给谁赊货输血。","big",5);
            }
            if(g.recruits)V.news(ct[g.side].name+'吃上了敖仓新粮，重新开始募兵。','big',3.5,2);
            h.profit > pt.get("best", 0) && pt.set("best", h.profit), T("arrive", 0.7), T("coin");
            const X = St.CAMP[g.side],
              Q = Z.screen(X.x, St.height(X.x, X.z) + 4, X.z);
            V.float(
              Q[0],
              Q[1]+at.offsetTop,
              ut.fmt(g.gain,true) + (g.wanted ? " 加急赏钱！" : ""),
              g.gain < 0,
              g.boost >= 1.3 &&
                `${(g.load||h.item(g.good)).name} · ${g.boost.toFixed(1)}× 奇效`,
            );
          }
          break;
        case "news":
          k &&
            (T("horn", 0.8),

            V.news(g.text, "big", 6));
          break;
        case "want":
          k &&
            V.news(
              `${ct[g.side].name}急缺${(g.load||h.item(g.good)).name}，愿出高价现收。`,
              "",
              4,
              0,
            );
          break;
        case "alarm":
          k &&
            (T("alarm"), V.news(`${ct[g.side].name}大营告急！快送援兵稳住！`, "bad", 6, 2));
          break;
        case "retreat":
          if (k) {
            T("retreat");
            const X = ct[g.side].name;
            V.news(
              g.wary<1 ? X+'信了你的假军报，正鸣金收兵！' : X+'虽暂退兵，主帅已觉这封急报不大对劲。',
              "big",
              5,
              2,
            );
          }
          break;
        case "day":

            k && h.cond && V.news(`${h.cond.name}：${h.cond.text}`, "big", 6);
          break;
        case "letter":
          k && T("letter");
          break;
        case "answered":
          k && (T(g.gain ? "coin" : "click"), V.news(g.text, "big", 5, 2));
          break;
        case "breach":
          k &&
            (T("deny"),
            V.news(`${ct[g.side].name}抓了你违约的把柄，当场罚银 ${ut.fmt(g.fine)}。`, "bad", 5, 2));
          break;
        case "pactover":
          k && V.news("断货契约到期，两家生意照旧。", "", 4);
          break;
        case "glut":
          k &&
            V.news(
              `${ct[g.side].name}仓里的${(g.load||h.item(g.good)).name}堆满了，眼下压着价收。`,
              "",
              5,
            );
          break;
        case "job":
          if (k) {
            const X = ct[g.side].name;
            g.left
              ? V.news(`${X}巡仓急单还差 ${g.left} 车，剩 ${Math.ceil(g.t)} 秒。`, "", 3, 0)
              : (T(g.won ? "coin" : "deny"),
                V.news(
                  g.won
                    ? `${X}点齐了 ${g.size} 车货，赏钱落袋 · ${ut.fmt(g.gold)}。`
                    : `${X}等空了大仓，扣你违约金 · ${ut.fmt(g.gold)}。`,
                  g.won ? "big" : "bad",
                  5,
                ));
          }
          break;
        case "bet":
          if (k) {
            T(g.won ? "coin" : "deny");
            const X = ct[g.side].name;
            V.news(
              g.won
                ? `日落时${X}真翻了盘！赌坊掌柜肉痛赔你 ${ut.fmt(g.gold)}。`
                : `${X}没能翻盘，你输给赌坊 ${ut.fmt(g.gold)}。`,
              g.won ? "big" : "bad",
              5,
            );
          }
          break;
        case "loan":
          k &&
            (T("buy"),
            V.news(
              `向钱庄急借 ${ut.fmt(g.amount,true)}，先扣利钱 ${ut.fmt(g.penalty)}。`+ (h.loans>1?" 钱庄不肯再借了。":""),
              "bad",
              6,
            ));
          break;
        case "baseSale":
          if(h.profit>pt.get("best",0))pt.set("best",h.profit);
          T("coin");
          break;
        case "buy":
          T("buy");
          break;
        case "unlock":
          if(k&&h.upgradeDay!==h.day){
            h.upgradeDay=h.day;
            V.news("新货入栈 · "+[0,1,2,3].filter(i=>h.unlocked(i)&&h.item(i).day===h.day).map(i=>h.item(i).label).join(" / "),"big",4)
          } break;
        case "dawn":
          m.clear();
          k ? (T("dawn"), V.dawn(h)) : h.nextDay();
          break;
        case "broke":
          T("retreat"),
            (u = 4),
            k &&
              (V.ticker.clear(),
              V.news("本钱与钱庄拆借全空了，敖仓栈关门歇业。", "bad", 6));
          break;
        case "fall":
          if ((T("fall"), (u = 5.2), k && (document.body.className = "falling"), k)) {
            const X = Z.cam;
            (X.tx = (g.side ? 1 : -1) * 42), (X.tz = 1), (X.tdist = 46), (X.tyaw = (g.side ? -1 : 1) * 0.45);
          }
          V.ticker.clear(), V.news(`${ct[g.side].name}大营告破！`, "bad", 6);
          break;
      }
    }
    function s() {
      const g=S.sim,h=g.lead,j=Math.abs(h);
      if(g.phase!=='war'||j<.35)return;
      const urgent=j>.75;
      // A collapse warning can interrupt ordinary news, but leave alarms and
      // feedback visible. Keep the warning short so it never requeues.
      if(urgent){
        if(V.ticker.now?.rank>=2||g.time<S.alertAt)return;
        const leader=h>0?0:1,buyer=1-leader;
        const action=g.k[buyer].plague?'快发粮草稳住募兵！':
          g.k[leader].rout||g.disabled(leader,3)?'火速给弱方输血！':
          !V.recallBlock(g)?'快发假传军报叫停胜方！':
          g.brickInfo(leader).tier>=3&&!g.brickReason(leader)?'催动暗锁卡死'+(leader?'汉军':'西楚')+'！':'火速给弱方输血！';
        S.alertAt=g.time+6;
        V.news(ct[buyer].name+'快顶不住了！'+action,'bad',3.8,2);
        return;
      }
      if(V.ticker.now)return;
      const side=h>0?1:0,T=ct[side].name,missing=g.lacks(side);
      const hint={bread:'粮草补员',powder:'抛石重器',both:'全套军需',arms:'兵刃或甲胄'};
      if(missing)V.news(T+'眼下缺'+hint[missing]+'。','',4);
      else if(S.tip++<3)V.news(ct[1-side].name+'正占上风、出价更肥，可别让他们真把对面灭了。','',5)
    }
    const canMoveCamera = () => S.mode === "play" && _t("screen").hidden;
    const cameraKeys = new Set(["w","a","s","d","q","e","arrowup","arrowdown","arrowleft","arrowright"]);
    addEventListener("keydown", (g) => {
      if (g.ctrlKey || g.metaKey || g.altKey || S.lost) return;
      if ((g.target.id === 'shareStats' || g.target.id === 'returnStats') && g.key === ' ') return;
      if(_t("manual").open){
        if(!g.repeat && (g.key==='/' || g.key==='?')) _t("manual").close();
        return;
      }
      const h = /^Digit\d$/.test(g.code) ? g.code[5] : g.key.toLowerCase(),
        k = document.activeElement && document.activeElement.tagName === "BUTTON";
      if (canMoveCamera() && cameraKeys.has(h)) {
        if (!g.repeat) m.add(h);
        if (h.startsWith("arrow")) g.preventDefault();
      }
      if (g.repeat) {
        (h === "enter" || h === " ") && g.preventDefault();
        return;
      }
      if (h === "?" || h==="/")return N.help();
      if (h === "m") return N.mute();
      if (h === "g") return N.gfx();
      if (h === "enter" && document.activeElement?.tagName==="SUMMARY") return;
      if (h === "enter" && k) {
        if ((g.preventDefault(), (S.mode === "over" || S.sim.phase === "dawn") && !V.settled())) return;
        document.activeElement.click();
        return;
      }
      if (S.mode === "title") {
        h === "enter" && R();
        return;
      }
      if ((S.mode === "over" || S.sim.phase === "dawn") && !V.settled()) {
        g.preventDefault();
        return;
      }
      if (S.mode === "over") {
        (h === "r" || (h === "enter" && !k)) && R();
        return;
      }
      if (S.sim.phase === "dawn") {
        if(h==='arrowleft'||h==='arrowright'){g.preventDefault();return V.cycle(h==='arrowleft'?-1:1)}
        if(h==='a')return N.refill();
        if(h==='q'||h==='w')return N.sellBase(h==='w'?1:0,V.system);
        if(h==='n'||h==='e')return N.order(h==='n'?'nuke':'emp');
        h === "enter" && !k ? v() : "123".includes(h) && S.sim.offers[+h - 1] && N.buy(S.sim.offers[+h - 1].id);
        return;
      }
      if (h === "p" || h === "escape") return D();
      if (S.paused) return;
      if(h==="v")return V.toggleDepot();
      if(h==="z"||h==="x")return N.brick(h==="x"?1:0);
      if(h===" "&&!k) {g.preventDefault();return N.focus()}
      const H = "1234".indexOf(h),
        T = "7890".indexOf(h);
      H >= 0
        ? N.send(0, H)
        : T >= 0
          ? N.send(1, T)
          : h === "5" || h === "6"
            ? N.answer(+h - 5)
            : h === "f"
              ? N.forge()
              : h === "h"
                ? n()
                : undefined;
    }),
      addEventListener("keyup", (g) => m.delete(g.key.toLowerCase())),
      addEventListener("blur", () => m.clear());
    const x = (g, h) => {
      const k = Z.cam,
        H = (k.dist * 2 * Math.tan(k.fov / 2)) / at.clientHeight,
        T = Math.sin(k.yaw),
        X = Math.cos(k.yaw),
        Q = h * H * 1.35;
      (k.tx -= g * H * X + Q * T), (k.tz -= -g * H * T + Q * X);
    };
    Octant.gestures(at, {
      allow: canMoveCamera,
      first() {
        w = !1;
      },
      move: x,
      turn(g, h) {
        const k = Z.cam;
        (k.tyaw -= g * 0.005), (k.tdist *= 1 + h * 0.003);
      },
      pinch({ from: g, to: h, twist: k, dx: H, dy: T }) {
        const X = Z.cam;
        (X.tdist = F((X.tdist * g) / h, 15, 145)), (X.tyaw += k), x(H, T);
      },
      wheel(g) {
        if (!canMoveCamera()) return;
        const h = Z.cam,
          k = h.tdist,
          H = Z.ground(g.clientX / at.clientWidth, (g.clientY-at.getBoundingClientRect().top) / at.clientHeight);
        h.tdist = F(k * Math.exp(F(g.deltaY, -240, 240) * 0.0011), 15, 145);
        const T = 1 - h.tdist / k;
        T > 0 && ((h.tx += (F(H[0], -60, 60) - h.tx) * T), (h.tz += (F(H[1], -36, 40) - h.tz) * T));
      },
    }),
      addEventListener("resize", () => Z.resize()),
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden || S.mode !== "play") return;
        if (!S.paused && S.sim.phase === "war") D("hidden");
        else ut.stats.hidden();
      }),
      addEventListener("pagehide", (event) => {
        if (S.mode !== "play") return;
        if (!S.paused && S.sim.phase === "war") D("pagehide");
        ut.stats.pagehide(event.persisted);
      }),
      at.addEventListener("webglcontextlost", (g) => {
        ut.stats.pause("context_lost");
        g.preventDefault(),
          (S.lost = !0),
          V.show(
            '<div class="page"><h2>显卡丢失了战场上下文</h2><p>可能被其他程序抢占了显存，请刷新页面继续。</p></div>',
          );
      });
    function M(g) {
      const h = S.sim,
        k = Z.cam;
      if(S.mode==="title"||S.paused){ G.update(g,{paused:true,intensity:0,tension:0,rain:0,day:0});return;
      } else if (canMoveCamera()) {
        const H = k.dist * 0.75 * g,
          T = (m.has("d") || m.has("arrowright") ? 1 : 0) - (m.has("a") || m.has("arrowleft") ? 1 : 0),
          X = (m.has("s") || m.has("arrowdown") ? 1 : 0) - (m.has("w") || m.has("arrowup") ? 1 : 0);
        (k.tx += (T * Math.cos(k.yaw) + X * Math.sin(k.yaw)) * H),
          (k.tz += (X * Math.cos(k.yaw) - T * Math.sin(k.yaw)) * H),
          (k.tyaw += ((m.has("q") ? 1 : 0) - (m.has("e") ? 1 : 0)) * g * 1.3);
      }
      if (
        !(
          !S.paused &&
          !p.advance(g, () => {
            const playing = h.phase === "war";
            h.step(W);
            if (playing) ut.stats.progress(h.day, h.clock);
            for (const H of h.drain()) c(H);
            return S.sim === h;
          })
        )
      ) {
        if (
          S.mode === "play" &&
          (V.update(h, g, Math.max(S.best, h.profit)), s(), h.phase === "over" && (u -= g) <= 0)
        ) {
          const H = h.profit > S.best;
          H && ((S.best = h.profit), pt.set("best", S.best));
          const T = pt.get("bests", {}),
            X = T[h.cause.id],
            Q = X === void 0 || h.profit > X;
          Q && ((T[h.cause.id] = h.profit), pt.set("bests", T)),
            (S.mode = "over"),
            V.over(h, S.best, H, { best: T[h.cause.id], record: Q });
        }
        G.update(g, {
          rain: h.is("rain") && S.mode === "play" ? 1 : 0,
          intensity: F((h.k[0].alive + h.k[1].alive) / 130, 0, 1),
          tension: F((Math.abs(h.lead) - 0.25) / 0.6, 0, 1),
          day: F(h.clock / ut.TUNE.DAY, 0, 1),
          paused: S.paused || h.phase === "dawn",
          over: h.phase === "over",
        });
      }
    }
    function $(g, h, k) {
      if(S.mode==="title"||S.paused)return;
      w &&
        S.mode === "play" &&
        S.sim.phase === "war" &&
        Z.w < Z.h * 0.8 &&
        ((Z.cam.tx = 0), (Z.cam.tz = 6)),
        M(g),
        Z.frame(S.sim, S.paused || S.sim.phase === "dawn" ? 1 : p.alpha, S.paused ? 0 : g),
        V.damage(S.sim,Z,S.sim.phase==='dawn'?1:p.alpha),
        S.frames.push(h),
        S.frames.length > 600 && S.frames.shift(),
        r.frame(h, k);
    }
    G.prepare && setTimeout(G.prepare, 300),
      (S.start = R),
      (S.next = v),
      (S.process=c),
      E(),
      Octant.frames($, { stopped: () => S.lost, idle: () => document.hidden });
  })((globalThis.WG = globalThis.WG || {}));;
