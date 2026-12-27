// A short visual downlink. Only the accepted shutdown event starts a pass.
// No ammunition, target selection, timers or randomized simulation state.
(function(WG){
  'use strict';
  const {sin,cos,hypot,atan2,PI,min,max}=Math;
  const {smooth,World}=WG;
  const duration=2.3,feedX=-1.87;
  function satellite(){
    // Mohist Celestial Bronze Herald-Kite (墨家天枢信鸢) passing overhead when triggering secret lock.
    const b=new WG.Models.Builder(),bronze=0xc99a44,wood=0x5c3a22,crimson=0xa63426,gold=0xeec463,sail=0xe4d6b5;
    // Carved bronze-and-timber bird fuselage with hanging brass signal lantern
    b.mat(.14,.42).col(wood).box(feedX,-.18,0,2.1,.42,1.15,.85,.88)
      .col(bronze).box(feedX-.95,-.06,0,.78,.36,.72,.4,.55)
      .col(gold).box(feedX+.95,.05,0,1.2,.18,1.5,.65,.85)
      .col(crimson).box(feedX,.22,0,1.65,.12,.92);
    // Glowing golden lantern core beneath the body
    b.col(0xffcb5c).mat(2.2).box(feedX,-.42,0,.38,.28,.38).mat(.12,.4);
    for(const side of [-1,1]){
      // Ribbed wooden & silk glider wings with crimson Chu-Han trim
      b.at(.75,0,side*1.55,0,side*-.18,0)
        .col(sail).mat(.16,.24).box(0,-.04,0,2.5,.08,2.75,.72,1)
        .col(crimson).box(-.2,.04,0,.45,.04,2.55)
        .col(bronze).box(0,.03,-side*.6,2.3,.06,.12).box(0,.03,side*.6,2.1,.06,.12)
        .at();
      // Wingtip ember talismans
      b.col(0xffb444).mat(2).box(.45,.02,side*2.92,.22,.1,.18).mat(.12,.4);
    }
    return b.done();
  }

  // The same mirrored transform and feed horn used in Models.castle.
  function receiver(side){
    const s=side?-1:1,x=-s*World.CASTLE_X,arm=1.17*1.57;
    return [x-1.74*s+arm*sin(.856)*sin(1.3),World.height(x,0)-.1+7.91+arm*cos(.856),
      s*(-.18+arm*sin(.856)*cos(1.3))];
  }

  function orbit(side,t,cam){
    const s=side?-1:1,f=t/duration,x=s*(f*144-67);
    // Compress altitude to battlefield scale. The satellite passes above
    // the flight paths and never participates in the ground shadow pass.
    const y=22-.00072*x*x,z=-4+6*f,yaw=s*(.33-.19*f);
    // Cap the projected span when the camera is zoomed close under a pass.
    const m=cam?.vp,depth=m?m[3]*x+m[7]*y+m[11]*z+m[15]:100;
    const size=min(1,max(.08,depth/63));
    return {x,y,z,yaw,size,source:[x+feedX*size*cos(yaw),y-.22*size,z-feedX*size*sin(yaw)]};
  }

  // Share the energy buffer. Rings perpendicular to the moving link carry
  // the signal towards the roof, followed by a ripple at the actual dish.
  function link(mesh,from,to,t,cam){
    const fade=smooth(.1,.26,t)*(1-smooth(1.38,1.6,t));
    if(!fade)return;
    const [x,y,z]=from,dx=to[0]-x,dy=to[1]-y,dz=to[2]-z;
    const length=hypot(dx,dy,dz),run=hypot(dx,dz)||1;
    const width=max(.045,min(.17,(cam?.dist??110)*max(1,cam?.fov??1)*.0011));
    const line=(x,y,z,dx,dy,dz,w,b)=>{
      const r=hypot(dx,dy,dz);
      mesh.push(x+.5*dx,y+.5*dy,z+.5*dz,atan2(dx,dz),0,0,0,0,
        .125*b,.98*b,1.91*b,0,w,r/w,atan2(dy,hypot(dx,dz)),0);
    };
    // Two orthogonal directions spanning the plane of a signal pulse.
    const ax=dz/run,az=-dx/run,bx=az*dy/length,by=run/length,bz=-ax*dy/length;
    function ring(f,r,b,landing){
      const X=x+dx*f,Y=y+dy*f,Z=z+dz*f;
      let a=X+r*ax,c=Y,d=Z+r*az;
      for(let i=1;i<=16;i++){
        const u=r*cos(i*PI/8),v=r*sin(i*PI/8);
        const A=X+ax*u+(landing?az:bx)*v,C=Y+(landing?0:by*v),D=Z+az*u+(landing?-ax:bz)*v;
        line(a,c,d,A-a,C-c,D-d,width,b*fade);
        a=A;c=C;d=D;
      }
    }
    const count=Math.ceil(length/1.32),step=.59/count;
    for(let i=0;i<count;i++){
      const f=(i+.2)/count;
      line(x+f*dx,y+f*dy,z+f*dz,step*dx,step*dy,step*dz,width*.75,.43*fade);
    }
    for(let i=0;i<3;i++){
      const f=(t-.14-i*.36)/.43;
      if(f>0&&f<1){
        const a=sin(PI*f);
        ring(f,.27+1.03*a,1.36,false);
        line(x+f*dx,y+f*dy,z+f*dz,-.04*dx,-.04*dy,-.04*dz,width*1.8,2.36*fade);
      }
      if(f>=1&&f<1.64){
        const a=(f-1)/.64;
        ring(1,.44+2.5*a,1.9*(1-a),true);
      }
    }
  }

  WG.Satellite=class Satellite{
    constructor(mesh){this.make=mesh;this.reset()}
    reset(){this.pass=null;this.body?.clear()}
    start(time,side){
      this.pass={time,side,target:receiver(side)};
    }
    fill(time,energy,cam){
      if(!this.pass)return;
      const t=time-this.pass.time;
      if(t>=duration||t<0){this.reset();return}
      const p=orbit(this.pass.side,t,cam);
      const body=this.body||(this.body=this.make(satellite(),1));
      body.clear();
      body.push(p.x,p.y,p.z,p.yaw,0,0,0,0,1,1,1,0,p.size,0,0,0);
      body.upload();
      link(energy,p.source,this.pass.target,t,cam);
    }
    draw(){if(this.body?.count)this.body.draw()}
  };
})(globalThis.WG);
