import {Color} from 'three'
import {costs} from '../core/inspection.js'
import {material} from '../architecture/materials.js'
import {face,sides,iron,trim} from '../architecture/range.js'
import {mouldings} from '../architecture/nearby.js'
import {stoneTrace,insetContour} from '../architecture/stoneTrace.js'
import {archPath,section} from '../architecture/profiles.js'
import {hoodMould} from '../architecture/hood.js'

// July 2015 afZnOmWtZlju_GmadV32qg, west door and antechapel.
// Contours are the edges of the apertures at the front arris of the
// stonework. Each cut narrows once to its matching line at the glass.
const stone=new Color('#c6ac82'),edge=new Color('#e4d2b0'),shade=new Color('#988060')
const splayStone=new Color('#c7a272'),rebate=new Color('#806846')
const black=new Color(iron)
const cinque=[[1,0],[.956,.26],[.802,.43],[.675,.436],[.759,.53],[.67,.71],
  [.439,.79],[.312,.73],[.32,.849],[.183,.952]]
// In the west glass the cusps project much further into the opening.
const west=[[1,0],[.976,.151],[.899,.253],[.777,.316],[.628,.322],
  [.754,.419],[.772,.53],[.718,.633],[.603,.728],[.47,.758],[.314,.684],
  [.345,.789],[.28,.89],[.164,.968]]
const tre=[[1,0],[.878,.42],[.55,.485],[.565,.656],[.33,.87]]
function light(x,base,y,r,h,pattern=tre){
  const side=k=>pattern.map(([u,v])=>[x+k*r*u,y+h*v])
  return [[x-r,base],...side(-1),[x,y+h],...side(1).reverse(),[x+r,base]]
}

// A narrow arris, a broad diagonal and the much darker straight
// return to the glass. The six upper panels have the same profile as
// the main uprights, even where the cusp turns back on itself.
function tracery(line,outline,cuts,front,glass,bevelWidth){
  line.plane(edge,front,outline,cuts)
  const shoulder=front-Math.min(bevelWidth*1.11,(front-glass)*.62)
  for(const cut of cuts){
    const inner=insetContour(cut,bevelWidth*(cut.length<=4?.29:cut.length<=6?.59:1))
    line.bevel(splayStone,cut,front,inner,shoulder)
    line.bevel(rebate,inner,shoulder,inner,glass)
  }
}

// Three principal lights. The odd middle light reaches further into the
// arch. The little triangles between its shoulders and the outer pair
// are open, as are the two spandrels against the outer arch.
function perpendicular(r,base,spring,rise,transom,large){
  const holes=[],v=t=>spring+rise*t
  const mid=base+(spring-base)*.545
  const toes=transom?mid+r*.016:base
  for(const k of [-1,0,1]){
    const x=k*.663*r,a=r*.318
    const shoulder=large?(k?.024:.214):(k?-.012:.17)
    holes.push(light(x,toes,v(shoulder),a,.293*rise,large?west:tre))
    if(transom)holes.push(light(x,base,mid-.302*r,a,.28*r,tre))
  }
  const panels=[
    [[.014,.529],[.014,.844],[.081,.869],[.142,.842],[.199,.858],
      [.269,.817],[.305,.76],[.305,.435],[.197,.462],[.117,.498]],
    [[.354,.311],[.354,.66],[.412,.726],[.462,.693],[.496,.637],
      [.536,.648],[.645,.551],[.645,.335],[.51,.296]],
    [[.687,.346],[.687,.5],[.762,.467],[.843,.368],[.903,.219],[.839,.271]],
    [[.354,.149],[.354,.261],[.435,.253],[.394,.191]],
    [[.901,.215],[.969,.16],[.978,.11]]
  ]
  if(large)holes.push([[-.134,.911],[0,.958],[.134,.911],[0,.868]].map(([u,t])=>[r*u,v(t)]))
  for(const k of sides)for(const panel of panels)
    holes.push(panel.map(([u,t])=>[r*k*u,v(t)]))
  return holes
}

function paired(r,b,s,h){
  const cuts=[]
  for(const k of sides){
    cuts.push(light(k*.497*r,b,s-.095*h,.473*r,.476*h,cinque))
    cuts.push([[.023,.197],[.023,.81],[.205,.844],[.425,.71],[.425,.426]].map(([u,v])=>[k*u*r,s+h*v]))
    cuts.push([[.503,.464],[.503,.668],[.717,.489],[.74,.345]].map(([u,v])=>[k*u*r,s+h*v]))
  }
  return cuts
}

export function gothicWindow(f,id,x,bottom,width,height,kind,atlas){
  if(costs)f=costs.part(f,id)
  const large=kind==='west',bells=kind==='bells',pair=kind==='hall'||kind==='vent'
  const r=width/2,top=bottom+height,rise=r*(large?1.056:pair?.91:1.14),spring=top-rise
  const quad=mouldings(face(f,x,0)),line=stoneTrace(quad),{plane,bevel}=line
  const d=Math.min(.165,r*.112),t=Math.min(.206,r*.114),z=-Math.min(.416,r*.123+.201)
  function arch(inset){
    const a=r-inset
    return [[-a,bottom+inset],...archPath(0,spring,a,rise-inset,true,large?12:7),[a,bottom+inset]]
  }
  const mouth=arch(0),arris=arch(t),step=arch(t*.42)
  for(const k of sides){
    const points=mouth.slice(1,-1).filter(([u])=>u*k>=0)
    plane(new Color(atlas?'#a8906d':'#a58e69'),0,[...points,[k*r,top]])
  }
  if(large||kind==='flank'){
    bevel(edge,mouth,0,step,-d*.31)
    bevel(shade,step,-d*.31,arch(t*.48),-d*.53)
    bevel(stone,arch(t*.48),-d*.53,arris,-d)
  }else{
    bevel(edge,mouth,0,step,-d*.27)
    bevel(stone,step,-d*.27,arris,-d)
  }
  const w=r-t,h=rise-t,b=bottom+t+w*.034
  const holes=pair?paired(w,b,spring,h):perpendicular(w,b,spring,h,kind==='flank'||kind==='end'||bells,large)
  tracery(line,arris,holes,-d,z,Math.min(.119,w*(pair?.06:.039)))

  const n=pair?2:3,glaze=z-.01
  f.opening({id,x,y:bottom+height/2,width,height,lights:n,kind:'tracery',rise,rows:Math.round(height/.465)},item=>{
    if(atlas){
      atlas.add(f,arris.map(([u,v])=>[u+x,v]),x,bottom,width,height,large?'west':'choir',undefined,glaze)
    }else if(kind==='hall'){
      const sheet={...item,kind:'square',width:2*w,lights:1,rows:14,bars:0,rise:0,sill:false,record:f.describe&&item}
      f.box(x,item.y,glaze+.119,2*w,height,.06,{window:sheet})
      for(let j=1;j<=5;j++){
        const y=b+(spring-b)*j/6
        quad(black,[-w,y-.022,z],[w,y-.022,z],[w,y+.022,z],[-w,y+.022,z])
      }
    }else{
      plane(black,glaze,arris)
      const low=bells?b+(spring-b)*.545:b
      if(bells){
        // The lower register has blind panels punctuated by square vents.
        f.box(x,(b+low)/2,glaze+.012,2*w,low-b,.024,'#aa916a')
        for(const k of [-1,0,1])for(const y of [b+.46,(b+low)/2,low-.61])
          f.box(x+k*w*.663,y,glaze+.034,.225,.225,.022,{ornament:iron})
      }
      const count=bells?5:8,step=(spring-low)/count
      for(let i=0;i<count;i++)f.box(x,low+(i+.47)*step,glaze+.084,w*2,step*.42,.095,'#675e50',0,0,.34)
    }
  })
  if(large){
    // The lower iron ties pick out alternate courses of rectangular
    // leaded quarries, without laying a second grid over the picture.
    for(let j=18;j<33;j+=3){
      const y=top-height*j/34
      quad(black,[-w,y-.023,z],[w,y-.023,z],[w,y+.023,z],[-w,y+.023,z])
    }
  }else if(atlas){
    const bars=6,rows=Math.round((spring-b)/.56)
    const a=glaze+.028
    for(let j=1;j<=rows;j++){
      const v=b+(spring-b)*j/rows,t=j%4?.013:.029
      quad(black,[-w,v-t,a],[w,v-t,a],[w,v+t,a],[-w,v+t,a])
    }
    for(let i=1;i<bars;i++)if(i%(bars/3)){
      const u=w*(2*i/bars-1)
      quad(black,[u-.011,b,a],[u+.011,b,a],[u+.011,spring,a],[u-.011,spring,a])
    }
  }
  // Use the same sampled arch for the drip mould as for the wall cut.
  if(large)hoodMould(f,{x,spring,radius:r+.085,rise:rise+.085,pointed:true,thickness:.175})
  else section(mouth.slice(1,-1),[[.018,-.006],[.018,.13],[.079,.145],[.144,-.006]],
    (a,b,c,d)=>quad(edge,a,b,c,d))
  for(const k of sides)f.box(x+k*(r+.09),spring,.104,.176,.134,.253,trim)
  f.box(x,bottom-.057,.049,width+.32,.146,.325,trim)
}

// High Street, i8rQof6aMyml59CoGfMTrQ and XSlDLxYqBJhuRuNnCeCkQQ.
// The cut continues behind the square label and the inner cusped plate.
// The small cuts either side of each cusp let the glazing show through.
export function squareLight(f,id,x,y,width,height,n,style){
  if(costs)f=costs.part(f,id)
  const quad=mouldings(face(f,x,0),250),line=stoneTrace(quad)
  const top=y+height/2,low=y-height/2,r=width/2
  const blind=style==='blind'||style==='blocked',stair=style==='blocked'
  const slim=style==='oriel',d=slim?.098:.246
  const step=slim?.042:.114
  const frame=t=>[[-r+t,low+t],[-r+t,top-t],[r-t,top-t],[r-t,low+t]]
  const faceLine=frame(step)
  line.bevel(edge,frame(0),0,frame(.46*step),-.19*d)
  line.bevel(shade,frame(step*.46),-.19*d,frame(step*.47),-.36*d)
  line.bevel(stone,frame(.47*step),-.36*d,faceLine,-.59*d)
  const span=(width-2*step)/n,a=span/2-(slim?.014:.017),h=Math.min(.46,a*1.34)
  const holes=[]
  for(let i=0;i<n;i++){
    const u=span*(i+.5-n/2),v=top-step-.04
    if(stair)holes.push([[u-a,low+step+.04],...archPath(u,v-.37,a,.37,true,4),[u+a,low+step+.04]])
    else holes.push(light(u,low+step+.034,v-h,a,h,slim?tre:cinque))
    if(a>.207&&!stair)for(const k of sides)
      holes.push([[u+k*a*.51,v+.006],[u+k*a,v+.006],[u+k*a,v-h*.379],[u+k*a*.828,v-h*.135]])
  }
  tracery(line,faceLine,holes,-.59*d,-d,slim?.032:.055)
  const sheetHeight=height-.68*step
  const rows=style==='grille'?6:style==='upper'?2:4
  if(blind){
    f.part(id,{x,y,width,height,kind:'blocked',lights:n})
    f.cut(x,y,width,height)
    f.box(x,y,-d-.024,width,height,.045,material('ashlar','#dfcfb1'))
  }else f.opening({id,x,y,width,height,lights:n,kind:'tracery',rise:h,rows,bars:0},item=>{
    // Centre the lead grid on each stone light. Keep the narrow iron
    // bars clear of the bevel and line up the horizontal divisions.
    const sheet={...item,kind:'square',width:width-.68*step,height:sheetHeight,rise:0,
      lights:n,rows,bars:0,sill:false,record:f.describe&&item}
    f.box(x,y,-d+.101,sheet.width,sheet.height,.06,{window:sheet})
  })
  if(style==='grille'||style==='upper'){
    const z=-d+.012
    for(let j=1;j<rows;j++){
      const v=y+sheetHeight*(j/rows-.5),a=r-step
      quad(black,[-a,v-.018,z],[a,v-.018,z],[a,v+.018,z],[-a,v+.018,z])
    }
    if(style==='grille')for(let i=0;i<n;i++){
      const u=span*(i+.5-n/2),b=low+step,t=top-h*.51-step
      quad(black,[u-.014,b,z],[u+.014,b,z],[u+.014,t,z],[u-.014,t,z])
    }
  }
  if(slim)return
  const spanX=r+.081
  hoodMould(f,{x,spring:top+.059,radius:spanX,drop:.423,thickness:.091})
  for(const k of sides)f.box(x+k*spanX,top-.354,.085,.157,.068,.207,{ornament:trim})
  if(!stair)f.box(x,low-.024,.038,width+.126,.097,.241,trim,0,0,.195)
}

// Low-relief mask under a string. The two swept bands share their
// corners so the brow, hollow cheeks and muzzle read at street level.
export function carvedStop(f,x,y,z,i){
  const quad=mouldings(f),ring=(w,h,d,dy)=>[
    [x-w,y+h+dy,z+d],[x+w,y+h+dy,z+d],[x+w*.72,y-h+dy,z+d],[x-w*.72,y-h+dy,z+d]]
  const back=ring(.211,.172,-.179,0),brow=ring(.192,.137,.096,.019),chin=ring(.113,.098,.159,-.041)
  for(let j=0;j<4;j++){
    const k=(j+1)%4
    quad(stone,back[j],back[k],brow[k],brow[j])
    quad(edge,brow[j],brow[k],chin[k],chin[j])
  }
  const tip=[x,y-.039,z+(i%3?.242:.303)]
  for(let j=0;j<4;j++)quad(j%2?shade:stone,chin[j],chin[(j+1)%4],tip)
  for(const k of sides){
    const ear=[x+k*(i%2?.197:.115),y+.184,z+.155]
    quad(edge,brow[k>0?1:0],ear,chin[k>0?1:0])
    quad(stone,tip,ear,[x,y+.097,z+.121])
  }
}

// A pierced trefoil arcade, open to the sky between the belfry spires.
export function towerScreen(f,x){
  const {plane,bevel}=stoneTrace(mouldings(face(f,x,.23),320))
  const sill=34.024,top=35.14
  const frame=[[-1.669,sill],[-1.669,top],[1.669,top],[1.669,sill]]
  const openings=Array.from({length:6},(_,i)=>light((i-2.5)*.537,sill+.062,34.729,.197,.293))
  plane(edge,0,frame,openings)
  plane(stone,-.225,frame,openings)
  for(const cut of openings)bevel(stone,cut,0,cut,-.225)
}
