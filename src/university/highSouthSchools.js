import {levels as L} from './schoolsLevels.js'
import {compoundPier} from '../architecture/masonry/compoundPier.js'
import {shaft} from '../architecture/classical/orders.js'
import {ironBar} from '../architecture/craft/wrought.js'
import {openingContour,wallOpening} from '../architecture/masonry/deepOpening.js'
import {hip} from '../architecture/hipped.js'
import {lantern,schoolsRoof,stackPlan} from './schoolsCupola.js'
import {highFrom,highTo} from '../survey/examinationPorch.js'
import {facetedBay} from '../architecture/masonry/facetedBay.js'
import {profile,course} from '../architecture/geometry/moulding.js'
import {building} from '../architecture/building.js'
import {Color} from 'three'
import {entablature,pediment} from '../architecture/classical/portico.js'
import {finial} from '../architecture/roofs/crowns.js'
import {downpipe} from '../architecture/roofs/rainwater.js'
import {revolve,loft,samples,sweep} from '../architecture/geometry/surfaces.js'
import {returnLight,highLights,armorial,scholarPanel,porch,string,arcade,frieze,gable,lights,order,roundel} from './schoolsStone.js'
import {material} from '../architecture/materials.js'
import {streetRange,projection,stoneLight} from '../architecture/stoneRange.js'
import {run,face,wall,ash,trim,stone,slate,iron,sides,pi,groundLevel} from '../architecture/range.js'
import {site} from '../core/site.js'
import {parcel,surround,lawn} from '../landscape/cover.js'
import {layPaving,pavingColours,kerb} from '../survey/flagstones.js'

// The High Street entrance follows Jackson's engraving, including the open
// lantern, the advance of the corner bays and the paired hall lights.
// The carvings are reduced reliefs. The tall room roofs follow the EA DSM.
const clipsham=material('ashlar',ash),dress=material('ashlar',stone)
const roof={kind:'pitched',cover:material('slate',slate)}
const schools={period:1905,wall:clipsham,
  source:'Oxford History, 77–82 High Street. Jackson’s c.1882 engraving, c.1905 postcard and view from Merton Street. OS east plate and EA DSM. Street View Jul 2026 (852.03,249.19) for the faceted returns.',
  inferred:'Storey levels, carving, roof structure and service openings.'}
const name=id=>'high-street/77-82/'+id

const pale=new Color(trim)
// Earth L22, survey 863,269.4, vertical and 188° level elevations.
// Four double shafts straddle the edges of the advanced bays. The
// apparent row behind them belongs to the parallel examination hall.
const depth=11.86,eaves=L.eaves,rise=L.ridge-eaves,parapetTop=L.parapet
// Earth L21 end views at 100° and 280° agree with the two EA surface
// fits (1.398 and 1.400 m/m, intersection 19.03 m including slate).
// Centre on the surveyed range. Concealed trough widths are inferred.
const rakeRun=rise/1.4
const stackCentre=2.184,stackWidth=2.466
function chimney(f,x,outer){
  const g=face(f,x,-stackCentre,pi/2)
  // The outer shaft is bonded to a stepped breast. Only the two
  // inner stacks have daylight through the slot under their cap.
  const foot=L.coping-.036,head=L.stackCap-.064
  if(outer)g.box(0,(foot+head+.072)/2,0,stackWidth-.16,head-foot-.09,.648,clipsham)
  else{
    g.box(0,L.coping-.684,0,stackWidth,1.55,.763,clipsham)
    arcade(face(g,0,.37),.723,L.stackCap-.959,.881,1,.74)
  }
  for(const k of sides){
    const a=face(g,k*stackPlan.offset,0)
    a.box(0,(foot+head)/2,0,stackPlan.width,head-foot,stackPlan.depth,clipsham)
    for(const j of sides){
      const flank=face(a,0,j*stackPlan.depth/2,j<0?pi:0)
      for(const t of sides)flank.box(t*.407,(foot+head)/2,.008,.151,head-foot,.128,ash)
      string(flank,stackPlan.width,L.stackCap-.641,.039,.366)
      flank.cyl(0,L.stackCap-.263,.067,.133,.133,.061,stone,12,0,pi/2)
    }
  }
  g.box(0,L.stackCap+.028,0,2.63,.385,.924,trim)
  for(const k of sides)string(face(g,0,0,k<0?pi:0),2.658,L.stackCap,.426,.01)
  for(const u of [-.93,-.49,.49,.93]){
    g.cyl(u,L.stackCap+.248,0,.164,.164,.08,stone,12)
    g.cyl(u,L.stackCap+.292,0,.119,.119,.013,'#393632',12)
  }
}

// July 2026 west return. Follow each change in depth with one continuous
// plan, from the paired lights to the three recessed panels and coping.
function chimneyBreast(end,k){
  const pier=face(end,k*(stackCentre-depth/2),0),r=stackWidth/2
  const plan=[[-r,0],[-r,.161],[-r+.11,.161],[-r+.11,.31],[-r+.25,.31],[-r+.25,.398]]
  for(const x of [-.635,0,.635])plan.push([x-.172,.398],[x-.172,.307],[x+.172,.307],[x+.172,.398])
  plan.push(...plan.slice(0,6).reverse().map(([u,z])=>[-u,z]))
  const mould=profile(-.022,0).projection(.077).fillet(.026).ovolo(.045,.052).fillet(.044).weather(.116,.038)
  compoundPier(pier,{plan,colour:pale,stages:[{y:-.65},{y:L.frieze-.149}],
    courses:[L.plinth,L.belt,L.head+.077].map(y=>({y,section:mould.points}))})
  pier.box(0,(L.frieze-.181+L.coping-.02)/2,.152,stackWidth,L.coping-L.frieze+.161,.366,clipsham)
  frieze(pier,stackWidth,L.frieze,.371)
  for(const y of [L.cornice,L.screen,L.coping])string(pier,stackWidth+.048,y,.395,.046)
  for(const u of [-.749,0,.749]){
    pier.box(u,L.screen-.458,.349,.538,.288,.059,stone)
    pier.box(u,L.screen-.458,.386,.439,.215,.021,ash)
  }
  arcade(face(pier,0,.473),stackWidth,L.eaves+.015,1.379,3,.148)
  for(const t of sides)pier.box(t*(r-.085),L.eaves+.683,.39,.174,1.399,.231,trim)
}

function gableEnd(end,k){
  const start=stackCentre+stackWidth/2,run=depth-start
  const back=face(end,k*start/2,0)
  for(const h of [.622,L.plinth,L.belt,L.cornice,L.screen,L.coping])string(back,run,h,.086)
  frieze(back,run,L.frieze,.094)
  back.box(0,L.eaves+.677,.019,run,1.373,.087,clipsham)
  arcade(face(back,0,.203),run,L.eaves+.015,1.379,11,.153)
  const corner=face(end,-k*depth/2,.133)
  arcade(corner,1.941,L.eaves+.015,1.379,3,.277)
  for(const h of [L.screen,L.coping])string(corner,1.941,h)
  chimneyBreast(end,k)
  // The narrow light is between the end of the front facing and
  // the stack, not between the theoretical corner and its centre.
  const cheek=k>0?end.facing.left:end.facing.right
  const single=(cheek+stackCentre-stackWidth/2)/2
  for(const [i,u] of [single,5.371,9.723].entries()){
    const x=k*(u-depth/2),w=i===0?.786:1.481,n=i===0?1:2
    lights(end,'floor-0-bay-'+i,x,w,n,L.sill,[[L.lowerTransom],[L.lowerPanel,0,true],[L.lowerHead,.219]])
    lights(end,'floor-1-bay-'+i,x,w,n,i===2?7.62:7.24,i===2?[[9.829]]:[[L.hallThird],[L.head-.098,.182]])
  }
  const coping=L.coping+.159,extent=rakeRun*(1-(coping-eaves)/rise)
  for(const j of sides){
    end.beam(j*extent,coping,.038,0,eaves+rise+.059,.038,.221,trim)
    lights(end,'attic-side-'+j,j*.769,.493,1,15.557,[[16.685]])
  }
  lights(end,'attic',0,.816,1,15.557,[[17.202,.356]])
  finial(end,{y:eaves+rise,height:1.211})
}

// July 2026 oblique from 852.03,249.19. The recess has its own
// single light and hopper. Both string and frieze wrap the octagonal pier.
function advancedRoom(model,f,k,w){
  const r=w/2,shoulder=r-.956
  const plan=[[-r,0],[-r,.908],[.388-r,1.296],[-shoulder-.088,1.296],[-shoulder,1.208],
    [shoulder,1.208],[shoulder+.088,1.296],[r-.388,1.296],[r,.908],[r,0]]
  const bay=facetedBay(model,f,{id:k<0?'east-bay':'west-bay',plan,front:4,base:-1.212,top:eaves,wall:clipsham})
  f.footprintPolygon(plan)
  f.obstacle(0,.454,w,.908)
  f.obstacle(0,1.058,w-.776,.3)
  for(const side of sides){
    face(f,side*(r-.194),1.102,side*pi/4).obstacle(0,-.141,.388*Math.SQRT2,.282)
    f.obstacle(side*(r-.628),1.252,.48,.088)
  }
  bay.front.part('corner',{kind:'bay',x:0,y:8.474,z:-.552,width:w,height:17.019})
  highLights(bay.front,'lower')
  highLights(bay.front,'upper')
  const inner=bay.leaves[k<0?8:0]
  returnLight(inner)
  const pipeX=k*.467
  downpipe(inner,{path:[[pipeX,12.337,.241],[pipeX,1.998,.241],[pipeX,1.779,.354],
    [pipeX,1.49,.354],[pipeX,1.277,.162],[pipeX,.172,.162]],radius:.069})
  const mould=profile(-.016,0,.004).projection(.094).fillet(.046).ovolo(.047,.049)
    .fillet(.032).projection(.033).fillet(.042).weather(.16,.048).points
  for(const y of [.622,L.plinth,L.belt-.007,L.head+.077,L.cornice,L.screen])bay.band(y,pale,mould)
  const bronze=new Color('#776953')
  for(const y of [7.106,11.932,13.055])bay.band(y,bronze,[[-.016,0],[.176,0],[.188,.039],[-.016,.062]])
  for(const b of bay.leaves)if(b.w>.28)frieze(b,b.w,11.581,.051)
  const parapet=face(f,0,1.208)
  arcade(face(parapet,0,.12),2*shoulder,L.eaves,1.38,9,.288)
  const step=[[r-.956,.838],[r-.956,1.327],[r-.508,1.327],[r-.508,1.228],
    [r-.341,1.228],[r-.341,1.098],[r-.223,1.098],[r-.223,.977],[r,.977],[r,.838]]
  for(const j of sides){
    loft(f,pale,[13.045,14.439].map(y=>step.map(([x,z])=>[j*x,y,z])),{smooth:false,caps:true})
    if(j!==k){
      arcade(face(f,j*(r-.122),.021,j*pi/2),1.914,L.eaves+.015,1.379,3,.244)
      string(face(f,j*(r-.122),.021,j*pi/2),1.914,L.coping,.073)
    }
    const post=face(f,j*(r-.639),1.068)
    revolve(post,pale,[[14.69,.241],[14.84,.249],[14.886,.167]],
      {steps:16,caps:true})
    shaft(post,{bottom:14.876,top:15.457,radius:.183,flutes:16,ratio:1,entasis:0,fluteDepth:.124})
    finial(post,{y:15.446,height:.737,radius:.205})
  }
  const path=[...step.slice(1).reverse().map(([x,z])=>[-x,z]),[-shoulder,1.208],
    [shoulder,1.208],...step.slice(1)]
  for(const [y,c,section] of [[L.coping-.01,pale,mould],[L.coping+.195,bronze,[[-.084,0],[.142,0],[.164,.053],[-.084,.078]]]])
    course(f,c,path.map(([x,z])=>[x,y,z]),section)
}
function entrance(){
  const frame=run(...highFrom,...highTo)
  const {model,front:f,ends}=streetRange({...schools,id:name('entrance'),from:highFrom,to:highTo,
    depth,eaves,bays:5,storeys:[4.11,9.17],roof:{...roof,rise,rakeRun},gableEnds:sides},frame,
    (s,roof)=>schoolsRoof(s,{...roof,stackCentre,stackWidth}))
  const span=f.w/5
  // Stand the parapet clear of the slate drip and the eaves fascia.
  f.box(0,(L.cornice+.078+parapetTop)/2,.017,span*3,parapetTop-L.cornice-.078,.328,clipsham)
  for(const k of sides){
    const side=face(f,k*(span*1.5+3.23)/2,0)
    for(const y of [.679,1.601])string(side,span*1.5-3.23,y)
  }
  // The plain ashlar parapet is almost as deep as one glazed tier
  // (level Street View IbPNUMSankrpzFMewtFPmg, July 2026).
  frieze(f,span*3,L.frieze,.104)
  for(const k of sides){
    const pier=face(f,k*3.142,0)
    pier.box(0,11.947,.187,.434,4.243,.443,clipsham)
    for(const h of [11.277,L.cornice,L.parapet-.225])string(pier,.524,h,.389,.049)
    finial(face(pier,0,.237),{y:parapetTop,height:1.581})
    const hopper=face(f,k*(span/2+.31),.149)
    hopper.box(0,11.934,.027,.608,.273,.352,stone)
    for(const h of [11.81,12.091])hopper.box(0,h,.042,.724,.055,.398,iron)
    for(const u of [-.23,0,.23])for(const j of sides)
      hopper.beam(u-.112,11.95-j*.126,.237,u+.112,11.95+j*.126,.237,.024,iron)
  }
  for(let i=-2;i<=2;i++){
    const x=i*span,k=Math.sign(i),corner=Math.abs(i)===2
    const b=face(f,x,0)
    if(corner){
      advancedRoom(model,b,k,span)
      for(const j of sides)chimney(f,x+j*(span/2-.076),j===k)
      gableEnd(ends[k],k)
    }else{
      highLights(f,i===0?'above-porch':i<0?'east-hall':'west-hall',x)
      for(const y of [L.cornice,L.parapet-.225])string(b,span,y,.157)
      if(i){
        const u=-k*(span/2-.31)
        downpipe(b,{path:[[u,11.57,.138],[u,2.125,.138],[u,1.854,.351],[u,1.31,.351],[u,1.075,.138],[u,.125,.138]],radius:.083})
      }
    }
  }
  porch(f)
  lantern(f,{depth})
}
function range(id,from,to,d,n,centre=false){
  const hall=streetRange({...schools,id:name(id),from,to,depth:d,eaves:13.118,bays:n,storeys:[2.841,8.837],
    wall:dress,gableEnds:centre?undefined:[-1],roof:{...roof,rise:5.838}})
  if(!centre)gable(hall.ends[-1])
  const {front:s,rear:r}=hall
  for(const f of [s,r]){
    const centres=[]
    const court=centre?f===s:id==='north-room'?f===r:f===s
    for(const y of [1.082,4.883,12.853])string(f,s.w,y,.106)
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*s.w
      if(centre&&i===Math.floor(n/2))continue
      const u=x-s.w/(2*n)
      if(court){
        stoneLight(f,'lower-'+(i+1),x,2.841,2.724,2.516,3)
        lights(f,'upper-'+(i+1),x,3.351,4,6.272,[[8.318],[10.346],[12.184,.251]])
        centres.push(x)
        roundel(f,x,5.678,.362)
        if(i%3===1){
          const pier=face(f,u,.072)
          pier.box(0,6.319,.012,1.059,13.756,.694,ash)
          for(const y of [1.082,4.883,12.853])string(pier,1.059,y,.329,.15)
          revolve(pier,pale,[[13,.672],[14.358,.672],[14.548,.519],[14.708,.472],
            [16.309,.472],[16.373,.52],[16.469,.472],[18.994,.472],[19.072,.615],[19.264,.615]],
            {z:-.496,steps:8,faceted:true,caps:true})
        }else if(i)downpipe(f,{path:[[u,12.444,.167],[u,5.284,.167],[u,5.089,.418],
          [u,4.782,.418],[u,4.568,.167],[u,1.485,.167],[u,1.313,.427],[u,.172,.427]]})
      }else{
        stoneLight(f,'lower-'+(i+1),x,2.841,2.23,2.516,3)
        if(id==='north-room'&&i===n-1)
          lights(f,'upper-'+(i+1),x,3.81,4,6.272,[[8.318],[10.346],[12.184,.251]])
        else stoneLight(f,'upper-'+(i+1),x,8.837,3.17,6.149,4,2)
        f.box(u,6.132,.144,.516,13.998,.879,ash)
      }
    }
    if(court)frieze(f,3.48,12.579,.102,centres)
  }
  return hall
}
// East-facing courtyard, Oxford History 77–82, Merton Street view.
// The tablet, roundels, urns and ironwork are relief approximations.
function stairTower({model,front:s}){
  const b=projection(model,'stair-tower',face(s,0,1.9),
    {width:6.49,base:-1.21,top:18.23,depth:2.02,wall:clipsham})
  s.block(0,.95,6.49,1.9)
  // Project the die under each pair. Above it the upper plinth
  // bears on a continuous bed returned over the entablature.
  for(const k of sides){
    b.box(k*2.3575,-.095,.294,1.563,1.242,.59,clipsham)
    b.obstacle(k*2.3575,.294,1.563,.59)
  }
  for(const [y,h] of [[.663,4.129],[5.424,5.784],[11.84,5.686]]){
    const shafts=[]
    for(const k of sides)b.box(k*2.3575,y-.074,.306,1.632,.148,.736,dress)
    for(const k of sides)for(const x of [1.912,2.803])shafts.push({x:k*x,y,z:.316})
    order(b,shafts,h,.228)
    const v=y+h
    entablature(b,{path:[[-3.164,v,-1.906],[-3.164,v,.251],[3.164,v,.251],[3.164,v,-1.906]],
      height:.632,depth:.382,dentils:.204})
  }
  string(b,6.49,.445,.46,1.925)
  lights(b,'ground',0,2.676,3,.962,[[2.836],[4.349,.301]],'single')
  lights(b,'landing-1',0,2.718,3,5.958,[[8.693],[10.617,.367]],'single')
  lights(b,'landing-2',0,1.722,1,14.867,[[17.193,.812]])
  roundel(b,0,13.284,1.06)
  pediment(b,{y:14.398,z:.392,width:2.424,rise:.445})
  pediment(b,{y:18.292,z:.456,width:4.915,rise:1.742,round:true})
  roundel(face(b,0,.403),0,19.044,.604)
  for(const k of sides)finial(face(b,k*2.865,.108),{y:18.117})
  finial(b,{y:20.176,height:1.141})
}
function courtGate(){
  const f=run(900.9,293.95,891.18,324.95)
  for(const k of sides){
    for(const u of [2.42,8.76,15.48]){
      const x=k*u,gate=u===2.42,h=gate?4.63:3.46
      const pier=face(f,x,0)
      f.obstacle(x,0,.8,.8)
      pier.box(0,h/2-.34,0,.73,h+.68,.73,stone)
      string(pier,.762,.358,.331,.369)
      if(gate)for(let j=0;j<4;j++){
        const side=face(pier,0,0,j*pi/2)
        for(let i=-2;i<=2;i++)side.cyl(i*.139,h/2+.096,.364,.041,.041,h-.986,trim,8)
      }
      entablature(pier,{path:[[-.341,h-.409,-.341],[-.341,h-.409,.341],[.341,h-.409,.341],
        [.341,h-.409,-.341],[-.341,h-.409,-.341]],height:.414,depth:.081})
      revolve(pier,pale,[[h,.47],[h+.104,.47],[h+.384,.253],[h+.41,.314],[h+.507,.314],
        [h+.563,.123],[h+.679,.124],[h+.744,.29],[h+.872,.267],[h+1.067,.107]],
        {steps:gate?8:4,start:pi/4,faceted:true,caps:true})
      if(gate)finial(pier,{y:h+1.025,radius:.184,height:.654})
      else pier.ball(0,h+1.084,0,.196,.207,.196,trim)
    }
    f.box(k*9.16,.14,0,13.11,.58,.4,stone)
    f.obstacle(k*9.16,0,13.11,.4)
    for(const y of [.66,2.46,2.83])f.box(k*9.16,y,0,13.12,.059,.088,iron)
    for(let i=0;i<59;i++){
      const x=k*(2.79+i*.216)
      f.box(x,1.7,0,.047,2.85,.046,iron)
      f.cyl(x,3.18,0,.001,.078,.196,iron,4)
    }
  }
}
// West court beside Cooper's, July 2026 Street View uvH4iCWsr-DPDupbEtqUGg.
// The Earth plan shows a low hipped roof immediately behind the wall.
// Its use, height and date are uncertain. Keep the rest of the yard clear.
function westCourt(){
  const s=run(...highTo,839.67,258.7),width=s.w,top=3.948
  const model=building(s,{...schools,id:name('west-court'),width,depth:.46,eaves:top})
  const f=model.elevation('front',s)
  const x=width/2-1.246
  const layers=[[0,1.526,3.075],[.043,1.444,3.034],[.067,1.444,3.034],
    [.128,1.34,2.982],[.195,1.34,2.982]].map(([depth,w,head])=>({
      depth,cut:openingContour({x,width:w,head,sill:.048,rise:.528})
    }))
  wallOpening(f,{width,top,base:-.96,depth:.46,layers,front:new Color(ash),lining:pale,
    blindColour:new Color('#39241d'),id:'wicket'})
  s.block(0,-.23,width,.46)
  f.box(0,top-.038,-.225,width,.136,.617,stone)
  for(const h of [3.265,3.787])string(f,width,h)
  const door=face(f,x,0)
  for(const k of sides){
    door.box(k*.839,1.608,.018,.132,3.191,.143,trim)
    door.box(k*.842,.292,.042,.18,.584,.166,stone)
    door.box(k*.951,2.791,.059,.159,.159,.091,stone,0,pi/4)
  }
  door.box(0,3.158,.035,1.822,.111,.156,trim)
  for(let i=-5;i<=5;i++){
    const u=i*.119,h=2.454+.528*Math.sqrt(1-(u/.67)**2)
    door.box(u,h/2+.022,-.182,.106,h-.064,.031,'#50352a')
    for(const y of [.37,2.248])door.ball(u,y,-.149,.026,.026,.026,iron)
  }
  for(const y of [.37,2.248])door.box(0,y,-.154,1.326,.056,.025,iron)
  door.ball(0,1.56,-.109,.072,.072,.088,'#b18b45')
  const panel=face(f,-1.074,0)
  panel.box(0,1.362,-.024,width-2.148,3.788,.083,clipsham)
  panel.box(0,.316,.034,width-2.148,.64,.096,stone)
  panel.box(-.074,1.51,.053,.439,.133,.086,iron)
  panel.box(-.074,1.595,.079,.482,.041,.132,trim)
  // Swept coping and the two rows of alternating diagonal spikes.
  const cap=u=>{
    const t=Math.min(1,u/1.29)
    return top+.926*(1-t)*(1-1.31*t+1.26*t*t)
  }
  const rake=samples(18,t=>[1.29*t-width/2,cap(1.29*t),-.218])
  rake.push([width/2,top,-.218])
  loft(f,new Color(ash),rake.map(([u,v])=>[[u,top-.14,0],[u,v,0],[u,v,-.46],[u,top-.14,-.46]]),
    {caps:true,smooth:false})
  sweep(f,new Color('#82786b'),rake,[[-.271,0],[-.271,.071],[-.302,.104],[-.302,.146],[.302,.146],[.302,0]],
    {closed:true,caps:true})
  for(const h of [.272,.641])ironBar(f,rake.map(([u,v,z])=>[u,v+h,z]))
  for(let i=1;i<40;i++){
    const u=width*i/40,a=u-width/2,v=cap(u)
    for(const h of [.187,.541])ironBar(f,[[a-.084,v+h,-.216],[a+.084,v+h+.286,-.216]],{width:.014,depth:.018})
    if(i%5===1)ironBar(f,[[a,v,-.218],[a,v+.81,-.218]],{width:.039,depth:.039})
  }
  const lodge=face(s,2.14-width/2,-3.698,pi/2)
  lodge.box(0,1.08,0,6.382,4.004,4.238,clipsham)
  lodge.block(0,0,6.382,4.238)
  hip(lodge,6.382,4.238,3.082,1.092,slate)
}

// OS east plate. One dotted enclosure, east of the stair tower. Its
// clipped turf, near-flush stone edging and gravel surround are inferred.
// The separate broken line to its west is unclear. Leave the walk open.
function schoolCourt(){
  parcel([[846.5,284.8],[895,294],[901.3,293.5],[897.8,308.2],[901,308.8],
    [899.8,313.1],[896.58,312.24],[892.5,326.44],[839.5,315.91]],surround)
  const f=site(0,0,874.97,305.84,.192),rim=[],stones=[]
  const radius=2.81,half=10.94-radius
  function station(x,z,c,s){
    const point=r=>[x+r*c,z+r*s]
    const at=([u,v])=>[u,groundLevel(f,u,v)+.021,v]
    rim.push([at(point(radius+.074)),at(point(radius-.074))])
  }
  for(let j=0;j<4;j++){
    const x=j===0||j===3?half:-half,z=j<2?half:-half
    for(let i=0;i<=6;i++){
      const a=(j+i/6)*pi/2
      station(x,z,Math.cos(a),Math.sin(a))
    }
    const c=Math.cos((j+1)*pi/2),s=Math.sin((j+1)*pi/2)
    for(let i=1;i<18;i++)station(x-s*i*half/9,z+c*i*half/9,c,s)
  }
  parcel(rim.map(([[u,,v]])=>f.point(u,v)),lawn)
  for(let i=0;i<rim.length;i++){
    const [a,b]=rim[i],[A,B]=rim[(i+1)%rim.length]
    stones.push(...a,...A,...B,...b,pavingColours.indexOf(kerb))
  }
  layPaving(f,stones)
}
export function examinationSchools(){
  entrance()
  // OS east plate, from the west service passage to the Merton Street
  // screen. The long examination rooms turn slightly across the site.
  range('north-room',[894.51,280.93],[836.89,270.23],13.69,11)
  stairTower(range('west-room',[840.45,315.21],[846.92,285.87],13.26,5,true))
  range('south-room',[885.96,324.62],[823.6,311.74],12.58,12)
  wall(886.74,266.99,882.34,266.23,3.043)
  westCourt()
  const {front:stair,rear:returnWall}=streetRange({...schools,id:name('south-stair'),
    from:[823.23,324.42],to:[820.1,336.02],depth:8.34,eaves:9.84,wall:dress,
    roof:{...roof,rise:3.88},storeys:[2.39,6.49]})
  for(const f of [stair,returnWall])for(const [i,x] of [-3.13,0,3.13].entries())
    for(const [j,y] of [2.39,6.49].entries())stoneLight(f,'floor-'+j+'-bay-'+(i+1),x,y,1.72,2.78,2)
  wall(904.83,281.46,900.9,293.95,1.27)
  wall(891.18,324.95,886.81,336.518,2.193)
  wall(886.81,336.518,882.868,335.562,2.193)
  courtGate()
  schoolCourt()
}

export function schoolsDetail(part){
  const s=run(...highFrom,...highTo)
  const model=building(s,{...schools,id:name('entrance'),width:7.398,depth,eaves,roof:{...roof,rise}})
  if(part==='corner')return advancedRoom(model,s,-1,7.398)
  const f=model.elevation(['lower','upper'].includes(part)?'east-bay':'front',s,{base:-1.42,skin:true})
  if(part==='cupola')lantern(f,{depth})
  else if(part==='arms')armorial(f)
  else if(part==='examination'||part==='graduation'){
    const k=part==='examination'?-1:1
    f.box(k*2.21,4.492,1.9,1.68,1.476,.2,ash)
    scholarPanel(f,k)
  }else if(part==='portico'){
    highLights(f,'above-porch')
    porch(f)
  }else highLights(f,part)
}
