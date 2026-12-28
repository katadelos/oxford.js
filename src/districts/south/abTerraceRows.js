import {run,face,stack,groundLevel,gradedSill,brickHead,iron,slate,trim,sides} from '../../architecture/range.js'
import {retain} from '../../core/placement.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {joinedGable} from '../../architecture/gable.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {openingContour,wallOpening} from '../../architecture/masonry/deepOpening.js'
import {section} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {eavesGutter,fallPipe} from '../../architecture/roofs/eavesIron.js'
import {entrance,kitchen,light,openGate} from '../north/summertownSouthVillas.js'
import {path} from '../../landscape/cover.js'

const source='OS Berkshire 25-inch Abingdon. Bostock Avenue, OBR Historic Ironwork fig.28. Bostock Road street views June 2023 and March 2026 at -1897.88,9418.98, -1929.67,9423.70 and -1949.73,9426.93.'
const inferred='Floor heights, kitchen lights and roof sections, rail sections and colours. Bostock gable positions assigned to nearest pair, east villas less certain. Unseen side streets retain estimated sash and bay types.'
const period=1910
const clay=material('tile','#95503b'),rubber=material('brick','#9c4530')
const cream=material('paint','#e2d4b6'),cope=material('ashlar','#c7b494')
const slateCover=material('slate',slate)

// The old fixing sockets in the wall cap survive the loss of the iron.
// Set the gate to the entrance, even where the pair shares one arch.
function garden(f,left,right,z,axis,hand){
  if(!z)return
  const a=axis-.608,b=axis+.608,y=groundLevel(f,axis,z)
  const g=retain(f,'bostock-wall')
  for(const [l,r] of [[left,a],[b,right]]){
    const w=r-l,x=(l+r)/2
    if(w<.09)continue
    g.box(x,y-.08,z,w,1.07,.238,rubber)
    g.box(x,y+.486,z,w,.094,.289,cope)
    f.obstacle(x,z,w,.259)
    if(w<.52)continue
    for(const h of [.618,1.132])g.box(x,y+h,z,w,.045,.052,iron)
    const n=Math.ceil(w/.156)
    for(let j=0;j<n;j++)g.box(l+(j+.5)*w/n,y+.89,z,.026,.757,.026,iron)
  }
  const x=axis-hand*.695
  g.box(x,y+.378,z,.246,1.633,.284,rubber)
  g.box(x,y+1.229,z,.319,.096,.354,cope)
  openGate(f,axis-hand*.571,z,hand)
  path([f.survey(axis,.294),f.survey(axis,z+.046)],1.039)
}

function parlour(f,id,x,w){
  const width=Math.min(2.543,w*.49)
  f.bay({id,x,width,projection:.846,base:-.814,top:2.743,
    lights:2,returnLights:1,rows:2,tiers:[{y:1.65,height:1.738}],
    surround:cream.tint,plinth:rubber.tint,courses:[.684,2.681],
    roof:{y:2.81,out:.096,colour:clay,ridge:[[-.39,3.588,0],[.39,3.588,0]]}})
  f.obstacle(x,.423,width,.846)
}

// Above two doors set into a single opening the paired upper sashes
// break the main eaves. The shallow brick arch returns into the recess.
function twinEntry(f,x,id){
  const sill=gradedSill(f,x,2.22,.132),top=sill+2.742
  f.aperture({part:id,x,width:2.284,base:sill,top})
  const leaf=f.elevation(id+'-doors',face(f,x,-.391),{base:sill,top,width:2.284,skin:true,wall:rubber})
  for(const k of sides)
    leaf.door({id:'entry-'+k,x:k*.506,sill,height:2.043,width:.884,fanlight:'square',fanHeight:.228,
      paint:k<0?'#304335':'#313a48',trim})
  const brick=reliefColour(rubber),jamb=reliefColour('#7e402f','brick')
  const layers=[[0,2.062],[.086,1.983],[.411,1.983]].map(([depth,width])=>({depth,
    cut:openingContour({width,sill,head:sill+2.551,rise:.404})}))
  const {first,draw}=wallOpening(face(f,x,.028),{layers,width:2.287,depth:.411,
    base:sill,top,front:brick,back:brick,lining:jamb})
  section(first.cut.slice(1,-1),[[0,.028],[.028,.104],[.184,.104],[.211,.011]],
    (...q)=>draw(brick,...q))
  f.box(x,sill-.097,.009,2.363,.19,.815,cope)
  for(const k of sides)f.box(x+k*1.064,sill+2.133,.073,.241,.133,.228,cope)
  f.box(x,sill+2.586,.124,.156,.318,.126,cope)
}

// One of the two raised parapets that interrupts the tiled rake.
// Leave the oval centre plain. Its inscription is unreadable here.
function scrollHead(f){
  const brick=reliefColour(rubber),draw=mouldings(f)
  const flank=[[0,6.907],[.151,6.86],[.24,6.71],[.379,6.585],[.631,6.477],
    [.852,6.351],[1.021,6.133],[1.19,5.861],[1.33,5.788],[1.592,5.788]]
  for(const k of sides){
    const line=flank.map(([x,y])=>[k*x,y])
    for(let j=1;j<line.length;j++){
      const [x,y]=line[j-1],[u,v]=line[j]
      for(const z of [.075,.318])draw(brick,[x,5.37,z],[u,5.37,z],[u,v,z],[x,y,z])
    }
    section(line,[[0,.075],[k*.093,.056],[k*.093,.372],[0,.355]],
      (...q)=>draw(brick,...q))
    f.box(k*1.492,4.29,.154,.226,2.986,.357,rubber)
    f.ball(k*1.491,5.968,.211,.132,.148,.132,cope)
  }
  f.ball(0,6.112,.324,.33,.424,.059,cope)
  f.ball(0,6.112,.357,.251,.339,.049,rubber)
  f.box(0,3.213,.156,2.927,.116,.343,rubber)
  f.ball(0,7.125,.217,.122,.167,.122,cope)
}

// On the south side of Bostock the OS shows twelve pairs. The two
// leaves of each arch face the street together. The kitchen wings
// are at the other ends of their plots, paired across the party line.
export function terrace(a,b,A,B,n,d,h,c,style='',setback=0){
  const south=style==='paired-arch',north=style==='bostock'
  const point=i=>[a+(A-a)*i/n,b+(B-b)*i/n]
  for(let j=0;j<n;j+=4){
    const count=Math.min(4,n-j),f=run(...point(j),...point(j+count)),w=f.w/count
    const id='abingdon/terrace/'+a+'-'+b+'/'+j
    const roof={cover:south||north?clay:slateCover,rise:south?2.954:2.32+d*.042}
    const spec={id,period,source,inferred,depth:d,eaves:h,wall:material('brick',c),roof,frontDepth:.56,
      gableEnds:[...(j===0?[-1]:[]),...(j+count===n?[1]:[])],eavesTrim:!south}
    const heads=[]
    if(south||north)for(let i=0;i<count;i+=south?2:1){
      const x=south?w*(i+1-count/2):(i?1:-1)*w*.331
      const width=south?2.912:2.346,base=south?3.374:h
      const curved=south&&[3,7].includes((i+j)/2)
      const head=joinedGable(spec,{id:'gable-'+i,x,z:south?.187:.169,width,rise:south?1.291:.982,
        base,coping:curved?rubber:cream})
      heads.push({...head,x,width,base,curved})
    }
    roof.crossings=heads.map(h=>h.wing)
    const {front,rear}=streetRange(spec,f)
    for(const [i,g] of heads.entries()){
      if(south){
        twinEntry(front,g.x,'arch-'+i)
        front.aperture({part:'upper-'+i,x:g.x,width:g.width,base:g.base,top:h})
      }
      const peak=g.build(front)
      if(south){
        for(const k of sides)light(peak,'chamber-'+k,k*.55,4.407,.814,1.471,2,'sash',4)
        if(g.curved)scrollHead(peak)
        else peak.ball(0,h+1.479,.064,.078,.21,.078,cream)
      }else{
        for(let t=0;t<4;t++)peak.box(0,h+.136+t*.196,.015,2.009-t*.47,.18,.044,clay)
        peak.ball(0,h+1.167,.037,.061,.157,.061,cream)
      }
    }
    const ordinary=!south&&!north,clayStack=material('brick','#8b422e')
    for(let i=0;i<count;i++){
      const name='house-'+i,x=w*(i+.5-count/2),k=i%2?1:-1
      const entry=x+(north?k:-k)*(w/2-(south?.541:1.011)),bay=x+(north?-k:k)*w*.171
      if(!south){
        entrance(front,name,entry,k<0?'#394533':'#524133')
        if(style)parlour(front,name+'-bay',bay,w)
        else light(front,name+'-parlour',bay,1.491,1.177,1.52,2,'sash',4)
        light(front,name+'-chamber',bay,h-(north?.932:1.147),north?1.671:1.156,1.49,2,'sash',north?2:4)
        if(w>4.811&&!north)light(front,name+'-stair',entry,h-1.196,.812,1.299)
      }else{
        light(front,name+'-parlour',bay,1.569,.92,1.564,2,'sash',4)
        brickHead(front,bay,2.351,.92,rubber.tint)
        if(i===0&&j===0)light(front,'east-end',f.w/-2+.546,1.569,.768,1.564,2,'sash',4)
      }
      garden(front,x-w/2,x+w/2,setback,entry,entry<x?-1:1)
      // Take the entire bay out of the rear schedule where the wing
      // abuts. Give it a real garden door and light on the free flank.
      const hand=ordinary?k:-k,width=Math.min(south?2.711:2.473,w*.599)
      const axis=x-hand*(w-width)/2,room=x+hand*width/2,length=north?5.219:south?3.047:3.48
      kitchen(f,id+'/'+name,{x:axis,depth:d,length,width,hand,period,source,inferred,
        h:south?2.623:Math.min(4.54,h-.98),host:h,wall:spec.wall,cover:roof.cover})
      light(rear,name+'-back',-room,1.457,1.027,1.355,2,'sash',4)
      if(!south)light(rear,name+'-landing',-room,h-1.11,.938,1.263,2)
      if(south&&i%2===0)stack(f,x-w/2+.32,h+roof.rise-.488,-d/2,4,clayStack)
      if(!south&&(i%2===0||count===1))stack(f,x+w/2-.243,h+roof.rise-.461,-d/2,4,clayStack)
    }
    if(south)front.course({y:3.142,z:.025,height:.124,depth:.185,material:rubber})
    let start=-f.w/2
    for(const head of [...heads,{x:f.w/2,width:0}]){
      const end=head.x-head.width/2
      if(end-start>.238)eavesGutter(front,end-start,h-.05,.16,(start+end)/2)
      start=head.x+head.width/2
    }
    eavesGutter(rear,f.w,h-.05)
    for(let i=0;i<count;i+=2){
      const x=(i-count/2)*w+.147
      fallPipe(front,x,h-.05,groundLevel(front,x))
      const u=-x-(ordinary?.21:w-.14)
      fallPipe(rear,u,h-.05,groundLevel(rear,u))
    }
  }
}
