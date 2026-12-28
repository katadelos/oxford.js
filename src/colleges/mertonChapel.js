import {Color} from 'three'
import {building} from '../architecture/building.js'
import {sweep} from '../architecture/geometry/surfaces.js'
import {placed,retain} from '../core/placement.js'
import {masonry,material} from '../architecture/materials.js'
import {churchGlass} from '../districts/radcliffe/maryGlass.js'

// E H New's 1906 frontispiece to White, Merton College, Oxford, shows
// the turret against the paired belfry lights. Compare Geograph 5930164,
// Wikimedia Commons "Merton College front quad.jpg" and Brown P7015601
// for the pierced parapet, seven-light east end and radiating tracery.
// Earth 729,429, EA 1 m DSM minus DTM: the lead ridge reaches 18 m,
// the crossing roof 30 m and the corner shafts continue above 34 m.
// The glazing suggests colour and leadwork rather than individual scenes.
const pi=Math.PI,R=pi/2,D=[-1,1]
const stone='#c1ad8c',light='#ddcaa6',honey='#c19b66',dark='#827057',lead='#74767a',iron='#433e35'
const face=(p,x,z,a=0)=>placed(p,x,z,a,0)

function head(x,y,w,h,n=7){
  const r=h*h/w+w/4,a=Math.asin(h/r),pts=[]
  for(let i=-n;i<=n;i++){
    const t=a*(1-Math.abs(i)/n)
    pts.push([x+Math.sign(i)*(w/2-r+r*Math.cos(t)),y+r*Math.sin(t)])
  }
  return pts
}
function mould(b,pts,z,t,c){
  for(let i=1;i<pts.length;i++){
    const [x,y]=pts[i-1],[u,v]=pts[i]
    b.beam(x,y,z,u,v,z,t,c)
  }
}
function ring(b,x,y,r,t,c,z=.275,n=12){
  const pts=[]
  for(let j=0;j<=n;j++)pts.push([x+r*Math.cos(j*2*pi/n),y+r*Math.sin(j*2*pi/n)])
  mould(b,pts,z,t,c)
}

// POX0064475, c.1900–10, square on the east end. The seven
// mullions' bays rise into a second tier on either side of the wheel.
// Work the chamfer continuously round each petal, including the foot.
function eastLight(b,x,y,w,h,edge){
  const pale=new Color('#c8b599'),gold=new Color('#a18b6d')
  function bar(path,r=.052,z=.235,c=pale){
    sweep(b,c,path.map(([u,v])=>[u,v,0]),[[-r,.104],[-r,z-.04],[-r*.52,z],[r*.52,z],[r,z-.04],[r,.104]],
      {up:[0,0,1],range:620})
  }
  const step=w/7,spring=y+4.25,mid=y+8.36
  bar(edge,.135,.317,gold)
  bar([[x-w/2-.22,y],...head(x,y+h-.65*w,w+.44,.65*w+.25,18),[x+w/2+.22,y]],.091,.382)
  for(let i=-3;i<=3;i++){
    const u=x+i*step
    if(i>-3)bar([[u-step/2,y],[u-step/2,spring]],.074,.276)
    bar(head(u,spring,step,1.31,7),.067,.264)
    bar(head(u,spring,step*.83,.75,5),.04,.208,gold)
    for(const k of D)bar(head(u+k*.201,spring,.403,.464,4),.028,.181)
    if(i<3){
      const v=u+step/2,rise=Math.abs(i+.5)>1?2.41:2.09
      bar(head(v,spring+.34,step*.961,rise,7),.059,.26)
      bar(head(v,spring+.34,step*.84,rise*.678,6),.036,.212,gold)
    }
  }
  for(const k of D){
    bar(head(x+k*2.48,spring+1.58,1.63,2.88,12),.071,.286)
    bar(head(x+k*2.48,spring+1.58,1.42,2.39,10),.036,.22,gold)
  }
  const polar=(a,r)=>[x+r*Math.cos(a),mid+r*Math.sin(a)]
  const circle=r=>Array.from({length:49},(_,i)=>polar(i*pi/24,r))
  bar(circle(1.884),.082,.288)
  bar(circle(1.754),.044,.23,gold)
  bar(circle(.484),.064,.295)
  for(let i=0;i<12;i++){
    const a=i*pi/6
    const petal=[polar(a-.217,.49),polar(a-.21,1.06)]
    for(let j=0;j<=12;j++){
      const t=j*pi/12
      const r=1.322+.389*Math.sin(t),u=-.335*Math.cos(t)
      petal.push(polar(a+Math.atan2(u,r),Math.hypot(r,u)))
    }
    petal.push(polar(a+.21,1.06),polar(a+.217,.49))
    bar(petal,.046,.251)
    bar([polar(a-.217,.49),polar(a,.71),polar(a+.217,.49)],.033,.229,gold)
  }
  for(let i=0;i<7;i++)b.box(x,y+.58+i*.577,.134,w,.037,.038,iron)
  for(let j=0;j<3;j++)b.box(x,y-.123-j*.132,.13+j*.066,w+.49+j*.09,.153,.49,light,0,0,.24)
}

export function mertonChapel(s){
  const stained=churchGlass(),p=s.level(679.65,419.65)
  function window(b,x,y,w,h,n,kind,axis){
    const bell=kind==='bell',rose=kind==='east',rise=.65*w,top=y+h-rise,step=w/n
    const edge=[[x-w/2,y],...head(x,top,w,rise),[x+w/2,y]]
    if(bell){
      for(let j=0;j<21;j++){
        const v=y+(j+.5)*h/21
        const width=v<top?w:w*(1-((v-top)/rise)**2)
        b.box(x,v,.102,width,h/21+.018,.12,iron)
        b.box(x,v,.177,width,.073,.12,dark,0,0,.48)
      }
    }else{
      const f={point:(u,v)=>axis.point(...b.point(u,v+.059))}
      stained.add(f,edge,x,y,w,h,kind)
      if(rose)return eastLight(b,x,y,w,h,edge)
      for(let v=y+.62;v<top;v+=.64)b.box(x,v,.137,w,.044,.056,iron)
    }
    // The diagonal bars terminate in the ring. The short chords and
    // the heads below it must survive with the rest of the light.
    b=retain(b,'chapel-tracery')
    mould(b,edge,.142,.32,dark)
    mould(b,edge,.257,.135,light)
    mould(b,head(x,top,w+.43,rise+.245),.178,.152,light)
    b.box(x,y-.072,.17,w+.62,.19,.47,light)
    const spring=top-step*.49
    for(let i=0;i<n;i++){
      const u=x-w/2+step*(i+.5)
      if(i)b.box(u-step/2,(y+spring)/2,.237,.121,spring-y,.172,light)
      mould(b,head(u,spring,step,step*.97,5),.239,.106,light)
      mould(b,head(u,spring,step*.85,step*.63,4),.266,.061,honey)
    }
    const r=w*.137
    ring(b,x,top+rise*.47,r,.108,light)
    for(const k of D)b.beam(x+k*w*.32,top,.264,x+k*r,top+rise*.46,.264,.107,light)
  }
  function pier(b,x,h,d){
    for(let i=0;i<3;i++){
      const y=h*(1-i*.34),z=.26+i*d/3
      masonry(b,x,y/2-.45,z,.85,y+.9,d/3+.1,stone,0,'ashlar')
      b.box(x,y,z,1.01,.24,d/3+.22,light,0,0,.47)
    }
    for(const y of [.54,1.03])b.box(x,y,d/2,1.06,.19,d+.51,light)
    b.gable(x,h+.1,.26,.71,.83,.93,material('ashlar',stone),R)
  }
  function roof(b,w,d,y,rise){
    masonry(b,0,y/2-.65,0,w,y+1.3,d,stone)
    b.block(0,0,w,d)
    const pitch=Math.atan2(2*rise,d),span=Math.hypot(d/2,rise)
    for(const k of D){
      b.gable(k*(w/2-.14),y,0,.28,rise,d,material('rubble',stone))
      b.box(0,y+rise/2,k*d/4,w+.12,.18,span+.28,lead,0,0,k*pitch)
      for(let x=-w/2+.47;x<w/2;x+=.96)b.box(x,y+rise/2+.105,k*d/4,.052,.076,span+.16,'#63676b',0,0,k*pitch)
    }
    b.box(0,y+rise,0,w+.14,.22,.19,light)
  }
  function courses(b,w,h){
    for(const y of [.52,1.08,2.76,h-.44,h-.12])b.box(0,y,.052,w,.177,y<2?.57:.39,light)
    for(let x=-w/2+.54;x<w/2;x+=.86)b.box(x,h-.69,.119,.17,.34,.265,dark)
  }
  function apex(b,y,d,rise){
    for(const k of D)b.beam(0,y+rise+.14,.098,k*(d/2+.13),y,.098,.27,light)
    b.box(0,y+rise+.61,.04,.17,1.43,.19,light)
    b.box(0,y+rise+.86,.04,.97,.161,.172,light)
  }
  const length=Math.hypot(34.75,8.5)
  const choir=face(p,697.025,415.4,Math.atan2(8.5,34.75))
  roof(choir,length,10.6,12.23,5.79)
  for(const k of D){
    const side=face(choir,3,k*5.3,k===1?0:pi)
    const w=length-6,step=w/7
    courses(side,w,12.23)
    for(let j=0;j<7;j++){
      window(side,(j-3)*step,2.92,2.74,8.16,3,'choir',choir)
      if(j<6)pier(side,(j-2.5)*step,11.66,1.18)
    }
  }
  const end=face(choir,length/2,0,R)
  const model=building(end,{id:'merton/chapel',period:1903,width:10.6,depth:length,eaves:12.23,
    source:'POX0064475, E H New 1906, OS 25-inch plate',wall:material('rubble',stone),
    roof:{rise:5.79,cover:material('lead',lead)},inferred:'Tracery profiles and stained glass colours.'})
  const east=model.elevation('front',end,{top:18.02})
  east.part('wheel',{kind:'tracery',x:0,y:11.47,width:3.96,height:3.96})
  for(const y of [.52,1.08,2.76])east.box(0,y,.055,10.6,.171,.463,light)
  window(east,0,3.11,7.45,11.37,7,'east',choir)
  apex(east,12.23,10.6,5.79)
  for(const k of D){
    pier(east,k*4.76,12.29,1.76)
    east.gable(k*4.76,1.19,1.74,.47,1.03,1.12,stone,R)
    for(const j of D)east.beam(k*4.76,2.27,1.97,k*4.76+j*.62,1.17,1.97,.109,dark)
    // The small upper gable returns into the shaft above its second setback.
    east.box(k*4.76,8.352,.818,.89,.741,1.05,stone)
    east.box(k*4.76,8.671,.83,1.04,.152,1.17,light)
    east.gable(k*4.76,8.72,.818,1.054,1.54,.88,stone,R)
    for(const j of D)east.beam(k*4.76,10.21,1.37,k*4.76+j*.49,8.71,1.37,.123,honey)
    east.beam(0,16.62,.165,k*1.04,15.06,.165,.16,honey)
  }
  east.box(0,15.04,.15,2.21,.17,.21,honey)
  east.gable(0,15.14,.075,.137,1.19,1.62,iron,R)

  // Narrow iron screen between Front Quad and the north side of
  // the choir. The height and spacing of the bars are interpretive.
  for(let i=0;i<=25;i++){
    const x=5.37+i*.214
    east.box(x,2.14,-.41,.045,4.47,.045,iron)
    east.cyl(x,4.46,-.41,.013,.063,.197,iron,5)
  }
  for(const y of [.19,1.34,3.96])east.box(8.04,y,-.41,5.43,.078,.079,iron)
  east.obstacle(8.04,-.41,5.43,.08)
  const transept=face(p,679.465,421.755,Math.atan2(-32.81,8.59))
  roof(transept,33.915,12.8,12.54,5.16)
  for(const k of D){
    const end=face(transept,k*16.9575,0,k*R)
    courses(end,12.8,12.54)
    apex(end,12.54,12.8,5.16)
    window(end,0,k>0?2.56:3.79,7.14,k>0?10.95:9.72,7,'west',transept)
    for(const t of D){
      // The SE angle abuts the covered walk into Mob Quad.
      pier(end,t*5.42,12.9,k===1&&t===1?.55:1.57)
      end.box(t*.47,14.81,.097,.34,1.26,.176,iron)
    }
    if(k<0){
      end.box(0,1.11,.135,2.48,2.66,.263,'#563825')
      end.gable(0,2.44,.135,.261,1.06,2.48,'#563825',R)
      mould(end,head(0,2.31,2.75,1.49),.284,.28,light)
      for(const t of D)end.box(t*1.36,1.11,.2,.28,2.45,.51,light)
    }
    for(const t of D){
      const side=face(transept,k*11.38,t*6.4,t>0?0:pi)
      courses(side,11.17,12.54)
      window(side,0,3.09,4.56,8.54,4,'aisle',transept)
    }
  }

  // Central tower with stepped shafts at corners and between light pairs.
  const tower=face(p,679.65,419.65,.248)
  masonry(tower,0,19.96,0,11.03,19.95,11.03,stone,0,'ashlar')
  for(const y of [18.42,20.24,28.6,29.13,30.22])tower.box(0,y,0,11.56,.241,11.56,light)
  for(let i=0;i<4;i++){
    const f=face(tower,0,0,i*R),b=face(f,0,5.515)
    for(const k of D){
      window(b,k*2.36,21.33,3.47,6.65,3,'bell')
      for(let j=-4;j<=4;j++)b.box(k*2.36+j*.465,29.72,.093,.129,1.18,.24,light)
    }
    for(const [x,w,h] of [[0,.71,2.12],[5.12,1.14,3.6]]){
      b.box(x,24.12,-.16,w,13.24,w,stone)
      for(const y of [18.38,20.31,24.74,28.78,30.53])b.box(x,y,-.16,w+.15,.26,w+.17,light)
      b.cyl(x,30.65+h/2,-.16,.073,w*.63,h,light,4,0,0,pi/4)
      for(let j=1;j<=5;j++){
        const r=w*.63*(1-j/7)
        b.cyl(x,30.65+h*j/6,-.16,r,r+.097,.103,honey,4,0,0,pi/4)
      }
      b.ball(x,30.74+h,-.16,.137,.252,.137,light)
    }
    for(let j=-4;j<=4;j++)b.box(j*1.13,30.45,.043,.59,.56,.412,light)
  }
  p.add(stained.mesh())
}
