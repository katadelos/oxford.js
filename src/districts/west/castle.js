import {site} from '../../core/site.js'
import * as T from 'three'
// Historic England 1007730 (motte profile), 1369490 (St George's and D wing).
// Court and range positions are schematic.

// A four metre repeat. Vary the bed heights and offsets independently for
// rubble, dressed limestone and the small brickwork along the mill stream.
const fabrics=new Map()
// Mortar, highlights and grain repeat for every tint of a bond. Leave
// the body of each stone transparent for the colour underneath.
export function masonry(s,x,y,z,w,h,d,col,a=0,style='rubble'){
  if(!fabrics.has(style)){
    const canvas=document.createElement('canvas')
    canvas.width=canvas.height=512
    const g=canvas.getContext('2d')
    let seed=327
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
    g.fillStyle=style==='brick'?'#c7b099':'#756e61'
    g.fillRect(0,0,512,512)
    const n=style==='brick'?48:style==='ashlar'?12:21
    for(let j=0;j<n;j++){
      const unit=512/n
      for(let u=-(j%2)*unit;u<512;){
        const width=unit*(style==='rubble'?.87+rnd()*2.1:style==='brick'?2.65:2.17)
        g.clearRect(u,j*unit,width-1.4,unit-1.3)
        g.fillStyle=rnd()<.5?'#261a0c':'#faf1dc'
        g.globalAlpha=rnd()*.17
        g.fillRect(u,j*unit,width-1.4,unit-1.3)
        g.globalAlpha=1
        g.fillStyle='rgba(255,248,228,.24)'
        g.fillRect(u,j*unit,width-1.4,1)
        u+=width
      }
    }
    for(let i=0;i<26000;i++){
      g.fillStyle=i%2?'#34270918':'#fffde717'
      g.fillRect(rnd()*512,rnd()*512,1+rnd()*2,1)
    }
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.RepeatWrapping
    map.anisotropy=4
    const material=new T.MeshLambertMaterial({map})
    material.defines={MASONRY:1}
    fabrics.set(style,material)
  }
  s.box(x,y,z,w,h,d,{fabric:fabrics.get(style),tint:col},a)
}

export function castle(){
  const ashlar='#cbbb9e', rubble='#a6977d', pale='#dacdb3', slate='#595757', iron='#303035', dark='#373332'
  const sides=[-1,1], pi=Math.PI
  function obstacle(s,x,z,w,d,a){
    s.footprint(x,z,w,d,a)
    s.obstacle(x,z,w,d,a)
  }
  // Local façade axes, with the outward normal along local +z.
  function face(s,x,z,a){
    return (u,y,v,w,h,d,c)=>s.box(x+u*Math.cos(a)+v*Math.sin(a),y,z-u*Math.sin(a)+v*Math.cos(a),w,h,d,c,a)
  }
  function window(f,u,y,w,h){
    f(u,y,0,w+.28,h+.3,.18,ashlar)
    f(u,y,.1,w,h,.06,dark)
    f(u,y-h/2-.09,.07,w+.42,.16,.35,pale)
    for(let i=-1;i<=1;i++)f(u+i*w*.25,y,.15,.055,h,.05,iron)
  }
  function tower(s){
    const {cyl,block}=s
    masonry(s,-447,-.52,74,11,1.05,11,rubble)
    for(let j=0;j<4;j++){
      const size=11-.35*j,y=5.55*j
      masonry(s,-447,y+2.775,74,size,5.55,size,['#948672','#a3957d','#aa9b82','#b1a188'][j])
      for(let side=0;side<4;side++){
        const a=side*pi/2,f=face(s,-447+Math.sin(a)*size/2,74+Math.cos(a)*size/2,a)
        for(let k=0;k<10;k++){
          f(size/2-.29,y+.25+.5*k,0,k%2?.58:.86,.46,.17,ashlar)
          const u=((k*17+side*9+j*5)%23-11)*.38
          f(u,y+.33+k*.46,0,.62,.26,.025,k%2?'#9b8e79':'#b1a28b')
        }
        if(j>0){
          window(f,0,y+2.3,1.08,1.72)
          f(0,y+2.3,.19,.15,1.8,.14,ashlar)
        }
        if(j===3){
          f(0,22.2,0,size+.35,.25,.41,pale)
          for(let k=-1;k<=1;k++){
            f(3*k,23.05,-.22,2,1.55,.73,rubble)
            f(3*k,23.2,.17,.11,.97,.05,dark)
            f(3*k,23.35,.17,.55,.1,.05,dark)
          }
        }
      }
    }
    block(-447,74,11,11)
    cyl(-442,11.5,79,1.55,1.9,23,rubble,12)
    cyl(-442,23,79,1.76,1.76,.32,pale,12)
    block(-442,79,3.8,3.8)
  }
  tower(site(-447,74,-64,366,-.45))
  // D wing and circular Debtors' Tower.
  function debtors(s){
    const {cyl,block}=s
    const rot=.247,dx=-426,dz=68.7
    masonry(s,dx,4,dz,32,10,10,rubble,rot)
    obstacle(s,dx,dz,32,10,rot)
    for(const d of sides){
      const f=face(s,dx+5*d*Math.sin(rot),dz+5*d*Math.cos(rot),rot+(d===1?0:pi))
      for(const y of [3,4.6,6.5,9])f(0,y,0,32,.23,.44,ashlar)
      for(let i=-5;i<=5;i++){
        const u=i*2.8
        window(f,u,6.5,1.07,1.6)
        f(u,1.55,0,1.67,3,.11,'#867867')
        for(let j=-6;j<=6;j++){
          const h=Math.sqrt(.84**2-(j*.127)**2)
          f(u+j*.127,3+h/2,.11,.13,h,.13,dark)
          f(u+j*.127,3+h,.18,.14,.17,.25,pale)
        }
        f(u,2.56,.2,1.7,.91,.09,'#867867')
        for(let k=-2;k<=2;k++)f(u+k*.25,3.32,.2,.055,.65,.05,iron)
      }
    }
    cyl(-410,6.5,64,6,6,15,rubble,24)
    block(-410,64,12,12)
    for(const y of [2.5,6.5,9,14])cyl(-410,y,64,6.23,6.23,.22,pale,24)
    for(let i=0;i<12;i++){
      const a=i*pi/6,f=face(s,-410+6*Math.sin(a),64+6*Math.cos(a),a)
      for(const y of [2.5,6.5,9.8,12.3])window(f,0,y,.83,y>9?.79:1.5)
      f(0,14.55,-.25,1.6,1,.75,ashlar)
    }
  }
  debtors(site(-426,68.7,-43,360.7))
  function range(x,z,bays,levels,depth,a=0){
    const s=site(x,z,x,z),{box}=s
    const w=bays*3.1,h=levels*3.35+1
    masonry(s,x,h/2-.55,z,w,h+1.1,depth,rubble,a)
    obstacle(s,x,z,w,depth,a)
    for(const d of sides){
      const f=face(s,x+Math.sin(a)*depth*d/2,z+Math.cos(a)*depth*d/2,a+(d===1?0:pi))
      for(let i=0;i<bays;i++)for(let j=0;j<levels;j++)
        window(f,(i-(bays-1)/2)*3.1,2.55+j*3.35,1.16,.89)
      for(let j=1;j<levels;j++)f(0,.48+j*3.35,0,w,.18,.27,ashlar)
      for(let i=0;i<=bays;i+=4){
        f((i-bays/2)*3.1,h/2,0,.55,h,.38,ashlar)
        f((i-bays/2)*3.1+.34,h/2,.21,.11,h,.12,iron)
      }
      f(0,h,0,w+.3,.36,.53,ashlar)
      box(x+d*Math.sin(a)*depth/4,h+depth*.11,z+d*Math.cos(a)*depth/4,w+.6,.28,depth*.57,slate,a,0,d*.43)
    }
    for(const d of sides){
      const endFace=face(s,x+d*w/2*Math.cos(a),z-d*w/2*Math.sin(a),a+d*pi/2)
      for(const u of [-.28,0,.28])for(let j=0;j<levels;j++)window(endFace,u*depth,2.55+j*3.35,1.03,1.24)
      for(let j=0;j<7;j++)endFace(0,h+.33+j*.17,0,1.5,.094,.17,iron)
    }
    s.gable(x,h,z,w,depth*.22,depth,rubble,a)
    box(x,h+depth*.22+.17,z,w+.74,.21,.44,slate,a)
    for(let i=1;i<bays;i+=4){
      const u=(i-bays/2)*3.1
      box(x+u*Math.cos(a),h+depth*.22+.5,z-u*Math.sin(a),1.1,2,.77,'#897565',a)
    }
  }
  // EA surface, metre grid relative to SP 50936 06134. The high A wing
  // crosses the earlier D wing obliquely. The former prison was masked
  // on the OS plan; the exercise court partitions are interpretations.
  range(2,376,17,4,15,-.575)
  range(7,367,5,3,10,1.01)
  range(-20,403,11,2,9,-.78)
  range(43,366,10,2,7,-.57)
  range(18,411,9,2,9,1.25)
  range(7,318,10,2,12,1)
  range(-35,405,9,2,9,-.58)
  function curtain(points,h=5.5){
    for(let i=1;i<points.length;i++){
      const [X,Z]=points[i-1],[U,V]=points[i]
      const x=(X+U)/2,z=(Z+V)/2,a=Math.atan2(Z-V,U-X),w=Math.hypot(U-X,V-Z)
      const s=site(x,z,x,z),{box}=s
      masonry(s,x,h/2-.55,z,w+.45,h+1.1,.89,rubble,a)
      obstacle(s,x,z,w,.89,a)
      box(x,h,z,w+.52,.19,1.17,ashlar,a)
      box(x,h+.17,z,w+.5,.16,1.03,pale,a)
      box(x,.54,z,w,.99,1.1,'#978771',a)
      const count=Math.ceil(w/7)
      for(let j=0;j<count;j++){
        const u=(j/count-.5)*w
        const X=x+Math.cos(a)*u,Z=z-Math.sin(a)*u
        box(X,h*.48,Z,1.1,h*.96,1.43,ashlar,a)
        box(X,h-.21,Z,1.23,.26,1.56,pale,a)
      }
    }
  }
  curtain([[-64,371],[-54,394],[-38,412],[-22,427],[2,439],[17,437],[37,430],[60,411],[74,383],[80,361],[62,354]])
  curtain([[-59,364],[-42,347],[-20,339],[-1,337],[6,338]])
  curtain([[17,344],[28,350],[35,352],[42,349],[49,346]])
  curtain([[-52,396],[-38,386],[-18,379]],3.3)
  curtain([[-16,430],[-8,411],[-3,388]],3.6)
  curtain([[43,416],[25,399],[17,391]],3.6)
  entrance(site(-384,49,12,341))
  function entrance(s){
    const {box}=s
    // Crenellated entrance tower, hood mould, recessed timber leaves.
    const a=-.55,x=-384,z=49
    masonry(s,x,5.45,z,12,13.1,10,ashlar,a,'ashlar')
    obstacle(s,x,z,12,10,a)
    const gate=face(s,x-5*Math.sin(a),z-5*Math.cos(a),a+pi)
    for(const d of sides){
      gate(d*4.8,5,.37,1.18,10,.97,rubble)
      gate(d*4.8,1,.67,1.46,2,1.31,ashlar)
      for(const y of [2,5,9.95])gate(d*4.8,y,.54,1.48,.24,1.29,pale)
      gate(d*2.43,1.78,.15,.58,3.56,.57,pale)
      for(let i=0;i<11;i++){
        const u=(i+.5)*.198,h=3.5+1.5*Math.sqrt(1-(u/2.2)**2)
        gate(u*d,h/2,.09,.19,h,.15,i%3?'#4a3728':'#533c2c')
      }
      for(const y of [.52,2.91]){
        gate(d*1.26,y,.19,1.85,.15,.12,iron)
        for(let i=0;i<5;i++)gate(d*(.49+i*.36),y,.26,.07,.07,.05,'#988365')
      }
      gate(d*.31,1.41,.26,.17,.28,.07,'#c39858')
    }
    for(let j=0;j<23;j++){
      const b=(j+.5)*pi/23
      const X=2.43*Math.cos(b),Y=3.51+1.71*Math.sin(b)
      box(x-(5.17)*Math.sin(a)-X*Math.cos(a),Y,z-5.17*Math.cos(a)+X*Math.sin(a),.35,.53,.44,j%2?pale:ashlar,a+pi,Math.atan2(1.71*Math.cos(b),-2.43*Math.sin(b)))
    }
    for(let j=-1;j<=1;j++)window(gate,j*1.36,8.8,.75,2.4)
    for(const y of [6.7,11.5,12])gate(0,y,.05,12.4,.28,.64,pale)
    for(let j=-3;j<=3;j++)gate(1.74*j,12.53,-.21,1,1.05,.65,ashlar)
    s.sign('H.M. PRISON',x-5.22*Math.sin(a),5.98,z-5.22*Math.cos(a),5,.93,'#453e36','#f4e6c9',a+pi)
  }
}
