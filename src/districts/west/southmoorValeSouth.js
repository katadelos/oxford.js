import {site,withSite} from '../../core/site.js'
import {face,run,pi,sides,stack,arch,door,opening,sash,pitch,pediment,gradedSill,iron,oak,slate,lead} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {battlement,gothicOrder} from '../../architecture/gothic/orders.js'
import {lancet} from '../../colleges/collegeGothic.js'
import {boundary,house,outbuilding,shell,stone,buff,brick,lime} from '../east/oldHeadingtonFabric.js'
import {rubble,dress,stoneSlates,washed} from './standlakeFabric.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {mixedTree} from '../../landscape/trees.js'
import {fieldTrees} from '../../landscape/v2/fieldTrees.js'
import {gardenHedge} from '../../landscape/v2/hedges.js'

// Berkshire, 1911. NLS OS 25-inch, SU30–40, northings 97–99 and
// SP3600. Follow the hatched ranges and the spaces between yards.
// Cottage divisions, heights, wall finishes, secondary farm roofs and
// the planting within orchard symbols are inferred as at Southmoor.
function churchRange(g,id,x,z,w,d,h,r,turn=0,cover=stoneSlates,wall=rubble){
  const f=face(g,x,z,turn)
  f.w=w
  return streetRange({id,period:1911,source:g.source,
    inferred:'Roof pitch, eaves, tracery profiles, porch section and glass.',
    depth:d,eaves:h,wall,gableEnds:sides,roof:{rise:r,cover}},f)
}

function light(f,x,n=2,sill=1.4,height=3.08,width=n*.69+.16,head='tracery'){
  f.opening({id:'light-'+x+'-'+sill,x,y:sill+height/2,width,height,
    lights:n,kind:head,rows:Math.round(height/.42),rise:head==='square'?0:width*.54,trim:dress})
  f.box(x,sill-.075,.046,width+.31,.15,.34,dress)
}
function piers(f,axes,h=4.12){
  const order=gothicOrder(f)
  order.buttresses(f,{axes,base:-1.26,stages:[
    {width:.76,depth:.94,top:h*.52,weather:.24},
    {width:.62,depth:.6,top:h,weather:.25}]})
  order.finish()
}

function porch(f,x,d,castellated=false){
  const s=face(f,x,0)
  f.door({id:'porch',x,width:1.51,height:2.39,sill:gradedSill(f,x,1.51),kind:'boarded',paint:oak})
  for(const k of sides){
    s.box(k*1.36,1.05,d/2,.43,4.36,d,rubble)
    s.obstacle(k*1.36,d/2,.43,d)
    s.box(k*1.36,2.75,d/2,.52,.13,d+.12,dress)
    s.box(k*1.17,.55,d-.16,.36,3,.46,dress)
    s.box(k*1.17,2.02,d-.16,.47,.18,.55,dress)
  }
  const end=face(s,0,d)
  arch(end,0,2.1,1.018,.87,.32,.22,dress)
  if(castellated){
    s.box(0,3.1,d/2,3.27,.24,d+.14,lead)
    battlement(end,{from:[-1.595,3.19],to:[1.595,3.19],count:3})
    for(const k of sides)battlement(face(s,k*1.58,d/2,k*pi/2),{from:[-d/2,3.19],to:[d/2,3.19],count:3})
  }else pitch(face(s,0,d/2,pi/2),0,3.15,0,d+.12,3.2,1.52,stoneSlates,rubble)
  path([s.survey(0,d+.5),s.survey(0,.04)],1.93)
  return s.survey(0,d+.5)
}

function bellcote(f,y){
  const b=face(f,0,-.24)
  b.box(0,y-.24,0,1.94,.5,.89,dress)
  for(const k of sides)b.box(k*.674,y+.71,0,.35,1.57,.76,rubble)
  b.cyl(0,y+.68,0,.19,.39,.58,'#584834',12)
  b.cyl(0,y+.33,0,.04,.06,.24,iron,8)
  b.box(0,y+1.16,0,1.17,.19,.18,oak)
  arch(face(b,0,.19),0,y+1.38,.52,.43,.43,.29,dress)
  pitch(face(b,0,0,pi/2),0,y+2.01,0,.83,1.85,.94,stoneSlates,rubble)
  b.box(0,y+3.29,0,.123,.93,.138,dress)
  b.box(0,y+3.45,0,.58,.116,.138,dress)
}

// The two west towers are seen end-on from the lanes. Buckland has
// no west tower. Its pairs of single lights sit over the crossing.
function tower(g,w,h,style){
  const crossing=style==='crossing'
  g.block(0,0,w,w)
  g.box(0,h/2-.94,0,w,h+1.88,w,rubble)
  for(const y of [h*.36,h*.665,h-.1])g.box(0,y,0,w+.32,.192,w+.32,dress)
  for(let i=0;i<4;i++){
    const f=face(face(g,0,0,i*pi/2),0,w/2)
    battlement(f,{from:[-w/2,h],to:[w/2,h],count:5,high:1.38})
    for(const k of sides){
      f.box(k*(w/2-.18),h+.75,-.18,.36,1.5,.36,dress)
      f.box(k*(w/2-.18),h+1.51,-.18,.48,.115,.48,dress)
      if(crossing)lancet(f,k*.99,h-3.98,.94,2.77,1,.68,true)
      if(!crossing&&i!==1){
        const x=k*(w/2-.48)
        f.box(x,h*.14-.59,.53,.88,h*.28+1.18,1.16,rubble)
        f.box(x,h*.28,.53,.98,.28,1.25,dress,0,0,.22)
        f.box(x,h*.38,.31,.72,h*.2,.72,rubble)
        f.box(x,h*.48,.34,.81,.22,.89,dress,0,0,.27)
        f.obstacle(x,.53,.91,1.18)
      }
    }
    if(crossing)continue
    if(style==='square'){
      opening(f,0,h-2.61,1.98,2.45,2)
      for(const k of sides){
        for(let j=0;j<10;j++)f.box(k*.462,h-3.64+.223*j,.21,.773,.14,.133,'#574e41',0,0,.33)
        f.box(k*1.95,h-.27,.36,.24,.21,.93,dress)
      }
      f.box(0,h-1.25,.157,2.48,.15,.43,dress)
    }else lancet(f,0,h-4,1.8,2.87,2,1.04,true)
    if(i===3)lancet(f,0,2.24,style==='square'?2.46:.86,3.81,style==='square'?3:1,style==='square'?1.25:.63)
  }
}

// OS SU3799, churchyard 94. NHLE 1048641. The nave points well
// north of east. The stone chimney belongs to its north wall.
function hintonChurch(){
  const g=site(0,0,-13500.65,7407.2,-.756)
  g.source='NLS OS SU3799, plot 94. NHLE 1048641.'
  tower(g,5.66,14.13,'pointed')
  const nave=churchRange(g,'hinton/st-margaret/nave',8.93,3.53,12.2,7.06,5.27,3.34)
  for(const f of [nave.front,nave.rear])for(const x of [-4.07,4.05])light(f,x)
  nave.rear.box(0,3.31,.34,1.14,9.21,.91,rubble)
  nave.rear.box(0,8.01,.34,1.42,.23,1.18,dress)
  const gate=porch(nave.front,-.45,2.46)
  for(const k of sides){
    const wing=churchRange(g,'hinton/st-margaret/'+(k>0?'south':'north'),18.32,k*6.31,5.56,6.58,5.48,3.59,pi/2)
    light(wing.ends[-k],0,3,1.56,3.48,2.34)
    light(wing.front,0,2,1.57,2.83)
    if(k>0)for(const x of [-.79,.79])light(wing.rear,x,1,1.48,2.81,.665,'pointed')
    else light(wing.rear,0)
  }
  churchRange(g,'hinton/st-margaret/crossing',18.32,3.53,6.58,7.06,5.27,3.34)
  const choir=churchRange(g,'hinton/st-margaret/chancel',25.58,3.07,7.94,6.14,4.99,3.01)
  for(const f of [choir.front,choir.rear]){
    light(f,-2.39,1,1.38,2.56)
    light(f,2.1,2,1.38,2.83)
  }
  choir.rear.door({id:'priest',x:-.21,width:.898,height:2.03,kind:'boarded',paint:oak})
  light(choir.ends[1],0,3,1.46,3.16)
  const wall=[[-13455,7410],[-13494,7428],[-13512,7409],[-13486,7365],[-13461,7402]]
  parcel(wall,lawn)
  boundary(wall,1.04)
  path([[-13442,7399],[-13458,7406],[-13479,7416],gate],1.73)
}

// SU3899 plot 117. NHLE 1048616. Two short square lights above
// the low leaded south aisle. The chancel has the steeper stone roof.
function longworthChurch(){
  const g=site(0,0,-12611.7,7038.7,-.406)
  g.source='NLS OS SU3899, plot 117. NHLE 1048616.'
  tower(g,5.32,14.54,'square')
  const nave=churchRange(g,'longworth/st-mary/nave',9.28,3.23,13.24,6.46,7.24,.84,0,lead,washed)
  for(const f of [nave.front,nave.rear])for(const x of [-3.24,3.17])light(f,x,2,5.61,1.13,1.25,'square')
  const south=churchRange(g,'longworth/st-mary/south',9.28,6.36,13.24,3.13,4.21,.43,0,lead,washed)
  battlement(south.front,{from:[-6.62,4.16],to:[6.62,4.16],count:10,high:1})
  light(south.front,-4.94,2,1.18,2.11,1.39,'square')
  light(south.front,3.62,2,1.19,2.56)
  const gate=porch(south.front,-1.21,2.62,true)
  const north=churchRange(g,'longworth/st-mary/north',9.28,-3.23,13.24,3.43,4.35,.48,0,lead,washed)
  for(const x of [-4.12,4.12])light(north.rear,x,2,1.27,2.15,1.55,'square')
  north.rear.door({id:'door',x:0,width:1.12,height:2.08,kind:'boarded',paint:oak})
  piers(north.rear,[-6.04,-1.76,1.76,6.04],3.5)
  const chapel=churchRange(g,'longworth/st-mary/chapel',18.14,-2.95,4.48,3.71,4.19,1.49)
  light(chapel.rear,0,3,1.41,1.95,1.89,'square')
  const choir=churchRange(g,'longworth/st-mary/chancel',21.05,2.95,10.3,5.9,4.77,2.89)
  light(choir.front,-3.61,2,1.4,2.18,1.43,'square')
  light(choir.front,3.24,3,1.4,2.23,2.15,'square')
  piers(choir.front,[1.32],3.85)
  choir.front.door({id:'priest',x:-.64,width:.95,height:2.05,kind:'boarded',paint:oak})
  light(choir.ends[1],0,3)
  const wall=[[-12585,7061],[-12612,7056],[-12640,7003],[-12587,6988],[-12572,7012],[-12560,7048],[-12560,7060],[-12579,7061]]
  parcel(wall,lawn)
  boundary(wall,.89)
  path([[-12576,7070],[-12582,7061],[-12589,7055],gate],1.91)
}

// SU3498. NHLE 1181905. Straight mullions in the four chancel
// bays, square-ended transepts and the small stair in the south angle.
function bucklandChurch(){
  const g=site(0,0,-16724.8,8296.6,.075)
  g.source='NLS OS SU3498. NHLE 1181905.'
  tower(g,8.36,15.9,'crossing')
  const nave=churchRange(g,'buckland/st-mary/nave',-12.22,4.35,16.08,8.7,6.65,.89,0,lead)
  for(const f of [nave.front,nave.rear])
    battlement(f,{from:[-8.04,6.58],to:[8.04,6.58],count:11})
  light(nave.front,-6.4,1,3.38,1.89,.66,'pointed')
  light(nave.front,2.86,3,1.64,3.69)
  for(const x of [-4.4,4.4])light(nave.rear,x,1,3.69,2.18,.73,'pointed')
  const gate=porch(nave.front,-3.03,4.65)
  for(const k of sides){
    const arm=churchRange(g,'buckland/st-mary/'+(k>0?'south':'north'),0,k*7.83,7.3,8.36,6.36,3.74,pi/2)
    for(const f of [arm.front,arm.rear,arm.ends[-k]])light(f,0,3,1.82,3.41)
  }
  const choir=churchRange(g,'buckland/st-mary/chancel',12.31,4.03,16.26,8.06,6.38,1.11,0,lead)
  for(const x of [-6.05,-2.02,2.02,6.05])light(choir.front,x,3,1.72,3.49)
  for(const x of [-6.05,-2.02,2.02])light(choir.rear,x,3,1.72,3.49)
  light(choir.ends[1],0,4,1.7,4.01,3.24)
  piers(choir.ends[1],[-3.4,3.4],5.21)
  g.cyl(-5.28,3.4,5.42,1.43,1.43,9.1,rubble,8)
  g.cyl(-5.28,8,5.42,1.53,1.53,.24,dress,8)
  g.cyl(-5.28,8.61,5.42,.08,1.56,1.07,lead,8)
  g.obstacle(-5.28,5.42,2.58,2.58)
  const edge=[[-16742,8360],[-16765,8366],[-16757,8284],[-16727,8286],[-16701,8301],[-16685,8313],[-16646,8333]]
  parcel([...edge,[-16646,8343]],lawn)
  boundary(edge,1.07)
  boundary([[-16735,8358],[-16735,8337],[-16696,8337],[-16696,8347]],1)
  path([[-16632,8340],[-16651,8336],[-16686,8322],[-16709,8316],[-16739,8311],gate],1.91)
  path([[-16739,8364],[-16738,8342],[-16739,8311]],1.65)
}

// St George, NHLE 1048662. Two gables address the crossroads,
// the bellcote turns back towards the park. Earlier roof cover inferred.
function stGeorge(){
  const g=site(0,0,-16821,8419,-.091)
  g.source='NLS OS SU3498, R.C. Chapel. NHLE 1048662.'
  const nave=churchRange(g,'buckland/st-george/nave',6.58,4.11,13.16,8.22,5.33,3.84)
  for(const f of [nave.front,nave.rear]){
    for(const x of f===nave.front?[0,4.46]:[-4.46,0,4.46])light(f,x,2,1.54,3.2)
    piers(f,[-6.13,-2.25,2.25,6.13])
  }
  for(const k of sides)light(nave.ends[-1],k*1.99,2,1.58,3.25)
  piers(nave.ends[-1],[0],7.32)
  bellcote(nave.ends[-1],8.87)
  const gate=porch(nave.front,-4.46,3.27)
  for(const k of sides){
    const arm=churchRange(g,'buckland/st-george/'+(k>0?'south':'north'),17.64,k>0?6.35:0,8.96,6.35,5.58,3.48)
    light(arm.ends[1],0,k>0?3:2,1.53,3.33)
    for(const x of [-2.18,2.18])light(k>0?arm.front:arm.rear,x)
  }
  path([[-16811,8444],[-16812,8430],gate],1.8)
}

// SU3197, Holy Ascension. NHLE 1283126. Wide aisleless nave,
// three separate east lancets and the little west bell over the porch.
function ascension(){
  const g=site(0,0,-19763,9352.7,-.423)
  g.source='NLS OS SU3197, plot 369. NHLE 1283126.'
  const nave=churchRange(g,'littleworth/ascension/nave',8.62,4.86,17.24,9.72,5.65,2.41)
  for(const f of [nave.front,nave.rear]){
    for(const x of [-5.79,0,5.79])light(f,x,1,1.49,3.26,1.01,'pointed')
    piers(f,[-8.05,-2.88,2.88,8.05],4.89)
    for(let i=-28;i<=28;i++)f.box(i*.296,5.38,.11,.165,.234,.196,dress)
    f.box(0,5.58,.097,17.31,.173,.31,dress)
  }
  light(nave.ends[-1],0,2,4.31,2.68,1.93)
  const gate=porch(nave.ends[-1],0,2.74)
  bellcote(nave.ends[-1],7.83)
  const choir=churchRange(g,'littleworth/ascension/chancel',22.61,3.51,10.74,7.02,4.83,2.91)
  for(const x of [-2.68,2.68])for(const f of [choir.front,choir.rear])light(f,x,1,1.45,2.61,.86,'pointed')
  choir.front.door({id:'priest',x:0,width:.96,height:2.08,kind:'boarded',paint:oak})
  for(const x of [-1.28,0,1.28])light(choir.ends[1],x,1,1.48,x===0?4.53:3.64,.91,'pointed')
  const edge=[[-19760,9380],[-19772,9378],[-19787,9345],[-19740,9328],[-19730,9344],[-19739,9377],[-19749,9382],[-19756,9379]]
  parcel(edge,lawn)
  boundary(edge,.95)
  path([[-19752,9390],[-19758,9379],[-19769,9361],gate],1.8)
}

// On the hipped houses the end stacks sit well below the ridge.
// Carry both brick breasts down to the wall plate through the hips.
function villa(a,b,A,B,d,h,r,c){
  const f=house(a,b,A,B,d,h,r,c,1,'villa')
  for(const [x,pots] of [[-f.w/2+.76,2],[f.w/2-.82,3]]){
    const top=h+r-(pots===2?.4:.52)-1.392
    f.box(x,(top+h)/2,-d/2,pots*.388+.17,top-h,.736,brick)
  }
}

// Buckland House, NHLE 1368380, park 1000554. Use the c.1910
// enlargement with the extra blocks behind the low galleries. Their
// depths are inferred. The OS gives the old house and both octagons.
function bucklandHouse(){
  const g=site(0,0,-16949.5,8290,-.209)
  const main=face(g,0,9.03)
  main.w=21.8
  const back=shell(main,18.06,12.14,3.18,buff,slate,true,-2.61)
  for(const f of [main,back]){
    for(const [y,h,d] of [[.61,.26,.42],[4.33,.24,.35],[9.78,.41,.4],[11.96,.38,.63]])
      f.box(0,y,.087,22.12,h,d,dress)
    for(let i=-2;i<=2;i++){
      const x=i*4.06
      if(i===0)door(f,x,2.02,3.34,oak)
      else sash(f,x,2.47,1.62,2.59,3)
      sash(f,x,6.84,1.76,3.08,3)
      if(!(i%2))pediment(f,x,8.62,2.47,.53)
      else f.box(x,8.6,.19,2.48,.162,.5,dress)
      opening(f,x,10.91,1.47,1.04,2,1,oak)
    }
    for(const x of [-6.38,-2.09,2.09,6.38]){
      f.box(x,2.28,.14,.87,4.32,.47,dress)
      f.cyl(x,6.94,.32,.286,.354,4.71,dress,16)
      for(const [y,w,h] of [[4.57,.87,.21],[9.25,.76,.25],[9.49,1.02,.22]])
        f.box(x,y,.325,w,h,w,dress)
    }
    for(let j=-27;j<=27;j++)f.box(j*.395,11.65,.234,.163,.243,.34,dress)
    pediment(face(f,0,.31),0,12.17,14.36,2.58,buff)
  }
  for(const k of sides){
    main.box(k*5.94,14.1,-9.03,2.28,4.85,1.03,buff)
    main.box(k*5.94,16.5,-9.03,2.54,.26,1.26,dress)
    const wing=face(g,k*16.21,-2.11)
    wing.w=10.62
    const rear=shell(wing,15.2,10.87,2.93,buff,slate,true,-2.61)
    for(const side of [wing,rear])for(const x of [-3.34,0,3.34]){
      if(side===rear)sash(side,x,2.72,1.34,2.5,3)
      sash(side,x,6.83,1.44,2.4,3)
      opening(side,x,9.69,1.42,1,2,1,oak)
    }
    const flank=face(wing,k*5.31,-7.6,k*pi/2)
    for(let j=-2;j<=2;j++){
      sash(flank,j*3.03,2.56,1.34,2.42,3)
      sash(flank,j*3.03,6.83,1.39,2.35,3)
      opening(flank,j*3.03,9.69,1.37,1,2,1,oak)
    }
    const link=face(g,k*19.97,3.49)
    link.w=18.14
    const outer=shell(link,5.6,4.44,.64,buff,lead,false,-2.61)
    for(const f of [link,outer]){
      for(let j=-4;j<=4;j++){
        const x=j*1.97
        if(j%2)sash(f,x,1.88,1.14,2.96,2)
        else{
          f.box(x,1.86,.053,1.14,2.52,.12,'#9d9078')
          arch(f,x,3.12,.62,.63,.12,.16,dress)
        }
      }
      for(const y of [4.39,5.27])f.box(0,y,.124,18.41,.19,.51,dress)
      for(let j=-23;j<=23;j++)f.cyl(j*.39,4.82,.129,.061,.101,.8,dress,8)
    }
    const p=face(g,k*33.79,0)
    p.cyl(0,2.49,0,5.24,5.24,9.14,buff,8,0,0,pi/8)
    p.cyl(0,7.13,0,5.49,5.49,.29,dress,8,0,0,pi/8)
    p.cyl(0,8.21,0,1.15,5.34,2.05,slate,8,0,0,pi/8)
    p.block(0,0,8.78,8.78)
    for(let j=0;j<8;j++){
      if(j===4-k*2)continue
      const f=face(face(p,0,0,j*pi/4),0,4.85)
      sash(f,0,3.52,1.66,3.37,3)
      arch(f,0,5.23,.91,.93,.136,.18,dress)
      if(j===0){
        for(const u of sides){
          opening(f,u*1.43,3.34,.57,3.01,1,4,oak)
          for(const x of [1.01,1.84]){
            f.box(u*x,3.69,.147,.28,4.92,.39,dress)
            f.box(u*x,6.14,.17,.38,.193,.43,dress)
          }
        }
        pediment(f,0,7.19,4.18,1.04)
      }
    }
  }
  path([[-16945,8306],main.survey(0,.17)],3.85)
  parcel([[-16989,8327],[-16938,8314],[-16904,8308],[-16874,8374],[-16971,8398]],lawn)
  house(-17457,8206,-17459,8193,6,4.2,2.31)
  house(-17110,8479,-17099,8478,7.34,4.77,2.88)
}

// The long frontages beside the park are interrupted by a school,
// courtyards, a smithy and the malthouse on the inside of the turn.
function buckland(){
  bucklandChurch()
  stGeorge()
  bucklandHouse()
  // Manor and parallel working ranges north of the church.
  villa(-16748,8256,-16744,8222,13.3,7.21,3.33,buff)
  outbuilding(-16731,8208,-16702,8215,6)
  outbuilding(-16693,8188,-16638,8185,7.6,4.05)
  outbuilding(-16711,8148,-16678,8148,6.6,3.24)
  outbuilding(-16652,8151,-16636,8153,5.91)
  outbuilding(-16637,8156,-16637,8169,5.41)
  outbuilding(-16729,8337,-16707,8337,5.18)
  house(-16765,8397,-16743,8399,6.49,4.71,2.23,stone,2)
  outbuilding(-16744,8399,-16746,8420,6.6)
  house(-16743,8425,-16763,8424,6.5,5.07,2.1,lime,2)
  outbuilding(-16714,8429,-16672,8441,6.94)
  house(-16709,8456,-16688,8462,8.41,4.11,3.07,brick)
  house(-16683,8468,-16668,8473,6.47,4.75,2.48,stone,2)
  house(-16640,8508,-16656,8500,6,4.24,2.72,stone,2)
  house(-16605,8527,-16638,8513,6.34,4.54,2.57,stone,4)
  house(-16638,8494,-16607,8507,6.89,4.91,2.43,stone,3)
  outbuilding(-16596,8489,-16598,8507,6.44)
  house(-16587,8535,-16592,8547,6,4.64,2.19)
  house(-16559,8522,-16582,8533,6.64,4.53,2.44,stone,2)
  outbuilding(-16544,8543,-16564,8551,7.13,4.69)
  outbuilding(-16509,8559,-16529,8563,6.17)
  house(-16528,8502,-16537,8498,5,4.46,2.11,lime)
  outbuilding(-16445,8517,-16465,8527,6.65)
  // Glebe Farm and the long detached barn at its eastern boundary.
  house(-16611,8411,-16607,8459,6.03,4.46,2.8,stone,4)
  outbuilding(-16607,8379,-16605,8403,5.26)
  villa(-16568,8391,-16538,8385,8.16,5.38,3.52,buff)
  outbuilding(-16523,8429,-16524,8409,6.17)
  outbuilding(-16524,8441,-16505,8438,7.9,4.1)
  outbuilding(-16538,8455,-16522,8449,6)
  outbuilding(-16468,8479,-16469,8454,7.48,4.16)
  outbuilding(-16379,8417,-16378,8438,8.82,4.42)
  house(-16284,8564,-16281,8584,7,4.95,2.83)
  outbuilding(-16253,8576,-16244,8573,4.62)
  // Summerside and the two old roads meeting at the Baptist chapel.
  house(-16413,8643,-16428,8648,7.55,4.97,2.62)
  house(-16463,8655,-16431,8643,5.77,4.55,2.21,stone,4)
  house(-16482,8672,-16465,8665,5.38,4.63,2.28,stone,2)
  house(-16545,8699,-16547,8677,6.48,4.18,2.94,stone,2)
  outbuilding(-16514,8692,-16519,8668,5.82)
  house(-16521,8731,-16540,8737,8.18,4.33,3.51,brick)
  house(-16580,8751,-16595,8771,6,4.52,2.35,stone,3)
  house(-16592,8785,-16606,8791,6,4.33,2.01)
  house(-16677,8745,-16676,8726,6.23,4.67,2.04,stone,2)
  house(-16602,8738,-16614,8732,7.1,4.61,3.12,buff)
  house(-16677,8624,-16700,8632,5.91,4.51,2.26,stone,3)
  house(-16675,8602,-16651,8594,6.04,4.47,2.84,stone,2)
  villa(-16721,8571,-16729,8542,8.67,5.37,3.37,buff)
  house(-16822,8532,-16804,8521,7.21,5.31,3.67)
  outbuilding(-16823,8543,-16811,8556,5.6)
  outbuilding(-16802,8669,-16797,8694,5)
  house(-16819,8676,-16806,8675,5.44,4.23,2.71)
  path([[-16664,8485],[-16667,8511],[-16654,8522],[-16614,8559]],1.45)
  path([[-16781,8507],[-16815,8534]],2.32)
  boundary([[-16771,8445],[-16744,8453],[-16717,8464]],1.05)
  boundary([[-16634,8486],[-16619,8428],[-16621,8361]],.98)
  gardenHedge([[-16771,8511],[-16764,8550],[-16751,8634]],1.37,.96)
  gardenHedge([[-16490,8711],[-16454,8696],[-16411,8665]],1.18,.87)
}

// SU3799. The school stands in the gap between the green and the
// post office. Most of this long approach stays entirely unbuilt.
function hinton(){
  hintonChurch()
  villa(-13578,7359,-13554,7346,8.1,6.61,3.24,buff)
  house(-13545,7340,-13555,7320,8.7,6.33,3.65)
  house(-13565,7324,-13576,7332,6.03,5.57,2.45)
  outbuilding(-13597,7344,-13598,7322,5.83)
  outbuilding(-13510,7313,-13499,7335,7.48,4.41)
  outbuilding(-13518,7336,-13526,7316,5.1)
  house(-13473,7326,-13470,7340,5.84,4.78,2.61)
  house(-13454,7355,-13448,7370,5.71,4.37,2.21)
  villa(-13438,7367,-13418,7359,9.42,5.78,3.69,stone)
  house(-13425,7408,-13420,7425,7.55,4.92,2.61,stone,2)
  house(-13375,7364,-13384,7369,6.2,4.65,2.35)
  outbuilding(-13360,7355,-13347,7379,5.85)
  outbuilding(-13337,7343,-13356,7353,7)
  house(-13394,7466,-13389,7478,8.21,4.47,3.48,brick)
  // Glebe cottages and the two ranges on the orchard edge.
  house(-13239,7308,-13264,7316,6.13,4.51,2.61,stone,3)
  house(-13258,7334,-13251,7355,7.23,4.93,2.88,stone,2)
  outbuilding(-13253,7395,-13230,7382,6.31)
  outbuilding(-13257,7411,-13193,7379,6.6,4.39)
  outbuilding(-13181,7400,-13213,7417,6.48)
  house(-13384,7611,-13367,7604,6.42,4.67,2.36,stone,2)
  house(-13370,7659,-13356,7653,6,4.56,2.31)
  house(-13310,7733,-13306,7745,6.31,4.55,2.42)
  house(-13300,7769,-13290,7763,6.58,4.67,2.4)
  house(-13269,7748,-13258,7743,5.7,4.54,2.32)
  house(-13247,7732,-13242,7746,5.11,4.97,2.11)
  house(-13204,7714,-13196,7726,6,5.32,2.68,brick)
  house(-13176,7696,-13150,7684,5.91,4.34,2.28,stone,3)
  house(-13112,7666,-13093,7658,6.24,4.07,3,stone,2,'thatch')
  house(-13098,7643,-13091,7655,6.12,4.39,2.5)
  house(-13104,7683,-13121,7694,5.52,4.81,1.99,lime,2)
  outbuilding(-13066,7702,-13082,7713,6.75)
  outbuilding(-13156,7769,-13162,7751,5.47)
  house(-13221,7769,-13232,7776,6.22,4.9,2.77)
  outbuilding(-13199,7786,-13228,7795,5.8)
  house(-13340,7840,-13362,7851,7.37,5.32,3.13,buff)
  outbuilding(-13397,7846,-13374,7834,5.95)
  house(-13452,7832,-13440,7827,6.01,4.01,2.9)
  path([[-13474,7367],[-13490,7360],[-13517,7353],[-13533,7360],[-13559,7366]],3)
  path([[-13409,7865],[-13428,7842],[-13448,7835]],2.57)
  parcel([[-13442,7409],[-13457,7431],[-13428,7431]],lawn)
  boundary([[-13472,7357],[-13454,7381],[-13437,7390],[-13408,7371]],.98)
  gardenHedge([[-13392,7538],[-13407,7505],[-13429,7445]],1.21,.91)
  gardenHedge([[-13372,7439],[-13355,7432],[-13199,7712]],1.31,1.05)
}

// OS SU3899, plots 117–167. Return from the church past Haugh
// House to the blue boar corner, with the school on the lower road.
function longworth(){
  longworthChurch()
  // Manor Farm. The yard is reached south of the house.
  house(-12688,7076,-12638,7067,7.66,5.21,3.29,stone,3)
  outbuilding(-12686,7100,-12667,7094,5.41)
  outbuilding(-12671,7095,-12661,7118,6.54)
  outbuilding(-12647,7113,-12684,7123,5.76)
  path([[-12686,7088],[-12695,7094],[-12690,7118],[-12672,7110]],2.81)
  house(-12441,7046,-12424,7047,6.13,4.36,2.14,stone,2)
  house(-12459,7064,-12469,7065,7.1,4.25,3.85,brick)
  villa(-12334,7082,-12346,7081,9.13,5.66,3.16,buff)
  outbuilding(-12343,7098,-12328,7098,4.8)
  outbuilding(-12271,7064,-12256,7077,4.91)
  house(-12262,7101,-12247,7125,5.59,4.53,2.51,stone,3)
  house(-12227,7153,-12225,7171,6.33,4.72,2.29,stone,2)
  villa(-12169,7155,-12183,7157,12.9,6.04,3.61,buff)
  outbuilding(-12171,7175,-12152,7174,4.38)
  outbuilding(-12143,7161,-12142,7146,5.75)
  house(-12156,7124,-12122,7124,6.03,4.83,2.51,stone,3)
  house(-12127,7131,-12109,7135,5.58,4.51,2.36,stone,2)
  house(-12102,7141,-12080,7149,6.19,4.55,2.57,stone,2)
  outbuilding(-12057,7149,-12069,7148,5.6)
  outbuilding(-12041,7127,-12035,7156,5.04)
  house(-12075,7170,-12086,7166,6.01,4.53,2.06)
  outbuilding(-12074,7190,-12069,7171,6.9)
  house(-12099,7182,-12091,7185,6.66,4.68,2.65)
  house(-12093,7250,-12080,7250,6.36,4.52,2.53)
  outbuilding(-12049,7243,-12049,7272,6.12)
  // NHLE 1284516, east of Tuck's Lane. Use the earlier central
  // opening and keep the lower thatch distinct from the later return.
  house(-12031,7105,-12028,7116,7.11,3.87,3.14,stone,1,'thatch')
  house(-12028,7117,-12023,7133,7.32,4.94,2.63)
  outbuilding(-12017,7125,-12002,7123,4.71)
  house(-12019,7151,-12007,7170,8.03,4.82,2.79,stone,2)
  outbuilding(-12006,7155,-11970,7150,4.51)
  house(-12049,7090,-12030,7089,5.83,4.76,2.38,stone,2)
  house(-12096,7059,-12097,7037,5.84,4.52,2.29,stone,2)
  house(-12068,7024,-12068,7044,6.53,5.21,2.55)
  house(-12112,6995,-12086,6994,7,4.48,2.82,stone,3)
  outbuilding(-12134,6988,-12119,6982,6.77)
  house(-12066,6957,-12060,6974,5.22,4.36,2.69,stone,2)
  outbuilding(-12034,6935,-12032,6955,6.3)
  house(-12244,7212,-12244,7223,5.28,4.36,2.11)
  house(-12230,7326,-12225,7339,5.11,4.41,2.15)
  house(-12218,7372,-12213,7385,5.99,4.64,2.32)
  // School, two chapels and Marten's Farm.
  house(-11996,7239,-11996,7228,7.12,4.76,3.14,stone)
  house(-11979,7256,-11979,7231,7.25,4.39,3.53,brick)
  house(-11868,7227,-11856,7227,7.2,4.57,3.08,stone)
  house(-11897,7265,-11897,7247,7.8,5.11,2.65)
  outbuilding(-11896,7272,-11896,7323,6.44,4)
  outbuilding(-11872,7305,-11871,7271,6.24)
  outbuilding(-11878,7306,-11889,7307,5.67)
  outbuilding(-11835,7229,-11835,7249,5.66)
  outbuilding(-11832,7228,-11808,7230,5.24)
  outbuilding(-11808,7248,-11807,7231,6.21)
  outbuilding(-11810,7249,-11829,7249,4.91)
  house(-11724,7167,-11707,7163,6.35,5.19,2.67,stone)
  outbuilding(-11683,7182,-11686,7158,7.6)
  outbuilding(-11727,7118,-11722,7131,5.91)
  path([[-12191,7136],[-12201,7156],[-12191,7179],[-12179,7180]],2.49)
  path([[-11891,7217],[-11883,7246],[-11882,7287]],3.11)
  path([[-12110,7148],[-12110,7188],[-12096,7188],[-12098,7216],[-12097,7292]],2.3)
  boundary([[-12223,7139],[-12198,7143]],1.08)
  boundary([[-12183,7142],[-12152,7145]],.89)
  boundary([[-11991,7223],[-11991,7267],[-11908,7267]],.86)
  gardenHedge([[-12378,7085],[-12364,7113],[-12343,7114],[-12334,7104]],1.47,1.13)
  gardenHedge([[-12221,7189],[-12220,7248],[-12147,7244],[-12148,7195]],1.53,1.23)
}

// SU3197. The lane bifurcates at Park Farm and comes together
// again beside the Primitive Methodist chapel, below the church.
function littleworth(){
  ascension()
  house(-19836,9334,-19821,9339,6.03,4.33,2.46,stone,2)
  house(-19879,9291,-19860,9282,6.61,5.06,2.5,buff)
  outbuilding(-19914,9259,-19889,9253,5.2)
  outbuilding(-19909,9274,-19905,9263,5)
  outbuilding(-19870,9287,-19891,9296,5.26)
  villa(-19721,9272,-19709,9266,8.83,6.18,3.39,buff)
  outbuilding(-19734,9258,-19726,9253,5.54)
  house(-19732,9334,-19722,9328,8.33,4.32,3.65,stone)
  house(-19830,9379,-19822,9373,5.79,4.33,2.37)
  house(-19830,9396,-19809,9394,5.47,4.29,2.35,stone,3)
  house(-19792,9383,-19786,9394,6.23,4.53,2.37)
  house(-19875,9431,-19868,9425,6.18,4.51,3.3,brick)
  house(-19842,9405,-19863,9418,5.54,4.44,2.56,stone,2)
  house(-19807,9416,-19825,9417,6.23,4.37,2.44,stone,2)
  outbuilding(-19814,9436,-19792,9429,6.22)
  outbuilding(-19782,9435,-19803,9442,4.89)
  house(-19764,9418,-19745,9448,7.4,4.63,2.56,stone,3)
  outbuilding(-19743,9450,-19728,9475,5.92)
  house(-19737,9389,-19754,9396,5.7,4.47,2.36,stone,2)
  house(-19719,9388,-19736,9390,5,4.47,2.38,stone,2)
  house(-19705,9360,-19688,9362,7.36,5.24,2.44,lime)
  house(-19683,9363,-19665,9367,5.97,4.36,2.5,stone,2)
  house(-19641,9385,-19628,9390,6.24,4.45,2.67,stone,2)
  house(-19653,9391,-19661,9400,5.5,4.5,2.1)
  outbuilding(-19644,9356,-19645,9330,6.02)
  house(-19632,9334,-19621,9332,6.58,4.52,2.38,brick)
  house(-19594,9412,-19585,9405,6.67,4.61,2.51)
  house(-19575,9433,-19570,9445,6.33,4.79,2.38,stone)
  house(-19570,9463,-19561,9478,6.35,4.87,2.44,brick,2)
  path([[-19726,9343],[-19717,9344],[-19713,9335]],1.66)
  path([[-19867,9407],[-19877,9419]],1.43)
  path([[-19623,9401],[-19617,9360],[-19618,9343]],2.34)
  gardenHedge([[-19810,9325],[-19816,9272],[-19792,9263],[-19740,9321]],1.3,1.05)
}

// NHLE 1368379. The two projections either side of the recessed
// garden entry terminate differently. Bay depths, proportions, roof
// intersections and the return towards the coach house are inferred.
// Omit the strapwork and elaborate joinery of the rear porch.
function barcoteHouse(){
  const f=run(-19044,8658,-19038,8682)
  const roof='#925440',d=9.37,h=7.19
  const back=shell(f,d,h,3.49,brick,roof)
  function window(w,x,y,n=3){
    const width=n*.622+.14
    opening(w,x,y,width,1.98,n)
    w.box(x,y+1.13,.121,width+.44,.131,.282,dress)
    for(const k of sides)w.box(x+k*(width/2+.156),y+.986,.128,.111,.39,.253,dress)
  }
  function gable(x,z,w,r){
    const end=face(f,x,z)
    pitch(face(end,0,-2.11,pi/2),0,h,0,4.42,w,r,roof,brick)
    for(const k of sides){
      end.beam(k*w/2,h,.23,0,h+r,.23,.184,dress)
      end.box(k*w/2,h,.08,.42,.174,.59,dress)
      end.ball(k*w/2,h+.22,.161,.177,.177,.177,dress)
    }
    end.ball(0,h+r+.17,.16,.192,.192,.192,dress)
    opening(end,0,h+1.17,1.76,1.36,3)
  }
  for(const k of sides){
    const x=k*9.18,w=5.58,z=k<0?1.65:1.13
    const bay=face(f,x,z)
    bay.box(0,2.91,-z/2,w,8.56,z,brick)
    bay.block(0,-z/2,w,z)
    for(const y of [1.75,5.28]){
      window(bay,0,y,4)
      for(const u of sides)window(face(bay,u*w/2,-z/2,u*pi/2),0,y,1)
    }
    for(let j=0;j<17;j++)for(const u of sides)
      bay.box(u*(w/2-.24),.21+j*.42,.023,j%2?.51:.72,.401,.13,dress)
    if(k<0){
      bay.box(0,7.42,-z/2,w+.11,.51,z+.17,dress)
      bay.box(0,7.73,-z/2,w+.39,.14,z+.42,dress)
    }
    gable(x,k<0?.02:z,w,3.26)
    const end=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const y of [1.75,5.28])for(const u of sides)window(end,u*2.24,y)
    opening(end,0,8.51,1.98,1.46,3)
    stack(f,k*5.92,10.32,-d/2,4,brick)
  }
  gable(2.91,0,4.44,2.74)
  for(const y of [1.75,5.28])window(f,2.91,y)
  door(f,-3.03,1.98,2.84,oak)
  for(const k of sides)window(f,-3.03+k*1.61,1.75,1)
  window(f,-3.03,5.28,4)
  for(const y of [1.75,5.28])for(const x of [-8.8,-3.86,.93])window(back,x,y)
  const wing=run(-19033,8665,-19000,8652)
  const outer=shell(wing,9.38,6.91,3.33,brick,roof)
  for(let j=-3;j<=3;j++)for(const side of [wing,outer]){
    const x=j*4.31
    if(j===-2&&side===wing)door(wing,x,1.68,2.74,oak)
    else window(side,x,1.84,j%2?2:3)
    window(side,x,5.19,j%2?3:2)
  }
  for(const k of sides)stack(wing,k*10.65,9.82,-4.69,3,brick)
  const tip=face(wing,wing.w/2,-4.71)
  tip.cyl(0,3.21,0,2.23,2.23,9.9,brick,8,0,0,pi/8)
  tip.cyl(0,8.2,0,2.36,2.36,.27,dress,8,0,0,pi/8)
  tip.cyl(0,10.33,0,.04,2.48,4.17,roof,8,0,0,pi/8)
  tip.block(0,0,4.25,4.25)
}

// Barcote Hill and Carswell. Follow the two distinct drives. The
// coach court (NHLE 1048692) opens south. Loft and cupola omitted.
function barcote(){
  barcoteHouse()
  outbuilding(-18968,8652,-18971,8631,8.94,4.41,3.21,brick)
  outbuilding(-18986,8630,-18945,8628,8.27,4.1,3.41,brick)
  outbuilding(-18950,8631,-18947,8654,8.71,4.45,3.31,brick)
  house(-19268,8817,-19257,8809,6.01,4.34,2.46)
  house(-19236,8875,-19249,8891,6.66,5.1,2.27)
  outbuilding(-19241,8874,-19253,8884,5.37)
  outbuilding(-19062,8855,-19057,8872,5.01)
  outbuilding(-19051,8868,-19044,8865,5.7)
  outbuilding(-18823,8791,-18771,8770,6.7)
  boundary([[-18839,8792],[-18804,8879],[-18690,8833],[-18727,8740]],1.86)
  // Carswell House and its avenue gate.
  villa(-18390,8815,-18405,8793,9.6,6.57,3.76,buff)
  house(-18377,8796,-18358,8785,8.41,5.61,3.44)
  outbuilding(-18352,8782,-18351,8763,7.63)
  house(-18506,8741,-18510,8728,6.1,4.27,2.71)
  gardenHedge([[-18416,8803],[-18392,8843],[-18336,8805]],1.64,1.21)
}

// From west to east, on the long shelf above the Thames meadows.
// The farm names are those of the OS plate. Preserve the open ends
// of the folds, including the two side-by-side yards at Draycott.
function marshFarms(){
  // Thrupp, Pucketty and Ragnell. SU3098–3198.
  house(-20602,7572,-20594,7575,7.96,5.07,2.78)
  outbuilding(-20566,7516,-20546,7518,5.62)
  outbuilding(-20588,7550,-20553,7553,6.32)
  outbuilding(-20577,7561,-20578,7582,6)
  outbuilding(-20558,7583,-20556,7563,6)
  outbuilding(-20565,7574,-20571,7573,5.41)
  house(-19623,7621,-19622,7638,7.49,4.94,2.63)
  outbuilding(-19618,7619,-19623,7591,5.14)
  outbuilding(-19630,7631,-19661,7635,5.46)
  outbuilding(-19685,7656,-19678,7648,5.51)
  house(-19105,7613,-19096,7611,7.91,5.08,2.51)
  outbuilding(-19186,7565,-19142,7579,5.67)
  outbuilding(-19191,7591,-19183,7566,6)
  outbuilding(-19148,7602,-19142,7581,5.55)
  outbuilding(-19154,7598,-19168,7594,5.37)
  path([[-19185,7598],[-19168,7590],[-19158,7587]],2.61)
  // Carswell Marsh. SU3299 plots 309–313.
  house(-18813,7533,-18798,7537,8.52,5,3.11)
  outbuilding(-18850,7509,-18794,7502,5.13)
  outbuilding(-18785,7550,-18790,7524,6)
  outbuilding(-18760,7549,-18760,7521,5.84)
  outbuilding(-18727,7543,-18705,7536,5.99)
  outbuilding(-18867,7436,-18867,7455,6.22)
  outbuilding(-18713,7383,-18680,7376,5.26)
  house(-18542,7528,-18539,7540,7.84,5.08,2.41)
  outbuilding(-18517,7511,-18503,7509,4.78)
  outbuilding(-18492,7521,-18497,7505,5.48)
  outbuilding(-18517,7548,-18524,7538,5)
  outbuilding(-18511,7554,-18514,7539,6.07)
  // Buckland Marsh plots 348–349, short lane to Gore Farm.
  house(-17680,6944,-17662,6940,6.74,4.52,2.37,stone,2)
  outbuilding(-17684,6922,-17643,6909,6.8)
  outbuilding(-17656,6929,-17662,6914,6)
  house(-17529,6987,-17531,7002,6.02,4.42,2.17,stone,2)
  house(-17530,7015,-17529,7029,5.89,4.34,2.31,stone,2)
  house(-17530,7055,-17511,7053,6.1,4.48,2.17,stone,2)
  house(-17214,7386,-17214,7405,6.49,5.01,2.62)
  outbuilding(-17214,7386,-17189,7388,8.3)
  outbuilding(-17189,7407,-17189,7387,7.5)
  outbuilding(-17203,7393,-17203,7409,6.31)
  // Duxford ferry approach, SP3600. Stop at the ferry cottage.
  house(-14061,6452,-14045,6443,6.17,4.86,2.46)
  outbuilding(-14053,6430,-14069,6442,5.62)
  house(-14155,6515,-14149,6521,6,4.53,2.74)
  house(-14119,6589,-14132,6574,5.59,4.24,2.5,stone,2)
  outbuilding(-14099,6574,-14082,6586,5.3)
  outbuilding(-14104,6585,-14120,6597,4.8)
  house(-14258,6549,-14246,6556,6.21,4.27,2.39)
  outbuilding(-14269,6589,-14259,6576,5.82)
  path([[-14147,6572],[-14137,6567],[-14123,6572],[-14103,6583]],2.25)
  path([[-14217,6552],[-14246,6563],[-14256,6572]],2.78)
  gardenHedge([[-14155,6529],[-14170,6519],[-14126,6485]],1.22,1.13)
}

function outfarms(){
  // Newton farms, between Westfield Copse and the turnpike.
  house(-15266,7334,-15266,7353,7.49,5.01,2.58)
  outbuilding(-15257,7352,-15233,7352,5.62)
  outbuilding(-15220,7373,-15220,7358,5.38)
  villa(-15000,8150,-14995,8167,7.53,5.47,2.43,buff)
  outbuilding(-15217,8186,-15195,8187,7.45)
  house(-14894,8317,-14881,8312,6.91,4.87,2.5)
  outbuilding(-14870,8301,-14848,8295,7.72,4.26)
  outbuilding(-14853,8317,-14854,8301,5.64)
  house(-15167,8502,-15166,8514,6.13,4.9,2.68)
  outbuilding(-15160,8495,-15137,8492,6.1)
  outbuilding(-15135,8516,-15137,8495,6.27)
  path([[-15116,8560],[-15132,8526],[-15150,8525],[-15150,8509]],2.7)
  // South edge of Buckland and Mount Pleasant Farm.
  house(-17118,9048,-17104,9048,6.1,4.48,2.5)
  house(-17472,8902,-17473,8914,5.45,4.22,2.19)
  house(-16633,9356,-16623,9349,6.47,4.34,2.69)
  house(-16174,9326,-16160,9321,8.72,5.18,2.81,stone)
  outbuilding(-16179,9362,-16172,9400,6.27)
  outbuilding(-16155,9360,-16146,9399,6.47)
  outbuilding(-16119,9394,-16132,9341,7.51)
  outbuilding(-16148,9363,-16136,9360,5.71)
  house(-18306,9139,-18297,9136,6.4,4.51,2.19)
  // Draycott Farm, SU4099. The farmhouse stands west of an
  // orchard, a full yard length away from the first shed.
  house(-11149,7020,-11143,7042,7.53,5.04,2.74)
  outbuilding(-11018,7016,-11009,7048,7.65)
  outbuilding(-11017,7015,-10980,7006,7.22,4.21)
  outbuilding(-11001,7014,-10993,7044,6.34)
  outbuilding(-10973,7038,-10981,7007,6.68)
  outbuilding(-10952,7049,-10981,7053,7.76)
  outbuilding(-10942,7033,-10931,7057,5.83)
  path([[-10902,7129],[-10955,7093],[-10994,7079],[-10999,7047]],2.32)
  path([[-10935,6993],[-10990,6994],[-11073,7014],[-11116,7022],[-11133,7027]],3.01)
}

function planting(){
  // Standards in the churchyards, small groups in the park and a
  // broken double avenue between Inkerman Lodge and the south drive.
  const trees=[
    [-13447,7426,9],[-13520,7392,12],[-13537,7417,13],[-13566,7398,10],[-13521,7369,9],
    [-13418,7353,8],[-13424,7461,13],[-13414,7483,11],[-13446,7816,13],
    [-12623,7011,9],[-12631,7029,11],[-12578,7020,8],[-12604,7069,9],
    [-12204,7182,8],[-12170,7216,10],[-12157,7229,11],[-12104,6999,8],
    [-16758,8321,13],[-16754,8348,10],[-16743,8289,7],[-16982,8322,12],
    [-16997,8332,15],[-17009,8345,13],[-16860,8355,11],[-16873,8347,14],
    [-16795,8410,13],[-16789,8426,11],[-16404,8571,12],[-16412,8583,14],
    [-19778,9352,9],[-19744,9368,11],[-19865,9292,8],[-19653,9425,10],
    [-19063,8654,14],[-18981,8672,11],[-19009,8686,14],[-19090,8713,16],
    [-18424,8798,11],[-18430,8818,12],[-14192,6538,10],[-14174,6571,8]
  ].map(p=>mixedTree(...p))
  for(const k of sides)for(let j=0;j<14;j++){
    const a=-17438+21*j,b=j<7?8210+j*6:8252+(j-7)*13
    trees.push(mixedTree(a,b+k*11,13.5))
  }
  for(const [x,z,columns,rows,tilt] of [[-11114,7031,6,2,-.15],[-13307,7395,7,10,-.46],
    [-12076,6968,3,4,-.08],[-18866,7469,4,3,-.18],[-16737,8577,3,4,-.23]]){
    for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
      const a=x+12*i-12*j*tilt,b=z+12*j+12*i*tilt
      const t=mixedTree(a,b,5.8)
      trees.push({...t,species:'orchard',width:5.7})
    }
  }
  withSite(null,(_,s)=>{
    for(const t of trees)s.obstacle(t.a,t.b,.056*t.height,.056*t.height)
    fieldTrees(s,trees,[],{worldSpace:false})
  })
}

export function build(){
  littleworth()
  barcote()
  buckland()
  hinton()
  longworth()
  marshFarms()
  outfarms()
  planting()
}
