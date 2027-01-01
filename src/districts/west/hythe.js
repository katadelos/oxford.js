import {shopCase,shoulder} from '../../architecture/shopCase.js'
import {castEaves,drip,pastedBill,billFrame,loadingStage} from '../../architecture/industrialCourt.js'
import {brickHead} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {timber} from '../../architecture/craft/timber.js'
import {hytheWharf} from './hytheWharf.js'
import {fisher} from './hytheFisher.js'
import {building} from '../../architecture/building.js'
import {crossGable} from '../../architecture/gable.js'
import {face,stack,groundLevel} from '../../architecture/range.js'
import {projection} from '../../architecture/masonry/facetedBay.js'
import {roofPlanes} from '../../architecture/roofs/roofPlanes.js'
import {parcel,path} from '../../landscape/cover.js'
import {plot,record,sash,door,pipe,range,fence,service,red,brown,lime,rubble,stone,slate,iron,oak,green} from './hytheBuildings.js'

const horses='Graham, Oxford Heritage Walks 4 pp 18–19 (1874 terrace); Minn POX0103923, 15 June 1913'
const ale='#ead8ab',maroon='#572e27'

// 43–46. Count four pairs of sashes from the chapel, then a single
// light on the cut corner and three on Upper Fisher Row. Both painted
// bands step onto this oblique leaf above the double-leaf street door.
function runningHorses(s){
  const f=plot(s,[-208.6,159.69],[-189.85,151.51]),w=f.w/2,d=9.48,h=9.6,r=2.52,k=1.46
  const plan=[[-w,-d],[-w,0],[w-k,0],[w,-k],[w,-d]]
  const model=building(f,{...record('43-46',d,h,r,red,horses),width:f.w,
    outline:plan.map(p=>f.survey(...p))})
  f.footprintPolygon(plan)
  f.obstacle(-k/2,-d/2,2*w-k,d)
  f.obstacle(w-k/2,-(d+k)/2,k,d-k)
  f.obstacle(w-k/2,-k/2,Math.SQRT2*k,.12,Math.PI/4)
  const skin=projection(f,plan,1)
  const {leaves:[left,front,corner,side]}=skin.storey(model,{id:'front',base:-1.6,top:h,wall:red,
    faces:[{id:'west'},{},{id:'corner'},{id:'fisher'}]})
  const rear=model.elevation('rear',face(f,0,-d,Math.PI),{base:-1.6,skin:true})
  const [A,B,C,D,E]=skin.rail(h,.16),P=[w-d/2,h+r,-d/2],Q=[-w+d/2,h+r,-d/2]
  roofPlanes(f,{faces:[[A,B,Q],[B,C,P,Q],[C,D,P],[D,E,P],[A,Q,P,E]],colour:slate,thickness:.13})
  skin.weather({y:h-.14,rise:.11,out:.176,thickness:.13,colour:iron})
  for(const y of [3.33,6.53])skin.band(y,stone,[[0,-.082],[.041,-.08],[.041,.096],[0,.097]])
  const step=front.w/4
  for(let i=0;i<4;i++){
    const x=step*(i-1.5),b=-x+k/2
    for(const j of [-1,1]){
      const u=x+j*step*.229
      sash(front,'first-'+i+'-'+j,u,4.97,1.03,1.72,2,true)
      sash(front,'second-'+i+'-'+j,u,7.96,1.01,1.58,2,true)
      if(i===3||j<0)sash(front,'lower-'+i+'-'+j,u,1.77,1.09,1.84,2,true)
    }
    if(i<3)door(front,x+step*.229,'house-'+(43+i),i===1?maroon:oak)
    for(const y of [4.63,7.65])sash(rear,'back-'+i+'-'+y,b,y,1.03,1.38)
    door(rear,b+.94,'service-'+i,oak,.93,2.04,0,'boarded')
    sash(rear,'kitchen-'+i,b-.94,1.59,1.16,1.33)
    if(i)stack(front,x-1.36,h+r-.33,-d/2,i===3?5:4,brown)
    if(i%2===0)pipe(front,x-step*.46,h)
  }
  for(const [facing,stations] of [[corner,[0]],[side,[-2.23,0,2.23]]]){
    for(const x of stations){
      sash(facing,'sitting-'+x,x,4.97,1,1.72,2,true)
      sash(facing,'room-'+x,x,7.96,1,1.58,2,true)
    }
  }
  for(const [leaf,x,width,lower] of [[front,1.5*step,step,'RUNNING HORSES'],
    [corner,0,corner.w,'RUNNING HORSES'],[side,0,side.w,'MORRELL’S ALES & STOUT']]){
    const upper=leaf===corner?'MORRELL’S':'MORRELL’S ALES & STOUT'
    const [timber,letters]=leaf===corner?[maroon,ale]:[ale,maroon]
    leaf.box(x,h+.1,.116,width+.061,.7,.215,maroon)
    leaf.box(x,3.28,.05,width+.061,.751,.126,timber)
    leaf.sign(upper,x,h+.1,.228,width,.63,maroon,ale)
    leaf.sign(lower,x,3.28,.12,width,.71,timber,letters)
  }
  corner.door({id:'tap',x:0,width:1.37,height:2.41,sill:.38,paired:true,paint:maroon,trim:'#412e22'})
  const foot=groundLevel(corner,0,.6)-.18
  const count=Math.max(3,Math.ceil((.2-foot)/.16))
  for(let j=0;j<count;j++){
    const top=.38-j*(.2-foot)/count
    corner.box(0,(top+foot)/2,.124+j*.236,1.68+.05*j,top-foot,.242,stone)
  }
  side.opening({id:'bar',x:-1.32,y:1.69,kind:'fixed',width:2.29,height:1.67,lights:3,rows:3})
  sash(side,'parlour',1.6,1.69,1.04,1.67)
  sash(left,'stair',0,5.54,.92,1.42)
  pipe(side,side.w/2-.22,h)
}

// Stations along the shared north and south flag lines. Leave the small
// bridge open between the chapel and 43, before the second crossing.
function stations(s,a,b){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1])
  const point=u=>a.map((v,i)=>v+(b[i]-v)*u/length)
  return (u,v)=>plot(s,point(u),point(v))
}

const robin='Minn POX0149536 (13 July 1913); Oxford Heritage Walks 4 p.32; POX0103941 (Dec 1919)'
function robinHood(s,north){
  // Three close white gables, then the tall chimney and the set-back
  // roof of the hotel. Rewley is the lettered wall, not Hythe Bridge.
  const f=north(0,11.64),{front,rear,ends}=range(f,'robin-hood',8.22,5.66,2.62,lime,robin,[-1])
  for(const [i,x] of [-3.88,0,3.88].entries()){
    const g=crossGable(front,'attic-'+i,{x,width:3.83,eaves:5.66,rise:2.54,depth:4.07,
      wall:lime,cover:slate,coping:oak})
    g.opening({kind:'casement',id:'pair',x:0,y:6.53,width:1.02,height:.97,lights:2,rows:3})
    sash(front,'room-'+i,x,4.25,1.28,1.57,3)
    if(i===1)door(front,x,'tap',maroon,1.17,2.17,.23)
    else front.opening({id:'bar-'+i,x,y:1.63,width:1.62,height:1.53,kind:'fixed',lights:3,rows:3})
    sash(rear,'room-'+i,-x,4.25,1.02,1.21)
  }
  door(front,-5.16,'corner',maroon,.94,2.17,.23)
  front.box(0,5.64,.08,f.w,.17,.24,oak)
  const left=ends[-1]
  sash(left,'end',-.98,1.64,1.28,1.56,3)
  for(const [i,label] of ['THE ROBIN HOOD','MORRELL’S','ALES & STOUT'].entries())
    left.sign(label,0,4.94-i*.76,.039,6.45-i*.29,.665,'#c8bca4','#392e26')
  for(const x of [-1.94,1.94])front.beam(x,3.86,0,x,3.86,1.35,.075,iron)
  front.box(0,3.26,1.29,4.07,.776,.094,maroon)
  front.sign('ROBIN HOOD',0,3.26,1.342,3.95,.7,maroon,ale)
  for(const x of [-1.94,1.94])front.beam(x,3.86,1.29,x,3.48,1.29,.055,iron)
  stack(front,4.75,8.28,-4.1,3,brown)
  const wing=plot(s,f.survey(-f.w/2,-20.4),f.survey(-f.w/2,-8.22))
  const bar=range(wing,'robin-yard',5.72,5.2,1.56,brown,robin,[-1])
  for(const x of [-4.38,-.11,4.05]){
    sash(bar.front,'bed-'+x,x,3.98,.96,1.43)
    if(x===-.11)door(bar.front,x,'yard',oak,.96,2.07,0,'boarded')
    else sash(bar.front,'ground-'+x,x,1.54,.99,1.5)
    sash(bar.rear,'back-'+x,-x,3.75,.94,1.21)
  }
  door(bar.rear,0,'yard',oak,1.02,2.04,0,'boarded')
  stack(bar.front,1.94,6.58,-2.85,2,brown)
  door(rear,-4.01,'kitchen',oak)
  pipe(front,5.58,5.65)
  const hotel=north(11.64,20.8)
  const {front:inn,rear:back,ends:gables}=range(hotel,'great-western',9.47,12.82,2.64,brown,robin,[1])
  for(const [i,x] of [-2.98,0,2.98].entries()){
    for(const [j,y] of [4.93,8.05,11.25].entries()){
      sash(inn,'room-'+i+'-'+j,x,y,1.28,1.88,2,true)
      sash(back,'bed-'+i+'-'+j,-x,y,1.17,1.58,3)
    }
    if(!x)door(inn,0,'hotel',green,1.53,2.63,.38)
    else sash(inn,'saloon-'+i,x,1.91,1.68,2.16,3)
  }
  for(const x of [-4.33,4.33])inn.box(x,6.22,.069,.44,12.47,.23,red)
  for(const y of [3.38,12.49,12.78])inn.box(0,y,.102,inn.w,.168,.29,stone)
  inn.box(0,3.43,.113,8.27,.724,.274,green)
  inn.sign('GREAT WESTERN HOTEL',0,3.43,.26,8.18,.643,green,ale)
  stack(inn,-3.2,15.32,-4.74,6,brown)
  inn.box(0,3.18,.84,3.15,.124,1.75,iron)
  for(const x of [-1.42,1.42])inn.beam(x,3.04,1.57,x,2.21,0,.093,iron)
  door(back,2.71,'kitchen',oak)
  sash(gables[1],'landing',0,11.46,.95,1.47)
  service(hotel,'hotel-stable',-2.15,-9.47,4.6,9.9,5.85,lime,robin)
}

const chapel='Graham, Oxford Heritage Walks 4 p.32; POX0103923 (1913), POX0202952 (1973, altered openings)'
function stNicholas(f){
  // Former boatmen’s school and chapel, E. G. Bruton, 1869. The
  // furniture store's large display opening is absent in Minn's view.
  const {front,rear,ends}=range(f,'st-nicholas',8.36,3.76,3.63,lime,chapel,[-1,1],
    'Original lower fenestration, west porch and schoolyard dimensions are conjectural.')
  const x=-f.w/2+2.02
  front.door({id:'chapel',x,width:1.59,height:2.38,fanlight:'round',fanHeight:.76,paint:oak,paired:true})
  // Exposed oak arch on the original school entrance.
  for(const k of [-1,1]){
    front.beam(x+k*.93,0,.126,x+k*.93,2.44,.126,.167,stone)
    front.beam(x+k*.93,2.44,.126,x,3.58,.126,.167,stone)
  }
  const u=x+3.76
  for(const k of [-1,1])front.box(u+k*1.59,2.77,.127,.168,2,.254,lime)
  front.box(u,1.79,.134,3.35,.15,.268,stone)
  const g=crossGable(front,'school-gable',{x:u,width:3.35,eaves:3.76,rise:2.74,base:1.77,
    z:.27,depth:3.22,wall:lime,cover:slate,coping:oak})
  for(const k of [-1,0,1]){
    const top=k?4.66:5.36
    g.opening({kind:'pointed',id:'lancet-'+k,x:k*.789,y:(2.2+top)/2,width:.6,height:top-2.2,lights:1,bars:0,rows:4})
  }
  for(const [i,v] of [u+2.57,u+4.63,u+6.69].entries()){
    front.opening({kind:'pointed',id:'school-'+i,x:v,y:2.4,width:1.05,height:2.03,lights:2,rows:3})
    const pitch=Math.atan2(3.63,4.18)
    front.box(v,5.53,-2.02,.826,.084,1.26,iron,0,0,pitch)
    front.box(v,5.57,-1.97,.71,.042,1.16,{inset:'#586064'},0,0,pitch)
  }
  for(let i=-2;i<=2;i++)rear.opening({kind:'pointed',id:'light-'+i,x:i*2.28,y:2.16,width:1.39,height:2.64,lights:2,rows:4})
  ends[1].opening({kind:'pointed',id:'east',x:0,y:3.92,width:2.04,height:3.05,lights:3,rows:5})
  for(const k of [-1,1]){
    for(const j of [-1,1])ends[k].beam(j*4.23,3.88,.158,0,7.57,.158,.181,oak)
    pipe(front,k*(f.w/2-.23),3.7)
  }
  door(ends[-1],0,'vestry',oak,1.04,2.19,0,'boarded')
}

const northView='POX0103923, POX0103919, POX0103932–33, POX0202952; dates 1913, 1919, 1967–73'
const southView='POX0103921 and POX0103924 (Minn 1913); POX0103920 before the ice factory, Feb 1912'
// Two shop lights immediately east of the low house in Minn's
// POX0103921 and POX0103924. The dark fascia steps across a narrow
// entrance. The nameboard at 14 has a white ground, but the shop
// number cannot be fixed against the present building line. North
// cases are conjectural behind the foreground of POX0103919.
function hytheCase(front,id,x,w,i){
  const a=w/2-.196,south=id==='south-row'
  const tint=south?i===3?'#334236':i===5?'#503325':maroon:i===1?maroon:green
  const {f,light,pier,entry,head}=shopCase(front,'case-'+i,x,w,{tint,
    top:south?3.447:3.362,rail:south?2.828:2.743,depth:.607,lining:'#584838'})
  head(-w/2,w/2,'')
  for(const k of [-1,1])pier(k*(w/2-.113),.206)
  if(south&&i===5){
    light(-a,.933,[-1.16,-.223],{transom:2.234,steps:2,
      right:.148,sill:.711,trade:'grocer',shelves:[.757,1.356]})
    entry(.933,a,{height:2.236})
    // Suspended double-faced board, indistinct in the photograph.
    f.beam(.531,4.053,.054,.531,4.053,1.779,.039,iron)
    f.beam(.531,4.448,.054,.531,4.053,1.516,.032,iron)
    f.box(.531,3.726,1.167,.057,.541,.981,'#d3be99')
    for(const y of [3.472,3.978])f.box(.531,y,1.167,.081,.036,1.043,oak)
    for(const z of [.682,1.652])f.box(.531,3.768,z,.08,.61,.033,oak)
  }else if(south&&i===3){
    entry(-a,-1.069,{height:2.219,fan:'diagonal'})
    light(-1.069,a,[.691],{transom:2.428,left:.198,trade:'boots',shelves:[.659,1.093,1.583]})
    shoulder(f,-.871,.691,2.681,.648,'#8f7357',.251,.852)
    shoulder(f,.691,a,2.681,.648,'#8f7357',.251,.772)
  }else if(south){
    entry(-.623,.623,{height:2.22})
    light(-a,-.623,[-1.621],{transom:2.184,steps:3,right:.16,trade:'paper',shelves:[.721,1.298]})
    light(.623,a,[1.621],{transom:2.184,steps:3,left:.16,trade:'stationer',shelves:[.721,1.298]})
  }else if(id==='hotel-east'){
    light(-a,.859,[-1.089,-.177],{trade:'trunks',shelves:[.654,1.307],spacing:.648})
    entry(.859,a,{height:2.171})
  }else if(i===1){
    entry(-.589,.589,{height:2.167})
    light(-a,-.589,[-1.496],{transom:2.147,trade:'bread',shelves:[.676,1.226]})
    light(.589,a,[1.496],{transom:2.147,trade:'grocer',shelves:[.676,1.226]})
  }else{
    light(-a,1.218,[-.643],{right:.149,trade:'cloth',shelves:[.713,1.376]})
    entry(1.218,a,{height:2.171,fan:'diagonal'})
  }
}

// The two terraces share two-light boxed sashes but neither their
// string heights nor their shop divisions. Handing read from the street.
// Unlettered shops at the south end are a reading of display widths.
function terrace(f,id,widths,orders,d,h,r,wall,source,lintel=false){
  const {front,rear}=range(f,id,d,h,r,wall,source)
  const hythe=id.startsWith('south-')
  let start=-f.w/2
  const scale=f.w/widths.reduce((sum,w)=>sum+w)
  for(const [i,size] of widths.entries()){
    const w=size*scale,x=start+w/2,b=w*.222,order=orders[i],k=order==='L'?-1:1
    const shop=order==='S'||order==='C'
    // Minn POX0103921: close the narrower garret lights up to
    // the plate. The tall sashes below run down to the shop fascia.
    // Preserve paired lights on the deep row. The low houses have a
    // single axis above a parlour, offset to allow a side entry.
    const panes=hythe&&[0,1,4,6].includes(i)?3:2
    for(const j of hythe&&h<8?[-k]:[-1,1]){
      const upper=h-(hythe&&h>8?1.207:1.51),height=hythe&&h>8?1.364:1.57,u=x+j*b
      sash(front,'upper-'+i+'-'+j,u,upper,1.02,height,panes,lintel)
      if(hythe)brickHead(front,u,upper+height/2,1.02,'#784332')
      if(h>8){
        sash(front,'first-'+i+'-'+j,u,h-4.39,1.11,1.8,panes,lintel)
        if(hythe)brickHead(front,u,h-3.49,1.11,'#884633')
      }
    }
    if(shop)hytheCase(front,id,x,w-.081,i)
    else{
      door(front,x+k*b,'door-'+i,order==='B'?oak:green)
      sash(front,'parlour-'+i,x-k*b,1.8,1.29,1.89,3,lintel)
      if(hythe){
        brickHead(front,x-k*b,2.745,1.29,'#814436')
        brickHead(front,x+k*b,groundLevel(front,x+k*b)+2.581,1.03,'#814436')
      }
    }
    const y=h>8?h-4.81:h-1.63
    sash(rear,'back-'+i,-x,y,1.16,1.51,3)
    if(h>8)sash(rear,'attic-'+i,-x,h-1.68,.93,1.27)
    door(rear,-x-.96,'out-'+i,oak,.94,2.04,0,'boarded')
    sash(rear,'scullery-'+i,-x+.95,1.53,1.28,1.29,3)
    if(i%2===0){
      stack(front,start+w-.23,h+r-.23,-d/2,h>8?5:3,brown)
      if(!hythe)pipe(front,start+.145,h)
    }
    if(hythe){
      castEaves(front,start+.135,h-.019,w,shop?3.441:groundLevel(front,start+.135),x)
      castEaves(rear,-start-.135,h-.019,w,groundLevel(rear,-start-.135),-x)
      if(h>8){
        const a=start+w/2
        for(let m=-2;m<=2;m++)front.box(a+w*m/5,h-.215,.063,.115,.175,.174,'#8a4b39')
      }
    }
    start+=w
  }
  if(lintel)for(const y of [3.54,h-3])front.course({y,z:.027,height:.118,depth:.124,material:stone})
  if(!hythe)front.box(0,h-.108,.13,f.w,.112,.18,iron)
}

function northSide(s){
  const north=stations(s,[-333.53,196.21],[-214.68,162.76])
  robinHood(s,north)
  terrace(north(20.8,37.2),'hotel-east',[6.4,5.2,4.8],'RLS',8.12,9.62,2.83,lime,northView)
  terrace(north(37.2,57.41),'north-west',[5.6,4.8,4.9,5.06],'LRRL',9.55,9.03,2.74,red,northView,true)
  terrace(north(57.41,83.6),'north-middle',[5.3,5.3,5.5,5.5,5.3],'RLLRR',8.65,9.59,2.55,brown,northView)
  // Pair of recessed entries from the west and a wide open yard mouth.
  terrace(north(86.84,107.42),'school-west',[5,5,5,5],'SCLR',9.71,10.08,2.13,red,northView,true)
  const crest=north(86.84,107.42)
  crest.box(0,10.37,-.19,crest.w,.81,.38,red)
  crest.box(0,10.8,-.19,crest.w+.18,.132,.495,stone)
  stNicholas(north(107.42,123.38))

  // At the coal road a line of individual sheds faces into the plots.
  // The shape of the Ls, access strip and school court survives on the
  // 25 inch plate. Do not repeat the later row of railway tank houses.
  for(const [i,[u,v,d,h,wall,hand]] of [
    [22.5,4.2,9.3,5.16,brown,1],[32.41,3.8,5.4,3.07,red,-1],
    [39.45,4.2,13.31,4.83,red,1],[50,3.72,9.4,5.25,lime,1],
    [59.29,3.09,12,3.73,rubble,1],[71.8,3.96,6.45,3.03,red,-1],
    [77.45,3.68,8.3,4.87,brown,1],[89.83,5.47,12.21,5.55,brown,1],
    [100.15,3.3,14.44,3.38,red,1]
  ].entries()){
    const d0=u<37.2?8.12:u<57.41?9.55:u<83.6?8.65:9.71
    const bay=north(u-v/2,u+v/2)
    service(bay,'north-wing-'+i,0,-d0,v,d,h,wall,northView,hand)
  }
  for(const [i,[x,z,X,Z,d]] of [
    [-339.45,167.9,-329.71,165.31,5.11],[-327.34,164.68,-320.36,163.01,4.1],
    [-319.57,162.83,-310.92,161.53,3.8],[-304.45,161.23,-300.35,160.79,4.7],
    [-287.1,159.62,-281.38,158.91,5.21],[-274.39,156.49,-268.76,154.44,4.34]
  ].entries()){
    const g=plot(s,[x,z],[X,Z])
    const shed=range(g,'coal-road-'+i,d,3.1,1.26,i<3?red:brown,northView)
    door(shed.front,g.w/2-1.5,'loading',oak,2.26,2.42,0,'boarded')
    if(g.w>5.3)sash(shed.front,'bench',1.26-g.w/2,1.72,1.43,1.13,3)
  }
  for(const [a,b] of [[[-333.4,169.14],[-328.09,187.44]],[[-318.9,163.62],[-313.5,181.62]],
    [[-299.6,159.1],[-294.75,175.33]],[[-280.6,157.53],[-277.68,171.5]],
    [[-264.1,151.17],[-259.21,166.62]],[[-245.71,141.2],[-237.26,158.97]]])fence(s,a,b)
  parcel([[-337.23,186.59],[-341.52,169.03],[-270.41,154.23],[-244.97,140.34],
    [-221.5,146.11],[-218.53,154.15]],{height:0,priority:17,colour:'#97836a'})
  path([[-251.66,173.76],[-254.3,164.13],[-258.15,151.23]],2.96)
}

function southSide(s){
  const south=stations(s,[-214.2,179.42],[-329.18,211.59])
  // OS 1900 and Minn before the 1912 freezer. The wall encloses a
  // widening strip of open ground along the west side of the backwater.
  const forge=south(0,7.31)
  const yard=range(forge,'little-hythe-yard',6.76,4.18,1.43,brown,southView,[1])
  door(yard.front,-1.6,'cart',oak,2.88,2.87,0,'boarded')
  yard.front.opening({kind:'segmental',id:'window',x:1.69,y:2.21,width:1.69,height:2.08,lights:2,rows:4})
  door(yard.rear,1.5,'entry',oak)
  castEaves(yard.front,3.28,4.17)
  castEaves(yard.rear,-3.28,4.17)
  const transom=retain(yard.front,'forge-vent')
  transom.box(-1.6,3.444,.012,2.792,.608,.082,iron)
  for(let i=0;i<8;i++)
    transom.box(-1.6,3.218+i*.067,.081,2.788,.024,.137,oak,0,0,.36)
  for(const k of [-1,0,1])transom.box(-1.6+k*1.387,3.454,.14,.059,.648,.065,oak)
  terrace(south(7.31,22.43),'south-east',[4.31,4.95,5.44],'RLB',7.16,6.06,2.42,brown,southView)
  terrace(south(22.43,57.64),'south-row',[5.56,4.93,5.04,4.8,4.83,4.85,5.37],'CLRSLSR',
    8.3,9.49,2.95,red,southView)
  const cut=south(57.64,62.29)
  const shallow=face(cut,0,-.62)
  shallow.w=cut.w
  const shop=range(shallow,'south-shop',6.53,5.91,2.44,lime,southView)
  // The small-paned projecting light at the yard mouth in
  // POX0103921. Minn identifies Allington at 14 in POX0103924 but
  // the nameboard and exact extent of his holding are uncertain.
  door(shop.front,-1.309,'entry',green,.927,2.032,.247)
  shop.front.opening({kind:'fixed',id:'display',x:.829,y:1.721,width:2.111,height:1.771,
    lights:5,rows:3,trim:oak,sill:false})
  shop.front.box(.829,.808,.036,2.261,.063,.285,stone)
  for(const k of [-1,1])shop.front.box(.829+k*1.104,1.741,.102,.113,2.013,.229,oak)
  drip(shop.front,.829,2.781,.218,2.513,oak)
  shop.front.box(.829,2.683,.121,2.494,.171,.279,oak)
  for(const x of [-1.249,1.071])sash(shop.front,'upper-'+x,x,4.65,1.09,1.44,3)
  door(shop.rear,1.09,'door',oak)
  sash(shop.rear,'stair',-1.128,3.409,.832,1.721,2)
  sash(shop.rear,'back',.864,4.479,1.142,1.54,3)
  sash(shop.rear,'work',-1.128,1.399,1.243,1.143,3)
  castEaves(shop.rear,2.065,5.898)
  // Half-shutters on the service window. Close enough to pass a
  // basket from the carriage road, out of the upper sash's travel.
  const shutter=retain(shop.rear,'back-shutter')
  for(const k of [-1,1]){
    const u=-1.128+k*.871
    for(let j=-1;j<=1;j++)shutter.box(u+j*.151,1.311,.069,.147,.784,.045,oak)
    for(const y of [1.058,1.572]){
      shutter.box(u,y,.109,.459,.068,.046,green)
      shutter.box(u-k*.066,y,.142,.36,.041,.019,iron)
      shutter.cyl(u-k*.236,y,.142,.017,.017,.104,iron,12)
      for(const j of [-1,1])shutter.cyl(u+j*.091,y,.153,.007,.009,.013,iron,8,0,Math.PI/2)
    }
  }
  stack(shop.front,1.47,8.25,-3.26,2,brown)
  castEaves(shop.front,-2.041,5.899)
  const yardHead=south(62.29,66.8)
  yardHead.box(0,3.446,-.784,yardHead.w+.195,.151,.182,oak)
  for(const k of [-1,1]){
    const x=k*(yardHead.w/2+.054)
    yardHead.box(x,1.624,-.771,.14,3.893,.163,oak)
    yardHead.beam(x,2.866,-.77,x-k*.529,3.42,-.77,.098,oak)
  }
  // The low double-fronted house has a single central entrance.
  // No second upstairs pair between the two stacks in Minn's oblique.
  const pair=south(66.8,76.73)
  const low=range(pair,'south-pair',7.13,6.05,2.23,brown,southView)
  door(low.front,0,'entry',oak,.984,2.07,.331)
  for(const k of [-1,1]){
    const u=k*2.407
    sash(low.front,'parlour-'+k,u,1.669,1.174,1.612,3)
    sash(low.front,'chamber-'+k,u,4.595,1.109,1.754,3)
    brickHead(low.front,u,2.475,1.174,brown)
    brickHead(low.front,u,5.472,1.109,brown)
    sash(low.rear,'upper-'+k,u,4.438,1.061,1.413,3)
    sash(low.rear,'work-'+k,u,1.486,1.348,1.238,3)
    stack(low.front,k*4.14,8.174,-3.56,k===1?1:2,brown)
  }
  door(low.rear,-.13,'service',oak,.932,2.044,0,'boarded')
  castEaves(low.front,-4.7,6.047)
  castEaves(low.rear,4.7,6.047)
  // The gable faces Hythe. The boarding below and loft above carry
  // separate bills. The adjacent low pentice stops at the rubble wall
  // (POX0103921 and POX0103924). Timber dimensions are estimates.
  const end=south(76.73,80.64),side=face(end,-end.w/2,-3.17,-Math.PI/2)
  side.w=6.34
  const loft=range(side,'warehouse',end.w,5.52,1.76,red,southView,[-1,1])
  const g=loft.ends[1]
  door(g,0,'wagon',oak,2.533,2.71,0,'boarded')
  g.door({id:'loft',x:0,width:1.873,height:2.086,sill:3.176,kind:'boarded',paint:oak,paired:true})
  loadingStage(g,0,3.162,2.624,.732)
  pastedBill(g,.211,4.142,.012,.867,1.304,0)
  for(const k of [-1,1]){
    pastedBill(g,.612*k,1.587,.027,1.103,k<0?2.312:1.738,k<0?0:4)
    sash(loft.ends[-1],'yard-'+k,k*.911,3.95,.878,1.21)
  }
  brickHead(g,0,5.262,1.873,brown)
  castEaves(loft.rear,2.907,5.484)
  const pent=south(80.64,83.6),h=pent.w*.33
  pent.box(0,.874,-3.17,pent.w,2.68,6.34,rubble)
  pent.block(0,-3.17,pent.w,6.34)
  // Concealed high corner of the pentice. Step back one course
  // at a time under the rake and close the last joint with the verge.
  const n=14
  for(let i=0;i<n;i++)pent.box(-pent.w/2+pent.w*(i+.5)/n,2.204+h*(1-i/n)/2,-3.17,
    pent.w/n,h*(1-i/n),6.34,rubble)

  pent.box(0,2.226+h/2,-3.17,Math.hypot(pent.w,h)+.177,.113,6.561,slate,0,-Math.atan(.33))
  for(const v of [-.094,-6.251])
    timber(pent,[-pent.w/2,2.178+h,v],[pent.w/2,2.178,v],{width:.136,depth:.109,chamfer:.008})
  const wall=south(83.6,119.55)
  for(const [a,b] of [[-17.9,-13.5],[-9.8,3.72],[8.55,17.8]])
    fence(s,wall.survey(a,0),wall.survey(b,0),2.57,rubble)
  const store=south(90.18,103.27)
  const stable=range(store,'railway-yard',4.63,3.37,1.49,rubble,robin,[-1])
  for(const k of [-1,1]){
    door(stable.rear,k*3.63,'stable-'+k,oak,2,2.48,0,'boarded')
    billFrame(stable.front,k*5.486,1.372,.176,1.429,1.896,k<0?1:4)
    sash(stable.front,'vent-'+k,k*3.19,2.94,.73,.52,2)
  }
  castEaves(stable.rear,6.317,3.348)
  for(const [i,[u,w,d,h]] of [[9.6,3.9,12.2,5.6],[21,3.02,10.36,3.8],[28,3.7,15.6,5],
    [39,3.5,10.72,3.85],[49,3.61,8.67,5.27],[55,3.4,5.36,3.11]].entries()){
    const f=south(u-w/2,u+w/2)
    service(f,'south-wing-'+i,0,u<22?-7.16:-8.3,w,d,h,u<28?red:brown,southView)
  }
  for(const [a,b] of [[[-221.15,187.74],[-215.75,206.1]],[[-238.19,192.99],[-231.07,215.53]],
    [[-258.14,200.1],[-254.49,213.55]],[[-277.16,204.37],[-274.3,215.87]]])fence(s,a,b,1.46,rubble)
  parcel([[-303.07,208.82],[-212.55,184.44],[-204.92,206.07],[-231.1,215.21],[-300.93,216.44]],
    {height:0,priority:18,colour:'#a69475'})
  path([[-276.45,196.24],[-273.23,206.79],[-269.46,214.05]],3.1)
}

export function hythe(s){
  runningHorses(s)
  northSide(s)
  southSide(s)
  fisher(s)
  hytheWharf(s)
}
