import {Color} from 'three'
import {placed,retain} from '../core/placement.js'
import {facingDepth} from '../core/facade.js'
import {building} from '../architecture/building.js'
import {material} from '../architecture/materials.js'
import {mouldings,repeatRelief} from '../architecture/nearby.js'
import {plait} from './ashmoleanPortico.js'
import {samples,loft} from '../architecture/geometry/surfaces.js'
import {glassFaces} from '../architecture/masonry/deepOpening.js'
import {leadRolls} from '../architecture/roofs/leadwork.js'
import {roofPlanes,roofFootprint} from '../architecture/roofs/roofPlanes.js'
import {section} from '../architecture/profiles.js'
import {sides,pi} from '../architecture/range.js'

const bath=material('ashlar','#d3b68b'),portland=material('ashlar','#e2d2b6')
const light=material('ashlar','#eee0c7'),bed=material('ashlar','#bda583')
const width=47.86,depth=8.4,eaves=14.58,base=-2
const axis=6.72,bay=4.17

// Turn the paired blades away from the rib so each casts a small shadow.
function laurel(f){
  const q=mouldings(f,380),stone=new Color('#dfcdb2'),edge=new Color('#eddfc3')
  for(const k of sides){
    const p=(a,r,z)=>[k*r*Math.sin(a),-r*Math.cos(a),z]
    for(let j=0;j<15;j++){
      const a=j*pi/15,b=(j+1)*pi/15
      q(stone,p(a,.50,0),p(a,.59,.04),p(b,.59,.04),p(b,.50,0))
      for(const d of sides){
        const v=a+.08*(d+1),foot=p(v,.55,.05),tip=p(v+.42,.55+d*.18,.112)
        const rib=p(v+.235,.55+d*.068,.147)
        const left=p(v+.17,.55+d*.08-.08,.084),right=p(v+.21,.55+d*.09+.08,.081)
        q(stone,foot,left,rib)
        q(stone,left,tip,rib)
        q(edge,tip,right,rib)
        q(edge,right,foot,rib)
      }
    }
    q(edge,[0,.56,.13],[.39*k,.74,.06],[.26*k,.53,.154],[0,.49,.13])
    q(stone,[0,.57,.12],[.29*k,.39,.15],[.27*k,.25,.08],[.03*k,.48,.12])
  }
}
function wreath(f,x){
  f.box(x,10.83,.023,1.61,1.61,.08,portland)
  f.box(x,10.83,.075,1.48,1.48,.046,'#cbb79b')
}
function pilaster(f,x){
  f.box(x,7.76,.122,1.01,8.94,.284,portland)
  for(const [y,h,w,z,c] of [[2.19,1.54,1.14,.30,portland],[3.02,.12,1.25,.36,bed],
    [3.14,.12,1.29,.398,light],[3.247,.094,1.12,.31,portland],
    [12.239,.082,1.06,.31,light],[12.355,.15,1.13,.342,portland],
    [12.47,.08,1.22,.396,bed],[12.585,.15,1.29,.442,light]]){
    f.box(x,y,z/2,w,h,z,c)
  }
}

// POX0109909 and Oxford – Ashmolean Museum – facade (Commons, 8/8e).
// Short, high three-light windows to the Randolph Gallery. East of the
// vestibule the identical framed beds are blank, including the recess.
function highBay(f,x,id,blind){
  const y=7.57,w=2.39,h=1.41
  f.part(id,{kind:'gallery',x,y:8.025,z:0,width:bay,height:9.35})
  if(blind){
    f.aperture({x,width:w,base:y-h/2,top:y+h/2,part:id})
    f.box(x,y,-.125,w,h,.07,bath)
  }else f.opening({id:id+'-light',x,y,width:w,height:h,kind:'fixed',lights:3,rows:1,
    trim:material('paint','#d5cbb1'),glass:material('glass','#526362'),sill:portland})
  for(const k of sides){
    const a=x+k*1.341
    f.box(a,7.62,.069,.292,1.74,.17,portland)
    f.box(a,8.407,.099,.36,.086,.235,light)
    f.box(a,8.485,.114,.391,.078,.27,portland)
  }
  for(const [v,t,d,c] of [[6.761,.207,.245,portland],[8.60,.158,.225,portland],[8.819,.28,.079,bath],
    [9.03,.142,.163,light],[9.21,.22,.118,portland],[9.36,.087,.193,light],
    [12.205,.115,.205,bed],[12.33,.135,.292,light],[12.516,.228,.178,portland]]){
    f.box(x,v,d/2,bay-1.01,t,d,c)
  }
  wreath(f,x)
  f.box(x,2.25,.042,bay-1.14,1.66,.142,bath)
  f.box(x,3.12,.079,bay-1.14,.124,.204,light)
  fret(f,x,9.21,bay-1.01)
}

// The continuous Greek key stops against the pilasters and the door case.
function fret(f,x,y,w){
  const q=mouldings(f,185),c=new Color('#ae936b'),n=Math.round(w/.211),s=w/n
  const points=[[0,0],[.8,0],[.8,.72],[.34,.72],[.34,.39],[.56,.39]]
  for(let i=0;i<n;i++){
    const u=x-w/2+i*s
    const line=(a,b,r,t)=>{
      const p=(a,b)=>[u+a*s,y+(b-.43)*.19,.121]
      q(c,p(a,b),p(r,b),p(r,t),p(a,t))
    }
    for(let j=1;j<points.length;j++){
      const [a,b]=points[j-1],[r,t]=points[j]
      line(Math.min(a,r),Math.min(b,t),Math.max(a,r)+.095,Math.max(b,t)+.099)
    }
    line(.9,.91,1,.05)
  }
}

// The niche is half a cylinder under a quarter sphere. A rectangular cut
// through the skin gives both the intrados and its spandrels real depth.
function niche(f,x){
  const r=1.36,spring=7.03,sill=3.12,draw=mouldings(f,640)
  const stone=new Color('#cca372'),joint=new Color('#a67e52')
  f.aperture({x,width:2*r,base:sill,top:spring+r,part:'niche'})
  f.part(x<0?'west-niche':'east-niche',{kind:'niche',x,y:(sill+spring+r)/2,width:2*r,height:spring+r-sill,depth:r})
  const row=(y,R)=>samples(28,t=>[x-R*Math.cos(t*pi),y,-R*Math.sin(t*pi)])
  for(let i=0;i<9;i++){
    const y=sill+(spring-sill)*i/9,h=(spring-sill)/9
    loft(f,stone,[row(y,r),row(y+h-.014,r)],{closed:false})
    loft(f,joint,[row(y+h-.014,r),row(y+h,r)],{closed:false})
  }
  loft(f,stone,samples(14,t=>row(spring+r*Math.sin(t*pi/2),r*Math.cos(t*pi/2))),{closed:false})
  const edge=samples(28,t=>[x-r*Math.cos(pi*t),spring+r*Math.sin(pi*t),0])
  for(let i=1;i<edge.length;i++){
    const a=edge[i-1],b=edge[i]
    draw(new Color(bath.tint),a,b,[b[0],spring+r,0],[a[0],spring+r,0])
  }
  f.box(x,2.26,.077,3.14,1.68,.204,portland)
  f.box(x,3.059,-.558,3.29,.122,1.618,light)
  f.box(x,2.283,.195,2.36,.74,.049,{inset:'#282821'})
  const g=retain(f,'niche-grille')
  for(let i=-8;i<=8;i++)g.box(x+i*.134,2.283,.228,.025,.74,.035,'#655e50')
  for(const y of [1.91,2.65])g.box(x,y,.226,2.39,.038,.037,'#514e43')
  wreath(f,x)
  f.box(x,9.209,.062,3.80,.36,.112,portland)
  fret(f,x,9.21,3.8)
}

function entrance(f){
  const y=1.42,h=7.41,r=1.68,w=2*r,top=y+h
  f.part('vestibule',{kind:'entrance',x:0,y:y+h/2,width:w,height:h,sill:y,leaf:'paired',leafHeight:6.40,depth:-.29})
  f.aperture({width:w,base:y,top,part:'vestibule'})
  const q=mouldings(f,640),c=new Color(portland.tint),blue=material('paint','#243b4a')
  section([[-r,y],[-r,top],[r,top],[r,y]],[[0,-.41],[0,.19],[.042,.226],[.087,.226],
    [.102,.195],[.331,.195],[.372,.248],[.416,.248],[.461,.321],[.552,.321],[.592,.25],[.603,0]],
    (...p)=>q(c,...p))
  const g=retain(f,'vestibule')
  const doorTop=7.82
  g.box(0,(doorTop+y)/2,-.349,w,doorTop-y,.122,blue)
  const facet=new Color('#304a57'),shade=new Color('#192e3b')
  for(const k of sides){
    const x=k*r/2
    for(let j=0;j<6;j++){
      const v=y+.738+j*.991
      const ring=(a,b,z)=>[[-a,-b],[a,-b],[a,b],[-a,b]].map(([u,vv])=>[x+u,v+vv,z])
      loft(g,facet,[ring(.64,.423,-.288),ring(.601,.39,-.226),ring(.532,.324,-.226),
        ring(.51,.298,-.278)],{smooth:false,range:185})
      loft(g,shade,[ring(.488,.269,-.277),ring(.302,.093,-.178)],{smooth:false,caps:true,range:185})
      for(const a of sides)g.ball(x+a*.722,v,-.286,.048,.048,.047,'#92704a')
    }
    g.box(k*.038,4.61,-.245,.067,6.37,.09,blue)
    g.cyl(x,2.158,-.157,.093,.111,.119,'#826444',14,0,pi/2)
    const loop=samples(21,t=>[x+.139*Math.sin(2*pi*t),2.036+.139*Math.cos(2*pi*t),-.089])
    for(let j=1;j<loop.length;j++)g.beam(...loop[j-1],...loop[j],.034,'#856539')
  }
  // The scallops of the bronze grille overlap like scales, each row
  // set out half a light from the one below.
  f.box(0,8.321,-.319,w,1.012,.071,{inset:'#191c20'})
  const bronze=new Color('#867966')
  for(let j=0;j<5;j++)for(let i=0;i<15-(j%2);i++){
    const x=-r+.112*(1+2*i+j%2),v=7.91+j*.155
    const arc=samples(8,t=>[x-.112*Math.cos(pi*t),v+.128*Math.sin(pi*t)])
    section(arc,[[-.012,-.248],[.012,-.248],[.012,-.288]],(...p)=>q(bronze,...p))
  }
  g.box(0,7.837,-.199,w,.162,.29,blue)
  g.box(0,7.914,-.142,w,.055,.322,'#455360')
  g.box(0,9.764,.145,4.61,.671,.301,portland)
  for(const [v,a,b,d] of [[9.44,4.67,.129,.411],[10.069,4.813,.105,.39],
    [10.208,4.95,.187,.466],[10.392,5.31,.185,.631],[10.523,5.437,.087,.704]]){
    g.box(0,v,d/2,a,b,d,light)
  }
  for(let j=-15;j<=15;j++)g.box(j*.155,10.165,.458,.082,.146,.112,light)
  for(const k of sides){
    const x=k*2.154
    g.box(x,9.782,.352,.404,.902,.317,portland)
    const curve=samples(31,t=>{
      const a=pi*t*2.54,R=.286-.213*t
      return [x+k*R*Math.cos(a),9.813+R*Math.sin(a)]
    })
    section(curve,[[-.05,.476],[-.041,.573],[.046,.573],[.046,.419]],(...p)=>q(c,...p))
    for(let j=0;j<10;j++)g.cyl(k*1.892,1.93+.789*j,.202,.091,.093,.051,light,12,0,pi/2)
  }
  for(let i=-2;i<=2;i++)g.cyl(i*.764,9.041,.203,.102,.102,.058,light,12,0,pi/2)
  for(const k of sides)niche(f,k*4.313)
}

function entablature(f){
  const g=retain(f,'gallery-order',380)
  g.box(0,12.929,.124,width,.538,.298,portland)
  g.box(0,13.257,.165,width,.118,.409,light)
  g.box(0,13.373,.187,width,.114,.421,bed)
  g.box(0,13.7,.153,width,.54,.36,bath)
  g.box(0,14.024,.203,width,.108,.437,light)
  g.box(0,14.156,.198,width,.156,.413,bed)
  g.box(0,14.302,.298,width,.136,.642,portland)
  g.box(0,14.439,.312,width,.138,.696,light)
  g.box(0,14.544,.351,width,.072,.744,portland)
  for(const k of sides){
    const span=width/2-6.23
    plait(f,{x:k*(6.23+span/2),y:13.7,z:.333,width:span,height:.54})
    for(let j=0;j<104;j++)g.box(k*(6.23+(j+.5)*span/104),14.151,.481,.098,.159,.175,light)
  }
}

function stairLight(f,openings,x,z,ridge,pitch){
  const g=retain(f,'stair-lantern',380),lead='#737476'
  const plan=roofFootprint({x,z,sides:16,radius:1.73,yaw:pi/16})
  openings.push({plan,upstand:.086})
  const at=h=>plan.map(([a,b])=>[a,h(b),b])
  const low=at(b=>ridge-pitch*Math.abs(b-z)-.055),rim=at(()=>ridge+.24)
  loft(f,new Color(lead),[low,rim],{smooth:false})
  const peak=[x,ridge+.72,z],pane=glassFaces(f,640),blue=new Color('#748b8d')
  for(let j=0;j<rim.length;j++){
    const a=rim[j],b=rim.at(j-1)
    pane(blue,a,b,peak)
    g.beam(...a,...b,.108,lead)
    g.beam(...a,...peak,.059,lead)
  }
  g.cyl(x,ridge+.734,z,.181,.247,.113,lead,16)
}

function roof(f){
  // Each ridge light replaces both flanks of the roof to the upstand.
  // The portico mitres into the south slope along two straight valleys.
  const ridge=16.8,run=depth/2,rise=ridge-eaves,r=2.22
  const pitch=rise/run,angle=Math.atan(pitch)
  const openings=[[[-7.05,.01],[0,-run],[7.05,.01]]]
  // POX 450677 (1961), Earth L20. The long glazed ridge lies over
  // the west gallery alone. The stair east of the vestibule is described
  // in the Summary Guide (1931), p.14. Its circular top light survives,
  // but the proportions of this earlier glazing are uncertain.
  stairLight(f,openings,9.32,-run,ridge,pitch)
  {
    const x=-14.92,w=16.31
    openings.push({plan:roofFootprint({x,z:-run,width:w,depth:r*2}),upstand:.157})
    for(const j of sides){
      const y=ridge+.114-r*pitch/2,z=-run+j*r/2,length=Math.hypot(r,r*pitch)
      f.box(x,y,z,w,.086,length,material('glass','#778c92'),0,0,j*angle)
      const g=retain(f,'rooflight',380)
      for(let i=-10;i<=10;i++)g.box(x+i*w/20,y+.053,z,.068,.103,length+.07,'#5c605f',0,0,j*angle)
      g.box(x,y+.051,z,w,.068,.059,'#676b6b',0,0,j*angle)
    }
    f.box(x,ridge+.218,-run,w+.14,.182,.199,'#64605b')
  }
  const roof=roofPlanes(f,{wings:[{width,depth,z:-run,y:eaves,rise}],openings,colour:'#64666a',thickness:.097})
  leadRolls(f,roof)
}

export function galleries(f){
  const model=building(f,{id:'ashmolean/galleries',period:1898,width,depth,eaves,base,wall:bath,
    roof:{kind:'pitched',rise:2.22},source:'POX0109909 (1880), NHLE 1047111, OS 1898, Oxford – Ashmolean Museum – facade (Commons).',
    inferred:'Glazing, paint, rear openings and rhythm of the north lights.'})
  const south=model.elevation('front',f,{skin:true})
  const rear=model.elevation('north',placed(f,0,-depth,pi,0),{skin:true})
  const recess=1.44
  f.box(0,(eaves+base)/2,-(depth+recess-facingDepth)/2,width,eaves-base,depth-recess-facingDepth,bath)
  f.block(0,-depth/2,width,depth)
  for(const k of sides){
    f.gable(k*(width/2-.12),eaves,-depth/2,.24,2.22,depth,bath)
  }
  // The last return column stands beside the end pilaster (Mathis,
  // Oxford – Ashmolean Museum – coté, 2011). Keep the complete four
  // bays and the setback between the returns. Rear line constrained
  // by the service wall ending at (173.53,-71.49).
  const places=[]
  for(const k of sides){
    f.box(k*(width/2+axis)/2,(eaves+base)/2,-(recess+facingDepth)/2,
      width/2-axis,eaves-base,recess-facingDepth,bath)
    for(let i=0;i<=4;i++){
      pilaster(south,k*(axis+i*bay))
      if(i===4)continue
      const x=k*(axis+(i+.5)*bay)
      highBay(south,x,(k<0?'randolph-':'blind-')+(i+1),k>0)
      places.push({x})
    }
    places.push({x:k*4.313})
  }
  repeatRelief(f,places.map(({x})=>({x,y:10.83,z:.093})),laurel)
  entrance(south)
  entablature(south)
  // Only the east part faces the service court. The rest is covered by
  // the two-storey museum and the low cross range.
  for(let j=0;j<4;j++){
    const x=-21.55+4.018*j
    rear.opening({id:'court-'+j,x,y:7.57,width:2.17,height:1.41,kind:'fixed',lights:3,rows:1})
    rear.box(x,6.77,.039,2.56,.191,.345,light)
    rear.box(x,8.41,.06,2.51,.27,.251,portland)
  }
  for(const [y,h,d] of [[8.94,.218,.197],[13.87,.273,.236],[14.43,.3,.363]])
    rear.box(0,y,d/2,width,h,d,portland)
  roof(f)
}
