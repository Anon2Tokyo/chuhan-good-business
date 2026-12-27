((U)=>{
 const el=id=>document.getElementById(id),all=s=>document.querySelectorAll(s),
 text=(id,v)=>{let e=typeof id==='string'?el(id):id;if(e.textContent!==String(v))e.textContent=v},
 html=(id,v)=>{if(el(id).dataset.v!==v){el(id).innerHTML=v;el(id).dataset.v=v}},
 cash=U.fmt,exact=U.fmtExact,sign=n=>U.fmt(n,true),
 pad=n=>String(n).padStart(2,'0'),side=s=>U.SIDES[s].name,team=['east','west'],keys=['1234','7890'],
 categories=['粮草','兵刃','甲胄','重器'],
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
 }).join(' · ')||'尚未置办城防';
 function baseMarket(g,selection){
  const stock=g.defenseStock(),system=stock.find(d=>d.id===selection);
  if(!system)return '<div class="awaiting">'+icon('target')+'<div><b>暂无城防急单</b> 等对面动用抛石、火箭、火鸢或飞舟，两家大营才会找你买克制器械。</div></div>';
  const kind=system.id,sales=g.baseSales,bulk=g.refillQuote();
  const unit=n=>kind==='laser'?'份火晶':kind==='ciws'?'支弩矢':'支重箭';
  let open=0;
  const buttons=stock.map(d=>{
    const requests=g.k.map(k=>g.baseQuote(k.i,d.id)).filter(q=>q.unlocked&&q.quantity);
    const n=requests.length,refills=requests.filter(q=>q.restock).length;
    open+=n;
    const label=refills&&refills<n?'建台+补箭':n+(refills?' 笔补箭':' 笔筑台');
    return '<button data-system="'+d.id+'" aria-pressed="'+(d.id===kind)+'"><b>'+d.name+'</b>'+
      (n?'<span>'+label+'</span>':'<span class="complete">'+icon('check')+' 箭满</span>')+'</button>';
  }).join('');
  const done=sales.filter(q=>q.restock),needed=bulk.count>0;
  let refill='';
  if(needed||done.length){
    const gain=needed?bulk.gain:done.reduce((sum,q)=>sum+q.gain,0);
    const title=needed?'补足 '+bulk.count+' 座城防 · 本钱 '+exact(bulk.totalCost)+' · 卖价 '+exact(bulk.bid)+' · 最低周转 '+exact(bulk.cost):'两营城防箭矢全满';
    const terms=needed?(bulk.reason?'还需 '+cash(bulk.cost):'周转 '+cash(bulk.cost)+' · 卖价 '+cash(bulk.bid)):'箭矢已满';
    refill='<button class="refillAll" data-a="refill" title="'+title+'" '+(bulk.reason||!needed?'disabled':'')+'>'+
      (needed?(bulk.reason?icon('lock'):kbd('A')):icon('check'))+'<span>'+(needed?'一键补满箭矢 · '+bulk.count:'已补齐 · '+done.length)+'<em>'+terms+'</em></span>'+
      '<b title="'+exact(gain,true)+'">'+sign(gain)+'</b></button>';
  }
  const offers=g.k.map(k=>{
    const d=k.i,q=g.baseQuote(d,kind),name=d?'汉军':'西楚',hp=Math.ceil(k.gate/k.gateMax*100);
    const sale=sales.find(receipt=>receipt.side===d&&receipt.kind===kind);
    const action=q.restock?'补箭':'筑台',amount=q.quantity+' '+unit(q.quantity);
    const terms=action+' · '+amount;
    const summary=q.capacity+'/'+q.capacity+' '+unit(q.capacity);
    const status=sale?(sale.restock?'已补箭':'已筑台'):q.reason;
    const title=side(d)+' · '+system.name+' · '+(status?status+' · ':'')+
      (sale?summary+' · 净赚 '+exact(sale.gain,true):q.unlocked&&q.quantity?terms+' · 本钱 '+exact(q.cost)+' · 卖价 '+exact(q.bid)+' · 净赚 '+exact(q.gain,true):q.unlocked?summary:'');
    const details=sale?'<b>'+sign(sale.gain)+'</b><small class="complete">'+icon('check')+status+'</small><small>'+summary+'</small>':
      (q.reason?'<strong>'+(q.reason==='银钱不够'?'还需 '+cash(q.cost):q.reason)+'</strong>':'<b>'+sign(q.gain)+'</b>')+
      (q.unlocked&&q.quantity?'<small>'+terms+'</small><small>本 '+cash(q.cost)+' · 卖 '+cash(q.bid)+'</small>':q.unlocked?'<small>'+summary+'</small>':'');
    return '<button class="contract '+team[d]+(sale?' receipt':'')+'" data-base="'+kind+'" data-side="'+d+'" aria-label="'+title+'" title="'+title+'" '+(q.reason?'disabled':'')+'>'+
      '<span>'+(q.reason?'':kbd(d?'W':'Q'))+name+' <em>大营 '+hp+'%</em></span>'+details+'</button>';
  }).join('');
  const tabs=stock.length>1?'<div class="systems" role="group" aria-label="城防器械">'+buttons+'</div>':'';
  const progress=sales.length+open?' · 已成交 '+sales.length+'/'+(sales.length+open):' · 箭矢全满';
  return '<section class="baseMarket" aria-label="城防订单">'+tabs+refill+
   '<div class="system"><img class="defenseArt" alt="" src="'+window.art['defense-'+kind]+'">'+
   '<div><small role="status">城防生意'+progress+'</small><h3>'+system.name+'</h3><p>'+system.text+'</p></div></div>'+
   '<div class="buyers">'+offers+'</div></section>';
 }
 function help(){
  if(manual.open)return manual.close();
  const game=U.game,g=game.sim;
  was=game.mode==='play'&&!game.paused&&g.phase==='war';if(was)UI.act.pause('manual');
  manual.innerHTML='<button id="exitHelp" class="x" aria-label="合上账谱">'+icon('close')+'</button>'+top('敖仓商栈')+
  '<h2>商栈账谱</h2><p>西楚与汉军隔鸿沟死磕，你只管两边供货、坐收差价。每日 45 秒，账目按贯、万贯、亿贯结算。谁占上风谁肯掏高价，可一旦哪家大营告破，战争结束、你也跟着关门。赚得越多、撑得越久，名号越响。</p>'+
  '<div class="manualgrid"><div><h3>发车与算账</h3><p>发车先垫本钱，按钮大字是货到营门后的净赚。'+(touch?'':'小字是买方开价。')+'金框代表加急高价单。短时间内猛卖同一样货会砸价。大车回栈停稳就能再发；道上挨流矢散架的车 5 秒后重套，货算白亏。</p>'+
  '<h3>控场门道</h3><p>粮草补兵员，兵刃涨杀伤，甲胄扛伤害，重器专拆攻城冲车。哪家断炊停募，送一车粮草立马缓过来。堵营门的步卒站位有限，可冲车能硬碾过去砸大门。第 4 天起每车兵刃附赠 2 具破车火筒。道上残骸会挡箭；重器土坡被毁 9 秒重修，连发防城弩需 12 秒。</p>'+
  '<h3>四行货目</h3><p>粮草、兵刃、甲胄、重器随天数逐日翻新，一路从青铜戈矛卖到墨家木鸢、天枢巨舰。只要栈里有闲车就能发。在途大车按发车时定好的货与价结算。</p>'+
  '<h3>城防大买卖</h3><p>对面亮出什么杀器，大营才会找你买什么克制：抛石机解锁连发防城弩，火箭解锁八牛巨弩阵，火鸢解锁阳燧镜台，空中飞舟解锁追风重床弩。天枢巨舰会撒烟雾诱饵骗过重床弩。</p>'+
  '<p>休战盘账时只要本钱够，两家的城防单子都能全吃下，先垫本、当场结账。箭矢打光记得「一键补满」，按先便宜后贵的顺序滚着赚。</p>'+
  '<h3>商行秘术与暗招</h3><p>每晚休战可选 1 项长久秘术，也可以在「盘点」里翻看家底。第 3 天后还能提前预订一记狠招：<b>火烧连营</b>（耗 10% 现钱，烧清双方兵马并留 15 秒毒烟）或 <b>墨家总闸</b>（耗 5% 现钱，震瘫两家机关与飞鸢 8 秒）。</p>'+
  '<h3>暗榫与假报</h3><p><b>假传军报</b>能骗占优一方鸣金撤兵。凡带「暗榫」标记的机关货，每卖一批加 25% 暗锁依赖；每天可<b>催动暗锁</b> 1 次（耗对方 50% 依赖，买方气急之下当日压价 25%）：25% 瘫痪瞄具与防城弩 5 秒；50% 锁死重器与战车 8 秒；75% 定住步卒 10 秒；100% 全军停摆 15 秒。</p></div>'+
  (touch?'<div><h3>触屏指法</h3><p>点货目下方的西楚或汉军按钮发车，轻点货名看细则。单指拖屏移动沙盘，双指捏合缩放与旋转。左下木箱按钮可收起货栈。</p></div>':'<div class="shortcuts"><h3>键位一览</h3>'+[
  ['1 2 3 4','给西楚军发货'],['7 8 9 0','给汉王军发货'],['5 6','回绝/接下竹简密信'],['F','假传军报逼退胜方'],['Z X','催动西楚 / 汉军暗锁'],['H','鸿沟全景视角'],['V','收起/展开敖仓货栈'],['Space','盯紧前线交锋'],['WASD / ↑↓←→','平移沙盘'],['Q E','旋转视角'],['P / Esc','暂停 / 继续'],['G / M','画质 / 静音'],['1 2 3','休战选秘术'],['← →','切城防器械'],['Q W','卖西楚 / 汉军城防'],['A','一键补满箭矢'],['N / E','火烧连营 / 墨家总闸'],['Enter','开张 / 次日再战'],['R','败后重开'],['?','翻看账谱']].map(r=>shortcut(...r)).join('')+
  '<p>左键拖移沙盘，滚轮缩放，右键拖转视角。</p></div>')+'</div>'+
  '<h3>十六日货单年表</h3><div class="tableScroll"><table><tr><th>日数</th>'+categories.map(t=>'<th>'+t+'</th>').join('')+'</tr>'+
  Array.from({length:U.lastTechDay},(_,k)=>'<tr class="'+(g.day===k+1?'today':'')+'"><td>第'+(k+1)+'天</td>'+categories.map((c,i)=>'<td>'+(g.stocked(i)>k+1?'—':g.item(i,k+1).name)+'</td>').join('')+'</tr>').join('')+
  '</table></div>'+
  '<button class="secondary" id="manualDone" style="margin-top:20px">合上账谱</button>';
  el('manualDone').onclick=()=>manual.close();
  el('exitHelp').onclick=()=>manual.close();manual.showModal();manual.scrollTop=0;
 }
 manual.onclose=()=>{if(was&&U.game.paused&&!document.hidden)UI.act.pause();was=false};
 const UI=U.UI={
  ticker:new U.Ticker(o=>{el('newsArea').className=o?'show '+o.kind:'';if(o)text('news',o.text)}),
  news(...a){this.ticker.say(...a)},help,
  recallBlock(g){
   if(!g.orders)return '假军报已用光。';
   if(g.is('inspection'))return '今日虎符对勘，假报行不通。';
   if(g.k[g.lead>=0?0:1].rout)return '占优那家正在撤兵。';
   return '';
  },
  fullscreen(){try{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())?.catch(()=>{})}catch{}},
  settings(muted,gfx,paused){
   for(const e of all('#bMute,[data-a="mute"]')){e.innerHTML=icon(muted?'mute':'sound');e.title=(muted?'打开':'关闭')+'声效'+(touch?'':' (M)');e.ariaLabel=e.title}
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
      let shown=0;
      for(const u of g.men)if(u.s===k.i&&u.flag&&!u.dead&&shown<5){
        place(k.i,u.x,U.World.height(u.x,u.z)+2.6,u.z,1,true);shown++;
      }
    }
    for(const a of Object.values(k.hardware)){
     const offline=a.key==='launcher'?g.disabled(k.i,2):a.key==='ciws'||['jet','gunship','quad','ac130','carrier'].includes(a.kind)?g.offline(k.i):g.disabled(k.i,2);
     const status=a.key==='quad'&&a.cloaked?'潜行中':'';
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
   text('best','最高 '+cash(best));text('dayn','第 '+pad(g.day)+' 日');text('clock','0:'+pad(Math.max(0,Math.ceil(U.TUNE.DAY-g.clock))));
   el('time').style.setProperty('--left',(100*(1-g.clock/U.TUNE.DAY))+'%');
   el('cond').hidden=!g.cond;if(g.cond){text('cond',g.cond.name+' · '+g.cond.brief)}
   const cut=g.k.find(k=>k.freeze>0),failure=el('failure'),hazard=el('hazard');
   failure.hidden=!cut;
   if(cut){
    const tier=cut.brickTier;
    const angry=['','你卖的望山准星全歪了！','战车全卡死在道上了！速来修！','甲胄暗榫锁死了！你小子卖的什么黑货？','全军机关罢工！孤饶不了你！'];
    const fault=['','瞄具与防城弩失灵','重器战车停摆','步卒暗锁卡死','全军机关罢工'];
    failure.className=team[cut.i];
    html('failure',icon('rage')+'<span><b>'+U.SIDES[cut.i].king+' · '+fault[tier]+' · '+Math.ceil(cut.freeze)+'s</b>“'+angry[tier]+'”</span>');
   }
   hazard.hidden=!(g.fallout||g.emp);
   if(!hazard.hidden){
    const protectedSides=g.k.filter(k=>k.decon>0).map(k=>(k.i?'汉军':'西楚')+'避烟 '+Math.ceil(k.decon)+'s');
    text('hazard',g.emp?'墨家总闸 · 两军机关瘫痪 '+Math.ceil(g.emp)+'s':'连营焦烟 '+Math.ceil(g.fallout)+'s · 步卒每秒 −4 血'+(protectedSides.length?' · '+protectedSides.join(' · '):''));
   }
   const pos=Math.min(100,Math.max(0,50+49*g.lead))+'%';
   el('terr').style.width=pos;el('cursor').style.left=pos;
   const block=this.recallBlock(g);
   text('orders','×'+g.orders);el('forge').classList.toggle('off',!!block);
   el('forge').dataset.tip=block||'骗占优那家回防 '+g.fooled().toFixed(1)+' 秒。用多了主帅会起疑。';
   const ready=g.wagons.filter(x=>x.state==='idle').length;
   text('wagons',ready+'/'+g.wagons.length+' 候命');
   if(this.fleet!==g.wagons.length){this.fleet=g.wagons.length;el('trucks').innerHTML=g.wagons.map(()=>'<i>'+icon('truck')+'<u></u></i>').join('')}
   g.wagons.forEach((w,i)=>{let e=el('trucks').children[i];e.className=w.state==='idle'?'ready':team[w.side]+' '+w.state;
   e.children[1].style.transform='scaleX('+(w.state==='idle'?0:w.t)+')';
   e.dataset.tip=w.state==='repair'?'大车散架 · '+Math.ceil(w.repair)+' 秒后重套':w.state==='idle'?'辎重车 '+(i+1)+' 候命中':w.state==='back'?'空车返栈':(w.trip&&!w.trip.started?'候道中 · ':'')+(w.load?.name||'仪仗空车')+' → '+side(w.side)+' · '+cash(w.price)});
   text('brickStatus',g.usedBrick?'今日已用':'每日 1 次');
   for(let d=0;d<2;d++){
    const k=g.k[d],gun=k.ciws,hp=Math.max(0,Math.ceil(k.gate/k.gateMax*100));
    text('men'+d,k.alive);text('gate'+d,'大营 '+hp+'%');el('gate'+d).classList.toggle('warn',hp<45);
    el('gate'+d).title=Math.ceil(k.gate)+'/'+Math.ceil(k.gateMax)+' 城防 · '+defenseList(g,k);
    const down=k.hardware.ciws?.dead?['防城弩',k.hardware.ciws]:k.hardware.launcher.dead?['重器土坡',k.hardware.launcher]:null;
    const highAir=g.k[1-d].air.ac130>0;
    const dry=U.DEFENSES.find(a=>k.base[a.id]&&!g.defenseAmmo(d,a.id).ammo);
    const covered=k.base.patriot&&g.defenseAmmo(d,'patriot').ammo;
    const mood=g.emp?'总闸 '+Math.ceil(g.emp)+'s':
      k.freeze>0?'暗锁 '+Math.ceil(k.freeze)+'s':
      k.plague>0?'停募 '+Math.ceil(k.plague)+'s':
      highAir?(covered?'床弩锁定':'巨舰压顶'):
      down?down[0]+' 毁 '+Math.ceil(down[1].rebuild)+'s':
      dry?({ciws:'防城弩',dome:'八牛弩',laser:'阳燧镜',patriot:'追风弩'})[dry.id]+'空箭':
      k.rout>0?'收兵 '+Math.ceil(k.rout)+'s':k.ram?'攻城冲车':k.rally>0?'士气大振':
      gun.reload>0?'上弦 '+Math.ceil(gun.reload)+'s':k.penalty?'压价 −25%':'';
    text('mood'+d,mood);
    el('mood'+d).classList.toggle('warn',!!(g.emp||k.freeze||k.plague||highAir&&!covered||dry||down||k.ram||k.rout));
    el('mood'+d).closest('.side').classList.toggle('angry',k.penalty>0);
    const b=el('z'+d),why=g.brickReason(d),info=g.brickInfo(d);
    b.classList.toggle('off',!!why);
    text(b.lastElementChild,k.freeze>0?Math.ceil(k.freeze)+'s':k.dependency+'%');
    b.dataset.tip=(d?'汉军':'西楚')+' · '+(why||'拉动暗锁卡死对方 '+info.seconds+' 秒，今日买价会掉 25%。');
    b.ariaLabel='催动'+side(d)+'暗锁。'+b.dataset.tip;
    let ram=el('ram'+d);ram.hidden=!k.ram;if(k.ram)ram.style.left=(50+k.ram.x*1.08)+'%';
   }
   for(let i=0;i<4;i++){
    const item=g.item(i),a=el('g'+i),on=g.unlocked(i),cost=g.cost(i);
    a.classList.toggle('locked',!on);
    const [cat,h,desc,img]=a.firstChild.children;
    if(img.dataset.key!==item.art){img.src=window.art[item.art];img.dataset.key=item.art}
    text(cat,categories[i]);
    text(h,item.name.length<=(innerWidth<360?15:17)?item.name:item.label);
    text(desc,on?cash(cost)+(item.electronic?' · 暗榫':''):'第 '+g.stocked(i)+' 天开卖');
    a.firstChild.dataset.tip=item.name+' · '+item.detail+(item.electronic?' 带机关暗榫，+25% 暗锁依赖。':'')+(on?' 进价 '+exact(cost)+'。':'');
    for(let d=0;d<2;d++){
     const b=this.btn[d][i],bid=g.price(d,i),margin=bid-cost,bonus=g.want?.side===d&&g.want.good===i,why=g.why(d,i);
     b.classList.toggle('off',!!why);b.classList.toggle('loss',margin<0);b.classList.toggle('wanted',bonus);
     b.classList.toggle('teach',!!(this.teach&&i===0&&g.time<14&&g.stats.sold===0&&ready===g.wagons.length));
     text(b.children[1].firstChild,on?sign(margin):'—');text(b.children[1].lastChild,touch?(d?'汉军':'西楚'):on?(g.glut(d,i)<.8?'压仓 ':'卖 ')+cash(bid):'');
     if(bonus)b.lastChild.style.transform='scaleX('+g.want.t/g.want.max+')';
     b.dataset.tip=(why?why+' · ':'')+side(d)+(on?' 开价 '+exact(bid)+' 收'+item.name+'，净赚 '+exact(margin,true)+'。':'')+(bonus?' 烽火急单！':'')+(g.k[d].penalty?' 主帅正冒火，今日压价 −25%。':'');
     b.ariaLabel='卖给'+side(d)+item.name+(touch?'':' ('+keys[d][i]+')')+'。'+b.dataset.tip;
    }
   }
   if(this.teach&&g.stats.sold>0){this.act.taught();this.teach=null}
   text('guide',g.want?(g.want.side?'汉军':'西楚')+'急缺'+(g.want.good===3?'重器':g.item(g.want.good).label)+' · '+Math.ceil(g.want.t)+'s':!ready?'车队全出':'');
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
  utility(){return '<div class="utility"><button data-a="mute" title="声效 (M)"></button><button data-a="gfx" title="画质 (G)"></button>'+(document.fullscreenEnabled?'<button data-a="fullscreen" title="全屏">'+icon('full')+'</button>':'')+'</div>'},
  title(best){
   this.show('<div class="cover"></div><div id="dust"></div>'+this.utility()+'<div class="titleGroup">'+
    '<div class="brandlock"><div class="edition">'+emblem+'<span>敖仓军需栈 · 楚汉篇</span></div>'+
    '<h1><span>楚汉争霸</span><b>是门好生意</b></h1></div>'+
    '<p>西楚买甲，汉王赊粮，两头记账，绝不偏帮。<br>无论哪家先赢天下，咱这商栈都得关门。</p>'+
    '<div class="actions">'+button('start','开张做买卖','Enter')+button('help','商栈账谱','?','secondary')+'</div>'+
    (best>0?'<div class="record">'+icon('star')+' 生涯最高净利 <b>'+cash(best)+'</b> · '+U.rank(best).name+'</div>':'')+
    '<div class="complianceNote">适龄提示 12+ · 历史题材策略小游戏 · 无内购充值</div></div>');
   el('dust').innerHTML=Array.from({length:33},(_,i)=>'<i style="left:'+(20+Math.random()*80)+'%;animation-delay:-'+Math.random()*14+'s;animation-duration:'+(6+Math.random()*12)+'s"></i>').join('');
  },
  pause(g){
    this.show('<div class="page pause">'+top('第 '+pad(g.day)+' 日 · 战局暂歇')+'<h2>账房歇脚</h2><p><b>'+g.cause.name+'</b> · '+g.cause.text+'</p><div class="nums">'+small('手头现钱',cash(g.purse))+small('累计净利',cash(g.profit))+small('已交车次',g.stats.sold)+'</div><div class="actions">'+button('pause','接着做买卖','P')+button('help','商栈账谱','?','secondary')+'</div>'+this.utility()+'<button class="quiet" id="retire">收摊散伙</button></div>');
    const retire=el('retire');retire.onclick=e=>{if(retire.dataset.a)return;e.stopPropagation();retire.textContent='确认收摊，退回大门';retire.dataset.a='retire'}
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
  dawn(g,notice=''){
   const redraw=el('screen').querySelector('.shop'),scroll=redraw?el('screen').scrollTop:0;
   const budget=g.purse-(g.operation?.cost||0);
   const chosen=g.offers.find(o=>o.sold),newItems=change(g);
   if(!redraw||!g.defenseStock().some(s=>s.id===this.system))this.system=g.suggestedDefense();
   const heading='<div class="shopHeading"><div class="shopTitle">'+emblem+'<div><div class="eyebrow">第 '+pad(g.day)+' 日日落</div><h2>休战盘账</h2></div></div>'+
     '<div class="wallet"><small>'+(g.operation?'扣除狠招后':'手头现钱')+'</small><b title="'+exact(budget)+'">'+cash(budget)+'</b></div></div>';
   const report='<div class="daily"><span>今日净利 <b class="'+trend(g.today.profit)+'">'+sign(g.today.profit)+'</b></span><span>成交 '+g.today.sold+' 车</span><span>阵亡 '+g.today.dead+' 卒</span></div>';
   const choices=g.offers.map((o,i)=>{
     const u=U.UPGRADES.find(x=>x.id===o.id),c=o.paid||g.upCost(o.id),ok=budget-c>=g.breadMin()+4;
     const state=o.sold?'owned':chosen?'passed':ok?'buyable':'limited';
     const status=o.sold?'已购得':chosen?'已作罢':cash(c);
     return '<button data-buy="'+o.id+'" class="offer '+state+'" '+(chosen?'disabled':'')+'>'+
      '<div class="art"><img src="'+window.art['upgrade-'+o.id]+'" alt="">'+(chosen?'':kbd(i+1))+'</div>'+
      '<div class="cardname">'+icon(upgrades[o.id])+'<h3>'+u.name+'</h3></div><p>'+u.text+'</p>'+
      '<strong title="'+exact(c)+'">'+status+(chosen&&!o.sold?'':icon(o.sold?'check':ok?'plus':'lock'))+'</strong></button>'
   }).join('');
   const inventory=id=>id==='orders'?g.orders:g.upg[id];
   const held=U.UPGRADES.filter(u=>inventory(u.id)).map(u=>'<li>'+icon(upgrades[u.id])+u.name+' × '+inventory(u.id)+'</li>').join('');
   const intel='<details class="intel"><summary>盘点家底</summary><div><ul>'+(held||'<li>尚未置办秘术</li>')+'</ul>'+
     g.k.map(k=>'<p><b>'+(k.i?'汉王大营':'西楚大营')+'</b> '+defenseList(g,k)+'</p>').join('')+'</div></details>';
   const adRerollBtn=!chosen&&!g.dawnAdUsed?
     '<button class="adBtn adInline" data-a="adReroll">'+icon('video')+'<span><b>走朝廷门路</b><em>看广告 · 换批秘术+筹急钱</em></span></button>':'';
   const brief='<div class="brief">'+(newItems.length?'<p><b>明早新货</b> '+newItems.join(' · ')+'</p>':'')+
     (g.day===3?'<p>明日起每车兵刃附赠两具破车火筒。</p>':'')+
     (g.tomorrow?'<p><b>明日天时 · '+g.tomorrow.name+'</b> '+g.tomorrow.brief+'</p>':'')+'</div>';
   const orders=g.day<3?'':g.day<g.operationReady?
     '<div class="recharge">'+icon('timer')+' 狠招尚在筹备，第 '+pad(g.operationReady)+' 日后可用'+'</div>':
     '<section class="fieldOrders" aria-label="休战狠招">'+['nuke','emp'].map(kind=>{
      const q=g.operationQuote(kind),armed=g.operation?.kind===kind,nuke=kind==='nuke';
      const desc=nuke?'一把火烧清前线兵马，焦烟弥漫 15 秒。':'震瘫两家机关兽、冲车与飞鸢 8 秒，步卒照打。';
      return '<button class="order '+kind+'" aria-pressed="'+armed+'" data-order="'+kind+'" title="'+(q.reason||exact(q.cost))+'">'+
       icon(nuke?'nuclear':'pulse')+'<span><b>'+q.name+' <em>'+(armed?'已备妥':cash(q.cost))+'</em></b>'+
       '<span>'+desc+'</span></span>'+(q.reason?icon('lock'):kbd(nuke?'N':'E'))+'</button>'
     }).join('')+'</section>';
   const status=notice||(g.operation?'已备妥「'+g.operation.name+'」· 预留 '+cash(g.operation.cost)+'，再点可撤回。':'');
   this.show('<div class="page shop'+(redraw?' refresh':'')+'">'+heading+report+baseMarket(g,this.system)+
    '<div class="perkHead"><h3>'+(chosen?'今晚秘术已定':'择一商行秘术')+'</h3><div class="perkTools">'+adRerollBtn+intel+'</div></div><div class="offers">'+choices+'</div>'+
    '<div id="denial" role="status"'+(notice?' class="pos"':'')+'>'+status+'</div>'+orders+
    '<div class="outlook">'+brief+button('next',(g.operation?'动用狠招 · 启第 ':'次日开张 · 第 ')+pad(g.day+1)+' 日','Enter')+'</div></div>');
   for(const image of all('.offer .art img'))image.parentElement.style.setProperty('--scene','url("'+image.src+'")');
   if(redraw)el('screen').scrollTop=scroll;
  },
  over(g,best,record,war){
   const broke=g.winner<0,n=g.lostControl(),rank=U.rank(g.profit),k=g.stats;
   const story=broke?'手头现钱与钱庄拆借全赔光了。下回发车可得留足本钱。':side(g.winner)+'攻破了'+side(1-g.winner)+'大营。天下定了，咱两边通吃的军需买卖也就此散伙。';
   const tip=n?'战局在第 '+n.day+' 日倒向一边。打那往后你给胜方送了 '+n.won+' 车，只给败方送了 '+n.lost+' 车。':'单笔最肥一单 '+cash(k.bestSale);
   const canRevive=g.adRevives<1;
   const reviveBtn=canRevive?'<button class="adBtn adRevive" data-a="adRevive">'+icon('video')+'<span><b>重签鸿沟之约 · 救场续战</b><em>看段广告 · '+(broke?'钱庄急筹本金继续做买卖':'抢修大营并急援生力军')+'（本局限一次）</em></span></button>':'';
   this.show('<div class="page report">'+top(g.cause.name)+'<h2>'+(broke?'银钱散尽':'天下太平了')+'</h2><p>'+story+'</p>'+
   '<div class="nums">'+small('累计净利',cash(g.profit),'amber')+small('撑过日数',g.day+' 日')+small('成交车次',k.sold)+small('城防拦截',k.intercepts)+'</div>'+
   (g.history.length>4?U.chart(g,n):'')+
   '<div class="badge">'+icon('star')+'<div><b>'+rank.name+'</b><span>'+(record?'刷新生涯最高净利！':('生涯最高 '+cash(best)))+' · '+(rank.next?'离「'+rank.next+'」还差 '+cash(Math.ceil(rank.more)):'已是楚汉商界顶点')+'</span></div></div>'+
   reviveBtn+
   '<div class="actions">'+button('start','重开一盘','R')+button('home','退回大门','','secondary')+'</div></div>');
   U.bindChart(g,tip);
  }
 };
})(WG);
