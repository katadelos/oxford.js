import {Color} from 'three'
import {face,pi,sides} from '../architecture/range.js'
import {masonry} from '../architecture/materials.js'
import {mouldings,patch} from '../architecture/nearby.js'
import {archPath,section} from '../architecture/profiles.js'
import {stoneTrace} from '../architecture/stoneTrace.js'
import {revolve,samples} from '../architecture/geometry/surfaces.js'
import {vaultRib} from '../architecture/gothic/vaults.js'
import {armorialShield} from '../architecture/ornament/heraldry.js'
import {carving} from '../architecture/ornament/relief.js'
import {mobile} from '../core/device.js'
import {retain} from '../core/placement.js'
import {pendant} from '../districts/central/pavement.js'

const stone='#bea988',dress='#d4bf98',shade='#988164',iron='#312e2b',oak='#583623',gilt='#ead596'
const ash=new Color(stone),light=new Color(dress),recess=new Color(shade),web=new Color('#b49e7c')
const wood=new Color(oak),cut=new Color('#3a251b'),bead=new Color('#845737'),metal=new Color(iron)
const top=4.36,right=pi/2
const rect=(l,b,r,t)=>[[l,b],[r,b],[r,t],[l,t]]

// RCHME Oxford (1939) Bodleian ground plan. Two short arch throats,
// then a square chamber with the stair in its NW angle. Both outer
// archivolts belong to fiveOrders. Local +x in this hall is north.
export function passage(s,x,z,w,d,along=false){
  // The round cross-passage heads sit just under the first string
  // (Geograph 4722450, 7755110). The north sill is higher.
  const g=face(s,x,z,along?right:0),r=w/2,spring=along?2.15:z===-5?2.71:2.94
  const span=along?3.30:r,depth=along?span:d/2-.55
  if(along){
    g.footprint(0,0,9.3,d)
    function wall(x,z,width,length){
      masonry(g,x,(top-.76)/2,z,width,top+.76,length,stone,0,'ashlar')
      g.obstacle(x,z,width,length)
    }
    for(const k of sides){
      wall(k*(4.65+span)/2,0,4.65-span,2*depth)
      for(const j of sides)wall(k*(4.65+r)/2,j*(d/2+depth)/2,4.65-r,d/2-depth)
    }
  }else g.footprint(0,0,w,d)
  for(const k of sides){
    const f=face(g,0,k*d/2,k>0?0:pi),throat=d/2-depth
    const head=archPath(0,spring,r,r,false,16)
    const trace=stoneTrace(mouldings(f,640)),fill=[...head,[r,top],[-r,top]]
    trace.plane(ash,0,fill)
    trace.plane(web,-throat,fill)
    patch(f,640)(web,[head.map(p=>[...p,0]),head.map(p=>[...p,-throat])])
    if(along){
      // The rolls on the chamber side catch light from the opposite
      // opening. Stay behind the archivolts on the two outer faces.
      const chamber=face(f,0,-throat,pi),draw=mouldings(chamber)
      section([[-r,-.34],...head,[r,-.34]],[[0,0],[.04,.073],[.08,.073],[.128,.025],
        [.167,.063],[.187,.129],[.223,.129],[.265,0]],(...p)=>draw(light,...p))
      for(const t of sides)chamber.box(t*(r+.144),spring,.074,.364,.114,.23,dress)
    }else{
      const street=k===(z===-5?1:-1)
      portal(f,r,head,spring)
      if(street)ironGate(face(f,0,-.39),r,spring,z===-5?-.047:.312)
      else achievement(f,z===-5)
    }
  }
  const bays=along?1:3,half=depth/bays
  for(let i=0;i<bays;i++)vault(face(g,0,(2*i+1-bays)*half),span,half,spring,along,i===0)
  for(let i=0;i<=bays;i++)for(const k of sides){
    const u=k*(span-.067),v=(2*i-bays)*half
    const shaft=along&&!(k>0&&!i)
    const profile=shaft?[[-.45,.172],[.29,.172],[.38,.11],[1.95,.11]]:
      [[1.76,.037],[1.83,.091],[1.91,.14],[1.95,.14]]
    revolve(g,ash,[...profile,[1.96,.17],[2.03,.158],[2.12,.236],[2.18,.236],[2.2,.183]]
      .map(([h,r])=>[h+spring-2.15,r]),{x:u,z:v,range:185,steps:10,caps:true})
  }
  if(along){
    stairDoor(g)
    greatLeaves(g,r,depth,spring)
    pendant(g,0,4.275,-2.18)
  }else pendant(g,0,spring+1.22,0)
}

// The stair bites into the NW springer in the RCHME plan. The
// splay, boarding and shape of the worn shield are estimates.
function stairDoor(g){
  const f=retain(face(g,2.82,-2.82,-pi/4),'Great Gate stair')
  for(const k of sides)masonry(f,k*.563,1.39,-.314,.272,3.36,.628,stone,0,'ashlar')
  f.box(0,2.615,-.317,.864,.992,.635,stone)
  f.box(0,.933,-.242,.856,2.438,.152,oak)
  f.obstacle(0,-.342,1.343,.672)
  for(let i=-3;i<=3;i++)f.box(i*.117,1.027,-.162,.008,2.151,.014,'#35251d')
  for(const y of [.361,1.894])f.box(-.082,y,-.147,.69,.059,.034,iron)
  f.box(.317,1.062,-.116,.079,.197,.114,iron)
  hood(f,.514,1.857,2.153)
  armorialShield(f,{size:.352,y:2.528,colour:stone,range:90})
}

// RCHME Gate-Hall Vaulting, checked against Geograph 7755125.
// Read from beneath: eight-way central cartouche, an octagon of
// liernes, then a second set of pointed cells on the axes. The
// narrow corridors have three separate stars rising off corbels.
function vault(f,a,b,spring,hall,first){
  const n=mobile?6:9,grid=patch(f,185)
  const point=(x,z)=>{
    const u=Math.abs(x/a),v=Math.abs(z/b),s=Math.min(u,v)
    const rise=hall?2.16:1.36,drop=hall?.085:.14
    return [x,spring+rise*Math.sqrt(Math.max(0,1-s*s))-drop*(u-v)**2,z]
  }
  const station=(i,x,z)=>i%2?point(a*z,b*x):point(a*x,b*z)
  const rib=(path,w)=>vaultRib(f,path,light,w,[0,1,0],90)
  function boss([x,y,z],size,lozenge=false){
    const profile=hall?[[-.81,.46],[-.64,.78],[-.4,1],[.025,.75]]:
      [[-1,.12],[-.77,.57],[-.61,.62],[-.57,.96],[-.25,1.11],[.02,.85]]
    revolve(f,ash,profile.map(([h,r])=>[y+h*size,r*size]),
      {x,z,steps:hall?8:6,caps:true,range:90})
    if(!hall)return
    // The diagonal bosses have sharply square dies and returned scrolls.
    // The secondary ribs meet at much smaller tufts on the four axes.
    const g=carving(f,{ceiling:true,x,y,z,size,range:48,colour:dress})
    const die=g.child(0,0,0,1,lozenge?pi/4:0)
    if(lozenge)die.block(0,0,.62,1.05,1.05,.36,.109)
    for(let i=0;i<4;i++){
      const leaf=die.child(0,0,0,1,i*right)
      leaf.skin([[[0,.29,.61],[.49,.52,.77],[.79,.47,.57]],
        [[.23,.66,.78],[.49,.86,1.04],[.86,.77,.65]],
        [[.29,.83,.45],[.52,1.14,.79],[.62,.88,.46]]])
      if(lozenge)leaf.tube([[.69,.67,.42],[.16,.84,.69],[-.26,.89,.85],
        [-.39,.74,.97],[-.26,.65,1.06],[-.1,.72,1.01]],.117,{steps:4})
    }
  }
  for(let i=0;i<2;i++)for(const k of sides){
    const p=(x,z)=>station(i,x,k*z)
    grid(web,samples(n,t=>samples(n*2,v=>p(-Math.cos(pi*v)*Math.sin(right*t),Math.sin(right*t)))))
    if(i||first||k>0)rib(samples(2*n,t=>p(-Math.cos(pi*t),1)),.125)
    rib(samples(4,t=>p(0,t)),.096)
    const node=hall?.36:.55,diagonal=hall?.255:.25
    for(const j of sides){
      const line=(x,z,X,Z,t)=>p(x+(X-x)*t,z+(Z-z)*t)
      if(i===0){
        rib(samples(n,t=>p(j*Math.sin(right*t),Math.sin(right*t))),.133)
        boss(p(j*diagonal,diagonal),hall?.207:.084,true)
      }
      rib(samples(n,t=>line(0,node,j,1,Math.sin(right*t))),.103)
      rib(samples(2,t=>line(0,node,j*diagonal,diagonal,t)),.067)
      if(hall)rib(samples(5,t=>line(0,.68,j,1,Math.sin(right*t))),.088)
    }
    boss(p(0,node),hall?.119:.081)
    if(hall)boss(p(0,.68),.167,true)
  }
  if(hall){
    const g=carving(f,{ceiling:true,y:4.246,range:90,colour:stone})
    g.oval(0,0,.033,.362,.342,.096,14)
    armorialShield(f,{ceiling:true,size:.432,y:4.151,colour:dress,range:90})
    // Sculpted book and the three crowns. RCHME Plate 2, no
    // tinctures or motto discernible in the photograph.
    for(const k of sides){
      g.slab([[0,-.056],[.146*k,-.036],[.146*k,.085],[0,.068]],.139,.041,.009)
      g.tube(samples(12,t=>[k*(.254+.092*Math.sin(2*pi*t)),.258-.5*t,.098]),
        .043,{steps:5})
      for(const j of sides){
        g.tube([[.046*k,.26*j,.043],[.138*k,.323*j,.086],[.231*k,.28*j,.122],
          [.241*k,.219*j,.146],[.198*k,.218*j,.17]],.049,{steps:6})
        g.skin([[[.167*k,.173*j,.09],[.239*k,.158*j,.13],[.297*k,.176*j,.09]],
          [[.21*k,.195*j,.123],[.286*k,.254*j,.177],[.356*k,.231*j,.109]],
          [[.296*k,.289*j,.07],[.315*k,.352*j,.097],[.341*k,.273*j,.057]]])
      }
    }
    for(const [u,v] of [[-.092,.149],[.092,.149],[0,-.131]]){
      g.child(u,v,0).slab([[-.04,-.024],[-.056,.031],[-.019,.004],[0,.032],
        [.019,.004],[.056,.031],[.04,-.024]],.138,.052)
    }
  }else boss(point(0,0),.15)
}

function portal(f,r,head,spring){
  const draw=mouldings(f),path=[[-r,-.38],...head,[r,-.38]]
  section(path,[[0,0],[.054,.074],[.08,.074],[.116,.036],[.158,.081],[.192,.081],[.202,0]],
    (...q)=>draw(light,...q))
  hood(f,1.61,spring,spring+r+.34)
  for(const k of sides){
    headStop(f,k*1.664,spring,'locks')
    foliage(f,k*1.269,spring+1.232,.22)
    f.box(k*1.385,.078,.068,.33,.91,.169,stone)
    for(let i=0;i<6;i++){
      const a=.11+i*.089,u=1.481*Math.cos(a),v=1.481*Math.sin(a)
      for(const flip of [false,true]){
        const x=flip?v:u,y=flip?u:v
        petal(draw,k*x,spring+y,0,k*(1.51-x)*.788,(1.48-y)*.59,.052)
      }
    }
  }
  // Panelled soffit between the outer hollow and the rear arris.
  for(let i=0;i<16;i++){
    const path=(t,z,offset)=>{
      const a=(i+t)*pi/16
      return [(r-offset)*Math.cos(a),spring+(r-offset)*Math.sin(a),z]
    }
    const edge=(d,v)=>[path(.08+d,-.07-d*.42,v),path(.92-d,-.07-d*.42,v),
      path(.92-d,-.479+d*.42,v),path(.08+d,-.479+d*.42,v)]
    const a=edge(0,0),b=edge(.05,.023),c=edge(.13,0)
    for(let j=0;j<4;j++){
      const k=(j+1)%4
      draw(light,a[j],a[k],b[k],b[j])
      draw(ash,b[j],b[k],c[k],c[j])
    }
  }
}
function hood(f,w,base,y){
  const draw=mouldings(f)
  section([[-w,base],[-w,y],[w,y],[w,base]],[[0,.007],[.027,.118],[.052,.158],[.089,.158],[.128,.016],[.128,0]],
    (...q)=>draw(light,...q))
}

// The petals in Geograph 4722450 spring from a small semicircle.
// Each loop has a pair of scrolls reaching the next loop at the rim.
function ironGate(f,r,spring,foot){
  f=retain(f,'Schools passage gates')
  const draw=mouldings(f,90)
  function strip(p,w=.009){
    section(p,[[-w,-.01],[-w,.01],[w,.01],[w,-.01]],(...q)=>draw(metal,...q))
  }
  f.box(0,spring,0,2*r,.046,.072,iron)
  for(const radius of [.175,.302,r-.04])strip(archPath(0,spring,radius,radius,false,16),.014)
  for(let i=-4;i<=4;i++){
    const a=pi*i/9,c=Math.cos(a),s=Math.sin(a)
    const pt=(u,v)=>[u*c+v*s,spring+v*c-u*s]
    strip([pt(-.026,.164),pt(-.084,.671),...samples(8,t=>pt(-.084*Math.cos(pi*t),.75+.108*Math.sin(pi*t))),
      pt(.084,.671),pt(.026,.164)])
    strip([pt(0,.857),pt(0,r-.04)])
    for(const k of sides){
      const coil=samples(10,t=>{
        const b=2*pi*t,v=.016+.066*t
        return pt(k*(.106+v*Math.cos(b)),.986+v*Math.sin(b))
      })
      strip([...coil,pt(k*.19,Math.sqrt((r-.04)**2-.19**2))],.008)
    }
  }
  for(const k of sides){
    const gate=face(f,k*(r-.067),-.595,-k*right)
    for(let i=-4;i<=4;i++)gate.box(i*.134,(spring+foot)/2,0,.023,spring-foot,.023,iron)
    for(const y of [foot+.108,foot+.59,spring-.174,spring-.054])gate.box(0,y,0,1.18,.043,.059,iron)
    for(const y of [foot+.108,spring-.174]){
      gate.cyl(k*.572,y,0,.055,.055,.102,iron,8)
      gate.box(k*.572,y,-.049,.036,.035,.109,iron)
    }
    gate.obstacle(0,0,1.18,.07)
  }
}
// Clark pp.12–13 found both shields stripped. Retain the cut stone
// supporters (Geograph 7917319, 7917314), omit the later painted arms.
function achievement(f,south){
  const draw=mouldings(f,90),trace=stoneTrace(draw),y=5.86
  f.box(0,y,.042,1.28,1.26,.138,shade)
  const ring=d=>rect(-d,y-d,d,y+d)
  trace.bevel(ash,ring(.65),0,ring(.604),.176)
  trace.bevel(light,ring(.604),.176,ring(.546),.176)
  trace.bevel(ash,ring(.546),.176,ring(.492),.11)
  const shield=[[-.171,y+.15],[.171,y+.15],[.169,y-.123],[.124,y-.209],[0,y-.283],
    [-.124,y-.209],[-.169,y-.123]]
  trace.bevel(ash,shield,.112,shield,.228)
  trace.plane(light,.228,shield)
  for(const k of sides){
    // High wings and folded arms in the north, crouched beasts to the south.
    const path=points=>points.map(([x,h])=>[x*k,y+h])
    function cut(outline,front){
      const p=path(outline)
      trace.bevel(ash,p,.103,p,front)
      trace.plane(light,front,p)
    }
    const u=k*.329
    if(south){
      cut([[.316,.198],[.401,.154],[.49,-.067],[.443,-.249],[.464,-.421],
        [.379,-.421],[.382,-.188],[.32,-.31],[.187,-.423],[.14,-.403],[.27,-.251],
        [.279,-.088],[.185,-.011],[.19,.044],[.276,.012]],.176)
      f.ball(u,y+.198,.179,.098,.104,.06,stone)
      f.ball(u,y+.178,.233,.052,.043,.034,dress)
      for(const j of sides)f.ball(u+j*.073,y+.263,.17,.032,.035,.041,stone)
      cut([[.02,.338],[.26,.456],[.435,.385],[.489,.306],[.407,.258],
        [.339,.347],[.259,.29],[.137,.226],[.048,.244]],.152)
      f.beam(k*.117,y+.144,.201,k*.022,y+.259,.201,.046,dress)
    }else{
      cut([[.258,.19],[.42,.277],[.491,.197],[.481,-.148],[.337,.041],
        [.238,-.125],[.177,.138]],.154)
      cut([[.286,.213],[.372,.189],[.349,.026],[.389,-.292],[.304,-.374],
        [.197,-.345],[.277,-.061],[.239,.147]],.181)
      f.ball(u,y+.268,.17,.067,.091,.059,stone)
      f.ball(u,y+.266,.205,.049,.065,.053,dress)
      f.beam(u,y+.124,.205,k*.175,y-.038,.192,.042,stone)
      f.beam(k*.283,y+.111,.207,k*.391,y+.168,.204,.048,stone)
      f.box(k*.31,y-.379,.142,.219,.067,.087,stone)
    }
  }
  if(south){
    const ring=(r)=>samples(24,t=>[r*Math.sin(2*pi*t),y-.066+r*Math.cos(2*pi*t)],true)
    trace.plane(ash,.187,ring(.246),[ring(.211)])
    f.box(0,y+.264,.159,.192,.206,.115,stone)
    f.box(0,y+.192,.213,.244,.04,.035,dress)
    const arch=archPath(0,7.243,.437,.295,false,10)
    const panel=[[-.65,6.495],[-.65,7.243],...arch,[.65,7.243],[.65,6.495]]
    trace.plane(ash,.021,panel)
    section(panel,[[0,0],[.018,.078],[.055,.078],[.066,0]],(...p)=>draw(recess,...p))
    f.sign('GVIL HERBERT\nPEMBROCHIÆ COMES\nREGII HOSPITII CAMERARIVS\nHONORATISSIMVS ACADEMIÆ\nCANCELLARIVS',0,6.90,.027,1.27,.732,'#b19a78',gilt)
  }
}
// Clark, A Bodleian Guide for Visitors (1906) pp. 2–5 and RCHME,
// Schools Quadrangle door. The gates stand open here as for the June
// procession. The bottom four fields of EACH wicket have no arms.
// The painted charges are reduced to the legible shapes in the photos.
const red=new Color('#ab3933'),blue=new Color('#314776'),gold=new Color('#dba94e')
const argent=new Color('#eee1c3'),green=new Color('#42634d')
const bearings=[
  [blue,argent,'book'],[red,blue,'quarters'],[blue,gold,'quarters'],[blue,gold,'cross'],
  [red,argent,'orle'],[gold,red,'chevrons'],[argent,metal,'bends'],
  [red,gold,'bars'],[argent,red,'three'],[argent,metal,'chevrons'],
  [argent,blue,'thirds'],[gold,red,'chevrons'],[argent,metal,'lozenges'],
  [argent,red,'thirds'],[argent,gold,'thirds'],[metal,argent,'chevrons'],
  [gold,blue,'bend'],[gold,red,'thirds'],[green,argent,'bars'],[red,argent,'chevrons']
]
function shield(draw,id,x,y,size){
  const [ground,charge,shape]=bearings[id]
  const trace=stoneTrace(draw),edge=[[-1,1],[1,1],[1,-.25],[.71,-.73],[0,-1.11],[-.71,-.73],[-1,-.25]]
  const fit=(outline,scale=1)=>outline.map(([u,v])=>[x+u*size*scale,y+v*size*scale])
  const paint=(col,p)=>trace.plane(col,.126,fit(p))
  trace.bevel(bead,fit(edge,1.14),.04,fit(edge,1.04),.121)
  trace.bevel(gold,fit(edge,1.04),.121,fit(edge),.124)
  trace.plane(ground,.124,fit(edge))
  if(shape==='book'){
    for(const k of sides)paint(argent,[[0,-.28],[k*.69,-.23],[k*.69,.38],[0,.31]])
    for(const [u,v] of [[-.48,.71],[.48,.71],[0,-.64]])
      paint(gold,[[u-.22,v+.12],[u,v],[u+.22,v+.12],[u+.17,v-.12],[u-.17,v-.12]])
  }
  if(shape==='orle')trace.plane(charge,.126,fit(edge,.82),[fit(edge,.58)])
  if(shape==='thirds')for(const k of sides)
    paint(k<0?charge:metal,[[k*.32,.95],[k*.96,.95],[k*.96,-.23],[k*.32,-.84]])
  if(shape==='chevrons')for(const v of [.84,.23])
    paint(charge,[[-.91,v-.58],[0,v],[.91,v-.58],[.91,v-.79],[0,v-.22],[-.91,v-.79]])
  if(shape==='bends'||shape==='bend'){
    paint(charge,[[-.93,.92],[-.59,.92],[.76,-.48],[.5,-.69],[-.93,.67]])
    if(shape==='bends')paint(charge,[[-.93,.38],[-.93,.07],[.12,-.91],[.34,-.8]])
  }
  if(shape==='cross'){
    paint(charge,rect(-.12,-.92,.12,.97))
    for(const k of sides)paint(charge,rect(.12*k,.04,.94*k,.29))
  }
  if(shape==='three')for(const [u,v] of [[-.46,.57],[.46,.57],[0,-.38]])
    paint(charge,[[u-.33,v+.22],[u,v+.12],[u+.33,v+.22],[u,v-.32]])
  if(shape==='bars')for(const v of [-.42,.09,.59])paint(charge,rect(-.62,v,.62,v+.2))
  if(shape==='lozenges')for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){
    const u=i*.62,v=.18+j*.52
    paint(charge,[[u-.31,v],[u,v+.26],[u+.31,v],[u,v-.26]])
  }
  if(shape==='quarters'){
    paint(charge,rect(-.96,.13,0,.96))
    paint(charge,[[0,.12],[.96,.12],[.96,-.22],[.69,-.71],[0,-1.05]])
  }
}

function stud(draw,col,x,y,z,r,h){
  const corners=rect(x-r,y-r,x+r,y+r)
  for(let i=0;i<4;i++)draw(col,[...corners[i],z],[...corners[(i+1)%4],z],[x,y,z+h])
}

function greatLeaves(g,r,depth,spring){
  for(const k of sides){
    // Clark plate II. The low gate opens in two leaves ahead of
    // the woodwork. The position of the second fold is inferred.
    for(const part of [-1,1]){
      const rail=retain(face(g,k*(r-.092+.034*part),depth+.811,-k*right),'Great Gate rail')
      for(const h of [.039,.843])rail.box(0,h,0,.963,.033,.031,iron)
      for(let i=-2;i<=2;i++){
        rail.box(.228*i,.425,0,.022,.969,.022,iron)
        rail.cyl(.228*i,.931,0,.003,.041,.119,iron,4)
      }
      for(const y of [.039,.843]){
        rail.cyl(-k*.46,y,0,.033,.033,.084,iron,8)
        if(part===1)rail.box(k*.46,y,-.038,.042,.041,.118,iron)
      }
      rail.obstacle(0,0,.968,.036)
    }
    const f=retain(face(g,k*r,depth-r/2,-k*right),'Great Gate leaves')
    const p=[[k*r/2,-.04],...samples(20,t=>[k*r*(Math.cos(right*t)-.5),spring+(r-.034)*Math.sin(right*t)]),[-k*r/2,-.04]]
    const trace=stoneTrace(mouldings(f)),draw=mouldings(f,48)
    trace.plane(wood,.04,p)
    trace.bevel(cut,p,.04,p,-.083)
    trace.plane(wood,-.083,p)
    f.obstacle(0,0,r,.17)
    // The outer stile dies into the arch one panel below the meeting stile.
    const edge=(u,d)=>spring+Math.sqrt((r-d)**2-u*u)
    const rows=[.089,.817,1.57,2.35,3.115,4.10]
    const ids=k<0?[[null,null,18],[null,null,16],[12,11,10],[6,5,4],[1,0]]:
      [[null,null,19],[null,null,17],[13,14,15],[7,8,9],[2,3]]
    for(let j=0;j<5;j++)for(const [i,id] of ids[j].entries()){
      const l=.045+i*.609,h=l+.609,b=rows[j],t=rows[j+1],x=k*((l+h-r)/2)
      const curved=j===4||i===2&&j===3
      function contour(d){
        const side=l+d,end=h-d,head=v=>k*(side+(end-side)*v-r/2)
        return [[head(0),b+d],[head(1),b+d],...samples(curved?6:1,v=>{
          const u=side+(end-side)*(1-v)
          return [head(1-v),curved?Math.min(t-d,edge(u,d+.035)):t-d]
        })]
      }
      trace.bevel(cut,contour(.008),.04,contour(.039),.126)
      trace.bevel(bead,contour(.039),.126,contour(.073),.135)
      trace.bevel(wood,contour(.073),.135,contour(.106),.04)
      const y=(b+(curved?Math.min(t,edge(h-.137,.069)):t))/2
      const size=Math.min(.12,(y-b)*.38)
      if(id!==null)shield(draw,id,x,y,size)
      else stud(draw,bead,x,y,.04,.113,.082)
      for(const sign of sides)for(let a=-1;a<=1;a++)for(const v of [1.55,2.28]){
        const u=x+.124*a,Y=y+v*sign*size
        if(Y+.048>edge(Math.abs(k*u+r/2)+.048,.127))continue
        if((a===0)===(i%2===0))
          stud(draw,bead,u,Y,.04,.048,.044)
        else stud(draw,wood,u,Y,.04,.044,.064)
      }
    }
    for(const y of [.093,1.51,2.39])f.box(0,y,-.095,r-.069,.072,.044,iron)
    for(let i=0;i<10;i++)f.box(k*(r/2-.062),.108+i*.199,.054,.036,.036,.064,iron,0,pi/4)
  }
}

// Clark, A Bodleian Guide for Visitors (1906), plans and pp. 14–16,
// 33, 75. Letters checked on Meynell, God's Gift of Music (Eden,
// 23 Feb 2025), slide 4 and LDA Bulletin 51:1 p.6. The split brace on
// Languages reads as two lines here. Paint shades inferred for 1905.
const titles={
  NW:'BIBLIOTHECA BODLEIANA\nSCHOLA VETVS IVRISPRVDENTIAE',
  SW:'BIBLIOTHECA BODLEIANA\nSCHOLA VETVS MEDICINAE',
  moral:'SCHOLA MORALIS PHILOSOPHIAE',grammar:'SCHOLA GRAMMATICAE ET HISTORIAE',
  natural:'SCHOLA NATURALIS PHILOSOPHIAE',music:'SCHOLA MVSICAE',
  metaphysics:'SCHOLA METAPHYSICAE',logic:'SCHOLA LOGICAE',
  NE:'SCHOLA LINGVARVM HEBRAICAE ET GRAECAE\nSCHOLA GEOMETRIAE ET ARITHMETICAE',
  SE:'SCHOLA ASTRONOMIAE ET RHETORICAE'
}

// 1901 portrait stops. Follow the circuit clockwise from the NW
// corner, Plato and Aristotle to Humfrey and Bodley. Headgear,
// hairline and beard from the door photographs, physiognomy approximate.
const stops={
  moral:['beard','beard'],grammar:['veil','beard'],NE:['cap','cap'],
  metaphysics:['cap','cap'],logic:['locks','locks'],SE:['cap','beard'],
  music:['cap','locks'],natural:['crown','ruff']
}
function headStop(f,x,y,kind){
  const draw=mouldings(f,48),trace=stoneTrace(draw)
  const ring=(v,w,d)=>samples(8,t=>[x+w*Math.sin(t*2*pi),y+v,.139+d*Math.cos(t*2*pi)],true)
  const long=kind==='beard'||kind==='ruff'
  const crown=kind==='crown'||kind==='cap'
  const rows=[[-.148,.034,.077],[-.116,.081,.107],[-.026,.107,.125],[.082,.101,.12],[.121,.072,.083],[.144,.023,.029]]
  patch(f,48)(light,rows.map(a=>ring(...a)),{wrap:true})
  f.box(x,y,.068,.19,.222,.153,stone)
  for(const k of sides){
    const u=x+k*.05
    trace.plane(recess,.252,[[u-.026,y+.015],[u,y+.024],[u+.026,y+.018],[u,y+.004]])
    draw(light,[x,y+.045,.264],[x+k*.091,y+.057,.23],[u,y+.028,.269])
    draw(ash,[x,y+.046,.263],[x+k*.029,y-.039,.252],[x,y-.029,.306])
    if(kind==='locks'||kind==='veil'||kind==='beard'){
      const v=kind==='beard'?-.052:-.134
      draw(ash,[x+k*.069,y+.114,.208],[x+k*.117,y+.08,.119],
        [x+k*.142,y+v,.197],[x+k*.092,y+v,.225])
      draw(light,[x+k*.069,y+.114,.208],[x+k*.092,y+v,.225],[x+k*.078,y+.01,.254])
    }
  }
  trace.plane(recess,.25,[[x-.041,y-.066],[x+.042,y-.066],[x,y-.077]])
  if(long)patch(f,48)(ash,[ring(-.06,.091,.117),ring(-.131,.079,.134),ring(-.201,.03,.1)],{wrap:true})
  if(crown){
    patch(f,48)(ash,[ring(.071,.103,.12),ring(.083,.148,.143),ring(.12,.135,.135),ring(.158,.053,.063)],{wrap:true})
    if(kind==='crown')for(let i=-2;i<=2;i++){
      const u=x+i*.053
      draw(light,[u-.026,y+.104,.254],[u+.026,y+.104,.254],[u,y+.182,.254])
    }
  }
}

// A midrib between the two angled cuts gives grazing light a line
// to pick out even when the spandrel is seen almost edge-on.
function petal(draw,x,y,z,u,v,w){
  const h=Math.hypot(u,v),a=[x,y,z],b=[x+u,y+v,z],m=[x+u*.58,y+v*.58,z+w*.9]
  for(const k of sides){
    const c=[m[0]-k*w*v/h,m[1]+k*w*u/h,z]
    draw(light,a,c,m)
    draw(ash,b,c,m)
  }
}
function foliage(f,x,y,r){
  const draw=mouldings(f,90)
  const n=r<.13?5:10
  for(let i=0;i<n;i++){
    const t=i*2*pi/n
    petal(draw,x,y,.001,r*Math.sin(t),r*Math.cos(t),r*.24)
  }
  stud(draw,ash,x,y,.001,r*.184,r*.291)
}

// RCHME pp.3–4. The southern stair has roses, the northern the
// thistle and lily. The long serrated leaf runs right up to the label
// over Natural Philosophy (Wikimedia, 'Schola Naturalis').
function spandrel(f,draw,name,j){
  const x=j*.765,y=2.655
  if(name==='natural'||name==='music'){
    const start=[j*.884,2.562,.002],end=[j*.231,2.731,.002]
    const mid=t=>[start[0]*(1-t)+end[0]*t,2.562+.169*t,.049]
    for(const s of sides){
      for(let n=0;n<6;n++){
        const t=n/6,h=s*.105*(1-t)
        const a=mid(t),b=mid(t+1/6)
        const edge=[a[0]-.023*j,a[1]+h,.002],tip=[b[0],b[1]+h,.002]
        draw(ash,a,b,tip,edge)
        draw(light,b,tip,[tip[0]+.038*j,tip[1]-.032*s,.019])
      }
    }
    return
  }
  if(name==='NE'){
    const g=carving(f,{x,y,range:48,colour:stone})
    if(j<0){
      g.slab([[-.016,-.097],[-.014,-.051],[-.073,.002],[-.038,.04],[.034,.04],
        [.069,0],[.015,-.049],[.013,-.097]],0,.039,.008)
      for(let i=-2;i<=2;i++)petal(draw,x+.013*i,y+.024,.017,i*.019,.062-.008*Math.abs(i),.016)
    }else{
      for(const k of sides)g.slab([[0,-.056],[.025*k,.044],[.061*k,.069],
        [.081*k,.04],[.066*k,-.003],[.045*k,.021],[.036*k,-.029]],0,.033,.006)
      petal(draw,x,y-.076,.001,0,.159,.032)
      g.block(0,-.036,.007,.115,.022,.041)
    }
  }else foliage(f,x,y,.096)
  for(let m=0;m<4;m++){
    const u=.655-m*.105
    petal(draw,j*u,2.618+.242*(.655-u),.002,-j*.133,.065,.03)
  }
}

export function door(wall,x,name,open=false,depth=.50){
  const f=face(wall,x,0),draw=mouldings(f),trace=stoneTrace(draw)
  const head=[[-.90,2.19],[-.891,2.255],[-.864,2.308],[-.816,2.352],[-.75,2.385],[0,2.64],
    [.75,2.385],[.816,2.352],[.864,2.308],[.891,2.255],[.90,2.19]]
  const fill=[...head,[.9,3],[-.9,3]]
  trace.plane(ash,.002,fill)
  trace.plane(ash,-depth,fill)
  section(head,[[0,-depth],[0,.002]],(...q)=>draw(recess,...q))
  section([[-.9,-.34],...head,[.9,-.34]],[[0,-.008],[.047,.06],[.062,.06],[.099,.033],[.132,.077],[.158,.077],[.173,0]],
    (...q)=>draw(light,...q))
  hood(f,1.04,open?1.54:2.23,3.10)
  f.box(0,2.933,.042,2.036,.317,.079,'#562b24')
  f.sign(titles[name],0,2.933,.084,1.98,.273,'#243044',gilt)
  // Fold right back on an offset pintle. The slight splay keeps
  // the handle clear of the rainwater hopper's foot at the corner.
  const k=name==='NW'?1:-1,angle=.21,pivot=.887
  const leaf=open?face(f,k*(pivot+.865*Math.cos(angle)),.34+.865*Math.sin(angle),k*(pi-angle)):
    face(f,0,-.215)
  const sill=open?(name==='NW'?0:-.16):name==='moral'||name==='grammar'?.26:.07
  if(open)leaf.obstacle(0,-.031,1.73,.185)
  // One wide leaf under the fixed head. Its iron straps show on the
  // reverse when folded out clear of the first turn of the stairs.
  const foot=open?sill+.024:sill-.38,lintel=open?2.27:2.193
  leaf.box(0,(foot+lintel)/2,0,open?1.73:1.8,lintel-foot,.093,oak)
  if(open){
    const arch=[[-.871,lintel],...head.slice(2,-2),[.871,lintel]]
    trace.plane(wood,-.166,arch)
    trace.bevel(cut,arch,-.166,arch,-.249)
    trace.plane(wood,-.249,arch)
    reverse(leaf,k,foot,lintel)
    const pintle=retain(f,'Bodleian offset pintles')
    for(const h of [foot+.164,lintel-.299]){
      pintle.box(k*(pivot-.052),h,.208,.044,.046,.462,iron)
      pintle.box(k*(pivot+.043),h,.024,.228,.046,.059,iron)
      pintle.box(k*(pivot-.029),h,.433,.092,.046,.05,iron)
    }
  }else{
    trace.plane(wood,-.166,head)
    const height=sill+.025
    f.box(0,height-.078,-.04,1.79,.156,.738,dress)
    for(const [i,kind] of stops[name].entries())headStop(f,i===0?-1.116:1.116,2.215,kind)
  }
  f.box(0,lintel+.034,-.176,1.735,.068,.08,oak)
  for(let i=-8;i<=8;i++){
    const u=i*.09,y=2.592-.343*Math.abs(u)
    const fluting=[[u-.029,lintel+.047],[u-.029,y-.022],[u,y],[u+.029,y-.022],[u+.029,lintel+.047]]
    section(fluting,[[0,-.165],[.009,-.151],[.018,-.165]],(...p)=>draw(bead,...p))
  }
  for(const j of sides)spandrel(f,draw,name,j)
  panels(leaf,name,sill)
}

// Reconstructed inside face. Each ledge bears a tapered strap with
// a rolled eye on the hinge end. Keep the hinge on the jamb side.
function reverse(leaf,k,b,t){
  const f=face(leaf,0,-.0465,pi),draw=mouldings(f,48),trace=stoneTrace(draw)
  const hinge=-k
  for(let i=-4;i<=4;i++){
    const u=i*.179
    section([[u,b],[u,t]],[[-.009,0],[0,.005],[.007,.001]],(...p)=>draw(cut,...p))
  }
  for(const y of [b+.22,t-.243]){
    const ledge=rect(-.824,y-.093,.832,y+.093),inset=rect(-.812,y-.075,.818,y+.075)
    trace.bevel(cut,ledge,0,inset,.034)
    trace.plane(wood,.034,inset)
    const strap=[[.836,-.057],[.836,.058],[-.481,.022],[-.559,.057],[-.637,0],
      [-.559,-.057],[-.481,-.022]].map(([u,v])=>[u*hinge,y+v])
    trace.bevel(metal,strap,.034,strap,.061)
    trace.plane(metal,.061,strap)
    for(let i=-3;i<=4;i++)stud(draw,metal,hinge*i*.179,y,.061,.017,.021)
    const pin=retain(f,'Bodleian stair hinges')
    pin.cyl(hinge*.839,y,.05,.035,.035,.165,iron,8)
  }
  const latch=carving(f,{range:48,colour:iron})
  latch.block(-hinge*.714,1.106,-.002,.208,.154,.064,.008)
  latch.tube([[-.79,1.144,.049],[-.686,1.143,.1],[-.521,1.143,.082]].map(([u,v,w])=>[u*hinge,v,w]),.013)
}

// W-S stair door has four staggered files. W-N and the east stairs
// have five files and level rails. Geograph 2441997, and Wikimedia
// 'Bodleian Old Library, door to the school of medicine-L1002884'.
// The north wing leaves are inferred from the surviving return.
function panels(f,name,sill){
  const draw=mouldings(f,48),trace=stoneTrace(draw)
  function nail(x,y,z=.046){stud(draw,metal,x,y,z,.014,.021)}
  function field(l,b,r,t){
    const p=rect(l,b,r,t),inner=rect(l+.031,b+.031,r-.031,t-.031)
    trace.bevel(bead,p,.046,rect(l+.011,b+.011,r-.011,t-.011),.069)
    trace.bevel(cut,rect(l+.011,b+.011,r-.011,t-.011),.069,inner,.051)
    trace.plane(wood,.051,inner)
  }
  if(name==='natural'||name==='music'){
    // Paired diamonds and a stepped cross survive on the south.
    for(const k of sides){
      for(let i=0;i<4;i++){
        const u=k*(.196+i*.2)
        draw(cut,[u-.005,sill,.048],[u+.005,sill,.048],[u+.005,2.194,.048],[u-.005,2.194,.048])
      }
      for(const y of [.46,1.797])diamond(k*.476,y,.142,.235)
      const path=[[0,.556],[.19,.556],[.19,.764],[.429,.764],[.429,1.458],
        [.19,1.458],[.19,1.673],[0,1.673]]
      const jamb=[[-.034,.046],[-.017,.076],[.017,.076],[.034,.046]]
      for(const points of [path,[[.429,1.11],[.809,1.11]],[[0,.556],[0,.112]]]){
        if(k===1&&points[0][0]===0&&points.length===2)continue
        section(points.map(([x,y])=>[k*x,y]),jamb,(a,b,c,d)=>draw(bead,a,b,c,d))
      }
      for(const [x,y] of path.slice(1,-1))nail(k*x,y,.076)
      for(let i=0;i<3;i++)nail(k*.429,.937+i*.176,.076)
      for(const x of [.551,.723])nail(k*x,1.11,.076)
    }
    diamond(0,1.11,.149,.254)
    for(const k of sides)for(let i=0;i<=10;i++)nail(k*.838,.145+i*.19)
    if(name==='natural'){
      // Clark p.75 quotes the board and describes admission by knocker.
      const board=rect(-.359,1.904,.359,2.141)
      trace.bevel(cut,board,.046,board,.076)
      trace.plane(wood,.076,board)
      f.sign('HOPE COLLECTION OF\nENGRAVED PORTRAITS AND BOOKS',0,2.022,.078,.697,.218,'#302419',gilt)
      const knocker=carving(f,{range:48,colour:iron})
      knocker.block(0,1.845,.044,.101,.066,.055,.014)
      knocker.tube([[0,1.854,.091],[0,1.842,.148],[0,1.718,.126],[0,1.684,.096]],.021)
      knocker.oval(0,1.703,.121,.034,.046,.036,6)
    }
  }else{
    const stagger=name==='SW',n=stagger?4:5,w=1.64/n
    for(let i=0;i<=n;i++){
      const x=-.82+i*w
      for(let j=0;j<=10;j++)nail(x,sill+.13+j*(2.04-sill)/10)
      if(i===n)continue
      const rows=stagger?(i%2?[0,.143,.429,.714,1]:[0,.286,.571,.857,1]):[0,.29,.648,1]
      const height=u=>sill+.126+(2.035-sill)*u
      for(let j=1;j<rows.length;j++){
        const b=height(rows[j-1]),t=height(rows[j])
        field(x+.023,b+.021,x+w-.023,t-.021)
        nail(x+w/2,t)
      }
    }
  }
  function diamond(x,y,w,h){
    const p=d=>[[x-w+d,y],[x,y+h-2*d],[x+w-d,y],[x,y-h+2*d]]
    trace.bevel(bead,p(0),.046,p(.018),.078)
    trace.bevel(cut,p(.018),.078,p(.048),.049)
    for(const [a,b] of p(.064))nail(a,b)
  }
  const grip=name==='SW'||name==='NE'?.574:-.574
  const handle=carving(f,{x:grip,y:1.21,range:48,colour:iron})
  for(const k of sides)handle.child(0,k*.123,0,1,pi/4).block(0,0,.045,.069,.069,.048,.009)
  handle.tube([[0,-.123,.089],[0,-.108,.152],[0,.108,.152],[0,.123,.089]],.014)
}
