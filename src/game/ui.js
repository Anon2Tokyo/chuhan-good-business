((U)=>{
 const el=id=>document.getElementById(id),all=s=>document.querySelectorAll(s),
 text=(id,v)=>{let e=typeof id==='string'?el(id):id;if(e.textContent!==String(v))e.textContent=v},
 html=(id,v)=>{if(el(id).dataset.v!==v){el(id).innerHTML=v;el(id).dataset.v=v}},
 cash=U.fmt,exact=U.fmtExact,sign=n=>U.fmt(n,true),
 pad=n=>String(n).padStart(2,'0'),side=s=>U.SIDES[s].name,team=['east','west'],keys=['1234','7890'],
 categories=['后勤','武器','防护','火力'],
 emblem='<span class="emblem">'+window.emblem+'</span>',kbd=t=>'<kbd>'+t+'</kbd>',
 upgrades={plating:'shield',engineers:'casualty',service:'cash',wagon:'depotTruck',axle:'motor',bulk:'pallet',tongue:'accord',bonds:'vault',crate:'rack',mason:'bunker',orders:'recall'},
 small=(l,n,t='')=>'<div><small>'+l+'</small><b class="'+t+'">'+n+'</b></div>',
 top=(l)=>'<div class="eyebrow">'+emblem+l+'</div>',
 button=(action,txt,key,cls='primary')=>'<button class="'+cls+'" data-a="'+action+'"><span>'+txt+'</span>'+(key?kbd(key):icon('arrow'))+'</button>',
 trend=n=>n>=0?'pos':'neg',
 shortcut=(key,words)=>'<div>'+kbd(key)+'<span>'+words+'</span></div>',
 change=(g)=>{const list=[];for(let i=0;i<4;i++){let h=g.item(i,g.day+1);if(g.stocked(i)===g.day+1||h.day===g.day+1)list.push(h.name)}return list},
 manual=el('manual');
 let was=false,hover=null;
 function hideHint(){hover=null;el('hint').hidden=true}
 const touch=matchMedia('(pointer: coarse)').matches||navigator.maxTouchPoints>0&&matchMedia('(hover: none)').matches;
 document.documentElement.classList.toggle('touch',touch);
 U.touch=touch;
 const defenseList=(g,k)=>U.DEFENSES.filter(d=>k.base[d.id]).map(d=>{
   const {ammo,capacity}=g.defenseAmmo(k.i,d.id);
   return d.name+' '+ammo+'/'+capacity;
 }).join(' · ')||'暂无防空系统';
 function baseMarket(g,selection){
  const stock=g.defenseStock(),system=stock.find(d=>d.id===selection);
  if(!system)return '<div class="awaiting">'+icon('target')+'<div><b>暂无防空订单</b> 敌方动用炮兵、无人机或战机后，总部才会采购对应反制系统。</div></div>';
  const kind=system.id,sales=g.baseSales,bulk=g.refillQuote();
  const unit=n=>kind==='laser'?'格电池':kind==='ciws'?'发弹药':'枚导弹';
  let open=0;
  const buttons=stock.map(d=>{
    const requests=g.k.map(k=>g.baseQuote(k.i,d.id)).filter(q=>q.unlocked&&q.quantity);
    const n=requests.length,refills=requests.filter(q=>q.restock).length;
    open+=n;
    const label=refills&&refills<n?'安装+补弹':n+(refills?' 笔补弹':' 笔安装');
    return '<button data-system="'+d.id+'" aria-pressed="'+(d.id===kind)+'"><b>'+(d.id==='laser'?'激光防空':d.name)+'</b>'+
      (n?'<span>'+label+'</span>':'<span class="complete">'+icon('check')+' 已满</span>')+'</button>';
  }).join('');
  // Keep the action in place after a sale so a second tap cannot hit another order.
  const done=sales.filter(q=>q.restock),needed=bulk.count>0;
  let refill='';
  if(needed||done.length){
    const gain=needed?bulk.gain:done.reduce((sum,q)=>sum+q.gain,0);
    const title=needed?'补弹 '+bulk.count+' 座阵地 · 成本 '+exact(bulk.totalCost)+' · 售价 '+exact(bulk.bid)+' · 最低启动资金 '+exact(bulk.cost):'所有防空阵地弹药已满';
    const terms=needed?(bulk.reason?'需要 '+cash(bulk.cost):'启动资金 '+cash(bulk.cost)+' · 售价 '+cash(bulk.bid)):'弹药已满';
    refill='<button class="refillAll" data-a="refill" title="'+title+'" '+(bulk.reason||!needed?'disabled':'')+'>'+
      (needed?(bulk.reason?icon('lock'):kbd('A')):icon('check'))+'<span>'+(needed?'一键补弹 · '+bulk.count:'已补弹 · '+done.length)+'<em>'+terms+'</em></span>'+
      '<b title="'+exact(gain,true)+'">'+sign(gain)+'</b></button>';
  }
  const offers=g.k.map(k=>{
    const d=k.i,q=g.baseQuote(d,kind),name=d?'西方':'东方',hp=Math.ceil(k.gate/k.gateMax*100);
    const sale=sales.find(receipt=>receipt.side===d&&receipt.kind===kind);
    const action=q.restock?'补弹':'安装',amount=q.quantity+' '+unit(q.quantity);
    const terms=action+' · '+amount;
    const summary=q.capacity+'/'+q.capacity+' '+unit(q.capacity);
    const status=sale?(sale.restock?'已补弹':'已安装'):q.reason;
    const title=side(d)+' · '+system.name+' · '+(status?status+' · ':'')+
      (sale?summary+' · 利润 '+exact(sale.gain,true):q.unlocked&&q.quantity?terms+' · 成本 '+exact(q.cost)+' · 售价 '+exact(q.bid)+' · 利润 '+exact(q.gain,true):q.unlocked?summary:'');
    const details=sale?'<b>'+sign(sale.gain)+'</b><small class="complete">'+icon('check')+status+'</small><small>'+summary+'</small>':
      (q.reason?'<strong>'+(q.reason==='资金不足'?'需要 '+cash(q.cost):q.reason)+'</strong>':'<b>'+sign(q.gain)+'</b>')+
      (q.unlocked&&q.quantity?'<small>'+terms+'</small><small>成本 '+cash(q.cost)+' · 售价 '+cash(q.bid)+'</small>':q.unlocked?'<small>'+summary+'</small>':'');
    return '<button class="contract '+team[d]+(sale?' receipt':'')+'" data-base="'+kind+'" data-side="'+d+'" aria-label="'+title+'" title="'+title+'" '+(q.reason?'disabled':'')+'>'+
      '<span>'+(q.reason?'':kbd(d?'W':'Q'))+name+' <em>总部 '+hp+'%</em></span>'+details+'</button>';
  }).join('');
  const tabs=stock.length>1?'<div class="systems" role="group" aria-label="防空系统">'+buttons+'</div>':'';
  const progress=sales.length+open?' · 已成交 '+sales.length+'/'+(sales.length+open):' · 弹药已满';
  return '<section class="baseMarket" aria-label="防空订单">'+tabs+refill+
   '<div class="system"><img class="defenseArt" alt="" src="'+window.art['defense-'+kind]+'">'+
   '<div><small role="status">防空订单'+progress+'</small><h3>'+system.name+'</h3><p>'+system.text.replace('AC-130','AC‑130')+'</p></div></div>'+
   '<div class="buyers">'+offers+'</div></section>';
 }
 function help(){
  if(manual.open)return manual.close();
  const game=U.game,g=game.sim;
  was=game.mode==='play'&&!game.paused&&g.phase==='war';if(was)UI.act.pause('manual');
  manual.innerHTML='<button id="exitHelp" class="x" aria-label="关闭手册">'+icon('close')+'</button>'+top('现代战争')+
  '<h2>野战手册</h2><p>尽可能多地向双方军队供货，坚持更多天数。每天持续 45 秒。价格单位为百万(M)、十亿(B)和万亿(T)。领先方出价更高，务必在任意一方总部沦陷前及时给弱势方输血。你的分数即累计总利润。</p>'+
  '<div class="manualgrid"><div><h3>发车与结算</h3><p>发车时先垫付进货成本，按钮大字显示送达后的净利润。'+(touch?'':'下方小字为买方出价。')+'金框代表高溢价急单。短期重复卖同一货会压低需求。卡车返厂停稳后即可再派。被交火击毁的卡车 5 秒后补发，未送达货物报废。</p>'+
  '<h3>控线技巧</h3><p>后勤补兵员，武器提伤害，外骨骼加防护，火力支援克坦克。遭遇停招危机时，送一车后勤即可立刻恢复。同时攻击总部的步兵人数有限，但坦克可无视上限并碾压沿途步兵。第 4 天起每批武器附带 2 具一次性反坦克发射器。残骸会挡住直射火力。发射阵地被毁后 9 秒重建，近防炮需 12 秒。</p>'+
  '<h3>四类补给</h3><p>四个槽位随天数自动升级。火力支援从迫击炮一路进化到海马斯、无人机蜂群与武装直升机。只要有空闲卡车随时可发。在途卡车保留发车时的货物与报价，旧装备仍可与新装备协同作战。</p>'+
  '<h3>防空军火生意</h3><p>只有当敌方动用对应武器后，总部才会采购防空反制：炮兵解锁近防炮，火箭弹解锁铁穹，无人机解锁激光防空，作战飞机解锁爱国者。AC-130 可释放诱饵弹偏转爱国者导弹。</p>'+
  '<p>选择系统后可卖给东方、西方或双方。休整期资金充足时可全部成交。先垫成本、立刻收款，大字为净利润。防空弹药有限，可在「库存」查看余量。「一键补弹」按从便宜到贵的顺序自动滚雪球补满双方已有阵地。</p>'+
  '<h3>仓库升级</h3><p>每轮休整期最多购买 1 项永久升级，涵盖车队规模、利润加成与总部生存。伪造撤军为一次性消耗品。在「库存」中可查看双方防空与已购升级。</p>'+
  '<h3>战间战略指令</h3><p>第 3 天后可选 1 项战略指令（再次点击可取消），开战时扣费。双方总部、车队与在途货物均会保留。核弹清场消耗 10% 现金（最低 1.4B），清空双方军队与库存，并造成 15 秒辐射尘（每秒扣 4 生命；第 11 天后送后勤可洗消，密封装甲减至 1 点/秒）。</p>'+
  '<p>EMP 脉冲消耗 5% 现金（最低 700M），摧毁双方已部署的机甲、坦克、无人机与战机，电子瘫痪 8 秒，步兵保留。使用后 EMP 冷却 1 天，核弹冷却 2 天。</p>'+
  '<h3>机械化支援</h3><p>第 11 天起，防护补给会附带机器人/机甲单位。每方最多部署 2 台，再发货将整修升级较弱的一台。第 13 天起后勤补给可维修机甲。</p>'+
  '<h3>暗中操控</h3><p>伪造撤军可逼退领先方。每送 1 批电子联网装备，买方依赖度 +25%。每天可远程锁机 1 次：扣除对方 50% 依赖度，但对方当日剩余时间出价下调 25%。</p>'+
  '<p>依赖度 25%：电子设备与近防炮瘫痪 5 秒；50%：地面载具与重火力停摆 8 秒（飞机仅盘旋不开火）；75%：步兵停滞 10 秒；100%：全军停战停招 15 秒。</p></div>'+
  (touch?'<div><h3>触控操作</h3><p>点击东方或西方利润按钮即可发车，点击货物查看详情。双指捏合缩放，拖动平移，双指旋转。点击仓库图标可收起面板。</p></div>':'<div class="shortcuts"><h3>快捷键</h3>'+[
  ['1 2 3 4','向东方联盟发货'],['7 8 9 0','向西方协约发货'],['5 6','回复无线电来电'],['F','伪造撤军'],['Z X','锁机东方 / 西方'],['H','全局视角'],['V','隐藏/显示仓库'],['Space','聚焦前线'],['WASD / ↑↓←→','平移地图'],['Q E','旋转视角'],['P / Esc','暂停 / 继续'],['G / M','画质 / 静音'],['1 2 3','休整期购买升级'],['← →','切换防空系统'],['Q W','向东方/西方售防空'],['A','一键补弹所有防空'],['N / E','核弹清场 / EMP 脉冲'],['Enter','开始 / 进入下一天'],['R','失败后重开'],['?','野战手册']].map(r=>shortcut(...r)).join('')+
  '<p>左键拖动平移，滚轮缩放，右键拖动旋转视角。</p></div>')+'</div>'+
  '<h3>16 天补给科技表</h3><div class="tableScroll"><table><tr><th>天数</th>'+categories.map(t=>'<th>'+t+'</th>').join('')+'</tr>'+
  Array.from({length:U.lastTechDay},(_,k)=>'<tr class="'+(g.day===k+1?'today':'')+'"><td>'+(k+1)+'</td>'+categories.map((c,i)=>'<td>'+(g.stocked(i)>k+1?'—':g.item(i,k+1).name)+'</td>').join('')+'</tr>').join('')+
  '</table></div>'+
  (U.stats.available?'<h3>Play stats</h3>'+
   '<p>To help tune difficulty, the game shares page loads and play stats with PostHog in the US by default. Stats include the game version, control type, campaign starts, first dispatches and deliveries, purchases, upgrades, active battle time, pauses, days reached and how campaigns end. The game also reports when you hide or leave the page. Each campaign gets a new random ID. There are no session recordings. PostHog receives routine connection details such as your IP address when a request arrives.</p>'+
   '<p>By default, the game saves no tracking ID on your device. Turn on <b>Count return visits</b> on the title screen to link future campaigns with a random browser ID for 30 days. Turn it off to clear that ID. Turn off <b>Share play stats</b> to stop future reports and clear the ID. These controls do not erase reports already sent.</p>':'')+
  '<button class="secondary" id="manualDone" style="margin-top:20px">关闭手册</button>';
  el('manualDone').onclick=()=>manual.close();
  el('exitHelp').onclick=()=>manual.close();manual.showModal();manual.scrollTop=0;
 }
 manual.onclose=()=>{if(was&&U.game.paused&&!document.hidden)UI.act.pause();was=false};
 const UI=U.UI={
  ticker:new U.Ticker(o=>{el('newsArea').className=o?'show '+o.kind:'';if(o)text('news',o.text)}),
  news(...a){this.ticker.say(...a)},help,
  recallBlock(g){
   if(!g.orders)return '伪造撤军次数已用完。';
   if(g.is('inspection'))return '今日电台核验，禁用伪造撤军。';
   if(g.k[g.lead>=0?0:1].rout)return '领先方正在撤退中。';
   return '';
  },
  fullscreen(){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch(()=>{})}catch{}},
  settings(muted,gfx,paused){
   for(const e of all('#bMute,[data-a="mute"]')){e.innerHTML=icon(muted?'mute':'sound');e.title=(muted?'开启':'静音')+'音效'+(touch?'':' (M)');e.ariaLabel=e.title}
   for(const e of all('#bGfx,[data-a="gfx"]')){e.innerHTML=icon('speed')+'<span>'+gfx+'</span>';e.title='画质 · '+gfx+(touch?'':' (G)');e.ariaLabel=e.title}
   el('bPause').innerHTML=icon(paused?'play':'pause');
   el('bPause').ariaLabel=paused?'继续':'暂停';
   this.prefs=[muted,gfx,paused]
  },
  toggleDepot(){
   hideHint();
   const hidden=document.body.classList.toggle('scout');
   el('depotToggle').ariaExpanded=String(!hidden);
   U.game.R.resize();
  },
  init(){
   el('badge').innerHTML=emblem;
   if(touch)for(const node of all('[title]'))node.title=node.title.replace(/ \([A-Za-z?]+\)$/,'');
   this.btn=[[],[]];
   el('depotToggle').onclick=()=>this.toggleDepot();
   for(const [id,k] of [['closer',.71],['farther',1.41]])el(id).onclick=()=>{
    const cam=U.game.R.cam;cam.tdist=U.clamp(cam.tdist*k,15,145);
   };
   el('goods').innerHTML=categories.map((cat,i)=>'<article id="g'+i+'"><div class="cargo"><small>'+cat+'</small><h3></h3><span class="cost"></span><img alt=""></div><div class="split">'+[0,1].map(d=>'<button class="sell '+team[d]+'" id="sell'+d+i+'">'+kbd(keys[d][i])+'<span><b></b><small></small></span><i></i></button>').join('')+'</div></article>').join('');
   for(let d=0;d<2;d++){
    for(let i=0;i<4;i++){
     let b=this.btn[d][i]=el('sell'+d+i);b.onclick=()=>this.act.send(d,i)
    }
    el('z'+d).onclick=()=>this.act.brick(d);
   }
   for(const [id,action] of Object.entries({bPause:'pause',bMute:'mute',bGfx:'gfx',homeView:'overview',frontView:'focus',badge:'help',learn:'help',forge:'forge'}))el(id).onclick=()=>this.act[action]();
   el('la').onclick=()=>this.act.answer(0);el('lb').onclick=()=>this.act.answer(1);
   document.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;hover=e.target.closest('[data-tip]');if(hover)this.showHint();else hideHint()});
   document.addEventListener('pointerdown',e=>{
    hideHint();
    if(e.pointerType==='mouse')return;
    const tile=e.target.closest('.cargo');
    if(tile){hover=tile;this.showHint();setTimeout(()=>{if(hover===tile)hideHint()},3300)}
   });
   document.addEventListener('click',e=>{if(e.target.closest('button')&&e.detail)document.activeElement.blur()});
   el('screen').addEventListener('click',e=>{const a=e.target.closest('button');if(a?.dataset.a==='fullscreen')e.preventDefault()});
   window.addEventListener('blur',hideHint);
  },
  showHint(){
   if(!hover||!hover.isConnected||!el('screen').hidden)return hideHint();
   let box=el('hint'),r=hover.getBoundingClientRect();
   text(box,hover.dataset.tip);box.hidden=false;
   box.style.left=Math.max(6,Math.min(innerWidth-box.offsetWidth-6,r.left+(r.width-box.offsetWidth)*.5))+'px';
   box.style.top=Math.max(5,r.top-box.offsetHeight-9)+'px';
   if(innerWidth>800&&innerHeight>540&&el('market').contains(hover)){
    box.style.left=(el('market').getBoundingClientRect().left-box.offsetWidth-10)+'px';
    box.style.top=Math.max(6,Math.min(innerHeight-box.offsetHeight-8,r.y+r.height*.5-box.offsetHeight*.5))+'px';
   }
  },
  press(d,i){this.flash('sell'+d+i,'hit')},
  flash(id,kind){const node=el(id);node.classList.add(kind);setTimeout(()=>node.classList.remove(kind),210)},
  float(x,y,w,loss,bonus){
   if(!Number.isFinite(x+y))return;
   let e=document.createElement('div');e.className=loss?'negative':'';e.style.left=x+'px';e.style.top=y+'px';e.textContent=w;
   if(bonus){let note=document.createElement('small');note.textContent=bonus;e.append(note)}
   const layer=el('floats');
   for(const prev of layer.children){
    if(Math.abs(parseFloat(prev.style.left)-x)>220)continue;
    prev.lift=(prev.lift||0)+(innerWidth<691?24:52);
    prev.style.translate='0 -'+prev.lift+'px';
   }
   layer.append(e);setTimeout(()=>e.remove(),1850)
  },
  damage(g,r,alpha){
   const layer=el('durability');
   let count=0;
   const place=(side,x,y,z,ratio,offline=false,status='')=>{
    if((ratio>=1&&!offline&&!status)||!(ratio>0))return;
    const m=r.cam.vp;
    if(m[3]*x+m[7]*y+m[11]*z+m[15]<1)return;
    const [sx,sy]=r.screen(x,y,z);
    if(sx<0||sy<0||sx>innerWidth||sy>innerHeight)return;
    let e=layer.children[count++];
    if(!e){e=document.createElement('i');e.innerHTML='<u></u>'+icon('outage')+'<b></b>';layer.append(e)}
    e.hidden=false;
    text(e.lastChild,offline?'':status);
    e.style.transform='translate3d('+Math.round(sx-15)+'px,'+Math.round(sy-5)+'px,0)';
    e.className=team[side]+(offline?' stalled':'')+(ratio>=1?' full':'');
    e.firstChild.style.transform='scaleX('+ratio+')';
   };
   for(const k of g.k){
    const tank=k.ram;
    if(tank)place(k.i,tank.px+(tank.x-tank.px)*alpha,U.World.height(tank.x,tank.z)+3.3,tank.z,tank.hp/tank.max,g.disabled(k.i,2));
    for(const m of g.mechs)if(m.s===k.i&&!m.dead)
      place(k.i,m.px+(m.x-m.px)*alpha,U.World.height(m.x,m.z)+U.mechTop(m.tier),m.z,m.hp/m.max,g.offline(m.s));
    if(g.disabled(k.i,3)){
      // One movement warning per visible squad, capped to keep the fight readable.
      let shown=0;
      for(const u of g.men)if(u.s===k.i&&u.flag&&!u.dead&&shown<5){
        place(k.i,u.x,U.World.height(u.x,u.z)+2.6,u.z,1,true);shown++;
      }
    }
    for(const a of Object.values(k.hardware)){
     const offline=a.key==='launcher'?g.disabled(k.i,2):a.key==='ciws'||['jet','gunship','quad','ac130','carrier'].includes(a.kind)?g.offline(k.i):g.disabled(k.i,2);
     const status=a.key==='quad'&&a.cloaked?'隐身中':'';
     if(a.dead||a.hp>=a.max&&!offline&&!status)continue;
     const lag=(1-alpha)*U.TUNE.STEP;
     const pos=k.air[a.key]>0?U.airPose(a.kind,k.i,U.airTime(k,a.kind,lag)):a;
     place(k.i,pos.x,pos.y+(a.air?2.12:2.35),pos.z,a.hp/a.max,offline,status);
    }
   }
   for(;count<layer.children.length;count++){
    const e=layer.children[count];
    if(!e.hidden){e.hidden=true;e.className='';text(e.lastChild,'')}
   }
  },
  update(g,dt,best){
   this.ticker.step(dt);this.t=(this.t||0)-dt;if(this.t>0)return;this.t=.084;
   text('gold',cash(g.purse));text('profit',cash(g.profit));el('profit').className=trend(g.profit);
   el('gold').title=exact(g.purse);el('profit').title=exact(g.profit);
   text('best','最佳 '+cash(best));text('dayn','第 '+pad(g.day)+' 天');text('clock','0:'+pad(Math.max(0,Math.ceil(U.TUNE.DAY-g.clock))));
   el('time').style.setProperty('--left',(100*(1-g.clock/U.TUNE.DAY))+'%');
   el('cond').hidden=!g.cond;if(g.cond){text('cond',g.cond.name+' · '+g.cond.brief)}
   const cut=g.k.find(k=>k.freeze>0),failure=el('failure'),hazard=el('hazard');
   failure.hidden=!cut;
   if(cut){
    const tier=cut.brickTier;
    const angry=['','你们把瞄准系统烧了！','载具全趴窝了！赶紧修！','动不了了！你卖的什么破烂？','全军瘫痪！你得负责！'];
    const fault=['','电子设备瘫痪','载具停摆','全军定身','全军停战停招'];
    failure.className=team[cut.i];
    html('failure',icon('rage')+'<span><b>'+U.SIDES[cut.i].king+' · '+fault[tier]+' · '+Math.ceil(cut.freeze)+'s</b>“'+angry[tier]+'”</span>');
   }
   hazard.hidden=!(g.fallout||g.emp);
   if(!hazard.hidden){
    const protectedSides=g.k.filter(k=>k.decon>0).map(k=>(k.i?'西方':'东方')+'免疫 '+Math.ceil(k.decon)+'s');
    text('hazard',g.emp?'EMP · 双方电子瘫痪 '+Math.ceil(g.emp)+'s':'核辐射尘 '+Math.ceil(g.fallout)+'s · 步兵每秒 −4 生命'+(protectedSides.length?' · '+protectedSides.join(' · '):''));
   }
   const pos=Math.min(100,Math.max(0,50+49*g.lead))+'%';
   el('terr').style.width=pos;el('cursor').style.left=pos;
   const block=this.recallBlock(g);
   text('orders','×'+g.orders);el('forge').classList.toggle('off',!!block);
   el('forge').dataset.tip=block||'迫使领先方撤退 '+g.fooled().toFixed(1)+' 秒。重复使用效果会衰减。';
   const ready=g.wagons.filter(x=>x.state==='idle').length;
   text('wagons',ready+'/'+g.wagons.length+' 待命');
   if(this.fleet!==g.wagons.length){this.fleet=g.wagons.length;el('trucks').innerHTML=g.wagons.map(()=>'<i>'+icon('truck')+'<u></u></i>').join('')}
   g.wagons.forEach((w,i)=>{let e=el('trucks').children[i];e.className=w.state==='idle'?'ready':team[w.side]+' '+w.state;
   e.children[1].style.transform='scaleX('+(w.state==='idle'?0:w.t)+')';
   e.dataset.tip=w.state==='repair'?'卡车损毁 · '+Math.ceil(w.repair)+' 秒后补充':w.state==='idle'?'卡车 '+(i+1)+' 待命中':w.state==='back'?'返厂途中':(w.trip&&!w.trip.started?'排队中 · ':'')+(w.load?.name||'特殊货物')+' → '+side(w.side)+' · '+cash(w.price)});
   text('brickStatus',g.usedBrick?'已使用':'1 次/天');
   for(let d=0;d<2;d++){
    const k=g.k[d],gun=k.ciws,hp=Math.max(0,Math.ceil(k.gate/k.gateMax*100));
    text('men'+d,k.alive);text('gate'+d,'总部 '+hp+'%');el('gate'+d).classList.toggle('warn',hp<45);
    el('gate'+d).title=Math.ceil(k.gate)+'/'+Math.ceil(k.gateMax)+' HP · '+defenseList(g,k);
    const down=k.hardware.ciws?.dead?['近防炮',k.hardware.ciws]:k.hardware.launcher.dead?['发射阵地',k.hardware.launcher]:null;
    const highAir=g.k[1-d].air.ac130>0;
    const dry=U.DEFENSES.find(a=>k.base[a.id]&&!g.defenseAmmo(d,a.id).ammo);
    const covered=k.base.patriot&&g.defenseAmmo(d,'patriot').ammo;
    // Time-sensitive warnings need the status line even while bids are reduced.
    const mood=g.emp?'EMP '+Math.ceil(g.emp)+'s':
      k.freeze>0?'瘫痪 '+Math.ceil(k.freeze)+'s':
      k.plague>0?'停招 '+Math.ceil(k.plague)+'s':
      highAir?(covered?'爱国者锁定':'空袭来袭'):
      down?down[0]+' ↓ '+Math.ceil(down[1].rebuild)+'s':
      dry?({ciws:'近防炮',dome:'铁穹',laser:'激光',patriot:'爱国者'})[dry.id]+'空弹':
      k.rout>0?'撤退 '+Math.ceil(k.rout)+'s':k.ram?'破门坦克':k.rally>0?'士气大振':
      gun.reload>0?'装填 '+Math.ceil(gun.reload)+'s':k.penalty?'出价 −25%':'';
    text('mood'+d,mood);
    el('mood'+d).classList.toggle('warn',!!(g.emp||k.freeze||k.plague||highAir&&!covered||dry||down||k.ram||k.rout));
    el('mood'+d).closest('.side').classList.toggle('angry',k.penalty>0);
    const b=el('z'+d),why=g.brickReason(d),info=g.brickInfo(d);
    b.classList.toggle('off',!!why);
    text(b.lastElementChild,k.freeze>0?Math.ceil(k.freeze)+'s':k.dependency+'%');
    b.dataset.tip=(d?'西方':'东方')+' · '+(why||'瘫痪对方设备 '+info.seconds+' 秒，当日出价降低 25%。');
    b.ariaLabel='锁机'+side(d)+'。'+b.dataset.tip;
    let ram=el('ram'+d);ram.hidden=!k.ram;if(k.ram)ram.style.left=(50+k.ram.x*1.08)+'%';
   }
   for(let i=0;i<4;i++){
    const item=g.item(i),a=el('g'+i),on=g.unlocked(i),cost=g.cost(i);
    a.classList.toggle('locked',!on);
    const [cat,h,desc,img]=a.firstChild.children;
    if(img.dataset.key!==item.art){img.src=window.art[item.art];img.dataset.key=item.art}
    text(cat,categories[i]);
    text(h,item.name.length<=(innerWidth<360?15:17)?item.name:item.label);
    text(desc,on?cash(cost)+(item.electronic?' · 联网':''):'第 '+g.stocked(i)+' 天解锁');
    a.firstChild.dataset.tip=item.name+' · '+item.detail+(item.electronic?' 增加 25% 电子依赖度。':'')+(on?' 成本 '+exact(cost)+'。':'');
    for(let d=0;d<2;d++){
     const b=this.btn[d][i],bid=g.price(d,i),margin=bid-cost,bonus=g.want?.side===d&&g.want.good===i,why=g.why(d,i);
     b.classList.toggle('off',!!why);b.classList.toggle('loss',margin<0);b.classList.toggle('wanted',bonus);
     b.classList.toggle('teach',!!(this.teach&&i===0&&g.time<14&&g.stats.sold===0&&ready===g.wagons.length));
     text(b.children[1].firstChild,on?sign(margin):'—');text(b.children[1].lastChild,touch?(d?'西方':'东方'):on?(g.glut(d,i)<.8?'囤货 ':'出价 ')+cash(bid):'');
     if(bonus)b.lastChild.style.transform='scaleX('+g.want.t/g.want.max+')';
     b.dataset.tip=(why?why+' · ':'')+side(d)+(on?' 出价 '+exact(bid)+' 收购'+item.name+'，净赚 '+exact(margin,true)+'。':'')+(bonus?' 优先急单！':'')+(g.k[d].penalty?' 买家震怒，今日出价 −25%。':'');
     b.ariaLabel='向'+side(d)+'出售'+item.name+(touch?'':' ('+keys[d][i]+')')+'。'+b.dataset.tip;
    }
   }
   if(this.teach&&g.stats.sold>0){this.act.taught();this.teach=null}
   text('guide',g.want?(g.want.side?'西方':'东方')+'急需'+(g.want.good===3?'火力支援':g.item(g.want.good).label)+' · '+Math.ceil(g.want.t)+'s':!ready?'全军出动':'');
   const r=g.letter;el('letter').hidden=!r;
   if(r){text('lfrom',r.from);text('ltext',r.text);text('lhint',r.hint||'');text(el('la').lastElementChild,r.a);text(el('lb').lastElementChild,r.b);text('countdown',Math.ceil(r.t)+'s');el('lt').style.transform='scaleX('+r.t/r.max+')'}
   const deals=g.deals().join('  ·  ');el('pact').hidden=!deals||!!r;if(deals)text('pact',deals);
   if(hover)this.showHint()
  },
  show(content){
   hideHint();
   const screen=el('screen');
   el('hud').inert=true;
   screen.hidden=false;
   screen.innerHTML=content;
   screen.scrollTop=0;
   // Keep Enter available for the default action until the player tabs to a button.
   screen.focus({preventScroll:true});
   this.shownAt=performance.now();
   if(this.prefs)this.settings(...this.prefs)
  },
  hide(){
   el('screen').hidden=true;
   el('screen').innerHTML='';
   el('hud').inert=false;
   this.t=0;
   hideHint()
  },
  settled(){return performance.now()-this.shownAt>230},
  utility(){return '<div class="utility"><button data-a="mute" title="音效 (M)"></button><button data-a="gfx" title="画质 (G)"></button>'+(document.fullscreenEnabled?'<button data-a="fullscreen" title="全屏">'+icon('full')+'</button>':'')+'</div>'},
  title(best){
   this.show('<div class="cover"></div><div id="dust"></div>'+this.utility()+'<div class="titleGroup">'+
    '<div class="brandlock"><div class="edition">'+emblem+'<span>现代战争</span></div>'+
    '<h1><span>战争是门</span><b>好生意</b></h1></div>'+
    '<p>同时补给交战双方，坐收军火暴利。<br>无论哪边赢了，你都得关门大吉。</p>'+
    '<div class="actions">'+button('start','开始行动','Enter')+button('help','野战手册','?','secondary')+'</div>'+
    (U.stats.available?'<div class="playStats" role="group" aria-label="Play stats">'+
     '<label><input type="checkbox" id="shareStats"><span>Share play stats<small>Views &amp; gameplay</small></span></label>'+
     '<label><input type="checkbox" id="returnStats"><span>Count return visits<small>30-day browser ID</small></span></label></div>':'')+
    (best>0?'<div class="record">'+icon('star')+' 历史最高利润 <b>'+cash(best)+'</b> · '+U.rank(best).name+'</div>':'')+'</div>');
    const share=el('shareStats'),returning=el('returnStats');
    if(share){
      const sync=()=>{
        share.checked=U.stats.allowed;
        returning.disabled=!share.checked;
        returning.checked=share.checked&&U.stats.remember;
      };
      sync();
      share.onchange=()=>{U.stats.setAllowed(share.checked);sync()};
      returning.onchange=()=>{U.stats.setRemember(returning.checked);sync()};
    }
    el('dust').innerHTML=Array.from({length:33},(_,i)=>'<i style="left:'+(20+Math.random()*80)+'%;animation-delay:-'+Math.random()*14+'s;animation-duration:'+(6+Math.random()*12)+'s"></i>').join('');
  },
  pause(g){
    this.show('<div class="page pause">'+top('第 '+pad(g.day)+' 天')+'<h2>已暂停</h2><p><b>'+g.cause.name+'</b> · '+g.cause.text+'</p><div class="nums">'+small('可用资金',cash(g.purse))+small('累计利润',cash(g.profit))+small('送达车次',g.stats.sold)+'</div><div class="actions">'+button('pause','继续','P')+button('help','野战手册','?','secondary')+'</div>'+this.utility()+'<button class="quiet" id="retire">结束本局</button></div>');
    const retire=el('retire');retire.onclick=e=>{if(retire.dataset.a)return;e.stopPropagation();retire.textContent='确认结束并返回主菜单';retire.dataset.a='retire'}
  },
  cycle(n){
   const g=U.game.sim,list=g.defenseStock(),i=list.findIndex(d=>d.id===this.system);
   if(list.length>1)this.selectSystem(list[(i+n+list.length)%list.length].id);
  },
  selectSystem(kind,restoreFocus=false){
   const g=U.game.sim;
   if(g.phase!=='dawn'||!g.defenseStock().some(d=>d.id===kind))return;
   const time=this.shownAt;
   this.system=kind;
   this.dawn(g);
   this.shownAt=time;
   if(restoreFocus&&!touch)el('screen').querySelector('[data-system][aria-pressed=true]')?.focus({preventScroll:true});
  },
  dawn(g){
   const redraw=el('screen').querySelector('.shop'),scroll=redraw?el('screen').scrollTop:0;
   const budget=g.purse-(g.operation?.cost||0);
   const chosen=g.offers.find(o=>o.sold),newItems=change(g);
   if(!redraw||!g.defenseStock().some(s=>s.id===this.system))this.system=g.suggestedDefense();
   const heading='<div class="shopHeading"><div class="shopTitle">'+emblem+'<div><div class="eyebrow">第 '+pad(g.day)+' 天结束</div><h2>战间休整</h2></div></div>'+
     '<div class="wallet"><small>'+(g.operation?'扣除指令后':'可用资金')+'</small><b title="'+exact(budget)+'">'+cash(budget)+'</b></div></div>';
   const report='<div class="daily"><span>今日利润 <b class="'+trend(g.today.profit)+'">'+sign(g.today.profit)+'</b></span><span>送达 '+g.today.sold+' 车</span><span>阵亡 '+g.today.dead+' 人</span></div>';
   const choices=g.offers.map((o,i)=>{
     const u=U.UPGRADES.find(x=>x.id===o.id),c=o.paid||g.upCost(o.id),ok=budget-c>=g.breadMin()+4;
     const state=o.sold?'owned':chosen?'passed':ok?'buyable':'limited';
     const status=o.sold?'已购买':chosen?'已放弃':cash(c);
     return '<button data-buy="'+o.id+'" class="offer '+state+'" '+(chosen?'disabled':'')+'>'+
      '<div class="art"><img src="'+window.art['upgrade-'+o.id]+'" alt="">'+(chosen?'':kbd(i+1))+'</div>'+
      '<div class="cardname">'+icon(upgrades[o.id])+'<h3>'+u.name+'</h3></div><p>'+u.text+'</p>'+
      '<strong title="'+exact(c)+'">'+status+(chosen&&!o.sold?'':icon(o.sold?'check':ok?'plus':'lock'))+'</strong></button>'
   }).join('');
   const inventory=id=>id==='orders'?g.orders:g.upg[id];
   const held=U.UPGRADES.filter(u=>inventory(u.id)).map(u=>'<li>'+icon(upgrades[u.id])+u.name+' × '+inventory(u.id)+'</li>').join('');
   const intel='<details class="intel"><summary>库存</summary><div><ul>'+(held||'<li>暂无升级</li>')+'</ul>'+
     g.k.map(k=>'<p><b>'+(k.i?'西方':'东方')+'总部</b> '+defenseList(g,k)+'</p>').join('')+'</div></details>';
   const brief='<div class="brief">'+(newItems.length?'<p><b>新货上架</b> '+newItems.join(' · ')+'</p>':'')+
     (g.day===3?'<p>武器补给现已附带一次性反坦克发射器。</p>':'')+
     (g.tomorrow?'<p><b>'+g.tomorrow.name+'</b> '+g.tomorrow.brief+'</p>':'')+'</div>';
   const orders=g.day<3?'':g.day<g.operationReady?
     '<div class="recharge">'+icon('timer')+' 战略指令将于第 '+pad(g.operationReady)+' 天后重新就绪'+'</div>':
     '<section class="fieldOrders" aria-label="可选战略指令">'+['nuke','emp'].map(kind=>{
      const q=g.operationQuote(kind),armed=g.operation?.kind===kind,nuke=kind==='nuke';
      const desc=nuke?'清空战场，辐射尘持续 15 秒。':'摧毁双方机械化单位，电子瘫痪 8 秒。';
      return '<button class="order '+kind+'" aria-pressed="'+armed+'" data-order="'+kind+'" title="'+(q.reason||exact(q.cost))+'">'+
       icon(nuke?'nuclear':'pulse')+'<span><b>'+q.name+' <em>'+(armed?'已预订':cash(q.cost))+'</em></b>'+
       '<span>'+desc+'</span></span>'+(q.reason?icon('lock'):kbd(nuke?'N':'E'))+'</button>'
     }).join('')+'</section>';
   const status=g.operation?'已预订'+g.operation.name+' · 预留 '+cash(g.operation.cost)+'，再次点击可取消。':'';
   this.show('<div class="page shop'+(redraw?' refresh':'')+'">'+heading+report+baseMarket(g,this.system)+
    '<div class="perkHead"><h3>'+(chosen?'已购买升级':'选择 1 项升级')+'</h3>'+intel+'</div><div class="offers">'+choices+'</div>'+
    '<div id="denial" role="status">'+status+'</div>'+orders+
    '<div class="outlook">'+brief+button('next',(g.operation?'确认并开始第 ':'开始第 ')+pad(g.day+1)+' 天','Enter')+'</div></div>');
   // Extend the colors of narrow art into the surround without zooming the picture.
   for(const image of all('.offer .art img'))image.parentElement.style.setProperty('--scene','url("'+image.src+'")');
   if(redraw)el('screen').scrollTop=scroll;
  },
  over(g,best,record,war){
   const broke=g.winner<0,n=g.lostControl(),rank=U.rank(g.profit),k=g.stats;
   const story=broke?'可用资金与应急信贷已耗尽。记得留足下一辆卡车的本钱。':side(g.winner)+'攻破了'+side(1-g.winner)+'的总部。战争结束了，双方的军火合同也随之终止。';
   const tip=n?'战线在第 '+n.day+' 天失衡。此后你向胜方运送了 '+n.won+' 车，向败方运送了 '+n.lost+' 车。':'最高单笔成交 '+cash(k.bestSale);
   this.show('<div class="page report">'+top(g.cause.name)+'<h2>'+(broke?'资金链断裂':'和平降临了')+'</h2><p>'+story+'</p>'+
   '<div class="nums">'+small('累计利润',cash(g.profit),'amber')+small('坚持天数',g.day)+small('送达车次',k.sold)+small('成功拦截',k.intercepts)+'</div>'+
   (g.history.length>4?U.chart(g,n):'')+
   '<div class="badge">'+icon('star')+'<div><b>'+rank.name+'</b><span>'+(record?'打破最高利润纪录！':('历史最高 '+cash(best)))+' · '+(rank.next?'距离「'+rank.next+'」还差 '+cash(Math.ceil(rank.more)):'已达最高军衔')+'</span></div></div>'+
   '<div class="actions">'+button('start','再来一局','R')+button('home','主菜单','','secondary')+'</div></div>');
   U.bindChart(g,tip);
  }
 };
})(WG);
