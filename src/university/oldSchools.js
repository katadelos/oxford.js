import {schoolsOrigin,schoolsAngle} from '../survey/radcliffeSurvey.js'
import {fiveOrders} from './fiveOrders.js'
import {placed} from '../core/placement.js'
import {divinitySchool} from './divinitySchool.js'
import {arcade,archHead,curve,spire,tracery,vault} from './schoolsFabric.js'
import {face as plane,sides,pi} from '../districts/central/highSouthStone.js'
import {masonry} from '../districts/west/castle.js'
import {site} from '../core/site.js'
import {pendant} from '../districts/central/pavement.js'

// South-west corner of Schools Quadrangle. NLS 25-inch plan, EA 1 m
// DSM minus DTM and the 2013 Old Bodleian Conservation Plan §§3.3.1–2.
// The openings are set out from the end walls, not the centre of the quad.
const stone='#bea988',light='#dac8a3',pale='#e3d4af',shadow='#857455',lead='#605f60'
const honey='#c7af84',leadPipe='#4b4641',glass='#303c40',oak='#513520',iron='#342f27',right=Math.PI/2
export function oldSchools(){
  const s=site(0,0,...schoolsOrigin,-schoolsAngle)
  function range(x,z,w,d,eave,rise,along=false){
    masonry(s,x,eave/2-.48,z,w,eave+.96,d,stone,0,'ashlar')
    s.block(x,z,w,d)
    const a=along?right:0,l=along?d:w,b=along?w:d
    for(const k of [-1,1]){
      s.box(x+(along?k*b/4:0),eave+rise/2,z+(along?0:k*b/4),l,.18,
        Math.hypot(rise,b/2),lead,a,0,k*Math.atan2(rise,b/2))
      s.gable(x+(along?0:k*(l/2-.11)),eave,z+(along?k*(l/2-.11):0),.22,rise,b,stone,a)
    }
    s.box(x,eave+rise,z,l,.16,.2,'#88827b',a)
  }
  // RCHME (1939), Bodleian ground plan and plate, Gate-Hall vault.
  // Three star vaults run through each narrow range. The great gate
  // has one lierne vault between paired, studded oak doors.
  function passage(x,z,w,d,along=false){
    const g=plane(s,x,z,along?right:0)
    const r=w/2,h=2.15+r
    g.footprint(0,0,w,d)
    for(const k of sides){
      const end=plane(g,0,k*d/2,k>0?0:pi)
      archHead(end,r,2.15,r,h+.24,.34,stone,0)
      for(const a of sides){
        for(let i=0;i<4;i++){
          const b=pi*(i+.5)/8
          const u=r+.34
          end.box(a*u*Math.cos(b),2.15+u*Math.sin(b),.24,.133,.133,.09,pale,0,pi/4)
        }
        end.box(a*(r+.32),2.16,.13,.6,.19,.41,pale)
      }
      end.box(0,h+.36,.071,w+1.12,.14,.51,light)
    }
    g.box(0,(16+h+.21)/2,0,w,16-h-.21,d,stone)
    vault(plane(g,0,0,right),d-.61,w,2.21,r+.15,along?1:3,'passage')
    pendant(g,0,h+.04,0)
    if(along){
      // University arms in the vault and the carved stops beside the oriel.
      const outer=plane(g,0,d/2)
      for(const k of sides){
        outer.box(k*2.32,3.28,.09,.133,2.37,.33,pale)
        outer.ball(k*2.33,2.21,.243,.172,.172,.18,honey)
        outer.ball(k*2.33,2.19,.347,.091,.137,.141,pale)
        outer.ball(k*1.93,3.98,.14,.241,.267,.129,shadow)
        outer.box(k*1.93,3.99,.233,.25,.25,.094,honey,0,pi/4)
        for(let i=0;i<5;i++){
          const a=pi*i/2.5
          outer.ball(k*1.93+.274*Math.sin(a),3.98+.287*Math.cos(a),.21,.088,.094,.102,pale)
        }
      }
      g.cyl(0,h-.178,0,.274,.217,.137,shadow,8)
    }
    if(!along){
      // The open gates fold into the passage. A radial fan of wrought
      // iron fills the round head on the street side.
      const e=plane(g,0,z===-5?4.76:-4.76,z===-5?0:pi)
      e.box(0,2.15,0,w,.07,.095,iron)
      for(let i=-6;i<=6;i++){
        const a=i*pi/14
        e.beam(0,2.15,0,r*Math.sin(a),2.15+r*Math.cos(a),0,.024,iron)
      }
      for(let i=-5;i<=5;i++){
        const a=i*pi/12,u=.927*Math.sin(a),y=2.15+.927*Math.cos(a)
        curve(e,u,y,-.009,.095,.112,.027,iron,0,6)
      }
      for(const k of sides){
        const gate=plane(e,k*(r-.09),-.61,-k*right)
        for(let i=-4;i<=4;i++)gate.box(i*.127,1,0,.027,2.25,.027,iron)
        for(const y of [.16,.67,2.06])gate.box(0,y,0,1.14,.052,.08,iron)
        gate.obstacle(0,0,1.14,.087)
      }
    }
    if(along)for(const k of sides){
      const leaf=plane(g,k*(r-.09),d/2-1.27,-k*right)
      leaf.box(0,1.84,0,2.03,3.86,.148,oak)
      leaf.block(0,0,2.03,.148,false)
      for(let i=-1;i<=1;i++)for(let j=0;j<5;j++){
        const u=.63*i,y=.41+j*.71
        leaf.box(u,y,.071,.55,.62,.076,iron)
        leaf.box(u,y,.112,.43,.51,.074,oak)
        leaf.box(u,y,.164,.237,.237,.057,'#805834',0,pi/4)
        leaf.ball(u,y,.201,.061,.061,.034,light)
      }
    }
  }
  // Painted school titles and studded leaves. Door positions follow the
  // inventory plan. Lettering, colour and abbreviated legends inferred.
  function door(f,x,title,open=false){
    const g=plane(f,x,0)
    if(!open)g.box(0,1.32,.12,1.89,2.98,.32,iron)
    for(const k of sides){
      g.box(k*1.04,1.38,.185,.218,3.11,.33,light)
      const leaf=open?plane(g,k*.844,-.342,-k*right):plane(g,k*.44,.256)
      leaf.box(0,1.36,0,.846,2.79,.112,oak)
      for(let i=0;i<4;i++){
        const y=i*.66+.39
        leaf.box(0,y,.056,.682,.542,.079,'#432c1e')
        leaf.box(0,y,.109,.566,.425,.055,oak)
        leaf.ball(0,y,.157,.036,.036,.03,light)
      }
      g.beam(0,2.94,.35,k*.95,2.59,.35,.123,pale)
      g.box(k*.948,3.39,.25,.21,.59,.32,honey)
    }
    g.box(0,3.29,.159,2.19,.72,.359,shadow)
    g.box(0,3.73,.23,2.56,.17,.53,pale)
    g.sign(title,0,3.32,.353,2.04,.56,'#283436','#eaca85')
    g.box(0,.105,.293,2.28,.23,.71,light)
  }
  function face(x,z,a){
    const c=Math.cos(a),t=Math.sin(a)
    const X=(u,f)=>x+c*u+t*f,Z=(u,f)=>z-t*u+c*f
    const box=(u,y,f,w,h,d,col)=>s.box(X(u,f),y,Z(u,f),w,h,d,col,a)
    const line=(u,y,v,Y,f,w,col)=>s.beam(X(u,f),y,Z(u,f),X(v,f),Y,Z(v,f),w,col)
    function band(l,r,y,h,d,col){box((l+r)/2,y,0,r-l,h,d,col)}
    function parapet(l,r,pins,y=16.3){
      band(l,r,y-.58,.35,.47,shadow)
      band(l,r,y-.4,.18,.63,pale)
      band(l,r,y,.72,.38,stone)
      const n=Math.round((r-l)/1.77),w=(r-l)/n
      for(let i=0;i<n;i++){
        const u=l+w*(i+.5)
        box(u,y+.63,0,w*.56,.57,.36,light)
        box(u,y+.94,0,w*.6,.11,.43,pale)
        box(u,y-.64,.21,.21,.33,.17,light)
        if(!(i%3)){
          local.ball(u,y-.67,.343,.147,.16,.182,shadow)
          local.ball(u,y-.72,.448,.096,.099,.119,light)
        }
      }
      for(const u of pins)spire(s,X(u,0),Z(u,0),y+.19,3.59)
    }
    const local=plane(s,x,z,a)
    function pane(u,y,w,h,n=4,bars=2,f=0){
      box(u,y,f+.027,w+.43,h+.42,.159,shadow)
      box(u,y,f+.074,w+.316,h+.297,.18,light)
      box(u,y,f+.148,w+.11,h+.1,.055,shadow)
      box(u,y,f+.179,w,h,.04,glass)
      for(let i=1;i<n;i++)box(u+w*(i/n-.5),y,f+.221,.092,h,.136,light)
      for(let i=1;i<=bars;i++)box(u,y+h*(i/(bars+1)-.5),f+.22,w,.11,.13,light)
      for(let i=0;i<n;i++){
        const v=u+w*((i+.5)/n-.5),top=y+h/2
        curve(local,v,top-.29,f+.23,w/(2*n),.287,.068,light,.13,6)
        for(const k of sides)line(v+k*w/(2*n),top-.11,v+k*.08,top-.217,f+.225,.044,pale)
      }
      if(n>=4)for(let i=1;i<=2*bars+1;i+=2)box(u,y+h*(i/(2*bars+2)-.5),f+.207,w,.025,.026,iron)
      box(u,y-h/2-.135,f+.12,w+.48,.15,.36,pale)
      box(u,y+h/2+.21,f+.155,w+.58,.12,.32,pale)
      for(const k of [-1,1])box(u+k*(w/2+.235),y+h/2+.045,f+.17,.106,.36,.22,light)
    }
    function arch(u,r){
      for(let i=0;i<18;i++){
        const p=i*Math.PI/18,q=(i+1)*Math.PI/18
        for(const [v,f,w,col] of [[r+.12,.12,.32,light],[r+.34,.25,.094,pale]]){
          line(u+v*Math.cos(p),2.15+v*Math.sin(p),u+v*Math.cos(q),2.15+v*Math.sin(q),f,w,col)
        }
      }
      for(const k of [-1,1]){
        box(u+k*(r+.14),1.02,.075,.32,2.3,.28,light)
        box(u+k*(r+.17),2.13,.16,.47,.17,.34,pale)
        box(u+k*(r+.34),1.03,.25,.095,2.2,.12,pale)
      }
    }
    function front(l,r,bays,pins,gate){
      for(const y of [5.14,10.48])band(l,r,y,.19,.48,light)
      for(const [p,q] of gate===undefined?[[l,r]]:[[l,gate-1.22],[gate+1.22,r]]){
        band(p,q,.21,.78,.36,shadow)
        band(p,q,.64,.18,.49,light)
      }
      parapet(l,r,pins)
      for(const u of bays){
        pane(u,2.79,2.17,2.46,4,1)
        pane(u,7.89,2.17,3.12)
        pane(u,13.18,2.17,3.27)
      }
      if(gate!==undefined){
        arch(gate,1.22)
        for(const k of sides){
          local.ball(gate+k*1.19,3.42,.213,.279,.262,.126,shadow)
          for(let i=0;i<5;i++)local.ball(gate+k*1.19+.17*Math.sin(i*1.257),3.42+.167*Math.cos(i*1.257),.323,.082,.094,.073,pale)
        }
        box(gate,3.98,.128,3.48,.211,.52,light)
        local.ball(gate,4.47,.16,.48,.479,.213,shadow)
        local.ball(gate,4.47,.29,.338,.381,.211,honey)
      }
    }
    return {box,pane,front,parapet,arch}
  }
  // Wall ends and returns on the OS plan in the rotated frame.
  for(const z of [-5,-45.5]){
    for(const [l,r] of [[0,17.43],[19.87,44.5]])range((l+r)/2,z,r-l,10,15.96,1.83)
    passage(18.65,z,2.44,10)
    for(const k of [-1,1])s.box(18.65,16.875,z+k*2.5,2.46,.18,5.33,lead,0,0,k*.351)
    const outward=z===-5?0:Math.PI
    const ext=face(0,z===-5?0:-50.5,outward),d=z===-5?1:-1
    ext.front(d===1?0:-44.5,d===1?44.5:0,[3.24,9.2,14.71,22.55,28.52,34.67,40.39].map(u=>u*d),
      [.27,6.1,12.1,18.4,24.45,30.63,36.8,44.19].map(u=>u*d),18.65*d)
    const inner=face(0,z===-5?-10:-40.5,outward+Math.PI)
    inner.front(d===1?-30:7.1,d===1?-7.1:30,[9.29,15.09,22.58,27.82].map(u=>-u*d),
      [7.45,13.1,18.7,24.5,29.7].map(u=>-u*d),-18.65*d)
    face(0,z,-right).front(-5,5,[0],[-4.65,4.65])
    const g=plane(s,0,d===1?-10:-40.5,outward+pi)
    door(g,-12.04*d,d===1?'SCHOLA MVSICÆ':'SCHOLA GRAMMATICÆ ET HISTORIÆ')
    door(g,-25.23*d,d===1?'SCHOLA NATVRALIS PHILOSOPHIÆ':'SCHOLA MORALIS PHILOSOPHIÆ')
    for(const u of [7.43,29.74]){
      g.cyl(-u*d,7.93,.31,.102,.123,15.82,leadPipe,8)
      for(const h of [5.26,10.61,15.47])g.box(-u*d,h,.307,.32,.33,.33,iron)
    }
  }
  for(const z of [-16.65,-33.85])range(39.75,z,9.5,13.3,15.96,1.83,true)
  passage(39.75,-25.25,3.9,9.5,true)
  const east=face(44.5,-25.25,right),west=face(35,-25.25,-right)
  for(const k of [-1,1]){
    const l=k===1?4.65:-25.25,r=k===1?25.25:-4.65
    east.front(l,r,[7.41*k,13.84*k,20.57*k],[6.7*k,12.7*k,18.69*k])
    west.front(k===1?4.65:-10.85,k===1?10.85:-4.65,[7.53*k],[10.32*k])
  }
  masonry(s,39.75,15.2,-25.25,9.5,21.68,9.3,stone,0,'ashlar')
  for(const side of [east,west]){
    side.arch(0,1.95)
    for(let j=0;j<5;j++){
      const y=5.15+j*5.18
      side.box(0,y,0,9.66,.35,.62,pale)
      side.box(0,y-.28,0,9.5,.19,.45,shadow)
    }
  }
  fiveOrders(s,east,west,face)
  // Stair towers occupy the re-entrant corners, including the half landings.
  for(const x of [4.28,32.53])for(const z of [-12.45,-38.05]){
    const w=x<10?5.64:5,dir=z> -25?-1:1
    const a=dir===1?0:pi,b=x<10?right:-right
    if(x>10)masonry(s,x,7.82,z,w,16.5,4.95,stone,0,'ashlar')
    else{
      masonry(s,x,13.72,z,w,4.7,4.95,stone,0,'ashlar')
      const flank=plane(s,7.1,z,right)
      const centre=dir*1.12
      for(const [l,r] of [[-2.475,centre-.74],[centre+.74,2.475]])
        flank.box((l+r)/2,5.46,-.19,r-l,12.12,.38,stone)
      let sill=-.6
      for(const y of [3.21,6.96,10.82]){
        flank.box(centre,(sill+y-.64)/2,-.19,1.48,y-.64-sill,.38,stone)
        tracery(plane(flank,centre,.157),0,y-.64,1.48,1.28,3,true)
        sill=y+.64
      }
      const wall=plane(s,0,z+dir*2.475,a)
      for(const [l,r] of [[1.51,4.8],[6.6,6.72]])
        wall.box(dir*(l+r)/2,5.46,-.21,r-l,12.12,.42,stone)
      wall.box(dir*5.7,7.22,-.21,1.8,8.58,.42,stone)
      archHead(plane(wall,dir*5.7,0),.9,2.55,.38,3,.42,stone,.13)
    }
    s.block(x,z,w,4.95)
    const end=face(x,z+dir*2.475,a),edge=face(x+Math.sign(b)*w/2,z,b)
    const out=plane(s,x,z+dir*2.475,a),side=plane(s,x+Math.sign(b)*w/2,z,b)
    end.parapet(-w/2,w/2,[-w/2+.23,w/2-.23])
    edge.parapet(-2.475,2.475,[])
    for(const y of [4.61,8.47,12.15]){
      out.box(0,y,.09,w,.18,.38,light)
      side.box(0,y,.09,4.96,.18,.38,light)
    }
    for(const y of [2.68,6.43,10.29,13.94]){
      if(x<10){
        if(y>3)arcade(out,0,y-1.78,.11,w-.14,3.45,7)
        else arcade(out,-dir*1.17,y-1.78,.11,2.93,3.45,4)
        arcade(side,0,y-1.78,.11,4.74,3.45,6)
      }
      const u=x>10?0:-dir*1.12
      if(y>3||x>10)end.pane(u,y,1.57,1.81,3,1,.079)
      if(x>10?y>3:y>12.5)edge.pane(-u,y+.53,1.48,1.28,3,0,.079)
    }
    if(x<10)door(out,dir*1.42,dir===1?'SCHOLA IVRISPRVDENTIÆ':'SCHOLA MEDICINÆ',true)
    else door(side,0,dir===1?'SCHOLA LINGVARVM':'SCHOLA ASTRONOMIÆ')
    s.box(x,16.09,z,w,.21,4.95,lead)
  }
  divinitySchool(placed(s,0,0,0,.46-s.height),face)
}
