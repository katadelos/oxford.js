import {placed} from '../../core/placement.js'
import {material} from '../../architecture/materials.js'
import {gradedSill,run,sides,stack,brickHead} from '../../architecture/range.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {hippedRange} from '../../architecture/hipped.js'
import {pairedTerrace} from '../../architecture/terrace.js'
import {canalLevel} from '../../water/valley.js'

const slate='#58565a',wood='#69503a',iron='#363834',cream='#d5c6a7'
const brick=material('brick','#a4654a'),buff=material('brick','#aa7c5b')
const rubble=material('rubble','#b09e83'),red=material('brick','#914f3d')
const source='Oxford Archaeology OXWOCPBA figs 8–10',period='1907'

function range(id,from,to,depth,eaves,rise,wall,hip=false,level){
  const base=run(...from,...to)
  const s=level===undefined?base:placed(base,0,0,0,level-base.datum)
  s.w=base.w
  const spec={id:'canal-wharf/'+id,from,to,depth,wall,eaves,roof:{cover:slate,rise},
    period,source,inferred:'Heights, joinery and internal divisions',base:-2.5,gableBase:-2.5,
    gableEnds:sides,cornice:wood}
  const row=hip?hippedRange(spec,s):streetRange(spec,s)
  for(const f of [row.front,row.rear]){
    f.box(0,eaves-.08,.12,s.w+.18,.155,.174,iron)
    for(const k of sides)f.cyl(k*(s.w/2-.22),eaves/2-.26,.106,.063,.063,eaves+.5,iron,7)
  }
  return row
}

function light(f,id,x,y,w,h,kind='fixed',lights=3){
  f.opening({id,kind,x,y,width:w,height:h,lights,rows:kind==='sash'?4:3,
    trim:material('paint',kind==='sash'?cream:'#766651')})
  brickHead(f,x,y+h/2,w)
}

function loading(f,id,x,w,h,sill=gradedSill(f,x,w)){
  f.door({id,x,width:w,height:h,sill,paired:w>1.44,kind:'boarded',paint:wood,trim:'#544738'})
  f.box(x,sill+h+.108,.027,w+.26,.192,.225,wood)
}

export function wharfStores(){
  // OXWOCPBA figs 21–24. The blank east hip shows in the westward
  // c.1900 view. The opposite face in fig 24 gives five axes and the
  // high hatch sills. Omit the later warehouse over Bridge 245.
  const coal=range('coal',[-92.79,206.77],[-73.39,215.19],8.21,6.52,2.16,buff,true,canalLevel+.54)
  for(let j=0;j<5;j++){
    const x=(j-2)*3.87
    if(j===1||j===3){
      loading(coal.front,'lower-'+j,x,1.63,2.42,.29)
      loading(coal.front,'upper-'+j,x,1.68,2.71,3.32)
      coal.front.box(x,3.22,.115,1.91,.18,.42,'#a79a84')
      loading(coal.rear,'cart-'+j,-x,2.32,2.51)
    }else{
      light(coal.front,'quay-'+j,x,1.76,1.06,1.28)
      light(coal.front,'loft-'+j,x,4.85,1.05,1.46)
      light(coal.rear,'yard-'+j,-x,4.89,1.18,1.32)
    }
  }
  light(coal.left,'return',0,4.81,1.15,1.31)

  // Long range behind the Hythe Bridge wall. The OS fixes the
  // continuous outer face. Turn with the kerb at the gate to keep
  // the east footway. Stalls, hay doors and pitching eyes on
  // its inner side are a reading of the depth and cart approach.
  const stable=range('stables',[-129.77,161.58],[-99.76,157.90],5.64,4.86,1.93,rubble)
  const g=stable.front
  for(const [j,x] of [-12.82,-8.66,-4.5,0,4.5,8.66,12.82].entries()){
    if(j===3){
      loading(g,'wagon',0,2.86,3.04)
      light(g,'wagon-head',0,4.13,1.28,.65)
      continue
    }
    const u=x+.91*Math.sign(x)
    loading(g,'stall-'+j,u,1.31,2.28)
    light(g,'air-'+j,x-.86*Math.sign(x),1.92,1.08,.74,'fixed',2)
    if(j===1||j===5)loading(g,'hay-'+j,x,1.32,1.41,3.02)
    else light(g,'vent-'+j,x,3.86,.72,.69,'fixed',2)
    g.cyl(x,1.021,.21,.072,.087,.339,iron,7,Math.PI/2)
  }
  for(const k of sides)light(stable.ends[k],'end',0,4.9,.97,1.1)
  // Lean room alongside the boat mouth, already outlined on the
  // first edition. Use the gable in fig 26, without the later shack.
  const lean=range('landing',[-120.93,173.54],[-108.26,171.14],3.34,2.63,1.08,brick,false,canalLevel+.54)
  loading(lean.rear,'entry',3.34,1.18,2.09)
  for(const x of [-4,-1])light(lean.rear,'yard-'+x,x,1.66,1.26,.88)
  light(lean.ends[-1],'west',0,1.68,1.28,.96)

  const end=range('end-store',[13.83,252.06],[6.49,249.69],7.15,3.04,1.39,buff)
  loading(end.ends[-1],'yard',0,2.59,2.65)
  light(end.rear,'road',-.48,1.9,1.27,.71)
  loading(end.front,'landing',0,1.67,2.26)
  // OS 'W.M.' beside the entry and the 1951 redrawing (fig 43).
  // The little weighing office looks across the deck from the west.
  const weigh=range('weigh-house',[46.83,283.38],[48.79,279.65],3.54,3.09,1.04,brick,true)
  light(weigh.front,'tally',0,1.76,2.63,1.41,'fixed',5)
  weigh.front.box(0,.977,.184,2.92,.093,.548,wood)
  loading(weigh.left,'entry',-.38,1.13,2.22)
  light(weigh.right,'yard',0,1.64,1.56,1.24,'sash',2)
  stack(weigh.front,.91,3.7,-2.09,1,red)
  mews()
}

// Fig 9a: two wider holdings, seven narrow garden plots, a long
// return at the dog-leg. Fig 10 retains the open strip at the west.
// Mount Court on either side is in georgeSW.js. Sashes, paired front
// doors and the use of the little lean-tos are conjectural.
function mews(){
  const a=[-38.88,192.12],b=[-23.28,194.38],c=[6.71,198.73]
  const shop=range('mews-west',b,a,5.36,5.68,1.75,buff)
  loading(shop.front,'stores',4.71,2.46,2.52)
  loading(shop.front,'loft',4.71,1.41,1.86,3.03)
  shop.front.door({id:'house',x:-1.19,sill:gradedSill(shop.front,-1.19,1.02),width:1.02,height:2.13})
  for(const x of [-5.62,-3.21,1.82]){
    light(shop.front,'upper-'+x,x,4.27,1.04,1.41,'sash')
    light(shop.front,'room-'+x,x,1.52,1.04,1.45,'sash')
  }
  light(shop.ends[1],'return',0,4.26,.98,1.25,'sash')
  loading(shop.rear,'garden',-4.05,1.1,2.08)
  for(const x of [-1.56,1.07,4.17])light(shop.rear,'back-'+x,x,4.21,1.01,1.25,'sash')
  stack(shop.front,-3.95,7.29,-2.68,3,brick)
  const s=run(...c,...b)
  const {front,rear,plots}=pairedTerrace(s,{id:'canal-wharf/mews',width:s.w,depth:6.15,
    eaves:5.53,base:-1.9,wall:brick,roof:{cover:slate,rise:1.88},houses:7,doorInset:.88,
    windowFraction:.186,source,period,inferred:'Garden divisions from fig 9a, joinery inferred'})
  for(const {id,window,door,party,x,width,index} of plots){
    const sill=gradedSill(front,door,1.01)
    front.door({id:id+'-entry',x:door,sill,width:1.01,height:2.06,fanlight:'square',fanHeight:.34,
      paint:index<2?'#3e4a40':'#624532'})
    front.box(door,sill-.142,.168,1.21,.274,.419,'#b3a58c')
    light(front,id+'-parlour',window,1.49,1.17,1.51,'sash')
    light(front,id+'-room',window,4.16,1.04,1.38,'sash')
    light(rear,id+'-chamber',-window,4.01,1.02,1.22,'sash',2)
    light(rear,id+'-kitchen',-window,1.59,1.07,1.16,'casement',2)
    loading(rear,id+'-back',-door,.91,2.03)
    if(party!==null||!index)stack(front,party??x-width/2+.6,7.21,-3.075,party===null?2:4,red)
    const fence=-x+width/2
    const d=index<2?4.28:6.78
    rear.box(fence,.43,d/2,.166,2.06,d,rubble)
    rear.box(fence,1.52,d/2,.266,.14,d,'#beaa91')
    rear.block(fence,d/2,.166,d,false)
  }
  const corner=range('mews-east',[12.81,199.82],c,9.52,5.34,1.8,red,true)
  loading(corner.front,'cart',-1.12,2.45,2.51)
  light(corner.front,'office',1.52,1.68,1.36,1.27)
  for(const x of [-1.26,1.46])light(corner.front,'loft-'+x,x,4.15,1.06,1.23,'sash')
  loading(corner.rear,'store',.42,1.28,2.26)
  for(const x of [-2.84,0,2.84])light(corner.left,'side-'+x,x,4.27,1.05,.97)

  // The two runs of small outbuildings leave a break between them.
  for(const [name,start,finish,n] of [['wash',[-6.91,208.14],[-17.56,206.64],3],
    ['privies',[-18.17,206.53],[-23.61,205.75],2]]){
    const row=range(name,start,finish,2.53,2.21,.66,buff)
    for(let i=0;i<n;i++){
      const x=row.front.w*((i+.5)/n-.5)
      loading(row.front,'yard-'+i,x,.89,1.85)
    }
  }
}
