import {leaf} from '../../architecture/ornament/relief.js'
import {interior} from './marstonChurchInterior.js'
import {pi,sides,face,iron,arch} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {placed,retain} from '../../core/placement.js'
import {archPath} from '../../architecture/profiles.js'
import {plot} from './marstonFabric.js'
import {range,wall,window,pale,edge,shadow,label,passage,profile,openLeaf,ashlar,roof} from './marstonChurchStone.js'

// Old Marston, 1913. St Nicholas. OS SP 527 088, enclosure 72 on the
// Marston and Elsfield plates. Keep the surveyed gates and aisle line,
// not the displacement of the more recent EA surface (about 5 m north).
// The north vestry is 1977 (St Nicholas, History of Seating, p.19).
const source='OS SP527088, NHLE 1181921, Taunt POX0115937–40 (1909), POX0550066 (1936), POX0104920 (1968)'
const inferred='EA relative roof heights, bay spacing and returns. Individual foils, stained glass and carving estimated.'
const host=(f,id,w,d,h)=>range(f,'st-nicholas-'+id,w,d,h,source,inferred)
const lead=material('lead','#77797a'),timber='#504034'

function cross(f,h){
  const g=retain(f,'ridge-cross')
  g.box(0,h+.32,0,.12,.87,.14,pale)
  g.box(0,h+.48,0,.58,.13,.14,pale)
  g.box(0,h-.02,0,.34,.18,.231,pale)
}

function plinth(f){
  for(const [y,z,height,depth,material] of [[.225,.033,.484,.149,ashlar],[.508,.069,.087,.166,pale],
    [.581,.042,.066,.13,shadow],[.644,.023,.069,.097,pale]])f.course({y,z,height,depth,material})
}

function foliage(f,x,y,z,k){
  const g=placed(f,x,z,0,y)
  const stalk=retain(g,'oak-spray')
  stalk.beam(0,0,0,k*.21,.144,0,.027,shadow)
  for(let i=0;i<3;i++){
    const u=i*.061+.041,v=i*.044+.026
    leaf(g,{x:k*u,y:v,z:.006,size:.112,width:.571,colour:pale,angle:k*(i%2?-.188:-1.526),
      curl:.214,lobes:3,veins:true,range:46})
  }
}

// Kelly's 1891 and 1914 both carry down the reveal to a seat and put
// the small square piscina east of it. The parish history (1883 works)
// places an aumbry at the east end of the north aisle. Depths inferred.
function recess(f,id,x,b,width,h){
  const y=b+h/2
  f.cut(x,y,width,h)
  f.part(id,{kind:'recess',x,y,width,height:h})
  f.box(x,y,-.073,width+.008,h+.009,.151,ashlar)
  f.box(x,b-.008,-.365,width+.071,.081,.42,pale)
}

function chancel(f){
  const choir=face(f,10.98,.13),model=host(choir,'chancel',8.7,5.74,4.28)
  roof(choir,8.7,5.74,4.28,2.97,undefined,{verges:[1]})
  choir.gable(-4.29,6.133,0,.127,1.12,2.168,ashlar)
  const east=wall(model,'east',face(choir,4.35,0,pi/2),5.74,4.28,{rise:2.97})
  window(east,'great-east',0,1.48,2.44,3.67,3,{rise:1.17,stained:true})
  plinth(east)
  cross(east,7.36)
  // Parish directory transcript, 1900s in Marston p.6: oak spray and
  // blocked priest's door. The foliage outlines follow the drip return.
  for(const k of sides)foliage(east,0,5.31,.088,k)
  for(const k of sides){
    const flank=wall(model,k<0?'north':'south',face(choir,-.24,k*2.87,k<0?pi:0),8.22,4.28)
    window(flank,'western',-k*2.32,1.34,1.38,2.19,2)
    window(flank,'eastern',k*2.68,1.34,1.38,2.19,2)
    for(const x of [-3.91,4.04])flank.box(x,2.08,.013,.394,4.03,.087,ashlar)
    plinth(flank)
    if(k>0){
      recess(flank,'sedile',2.68,.564,1.38,.767)
      recess(flank,'piscina',3.717,.971,.411,.411)
      // One shared ashlar jamb carries the two sills at different levels.
      flank.box(3.44,.976,-.24,.152,.834,.492,ashlar)
      flank.box(1.931,.952,-.24,.135,.846,.492,ashlar)
      flank.cyl(3.717,1.034,-.347,.161,.134,.069,edge,12)
      flank.cyl(3.717,1.068,-.347,.109,.116,.009,shadow,12)
      flank.cyl(3.717,1.073,-.347,.033,.035,.009,timber,9)
      const p=face(flank,-.07,0)
      flank.part('priest',{kind:'blocked',x:-.07,y:1.18,width:1.2,height:2.36})
      p.box(0,1.15,.035,1.49,2.59,.147,ashlar)
      const arch=[[-.56,-.09],...archPath(0,1.948,.56,.31,true),[.56,-.09]]
      profile(p,arch,[[-.013,.071],[-.013,.108],[.047,.176],[.08,.176],[.132,.134],[.132,.05]])
      label(p,0,2.52,1.563,.381)
      for(const sign of sides)foliage(p,.66*sign,2.19,.167,-sign)
    }
  }
}


function porch(f){
  const q=face(f,-2.08,8.325),model=host(q,'porch',3.69,2.75,2.71)
  const front=wall(model,'front',face(q,0,1.375),3.69,2.71,{door:[0,1.73],rise:1.41,depth:.44})
  passage(front,'outer',0,1.73,2.413,.367)
  const item=retain(front,'porch-drip')
  item.box(0,2.733,.048,3.84,.111,.17,pale)
  // POX0550066. Fold the leaves back against the broad inner cheeks.
  for(const k of sides){
    wall(model,k>0?'east':'west',face(q,k*1.845,-.22,k*pi/2),2.31,2.71,{depth:.43})
    ironGate(face(q,k*1.142,.46,k*pi/2),.934,1.681)
    item.box(k*1.15,.196,-2.068,.431,.546,1.114,ashlar)
    item.box(k*1.15,.484,-2.068,.499,.102,1.172,pale)
    item.obstacle(k*1.15,-2.068,.49,1.172)
    for(let j=0;j<5;j++)q.beam(0,3.928,j*.57-1.21,k*1.634,2.68,j*.57-1.21,.109,timber)
  }
  roof(face(q,0,0,pi/2),2.75,3.69,2.71,1.41,undefined,{verges:[-1],over:0})
}

function aisles(f){
  // 1562, steep stone slate over the south aisle. The two uncusped
  // windows have markedly flatter heads than the reset light to east.
  const g=face(f,.05,4.95),model=host(g,'south',12.42,4,4.01)
  const south=wall(model,'south',face(g,0,2),11.46,4.01,{door:[-2.13,1.62],stone:ashlar})
  passage(south,'south-door',-2.13,1.62,2.77,.704)
  for(const k of sides)openLeaf(south,-2.13,1.62,2.041,k)
  for(const [id,x] of [['west',-4.496],['middle',1.061]])
    window(south,id,x,1.29,1.35,2.06,2,{cusps:0,arch:.18,hood:false})
  window(south,'reset',4.098,1.12,1.766,2.29,3,{hood:false})
  south.box(0,3.823,.037,11.46,.096,.159,pale)
  south.box(0,3.923,.044,11.46,.092,.226,shadow)
  roof(g,12.42,4,4.01,2.63)
  for(const k of sides){
    const end=wall(model,k<0?'west':'east',face(g,k*6.21,0,k*pi/2),4,4.01,{rise:2.63})
    window(end,'aisle',0,1.38,1.52,2.19,2)
    const x=k*5.92
    for(const [y,h,d] of [[.74,2.15,.55],[2.55,1.39,.367]]){
      south.box(x,y,d/2-.04,.574,h,d,ashlar)
      south.box(x,y+h/2,d/2-.017,.627,.131,d+.088,pale,0,0,.407)
    }
    south.obstacle(x,.21,.57,.56)
  }
  // North door station fixed by the OS walk. POX0076421 (1820–30)
  // predates Drinkwater, useful for the asymmetric spacing.
  const n=face(f,0,-4.73),north=host(n,'north',13.26,3.56,3.94)
  const back=wall(north,'north',face(n,0,-1.78,pi),12.3,3.94,{door:[1.09,1.52]})
  passage(back,'north-door',1.09,1.52,2.511,.328)
  for(const k of sides)openLeaf(back,1.09,1.52,2.158,k)
  for(const [i,x] of [-4.252,-.921,4.102].entries())
    window(back,'north-'+i,x,1.21,1.281,2.08,2)
  for(const k of sides){
    const end=wall(north,k>0?'east':'west',face(n,k*6.63,0,k*pi/2),3.56,3.94,{rise:.883,peak:-k*1.78})
    if(k<0)window(end,'west',0,1.26,1.32,2.097,2)
    else{
      for(const j of [-1,0,1])window(end,'lancet-'+(j+1),j*.812,1.23,.624,j?1.92:2.62,1,
        {rise:.441,arch:.481,hood:false,cusps:0})
      recess(end,'aumbry',.841,.59,.555,.54)
    }
  }
  roof(face(n,0,1.78),13.26,7.12,3.94,.883,lead,{slopes:[-1]})
}

// Taunt 1909 and POX0013421. The square abacus is wider than the
// round pier. The north and south spring lines have different rhythms.
function arcade(model,f,k){
  const north=k<0,stations=north?[-6.11,-3.055,0,3.055,6.11]:[-5.97,-1.99,1.99,5.97]
  const side=wall(model,north?'north':'south',face(f,0,k*2.95,k<0?pi:0),
    12.3,6.45,{depth:.472,blocked:false})
  const spring=north?2.294:2.194,rise=north?1.687:1.953
  for(let j=1;j<stations.length;j++){
    const a=stations[j-1],b=stations[j],r=(b-a)/2-.272,x=(a+b)/2
    const head=archPath(x,spring,r,rise,true)
    side.pierce([[-r+x,-.47],...head,[r+x,-.47]])
    for(const sign of sides){
      const z=sign>0?0:-.472
      profile(side,head,[[-.08,z],[-.041,z+sign*.067],[.044,z+sign*.067],
        [.061,z+sign*.105],[.178,z+sign*.105],[.199,z+sign*.068],[.204,z-sign*.02]])
    }
    side.part('arch-'+j,{x,y:(spring+rise)/2,width:2*r,height:spring+rise,kind:'passage'})
  }
  for(const x of stations){
    const z=-.236
    side.cyl(x,spring/2-.143,z,.352,.352,spring+.19,pale,16)
    for(const [y,r,R,h] of [[.075,.433,.476,.209],[.226,.347,.433,.109],
      [spring-.234,.361,.366,.089],[spring-.128,.462,.34,.163]])
      side.cyl(x,y,z,r,R,h,edge,16)
    side.box(x,spring-.043,z,.92,.113,.92,pale)
    side.obstacle(x,z,.755,.755)
  }
  for(const [i,x] of [-4.391,.107,4.396].entries())
    window(side,'clerestory-'+i,x,5.061,1.158,1.032,2,{hood:false,arch:.172})
}

function nave(f){
  const model=host(f,'nave',13.26,5.9,6.45)
  roof(f,13.26,5.9,6.45,.64,lead,{verges:[],over:0})
  for(let i=-6;i<=6;i++)for(const k of sides)
    f.beam(i,7.163,0,i,6.534,k*2.94,.055,'#969799')
  for(const k of sides){
    arcade(model,f,k)
    const end=wall(model,k>0?'east':'west',face(f,k*6.63,0,k*pi/2),5.9,6.45,
      {door:[0,k>0?3.862:3.201],rise:.64})
    passage(end,k>0?'chancel':'vestry',0,k>0?3.862:3.201,k>0?4.91:4.28,k>0?2.246:1.669)
    for(const sign of sides){
      const x=sign*(k>0?2.137:1.81)
      end.cyl(x,1.18,-.24,.243,.243,2.86,pale,12)
      end.box(x,2.561,-.24,.591,.153,.739,edge)
      end.cyl(x,2.382,-.24,.312,.234,.209,shadow,12)
    }
  }
}

function tower(f){
  const t=face(f,-8.94,0),model=host(t,'tower',4.62,5.3,10.49)
  // NHLE: the C17 pierced baluster screen at the vestry. Preserve a
  // central opening through to the tower, as at the chancel end.
  const screen=retain(face(t,2.121,0,pi/2),'vestry-screen')
  for(const k of sides){
    const x=1.134*k
    screen.box(x,.477,0,.956,.886,.097,timber)
    screen.box(x,.951,0,1.048,.127,.172,'#714e33')
    screen.obstacle(x,0,1.029,.189)
    for(const j of sides)screen.box(x+j*.481,1.139,0,.11,2.182,.128,timber)
    for(let i=-2;i<=2;i++){
      const u=x+i*.161
      screen.box(u,1.578,0,.052,1.186,.054,timber)
      for(const j of sides){
        screen.box(u,1.589+.37*j,0,.113,.189,.062,timber)
        screen.beam(u-.04,1.589+.279*j,.02,u+.04,1.589+.106*j,.02,.046,'#735338')
      }
    }
  }
  screen.box(0,2.234,0,3.384,.154,.187,timber)
  screen.box(0,2.348,0,3.428,.084,.241,'#755039')
  // Vernon's April 1936 porch photograph (POX0550066) shows the
  // central flagstaff and the louvres but no clear clock. The dial in
  // POX0104920 (1968) cannot safely be assigned to 1913.
  t.box(0,10.343,0,4.24,.184,4.81,lead)
  t.box(0,6.081,0,4.11,.197,4.821,timber)
  retain(t,'flagstaff').cyl(0,11.731,0,.04,.07,2.954,'#a49177',8)
  t.ball(0,13.227,0,.074,.093,.074,shadow)
  for(let i=0;i<4;i++){
    const w=i%2?5.3:4.62,frame=face(face(t,0,0,i*pi/2),0,i%2?2.31:2.65)
    const side=wall(model,['south','east','north','west'][i],frame,w,10.49,
      {depth:.549,base:i===1?6.25:-.85,blocked:i!==1})
    window(side,'belfry',0,8.013,1.294,1.623,2,{bells:true,cusps:3,hood:false})
    if(i===3)window(side,'west',0,1.531,2.09,3.97,3,{rise:1.097})
    if(i===0)window(side,'ringing',0,5.659,.831,1.123,2,{bells:true,cusps:0,hood:false,arch:.116})
    for(const y of [.81,7.34,10.22,10.58])if(i!==1||y>7)
      side.box(0,y,.031,w+.189,.142,.169,pale)
    side.box(0,10.623,-.219,w,.421,.447,ashlar)
    side.box(0,10.851,-.213,w+.042,.112,.534,pale)
    for(let j=0;j<3;j++){
      const x=(j/3-.5)*(w-.571)
      side.box(x,11.061,-.222,.614,.569,.451,ashlar)
      side.box(x,11.379,-.213,.704,.131,.56,pale)
    }
    for(let j=0;j<20;j++){
      if(i===1&&j<13)continue
      const v=j%2?.37:.57
      side.box((w-v)/2,j*.467+.863,.012,v,.434,.05,ashlar)
    }
    const x=w/2-.201
    side.box(x,10.101,.221,.189,.187,.647,shadow)
    side.ball(x,10.094,.571,.196,.192,.251,pale)
    side.box(x,10.062,.779,.146,.062,.089,iron)
  }
}

export function ironGate(frame,w,h){
  const f=retain(frame,'wrought-gate')
  for(const k of sides){
    f.box(k*(w/2-.04),h/2,0,.071,h,.084,iron)
    f.cyl(k*(w/2-.04),h+.045,0,.013,.066,.17,iron,6)
  }
  for(let i=-3;i<=3;i++)f.box(w*i/8,h*.46,0,.032,h*.92,.042,iron)
  for(const y of [.17,h*.7,h*.92])f.box(0,y,0,w,.061,.057,iron)
  arch(f,0,h*.71,w*.38,h*.21,.032,.043,iron)
}
export function church(s){
  const f=plot(s,1721.45,-2375.91,.009)
  chancel(f)
  nave(f)
  aisles(f)
  tower(f)
  porch(f)
  interior(f)
  // The EA grid is level across the nave and falls at the chancel end.
  // The rail encloses the higher eastern paving.
  const flags='#978978'
  f.box(0,-.114,.22,12.79,.289,12.963,flags)
  f.box(-8.88,-.097,0,4.584,.25,5.082,flags)
  f.box(-2.08,-.118,8.238,3.092,.279,3.016,'#a09078')
  f.box(10.65,-.238,.13,8.903,.592,5.344,'#96624a')
  f.box(13.621,-.048,.13,2.77,.421,5.297,'#89553a')
}
