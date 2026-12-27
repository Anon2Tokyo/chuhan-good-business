(function (ut) {
    "use strict";
    const { V: et, rng: ct, fbm: V, noise: St, clamp: F, lerp: _t, smooth: at } = ut,
      G = ut.World,
      W = {
        NONE: 0,
        LEG: 1,
        ARM: 2,
        WHEEL: 3,
        FLAG: 4,
        WIND: 5,
        SWORD: 6,
        SHIELD: 7,
        CARGO: 8,
        CRUMBLE: 9,
        WATER: 10,
        STICK: 11,
        FLAME: 12,
        TERRAIN: 13,
        TABLE: 14,
        GATE: 15,
        RUBBLE: 16,
        SHUTTER: 29,
      },
      gt = (l) =>
        [((l >> 16) & 255) / 255, ((l >> 8) & 255) / 255, (l & 255) / 255].map((c) => Math.pow(c, 2.2)),
      pt = { 11117206: 2, 9143676: 2, 13219983: 2, 9274745: 2, 3107674: 3, 3108784: 3, 11680308: 3 };
    class Z {
      constructor() {
        (this.v = []), this.reset();
      }
      reset() {
        return (
          (this.c = [1, 1, 1]),
          (this.tm = 0),
          (this.b = [0, 0, 0, 0]),
          (this.m = [0, 0]),
          (this.T = (c) => c),
          this
        );
      }
      col(c, s = 0) {
        return (
          (this.c = Array.isArray(c) ? c : gt(c)),
          (this.tm = s),
          pt[c] ? (this.m = [0, pt[c]]) : this.m[1] > 1 && (this.m = [0, 0]),
          this
        );
      }
      bone(c = 0, s = 0, x = 0, M = 0) {
        return (this.b = [c, s, x, M]), this;
      }
      mat(c = 0, s = 0) {
        return (this.m = [c, s]), this;
      }
      at(c = 0, s = 0, x = 0, M = 0, $ = 1, g = 0, h = 0) {
        const k = Math.cos(M),
          H = Math.sin(M),
          T = Math.cos(g),
          X = Math.sin(g),
          Q = Math.cos(h),
          ot = Math.sin(h);
        return (
          (this.T = (Pt) => {
            let [ft, Mt, U] = Pt;
            return (
              (ft *= $),
              (Mt *= $),
              (U *= $),
              ([Mt, U] = [Mt * T - U * X, Mt * X + U * T]),
              ([ft, Mt] = [ft * Q - Mt * ot, ft * ot + Mt * Q]),
              [ft * k + U * H + c, Mt + s, -ft * H + U * k + x]
            );
          }),
          this
        );
      }
      tri(c, s, x, M) {
        (c = this.T(c)), (s = this.T(s)), (x = this.T(x));
        const $ = et.norm(et.cross(et.sub(s, c), et.sub(x, c)));
        return (
          [c, s, x].forEach((g, h) => {
            const k = M ? M[h] : this.c;
            this.v.push(g[0], g[1], g[2], $[0], $[1], $[2], k[0], k[1], k[2], this.tm, ...this.b, ...this.m);
          }),
          this
        );
      }
      quad(c, s, x, M) {
        return this.tri(c, s, x).tri(c, x, M);
      }
      box(c, s, x, M, $, g, h = 1, k = h) {
        const H = M / 2,
          T = g / 2,
          X = H * h,
          Q = T * k,
          ot = [
            [c - H, s, x - T],
            [c + H, s, x - T],
            [c + H, s, x + T],
            [c - H, s, x + T],
            [c - X, s + $, x - Q],
            [c + X, s + $, x - Q],
            [c + X, s + $, x + Q],
            [c - X, s + $, x + Q],
          ];
        return this.quad(ot[3], ot[2], ot[6], ot[7])
          .quad(ot[1], ot[0], ot[4], ot[5])
          .quad(ot[2], ot[1], ot[5], ot[6])
          .quad(ot[0], ot[3], ot[7], ot[4])
          .quad(ot[7], ot[6], ot[5], ot[4])
          .quad(ot[0], ot[1], ot[2], ot[3]);
      }
      lathe(c, s, x, M, $ = 8, g = 0, h = Math.random) {
        const k = M.map(([H, T]) =>
          Array.from({ length: $ }, (X, Q) => {
            const ot = (Q / $) * 6.2832,
              Pt = H * (1 + (h() - 0.5) * g);
            return [c + Math.sin(ot) * Pt, s + T + (h() - 0.5) * g * H * 0.6, x + Math.cos(ot) * Pt];
          }),
        );
        for (let H = 0; H + 1 < M.length; H++)
          for (let T = 0; T < $; T++) {
            const X = (T + 1) % $;
            M[H][0] > 0.001 && this.tri(k[H][T], k[H][X], k[H + 1][X]),
              M[H + 1][0] > 0.001 && this.tri(k[H][T], k[H + 1][X], k[H + 1][T]);
          }
        return this;
      }
      cyl(c, s, x, M, $, g = 8, h = M) {
        return this.lathe(
          c,
          s,
          x,
          [
            [0, 0],
            [M, 0],
            [h, $],
            [0, $],
          ],
          g,
        );
      }
      cone(c, s, x, M, $, g = 8) {
        return this.lathe(
          c,
          s,
          x,
          [
            [0, 0],
            [M, 0],
            [0, $],
          ],
          g,
        );
      }
      ball(c, s, x, M, $ = 8, g = 1) {
        const h = [];
        for (let k = 0; k <= 5; k++) {
          const H = (k / 5) * Math.PI;
          h.push([Math.sin(H) * M, (1 - Math.cos(H)) * M * g]);
        }
        return this.lathe(c, s - M * g, x, h, $);
      }
      done() {
        return new Float32Array(this.v);
      }
    }
    const S = {},
      j = 9067060,
      u = 4861984,
      m = 12173512,
      p = 15250572,
      r = 11117206,
      t = 9143676,
      a = 13221021,
      e = 15906354;;

{
    // Qin-Han rammed earth, black lacquer, dark bronze, blue-grey roof tile and hemp canvas.
    const sand=0xb99668, tar=0x2d211b, steel=0x585046, zinc=0x76746c,
      ivory=0xe8dcc0, glass=0x3a2a1e, safety=0xb87630, olive=0x6b4a2d,
      tile=0x3c4347, lacquer=0x8d3022, gold=0xd9a646,
      teamPaint=[0xc23826,0x27628f], both=[-1,1];
    function lamp(o,x,y,z,w=.19,h=.18,d=.19,color=0xffbc58) {
      o.col(color).mat(1.85).box(x,y,z,w,h,d).mat();
    }
    // Ancient Qin-Han timber granary / lacquered warehouse hall with pitched tile roof.
    function iso(o,color=0x7a4b2c){
      const coat=gt(color),rib=et.mul(coat,.66),light=et.mul(coat,1.18);
      // Rammed-earth plinth & timber walls
      o.mat(0,.18).col(0x6b5c49).box(0,0,0,6.1,.34,2.55)
        .col(coat).box(0,.34,0,5.8,1.76,2.32);
      // Crimson/dark timber framing pillars & horizontal beams
      for(let j=-3;j<=3;j++){
        for(const d of both)o.col(lacquer).box(j*.92,.34,d*1.17,.16,1.78,.14);
      }
      for(const d of both){
        o.col(tar).box(0,2.04,d*1.19,6.04,.16,.18);
        // Official wax-sealed warehouse plaque
        o.col(ivory).box(0,1.18,d*1.19,.95,.54,.06)
          .col(lacquer).box(0,1.3,d*1.23,.48,.22,.03);
      }
      // Curved Qin-Han blue-grey tiled hipped roof & gilded ridge
      o.col(tile).box(0,2.14,0,6.42,.24,2.86,.95,.93)
        .col(0x474f53).box(0,2.36,0,5.96,.58,2.52,.84,.24)
        .col(gold).box(0,2.92,0,5.08,.14,.32)
        .col(light).box(-2.6,2.95,0,.22,.22,.36).box(2.6,2.95,0,.22,.22,.36);
      o.mat();
    }
    // Bronze-cornered wooden supply crate with crimson imperial seal.
    function caseBox(o,color=olive){
      o.mat(0,.16).col(tar).box(0,.01,0,1.34,.86,.9,.966)
       .col(color).box(0,.08,0,1.35,.64,.94,.96).box(0,.74,0,1.38,.15,.98,.94);
      for(const i of both){
        o.col(gold).box(.44*i,.01,0,.09,.91,.99)
          .col(tar).box(.68*i,.42,0,.04,.14,.48);
      }
      o.col(ivory).box(0,.31,.48,.42,.2,.03).col(lacquer).box(0,.37,.5,.18,.14,.02);
      o.col(gold).box(0,.895,-.18,.44,.02,.14).mat();
    }
    // Terracotta war-oil & millet wine jar bound with hemp rope.
    function barrel(o,color){
      o.mat(0,.22).col(color).lathe(0,0,0,[[0,0],[.34,0],[.46,.42],[.48,.78],[.36,1.16],[.26,1.3],[.31,1.36],[0,1.36]],12);
      for(const y of [.42,.86])o.col(ivory).cyl(0,y,0,.485,.065,12);
      o.col(lacquer).cyl(0,1.34,0,.28,.07,10).mat();
    }
    // Mohist bronze armillary & Yangsui concave solar signal mirror.
    function dish(o){
      o.col(tar).mat(0,.34).cyl(0,-.51,0,.42,.44,12,.58);
      o.col(0x6e552c).lathe(0,0,0,[[0,-.22],[.56,-.12],[1.18,.18],[1.55,.52],[1.55,.62]],18)
       .col(gold).mat(.12,.38).lathe(0,0,0,[[1.52,.62],[1.1,.28],[.68,.13],[.34,.06],[0,.05]],18)
       .col(0x9a7738).lathe(0,0,0,[[1.55,.54],[1.6,.6],[1.54,.66],[1.49,.6]],18);
      o.col(gold).cyl(0,1.12,0,.16,.28,8,.1).col(0xffcb5c).mat(1.5).ball(0,1.42,0,.16,8).mat();
    }
    // High bamboo-and-timber Chu-Han signal banner mast with lantern top.
    function aerial(o,height){
      o.col(0x5c3c22).cyl(0,0,0,.11,height,8,.055);
      o.col(gold).cyl(0,0,0,.32,.22,8,.25);
      // Streaming banner cloth
      o.col(lacquer).box(.44,height*.54,0,.82,height*.36,.07);
      o.col(gold).box(.44,height*.68,0,.84,.08,.09);
      for(const y of [.25,.55,.82])o.col(gold).cyl(0,height*y,0,.14,.08,8);
      lamp(o,0,height,0,.24,.32,.24,0xffa63a);
    }
    // Bronze tripod signal brazier (青铜烽火鼎) glowing with embers.
    function hvac(o,x,y,z,w=1){
      o.col(0x4d3f2b).cyl(x,y,z,.52*w,.18*w,10).col(0x7c6238).cyl(x,y+.16*w,z,.64*w,.36*w,10,.56*w);
      o.col(gold).cyl(x,y+.5*w,z,.68*w,.08*w,10);
      lamp(o,x,y+.54*w,z,.62*w,.22*w,.62*w,0xff8e2c);
    }
    // Qin-Han multi-tier wooden corner watchtower with curved tile eaves & lanterns.
    function tower(o,x,z,color){
      o.at(x,0,z).col(0x8e795c);
      // Rammed-earth base terrace
      o.box(0,-.52,0,3.3,2.35,3.3,.86);
      o.col(0x6e5f4a).box(0,1.8,0,3.15,.22,3.15);
      // Four crimson timber columns rising to lookout deck
      for(const a of both)for(const b of both){
        o.col(lacquer).cyl(a*1.12,1.95,b*1.12,.16,4.55,8);
      }
      // Mid timber gallery deck + wooden battlements
      o.col(tar).box(0,4.05,0,3.62,.32,3.62)
        .col(0x6e4a2b).box(0,4.36,0,3.32,.86,3.32,.96)
        .col(color).box(0,4.96,0,3.4,.28,3.4)
        .col(0x3a2a1d).box(0,5.24,0,2.72,1.22,2.72)
        // Curved Qin-Han double-tier blue-grey tile roof
        .col(tile).box(0,6.38,0,4.28,.28,4.28,.92)
        .col(0x485156).box(0,6.66,0,3.72,.82,3.72,.28)
        .col(gold).cyl(0,7.48,0,.38,.36,8,.08);
      for(const a of both){
        // Hanging warm paper lanterns under the eaves
        lamp(o,1.82,6.05,a*1.15,.24,.38,.24,0xffc766);
        lamp(o,-1.82,6.05,a*1.15,.24,.38,.24,0xffc766);
      }
      if(x<0){hvac(o,.65,7.45,.55,.85);o.at(x-.85,7.1,z-.85);aerial(o,3.2);}
    }
    // Timber arrow-bolt replenishment rack by the walls.
    function magazine(o,dir,team){
      const x=-1.58,z=-5.58*dir;
      o.at(x,.92,z).col(tar).box(0,0,0,4.26,.17,2.05)
        .col(team).box(0,.17,0,4.22,.24,2);
      for(let i=-1;i<=1;i++){
        o.at(x+1.39*i,1.33,z).col(olive).box(0,0,0,1.31,.86,1.83)
          .col(0x9a7545).box(0,.86,0,1.34,.15,1.89)
          .col(gold).box(0,1.01,-.55,.57,.04,.24);
        for(const k of both)o.col(tar).box(k*.435,.015,0,.104,1.01,1.95)
          .col(gold).box(0,.39,k*.924,.4,.16,.066);
      }
    }
    // Use the same tilted local frame as baseEmitter. All three installations
    // ride their supporting structure's collapse transform.
    function mount(o,dir,team,key){
      const {x,y,z,tilt,reach}=ut.baseMounts[key],h=key==='patriot'?2.505:2.85;
      if(key==='dome')for(const d of both)
        o.at(x-.33,h-.57,z*dir+d*.74,0,1,0,.69).col(tar).box(0,-.77,0,.16,1.54,.16);
      o.at(x,h,z*dir).mat(0,.22).col(tar).box(0,0,0,1.82,.18,2.14)
        .col(team).box(0,.18,0,1.7,.2,2.1);
      if(key==='laser'){
        // Yangsui Giant Concave Bronze Solar-Fire Mirror (阳燧镜台)
        o.col(0x7c6238).cyl(0,.38,0,.85,.52,12,.68).col(tar).cyl(0,.88,0,.72,.22,12);
        for(const d of both)o.col(gold).box(-.08,1.08,d*.68,.88,1.34,.18,.72);
        o.at(x,y,z*dir,0,1,0,-tilt).col(0x8c6d36).box(0,-.9,0,1.16,1.25,1.16,.88)
          .col(gold).cyl(0,.36,0,.62,.28,12)
          .col(0xffc952).mat(1.2,.3).cyl(0,.64,0,.52,.14,12)
          .col(0xfff1a8).mat(2.2).cyl(0,.78,0,.32,reach-.78,12);
        o.mat();
        return;
      }
      const patriot=key==='patriot',coat=patriot?0x5c3c24:0x7c5332;
      for(const d of both)o.col(tar).box(0,.38,d*1.04,1.55,y-h-.08,.16,.48)
        .col(gold).box(0,y-h-.18,d*1.1,.42,.4,.18);
      o.at(x,y,z*dir,0,1,0,-tilt);
      if(patriot){
        // Chasing-Wind Quad Heavy Anti-Air Bed Ballista (追风重床弩)
        for(const a of both)for(const b of both){
          const i=a*.46,j=b*.46;
          o.col(coat).box(i,-reach,j,.62,2*reach-.12,.62);
          o.col(gold).box(i,0,j,.72,.14,1.85); // cross bow prod
          o.col(0xc4b8a0).cyl(i,reach-.5,j,.09,.75,8,.02); // heavy lance tip
        }
      }else{
        // Eight-Ox Triple-Bow Siege Bed Crossbow Battery (八牛巨弩阵)
        o.col(coat).box(0,-reach,0,1.62,reach*2-.16,2.0)
          .col(tar).box(0,reach-.16,0,1.66,.08,2.04);
        for(const r of [-1.2,-.3,.6])o.col(gold).box(0,r,0,1.72,.12,2.75); // triple giant bows
        for(let a=-1.5;a<=1.5;a++)for(let b=-1.5;b<=1.5;b++)
          o.col(0xd8c8a4).cyl(a*.4,reach-.08,b*.45,.1,.26,6,.02);
      }
      o.mat();
    }
    S.castle=(side,base={})=>{
      const o=new Z(),rnd=ct(2026+side),team=teamPaint[side],orient=side?-1:1;
      function chunk(x,z,deep=false){
        o.at(x,0,z).mat().bone(W.CRUMBLE,x,z,(deep?10:0)+.08+(6-x)*.043+rnd()*.12);
      }
      // Qin-Han blue-grey brick fortress walls with unmistakable crenellated battlements (青砖城墙+雉堞垛口).
      for(const z of both)for(let i=-4;i<=4;i++){
        const x=i*1.27;chunk(x,8*z);
        o.col(i%2?0x6c6a63:0x605e58).mat(0,4).box(0,-.64,0,1.26,2.35,1.45,.92)
         .col(0x7c7971).box(0,1.7,0,1.28,.55,1.35)
         .col(0x52504a).box(0,2.24,0,1.3,.12,1.42);
        // Tall crenelations (城垛) visible from high mobile camera!
        if((i+4)%2===0)o.col(0x88847b).box(0,2.35,z*.42,.86,.82,.42).col(0x4b4a46).box(0,3.16,z*.42,.92,.1,.48);
        else o.col(team).box(0,2.34,z*.42,.7,.18,.32);
      }
      for(const i of both)for(let j=0;j<12;j++){
        if(i===1&&(j===5||j===6))continue;
        const z=(j-5.5)*1.3;chunk(i*5.7,z);
        o.col(j%2?0x6b6861:0x5f5d57).mat(0,4).box(0,-.64,0,1.45,2.45,1.28,.92)
          .col(0x7d7a72).box(0,1.8,0,1.35,.58,1.28)
          .col(0x52504a).box(0,2.38,0,1.42,.12,1.3);
        if(j%2===0)o.col(0x88847b).box(i*.42,2.48,0,.42,.82,.86).col(0x4b4a46).box(i*.42,3.29,0,.48,.1,.92);
        if(i===1&&j===(side?9:2)&&base.dome>0)mount(o,orient,team,'dome');
        if(i===1&&j===(side?2:9)&&base.laser>0)mount(o,orient,team,'laser');
      }
      // Four grand corner watchtowers (四角飞檐箭楼) for unmistakable ancient Chinese fortress silhouette!
      for(const dx of both)for(const dz of both){
        const x=dx>0?5.23:-5.68,z=dz*orient*7.45;
        chunk(x,z,true);tower(o,x,z,team);
      }
      // Rammed-earth Qin-Han fortress gatehouse with crimson timber doors & lanterns.
      chunk(5.44,0,true);
      for(const d of both)o.col(0x7c6a52).box(0,-.42,d*2.02,2.05,4.42,1.05,.94);
      o.col(tar).box(0,3.22,0,2.45,.95,5.35)
        .col(team).box(0,3.55,0,2.5,.68,5.42)
        // Curved gatehouse eaves roof
        .col(tile).box(0,4.22,0,3.2,.32,6.25,.92)
        .col(0x495257).box(0,4.52,0,2.55,.72,5.6,.35,.72)
        .col(gold).box(0,5.22,0,.35,.2,4.3);
      for(const d of both)lamp(o,1.32,3.18,2.02*d,.22,.36,.24,0xffb444);
      o.bone(W.GATE).col(lacquer).box(0,0,0,.44,3.18,3.34);
      for(let k=0;k<6;k++)for(const d of both)o.col(gold).box(.24,.38+k*.48,d*.85,.08,.12,.14);
      o.col(tar).box(.26,0,0,.09,3.18,.14);
      // Qin-Han grand central command palace (朱墙重檐中军大殿) with bold crimson walls & curved roofs.
      chunk(-1.16,.11,true);
      const facade=side?0x8a3a2d:0x9c3224,edge=0x782b1f;
      o.col(0x726d64).box(0,-.45,0,7.2,1.25,9.0,.92)
       .col(facade).box(0,.78,0,6.2,3.15,7.9)
       .col(gold).box(0,3.62,0,6.55,.35,8.2)
       // Grand sweeping lower tile roof
       .col(tile).box(0,3.96,0,8.2,.36,9.8,.91)
       .col(0x313a40).box(0,4.3,0,7.3,.92,8.9,.72,.78)
       // Upper crimson palace pavilion
       .col(edge).box(-.23,5.15,-.21,4.8,1.55,4.6)
       .col(team).box(-.23,5.5,-.21,4.95,.36,4.75)
       // Sweeping upper double-eave roof & golden dragon ridge
       .col(tile).box(-.23,6.65,-.21,6.4,.34,6.1,.89)
       .col(0x313a40).box(-.23,6.98,-.21,5.5,1.25,5.2,.24,.64)
       .col(gold).box(-.23,8.22,-.21,1.6,.3,3.8)
       .col(gold).box(-.23,8.32,1.72,.42,.52,.42).box(-.23,8.32,-2.14,.42,.52,.42);
      for(const d of both){
        // Crimson wooden palace pillars
        for(let i=-3;i<=3;i++){
          o.col(lacquer).cyl(3.05*d,.65,i*1.18,.16,3.05,7);
        }
        // Decorative hanging palace lanterns
        lamp(o,2.45,5.95,d*1.85,.24,.38,.24,0xffc055);
        lamp(o,3.4,3.45,d*2.35,.26,.42,.26,0xffb848);
      }
      hvac(o,-1.4,4.88,orient*2.9,.9);
      hvac(o,.8,4.88,orient*2.9,.9);
      o.col(lacquer).box(3.15,0,0,.34,3.3,4.2).col(gold).box(3.34,1.65,0,.1,.32,4.0);
      o.at(-1.74,7.91,-.18,1.3*orient,1.17,.856);dish(o);
      o.at(-3.36,6.62,1.62*orient);aerial(o,3.8);
      // Towering wooden Chu-Han war-banner & beacon tower (帅旗烽火台).
      const mx=1.64,mz=-5.13*orient;
      chunk(mx,mz,true);
      o.col(0x7c6a52).box(0,-.22,0,2.05,1.9,2.05,.82);
      o.col(tar).box(0,1.68,0,1.65,.28,1.65);
      o.col(0x5a3a22).cyl(0,1.95,0,.22,9.2,8,.11);
      // Giant vertical fluttering Chu/Han imperial war banner
      o.col(team).box(.95,6.4,0,1.8,3.6,.12);
      o.col(gold).box(.95,9.85,0,1.9,.18,.16).box(.95,6.42,0,1.84,.16,.14);
      // Top beacon fire cauldron
      o.col(0x4c3f2c).cyl(0,11.1,0,.42,.38,8,.56);
      lamp(o,0,11.5,0,.44,.48,.44,0xff7a22);
      chunk(-1.1,5.56*orient);o.at(-1.1,.09,5.56*orient);iso(o,side?0x485c62:0x77624a);
      if(base.patriot>0)mount(o,orient,team,'patriot');
      for(let j=0;j<3;j++){chunk(-3+j*1.42,-5.58*orient);caseBox(o);}
      if(base.ciws>0)magazine(o,orient,team);
      for(let i=0;i<98;i++){
        const x=rnd.range(-7.5,7.2),z=rnd.range(-9.1,9.1);
        o.bone(W.RUBBLE,x,z,rnd()*1.16).at(x,-.17,z,rnd()*6,rnd.range(.62,1.33),rnd.range(-.52,.52))
          .col(rnd.pick([tar,sand,steel,0x655549,team])).box(0,0,0,rnd.range(.72,1.96),rnd.range(.5,1.34),rnd.range(.62,1.34),.78);
      }
      return o.done();
    };
    S.fort=(start,end)=>{
      const o=new Z();
      for(let level=start;level<=end;level++)for(const d of both){
        const pose=(x,y,z)=>o.at(x,y,z*d).bone(W.CRUMBLE,x,z*d,10.15+(6-x)*.046);
        if(level===1)for(let i=-3;i<=3;i++){
          pose(i*1.41,0,9.33).col(0x99978a).box(0,-.6,0,1.36,1.85,1.14,1,.48).col(sand).box(0,1.25,0,1.33,.12,.53);
        }
        if(level===2)for(let i=0;i<4;i++)pose(6.86,0,2.69+i*1.23).col(steel).box(0,-.45,0,.94,2.76,1.19,.42,1);
        if(level===3){
          pose(0,2.56,8).col(steel).box(-.1,0,0,9,.84,1.23);
          for(let j=-3;j<=3;j++)o.col(sand).box(j*1.23,0,0,1.1,.93,1.32);
        }
        if(level===4){
          pose(-1.29,3.48,8).col(tar).box(0,0,0,2.8,.4,2.72).col(olive).cyl(0,.38,0,.95,.69,8)
            .box(0,1,0,1.98,.97,1.43,.84).col(tar).box(1.72,1.48,0,2.32,.28,.29);
        }
        if(level===5)pose(5.44,4.28,1).col(steel).box(0,0,0,2.28,1.55,2).col(glass).box(.04,.59,0,2.4,.66,1.67).col(0xffffff,1).box(0,1.55,0,2.64,.27,2.09);
        if(level===6){
          pose(5.42,5.95,.78).col(tar).cyl(0,0,0,.29,.62,7).col(zinc).cyl(0,.59,0,.56,.69,8,.37);
          lamp(o,0,1.26,0,.3,.31,.3,0xff291b);
        }
      }
      return o.done();
    };
    S.STALL={x:29.7,z:30.7};
    function slab(o,w,d){
      o.col(0x857f70).box(0,-.84,0,w,.85,d).col(zinc).box(0,0,0,w,.1,d);
      for(const i of both)o.col(0xf7ac3c).box(0,.1,i*(d*.5-.2),w-.42,.025,.13);
    }
    function shed(o,width,color){
      // Qin-Han timber merchant pavilion with pitched tiled roof & lanterns.
      o.col(0x5b4a39).box(0,0,0,width+.2,.32,2.72)
       .col(color).box(0,.32,0,width,1.76,2.45)
       .col(tar).box(0,1.98,0,width+.28,.22,2.8)
       .col(tile).box(0,2.16,0,width+.65,.26,3.15,.94)
       .col(0x475054).box(0,2.42,0,width+.24,.64,2.65,.88,.25)
       .col(gold).box(0,3.04,0,width*.88,.12,.26);
      for(const i of both){
        o.col(lacquer).cyl(i*(width*.46),.28,1.22,.11,1.8,7)
          .cyl(i*(width*.46),.28,-1.22,.11,1.8,7);
        lamp(o,i*(width*.35),1.92,1.38,.22,.32,.22,0xffcf72);
      }
    }
    // Shared steelwork for depot modules. The locator c() allows each site to
    // remain a single mesh while the investment animation drops it into place.
    const yardPaint={
      armor:0x686d59, fabric:0x94896b, trim:0xb5ac91, stripe:0xe49a36,
      panel:0x485042, edge:0x3e4140, seal:0x222627, label:0xede0bd,
      deck:0x77746a, conduit:0x8f948c, rubber:0x2a2927, blue:0x39545f
    };
    function yardTools(o,c){
      const P=yardPaint;
      function beam(a,b,w,col=P.edge,d=w){
        const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
        c(...a,Math.atan2(dx,dz),1,Math.atan2(Math.hypot(dx,dz),dy));
        o.col(col).mat(0,.22).box(0,0,0,w,Math.hypot(dx,dy,dz),d);
      }
      function hazard(x,y,z,w,h=.25){
        // Replaced modern black-yellow hazard stripes with carved crimson & gold Qin wooden lintel.
        c(x,y,z);
        o.col(lacquer).box(0,0,0,w,h,.08).col(gold).box(0,h*.28,.045,w*.86,h*.42,.03);
      }
      function pad(w,d){
        c();
        o.col(0x766e60).box(0,-1.3,0,w,1.18,d)
          .col(P.edge).box(0,-.14,0,w+.018,.065,d+.018)
          .col(0x9f9989).box(0,-.08,0,w,.08,d);
        for(const s of [-1,1]){
          o.col(P.trim).box(s*(w/2-.12),0,0,.075,.012,d-.32);
          for(const a of [-1,1]){
            o.col(P.edge).box(s*(w/2-.2),-.19,a*(d/2-.13),.28,.2,.24);
            o.col(P.stripe).box(s*(w/2-.2),.01,a*(d/2-.13),.27,.035,.24);
          }
        }
      }
      function cooler(x,y,z,w=1.75,d=1.12){
        c(x,y,z);
        o.col(P.edge).box(0,0,0,w,.12,d).col(P.conduit).mat(0,.22).box(0,.1,0,w*.97,.44,d*.94)
          .col(P.seal).box(0,.22,d*.48,w*.82,.21,.035).box(0,.54,0,w*.86,.03,d*.78);
        for(let j=0;j<7;j++)o.col(P.deck).box((j-3)*w*.112,.57,0,w*.061,.042,d*.79);
        for(let j=0;j<3;j++)o.col(P.trim).box(0,.23+j*.065,d*.51,w*.81,.025,.04);
      }
      function rail(x,y,z,width,yaw=0,h=.8){
        c(x,y,z,yaw);
        const n=Math.max(1,Math.ceil(width/1.4));
        for(let j=0;j<=n;j++)o.col(P.panel).box(width*(j/n-.5),0,0,.06,h,.06);
        o.col(P.conduit).box(0,h*.48,0,width,.05,.05)
          .col(P.stripe).box(0,h,0,width+.07,.065,.07);
      }
      function reel(x,y,z,r=.46){
        c(x,y,z,0,r,Math.PI/2);
        o.col(P.rubber).lathe(0,0,0,[[.85,-.43],[1,-.28],[1,.28],[.85,.43],[.52,.43],[.52,-.43],[.85,-.43]],12);
        o.col(P.panel).cyl(0,-.38,0,.53,.78,10).col(P.conduit).cyl(0,.4,0,.26,.055,8);
      }
      // Tensioned fabric panels over an angular frame. Duplicate the inside
      // of the cloth so a low camera looking up into the bay sees a lining.
      function canopy(x,z,w,d,h,tone=P.fabric){
        const arch=[[-.5,0],[-.43,.28],[-.22,.48],[0,.57],[.22,.48],[.43,.28],[.5,0]];
        const a=(i,k)=>[x+arch[i][0]*w,h+arch[i][1],z+k*d*.5];
        for(let i=0;i<6;i++){
          c();
          const A=a(i,1),B=a(i+1,1),C=a(i+1,-1),D=a(i,-1);
          o.col(et.mul(gt(tone),[.76,.91,1,.96,.9,.71][i])).quad(A,B,C,D)
            .col(P.panel).quad(D,C,B,A);
          for(const k of [-1,0,1])beam(a(i,k),a(i+1,k),.062,k?P.edge:P.trim,.077);
        }
        for(const k of [-1,1]){
          for(const v of [-1,1]){
            const X=x+v*(w*.5-.04),Z=z+k*d*.5;
            c(X,0,Z);
            o.col(P.edge).box(0,0,0,.105,h,.115)
              .col(P.deck).box(0,0,0,.22,.32,.235)
              .col(P.stripe).box(0,.35,0,.116,.24,.127);
            beam([X,h-.49,Z],[X-v*.51,h+.12,Z],.065);
          }
          c(x,h,z+k*d*.5);
          o.col(P.edge).box(0,-.08,0,w,.16,.12);
          lamp(o,0,-.14,.02,w*.42,.065,.086,0xffe6b2);
        }
        for(const v of [-1,1])beam(a(v<0?0:6,-1),a(v<0?0:6,1),.079);
      }
      function locker(x,y,z,w,color){
        c(x,y,z);
        o.col(P.edge).box(0,0,0,w,.13,.57).col(color).box(0,.13,0,w*.97,1.1,.54)
          .col(P.conduit).box(0,1.23,0,w+.04,.075,.61)
          .col(P.seal).box(0,.8,.276,w*.77,.23,.034);
        for(let i=0;i<3;i++)o.col(P.deck).box(0,.8+i*.08,.301,w*.76,.033,.032);
        o.col(P.label).box(-.2*w,.43,.28,w*.29,.125,.03);
      }
      return {beam,hazard,pad,cooler,rail,reel,canopy,locker};
    }
    function workshop(x,z,make){return {x,z,make};}
    S.WORKS={
      // The new garages stand behind the west dispatch road, clear of the
      // medical and cargo robots that patrol the near edge of the battle.
      wagon:workshop(-22.3,32.08,(o,c,n)=>{
        const k=yardTools(o,c),P=yardPaint;
        k.pad(n*2.56+.48,5.36);
        for(let i=0;i<n;i++){
          const x=(i-(n-1)*.5)*2.56;
          k.canopy(x,-.25,2.43,4.2,2.31,i%2?0x73775e:0x9f9071);
          c(x,0,-2.28);
          o.col(P.panel).box(0,.08,0,2.34,2.21,.14);
          for(let j=0;j<5;j++)o.col(P.edge).box((j-2)*.47,.13,.075,.063,2.14,.065);
          // Twin hydraulic ramps, tool chest and service wheel.
          c(x,0,.35);
          for(const s of both)o.col(P.edge).box(s*.68,.02,0,.42,.12,3.75)
            .col(0x94927f).box(s*.68,.14,0,.37,.05,3.62)
            .col(P.stripe).box(s*.68,.19,1.62,.35,.025,.24);
          k.locker(x-.36,0,-1.78,1.21,i%2?P.armor:0xa45534);
          k.reel(x+.49,.59,-.82,.49);
          k.hazard(x,2.26,1.926,2.13,.19,6);
        }
      }),
      axle:workshop(-7.48,19.47,(o,c,n)=>{
        const k=yardTools(o,c),P=yardPaint;
        k.pad(4.52,4.54);
        for(let j=0;j<n;j++){
          const z=-1.46+j*1.16;
          for(const a of both){
            c(a*1.04,0,z);
            o.col(P.edge).box(0,0,0,.26,.68,.8,.8,1.23);
          }
          c(0,.97,z,0,1,0,-Math.PI/2);
          o.col(j===0?P.fabric:P.armor).mat(0,.23).lathe(0,0,0,
            [[0,-1.86],[.37,-1.8],[.533,-1.62],[.533,1.62],[.37,1.8],[0,1.86]],12);
          for(const x of [-1.22,-.98,.98,1.22])o.col(Math.abs(x)>1.1?P.edge:P.trim).cyl(0,x,0,.547,.085,12);
          c(-.4,1.46,z);o.col(P.edge).cyl(0,0,0,.225,.12).col(P.stripe).cyl(0,.12,0,.253,.084);
          k.beam([1.78,.97,z],[1.78,.24,z],.115,P.conduit);
        }
        k.beam([1.78,.27,-1.46],[1.78,.27,1.57],.132,P.edge);
        k.locker(-1.4,0,1.69,.96,0xb97533);
        k.reel(-.29,.45,1.68,.43);
        k.rail(1.07,0,1.86,1.74,0,.59);
      }),
      bulk:workshop(22.35,32.55,(o,c,n)=>{
        const k=yardTools(o,c);
        k.pad(6.91,5.75);
        for(let i=0;i<n;i++){
          c(0,.076+Math.floor(i/2)*2.48,i%2?1.29:-1.29,0,.982);
          iso(o,[0xb15b32,0x697055,0xb99967,0x525e59][i]);
        }
        if(n===1)for(let j=-1;j<=1;j++){c(j*1.63,0,1.21);caseBox(o,j?0x5a6048:0xae7f4a)}
      }),
      tongue:workshop(-2.65,19.53,(o,c,n)=>{
        const k=yardTools(o,c),P=yardPaint,h=1.39+n*.57;
        k.pad(4.14,4.31);
        c();
        o.col(P.edge).cyl(0,0,0,1.51,.28,12).col(P.armor).cyl(0,.28,0,1.28,.46,12,1.04)
          .col(P.seal).cyl(0,.74,0,.88,.22,12).col(P.conduit).cyl(0,.96,0,.42,h-.87,10);
        for(let i=0;i<n;i++){
          c(0,.97+i*.57,0);
          o.col(i%2?P.edge:P.stripe).cyl(0,0,0,.71,.115,10);
          for(const s of both)for(const d of both)
            k.beam([.47*s,.97+i*.57,.47*d],[.47*s,1.54+i*.57,.47*d],.075,P.panel);
        }
        c(0,h,0);
        o.col(P.edge).cyl(0,0,0,.77,.18,10).box(0,.18,0,.74,.58,.67);
        c(0,h+.75,0,-.69,1.09,.81);dish(o);
        k.locker(-1.15,0,1.59,1.22,P.armor);
        k.rail(1,0,1.86,1.65);
      }),
      orders:workshop(2.08,19.61,(o,c,n)=>{
        const k=yardTools(o,c),P=yardPaint;
        k.pad(4.23,4.12);
        c(0,0,-.32);shed(o,3.5,0x59634f);
        for(let i=0;i<Math.min(n,4);i++){
          c(-1.32+i*.88,2.5,.58,0,.74);aerial(o,2.3+i*.64);
        }
        k.locker(-.98,0,1.51,1.35,0x81765e);
        c(.98,0,1.51,0,.82);caseBox(o,0xba6c36);
      }),
      bonds:workshop(7.19,19.5,(o,c,n)=>{
        const k=yardTools(o,c);
        k.pad(4.99,4.39);
        c(0,0,-.24);shed(o,4.37,0x9b9278);
        if(n===2){c(-.21,2.49,-.35,0,.67);iso(o,0x56604e)}
        k.rail(0,0,1.8,4.43,0,.65);
        for(let i=-1;i<=1;i++){c(i*1.46,0,1.4,0,.72);caseBox(o,i?0x726950:0x495046)}
      }),
      crate:workshop(-30.1,34.93,(o,c,n)=>{
        const k=yardTools(o,c),P=yardPaint;
        k.pad(6.11,4.11);
        // Mobile gantry with an overhead trolley and two lifting straps.
        for(const s of both){
          const x=s*2.52;
          c(x,0,0);o.col(P.edge).box(0,0,0,.5,.26,3.29)
            .col(P.stripe).box(0,3.85,0,.48,.53,.76);
          for(const a of both)k.beam([x,.24,a*1.48],[x,3.94,a*.12],.19,0xbf823a,.26);
        }
        c();o.col(P.edge).box(0,3.85,0,5.68,.1,.6)
          .col(P.stripe).box(0,3.94,0,5.57,.38,.36)
          .col(P.trim).box(0,4.32,0,5.72,.088,.65);
        k.hazard(0,3.96,.197,4.51,.32,9);
        c(.33,3.58,0);
        o.col(P.panel).box(0,0,0,1.26,.28,.85).col(P.edge).box(0,.78,0,.84,.26,.86);
        for(const a of both)k.beam([.33+a*.41,3.63,0],[.33+a*.66,2.83,0],.05,P.seal);
        c(.33,1.66,0,0,1.23);caseBox(o,0xb16a37);
        for(let i=0;i<n;i++){c(-1.48+i*1.48,0,1.29);caseBox(o,i%2?0x9a8b66:0x535a42)}
      })
    };
    const kiosk=(color,prop)=>(o,c)=>{
      const k=yardTools(o,c);k.pad(6.86,3.92);
      c(-1.26,0,-.36);shed(o,3.74,color);
      prop(o,c,k);
      for(let i=0;i<3;i++){c(-2.49+i*1.25,0,1.36,0,.79);caseBox(o,i===0?color:olive)}
      k.hazard(1.98,-.238,1.98,2.36,.2,6);
    };
    S.DAYS={
      harvest:kiosk(0x728263,(o,c)=>{for(let i=0;i<4;i++){c(1.4+i%2*1.15,0,-.83+Math.floor(i/2)*1.2,0,.94);barrel(o,i?0x90937d:0xc7bc9f)}}),
      payday:kiosk(0xb58042,(o,c)=>{for(let i=0;i<3;i++){c(1.86,i*.88,-.27,0,.91);caseBox(o,i%2?0x737968:0x94704a)}}),
      auction:kiosk(0xb45935,(o,c)=>{c(1.97,0,0,1.57,.6);iso(o,0xbd6332)}),
      inspection:kiosk(0x657378,(o,c)=>{c(1.94,0,0);aerial(o,4.51)}),
      audit:kiosk(0x536675,(o,c)=>{c(1.96,0,0);o.col(steel).cyl(0,0,0,.41,1.56);c(1.96,1.57,0,.44,.77,.84);dish(o)})
    };
    function site(model,n){
      const o=new Z();
      const base=Math.max(...[-1,0,1].flatMap(a=>[-1,0,1].map(b=>G.height(model.x+2*a,model.z+1.87*b))))+.14;
      model.make(o,(x=0,y=0,z=0,...angles)=>o.bone().mat().at(model.x+x,base+y,model.z+z,...angles),n);
      return o.done();
    }
    S.works=(id,n)=>site(S.WORKS[id],n);
    S.day=id=>site({...S.STALL,make:S.DAYS[id]});

    // The incoming service road runs beside the numbered bays, leaving the
    // two dispatch circuits free. Terrain and road share one grade beyond HZ.
    const serviceX=z=>G.SERVICE_X+6*at(53,79,z);
    const serviceY=z=>.18-F((z-53)/24,0,1)*4.38;
    // The mouth and the plume share a single attachment point.
    S.flues=[0,1].map(i=>({x:-8.83+i*1.79,y:.26+10.51-i*1.84+.16,z:42.8+2.66}));
    function factory(o) {
      // Grand Aocang Imperial Granary Courtyard Palace (红墙黛瓦三进飞檐敖仓总栈)
      const floor=.26, trim=0x3a261a, wall=0xd8ccb4;
      const c=(x=0,y=0,z=0,...r)=>o.bone().mat().at(x,floor+y,z+42.8,...r);
      // Helper for ancient Qin-Han curved double-tier tiled pavilion roof
      function palaceRoof(x,y,z,w,h,d){
        o.col(0x2d353b).box(x,y,z,w*1.16,.34,d*1.16,.93)
          .col(0x3a434a).box(x,y+.32,z,w*1.04,h,d*1.04,.82,.26)
          .col(gold).box(x,y+.32+h,z,w*.86,.26,.44)
          .col(gold).box(x-w*.44,y+.4+h,z,.38,.44,.48).box(x+w*.44,y+.4+h,z,.38,.44,.48);
      }
      c();
      // Broad carved blue-stone courtyard terrace (青石台基)
      o.col(0x7c786e).box(0,-.65,0,22.8,.75,10.6)
        .col(0x69655c).box(0,.08,0,20.6,1.0,8.0)
        // Main granary walls in warm whitewashed lime plaster & crimson wooden colonnade
        .col(wall).box(0,1.05,0,19.8,2.25,7.4)
        .col(lacquer).box(0,2.95,0,20.2,.44,7.75);
      // Left & right symmetric hipped-roof granary wings (东西耳房粮仓)
      for(const d of both){
        o.col(lacquer).box(d*6.8,1.05,0,6.2,2.2,7.55);
        palaceRoof(d*6.8,3.25,0,6.8,1.55,8.2);
        // Crimson pillars
        for(let i=-4;i<=4;i++){
          o.col(lacquer).cyl(i*2.32,.08,d*3.75,.18,3.2,8);
        }
      }
      // Grand central double-eave Aocang Main Pavilion Tower (中央重檐主阁)
      o.col(lacquer).box(0,3.25,0,9.4,2.35,7.2)
        .col(wall).box(0,3.55,0,8.8,1.75,7.32)
        .col(gold).box(0,5.25,0,9.6,.28,7.4);
      palaceRoof(0,3.25,0,10.4,1.15,8.6);
      palaceRoof(0,5.5,0,9.2,1.95,7.0);
      // Crimson imperial plaque on central pavilion facing camera (敖仓大匾)
      o.col(lacquer).box(0,4.15,3.72,3.4,1.15,.22)
        .col(gold).box(0,4.24,3.84,3.1,.95,.08)
        .col(lacquer).box(0,4.34,3.9,2.7,.74,.06);
      // Three timber loading archways with animated wooden shutters (W.SHUTTER) & bright red lanterns
      for(let bay=-1;bay<=1;bay++){
        const x=bay*4.45;
        c(x,0,3.73);
        o.col(trim).box(0,0,0,4.05,2.78,.28)
          .col(0x1b1511).box(0,.08,.12,3.48,2.44,.025)
          .col(tile).box(0,2.72,.42,4.35,.26,1.08,.94);
        o.bone(W.SHUTTER,bay+1,floor+2.49)
          .col(0x6e4728).box(0,.1,.155,3.44,2.36,.042)
          .col(gold).box(0,1.25,.185,3.45,.18,.048);
        for(let i=0;i<5;i++)o.col(trim).box(0,.22+i*.4,.18,3.38,.05,.04);
        o.bone().col(0x69645a).box(0,.06,.52,2.52,.66,.64);
        for(const d of both){
          o.col(lacquer).cyl(d*1.92,0,.44,.14,2.7,7);
          lamp(o,d*1.92,2.38,.72,.32,.46,.32,0xff4c24);
          lamp(o,d*1.92,2.46,.72,.22,.28,.22,0xffd068);
        }
      }
      // Twin ancient blue-brick bronze-casting kiln pavilions (青砖冶铸窑炉, matches S.flues smoke!)
      for(let i=0;i<2;i++){
        const flue=S.flues[i],x=flue.x,h=flue.y-floor-.16;
        c(x,0,flue.z-42.8);
        o.col(0x6c685f).box(0,0,0,1.95,3.6,1.95,.84)
          .col(tile).box(0,3.55,0,2.4,.28,2.4,.9)
          .col(0x5c5850).cyl(0,3.8,0,.62,h-3.8,8,.46)
          .col(lacquer).cyl(0,h-.7,0,.55,.5,8,.55)
          .col(0x302620).lathe(0,h,0,[[.6,-.1],[.6,.16],[.42,.16],[.4,.02],[0,.02]],8);
        lamp(o,0,h-.05,0,.36,.2,.36,0xff7824);
      }
      // Grand crimson-and-gold wooden Memorial Archway (敖仓朱漆三间大牌坊) framing the yard entrance!
      c(0,0,-13.4);
      for(const px of [-6.2,-2.3,2.3,6.2]){
        o.col(0x7c786e).box(px,-.1,0,.78,.72,.78)
          .col(lacquer).cyl(px,.58,0,.22,Math.abs(px)<3?5.6:4.4,8);
      }
      o.col(lacquer).box(0,4.6,0,13.2,.42,.42).col(gold).box(0,5.2,0,5.4,.95,.36).col(lacquer).box(0,5.32,0,4.9,.68,.4);
      palaceRoof(0,6.15,0,5.8,1.0,1.45);
      palaceRoof(-4.25,4.95,0,4.2,.75,1.2);
      palaceRoof(4.25,4.95,0,4.2,.75,1.2);
      for(const px of [-4.25,0,4.25])lamp(o,px,4.18,0,.34,.48,.34,0xff5226);
      // Courtyard stone terrace & stacked wooden grain crates
      c(0,-.084,7.48);
      const shoulder=G.SERVICE_X+2.5;
      o.col(0x888378).box((10.85+shoulder)*.5,0,0,10.85-shoulder,.062,5.17);
      for(let i=0;i<4;i++){
        c(7.73+i%2*1.46,-.029,5.62+Math.floor(i/2)*1.13);
        caseBox(o,i%2?olive:0x83583b);
      }
      o.at().mat().bone();
    }

    function serviceRoad(o) {
      // Ancient packed-earth imperial post road (秦直道 / 敖仓黄土官道) with red lantern posts.
      o.at().mat().bone();
      const strip=(x,w,a,b,y,color)=>{
        const pt=(j,z)=>[serviceX(z)+x+j*w*.5,serviceY(z)+y,z];
        o.col(color).quad(pt(-1,b),pt(1,b),pt(1,a),pt(-1,a));
      };
      for(let z=29;z<221;){
        const end=Math.min(z+(z<53?1:z<81?4:10),221);
        if(z>=38){
          strip(0,5.4,z,end,.025,0xa68e66);
          strip(0,4.6,z,end,.038,0x937c58);
          for(const x of [-1.4,1.4])strip(x,.24,z,end,.043,0x7d6748);
        }
        z=end;
      }
      for(const d of both)for(let z=38;z<76;z+=9){
        if(z===47&&d>0)continue;
        const X=serviceX(z)+3.45*d;
        o.at(X,serviceY(z),z).col(lacquer).cyl(0,-.15,0,.11,2.2,7)
          .col(gold).box(-d*.28,1.98,0,.62,.09,.09);
        lamp(o,-d*.52,1.62,0,.28,.4,.28,0xff5628);
      }
      o.at().bone().mat();
    }
    function laneDist(x,z){
      x=Math.abs(x);
      let t=F((x-3)/34,0,1);
      for(let i=0;i<3;i++){
        const p=G.road(1,t),dx=40.88-13.76*t,dz=3-24*t;
        t=F(t+((x-p.x)*dx+(z-p.z)*dz)/(dx*dx+dz*dz),0,1);
      }
      const p=G.road(1,t);
      return Math.hypot(x-p.x,z-p.z);
    }
    S.colAt=(x,z)=>{
      // Lush Central Plains green-and-gold valley (青绿中原荥阳鸿沟) replacing desert sand!
      const broad=V(x*.095+31,z*.115,3),fine=St(x*.84,z*.91),dust=St(x*2.6,z*2.6);
      let c=et.mix(gt(0x4c6b3b),gt(0x7c934e),at(.18,.78,broad));
      // Trampled yellow-earth ancient battlefield strip along the Honggou front line
      const field=at(18,7,Math.abs(z+2))*at(46,26,Math.abs(x));
      c=et.mix(c,gt(0x9d865d),field*(.26+.48*at(.28,.65,fine)));
      const entry=Math.abs(x-G.SERVICE_X)+.31-1.24*at(31.2,27.6,z);
      const road=(z>26.5?Math.min(laneDist(x,z),entry):laneDist(x,z))+(dust-.5)*.16;
      const yard=Math.min(Math.hypot(x,z-26)-5.46,Math.hypot(Math.abs(x)-37,z-17)-4,Math.max(Math.abs(Math.abs(x)-49)-7.11,Math.abs(z)-8.74));
      c=et.mix(c,gt(0x8c7b5c),at(1.17,-.48,yard+fine-.51));
      // Warm packed-earth ancient post roads (夯土黄褐官道)
      c=et.mix(c,gt(0x887450),at(3.45,2.85,road));
      c=et.mix(c,gt(0xa58d63),at(2.92,2.58,road));
      // Lush emerald-moss Honggou riverbanks
      c=et.mix(c,gt(0x335933),at(5.2,2.2,Math.abs(z-G.riverZ(x))+fine-.5));
      // Blue-stone paved Aocang caravan yard
      const lot=Math.max(Math.abs(x)-11.67,Math.abs(z-29.41)-5.93);
      const loop=Math.hypot(Math.abs(x)-30.7,z-20.8);
      c=et.mix(c,gt(0x927d5a),at(5.2,4.5,loop));
      c=et.mix(c,gt(0x7b776c),at(.56,-.54,lot));
      const tracks=at(.28,.06,Math.abs(Math.abs(road-1.45)-.68));
      const ruts=tracks*at(5,9,Math.abs(x))*at(30.72,27.3,Math.abs(x));
      const apron=at(2.35,.28,yard+fine*.62);
      const bank=at(1.45,.12,Math.abs(Math.abs(z-G.riverZ(x))-2.35)+fine*.45);
      return et.mul(c,(.8+fine*.2+dust*.18)*(1-.18*ruts-.1*apron-.22*bank));
    };
    S.paint = (l, c) => {
        const s = new Uint8Array(l * c * 4);
        for (let x = 0; x < c; x++)
          for (let M = 0; M < l; M++) {
            const $ = S.colAt((((M + 0.5) / l) * 2 - 1) * G.HX, (((x + 0.5) / c) * 2 - 1) * G.HZ),
              g = (x * l + M) * 4;
            for (let h = 0; h < 3; h++) s[g + h] = Math.pow(F($[h], 0, 1), 1 / 2.2) * 255;
            s[g + 3] = 255;
          }
        return s;
      };
      S.scenery = () => {
        const l = new Z(),
          c = ct(42),
          s = ct(91),
          x = G.height,
          M = 1;
        l.bone(W.TERRAIN);
        for (let U = -G.HZ; U < G.HZ; U += M)
          for (let q = -G.HX; q < G.HX; q += M) {
            const dt = (Xt, Yt) => [Xt, x(Xt, Yt), Yt],
              bt = dt(q, U),
              Tt = dt(q + M, U),
              Ft = dt(q + M, U + M),
              Lt = dt(q, U + M),
              It = et.mul([1, 1, 1], c.range(0.94, 1.06)),
              Rt = et.mul([1, 1, 1], c.range(0.94, 1.06));
            l.tri(bt, Lt, Ft, [It, It, It]).tri(bt, Ft, Tt, [Rt, Rt, Rt]);
          }
        // Continue both banks through the outer rim, sampling the last
        // playable cross-section along the bend for terrain and water depth.
        const riverEnd=76;
        function riverBed(X,Z){
          const edge=F(X,-G.HX,G.HX);
          if(edge===X)return x(X,Z);
          const taper=1+.12*at(0,9,Math.abs(X-edge));
          return x(edge,G.riverZ(edge)+(Z-G.riverZ(X))*taper);
        }
        l.bone(W.WATER);
        for (let U = -riverEnd; U < riverEnd; U++)
          for (let q = -9; q < 9; q++) {
            const dt = (Rt, Xt) => [U + Rt, G.WATER_Y, G.riverZ(U + Rt) + (q + Xt) * (4.2/9)],
              bt = (Rt) => [F(G.WATER_Y - riverBed(Rt[0], Rt[2]) + 0.5, 0, 2), 0, 0],
              Tt = dt(0, 1),
              Ft = dt(1, 1),
              Lt = dt(1, 0),
              It = dt(0, 0);
            l.tri(Tt, Ft, Lt, [bt(Tt), bt(Ft), bt(Lt)]).tri(Tt, Lt, It, [bt(Tt), bt(Lt), bt(It)]);
          }
        l.bone();
      const o=l, rnd=c, H=G.height;
      // Beyond the painted valley use broader facets, grading into distant mesas.
      function bed(X,Z){
        let dx=Math.max(0,Math.abs(X)-G.HX),dz=Math.max(0,Math.abs(Z)-G.HZ);
        const edge=Math.max(dx,dz);
        const y=H(X,Z), m=at(0,14,edge);
        let floor=_t(y,-4.2+at(8,37,edge)*(V(.04*X,.052*Z)-.2)*5,m);
        if(dx>0 && Math.abs(X)<=riverEnd && Z< -15)
          floor=_t(floor,riverBed(X,Z),at(10,5,Math.abs(Z-G.riverZ(X))));
        if(Z>=G.HZ){
          const lane=at(14,8,Math.abs(X-serviceX(Z)));
          const yard=at(30,25,Math.abs(X))*at(62,53,Z);
          floor=_t(floor,serviceY(Z),Math.max(lane,yard)*at(38,41,Z));
        }
        return [X,floor,Z];
      }
      function rim(X,Z,X1,Z1,step){
        for(let xx=X;xx<X1;xx+=step)for(let zz=Z;zz<Z1;zz+=step){
          const r=Math.min(X1,xx+step),b=Math.min(Z1,zz+step);
          o.bone(W.TERRAIN).col(et.mul([1,1,1],rnd.range(.96,1.04))).quad(bed(xx,b),bed(r,b),bed(r,zz),bed(xx,zz));
        }
      }
      rim(-62,-53,62,-38,1);rim(-62,38,62,53,1);
      rim(-76,-53,-62,53,1);rim(62,-53,76,53,1);
      rim(-76,-221,76,-53,4);rim(-76,53,76,221,4);rim(-240,-221,-76,221,4);rim(76,-221,240,221,4);
      o.bone();
      // Chinese Shan-Shui blue-green mountain peaks (千里江山青绿群峰) replacing flat-top desert mesas!
      const geology=ct(75764);
      function mesa(X,Z,radius,height){
        const r=geology,b=bed(X,Z)[1],sides=r.int(4)+11,tilt=r.range(-.12,.12);
        const angles=Array.from({length:sides},(_,i)=>{
          const a=(i+r.range(-.28,.28))*6.283/sides;
          return [Math.sin(a),Math.cos(a),r.range(.78,1.25),r.range(-.06,.06)+tilt*Math.sin(a)];
        });
        const ring=(k,h)=>angles.map(([x,z,f,skew])=>{
          const width=k*radius*f;
          return [X+x*width,b+height*(h+skew*k+r.range(-.018,.018)),Z+z*width*.82];
        });
        o.bone(18);
        let edge=ring(1.42,-.38);
        const tint=r.range(.88,1.12);
        // Taper sharply to graceful Chinese ink-painting mountain peaks (shanshui palette: ochre foot -> slate cliff -> pine emerald -> indigo-green summit)
        for(const [k,f,col] of [
          [1.15,.12,0x736b54],
          [.92,.28,0x5a684d],
          [.74,.45,0x466343],
          [.56,.64,0x3a5c44],
          [.38,.82,0x315246],
          [.18,.96,0x2b4a45]
        ]){
          const next=ring(k,f);
          for(let j=0;j<sides;j++){
            const n=(j+1)%sides;
            o.col(et.mul(gt(col),tint*r.range(.88,1.1))).quad(edge[j],edge[n],next[n],next[j]);
          }
          edge=next;
        }
        for(let i=0;i<sides;i++)o.col(et.mul(gt(0x284742),tint)).tri(edge[i],edge[(i+1)%sides],[X+r.range(-.5,.5),b+height*1.12,Z+r.range(-.5,.5)]);
        o.bone();
      }
      for(let i=-9;i<=9;i++){
        mesa(i*16+rnd.range(-4,4),rnd.range(-91,-68),rnd.range(12,24),rnd.range(16,38));
        mesa(i*12+rnd.range(-5,5),rnd.range(-58,-48),rnd.range(7,14),rnd.range(8,19));
      }
      for(const d of both)for(let i=-4;i<=5;i++){
        const side=d*rnd.range(70,85), X=i===-2?d*(riverEnd+2):side;
        const Z=i===-2?G.riverZ(X):i===-3?-42:i*13;
        mesa(X,Z,rnd.range(8,17),rnd.range(7,21));
      }
      for(const [x,z,r,h] of [[-47,-36,7,9],[-39,-37,4,6],[-14,-39,5,7],[24,-39,7,7],[39,-36,4,7],[46,-38,6,11],[52,-36,3,5],[-54,27,6,5],[-49,29,3,4],[55,28,7,6],[28,37,3,3],[-38,32,3,4]])mesa(x,z,r,h);
      function rock(X,Z,size,r=rnd){
        const y=riverBed(X,Z);
        o.bone(18).at(X,y-.15*size,Z,r()*6.28,size).col(r.pick([0x6d6e65,0x595e57,0x7d7a6e,0x546251,0x858071]))
          .lathe(0,0,0,[[.7,-.2],[.62,.24],[.29,.53],[0,.59]],6,.33,r);
      }
      // Overlapping spurs hide the channel as it bends behind the canyon rim.
      for(const d of both){
        mesa(d*72,G.riverZ(d*72)+3.6,4.9,5.3);
        mesa(d*70,G.riverZ(d*70)-4.2,3.6,4.2);
      }
      const shoal=ct(536);
      for(const side of both)for(const bank of both)for(let i=0;i<3;i++){
        const X=side*(G.HX+shoal.range(.3,5.1));
        rock(X,G.riverZ(X)+bank*shoal.range(2.3,3.4),shoal.range(.7,2.1),shoal);
      }
      // Ancient Central Plains Chinese pine & cypress trees (中原苍松古柏) replacing desert palms!
      function palm(X,Z,k){
        const y=H(X,Z);
        o.at(X,y-.3,Z,rnd()*6.28,k,0,rnd.range(-.12,.12)).bone()
          .col(0x523724).cyl(0,0,0,.28,3.2,7,.16)
          .col(0x63432c).cyl(0,2.2,0,.17,2.1,7,.08);
        o.bone(W.WIND,y+2.8*k,0,.35);
        // Layered dark-jade Chinese pine tiers
        const tiers=[
          [2.1,1.95,1.25,0x334d2c],
          [3.1,1.65,1.15,0x3d5b32],
          [4.0,1.25,1.05,0x496939],
          [4.75,.78,.9,0x557640]
        ];
        for(const [ty,rad,ht,col] of tiers){
          o.col(col).lathe(0,ty,0,[[rad*.42,0],[rad,.22],[rad*.55,ht*.65],[0,ht]],8,.16,geology);
        }
        o.bone().at();
      }
      for(const [a,b,n] of [[-51,-21,5],[-28,-21,4],[7,-23,3],[32,-21,4],[52,-23,3],[-48,17,3],[47,16,2],[-31,29,2],[37,28,3],[-31,42,2],[55,24,1]]){
        for(let k=0;k<n;k++)palm(a+(k-n*.5)*2.52,b+rnd.range(-1.3,1.51),rnd.range(.65,1.25));
      }
      function clear(X,Z){
        return G.roadDist(X,Z)<4.11 || Math.hypot(Math.abs(X)-30.7,Z-20.8)<5.96 || Math.hypot(Math.abs(X)-52,Z+15)<5.61 || Math.abs(Z-G.riverZ(X))<3 || (Math.abs(X)>40&&Math.abs(X)<57&&Math.abs(Z)<10) ||
          (Math.abs(X)<25&&Z>15&&Z<37.94) || (Math.abs(X)<34&&Math.abs(X)>25&&Z>28&&Z<38) || Math.hypot(Math.abs(X)-39,Z-17)<6.4;
      }
      for(let i=0;i<213;i++){
        const X=rnd.range(-59,59),Z=rnd.range(-34,36);
        if(clear(X,Z))continue;
        const size=(Z>-19&&Z<13&&Math.abs(X)<55)?.43:rnd.range(.5,1.84);
        rock(X,Z,size);
        for(let t=0;t<2;t++)rock(X+rnd.range(-.8,.8)*size,Z+rnd.range(-.8,.8)*size,size*rnd.range(.24,.51));
      }
      for(let i=0;i<990;i++){
        const X=rnd.range(-61,61),Z=rnd.range(-37,37);
        if(clear(X,Z)||V(X*.098,Z*.15,2)<.39)continue;
        const y=H(X,Z),k=rnd.range(.45,1.2)*(Z>-19&&Z<14?.54:1.07);
        o.at(X,y-.07,Z,rnd()*6,k).bone(W.WIND,y,0,.56);
        const top=gt(rnd.pick([0x9b9e56,0xbcb16d,0xc6a457,0xcabe91,0x7f9147])),base=et.mul(top,.32);
        for(let j=0;j<7;j++){
          const a=j*.9,dx=Math.cos(a),dz=Math.sin(a),v=rnd.range(.12,.45);
          const A=[dz*.11,0,-dx*.11],B=[-dz*.11,0,dx*.11],C=[dx*v,rnd.range(.29,.75),dz*v];
          o.tri(A,B,C,[base,base,top]).tri(B,A,C,[base,base,top]);
        }
      }
      // Gravel, scree and desert scrub around outcrops, stream and the back of the yard.
      for(let i=0;i<485;i++){
        const X=geology.range(-57,57),Z=i<195?geology.range(-36,-31):i<386?geology.range(37.52,43.8):G.riverZ(X)+geology.range(2.45,3.3);
        if(Z>37&&X>-26&&X<12)continue;
        const k=geology.range(.18,1.39),Y=bed(X,Z)[1];
        o.bone(18).at(X,Y-k*.24,Z,geology()*4,k).col(geology.pick([0x85634c,0xb29373,0xb29980,0xa27c60])).lathe(0,0,0,[[.57,-.27],[.69,.19],[.5,.47],[0,.65]],6,.33,geology);
        if(i%3===0)for(let j=0;j<9;j++){
          const a=geology()*6.284,dt=Math.sin(a),ds=Math.cos(a);
          o.at(X+.83,Y-.064,Z,0,.84).bone(W.WIND,Y,0,.67).col(geology.pick([0x867f46,0x71653a,0xbdac6c]));
          const A=[ds*.072,0,-dt*.072],B=[-ds*.072,0,dt*.072],C=[dt*.48,geology.range(.25,.875),ds*.48];
          o.tri(A,B,C).tri(B,A,C);
        }
      }
      // Ancient Honggou Stone Arch Bridge (鸿沟青石古拱桥) spanning the northern river!
      {
        const bz=G.riverZ(0),by=G.WATER_Y+.35;
        o.at(0,by,bz).bone();
        for(let s=-4;s<=4;s++){
          const arch=1.15*(1-(s/4.5)*(s/4.5));
          o.col(0x888479).box(0,arch,s*1.05,4.2,.42,1.12);
          for(const d of both){
            o.col(lacquer).box(d*1.95,arch+.38,s*1.05,.2,.75,1.12);
            if(s%2===0)o.col(0x9a968b).box(d*1.95,arch+.38,s*1.05,.32,1.05,.32);
          }
        }
        for(const d of both)for(const e of both){
          o.col(0x7c786e).box(d*2.05,.2,e*4.6,.6,1.6,.6);
          lamp(o,d*2.05,1.95,e*4.6,.34,.44,.34,0xffbe52);
        }
        o.at().bone();
      }
      // Ancient wooden war barricades (木拒马鹿砦) & weathered field banners replacing modern bomb craters!
      o.at().bone();
      for(let k=0;k<12;k++){
        const X=(k%2?1:-1)*rnd.range(10,34),Z=rnd.range(-15,-9)*(k%3?1:-1.1);
        if(clear(X,Z))continue;
        const Y=H(X,Z);
        o.at(X,Y,Z,rnd()*6.28,1).col(0x5d3d23).box(0,.52,0,2.2,.16,.16);
        for(const s of [-.75,0,.75]){
          o.at(X,Y+.5,Z,rnd()*6.28,1,.65).col(0x744f30).box(s,-.65,0,.1,.1+1.3,.1);
          o.at(X,Y+.5,Z,rnd()*6.28,1,-.65).col(0x744f30).box(s,-.65,0,.1,.1+1.3,.1);
        }
      }
      o.at().bone();
      // Ancient Chinese conical war tents (楚汉连营军帐) around both army camps!
      function tent(X,Z,scale,teamCol){
        const Y=H(X,Z);
        o.at(X,Y-.08,Z,rnd()*6.28,scale).bone()
          .col(0xe4d9be).cyl(0,0,0,1.65,1.15,10,1.52)
          .col(teamCol).cyl(0,.98,0,1.6,.24,10,1.56)
          .col(0xede3cc).cone(0,1.2,0,1.72,1.45,10)
          .col(gold).cyl(0,2.6,0,.07,.65,6)
          .col(teamCol).box(.35,2.85,0,.68,.38,.06);
        o.at();
      }
      for(const i of [0,1]){
        const X=G.CAMP[i].x,Z=G.CAMP[i].z,d=i?1:-1,team=teamPaint[i];
        // Command pavilion tent + 4 soldier tents forming a true Chu-Han military encampment
        tent(X+d*4.8,Z,1.35,team);
        tent(X+d*7.6,Z-3.4,.95,team);
        tent(X+d*7.6,Z+3.2,.95,team);
        tent(X+d*2.4,Z+4.8,.88,team);
        tent(X+d*4.2,Z-5.2,.85,team);
        o.at(X+d*5.2,H(X+d*5.2,Z)+3.8,Z);aerial(o,3.2);
        for(const e of both){
          o.at(X+d*2.8,H(X+d*2.8,Z+e*2.6),Z+e*2.6);
          o.col(lacquer).cyl(0,0,0,.11,2.2,7);lamp(o,0,2.25,0,.28,.36,.28,team);
        }
        for(let j=0;j<3;j++){o.at(X+d*(1.2+j*1.4),H(X+d*(1.2+j*1.4),Z+2.8),Z+2.8,.08);caseBox(o,j===1?team:olive);}
        for(let j=0;j<2;j++){o.at(X+d*(1.1+j*1.1),H(X+d*(1.1+j*1.1),Z-2.5),Z-2.5);barrel(o,j?0x774031:team);}
        // Stone Mohist Kite-Launch Terrace (飞鸢八卦石台) beyond each camp.
        const padX=52*d,padZ=-15;
        o.at(padX,H(padX,padZ)+.26,padZ).col(0x6b685e).cyl(0,-1,0,5.48,1,8)
          .col(0x8a8679).lathe(0,.015,0,[[5.37,0],[4.78,0]],8)
          .col(0x787469).cyl(0,0,0,4.65,.012,8)
          .col(gold).lathe(0,.022,0,[[4.35,0],[4.0,0]],8)
          .col(gold).lathe(0,.025,0,[[1.55,0],[1.22,0]],8);
        for(let j=0;j<8;j++){
          const a=j*Math.PI/4;
          o.at(padX+4.65*Math.cos(a),H(padX,padZ)+.26,padZ+4.65*Math.sin(a))
            .col(lacquer).cyl(0,0,0,.14,.85,7);
          lamp(o,0,.92,0,.28,.34,.28,team);
        }
        o.at(padX,H(padX,padZ)+.26,padZ);
      }
      // Forward Aocang blue-stone caravan courtyard (敖仓青石车马坪) — ZERO asphalt, ZERO painted numbers or modern arrows!
      {
        const bays=[-9.3,-6.2,-3.1,0,3.1,6.2,9.3];
        const mark=(x,z,w,d,color,y=.024)=>{
          o.bone().mat().at(x,H(x,z)+y,z,0).col(color)
            .quad([-w*.5,0,d*.5],[w*.5,0,d*.5],[w*.5,0,-d*.5],[-w*.5,0,-d*.5]);
        };
        for(let j=0;j<7;j++){
          const X=bays[j];
          // Alternating warm blue-grey flagstones
          mark(X,32.58,2.92,4.78,j%2?0x827e73:0x787469,.014);
          // Carved wooden hitching beam behind each wagon berth
          o.at(X,H(X,35.22)-.04,35.22).col(0x5b3b22).box(0,0,0,2.1,.28,.28);
          for(const s of both)o.col(0x7c786e).box(s*.95,0,0,.24,.45,.32);
        }
        // Ancient wooden courtyard hitching rail along the back
        for(let i=-4;i<=4;i++){
          const x=i*2.46,y=H(x,35.95);
          o.at(x,y,35.95).mat().col(0x6e6a60).box(0,-.35,0,2.38,.62,.42,.95,.7);
        }
        // Two traditional Chu-Han courtyard wings: West Horse Stable & Haystacks, East Two-Story Merchant Tea/Ledger Inn!
        for(const side of both){
          const X=side<0?-21.64:15.11,Z=side<0?38.98:33.17,Y=bed(X,Z)[1]+.125;
          const c=(x=0,y=0,z=0,...args)=>o.bone().mat().at(X+x,Y+y,Z+z,...args);
          c();
          // Blue-stone foundation plinth
          o.col(0x7c786e).box(0,-.9,0,6.2,1.0,7.2);
          if(side<0){
            // West Wing: Ancient Timber Horse Stable + Golden Haystacks + Spare Wagon Wheels
            c(0,.1,0,Math.PI*.5,1);
            iso(o,0x8a5430);
            // Golden straw haystacks (稻草粮垛)
            for(const hz of [-2.0,1.8]){
              c(-1.5,.1,hz);
              o.col(0xcfa654).cyl(0,0,0,1.15,.95,10,1.02).col(0xdcb462).cone(0,.92,0,1.12,.85,10);
            }
            for(let i=0;i<3;i++){
              c(1.4,.1,-1.8+i*1.6,0,.95);barrel(o,0x7c482e);
            }
          }else{
            // East Wing: Two-Story Ancient Aocang Ledger Pavilion / Tea Inn (两层飞檐账房阁楼)
            c(0,.1,0,0,1);
            o.col(0x8c3022).box(0,0,0,4.8,2.45,5.6)
              .col(0xd8ccb4).box(0,.2,0,4.3,1.85,5.7)
              .col(tile).box(0,2.42,0,5.8,.3,6.6,.92)
              .col(0x3a434a).box(0,2.7,0,5.1,.68,5.9,.8,.82)
              // Second floor veranda
              .col(0x8c3022).box(0,3.35,0,3.6,1.85,4.2)
              .col(gold).box(0,4.85,0,3.8,.2,4.4)
              .col(tile).box(0,5.05,0,4.8,.3,5.4,.9)
              .col(0x3a434a).box(0,5.32,0,4.1,1.15,4.7,.25,.62)
              .col(gold).box(0,6.45,0,1.2,.24,3.1);
            for(const u of both){
              lamp(o,u*2.45,2.2,2.6,.3,.44,.3,0xff5226);
              lamp(o,u*1.95,4.8,2.1,.28,.4,.28,0xffca62);
            }
            // High merchant flagstaff beside the ledger inn
            c(2.6,.1,-2.2);aerial(o,6.4);
          }
          // Ancient crimson timber lantern standards flanking the courtyard gate (replaces steel street lamps!)
          const post=side*11.86,Yp=H(post,30.55);
          o.at(post,Yp,30.55).mat().col(0x7c786e).box(0,-.12,0,.68,.55,.68,.82)
            .col(lacquer).cyl(0,.4,0,.15,4.2,8,.11)
            .col(gold).box(0,4.25,0,1.65,.14,.16)
            .col(tile).box(0,4.55,0,1.95,.22,.68,.7);
          for(const s of both)lamp(o,s*.68,3.82,0,.32,.48,.32,0xff5624);
        }
        o.at().bone().mat();
      }
      factory(o);
      serviceRoad(o);
      o.at().bone();
      for(const [X,Z,r,h] of [[-36,49,10,7],[-30,47,6,4],[21,49,8,5],[14,53,4,3],[37,51,13,9],[6,66,10,9],[-28,58,9,11],[-41,66,17,12],[31,64,12,12]])mesa(X,Z,r,h);
      for(const d of both){
        palm(d<0?-28:20,40,.9);palm(d<0?-29.6:21.6,41,1.23);
      }
      return o.done();
    };

}
 // Local +Z is the flight direction. Ancient fire-dragon arrows & blazing trebuchet boulders.
 S.round=(kind)=>{
   const o=new Z(),motor=kind!==0,air=kind===2;
   o.bone(19).at(0,0,0,0,1,Math.PI*.5);
   if(motor){
     // Fire-dragon rocket arrow (火龙火箭)
     o.col(air?0x9d7a3c:0x7a3b24).mat(0,.24)
       .lathe(0,0,0,[[0,-1.2],[.12,-1.2],[.14,-1.05],[.14,.8],[.12,.92],[.07,1.18],[0,1.42]],10);
     o.col(0xd8a846).cyl(0,.62,0,.155,.14,10).col(0xffffff,1).cyl(0,-.58,0,.15,.28,10);
     for(let j=0;j<4;j++){
       o.at(0,0,0,0,1,0,Math.PI/2*j+Math.PI/4);
       o.col(0xc43b28).box(.24,-.015,-.82,.32,.03,.54);
     }
     o.at(0,0,-1.22,0,1,-Math.PI/2).bone(20)
       .col(0xff9f38).mat(4.3,.02).lathe(0,0,0,[[0,0],[.12,0],[.135,.22],[.06,.78],[0,1.46]],8)
       .col(0xffe8a0).mat(6.6,.02).cyl(0,.001,0,.13,.26,8,.14);
   }else{
     // Blazing trebuchet stone boulder (霹雳火石)
     o.col(0x6e6252).mat(0,.18).ball(0,0,0,.32,8,1)
       .col(0xff7824).mat(2.6,.05).ball(0,.06,-.08,.24,7,1);
   }
   return o.done();
 };
 // All three heavy Mohist airships (Night-Owl Quad, Lou-Chuan Carrier, Sky Dreadnought).
 S.supportAircraft=kind=>{
   const o=new Z().bone(30),quad=kind==='quad',ac=kind==='ac130',
     body=quad?0x2b2421:ac?0x6e472b:0x855a36,edge=0xc99a44,
     shadow=0x3a281c,black=0x201815,glass=0xd98a38,pi=Math.PI;
   const metal=c=>o.col(c).mat(.012,.34);
   const band=()=>o.col(0xf8f5e6,1).mat(.21,.21);
   const lamp=()=>o.col(0xffd795).mat(2.08,.11);
   // Loft parallel bulkheads, from the tail toward the nose.
   const hull=(rows,c=body)=>{
     let last;
     for(const [z,y,w,h] of rows){
       const ring=[[1,0],[.82,.68],[.45,.95],[0,1],[-.45,.95],[-.82,.68],
         [-1,0],[-.85,-.67],[-.49,-.93],[0,-1],[.49,-.93],[.85,-.67]]
         .map(([u,v])=>[w*u,y+h*v,z]);
       if(last)for(let i=0;i<12;i++){
         const j=(i+1)%12;
         metal(i<6?c:shadow).quad(last[i],last[j],ring[j],ring[i]);
       }
       last=ring;
     }
   };
   // Horizontal rotors turn about joint 44. Forward-facing propellers
   // use joint 45. Leave the cowling and spinner fixed to each nacelle.
   const fan=(x,y,z,r,n)=>{
     o.bone(ac?45:44,x,y,z);
     for(let i=0;i<n;i++){
       const a=i*2*pi/n;
       if(ac)o.at(x,y,z,0,1,0,a);
       else o.at(x,y,z,a,1,-pi/2);
       metal(black).box(0,.08*r,0,.145*r,.92*r,.037*r,.72);
       metal(edge).box(0,.92*r,0,.108*r,.07*r,.04*r);
     }
     o.at(x,y,z,0,1,ac?pi/2:0).bone(30);
     metal(shadow).cyl(0,-.16*r,0,.206*r,.28*r,10,.164*r);
     metal(edge).cyl(0,.12*r,0,.136*r,.041*r,10,.096*r);
     o.at();
   };
   if(quad){
     hull([[-4.72,.49,0,0],[-4.1,.44,.35,.21],[-2.26,.21,.59,.406],
       [-.23,.03,.88,.62],[2.11,.024,.74,.57],[3.89,-.03,.55,.421],
       [4.44,-.103,.31,.28],[4.49,-.116,0,0]]);
     for(let j=0;j<2;j++){
       const z=1.19+1.22*j,h=.84-.155*j;
       hull([[z-.8,h-.52,.31,.156],[z-.53,h-.13,.49,.31],[z+.09,h-.09,.472,.26],[z+.88,h-.46,.352,.11]],glass);
       metal(edge).box(0,h+.115,z-.33,.92,.058,.086);
     }
     metal(shadow).box(0,.47,-1,.98,.343,2.06,.81);
     for(let i=0;i<7;i++)metal(black).box(0,.818,-1.73+i*.176,.645,.04,.09);
     for(const d of [-1,1]){
       metal(body).box(.335*d,.48,-4.16,.122,.875,1.09,.53,.59);
       band().box(.335*d,1.018,-4.16,.1,.178,.841);
       metal(shadow).box(1.34*d,-.157,.084,1.77,.318,4.241,.87);
       for(const f of [-1,1]){
         const x=d*2.497,z=f*1.936;
         metal(body).lathe(x,0,z,[[1.53,-.237],[1.723,-.24],[1.808,-.089],
           [1.808,.236],[1.698,.402],[1.517,.402],[1.517,-.237]],24);
         metal(edge).lathe(x,0,z,[[1.706,.386],[1.693,.423],[1.508,.423],[1.504,.327]],24);
         metal(black).lathe(x,0,z,[[1.502,.323],[1.502,-.24]],24);
         fan(x,.105,z,1.46,7);
         for(let i=0;i<8;i++){
           o.at(x,.402,z,i*pi/4);
           metal(shadow).box(0,.003,1.625,.05,.024,.168);
         }
         o.at();
         for(const i of [-1,1])band().box(x+i*.166,-.1,z+1.791,.207,.41,.059);
         lamp().box(x+d*1.8,.029,z,.049,.108,.28);
       }
       const x=1.58*d;
       metal(body).box(x,-.373,3.017,.907,.61,1.572,.865);
       metal(black).box(x,-.319,3.796,.807,.47,.144);
       o.at(x,-.074,3.84,0,1,pi/2);
       for(const i of [-1,0,1])for(const j of [-1,1])
         metal(0xb19e72).cyl(i*.244,0,j*.115,.092,.129,7,.053);
       o.at();
       band().box(.817*d,.016,.031,.125,.489,.56);
     }
     metal(shadow).ball(0,-.15,4.417,.214,10);
     lamp().ball(0,-.147,4.569,.085,8);
     metal(black).ball(0,-.45,3.241,.435);
     o.at(0,-.788,0,0,1,pi/2);
     metal(shadow).cyl(0,2.891,0,.219,1.523,10,.19);
     for(let j=0;j<6;j++)metal(black).cyl(.117*Math.sin(j*pi/3),4.34,.117*Math.cos(j*pi/3),.049,1.28,6);
     for(const z of [4.73,5.397])metal(edge).cyl(0,z,0,.19,.112,10);
     return o.done();
   }
   const span=ac?9.54:5.42,tail=ac?-5.91:-4.11,wingY=ac?.85:.834;
   hull(ac?[[-7.39,1,0,0],[-6.54,.91,.314,.297],[-4.742,.536,.82,.73],
     [-2.79,.113,1.22,1.16],[3.586,.05,1.31,1.27],[5.14,.06,1.148,1.213],
     [6.211,-.216,.826,.799],[6.754,-.237,.514,.541],[7.036,-.221,0,0]]:
     [[-5.13,.409,0,0],[-4.16,.346,.42,.462],[-2.556,.09,1.085,.864],
     [-1.912,.038,1.196,1.133],[2.617,.025,1.115,1.114],[3.34,.068,.89,1.037],
     [4.014,-.116,.674,.744],[4.466,-.226,0,0]]);
   const nose=ac?5.55:3.44;
   hull([[nose-.87,.53,.01,.01],[nose-.709,.568,.91,.547],[nose-.41,.674,.984,.636],
     [nose+.33,.499,.994,.317],[nose+.576,.362,.731,.112],[nose+.59,.362,0,0]],glass);
   // Reinforced glazing struts, nose radome and dorsal service panels.
   for(let j=-2;j<=2;j++){
     o.at(j*.355,1.291-Math.abs(j)*.105,nose-.397,0,1,.652);
     metal(body).box(0,-.05,.001,.075,.096,1.128);
   }
   o.at();
   metal(shadow).ball(0,-.22,ac?6.652:4.142,ac?.503:.365,12,.94);
   metal(black).ball(0,ac?-.864:-.718,nose,.23,10);
   const top=ac?1.294:1.16;
   metal(shadow).box(0,top,-.286,.917,.081,1.927,.897);
   metal(body).box(0,top+.083,-.286,.733,.072,1.785,.934);
   for(let j=0;j<5;j++)metal(shadow).box(0,top+.151,-.912+j*.181,.58,.032,.087);
   metal(shadow).box(0,top-.095,1.356,.074,.527,.272,.457);
   lamp().box(0,top+.434,1.356,.05,.083,.107);
   for(const d of [-1,1]){
     // Tapered upper wing, two IFF chevrons, wingtip marker, tailplane.
     const foil=(x0,x1,z,w,v,c,team=false)=>{
       const x=(x0+x1)*d*.5;
       o.at(x,wingY,z,0,1,0,-d*pi/2);
       (team?band():metal(c)).box(0,(x0-x1)/2,0,.31,x1-x0,w,1,v/w);
       o.at();
     };
     const mark=ac?.753:.633;
     foil(.32,span*mark,.236,2.48,2.133,body);
     foil(span*mark,span*(mark+.046),.236,2.133,2.041,edge,true);
     foil(span*(mark+.046),span*(mark+.069),.236,2.041,1.982,body);
     foil(span*(mark+.069),span*(mark+.111),.236,1.982,1.924,edge,true);
     foil(span*(mark+.111),span,.236,1.924,1.486,body);
     // Flap hinges on the trailing edge and chordwise panel joins.
     for(let j=0;j<5;j++){
       const section=(span*mark-1.1)/5;
       o.at((1.1+section*(j+.5))*d,wingY+.155,-.889+.029*j);
       metal(shadow).box(0,.002,.272,section-.016,.011,.041);
       metal(shadow).box(section*.5,.002,1.109,.021,.008,2.074);
       metal(edge).box(-.137,.006,.197,.067,.028,.186);
     }
     o.at();
     lamp().box(d*span,wingY,.31,.112,.122,.31);
     metal(body).box(d*(ac?1.862:1.333),.84,tail,ac?3.712:2.672,.21,1.357,.907);
     for(const offset of ac?[3.03,6.46]:[5.076]){
       const x=offset*d;
       if(ac){
         o.at(x,.64,0,0,1,pi/2);
         metal(body).cyl(0,-1.08,0,.297,2.916,12,.549);
         metal(shadow).cyl(0,1.836,0,.55,.321,12,.43);
         metal(black).cyl(0,2.145,0,.386,.347,12,.265);
         fan(x,.64,2.463,1.482,5);
       }else{
         metal(shadow).cyl(x,-.644,.286,.312,2.645,10,.51);
         metal(body).box(x,-.462,.286,1.143,2.047,1.379,.858);
         metal(edge).cyl(x,1.585,.286,.51,.451,10,.367);
         fan(x,2.11,.286,2.574,4);
         metal(body).box(2.586*d,.365,tail,.144,1.836,1.33,.78,.639);
         band().box(2.586*d,1.427,tail,.145,.266,1.114);
         metal(shadow).box(.77*d,-1.55,-.42,.089,.88,2.834);
       }
     }
     for(let j=0;j<3;j++)metal(black).ball((ac?1.29:1.14)*d,.225,2.01-j*.786,.173,8);
     metal(shadow).box((ac?1.21:1.056)*d,-.66,-.192,.416,.477,3.51,.876);
   }
   if(ac){
     o.at(0,.894,tail,0,1,-.274);
     metal(body).box(0,0,0,.272,3.581,2.524,.48,.496);
     for(const h of [2.226,2.692])band().box(0,h,0,.195,.286,1.789-(h-2.226)*.32);
     lamp().box(0,3.571,0,.101,.103,.306);
     for(const z of [1.35,-1.971]){
       o.at(0,-.48,z,0,1,0,-pi/2);
       metal(shadow).cyl(0,1.16,0,.237,.626,10,.196);
       metal(black).cyl(0,1.736,0,.106,.904,10);
       metal(edge).cyl(0,2.461,0,.143,.117,10);
     }
   }else{
     metal(black).box(0,-1.139,-.42,1.518,.183,2.82);
     metal(shadow).cyl(0,-1.189,-.42,.198,.074,10);
     for(const z of [-1.33,-.42,.49])lamp().box(0,-1.151,z,1.392,.036,.046);
   }
   return o.done();
 };

 // Single instanced mesh per chassis. Legs are drawn in local joint space
 // (hip, knee, ankle), with the torso on a separate traversing ring.
 S.mech=tier=>{
   const o=new Z(),dog=tier===12,humanoid=tier===13,escort=tier===16,end=ut.mechReach(tier);
   // Mohist bronze colossus, dark lacquerwood & warm Yangsui amber core palette
   const frame=0x2a1f18,iron=0x5e4931,armor=dog?0xc68e32:humanoid?0xb38a42:tier===11?0x7b5636:0x8e6b3a,
     rim=0xe5c16a,core=escort?0xffa42c:0xffc852;
   const paint=()=>o.col(0xd6d6d6,1).mat(.11,.24);
   const hot=()=>o.col(core).mat(2.25,.3);
   const metal=c=>o.col(c).mat(.014,.36);
   // Common belt-fed gun with a muzzle brake, slotted handguard, ammunition
   // box, optic and exposed feed. Joint 25 pivots about the bore.
   function machineGun(){
     const y=ut.mechPivot(tier)/ut.mechScale(tier);
     o.at().bone(25,y,tier===11?1:0);
     metal(frame).box(0,y-.108,.19,.234,.217,.803,.942);
     metal(iron).box(0,y-.087,.61,.192,.161,.536,.921);
     metal(frame).box(0,y+.085,.224,.161,.061,.52);
     for(let j=0;j<6;j++)metal(frame).box(0,y-.029,.422+.073*j,.199,.061,.04);
     metal(0x636545).box(-.202,y-.238,.231,.227,.326,.406,.88);
     metal(frame).box(-.211,y+.039,.231,.235,.062,.411);
     for(let j=0;j<5;j++)metal(0xd8a444).box(-.2+.035*j,y+.113,.205,.024,.047,.163);
     o.at(0,y,0,0,1,Math.PI/2);
     metal(frame).cyl(0,.831,0,.052,end-.87,10);
     metal(iron).cyl(0,.813,0,.096,.194,10,.067);
     metal(iron).cyl(0,end-.179,0,.092,.172,10,.084);
     metal(frame).cyl(0,end-.018,0,.055,.018,10);
     for(let i=0;i<3;i++)metal(frame).cyl(0,end-.145+i*.039,0,.096,.016,8);
     metal(iron).cyl(0,.663,.106,.044,.521,7);
     metal(frame).cyl(0,-.053,-.17,.072,.268,8);
     hot().cyl(0,.214,-.17,.05,.008,8);
   }
   if(tier===11){
     // Six individually treaded hubs with sprung axles. The armored tub
     // faces down the lane, while the gun and paired optics track targets.
     const rubber=0x222328,brass=0xf0ac3d;
     for(const d of [-1,1]){
       for(const z of [-.711,0,.711]){
         const x=.693*d;
         o.bone(26,.334,z,d).at(x,.334,z,0,1,0,-d*Math.PI/2);
         o.col(rubber).mat(.003,.018).cyl(0,-.146,0,.306,.292,14);
         metal(iron).cyl(0,.14,0,.204,.036,10);
         metal(frame).cyl(0,.169,0,.157,.044,10);
         metal(brass).cyl(0,.208,0,.063,.029,6);
         for(let i=0;i<12;i++){
           o.at(x,.334,z,0,1,i*Math.PI/6);
           o.col(0x383936).mat(.004,.079).box(0,.294,0,.29,.041,.094,.93);
           if(i%3===0)metal(armor).box(.219*d,.066,0,.029,.104,.042);
         }
       }
     }
     o.at().bone(27);
     metal(frame).box(0,.209,0,1.22,.419,1.876,1.013,1.039);
     metal(armor).box(0,.576,0,1.266,.235,2.083,.886,.868);
     paint().box(0,.726,-.015,1.232,.139,1.866,.904);
     metal(iron).box(0,.423,.98,.993,.214,.172,.973);
     for(let j=-2;j<=2;j++)metal(frame).box(j*.094,.461,1.058,.061,.139,.026);
     for(const d of [-1,1]){
       metal(frame).box(.684*d,.68,0,.431,.077,2.152,.941);
       paint().box(.701*d,.741,.081,.318,.091,1.856,.893);
       metal(brass).box(.71*d,.812,.632,.329,.044,.147);
       metal(frame).box(d*.432,.521,1.004,.247,.185,.142);
       hot().box(d*.432,.578,1.071,.169,.072,.024);
       for(let i=0;i<4;i++)metal(frame).box(.304*d,.85,-.803+.094*i,.343,.041,.046);
     }
     metal(frame).cyl(0,.842,0,.448,.094,12);
     o.bone(28);
     metal(iron).cyl(0,.923,0,.381,.131,12,.337);
     paint().box(0,1.017,-.151,.796,.256,.649,.893);
     metal(frame).box(0,1.243,-.213,.68,.132,.415,.783);
     metal(iron).cyl(-.217,1.302,-.291,.034,.462,7,.021);
     metal(brass).cyl(-.217,1.735,-.291,.034,.067,6);
     metal(iron).box(.294,1.189,.058,.176,.289,.19);
     metal(frame).box(.282,1.411,.059,.412,.241,.332,.908);
     o.at(.26,1.532,.222,0,1,Math.PI/2);
     metal(armor).cyl(0,0,0,.104,.077,10);
     hot().cyl(0,.068,0,.071,.02,10);
     metal(brass).cyl(.137,.009,0,.036,.039,6);
     machineGun();
     return o.done();
   }
   if(dog){
     // The front and opposite rear paws plant together. The forward pair
     // folds back at the elbow, while the hind knees point forward.
     for(const d of [-1,1])for(const pair of [-1,1]){
       const x=.403*d,offset=pair*.688;
       o.bone(21,d*pair,offset).at(x-.114,0,0,0,1,0,-Math.PI/2);
       metal(frame).cyl(0,0,0,.188,.228,10);
       metal(iron).cyl(0,-.016,0,.128,.26,10);
       metal(rim).cyl(0,-.022,0,.061,.272,6);
       o.at();
       metal(frame).box(x,-.579,0,.132,.562,.147);
       paint().box(x,-.474,0,.188,.38,.209,1.12);
       metal(armor).box(x,-.468,0,.191,.082,.214);
       o.bone(22,d*pair,offset).at(x-.109,0,0,0,1,0,-Math.PI/2);
       metal(frame).cyl(0,0,0,.115,.218,8);
       metal(iron).cyl(0,-.011,0,.078,.24,8);
       o.at();
       metal(iron).box(x,-.57,0,.091,.552,.092,1.2);
       metal(frame).box(x,-.351,0,.131,.349,.143);
       metal(rim).cyl(x,-.536,pair*.071,.024,.448,6);
       o.bone(23,d*pair,offset);
       metal(frame).ball(x,-.035,.023,.121,8,.83);
       metal(iron).box(x,-.112,.051,.206,.067,.25,.847);
     }
     o.bone(24).at();
     metal(frame).box(0,.813,0,.681,.428,1.911,.904);
     metal(armor).box(0,.906,0,.738,.304,1.826,.944);
     paint().box(0,1.138,-.045,.709,.167,1.732,.891);
     metal(frame).box(0,.945,.918,.548,.238,.19,.837);
     for(const d of [-1,1]){
       o.at(d*.139,1.067,1.003,0,1,Math.PI/2);
       metal(iron).cyl(0,0,0,.104,.061,10);
       hot().cyl(0,.058,0,.066,.012,8);
       o.at();
       for(let j=0;j<5;j++)metal(iron).box(.366*d,.984,-.27+j*.136,.034,.128,.075);
       metal(frame).box(.188*d,1.222,-.577,.153,.129,.387);
     }
     metal(iron).cyl(0,1.247,-.062,.279,.118,12);
     metal(frame).cyl(0,1.361,-.062,.17,.143,8);
     machineGun();
     return o.done();
   }
   if(humanoid){
     // A narrow waist, separate optical head, elbow actuators and a two-hand
     // grip distinguish this upright industrial unit from a powered suit.
     for(const d of [-1,1]){
       const x=.323*d;
       o.at().bone(21,d);
       metal(frame).box(x,-.84,0,.236,.794,.24);
       metal(armor).box(x,-.641,.027,.292,.473,.304,1.197);
       metal(iron).cyl(x+d*.136,-.72,-.126,.048,.6,6);
       o.bone(22,d).at(x-.181,0,0,0,1,0,-Math.PI/2);
       metal(frame).cyl(0,0,0,.178,.362,10);
       metal(rim).cyl(0,-.015,0,.1,.392,8);
       o.at();
       metal(iron).box(x,-.83,0,.163,.798,.191,1.44);
       metal(frame).cyl(x,-.79,-.108,.061,.618,8);
       metal(armor).box(x,-.613,.108,.241,.506,.171,1.28);
       paint().box(x,-.399,.128,.322,.198,.17);
       o.bone(23,d);
       metal(frame).box(x,-.268,.084,.356,.121,.679,.951);
       metal(armor).box(x,-.163,.062,.322,.264,.522,.839,.584);
       o.bone(24);
       metal(frame).ball(x,1.577,-.09,.194,8);
       metal(iron).box(.301*d,1.557,-.014,.23,.332,.382,.781);
       metal(armor).box(.522*d,2.424,.006,.322,.386,.528,.811);
       paint().box(.522*d,2.552,.007,.329,.187,.551,.881);
       metal(frame).cyl(.572*d,1.971,.017,.107,.546,8);
       metal(iron).ball(.569*d,2.012,.079,.151,8);
       // Swept forearms converge at the pistol grip and forward support.
       const grab=d===-1?.775:.282;
       o.at(.556*d,2.027,.099,-d*Math.atan2(.44,grab-.099),1,1.399);
       const reach=Math.hypot(.44,grab-.099);
       metal(frame).cyl(0,0,0,.096,reach,8);
       metal(armor).cyl(0,.095,0,.131,reach-.226,8,.091);
       metal(frame).box(0,reach-.133,.01,.216,.176,.223,.918);
       o.at();
     }
     metal(frame).box(0,1.471,-.049,.76,.27,.425,.819);
     metal(iron).cyl(0,1.72,-.064,.247,.577,8,.323);
     for(let j=0;j<3;j++)metal(frame).cyl(0,1.768+j*.13,-.061,.277,.068,8);
     metal(frame).box(0,2.068,-.075,.625,.638,.565,1.33);
     paint().box(0,2.384,-.035,.811,.342,.667,1.1,.847);
     metal(armor).box(0,2.421,.192,.673,.298,.251,.848);
     metal(frame).box(0,2.491,.312,.353,.144,.079);
     hot().box(0,2.543,.357,.226,.037,.018);
     metal(iron).cyl(0,2.685,0,.143,.26,8);
     metal(armor).ball(0,3.055,.064,.284,10,1.189);
     metal(frame).box(0,2.952,.23,.494,.249,.29,.984,.84);
     hot().box(0,3.02,.382,.327,.061,.019);
     for(const d of [-1,1])metal(iron).box(d*.242,2.971,.028,.116,.251,.271);
     machineGun();
     return o.done();
   }

   if(escort){
     // Low armored tub on twin tracks. Each side has five driven road
     // wheels, a skirt over the return run and pads around both end wheels.
     const y=ut.mechPivot(tier)/ut.mechScale(tier);
     for(const d of [-1,1]){
       const x=.956*d;
       o.at().bone(27);
       metal(frame).box(x,.038,0,.441,.576,2.104);
       for(const side of [-1,1]){
         for(let i=-5;i<=5;i++)metal(iron).box(x,side<0?0:.583,i*.21,.484,.053,.178);
         for(let j=1;j<5;j++){
           o.at(x,.314,side*1.05,0,1,side*j*Math.PI/5);
           metal(iron).box(0,.267,0,.484,.054,.164);
         }
         o.at();
       }
       for(let i=-2;i<=2;i++){
         const z=i*.525;
         o.bone(26,.314,z,2*d).at(x,.314,z,0,1,0,-d*Math.PI/2);
         metal(frame).cyl(0,-.21,0,.279,.442,12);
         metal(iron).cyl(0,.229,0,.219,.041,12);
         metal(armor).cyl(0,.261,0,.148,.037,8);
         metal(frame).cyl(0,.288,0,.059,.023,6);
         metal(rim).box(.104,.289,0,.04,.021,.043);
       }
       o.at().bone(27);
       metal(armor).box(x,.633,0,.561,.209,2.709,.96,.905);
       paint().box(x,.751,.901,.563,.126,.214);
       metal(frame).box(x,.655,1.328,.384,.14,.116);
       hot().box(x,.704,1.388,.263,.059,.02);
       for(let j=0;j<4;j++)metal(frame).box(x,.832,-1.066+.128*j,.4,.025,.063);
     }
     metal(frame).box(0,.224,0,1.687,.478,2.689);
     metal(armor).box(0,.626,0,1.827,.347,2.898,.911,.79);
     paint().box(0,.957,-.162,1.707,.089,1.827,.927);
     for(let i=-3;i<=3;i++)metal(iron).box(i*.124,.416,1.362,.077,.16,.044);
     metal(frame).cyl(0,1.022,0,.69,.149,14);
     o.bone(28);
     metal(armor).box(0,1.127,-.141,1.487,.579,1.247,.847,.829);
     for(const d of [-1,1]){
       paint().box(d*.586,1.178,-.122,.272,.436,1.179,.809);
       metal(frame).box(d*.586,1.344,.453,.193,.099,.054);
     }
     metal(iron).cyl(0,1.651,-.364,.228,.389,8);
     metal(frame).box(0,1.936,-.378,1.434,.604,.352,.952);
     metal(armor).box(0,2.023,-.38,1.496,.498,.296,.945);
     metal(iron).box(0,2.079,-.377,1.343,.337,.393);
     for(let i=1;i<=3;i++){
       o.bone(28,i);
       hot().box((i-2)*.412,2.15,-.377,.33,.124,.412);
     }
     o.bone(25,y,1);
     for(const d of [-1,1]){
       o.at(d*ut.escortBore,y,0,0,1,Math.PI/2);
       metal(frame).cyl(0,.181,0,.18,.63,10,.147);
       metal(iron).cyl(0,.714,0,.128,.414,10,.087);
       metal(frame).cyl(0,.831,0,.066,end-.831,10);
       metal(iron).cyl(0,end-.261,0,.101,.248,10,.091);
       for(let i=0;i<3;i++)metal(frame).cyl(0,end-.201+i*.053,0,.103,.026,8);
     }
     return o.done();
   }
   for(const d of [-1,1]){
     const x=.46*d;
     // Recessed drive joints, shin plate, hydraulic piston and split toe.
     o.bone(21,d).at();
     metal(frame).box(x,-.85,0,.32,.88,.32);
     metal(armor).box(x,-.62,.04,.415,.55,.42,1.16);
     metal(iron).cyl(x,-.81,-.186,.056,.64,6);
     metal(rim).cyl(x+d*.209,-.815,-.112,.041,.578,6);
     metal(frame).box(x,-.476,.269,.284,.136,.026);
     for(let j=0;j<3;j++)metal(iron).box(x,-.434+.044*j,.291,.241,.019,.032);
     metal(armor).box(x,-.304,.235,.356,.123,.108,.816);
     o.bone(22,d).at(x-.28,0,0,0,1,0,-Math.PI/2);
     metal(frame).cyl(0,0,0,.248,.56,10);
     metal(iron).cyl(0,-.016,0,.175,.592,8);
     metal(rim).cyl(0,-.034,0,.092,.628,6);
     metal(frame).cyl(0,-.047,0,.048,.654,6);
     o.at();
     metal(iron).box(x,-.82,0,.272,.845,.267);
     metal(frame).box(x,-.64,.038,.44,.56,.36,1.1);
     paint().box(x,-.585,.175,.425,.51,.169,1.17);
     metal(rim).box(x,-.573,.187,.427,.067,.18);
     metal(armor).box(x,-.373,.276,.36,.241,.096,.834);
     metal(frame).box(x,-.342,.325,.24,.077,.02);
     metal(rim).cyl(x+.157*d,-.82,-.16,.043,.607,6);
     metal(0xe69e22).box(x,-.327,.339,.197,.039,.022);
     o.bone(23,d);
     metal(frame).box(x,-.265,.052,.54,.13,.824,.94);
     metal(iron).box(x,-.14,.014,.52,.257,.57,.74);
     for(const f of [-1,1]){
       metal(armor).box(x+.127*f,-.154,.339,.214,.143,.355,.71,.65);
       metal(frame).box(x+.127*f,-.173,.379,.215,.058,.309);
     }
     metal(iron).box(x,-.198,-.322,.429,.127,.184,.726);
   }
   o.bone(24);
   metal(frame).box(0,1.39,-.055,1.36,.36,.682,.85);
   metal(iron).cyl(0,1.66,0,.462,.39,10,.39);
   metal(rim).cyl(0,1.76,0,.467,.066,10);
   // Faceted shoulder yoke with a raised optical block and rear power pack.
   metal(frame).box(0,1.91,0,1.07,.61,.986,1.32,1.17);
   paint().box(0,2.5,0,1.448,.363,1.199,.79,.8);
   metal(armor).ball(0,3.018,.154,.441,10,1.119);
   metal(0xe6a528).ball(0,3.067,.19,.407,10,1.13);
   metal(iron).box(0,2.82,.134,.726,.271,.655,.817);
   metal(frame).box(0,2.847,.231,.801,.171,.632,.94);
   o.col(0x4db6ff).mat(.79,.41).box(0,2.878,.468,.653,.308,.369,.851);
   metal(frame).box(0,3.187,.262,.684,.082,.708,.81);
   // Optical rangefinder, protective cheeks and transverse coolant lines.
   for(const d of [-1,1]){
     metal(iron).box(.468*d,2.704,.33,.141,.218,.468,.68);
     metal(armor).box(.461*d,2.767,.478,.176,.214,.219,.683);
     metal(frame).box(.49*d,2.03,.427,.223,.283,.217,.848);
     for(let j=0;j<3;j++)metal(iron).box(.49*d,2.084+.07*j,.54,.164,.033,.046);
     metal(rim).box(.488*d,2.488,.579,.14,.113,.061);
     metal(frame).box(.488*d,2.509,.612,.087,.067,.024);
   }
   for(const d of [-1,1]){
     metal(frame).box(d*.412,1.94,-.596,.475,.882,.489,.849);
     for(let j=0;j<4;j++)metal(iron).box(d*.412,2.1+.152*j,-.828,.367,.061,.097);
     metal(iron).box(d*.819,2.298,0,.621,.289,.515);
     // Power armor encloses the shoulder, vents and gauntlet.
     const sx=d*.934;
     metal(frame).box(sx,1.867,-.017,.579,.764,.776,.948);
     metal(armor).box(sx,2.302,0,.638,.881,1.29,.807);
     paint().box(sx,2.566,0,.624,.503,1.33,.88);
     metal(rim).box(sx,2.601,0,.638,.071,1.343,.99);
     const front=.656;
     metal(iron).box(sx,2.333,front,.386,.181,.07,.89);
     for(let j=0;j<3;j++)metal(frame).box(sx,2.357+.049*j,front+.036,.301,.023,.032);
     // Stencilled diagonal stripes on the outboard armor panel.
     metal(iron).box(d*1.193,2.373,-.044,.115,.369,.714,.887);
     for(let j=0;j<3;j++){
       o.at(d*1.252,2.443,-.292+.183*j,0,1,.368);
       metal(0xf4b438).box(0,0,0,.034,.278,.107);
     }
     o.at();
     metal(frame).box(sx,3.04,-.16,.431,.357,.954,.824);
     for(let j=0;j<3;j++)hot().box(sx,3.387,-.389+.186*j,.25,.025,.093);
     metal(iron).box(1.212*d,1.89,.103,.196,.584,.774,.82);
     // Both armored forearms converge on the rotary weapon's handles.
     o.at(sx,2.06,.076,-d*.627,1,1.781);
     metal(frame).cyl(0,0,0,.198,1.058,8);
     metal(armor).box(0,.198,0,.443,.559,.468,.841);
     paint().box(0,.59,0,.416,.117,.447);
     o.at();
     metal(frame).box(.419*d,1.686,.899,.318,.366,.389,.86);
     for(let j=-1;j<=1;j++)metal(iron).box(.41*d,1.839+j*.092,1.099,.289,.066,.074);
     metal(iron).box(.357*d,1.622,.907,.117,.474,.104);
   }
   // Six shoulder tubes. The rocket socket sits in the upper middle tube.
   const pod=ut.siegePod;
   metal(armor).box(pod.x,3.164,.035,.862,.531,1.325,.922);
   metal(frame).box(pod.x,3.185,.678,.811,.448,.093,.95);
   for(let j=-1;j<=1;j++)for(let i=0;i<2;i++){
     o.at(pod.x+j*.243,pod.y-.195*i,pod.z,0,1,Math.PI/2);
     metal(iron).cyl(0,-.064,0,.102,.055,10);
     metal(0x101416).cyl(0,-.015,0,.074,.015,10);
   }
   const y=ut.mechPivot(tier)/ut.mechScale(tier);
   o.bone(25,y).at(0,y,0,0,1,Math.PI/2);
   metal(frame).cyl(0,.457,0,.344,.834,12);
   metal(armor).cyl(0,.612,0,.372,.528,12);
   metal(iron).cyl(0,1.162,0,.394,.215,12,.339);
   o.bone(25,y,0,1);
   for(let j=0;j<6;j++){
     const angle=j*Math.PI/3,x=.197*Math.sin(angle),z=.197*Math.cos(angle);
     metal(frame).cyl(x,1.302,z,.074,end-1.302,8);
     metal(iron).cyl(x,end-.083,z,.083,.073,8);
     metal(0x090c0e).cyl(x,end-.012,z,.053,.012,8);
   }
   for(const z of [1.486,2.04,end-.24]){
     metal(iron).cyl(0,z,0,.305,.143,12);
     metal(frame).cyl(0,z+.052,0,.317,.044,12);
   }
   return o.done();
 };
 S.Builder=Z;
 // Ancient wooden-and-bronze arrow bolt mesh (replaces glowing modern bullet tracer!)
 S.arrow=()=>{
   const o=new Z().bone(17);
   // Slender dark-wood shaft along Z (scaled by length), bronze arrowhead at +Z, crimson fletching at -Z
   o.col(0x6e4724,1).mat(.12,.15).box(0,-.15,0,.36,.36,.88)
     .col(0xe2b44c,1).mat(.35,.35).box(0,-.24,.46,.56,.56,.18,.2)
     .col(0xc43b28,1).mat(.25,.1).box(0,-.22,-.44,.95,.18,.22)
     .box(0,-.22,-.44,.18,.95,.22);
   return o.done();
 };
 S.tracer=(color=0xffcf77)=>new Z().bone(17).col(color,1).mat(2.2).box(0,-.5,0,1,1,1).done();
 (ut.Models = S),
      (ut.BONE = W),
      (ut.hex = gt);
  })((globalThis.WG = globalThis.WG || {}));
