import {face,pi,sides,pitch} from '../districts/central/highSouthStone.js'
import {dukeHumfrey} from './dukeHumfrey.js'
import {masonry} from '../districts/west/castle.js'
import {arcade,archHead,ash,curve,dark,gold,honey,lead,oak,pale,shade,spire,tracery,vault} from './schoolsFabric.js'

// c.1905. RCHME, An Inventory of the Historical Monuments in the City of
// Oxford (1939), Bodleian Library ground plan, plates of the Proscholium,
// north elevation and Divinity School vault, reproduced at
// astonrowant.wordpress.com/the-bodleian-library/ . Conservation Plan
// (2013) figs 17–20, and D. Iliff, Divinity School Interior 2 (2014).
// Furniture, boss carving and lighting are interpretations. The two
// doorways are shown open for passage between the university courts.
const right=pi/2
function portal(f,r,h,rise,depth,top){
  archHead(f,r,h,rise,top,depth,ash)
  for(const g of [f,face(f,0,-depth,pi)]){
    for(const w of [0,.18]){
      curve(g,0,h,.16-w*.4,r+w,rise+w,.14,pale)
      for(const k of sides)g.cyl(k*(r+w),h/2,.14-w*.4,.089,.104,h,pale,10)
    }
    for(const k of sides){
      g.box(k*(r+.17),h,.17,.44,.16,.46,honey)
      g.box(k*(r+.17),.34,.17,.48,.76,.49,ash)
    }
  }
  for(const k of sides){
    const leaf=face(f,k*(r-.067),-depth/2,-k*right)
    leaf.box(0,1.21,0,depth-.06,2.49,.092,oak)
    for(const y of [.42,1.19,1.97]){
      leaf.box(0,y,.045,depth-.22,.66,.05,dark)
      leaf.box(0,y,.078,depth-.32,.54,.047,oak)
    }
    f.obstacle(k*(r-.067),-depth/2,.1,depth)
  }
}

function upperWindow(f,w,y,h,top,n,d=.7){
  f.box(0,(7.66+y)/2,-d/2,w,y-7.66,d,ash)
  archHead(f,w/2,y+.68*(h-y),.32*(h-y),top,d,ash,.33)
  tracery(f,0,y,w,h-y,n,true)
}

function artsEnd(s,facade){
  // The eastern screen is blind except for the central seven-light
  // window. The two projecting western stairs mask the outer panels.
  const east=face(s,1.51,0,right)
  for(const k of sides){
    masonry(east,k*7.58,3.42,-.57,12.94,8.56,1.14,ash,0,'ashlar')
    east.block(k*7.58,-.57,12.94,1.14)
  }
  // The north-west door occupies the last bay of the Proscholium,
  // leading out into the theatre court through the Arts End.
  for(const [l,r] of [[-14.05,-1.11],[1.11,9.64],[11.72,14.05]]){
    masonry(east,(l+r)/2,3.42,-7.08,r-l,8.56,1.06,ash,0,'ashlar')
    east.block((l+r)/2,-7.08,r-l,1.06)
  }
  const exit=face(east,10.68,-6.55)
  portal(exit,1.04,2.51,1.18,1.06,7.72)
  exit.box(0,2.51,-.53,2.09,.096,.117,dark)
  for(let i=-4;i<=4;i++){
    const a=pi*i/10
    exit.beam(0,2.51,-.53,1.04*Math.sin(a),2.51+1.18*Math.cos(a)*(1-.38*Math.abs(Math.sin(a))),-.53,.029,dark)
    curve(exit,i*.212,2.61,-.54,.105,.222,.032,dark,0,6)
  }
  portal(east,1.11,2.13,1.16,1.14,7.72)
  portal(face(east,0,-6.55),1.11,2.27,1.33,1.06,7.72)
  // Leave the stair doors and the seven-light window open through Arts End.
  for(const k of sides){
    east.box(k*6.875,11.54,-.57,7.41,7.76,1.14,ash)
    east.box(k*13.10,11.54,-.57,1.9,7.76,1.14,ash)
    east.box(k*11.365,13.135,-.57,1.57,4.57,1.14,ash)
    east.box(k*8.31,11.54,-7.08,11.48,7.76,1.06,ash)
  }
  upperWindow(east,6.34,8.79,14.81,15.42,7,1.14)
  pitch(face(s,-2.295,0,right),0,15.42,0,28.1,7.61,1.61,lead,ash)
  vault(face(s,-2.335,0,right),26.7,5.41,4.1,2.75,5)
  const front=facade(1.51,0,right)
  front.parapet(-10.39,10.39,[-9.64,-3.2,3.2,9.64],15.82)
  for(const k of sides){
    for(const [y,h] of [[1.05,3.24],[4.48,3.14],[7.84,3.51],[11.56,3.44]]){
      const inside=y>7?3.28:y>4?1.97:1.49
      arcade(east,k*(10.47+inside)/2,y,.119,10.47-inside,h,y>7?9:11)
      east.box(k*5.88,y-.13,.1,9.12,.136,.39,pale)
    }
    east.box(k*5.91,.48,.18,8.94,.93,.46,shade)
    east.box(k*5.91,.89,.21,9.02,.16,.55,pale)
  }
  arcade(east,0,7.75,.21,6.36,.97,7)
  arcade(east,0,6.1,.17,3.91,1.48,5)
  east.box(0,4.02,.27,3.97,1.09,.56,honey)
  east.sign('BIBLIOTHECA  BODLEIANA',0,4.05,.57,3.55,.62,'#403e39',gold)
  for(const k of sides){
    east.cyl(k*1.83,3.92,.31,.129,.172,1.68,pale,8)
    spire(east,k*1.83,.29,4.61,1.36)
    east.beam(k*1.82,4.58,.32,k*.67,5.26,.32,.169,pale)
    east.beam(k*.67,5.26,.32,0,6.21,.32,.169,pale)
    east.ball(k*.62,4.94,.24,.38,.43,.16,shade)
    east.ball(k*.62,4.94,.34,.29,.32,.15,pale)
  }
  east.ball(0,6.27,.32,.18,.28,.21,honey)
  // The west returns retain the heads of the blind panels. Leave the
  // passage to the theatre court clear below the north set.
  const west=face(s,-6.1,0,-right)
  for(const k of sides){
    const u=k*10.04
    for(const y of [3.97,7.56,11.2,14.77]){
      if(k>0||y>4)arcade(west,u,y-.93,.097,7.58,.98,9)
      west.box(u,y+.13,.093,7.92,.164,.388,pale)
    }
    for(const x of [6.23,9.22,12.12,13.82]){
      const bottom=k<0&&x>9&&x<12?3.84:0
      west.box(k*x,(15.39+bottom)/2,.12,.193,15.39-bottom,.34,honey)
    }
    facade(-6.1,u,-right).parapet(-3.96,3.96,[],15.81)
  }
  // Both end windows look into the vaulted vestibule.
  for(const k of sides){
    const g=face(s,-2.295,k*14.05,k>0?0:pi)
    for(const j of sides){
      g.box(j*2.95,3.4,-.35,1.71,8.65,.7,ash)
      g.block(j*2.95,-.35,1.71,.7)
    }
    g.box(0,.32,-.35,4.2,1.87,.71,ash)
    g.block(0,-.35,4.2,.7)
    archHead(g,2.1,5.03,1.83,7.77,.7,ash,.33)
    tracery(g,0,1.22,4.2,5.64,4,true)
    for(const j of sides)g.box(j*2.94,11.55,-.35,1.73,7.74,.7,ash)
    upperWindow(g,4.16,8.87,14.21,15.42,4)
    facade(-2.295,k*14.05,k>0?0:pi).parapet(-3.8,3.8,[-3.41,3.41],15.81)
    for(const x of [-4.93,.22])for(const i of [k,2*k]){
      if(x<0&&i===2)continue
      const a=face(s,x,i*5.34,x>0?-right:right)
      arcade(a,0,.64,.14,4.63,3.26,5)
      a.box(0,.32,.08,4.91,.57,.26,shade)
      if(i===k*2)a.cyl(0,3.43,.31,.159,.12,.32,{gas:'#ffca85'},6)
    }
  }
}

function seatBank(s,x,z,k,len){
  const f=face(s,x,z,k<0?0:pi)
  f.box(0,.11,0,len,.24,1.46,oak)
  f.block(0,0,len,1.46,false)
  f.box(0,.54,.21,len,.128,.57,'#754326')
  f.box(0,.73,-.14,len,.42,.124,oak)
  f.box(0,1.25,-.14,len,.11,.26,oak)
  f.box(0,.29,.858,len-.34,.095,.27,'#714327')
  f.obstacle(0,.858,len-.34,.27)
  for(const y of [.47,1.26])f.box(0,y,-.14,len,.092,.19,dark)
  f.box(0,1.44,-.57,len,.13,.27,dark)
  const n=Math.round(len/.34)
  for(let j=0;j<=n;j++){
    const u=len*(j/n-.5)
    f.cyl(u,.81,-.57,.049,.049,1.21,dark,7)
    f.ball(u,1.02,-.57,.103,.143,.103,oak)
    f.cyl(u,1.08,-.14,.043,.039,.36,oak,7)
    f.ball(u,1.04,-.14,.074,.093,.074,dark)
    if(!(j%4)){
      f.box(u,.29,.22,.097,.56,.52,dark)
      if(Math.abs(u)<len/2-.2)f.box(u,.143,.858,.069,.286,.29,dark)
    }
  }
  for(const a of sides){
    f.box(a*(len/2-.063),.79,-.091,.131,1.34,1.17,oak)
    const u=a*(len/2-.07)
    f.box(u,1.41,-.091,.21,.089,1.28,dark)
    f.box(u,.71,.46,.203,1.32,.201,oak)
    f.ball(u,1.52,-.54,.109,.139,.109,dark)
    f.beam(u,1.36,.39,u,1.01,1.11,.093,oak)
    f.box(u,.51,1.08,.078,1.02,.084,dark)
  }
}

// The two side niches on each shaft stand in pairs above the jambs.
// The west wall also has a figure over the door. Carving simplified.
function niche(f,x,y){
  const g=face(f,x,.3)
  g.box(0,y+.48,0,.42,.93,.14,shade)
  g.cyl(0,y,.085,.304,.217,.157,honey,8)
  g.cyl(0,y+.39,.129,.094,.182,.628,pale,7)
  g.ball(0,y+.796,.135,.116,.158,.11,honey)
  g.beam(-.119,y+.622,.22,.105,y+.4,.22,.092,honey)
  g.cyl(0,y+1.025,.112,.215,.331,.194,pale,8)
  g.cyl(0,y+1.23,.093,.042,.228,.317,honey,6)
  for(const k of sides)g.box(k*.234,y+.49,.164,.06,1,.091,pale)
}

function hall(s){
  // Five equal window bays between the end walls. The pendants on
  // Orchard's transverse arches are halfway between wall and ridge.
  const m=face(s,-19.1,0)
  pitch(m,0,14.46,0,26,10.94,2.03,lead,ash)
  vault(m,26,9.5,4.38,3.19,5,'pendants')
  for(const k of sides){
    const side=face(m,0,k*5.47,k>0?0:pi)
    const inside=face(side,0,-.72,pi)
    for(let i=-2;i<=2;i++){
      const f=face(side,i*5.2,0)
      const gate=k<0&&!i
      const y=gate?3.57:1.15
      if(gate){
        portal(f,1.01,2.24,1.07,.72,y)
        for(const j of sides){
          f.box(j*1.56,1.32,-.36,1.1,4.51,.72,ash)
          f.block(j*1.56,-.36,1.1,.72)
          f.beam(j*1.34,2.9,.32,0,4.17,.32,.143,pale)
          spire(f,j*1.32,.29,2.95,1.48)
        }
        f.ball(0,4.19,.31,.134,.23,.153,pale)
      }else{
        f.box(0,.09,-.36,4.24,2.13,.72,ash)
        f.block(0,-.36,4.24,.72)
        if(k<0)arcade(f,0,.25,.146,4.24,.74,7)
      }
      archHead(f,2.12,y+(7.16-y)*.68,(7.16-y)*.32,7.66,.72,ash,.33)
      tracery(f,0,y,4.24,7.16-y,6,true)
      // Each structural bay has two reading bays, each with its own light.
      for(const j of sides){
        upperWindow(face(f,j*1.3,0),1.65,8.94,13.62,14.5,2,.72)
        f.box(j*2.36,11.05,-.36,.48,6.9,.72,ash)
      }
      f.box(0,11.05,-.36,.955,6.9,.72,ash)
      f.box(0,11.16,.13,.47,6.16,.36,honey)
      // A ruled transom and drip course separate Duke Humfrey's floor.
      f.box(0,7.96,.091,5.2,.22,.42,pale)
      f.box(0,14.49,.04,5.2,.26,.58,honey)
    }
    for(let i=0;i<6;i++){
      const x=(i-2.5)*5.2
      const g=face(side,x,0)
      g.box(0,3.17,-.36,.96,8.93,.72,ash)
      const depth=k>0?3.61:1.59
      g.block(0,(depth-.72)/2,.93,depth+.72)
      for(let j=0;j<4;j++){
        const d=depth*(1-j*.214),w=.97-j*.094
        g.box(0,1.55+3.67*j,d/2-.071,w,4.27,d+.16,ash)
        g.box(0,3.57+3.67*j,d*.5,w+.14,.21,d+.31,pale)
        if(k<0&&j<3)arcade(g,0,.54+3.67*j,d+.06,w-.16,2.78,2)
      }
      spire(g,0,.013,15.53,3.79)
      if(i>0&&i<5){
        inside.box(x,3.41,.44,.11,.084,.79,dark)
        inside.cyl(x,3.61,.77,.223,.15,.33,{gas:'#ffd89a'},6)
        inside.cyl(x,3.43,.77,.22,.12,.09,dark,6)
      }
    }
    side.box(0,14.98,0,26,.83,.41,ash)
    for(let i=-7;i<=7;i++)side.box(i*1.77,15.61,0,.91,.56,.44,honey)
    for(const a of sides)seatBank(m,6.46*a,3.64*k,k,7.53)
    const end=face(m,k*12.96,0,k>0?-right:right)
    for(const a of sides){
      arcade(end,a*2.92,.24,.18,3.23,3.84,3)
      for(const y of [2.74,4.17])niche(end,a*1.38,y)
      for(const u of [1.12,1.61])end.cyl(a*u,1.36,.25,.071,.094,2.79,pale,8)
      arcade(end,a*2.92,4.17,.18,3.23,1.29,4)
    }
  }
  // Western doorway into Convocation House, closed.
  const west=face(m,-13,0,right)
  west.box(0,1.65,.11,2.14,3.31,.17,oak)
  for(const y of [.43,1.37,2.34])west.box(0,y,.22,2.11,.087,.15,dark)
  for(let i=-4;i<=4;i++)west.box(i*.221,1.63,.23,.04,3.19,.106,dark)
  for(const k of sides)west.box(k*1.19,1.66,.26,.19,3.38,.38,pale)
  curve(west,0,2.72,.31,1.19,1.26,.194,pale)
  arcade(west,0,4.14,.19,2.41,1.36,4)
  niche(west,0,5.51)
}

function selden(s,facade){
  const m=face(s,-36.9,0)
  masonry(m,0,3.33,0,9.6,8.79,28.65,ash,0,'ashlar')
  m.block(0,0,9.6,28.65)
  pitch(face(m,0,0,right),0,15.5,0,28.65,9.6,1.34,lead,ash)
  for(const k of sides){
    const end=face(m,0,k*14.325,k>0?0:pi)
    facade(-36.9,k*14.325,k>0?0:pi).parapet(-4.8,4.8,[-4.46,4.46],15.83)
    tracery(end,0,1.23,5.38,5.74,6)
    for(const j of sides)end.box(j*3.59,11.58,-.35,2.42,7.84,.7,ash)
    upperWindow(end,4.76,9.1,14.4,15.5,6)
    for(const j of sides)end.box(j*3.77,7.77,.05,.47,15.72,.45,honey)
  }
  for(const [x,turn] of [[-4.8,-right],[4.8,right]]){
    const f=face(m,x,0,turn)
    facade(x-36.9,0,turn).parapet(-14.32,14.32,[-9.61,-3.38,3.38,9.61],15.82)
    for(const u of [-10.77,-6.84,6.84,10.77]){
      if(x>0&&u>0){
        if(u>10){
          f.box(u,1.61,.11,1.84,3.3,.28,oak)
          curve(f,u,2.45,.26,1.01,1.11,.15,pale)
        }
      }else tracery(f,u,1.51,2.69,5.33,3)
    }
    if(x>0)for(const k of sides)f.box(k*8.51,11.58,-.43,11.63,7.84,.86,ash)
    for(const y of [.61,7.85,14.79])f.box(0,y,.08,28.63,.194,.48,pale)
    if(x<0){
      tracery(f,0,1.31,3.78,5.56,4)
      upperWindow(f,3.78,8.61,14.36,15.5,4)
      for(const k of sides)f.box(k*8.11,11.58,-.35,12.44,7.84,.7,ash)
      for(const k of sides)arcade(f,k*6.47,8.61,.089,3.39,5.76,4,ash)
    }
  }
}

export function divinitySchool(s,facade){
  const f=face(s,0,-25.25)
  artsEnd(f,(x,z,a)=>facade(x,z-25.25,a))
  hall(f)
  selden(f,(x,z,a)=>facade(x,z-25.25,a))
  dukeHumfrey(f)
  for(const [x,w,d,n] of [[-19.1,26,9.5,26],[-2.34,5.43,26.7,6]]){
    const m=Math.round(d/.92)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const c=x< -10&&(j===2||j===m-3)?'#817566':['#b6a791','#c6b79c','#c2ae8d','#b1a38d'][(i*3+j*7+i*j)%4]
      f.box(x+w*((i+.5)/n-.5),.052,d*((j+.5)/m-.5),w/n-.012,.12,d/m-.012,c)
    }
  }
  for(const x of [-5.57,.94])f.box(x,.067,0,1.16,.102,2.29,pale)
  f.box(-5.57,.067,-10.68,1.16,.102,2.08,pale)
  for(const z of [-5.31,-5.83])f.box(-19.1,.032,z,.54,.166,2.05,pale,right)
}
