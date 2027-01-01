import {border,flaggedPath} from '../../landscape/townGarden.js'
import {airBrick,doorstep,dressHead} from '../../architecture/terraceDetails.js'
import {frontage} from './jerichoFronts.js'
import {brickPanel} from '../../architecture/masonry/brickwork.js'
import {mitredRange} from '../../architecture/mitredRange.js'
import {Color} from 'three'
import {material} from '../../architecture/materials.js'
import {streetRange} from '../../architecture/stoneRange.js'
import {mouldings,repeatRelief} from '../../architecture/nearby.js'
import {face,gradedSill,slate,brickHead,ash,trim,sides,pi} from '../../architecture/range.js'
import {gutter,partyStack,scullery,yardWall} from './jerichoWharfYards.js'

const roof=material('slate',slate),stone=material('ashlar','#d8cbb5')
const dark='#54413a',stock='#ba9c70',red='#9d4f36',blue='#514643'
function head(f,x,y,w,type){
  if(type==='wedge')dressHead(f,x,y,w,{key:'#d2c2a3'})
  else if(type==='rake')dressHead(f,x,y,w,{pointed:true,rise:.149,n:2,splay:.009,ring:.157})
  else if(type==='camber'||type==='stock'||type==='red'){
    const buff=type==='stock'
    dressHead(f,x,y,w,{n:15,rise:type==='camber'?.078:.031,ring:.205,
      body:buff?'#b99a72':'#994c35',key:buff?'#a78965':'#884636',joint:.007})
  }else if(type==='lintel')f.box(x,y+.091,.011,w+.232,.182,.129,stone)
  else if(type==='band')brickHead(f,x,y,w)
  else stoneHead(f,x,y,w,type==='court'?'#977b59':undefined)
}

const paint=['#43483b','#603a2d','#373c3a','#43453e']
const source={
  dawson:'Dawson Place, OS 1899. Panel and brick details inferred from Canal Street.',
  barnabas:'St Barnabas Street, OS 1899 and Google Street View June 2022. Yellow brick with segmental heads beside red work.',
  canal:'POX0110232 and POX0555389. Jericho Study pp.42–43. Window proportions on the lost terraces inferred.',
  nelson:'OS Jericho and Jericho Study pp.43–45. Small leases on the scale of Great Clarendon.',
  victor:'POX0065580, POX0110232 and POX0110234 (1960–70), POX0555389. Brick returns, gauged arches and gable steps.',
  cardigan:'POX0555399 (1967), POX0555407–09, POX0555411. Plain gables, four-pot party stacks and narrow paired doors.',
  cranham:'POX0103973 (1967), POX0203151–52 (1971), Jericho Study p.43. Paired sash boxes, coloured arches and stone shafts.',
  albert:'POX0100519 and POX0100521 (1960–70), Jericho Study p.40. Blind gables, yard mouths and chapel.',
  hart:'Jericho Study p.44. Rendered hip and lead door hoods south of Great Clarendon.',
  gardens:'Jericho Study pp.23,51 and appendix 1, 1876 and 1899. Twenty-four two-room cottages in two lines.',
  allam:'Jericho Study p.41. Yellow brick with red courses.',
  mount:'Jericho Study p.44. Predominantly red brick on the south.',
  clarendon:'Jericho Study pp.43–44. Red brick, stone heads and polychrome work.',
  jericho:'Jericho Study pp.44,51. Small houses before clearance.'
}

// The light in the paired Cranham heads narrows at the very top of
// the sash. Keep the box square, then return the two spandrels to the
// joinery. POX0203151 shows the white capital between the two arches.
function archHead(f,r,rise,ring){
  const quad=mouldings(f,640),rubber=new Color(red),key=new Color('#c59866')
  const shade=new Color('#735344'),jamb=new Color('#aa8a62'),bed=new Color('#86705b')
  for(const k of sides){
    const at=(t,out,z)=>[k*(r+out)*(1-t*t*.53-t*.47),(rise+out)*(1.41*t-.41*t*t),z]
    for(let i=0;i<6;i++){
      const a=i/6,b=(i+1)/6
      const l=at(a,0,.016),u=at(b,0,.016)
      quad(jamb,l,u,[u[0],rise+.063,.016],[l[0],rise+.063,.016])
      quad(shade,l,u,at(b,0,-.113),at(a,0,-.113))
      // Radial joints stop at the bed. The cut underside of each
      // voussoir comes forward of the square return into the sash.
      const p=a+.006,q=b-.006,c=i===2||i===5?key:rubber
      quad(bed,at(a,0,.026),at(b,0,.026),at(b,ring,.026),at(a,ring,.026))
      quad(c,at(p,0,.039),at(q,0,.039),at(q,ring,.039),at(p,ring,.039))
      quad(shade,l,u,at(b,0,.039),at(a,0,.039))
      quad(c,at(p,ring,0),at(q,ring,0),at(q,ring,.039),at(p,ring,.039))
      for(const t of [p,q])quad(shade,at(t,0,.026),at(t,ring,.026),at(t,ring,.039),at(t,0,.039))
    }
  }
}

// White wedge heads, with a shallow return at the skewbacks. The
// gauged heads on the yellow brick leases are red instead.
export function stoneHead(f,x,y,w,colour='#ded2bb'){
  const quad=mouldings(f,640),stone=new Color(colour),shadow=stone.clone().multiplyScalar(.68)
  const foot=w/2+.052,head=foot+.094
  quad(stone,[x-foot,y,.045],[x+foot,y,.045],[x+head,y+.222,.045],[x-head,y+.222,.045])
  quad(shadow,[x-foot,y,.045],[x+foot,y,.045],[x+foot,y,-.018],[x-foot,y,-.018])
  for(const k of sides)quad(shadow,[x+k*foot,y,.045],[x+k*head,y+.222,.045],
    [x+k*head,y+.222,0],[x+k*foot,y,0])
}

function pointedPair(f,id,x,y,height,heads){
  for(const j of sides){
    const u=x+j*.391
    f.opening({id:id+(j<0?'-left':'-right'),kind:'sash',x:u,y,width:.632,height,
      lights:1,rows:2,sill:false})
    heads.push({x:u,y:y+height/2-.183})
  }
  const bottom=y-height/2
  f.box(x,bottom-.062,.031,1.67,.124,.315,stone)
  f.cyl(x,y-.117,.007,.064,.069,height-.174,ash,8)
  const spring=y+height/2-.183
  for(const [dy,h,r,R] of [[-.013,.029,.112,.106],[-.052,.049,.104,.067],
    [-.083,.014,.075,.078],[-.098,.016,.078,.067]])
    f.cyl(x,spring+dy,.007,r,R,h,stone,12)
  f.box(x,spring-.011,.012,.211,.031,.226,stone)
  f.box(x,bottom+.044,.006,.189,.099,.237,stone)
}

function garden(p,rear,model,id,x,hand,w,d,length,ext,wall,last,plant){
  const g=face(p.ground,x,-d,pi)
  if(length){
    // The paved strip starts at the kitchen threshold. The return
    // wall and the small closet stand on the other side of the yard.
    const path=Math.min(length-.31,ext+1.16)
    const track=-hand*(w/2-.91),f=face(p,x,-d,pi)
    flaggedPath(f,track,.013,path,.978,.082,.046)
    if(length>path+1)g.box(track,-.04,(length+path-.18)/2,.829,.142,length-path-.18,'#9d886a')
    yardWall(g,w/2,0,w/2,length,1.53,wall)
    if(last)yardWall(g,-w/2,0,-w/2,length,1.53,wall)
    yardWall(g,-w/2,length,w/2,length,1.6,wall)
    if(length>=9.2){
      const j=hand*(w/2-.772),z=length-.92
      g.box(j,.944,z,1.35,2.54,1.66,wall)
      g.obstacle(j,z,1.35,1.66)
      g.box(j,2.245,z,1.53,.118,1.85,slate,0,0,-.147)
      g.box(j,.984,z-.867,.72,1.89,.082,'#544232')
      g.box(j,2.011,z-.876,.95,.136,.148,ash)
    }
    // The return to the closet needs a clear strip across the yard.
    const end=length-(length>=9.2?2.97:.63),start=ext+.74
    if((plant||end>start+4.45)&&end>start+1.61)border(p.scene,g,hand*.719,(start+end)/2,w-2.071,end-start,plant,hand)
  }
  if(ext){
    const width=Math.min(w/2-.12,2.07),centre=-x+hand*(w-width)/2
    scullery(model,rear,id,centre,hand,width,ext,wall)
  }
}

// Each roof length has a single datum. Steps are taken on a party
// line, so the sill, chimney and kitchen all move with the house.
// Identifiers follow plan order, independent of later renumbering.
export function houses(p,id,count,depth,eaves,tint,style,yards,options={}){
  const {first=1,wings,hip,corner,rake,lease=id,offset=0}=options
  const district=id.split('/')[0],gothic=style==='gothic',small=style==='court',hipped=!!hip
  const wall=material(tint==='#d8c8ad'?'render':'brick',tint),w=p.w/count
  const rise=depth*(gothic?.329:small?.34:.292)
  const spec={
    id:'jericho/'+id,period:1901,wall,depth,eaves,storeys:2,
    source:'OS Jericho 25-inch and OS 1899, Jericho Study app.1. '+source[district],
    inferred:'Subdivision of lost runs, joinery, paint, ridge steps and service wing heights.',
    roof:{type:hipped?'hipped':'pitched',cover:roof,rise},
    gableEnds:corner?[corner]:hipped?[]:undefined
  }
  // The Canal Street kerb cuts diagonally across the rear of the
  // first pair. Only a single door fits the narrow back elevation.
  const {model,front,rear,ends}=rake?mitredRange({...spec,from:p.survey(-p.w/2,0),
    to:p.survey(p.w/2,0),leftBoundary:rake,leftReturn:true}):
    streetRange(spec,p,hipped?()=>hip(p,p.w,depth,eaves,rise):undefined)
  const victor=district==='victor',plots=Array.from({length:count},(_,i)=>frontage(lease,i+offset))
  const redHeads=style==='band'&&!plots[0].head
  const outlets=[],sashHeads=[],doorHeads=[]
  const winWidth=small?.774:style==='picket'?.917:victor?.99:1.077
  const winHeight=small?1.02:victor?1.395:1.481
  const inset=small?.731:style==='picket'?.94:.91
  if(!small)front.course({y:.067,z:.01,height:.465,depth:.067,material:dark})
  if(redHeads||gothic){
    const course=material('brick',tint==='#bc9e6d'?red:stock)
    front.course({y:2.763,height:.143,depth:.046,material:course})
    if(redHeads)for(const y of [.55,eaves-.424]){
      front.course({y,height:.132,depth:.065,material:course})
      front.course({y:y-.101,height:.068,depth:.043,material:blue})
    }
  }
  for(let i=0;i<count;i++){
    const x=(i+.5)*w-p.w/2,hand=first*(i%2?-1:1),name='plot-'+(i+1)
    const detail=plots[i],dressing=detail.head??style
    const from=x-w/2,to=x+w/2
    const band=(y,h,tint,out)=>front.course({from,to,y,z:.01,height:h,depth:out,material:material('brick',tint)})
    if(detail.coat)front.course({from,to,y:eaves/2+.148,height:eaves-.296,z:.003,depth:.02,
      material:material('render',detail.coat)})
    if(detail.band==='thin'){
      for(const y of [1.46,2.826,eaves-1.37])band(y,.076,tint===stock||tint==='#bc9e6d'?red:stock,.022)
    }else if(detail.band==='line'){
      band(2.711,.073,blue,.035)
      band(2.793,.074,dark,.054)
    }else if(detail.band==='diaper'){
      brickPanel(front,{width:w,rows:3,pattern:['BbR','RbB'],
        palette:{b:blue,r:stock},positions:[{x,y:2.632}]})
    }
    const door=x+hand*(w/2-inset),room=x-hand*w*(small?.193:gothic?.154:.165)
    const length=Array.isArray(yards)?yards[i]:yards
    const ext=wings?wings[i]:length>4.9?Math.min(length-1.71,depth*.433):0
    const width=small?.784:style==='picket'?.864:.915
    const step=gradedSill(front,door,width+.22,small?.124:.158)
    const pointed=gothic||dressing==='rake'
    const fanHeight=pointed?.565:small?0:.305,top=(small?1.91:2.06)+fanHeight
    model.part(name,{kind:'house',x,y:eaves/2,width:w,height:eaves,window:room,door})
    front.door({id:name+'-entry',x:door,width,z:pointed?-.104:-.066,sill:step,height:top-fanHeight-step,
      kind:small?'boarded':'panelled',paint:small?'#544335':paint[(i+offset+count+1)%4],
      trim:small?'#9c8364':trim,fanlight:small?undefined:'square',fanHeight})
    doorstep(front,door,step,width,-hand,!!detail.coat||dressing==='wedge')
    if(pointed)doorHeads.push({x:door,y:top-.483})
    else head(front,door,top,width,detail.ground??dressing)
    if(!small&&!gothic&&!(corner&&i===0||options.display===i))
      airBrick(front,room,gradedSill(front,room,.23,.194))
    if(gothic){
      pointedPair(front,name+'-parlour',room,1.484,1.61,sashHeads)
      pointedPair(front,name+'-chamber',room,eaves-1.379,1.521,sashHeads)
    }else{
      const panes=detail.lights??(small||victor||style==='six'?3:2)
      const h=detail.height??winHeight
      if(detail.landing){
        const y=eaves-1.231,width=detail.landing
        front.opening({id:name+'-landing',kind:'sash',x:door,y,width,height:h-.123,
          lights:width<.7?1:panes,rows:detail.rows,sill:stone})
        head(front,door,y+(h-.123)/2,width,dressing)
      }
      for(const [level,y,height] of [['parlour',small?1.289:1.446,h],['chamber',eaves-1.231,h-.123]]){
        const shop=level==='parlour'&&(corner&&i===0||options.display===i)
        const width=shop?w*.517:detail.room??winWidth
        front.opening({id:name+'-'+level,kind:shop?'fixed':'sash',x:room,y,width,height,
          lights:shop?4:panes,rows:shop?3:detail.rows??4,sill:stone})
        head(front,room,y+height/2,width,shop?'band':level==='parlour'?detail.ground??dressing:dressing)
        if(detail.jambs)for(const k of sides)brickPanel(front,{
          width:.111,rows:Math.floor(height/.076),pattern:['r'],palette:{r:red},
          positions:[{x:room+k*(width/2+.056),y:y+height/2-Math.floor(height/.076)*.076}]})
        if(shop){
          front.box(room,.412,.048,width+.14,.594,.165,dark)
          front.box(room,2.498,.084,width+.247,.312,.211,dark)
          front.box(room,2.693,.127,width+.324,.092,.329,ash)
        }
      }
    }
    if(!small&&!rake){
      rear.opening({kind:'sash',id:name+'-upper',x:-room,y:eaves-1.317,width:.947,
        height:1.18,lights:2,rows:4,sill:stone})
      rear.door({id:name+'-yard',x:-door,width:.832,height:1.946,sill:gradedSill(rear,-door,1,.1),
        kind:'boarded',paint:'#594437',trim:'#a69577'})
      if(!ext)rear.opening({kind:'casement',id:name+'-kitchen',x:-room,y:1.473,width:.97,height:1.11,lights:2,rows:2})
      garden(p,rear,model,name,x,hand,w,depth,length,ext,wall,i===count-1,options.beds?.[i+offset])
    }
    if(i===0&&hand>0&&!hipped&&!rake)partyStack(p,x-w/2+.31,eaves+rise,-depth/2,false)
    if(hand<0||hipped&&i===count-1){
      const end=i===count-1
      const at=hipped&&end?p.w/2-depth/2:x+w/2-(end?.31:0)
      if((!hipped||Math.abs(at)<p.w/2-depth*.47)&&(!rake||at>0))partyStack(p,at,eaves+rise,-depth/2,!end&&!small)
    }
    if(hand>0&&i<count-1)outlets.push(x+w/2)
  }
  if(doorHeads.length){
    repeatRelief(front,sashHeads,g=>archHead(g,.316,.183,.162))
    repeatRelief(front,doorHeads,g=>archHead(g,.458,.483,.177))
  }
  if(!outlets.length)outlets.push(-p.w/2+.135)
  gutter(front,eaves,-p.w/2,p.w/2,outlets)
  gutter(rear,eaves,-rear.w/2,rear.w/2,rake?[rear.w/2-.17]:outlets.map(x=>-x))
  if(rake){
    const end=ends[-1]
    gutter(end,eaves,-end.w/2,end.w/2,[-end.w/2+.23])
    rear.door({id:'yard',x:0,width:.892,sill:gradedSill(rear,0,1),height:1.99,kind:'boarded'})
    rear.opening({id:'landing',kind:'sash',x:0,y:4.22,width:.943,height:1.41,lights:2,rows:2})
    end.opening({id:'canal',kind:'sash',x:1.01,y:4.28,width:.946,height:1.37,lights:2,rows:2})
    stoneHead(end,1.01,4.965,.946)
  }
  if(corner){
    const end=ends[corner]
    end.opening({id:'stair',kind:'sash',x:0,y:eaves-1.288,width:.83,height:1.446,lights:2,rows:4})
    brickHead(end,0,eaves-.565,.83)
    end.opening({id:'display',kind:'fixed',x:1.759,y:1.41,width:2.149,height:1.44,lights:4,rows:3})
    brickHead(end,1.759,2.13,2.149)
    end.box(1.759,.371,.065,2.321,.626,.144,dark)
  }
  return p
}
