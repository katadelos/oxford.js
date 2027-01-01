import {doorstep,dressHead} from '../../architecture/terraceDetails.js'
import {spearFence,flaggedPath,border} from '../../landscape/townGarden.js'
import {recessedShop} from '../../architecture/shopfront.js'
import {Color} from 'three'
import {mitredRange} from '../../architecture/mitredRange.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {material} from '../../architecture/materials.js'
import {bicycle} from '../central/highMagpie.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {face,pi,sides,slate,trim,ash,iron,gradedSill,brickHead} from '../../architecture/range.js'
import {gutter,partyStack} from './jerichoWharfYards.js'
import {stoneHead} from './jerichoCardigan.js'

const cover=material('slate',slate),cill=material('ashlar','#d1bfa0')
const green='#364840',brown='#58392d',blue='#373e47'
const sash={kind:'sash',lights:3,rows:4,sill:cill}
const source='OS 25-inch Jericho. Oxford City Council, Jericho Study (2010), pp.48–49. Kelly’s 1911, Leicester p16445coll4/51963, Walton Street west.'
const inferred='Trade indicates use, not fascia wording. Joinery, blinds, colours and rear openings inferred.'
const fabric=tint=>material(tint==='#ded9c8'?'render':tint==='#dbcaaa'?'ashlar':'brick',tint)

// The outer posts stand at the back of the public footway. Sink the
// case into the room so the return, central entrance and fanlight keep
// their full depth without taking another 70 cm from the pavement.
function casework(f,id,x,w,spec){
  const shop=recessedShop(f,{id,x,width:w,setback:.654,
    shop:{id:'case',tint:green,entry:1,return:'splay',...spec}})
  if(spec.trade==='cycles')repeatRelief(shop,[{x:-.681,y:-.152}],bicycle)
  if(spec.produce){
    // Shallow tilted trays inside the case, short of the splayed door.
    for(let i=-2;i<=2;i++){
      const u=-.745+i*.572
      shop.box(u,.731,.369,.556,.093,.403,{ornament:'#916643'},0,0,.29)
      shop.box(u,.726,.559,.556,.144,.036,{ornament:'#ba9368'})
      const fruit={ornament:['#9f532f','#aba54a','#c18841','#878148','#a95430'][i+2]}
      for(const k of sides)for(let j=-1;j<=1;j++)
        shop.ball(u+j*.147,.858-.033*k,.361+k*.08,.078,.08,.077,fruit)
    }
  }
}

// POX0106826, dated 1909. A separate arched doorway, then two plates
// returning to ONE door. Count the lights 1 | 2 | 2 on BOTH floors.
// The parapet curls back into a short level seat for each finial.
function shapedGable(f,x,width,y){
  const quad=mouldings(f,1600),red=new Color('#934f3d'),stone=new Color('#d7c6a6')
  const edge=[[0,1.365],[.123,1.365],[.123,1.192],[.29,1.163],[.315,1.011],
    [.36,.883],[.46,.728],[.59,.617],[.785,.555],[.785,.377],[.92,.377],[1,.225],[1,0]]
  for(const k of sides){
    const point=([u,h],v=0,z=.138)=>[x+k*u*width/2,y+h+v,z]
    for(let i=1;i<edge.length;i++){
      const a=edge[i-1],b=edge[i]
      const base=t=>point([t[0],-.18])
      quad(red,base(a),base(b),point(b),point(a))
      quad(stone,point(a,0,.173),point(b,0,.173),point(b,.111,.173),point(a,.111,.173))
      quad(stone,point(a,.111,.173),point(b,.111,.173),point(b,.111,-.23),point(a,.111,-.23))
      quad(red,point(a,0,-.23),point(b,0,-.23),point([b[0],-.18],0,-.23),point([a[0],-.18],0,-.23))
    }
  }
  f.box(x,y+1.54,0,.271,.176,.387,cill)
  f.cyl(x,y+1.756,0,.065,.121,.321,ash,8)
}

export function cooperative(p){
  const depth=10.87,eaves=9.16,w=p.w,wall=material('brick','#9e523d')
  const {front,rear}=streetRange({id:'walton-street/41-42',period:1911,wall,depth,eaves,storeys:3,
    source:source+' POX0106826 (1909), frontage, Co-operative Society. Google March 2026, surviving upper lights.',
    inferred:'Roof behind the parapets, inscription extent, stock and colours.',frontDepth:.83,
    roof:{type:'pitched',rise:1.86,cover}},p)
  const entry=w*.245,x=(entry-w)/2
  front.door({id:'hall',x,width:1.58,height:2.37,sill:.102,paired:true,
    fanlight:'round',fanHeight:.846,z:-.29,paint:'#362a23',trim})
  front.box(x,-.01,-.061,1.924,.216,.748,ash)
  casework(front,'society',entry/2,w-entry,{entry:0,tint:'#42362a',trade:'jars',
    name:'OXFORD CO-OPERATIVE SOCIETY',style:'oak',lights:2,shelves:3,spacing:.411})
  for(const q of [-w/2+.18,-w/2+entry-.072,w/2-.168]){
    front.box(q,1.542,.074,.282,3.084,.375,cill)
    front.box(q,.178,.083,.374,.422,.439,cill)
    for(let i=0;i<3;i++)front.beam(q+(i-1)*.096,2.95,.18,q+(i-1)*.096,3.485,.382,.09,trim)
    front.box(q,3.535,.14,.402,.152,.713,cill)
    front.cyl(q,3.684,.258,.196,.196,.344,ash,12,0,pi/2)
    front.box(q,3.682,.258,.421,.233,.352,cill)
    front.cyl(q,3.69,.446,.112,.112,.027,brown,10,0,pi/2)
  }
  front.box(x,3.48,.057,entry,.21,.362,brown)
  const unit=(w-entry)/2
  const bays=[x,entry/2-unit/2,entry/2+unit/2]
  for(const [i,axis] of bays.entries()){
    const width=i?2.196:1.123
    for(const [j,y] of [4.89,7.658].entries()){
      const height=j?1.726:1.756
      for(const k of i?sides:[0]){
        const u=axis+.598*k
        front.opening({id:'floor-'+j+'-'+i+'-'+k,...sash,x:u,y,width:i?.924:.914,height,lights:1,rows:2})
      }
      for(const k of sides)front.box(axis+k*width/2,y,.025,.186,height+.28,.176,cill)
      if(i)front.box(axis,y,.037,.222,height+.236,.211,cill)
      for(const k of sides)front.box(axis,y+k*(height/2+.103),.046,width+.284,.216,.251,cill)
      rear.opening({...sash,id:'stores-'+j+'-'+i,x:-axis,y,width:1.12,height:height-.153})
    }
    if(i)shapedGable(front,axis,unit-.267,eaves-.068)
    rear.door({id:'goods-'+i,x:-axis,width:1.53,height:2.264,paired:true,kind:'boarded',paint:brown})
  }
  front.course({y:6.25,depth:.134,height:.145,material:cill})
  for(const x of [-w/2+.115,-w/2+entry,-w/2+entry+unit,w/2-.115]){
    front.box(x,6.455,.037,.188,5.375,.164,cill)
    front.cyl(x,6.385,.15,.056,.056,5.304,iron,8)
  }
  for(const x of [-w/2+.344,w/2-.344])partyStack(p,x,eaves+1.86,-depth/2)
  gutter(rear,eaves,-w/2,w/2,[0])
}

// Plate and directory agree at 41–42. The two plain houses at 49
// and 50 have no recorded business. No.58 occupies the site before
// the cinema. Keep 61–65 separate in spite of the later health centre.
const shops={
  36:{trade:'jars',awning:true},43:{trade:'cycles',tint:brown},
  47:{trade:'tailor',tint:blue},48:{trade:'jars',entry:-1,awning:'striped'},
  54:{trade:'beer',name:'PRINCE OF WALES',entry:0,tint:brown,arched:true},
  55:{trade:'bread',tint:'#68452e'},
  57:{trade:'pub',name:'JERICHO HOUSE',entry:0,tint:blue,arched:true},
  61:{trade:'paint',tint:brown},65:{trade:'paper',tint:blue},
  66:{trade:'tailor',tint:blue,entry:-1},67:{produce:true,tint:green,awning:true},
  70:{trade:'cloth',tint:brown},71:{trade:'boots',tint:blue},72:{trade:'cloth',entry:-1,tint:green},
  74:{trade:'tailor',tint:brown},76:{trade:'tailor',tint:blue},78:{produce:true,tint:green,awning:true}
}

function upper(f,id,x,y,width,height,col,small=false){
  f.opening({...sash,id,x,y,width,height,rows:small?2:4,lights:small?2:3})
  if(col==='#b3986e')brickHead(f,x,y+height/2,width)
  else stoneHead(f,x,y+height/2,width)
}

// Walton Street west, Google March 2026, 0fNtbQC9mlaW6GGy6IZSdg
// and the pan south at No.36. Three upper rows, one light beside a
// pair on each. The basement dips behind the brick wall. Keep the
// arched door on the lower side of the pair. Levels and steps inferred.
function tallPair(p,front,rear,x,m,num){
  const hand=num===37?1:-1,a=x+hand*(m/2-.794),room=x-hand*.797
  const id='no-'+num,sill=gradedSill(front,a,1.126,.284)
  const brick=material('brick','#a76145')
  front.door({id:id+'-door',x:a,width:.961,height:2.217-sill,sill,z:-.115,
    trim,fanlight:'round',fanHeight:.497,paint:green})
  doorstep(front,a,sill,.961,-hand)
  front.box(a,sill-.221,.474,1.21,.179,.263,cill)
  for(const [j,y,h] of [[0,.868,1.221],[1,3.306,1.646],[2,5.906,1.537],[3,8.412,1.256]]){
    const centres=j&&num===38?[x-.652,x+1.28]:[room]
    const width=num===37&&j===1?1.623:j===0?1.126:1.078
    for(const [i,u] of centres.entries()){
      front.opening({...sash,id:id+'-'+j+'-'+i,x:u,y,width,height:h,lights:width>1.5?4:3})
      dressHead(front,u,y+h/2,width,{body:'#9a563d',key:'#a46447',n:15,ring:.169})
    }
    rear.opening({...sash,id:id+'-back-'+j,x:-room,y,width:1.14,height:h})
  }
  rear.door({id:id+'-yard',x:-a,width:.902,height:1.938,sill:gradedSill(rear,-a,1),kind:'boarded'})
  if(hand>0){
    for(const y of [4.436,7.022])front.course({y,height:.109,depth:.102,material:brick})
  }
  const g=p.site,len=m-1.554,mid=x-hand*.777
  g.box(mid,.183,1.681,len,.862,.225,brick)
  g.box(mid,.65,1.681,len+.044,.093,.273,'#804733')
  g.obstacle(mid,1.681,len,.225)
  flaggedPath(front,a,.594,1.769,1.134,.122,.098)
  border(p.scene,g,mid,.829,len-.227,1.145,num===37?'shrubs':'box',hand)
  if(hand>0){
    const rail=face(g,x+m/2,.857,pi/2)
    spearFence(rail,0,0,1.663,.94,.113,iron)
    rail.obstacle(0,0,1.663,.04)
  }
}

// Nos.68 and 69. Google May 2012, left of the continuous shop case.
// One splay and one square bay, both with paired sashes. The window
// returns and rail ends leave the straight flight to the door free.
function raisedBay(p,f,x,m,no){
  const a=x-m/2+.994,b=x+.691,sill=gradedSill(f,a,1.18,.53)
  f.door({id:'no-'+no+'-entry',x:a,width:.966,height:2.17,sill,z:-.227,
    trim,paint:no===68?blue:green,fanlight:'square',fanHeight:.312})
  for(let i=0;i<3;i++)f.box(a,sill-.094-i*.155,.12+.268*i,1.184,.188,.376,cill)
  f.bay({id:'no-'+no+'-room',x:b,width:2.884,frontWidth:no===68?2.243:2.884,
    projection:.84,lights:2,columns:2,rows:2,aperture:.889,returnAperture:.491,
    y:1.924,height:1.638,base:-.6,top:3.071,surround:cill,trim,courses:[.852,2.993],
    roof:{colour:'#666869',y:3.162,out:.111,ridge:[[0,3.249,0]]}})
  f.obstacle(b,.41,2.53,.82)
  const g=p.site
  g.box(b,.068,1.455,3.013,.791,.239,material('brick','#8b4f39'))
  g.obstacle(b,1.455,3.013,.239)
  spearFence(g,b,1.455,3.013,.602,.449,iron)
  for(const k of sides)f.beam(a+k*.582,sill+.793,.026,a+k*.582,sill+.281,1.441,.043,iron)
  for(const k of sides)g.box(a+k*.582,.474,1.431,.047,1.036,.047,iron)
}

export function waltonFront(p,number,n,depth,eaves,rise,tint,corner){
  const wall=fabric(tint),levels=number===37?4:eaves>7.5?3:2,m=p.w/n
  const site={id:'walton-street/'+number+(n>1?'-'+(number+n-1):''),
    period:1911,depth,eaves,storeys:levels,wall,source,inferred,
    frontDepth:.83,roof:{type:'pitched',rise,cover}}
  if(corner){
    site.gableEnds=[corner]
    site.endIds={[corner]:corner<0?'left':'right'}
    site.eavesTrim=false
    // Carry the full corner pier back past the display. At No. 55 it
    // also separates the two doors against the end of the core.
    site.endDepth={[corner]:.83}
  }
  const {front,rear,ends}=streetRange(site,p)
  const pipes=[]
  for(let i=0;i<n;i++){
    const x=(i+.5)*m-p.w/2,num=number+i,shop=shops[num],id='no-'+num
    const k=num===44||num===45||i%2?1:-1
    if(number===37){
      tallPair(p,front,rear,x,m,num)
      if(!i)partyStack(p,0,eaves+rise,-depth/2)
      pipes.push(x-m/2+.144)
      continue
    }
    if(num===68||num===69)raisedBay(p,front,x,m,num)
    else if(shop)casework(front,id,x,m-.088,shop)
    else{
      const a=x+k*(m/2-.967),step=gradedSill(front,a,1.174,.145)
      front.door({id:id+'-entry',x:a,width:1.032,height:2.163,sill:step,z:-.092,
        paint:i?brown:green,trim,fanlight:'round',fanHeight:.553})
      doorstep(front,a,step,1.032,-k,num===44||num===45)
      const count=m>7?2:1
      for(let j=0;j<count;j++)
        upper(front,id+'-ground-'+j,x-k*.163*m+(j-(count-1)/2)*2.28,1.683,1.366,1.78,tint)
    }
    const bays=m>7.4?3:num===43?1:2
    for(let j=1;j<levels;j++){
      const y=j===2?eaves-1.213:levels===3?4.717:eaves-1.38
      for(let b=0;b<bays;b++){
        const u=x+m*((b+.5)/bays-.5)
        const height=j===2?1.232:1.596
        if(num===44||num===45){
          front.opening({...sash,id:id+'-'+j+'-'+b,x:u,y,width:1.004,height})
          dressHead(front,u,y+height/2,1.004,{n:7,key:'#dbcaa6'})
        }else upper(front,id+'-'+j+'-'+b,u,y,bays===1?1.137:1.004,height,tint,j===2&&eaves<8.3)
      }
      rear.opening({...sash,id:id+'-'+j,x:-x,y,width:1.033,height:j===2?1.112:1.413})
    }
    rear.door({id:id+'-yard',x:-x+k*(m/2-.904),width:.927,height:2.027,
      kind:'boarded',sill:gradedSill(rear,-x+k*(m/2-.904),1.12),paint:brown})
    rear.opening({id:id+'-back',x:-x-k*.183*m,y:1.55,width:1.019,height:1.274,kind:'casement',lights:2,rows:2})
    if(i%2===0){
      const party=x+m/2-(i===n-1?.453:0)
      partyStack(p,party,eaves+rise,-depth/2,i!==n-1)
      pipes.push(x-m/2+.146)
    }
  }
  if(corner){
    const side=ends[corner],count=number===55?2:3
    for(let j=0;j<count;j++){
      const x=depth*((j+.5)/count-.5)
      if(number!==68&&number!==61)upper(side,'ground-'+j,x,1.649,1.14,1.505,tint)
      upper(side,'first-'+j,x,levels===3?4.655:eaves-1.357,1.04,1.406,tint)
      if(levels===3)upper(side,'top-'+j,x,eaves-1.297,1.02,1.193,tint,true)
    }
    // No. 72 turns onto Juxon. Fix the far jamb 6.365 m down the
    // return and let the Walton case reserve its full depth first.
    if(number===68){
      const jamb=6.365
      casework(side,'draper',(jamb-depth)/2,jamb,shops[72])
    }
  }
  gutter(front,eaves,-p.w/2,p.w/2,pipes)
  gutter(rear,eaves,-p.w/2,p.w/2,pipes.map(x=>-x))
  if(number===44||number===43){
    // Pale headers survive at 44–45. The 1909 view gives the same
    // staggered bond at 43. Keep the light mortar off the jambs.
    bondRun([{f:front}],{palette:{r:tint,b:'#d2b485'},pattern:['RbRr','RRR','RrRb','RRR'],
      beds:Array.from({length:number===43?14:24},(_,i)=>(number===43?3.71:.485)+i*.304),header:.114,course:.076,reveal:.055})
  }
  return front
}

export function serviceRow(p,id,n,depth,eaves,tint,workshop=false,rightBoundary){
  const wall=fabric(tint),rise=Math.min(2.207,depth*.282),w=p.w/n
  const site={id:'walton-back/'+id,period:1911,depth,eaves,
    storeys:workshop&&eaves<4.61?1:2,wall,source,roof:{type:'pitched',cover,rise},
    inferred:'Yard uses, roof form, doors and window positions behind the shops.'}
  const {front,rear}=rightBoundary?mitredRange({...site,rightBoundary},p):streetRange(site,p)
  const pipes=[]
  for(let i=0;i<n;i++){
    const x=w*(i+.5)-p.w/2,k=i%2?-1:1
    const a=x+k*(w/2-(workshop?1.35:.86)),step=gradedSill(front,a,1.05,.109)
    const room=x-k*w*.18,name='unit-'+i
    front.door({id:name+'-door',x:a,width:workshop?1.992:.894,height:workshop?2.35:1.95,sill:step,
      kind:workshop?'boarded':'panelled',paired:workshop,paint:workshop?brown:green,trim:workshop?'#82684d':trim,
      fanlight:workshop?undefined:'square',fanHeight:workshop?0:.277})
    if(workshop)front.box(a,step-.122,.129,2.18,.226,.444,ash)
    else doorstep(front,a,step,.894,-k)
    if(workshop)front.box(a,step+2.46,.036,2.298,.197,.199,brown)
    else brickHead(front,a,step+2.227,.894)
    if(!workshop||w>4.77){
      const count=workshop?Math.max(1,Math.floor((w-2.8)/2.35)):1
      for(let j=0;j<count;j++){
        const u=workshop?x-k*((w-2.82)*((j+.5)/count-.5)+1.41):room
        front.opening({id:name+'-front-'+j,kind:workshop?'fixed':'sash',x:u,y:1.476,width:workshop?1.411:1.031,
          height:1.324,lights:3,rows:4})
        brickHead(front,u,2.138,workshop?1.411:1.031)
      }
    }
    if(eaves>4.61){
      front.opening({...sash,id:name+'-upper',x:room,y:eaves-1.193,width:1.002,height:1.267})
      if(!workshop){
        const material=id.startsWith('king')?'#dac8a6':tint==='#b3986e'?'#a35b43':'#af9265'
        dressHead(front,room,eaves-.5595,1.002,{body:material,n:11,ring:.153,rise:.047})
      }
      rear.opening({...sash,id:name+'-upper',x:-x,y:eaves-1.193,width:.961,height:1.215})
    }
    if(!workshop){
      rear.door({id:name+'-back',x:-a,width:.828,height:1.91,kind:'boarded',sill:gradedSill(rear,-a,1.02)})
      rear.opening({id:name+'-wash',kind:'casement',x:-room,y:1.53,width:.863,height:1.026,lights:2,rows:2})
      if(i%2===0)partyStack(p,x+w/2-(i===n-1?.32:0),eaves+rise,-depth/2,i!==n-1)
    }
    if(i%2===0)pipes.push(x-w/2+.146)
  }
  gutter(front,eaves,-p.w/2,p.w/2,pipes)
  gutter(rear,eaves,-rear.w/2,rear.w/2,rightBoundary?[rear.w/2-.146]:pipes.map(x=>-x))
}

// Jericho Online, J. Barsley, No 1 King Street (1996). Single storey
// before conversion, the large side light spanning both modern floors.
// West corner and scale from OS and King looking south, Dec 2020.
export function kingStore(p){
  const depth=5.19,eaves=4.47,wall=material('brick','#a75f47')
  const {front,ends}=streetRange({id:'walton-back/king-store',period:1911,storeys:1,
    source:'OS Jericho 25-inch. Jericho Online, No 1 King Street (1996).',
    inferred:'Date of change of use, heights, door handing, muntins and roof pitch.',
    depth,eaves,wall,gableEnds:[1],roof:{type:'pitched',rise:1.624,cover}},p)
  front.door({id:'goods',x:1.32,sill:gradedSill(front,1.32,2.32),width:2.307,height:2.846,
    paint:'#4b473b',trim:'#634d3a',paired:true,kind:'boarded'})
  front.box(1.32,3.083,.034,2.732,.223,.244,brown)
  front.opening({id:'high',kind:'fixed',x:-1.432,y:2.88,width:1.472,height:.752,lights:5,rows:2})
  brickHead(front,-1.432,3.256,1.472)
  const end=ends[1]
  end.opening({id:'tall',kind:'fixed',x:-.338,y:2.392,width:1.637,height:2.621,lights:4,rows:7,sill:cill})
  brickHead(end,-.338,3.703,1.637)
  for(const f of [front,end])f.course({y:3.985,height:.129,depth:.059,material:'#ba9865'})
  gutter(front,eaves,-p.w/2,p.w/2,[-p.w/2+.154])
}
