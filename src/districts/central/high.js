import {salterBank} from './salterBank.js'
import {marketAngle,marketGrid,portals} from '../../survey/marketSurvey.js'
import {mitre,backElevation,passageFittings} from './marketHigh.js'
import {carfax} from './carfax.js'
import {site} from '../../core/site.js'

// The High in 1909. Stephanie Jenkins, Oxford History, The High Nos 1–18:
// Mowbray replaced Standen at No. 9 this year, Johnson and Bradbury share
// No. 13 and Slatter & Rose have moved to 16. Shop displays are inferred.
export const marketHighViews=[
  ['Market Parade',419,303,330,1.78,16],
  ['Market passage',...marketGrid(portals[2],49),347.57,1.67,3],
  ['Mitre Hotel',446,297,14,1.7,13],
  ['Lloyds Bank',330,321,48,1.69,18]
]
export function high() {
  const cream='#e1d4b8', stone='#c3ad89', dark='#34302a', gilt='#e6ca86', slate='#505157'
  const paint=['#2b4740','#632f28','#304052','#534335','#303537']
  const walls=['#c7af8f','#aa6c50','#d2c3a8','#ad9275','#c59c78']
  // 1904 photograph and W. Matthison view, c.1903, Oxford History, The High / Market.
  function pediment(s,x,y,z,w,h,side,c){
    s.gable(x,y,z,.24,h,w,c,Math.PI/2)
    for(const d of [-1,1])s.beam(x+d*w/2,y,z+.13*side,x,y+h,z+.13*side,.19,cream)
    s.box(x,y,z,w+.18,.19,.44,cream)
  }
  function oriel(s,x,y,z,side,cap){
    const b=(u,v,t,w,h,d,c)=>s.box(x+u,y+v,z+t*side,w,h,d,c)
    b(0,0,.4,3,2.45,.83,cream)
    for(const d of [-1,1]){
      b(d*1.51,0,.51,.03,2,.44,dark)
      b(d*1.54,0,.51,.04,.06,.45,cream)
    }
    for(const u of [-.99,0,.99]){
      b(u,0,.83,.84,2,.05,'#364347')
      b(u,0,.88,.045,2,.04,cream)
      for(const v of [-.5,0,.5])b(u,v,.88,.84,.053,.04,cream)
      b(u,-1.34,.52,.18,.42,.74,stone)
    }
    for(const v of [-1.19,1.19])b(0,v,.54,3.35,.14,1,stone)
    if(cap)pediment(s,x,y+1.27,z+.79*side,3.23,.72,side,stone)
  }
  // Addresses, including paired shops. Widths are apportioned from
  // the recorded plot group and the 1772 widths where applicable.
  const premises={
    4: ['GILL & CO.   •   IRONMONGERS',3,5,13.47,'#b79e7c','#263732','iron'],
    6: ['W. CLEAVER',3,2,12.86,'#d4c9b3','#4d392f','boots'],
    7: ['H. M. J. UNDERHILL',3,3,12.86,'#d4c9b3','#314332','tea',true],
    8: ['S. KING & SON',3,1,12.22,'#beaa8c','#303e50','china'],
    9: ['A. R. MOWBRAY & CO.',3,3,13.02,'#d1b69b','#514239','books',true],
    10:['CHARLES  WEBBER',3,6,13.04,'#ded7c8','#503432','drapery',true],
    143:['WYATT & JACKSON',3,3,12.88,'#a57d64','#364339','cloth',true],
    142:['MORRELL’S',3,2,12.02,'#d0b797','#413933','beer',true],
    141:['H. ANDREWS',2,3,10.74,'#cebda1','#5b382c','saddles'],
    140:['J. H. JESSOP',3,2,12.81,'#bea281','#304539','drugs'],
    139:['POST BOYS INN',2,2,10.16,'#e1cfae','#61352a','beer'],
    138:['J. CLEMENCE',2,2,10.67,'#c5a47b','#34443f','tailor',true],
    137:['SWAN BREWERY',3,1,12.65,'#e5dfcd','#372d2b','swan'],
    136:['H. J. ALLEN',3,3,13.18,'#c0a57e','#372e29','tailor'],
    135:['LOMMAN & PRESTON',2,3,10.43,'#dcd2c2','#443a30','tailor',true],
    134:['MARKET VAULTS HOTEL',2,3,10.49,'#d6c8b1','#2a493c','beer'],
    133:['THE VINE',2,1,9.69,'#c6a181','#4d2d2b','beer'],
    132:['MAY’S DRUG STORES',2,3,10.27,'#ded5c4','#3b4839','drugs'],
    131:['PAYNE & SON',3,1,12.43,'#d7c69f','#40392e','silver'],
    130:['E. M. CARTER',1,4,7.08,'#e5ddc6','#344339','fish'],
    129:['PURNELL, PHIPPS & PURNELL',2,2,10.08,'#c7b99d','#4a382d','tailor'],
    127:['',2,2,10.13,'#d8c4a6','#49362f','vacant'],
    126:['DANISH DAIRY CO.',2,3,10.21,'#d9cbb1','#414d43','dairy'],
    125:['OXFORD WINE COMPANY',3,3,12.79,'#b7a485','#4b3429','beer'],
    124:['SYDNEY ACOTT & CO.',3,3,12.79,'#b7a485','#403231','music'],
    123:['FOSTER & CO.',3,2,12.79,'#b7a485','#403231','tailor'],
  }
  function roof(s,x,z,w,d,h,wall){
    const rise=d*.132
    for(const side of [-1,1]){
      s.box(x,h+rise/2,z+side*d/4,w,.16,Math.hypot(d/2,rise)+.09,slate,0,0,side*Math.atan2(2*rise,d))
      s.gable(x+side*(w/2-.09),h,z,.18,rise,d,wall)
    }
  }
  let index=0
  function shop(s,w,name,side,depth,x=0,z=0,parade=false){
    const no=name,spec=premises[no],trade=spec?.[6]
    if(spec)name=spec[0]
    const i=index++
    const bank=name.includes('COUNTY'), draper=no===10
    const color=spec?.[5]??paint[i%5], wall=spec?.[4]??(parade?'#cab89a':walls[(i*3)%5])
    const floors=spec?.[1]??(parade?2:2+(i%3===1||bank?1:0)), h=spec?.[3]??4+floors*2.95+(parade?0:[.22,.64,-.12,.36][i%4])
    const box=(u,y,t,W,H,D,c)=>s.box(x+u,y,z+t*side,W,H,D,c)
    box(0,h/2-.35,-depth/2,w,h+.7,depth,wall)
    s.block(x,z-side*depth/2,w,depth)
    roof(s,x,z-side*depth/2,w,depth,h,wall)
    if(side===1)backElevation(s,x,z-depth,w,h)
    for(const d of [-1,1]){
      const u=d*(w/2-.43)
      box(u,h+1.34,-6,.72,3.15,1.43,'#96573d')
      box(u,h+2.94,-6,.84,.19,1.54,stone)
      for(const t of [-6.42,-6,-5.58])s.cyl(x+u,h+3.28,z+side*t,.14,.18,.6,'#ac6547')
    }
    for(const y of [3.94,h-.2,h+.12])box(0,y,.12,w,.18,.42,cream)
    box(0,h+.31,0,w,.44,.33,wall)
    box(0,h+.56,0,w,.1,.46,cream)
    if(spec){
      if(no===143){
        // Wrap the shop and upper sash windows round into the crossing.
        const left=x-w/2
        for(const y of [3.88,6.91,9.88,h-.17,h+.08]){
          s.box(left-.11,y,z-side*depth/2,.39,.18,depth,cream)
          box(0,y,.17,w,.18,.42,cream)
        }
        const count=Math.round(depth/3)
        for(let k=0;k<count;k++){
          const p=z-side*(k+.5)*depth/count
          for(const y of [5.55,8.55,11.35]){
            s.box(left-.09,y,p,.23,2.05,1.49,cream)
            s.box(left-.23,y,p,.09,1.88,1.23,'#384143')
            s.box(left-.3,y,p,.06,1.88,.052,cream)
            for(const d of [-.47,0,.47])s.box(left-.31,y+d,p,.04,.05,1.24,cream)
            s.box(left-.19,y-1.04,p,.43,.15,1.69,stone)
          }
          s.box(left-.07,1.85,p,.23,3.67,depth/count,color)
          s.box(left-.21,1.81,p,.09,2.46,2.62,'#344043')
          for(let j=-2;j<=2;j++)s.box(left-.28,1.85,p+j*.49,.09,2.49,.054,cream)
          for(const y of [.62,1.47,2.23,3.03])s.box(left-.28,y,p,.14,.069,2.65,cream)
        }
        s.sign('WYATT & JACKSON     •     DRAPERS',left-.26,3.4,z-side*depth/2,depth-.33,.58,color,gilt,-Math.PI/2)
      }
      if(no===137||no===130){
        const n=no===137?1:2, oak='#312e2b'
        for(let j=0;j<n;j++){
          const u=w*((j+.5)/n-.5),rise=w/n*.58
          pediment(s,x+u,h+.28,z,w/n,rise,side,wall)
          for(const d of [-1,1])s.beam(x+u+d*w/(2*n),h+.3,z+side*.32,x+u,h+rise+.31,z+side*.32,.185,oak)
          if(no===137)for(const d of [-1,1]){
            for(const r of [.24,.53,.81])s.beam(x,h+rise*r,z-.38,x+w*d*(1-r)*.29,h+rise*(r+.1),z-.38,.14,oak)
          }
        }
        for(const y of no===137?[3.89,6.91,9.86,h+.31]:[3.86,h+.28])box(0,y,.3,w,.19,.21,oak)
        for(const d of [-1,1])box(d*(w/2-.13),(h+3.88)/2,.26,.19,h-3.88,.21,oak)
        if(no===137){
          for(const d of [-1,1])box(d*w*.31,8.2,.3,.15,8.76,.25,oak)
          box(0,h+1.63,.33,.18,2.83,.22,oak)
        }
      }
      if([137,136,131].includes(no)){
        const trim=no===137?'#312e2b':stone
        for(let j=0;j<(no===136?2:3);j++){
          const y=5.58+2.91*j,proj=no===137&&!j?.05:.48
          box(0,y,proj,2.38,2.82,.75,trim)
          for(let k=-1;k<=1;k++){
            box(.725*k,y,proj+.39,.65,1.94,.08,'#384143')
            for(const dy of [-.52,0,.52])box(.725*k,y+dy,proj+.44,.65,.032,.051,cream)
          }
          for(const d of [-1,1])box(0,y+d*1.09,proj+.36,2.52,.14,.32,trim)
        }
      }
      if(no===135||no===141||no===9){
        for(let k=-1;k<=1;k++){
          const u=k*w*.33
          box(u,h+1.11,-1.03,1.51,1.73,1.67,wall)
          box(u,h+1.12,-.16,1.12,1.3,.14,dark)
          box(u,h+1.12,-.04,.05,1.33,.05,cream)
          pediment(s,x+u,h+1.99,z-.19*side,1.69,.76,side,slate)
        }
      }
      if(no===134)pediment(s,x,6.8,z-.22,2.31,.57,-1,stone)
      if(no===143)pediment(s,x,h+.56,z,w*.61,1.19,-1,stone)
      if(no===4||no===136)for(let j=0;j<12;j++)box((j-5.5)*w/12,h-.37,.31,.17,.34,.36,cream)
      if(trade==='beer'||no===137){
        const p=x+w*.31
        s.box(p,4.52,z-.99,.073,.075,1.99,dark)
        for(const d of [-1,1])s.sign(no===137?'SWAN':no===139?'POST BOYS':no===133?'VINE':'WINES',p+d*.06,3.84,z-1.4,1.01,.76,color,gilt,d*Math.PI/2)
        s.box(p,4.23,z-1.4,.055,.58,.055,dark)
      }
    }
    if(bank||draper){
      for(const d of [-1,1]){
        for(let j=0;j<19;j++)box(d*(w/2-.21),4.18+j*.46,.11,j%2?.46:.72,.39,.29,cream)
        if(draper)for(let row=0;row<2;row++)oriel(s,x+d*w*.241,5.56+row*2.95,z,side,row===1)
      }
    }else if(!spec&&!parade){
      if(i%4===0){
        pediment(s,x,h+.54,z,w,2.95,side,wall)
        box(0,h+1.45,.23,.93,1.19,.17,cream)
        box(0,h+1.45,.34,.73,.99,.1,dark)
        box(0,h+1.45,.41,.064,1,.042,cream)
      }else if(i%4===1){
        for(const d of [-1,1]){
          const u=d*w*.21
          box(u,h+1.16,-1.43,1.55,1.63,2.28,slate)
          box(u,h+1.22,-.22,1.34,1.32,.16,cream)
          box(u,h+1.22,-.11,1.08,1.14,.09,dark)
          box(u,h+1.22,-.04,.06,1.14,.05,cream)
          pediment(s,x+u,h+1.98,z-.16*side,1.7,.61,side,slate)
        }
      }else if(i%4===2)oriel(s,x,5.6,z,side,true)
    }
    const bays=spec?.[2]??Math.max(2,Math.round(w/2.6))
    for(let row=0;row<floors;row++)for(let k=0;k<bays;k++){
      const u=w*((k+.5)/bays-.5), y=5.57+row*2.95, ht=row?1.52:1.97
      if(no===137||no===131||(no===136&&k===1&&row<2))continue
      if(bank){
        pediment(s,x+u,y+ht/2+.1,z+.21*side,1.89,.93,side,stone)
        for(const d of [-1,1])s.cyl(x+u+d*.77,y,z+.28*side,.11,.11,ht+.26,cream)
      }
      if(parade&&row===0&&x<7){
        s.box(x+u,5.78,z+1.09,1.81,.05,2.76,cream,0,0,.78)
        box(u,4.72,2.06,1.81,.22,.06,cream)
        for(const d of [-1,1])s.beam(x+u+d*.88,4.42,z+.1,x+u+d*.88,4.82,z+2.06,.037,dark)
      }
      box(u,y,.045,1.31,ht+.17,.11,cream)
      box(u,y,.11,1.13,ht,.05,(i+row+k)%3?'#4a5354':'#37393b')
      box(u,y,.16,.044,ht,.05,cream)
      for(const r of [-1,0,1])box(u,y+ht*r/4,.157,1.15,r?.029:.066,.05,cream)
      box(u,y-ht/2-.09,.14,1.49,.13,.33,stone)
      box(u,y+ht/2+.16,.09,1.49,.17,.2,parade?cream:stone)
    }
    box(0,1.525,.09,w,4.35,.2,color)
    box(0,1.83,.2,w-.42,2.36,.07,{display:'#263235'})
    const n=Math.round((w-1.5)/1.28), pane=(w-1.5)/n
    const door=(i%2?-1:1)*(w/2-.82)
    box(door,1.44,.27,1.19,2.88,.09,dark)
    box(door,1.88,.32,.92,1.47,.04,'#475051')
    box(door,.61,.32,.87,.77,.04,color)
    s.ball(x+door+.39,1.04,z+side*.39,.055,.055,.055,gilt)
    for(let k=0;k<n;k++){
      const u=-w/2+.21+pane*(k+.5)+(door<0?1.08:0)
      box(u,2.73,.25,pane-.1,.45,.04,'#657173')
      for(let r=0;r<2;r++){
        if(trade==='vacant'){box(u,1.62,.27,pane-.03,2.14,.09,'#625649');break}
        if(name.includes('BANK')){
          box(u,1.56,.29,pane-.08,1.98,.06,'#485151')
          for(let n=0;n<7;n++)box(u,1.07+n*.16,.34,pane-.11,.105,.04,'#baa780')
          break
        }
        box(u,.76+r*.68,.3,pane,.067,.19,'#806444')
        for(let j=-1;j<=1;j++){
          const c=['#937451','#af956b','#744634','#42534e','#cbb998'][(i+j+k+r+1)%5]
          const p=u+j*pane*.28, y=.8+r*.68
          if(trade==='fish'){
            s.ball(x+p,y+.084,z-.33,.163,.061,.091,j===0?'#7d8783':'#a9a795')
            s.ball(x+p+.089,y+.111,z-.419,.017,.017,.014,dark)
          }else if(trade==='boots'||trade==='saddles'){
            s.ball(x+p,y+.09,z+side*.31,.176,.081,.094,'#663f2a')
            box(p-.061,y+.189,.31,.158,.242,.17,'#462d20')
          }else if(trade==='iron'){
            s.cyl(x+p,y+.109,z+.31,.134,.102,.22,'#837568')
            s.ball(x+p,y+.225,z+.316,.129,.043,.13,'#a3917a')
          }else if(trade==='drugs'||trade==='dairy'){
            s.cyl(x+p,y+.172,z-.323,.084,.105,.344,trade==='dairy'?cream:['#73513c','#41504a','#653036'][j+1])
            s.cyl(x+p,y+.374,z-.323,.057,.057,.07,stone)
            box(p,y+.175,.426,.126,.116,.021,cream)
          }else if(trade==='books'||name.includes('SLATTER')||name.includes('BOOKSELLER')){
            for(let t=-2;t<=2;t++){
              const h=.214+.041*((k+3+j+t+2)%4)
              const a=p+t*pane*.049
              box(a,y+h/2,.319,pane*.045,h,.126,['#674039','#283c33','#815036','#353640'][(j+t+k+4)%4])
              box(a,y+h*.69,.39,pane*.044,.018,.01,gilt)
            }
          }else if(trade==='cloth'||trade==='tailor'||name.includes('JOHNSON')||draper||name.includes('TAILOR')){
            const cloth=['#bc8b78','#826772','#cbbba3','#76634a','#47656a'][(k+j+r+2)%5]
            s.cyl(x+p,y+.12,z+side*.29,.025,.047,.24,gilt)
            s.cyl(x+p,y+.26,z+side*.29,.175,.18,.025,cloth)
            s.cyl(x+p,y+.335,z+side*.29,.096,.116,.13,cloth)
            s.ball(x+p+.082,y+.352,z+side*.368,.046,.047,.041,cream)
          }else if(trade==='swan'||trade==='beer'||name.includes('JONES')||name.includes('WINES')){
            s.cyl(x+p,y+.148,z+side*.302,.083,.09,.296,'#3f5232')
            s.cyl(x+p,y+.358,z+side*.302,.035,.044,.127,'#354832')
            s.cyl(x+p,y+.152,z+side*.302,.092,.093,.123,gilt)
          }else if(name.includes('PAYNE')){
            s.cyl(x+p,y+.083,z+side*.313,.024,.11,.166,gilt)
            s.cyl(x+p,y+.252,z+side*.313,.133,.043,.179,'#c9c6b5')
          }else if(trade==='china'||name.includes('GREATBATCH')||(!spec&&i%4===0)){
            s.cyl(x+p,y+.12,z+side*.31,.13,.07,.24,cream)
            s.cyl(x+p,y+.26,z+side*.31,.056,.124,.07,cream)
          }else{
            const height=.2+((j+k+i+2)%4)*.072
            box(p,y+height/2,.3,pane*.23,height,.1,c)
          }
        }
      }
      box(u+pane/2,1.8,.35,.077,2.65,.13,color)
    }
    for(const u of [-w/2+.13,w/2-.13,door-.59,door+.59]){
      box(u,1.265,.33,.19,3.83,.31,color)
      for(const y of [.21,3.04])box(u,y,.34,.28,.23,.37,color)
    }
    for(const y of [.6,2.48,3.12,3.78])box(0,y,.32,w,.1,.33,color)
    if(name)s.sign(name,x,3.45,z+side*.4,w-.36,.57,color,gilt,side===1?0:Math.PI)
    if(spec?spec[7]:((i%3===1&&!bank)||parade)){
      const count=Math.round(w*2)
      for(let k=0;k<count;k++){
        const u=w*((k+.5)/count-.5), c=k%2?cream:color
        s.box(x+u,2.88,z+1.15*side,w/count,.052,1.57,c,0,0,side*.36)
        box(u,2.5,1.88,w/count,.23,.06,c)
      }
      for(const d of [-1,1]){
        const p=x+d*(w/2-.13)
        s.beam(p,2.16,z+side*.32,p,2.61,z+side*1.88,.044,dark)
      }
    }
  }
  // Straight runs turn at the surveyed corners. Each shop has its own
  // level and rigid axes. Only the frontage widths are apportioned here.
  function row(a,b,A,B,side,plots){
    const bearing=Math.atan2(B-b,A-a), length=Math.hypot(A-a,B-b)
    const total=plots.reduce((sum,[width])=>sum+width,0)
    let edge=0
    for(const [width,tenant,depth] of plots){
      const t=(edge+width/2)/total
      const plot=site(0,0,a+t*(A-a),b+t*(B-b),bearing)
      shop(plot,length*width/total,tenant,side,depth)
      edge+=width
    }
  }

  // OS 25-inch city plate, including Salter’s rounded Carfax corner.
  const market=site(0,35,...marketGrid(0,35),marketAngle)
  const front=51.6, shoulder=41.8, depth=front-shoulder
  const [first,second,third,fourth]=portals
  const [a,b]=marketGrid(first-2,front)
  const bearing=Math.atan2(b-311.2,a-340.1)
  const yard=site(0,0,340.1,311.2,bearing)
  salterBank(yard)
  row(340.1+17.14*Math.cos(bearing),311.2+17.14*Math.sin(bearing),a,b,1,[
    [11.2,4,12.3],[5.4,6,14.5],[6.4,7,15],[3.83,8,20.4],[6.5,9,17.1]
  ])
  // Low, long workrooms behind Gill's, with a small light court between.
  for(const [x,w,d,h] of [[19.46,4,5.9,6.2],[27.91,3.9,5.6,4.3],[32.94,6,3.35,7.4],[39.55,7.1,4.74,7.7]]){
    const z=x<30?-12.2:x<36?-14.4:-14.9
    yard.box(x,h/2-.35,z-d/2,w,h+.7,d,'#a27155')
    yard.block(x,z-d/2,w,d)
    roof(yard,x,z-d/2,w,d,h,stone)
    backElevation(yard,x,z-d,w,h)
  }
  // Keep the light well open below the ironmonger's rear windows.
  yard.box(23.72,-.17,-15.48,4.58,.41,6.64,'#958671')
  yard.box(23.72,.82,-18.61,4.72,2.54,.26,'#a47152')
  yard.box(23.72,2.13,-18.61,4.84,.13,.37,stone)
  yard.block(23.72,-18.61,4.72,.26)
  for(const x of [21.54,22.52,23.5]){
    yard.box(x,.51,-17.85,.89,.96,.84,'#815630')
    yard.box(x,.99,-17.85,.93,.07,.9,'#a17545')
    yard.block(x,-17.85,.89,.84,false)
  }
  // Shop divisions between each pair of passage party walls.
  const parade=(a,b,tenants)=>{
    const w=(b-a)/tenants.length
    tenants.forEach((name,i)=>shop(market,w,name,1,depth,a+w*(i+.5),front,name!==10))
  }
  parade(first+2,second-2,[10])
  parade(second+2,third-2,['JOHNSON BROS.  •  DYERS','G. T. JONES'])
  parade(third+2,fourth-2,['GREATBATCH','SLATTER & ROSE'])
  mitre(market,fourth+2,front)
  passageFittings(market,portals,shoulder,front)
  // Oxford History, Market: 1904 photograph and Matthison c.1903.
  // The hotel's upper rooms continue over the two eastern shops.
  market.sign('MITRE  HOTEL',(third+fourth)/2,7.11,front+.09,fourth-third-4.25,.78,'#cab89a','#684e37')
  market.gable(third,10.38,front-3,6,3.71,14.78,slate,Math.PI/2)
  pediment(market,third,10.54,front+.1,14.78,3.71,1,'#cbb997')
  market.cyl(third,12.08,front+.28,1.16,1.16,.18,cream,36,0,Math.PI/2)
  market.cyl(third,12.08,front+.39,.97,.97,.09,dark,36,0,Math.PI/2)
  market.box(third,11.57,front+.49,2.5,1.06,.2,'#cbb997')
  market.box(third,12.5,front+.48,.09,.95,.09,cream)
  market.box(third,12.07,front+.62,2.49,.11,.23,cream)

  // Independent palette sequence for the opposite side of the High.
  index=15
  // Returns on St Aldate’s meet the shops at 334,346 and the former
  // savings bank at 348.6,344. Leave the two passage mouths clear.
  row(318,339,329,333,-1,[[12,'BOFFIN',13.93]])
  row(344.6,332,369,324,-1,[[7.47,143,12.65],[3.94,142,13],[7.47,141,14],[4.01,140,12],[3.66,139,15]])
  row(369,324,392,317,-1,[[4,138,14],[4.9,137,13.5],[5.9,136,15],[6.07,135,15],[5.89,134,16]])
  row(392,317,422,312,-1,[[2.69,133,14],[7.5,132,16],[4.47,131,14],[8.18,130,15],[5.9,129,15]])
  const passage=site(0,0,422,312,Math.atan2(-5,30))
  passage.box(1.45,6.64,7.5,2.9,6.78,15,'#c7b99d')
  passage.box(1.45,3.24,7.5,2.94,.18,15,dark)
  passage.sign('WHEATSHEAF',1.45,3.57,-.27,2.79,.51,'#30352c',gilt,Math.PI)
  row(424.86,311.52,448,304,-1,[[4.3,127,15],[6.33,126,15],[5.96,125,14],[5.91,124,14],[4.1,123,14]])
  row(453,303,460,301,-1,[[7,'LONDON & COUNTY BANK',11]])
  row(467,299,506,292,-1,[[6,'GROCERS',14],[6,'GLASS & CHINA',14],[5,'FLORIST',14],[6,'CONFECTIONER',16],[6,'MERCER',16],[5,'WINES',13],[6,'TAILOR',13]])

  for(const x of portals){
    const s=market, mid=front-depth/2
    const bays=[shoulder+.1,front-depth/2,front-.22]
    const h=x===first?13.19:9.9
    s.box(x,(h+3.98)/2,mid,4,h-3.98,depth,x===first?'#d8cfc0':'#c9b698')
    roof(s,x,mid,4,depth,h,stone)
    s.box(x,h+.31,front,4,.44,.33,stone)
    s.box(x,h+.56,front,4,.1,.46,cream)
    for(const y of [4,h-.2,h+.13])s.box(x,y,front+.13,4,.18,.38,cream)
    if(x!==first){
      const y=8.36
      s.box(x,y,front+.06,1.45,1.94,.14,cream)
      s.box(x,y,front+.15,1.26,1.75,.06,'#444e52')
      s.box(x,y,front+.21,.05,1.75,.07,cream)
      s.box(x,y,front+.21,1.26,.07,.07,cream)
    }
    for(const d of [-1,1]){
      s.box(x+d*1.9,1.625,mid,.2,4.55,depth,'#a68b70')
      s.block(x+d*1.9,mid,.2,depth)
      for(const z of bays){
        s.box(x+1.8*d,1.325,z,.31,3.95,.54,stone)
        s.box(x+1.8*d,3.26,z,.46,.21,.67,cream)
      }
    }
    for(const z of bays){
      s.box(x,3.79,z,3.92,.46,.51,stone)
      for(let i=0;i<12;i++){
        const a=Math.PI*i/12,b=Math.PI*(i+1)/12
        s.beam(x+1.76*Math.cos(a),3.21+.48*Math.sin(a),z+.24,x+1.76*Math.cos(b),3.21+.48*Math.sin(b),z+.24,.22,cream)
      }
    }
    if(x===first){
      for(const y of [5.51,8.57]){
        s.box(x,y,front+.43,3.89,2.66,.78,cream)
        for(const j of [-1.5,-.5,.5,1.5]){
          s.box(x+j*.91,y,front+.86,.8,2.16,.09,'#354346')
          for(const d of [-1,0,1])s.box(x+j*.91,y+d*.54,front+.93,.81,.05,.06,cream)
        }
        s.box(x,y-1.27,front+.56,4.05,.18,1.04,stone)
      }
      for(let j=0;j<16;j++){
        const a=j*Math.PI/16,b=a+Math.PI/16
        s.beam(x+.86*Math.cos(a),9+.86*Math.sin(a),front+1,x+.86*Math.cos(b),9+.86*Math.sin(b),front+1,.139,cream)
      }
      pediment(s,x,9.93,front+.82,4.09,.93,1,stone)
      for(const d of [-1,1]){
        s.box(x+d*.9,11.75,front+.16,1.13,1.59,.19,dark)
        s.box(x+d*.9,11.75,front+.28,1.13,.054,.05,cream)
      }
      s.box(x,13.11,front+.17,4,.32,.52,cream)
    }else{
      oriel(s,x,5.56,front,1,true)
      for(let j=-5;j<=5;j++)s.cyl(x+j*.286,4.25,front+.98,.066,.086,.49,stone)
      s.box(x,4.51,front+.99,3.36,.105,.17,cream)
      for(const d of [-1,1]){
        s.cyl(x+d*1.82,1.465,front+.27,.148,.212,4.23,cream)
        for(const y of [.28,3.51])s.cyl(x+d*1.82,y,front+.27,.26,.28,.215,stone)
      }
    }
    s.sign('MARKET',x,3.82,front+.59,3.22,.43,'#233a34',gilt)
  }

  carfax()
}
