import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {crossGable} from '../../architecture/gable.js'
import {pitch,face,groundLevel,gradedSill,brickHead,arch,stack,sides,trim,slate,iron,oak,brick,pi} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {bondRun} from '../../architecture/masonry/brickwork.js'
import {path} from '../../landscape/cover.js'
import {backRooms,rain} from './summertownBanbury.js'

const wine='#682e28',salt='#ded4c0',ash='#c9ad83',red='#a0533e',green='#334a40',tile='#864537'
const render=material('render',salt)
function sash(f,id,x,y,width,height,lights=1,rows=2){
  f.opening({id,x,y,width,height,kind:'sash',lights,rows})
}

// The open leaf folds against the garden cheek. Set the paving and
// the hinge from the door, including the offset in the wider villas.
function threshold(f,x,w,gate,z,colour,paled){
  if(!z)return
  path([f.survey(gate,0),f.survey(gate,z+.08)],1.06)
  const left=x-w/2,right=x+w/2
  const level=groundLevel(f,gate,z),metal=retain(f,'garden-ironwork')
  for(const [l,r] of [[left,gate-.72],[gate+.72,right]]){
    if(r-l<.073)continue
    const mid=(l+r)/2
    f.box(mid,level+.064,z,r-l,.918,.226,colour)
    f.box(mid,level+.569,z,r-l,.109,.298,trim)
    f.obstacle(mid,z,r-l,.236)
    if(paled){
      metal.box(mid,level+1.005,z,r-l,.05,.055,iron)
      const n=Math.ceil((r-l)/.183)
      for(let i=0;i<n;i++)metal.box(l+(i+.5)*(r-l)/n,level+.86,z,.03,.537,.032,iron)
    }else if(z>1.9&&r-l>1.27)f.box(mid,level+.78,z-.366,r-l-.07,.716,.57,'#536139')
  }
  for(const k of sides){
    f.box(gate+k*.72,level+.413,z,.286,1.58,.308,colour)
    f.box(gate+k*.72,level+1.25,z,.362,.123,.389,trim)
  }
  if(z>1.73){
    const hinge=gate+(gate<x?-1:1)*.587
    const leaf=face(metal,hinge,z-.665,pi/2)
    for(const y of [.29,.94])leaf.box(0,level+y,0,1.032,.068,.061,iron)
    for(let i=-3;i<=3;i++)leaf.box(i*.164,level+.595,0,.036,.915,.038,iron)
  }
}

function frontDoor(f,id,x,paint,arched,depth=.219){
  const sill=gradedSill(f,x,1.15,.131)
  f.door({id,x,width:.946,height:2.094,z:-depth,sill,paint,trim,
    fanlight:arched?'round':'square',fanHeight:arched?.542:.316})
  f.box(x,sill-.081,.031,1.114,.158,.506,'#a4947c')
  if(arched){
    arch(f,x,sill+2.16,.582,.554,.057,.147,ash)
    for(const k of sides)f.box(x+k*.534,sill+2.162,.038,.225,.116,.198,ash)
  }else brickHead(f,x,sill+2.41,.946)
}

// Continuous pent at Osberton, not an attic dormer per dwelling.
// S&SM plan p.61, OS 1911 revision, and the surviving north side,
// (-524.70,-2758.36) Sept 2024. The rendered upper box has a blind
// gable and the first-floor transoms run horizontally into the returns.
// Replacement doors and some modern glazing omitted.
function osberton(f,id,u,entry,width,h,hand){
  const span=Math.min(3.34,width*.557),p=1.025
  f.bay({id,x:u,width:span,frontWidth:span-.29,projection:p,base:-.29,top:h-.104,
    tiers:[{y:1.803,height:1.77},{y:h-1.37,height:1.797}],plinth:red,surround:salt,
    joinery:'casement',returnLights:1,rows:2,lights:3,courses:[.694,h-2.404]})
  f.block(u,p/2,span-.185,p,false)
  crossGable(f,id+'-head',{x:u,width:span+.108,z:p+.015,eaves:h-.067,
    base:h-.14,rise:1.376,depth:2.99,wall:render,cover:tile})
  const post=entry+hand*.665
  f.box(post,1.394,.967,.096,3.397,.106,trim)
  f.beam(post,2.326,.969,post-hand*.418,2.935,.969,.092,trim)
  const l=u+hand*span/2
  for(let t=.071;t<Math.abs(post-l);t+=.139)f.box(l+hand*t,2.928,1.084,.039,.226,.069,trim)
  f.box((l+post)/2,2.821,1.084,Math.abs(l-post),.075,.097,trim)
}

// East side, first house from South Parade. POX0138160 (1900–09)
// matches the light headers, two outer sash axes and the low slate
// return in the June 2008 view from (-377.66,-2625.49). The intervening
// hedge is later. Preserve the clear entrance between the handrails.
export function georgeStreet(){
  const wall=material('brick','#9d533c')
  const {front:f,rear}=streetRange({id:'summertown/george-street/1',from:[-369.34,-2625.65],
    to:[-365.41,-2616.87],depth:7.76,frontDepth:.42,eaves:5.97,wall,roof:{rise:2.31,cover:slate},
    period:'February 1914',source:'POX0138160, OS SP 506 091',inferred:'Kitchen side and flues'})
  frontDoor(f,'door',0,green,false)
  for(const k of sides){
    for(const [y,w,h] of [[1.665,1.273,1.667],[4.464,1.058,1.632]]){
      sash(f,'sash-'+k+'-'+y,k*2.775,y,w,h,3,4)
      brickHead(f,k*2.775,y+h/2,w,'#7b4738')
    }
    sash(rear,'kitchen-'+k,k*2.71,1.627,1.21,1.55,3,4)
    sash(rear,'upper-'+k,k*2.71,4.47,1.034,1.48,3,4)
  }
  rear.door({id:'back',x:0,width:.931,height:2.04,paint:oak})
  f.course({y:3.053,height:.115,depth:.172,material:wall})
  bondRun([{f}],{palette:{b:'#9f5945',w:'#d7be91'},pattern:['wB','Bb','Bw','bB'],
    beds:Array.from({length:18},(_,i)=>.287+i*.304),header:.134})
  threshold(f,0,f.w,0,1.48,wall,true)
  rain(f,5.97,[-f.w/2+.103])
  stack(f,-3.76,8.09,-3.88,3,brick)
}

// Centre and west use the same surveyed depth convention. On the
// west the final dimension includes the whole garden, on the east
// the enclosure and planting were surveyed separately from the wing.
export function summertownHomes(rows,street,kind,garden){
  const osbertonRow=kind==='osberton',villa=kind==='villa',corner=kind==='corner'
  const terrace=kind==='terrace',small=kind==='cottage'||kind==='row'
  const stratfield=street.startsWith('stratfield')
  for(const [index,[a,b,A,B,d,n,h,c,set=0,extension=0,feature]] of rows.entries()){
    const wall=c===salt?render:material('brick',c),roof=villa||osbertonRow||terrace&&c===red?tile:slate
    const rise=Math.min(d*(villa?.39:small?.316:.349),3.87)
    const wideEnd=villa&&d>11.5&&n===1
    const site={id:'summertown/'+street+'/'+(index+1),depth:d,from:[a,b],to:[A,B],eaves:h,
      roof:{rise,cover:roof},wall,period:'February 1914',frontDepth:.42,
      source:osbertonRow?'1911 OS revision, S&SM plan p.61':'OS 25-inch SP 505–509 086–094, Minn pp.153–159',
      inferred:'Glazing divisions, service ranges, threshold ironwork and paint'}
    if(wideEnd||corner)site.gableEnds=corner?[1]:sides
    const {front:f,model,rear,ends}=streetRange(site)
    const w=f.w/n,wide=w>8.6,doorInset=Math.min(w*.273,1.17)
    const plain=street==='pharaoh'&&index===0
    if(osbertonRow){
      f.course({y:4.686,height:3.14,depth:.075,material:render})
      f.box(0,3.342,.605,f.w+.06,.128,1.784,tile,0,0,.374)
      f.box(0,3.012,1.425,f.w+.057,.102,.152,iron)
    }
    for(let i=0;i<n;i++){
      const id='house-'+(i+1),x=w*(i+.5-n/2),k=i%2?-1:1
      const entry=x+k*(wide?w*.155:w/2-doorInset),u=x-k*w*(wide?.242:.169)
      const shop=corner&&i===n-1
      // Stratfield: yellow stock with red keys, shallow canted bays
      // and hipped covers on the east. Opposite, red-brick pairs with
      // white bargeboards, a break over the paired doors and three
      // front lights on the square bay. Sept 2024 (-305.94,-2496.66).
      const east=stratfield&&villa,hip=east&&c==='#bf966e'
      const bay=(!small&&(w>=4.6&&set>1.35||villa&&set===0&&w>5.2))
      const tall=bay&&(villa||osbertonRow||stratfield||street==='oakthorpe-west')
      const span=Math.min(w*(wide?.396:.529),4.18)
      const paint=c===red||c===brick?green:oak
      if(shop){
        f.shop({id,x,width:w-.187,tint:wine,entry:-1,return:'splay',shelves:2,trade:'jars'})
        for(const a of [-3.14,0,3.14]){
          sash(ends[1],'upper-'+a,a,4.73,1.29,1.54,2)
          sash(ends[1],'lower-'+a,a,1.62,1.73,1.92,2)
        }
        sash(ends[1],'loft',0,7.19,1.04,1.33,2)
      }else{
        frontDoor(f,id+'-entry',entry,paint,!small&&!osbertonRow||street==='diamond',wideEnd||corner?.067:.219)
        if(osbertonRow)osberton(f,id+'-bay',u,entry,w,h,k)
        else if(bay){
          const square=terrace&&stratfield||east&&!hip||wide
          const projection=set===0?.702:terrace?.91:1.027
          const top=tall?h-.26:2.978
          const tiers=[{y:1.738,height:1.792}]
          if(tall)tiers.push({y:h-1.547,height:1.667})
          const hood=hip||!tall
          f.bay({id:id+'-bay',x:u,width:span,frontWidth:square?span:span*.518,
            projection,base:-.38,top,tiers,plinth:c,surround:square?trim:ash,lights:square?3:1,
            columns:1,returnLights:1,courses:tall?[3.067,top]:[top],
            roof:hood?{colour:roof,y:top+.065,out:.091,ridge:[[0,top+.69,0]]}:undefined})
          f.block(u,projection/2,span-(square?0:.374),projection,false)
          if(tall&&!hip){
            const width=span+.208,r=Math.min(width*.483,rise*.745)
            const g=crossGable(f,id+'-gable',{x:u,width,eaves:h-.065,base:top,
              z:projection+.041,rise:r,depth:d*r/(2*rise)+projection+.27,wall,cover:roof})
            if(wide&&r>1.8)sash(g,'attic',0,h+.617,.98,.928,2)
          }
        }else{
          const width=Math.min(w*.303,1.399),y=Math.min(1.744,h*.287)
          sash(f,id+'-parlour',u,y,width,1.537,small?3:2,4)
          brickHead(f,u,y+.769,width)
        }
        if(set>0)threshold(f,x,w,entry,set,wall,stratfield||street==='south-parade')
        if(feature==='porch'){
          const porch=face(f,entry,1.02,pi/2)
          pitch(porch,.46,2.55,0,1.09,1.92,.63,tile,salt)
          for(const j of sides)f.box(entry+j*.79,1.09,.82,.12,2.87,.13,oak)
        }
        if(feature==='flowers')for(const j of sides){
          f.ball(u+j*.51,.19,.59,.52,.41,.43,'#62713f')
          f.ball(u+j*.51,.55,.61,.27,.15,.24,'#b68273')
        }
      }
      const y=h-1.367
      if(!tall){
        const width=Math.min(w*.278,1.361)
        sash(f,id+'-room',u,y,width,1.391,small?3:2,small?4:2)
        if(!plain)brickHead(f,u,y+.697,width)
      }
      if(!small||w>4.88&&!plain){
        sash(f,id+'-stair',entry,y,wide?1.216:.909,1.352,1)
        if(!osbertonRow)brickHead(f,entry,y+.68,wide?1.216:.909)
      }
      if(wide)for(const v of [1.816,y])sash(f,id+'-side-'+v,x+k*w*.371,v,1.22,1.591,2)
      if(i%2===0)stack(f,x+(i===n-1?-w*.278:w/2),h+rise-.281,-d/2,n===1?2:4,brick)
      const wingWidth=Math.min(w*.452,4.34),wing=-x+k*(w-wingWidth)*.425
      sash(rear,id+'-upper',-entry,h-1.372,1.012,1.305,2)
      if(extension){
        sash(rear,id+'-kitchen',-entry,1.594,1.113,1.417,2,4)
        backRooms(model,rear,id+'-washhouse',wing,wingWidth,extension,small?2.953:h-.894,wall,-k)
      }else{
        rear.door({id:id+'-yard',x:-entry,width:.843,height:1.988,paint:oak,kind:'boarded'})
        sash(rear,id+'-kitchen',-u,1.565,Math.min(1.125,w*.29),1.316,2,4)
      }
      garden?.(index,i,f,x,w,u,-wing)
    }
    if(wideEnd)for(const k of sides){
      sash(ends[k],'attic',0,h+.671,1.055,1.127,2)
      for(const v of [1.733,h-1.461])sash(ends[k],'flank-'+v,k*d*.196,v,1.166,1.548,2)
    }
    if(!small&&!osbertonRow)for(const y of [.589,3.075,h-.415])
      f.course({y,height:.121,depth:.17,material:c===brick?ash:red})
    rain(f,h,[-f.w/2+.126])
    rain(rear,h,[f.w/2-.129])
  }
}
