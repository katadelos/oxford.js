import {Color} from 'three'
import {facingDepth} from '../../core/facade.js'
import {hippedRange,hip} from '../../architecture/hipped.js'
import {hoodMould} from '../../architecture/hood.js'
import {profile,course} from '../../architecture/geometry/moulding.js'
import {section,archPath} from '../../architecture/profiles.js'
import {mouldings} from '../../architecture/nearby.js'
import {stoneTrace} from '../../architecture/stoneTrace.js'
import {wallingfordRoads} from '../../survey/wallingford.js'
import {mitres} from '../../survey/streetProfile.js'
import {streetHouse,sash,slateRoof} from '../../architecture/streetHouse.js'
import {streetRange,projection,gateTower} from '../../architecture/stoneRange.js'
import {column,shaft} from '../../architecture/classical/orders.js'
import {entablature,pediment} from '../../architecture/classical/portico.js'
import {flatArch} from '../../architecture/masonry/brickwork.js'
import {stoneBed} from '../../architecture/masonry/jointedStone.js'
import {gableFace,crossGable} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {run,face,pitch,stack,pi,brick,slate,trim,iron,brickHead} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {parcel,gravel,path} from '../../landscape/cover.js'

// OS 25 inch SU6089, c.1905. Front endpoints and changes of depth
// follow the hatched print. EA DSM minus DTM checks surviving roof groups.
// Colours, use of unlabelled shops, bay divisions and rear lights inferred.
const tile='#885240',wash='#e2d6c1',buff='#b79873',red='#994f40',lime='#e9decb'
const source='OS 25-inch SU6089, EA composite DSM and DTM'
const inferred='Party lines, sash and door positions, shop fittings, roof breaks and colours'
const finish=c=>material(c===wash||c===lime?'render':'brick',c)
const green='#314a40',wine='#672e29',blue='#2a3847'

// Google Street View, August 2025. Use the surviving structure for
// joinery and returns. Paint, section depths and rear lights inferred.
const street=', Google Street View 2025-08'
const dark='#372f29',ivory='#e7dfcc'
function cornice(f,x,y,width,colour,reach=.25){
  const lip=profile(-.02,0,.004).projection(reach-.12).astragal(.014)
    .cavetto(.061,.056).projection(.049).drip(.03,.013).fillet(.053).weather(.07,.026)
  course(f,new Color(colour),[[x-width/2,y,0],[x+width/2,y,0]],lip.points)
}

function casing(f,x,bottom,width,top,colour,rise=0){
  const a=width/2,draw=mouldings(f),paint=new Color(colour)
  const head=rise?archPath(x,top,a,rise,false,10):[[x-a,top],[x+a,top]]
  section(bottom===top?head:[[x-a,bottom],...head,[x+a,bottom]],
    [[0,-.018],[0,.064],[.024,.079],[.036,.069],[.071,.069],[.087,.094],[.11,.094],[.11,-.018]],
    (a,b,c,d)=>draw(paint,a,b,c,d))
}

// Gable cheeks stop inside the main pitch. The casement sits in a
// cut face forward of the tiles, with the verge carried past the jambs.
function attic(b,f,id,x,y,w,h,rise,depth,z=0){
  const g=face(f,x,z),wall=finish(lime)
  const front=projection(b,id,g,{width:w,base:y,top:y+h,depth,wall})
  front.opening({id:'casement',kind:'casement',x:0,y:y+h/2,width:w-.36,height:h-.26,lights:w>2?4:2,rows:2})
  pitch(face(g,0,-depth/2+.07,pi/2),0,y+h,0,depth+.14,w,rise,tile,wall,[-1])
  for(const k of [-1,1])g.beam(k*w/2,y+h,.16,0,y+h+rise,.16,.105,ivory)
}

// NHLE 1284711. POX0106739 gives paired windows beneath each gable
// and a sash over the arch before the painted hotel board. Street View
// xEwwSyfHicaVskNv1qxC7g and 9766.9,17005.7 show the jetty soffit.
function george(){
  const s=run(9763.8,17006.2,9786.4,17005.5)
  const wall=finish(wash),depth=6.1,eaves=6.37
  const spec={id:'wallingford/george',source:source+', NHLE 1284711, POX0106739'+street,period:1905,
    inferred:'Jetty projection, gate width, dormer height and joinery',width:s.w,depth,eaves,wall,roof:{rise:3.32,cover:tile}}
  const b=building(s,spec)
  const base=3.28
  b.part('passage',{kind:'passage',x:0,y:base/2,width:3.3,height:base})
  const f=projection(b,'street',face(s,0,.69),{width:s.w,base,top:eaves,wall,depth:depth+.69})
  const r=b.elevation('court',face(s,0,-depth,pi),{base})
  pitch(s,0,eaves,-depth/2,s.w,depth,spec.roof.rise,tile,wall)
  const draw=mouldings(f),render=new Color(wash)
  const throat=[...archPath(0,2.78,1.65,.435,false),[1.65,base],[-1.65,base]]
  const trace=stoneTrace(draw)
  trace.plane(render,0,throat)
  trace.bevel(render,throat,0,throat,-.73)
  trace.plane(render,-.73,throat)
  casing(f,0,2.78,3.3,2.78,dark,.435)
  for(const k of [-1,1]){
    const width=s.w/2-1.65,centre=k*(1.65+width/2)
    const pier=projection(b,'pier-'+k,face(s,centre,0),{width,base:-1.1,top:base,depth,wall})
    s.block(centre,-depth/2,width,depth)
    crossGable(f,'gable-'+k,{x:centre,width,eaves,rise:3.32,depth:3.79,wall,cover:tile,coping:ivory})
    pier.course({y:.04,height:.48,z:.016,depth:.09,material:dark})
    cornice(f,centre,base,width,ivory,.2)
    for(let i=-6;i<=6;i++)f.box(centre+i*.72,base-.07,-.31,.125,.14,.79,dark)
    s.box(k*1.68,1.4,.055,.16,2.8,.2,dark)
    for(const u of [4.2,8.43]){
      pier.opening({...sash,id:'lower-'+k*u,x:k*u-centre,y:1.78,width:k<0&&u>8?2.75:1.45,height:1.92,lights:4})
    }
    for(let i=0;i<12;i++)s.box(k*1.62,2.55,-.2-i*.13,.08,.76,.065,'#483426')
    s.box(k*1.62,1.08,-.92,.09,2.16,1.6,'#483426')
  }
  // The blade sign hangs above the pavement, clear of the coach opening.
  s.box(-6.21,6.23,1.69,.085,.105,2.39,'#3a342c')
  s.box(-6.21,5.34,1.94,.09,1.41,1.73,dark)
  for(const z of [1.37,2.51])s.box(-6.21,6.1,z,.069,.29,.069,iron)
  s.beam(-6.21,6.85,.69,-6.21,6.23,2.17,.059,iron)
  for(const k of [-1,1])s.sign('GEORGE HOTEL',-6.21+k*.049,5.34,1.94,1.65,1.32,green,'#ebd094',k*pi/2)
  for(const x of [-8.43,-4.2,0,4.2,8.43]){
    for(const side of [f,r])side.opening({...sash,id:'upper-'+x,x,y:4.94,width:1.55,height:1.79,lights:4})
    casing(f,x,4.045,1.55,5.835,dark)
  }
  attic(b,f,'loft',0,6.17,2.24,1.42,.83,3.04,.07)
  stack(s,10.45,8.8,-3,5,brick)
  path([[9775,17008],[9775,16981],[9781,16972]],3,gravel)
}

// Picture Oxon POX0106739 (1900–10) looks west along the north side.
// The lower left window of the annexe has a broad shop-like surround.
// NHLE 1284711 records the two attic lights and the wider ground sash.
function annexe(){
  const {model,front:f,rear:r}=streetRange({id:'wallingford/george-east',period:1905,
    source:source+', POX0106739, NHLE 1284711'+street,inferred:'Door colour, attic cheeks and court elevation',
    from:[9786.4,17005.5],to:[9796,17004.8],depth:8.7,eaves:5.94,
    wall:finish(lime),roof:{rise:3.3,cover:tile}})
  for(const x of [-3.21,.64,3.35]){
    f.opening({...sash,id:'chamber-'+x,x,y:4.38,width:1.24,height:1.83,lights:4})
    r.opening({...sash,id:'yard-'+x,x,y:4.36,width:1.14,height:1.54})
    if(x<0)continue
    f.opening({...sash,id:'lower-'+x,x,y:1.54,width:1.28,height:1.97,lights:4})
    for(const k of [-1,1]){
      f.box(x+k*.99,1.54,.08,.59,2.04,.11,green)
      for(const y of [1.06,2.02])f.box(x+k*.99,y,.148,.46,.8,.04,'#425347')
    }
    attic(model,f,'roof-'+x,x,5.84,1.58,1.36,.75,2.91)
  }
  f.door({id:'door',x:-1.36,width:1.06,height:2.51,kind:'panelled',paint:green})
  f.opening({...sash,id:'saloon',x:-3.34,y:1.54,width:2.44,height:2.05,lights:7})
  casing(f,-3.34,.515,2.44,2.565,green)
  cornice(f,-2.76,2.74,3.99,green,.39)
  f.course({y:3.17,height:.095,z:.04,depth:.137,material:dark})
  stack(f,4.1,8.91,-4.3,4,brick)
}

// Nos 17–19, NHLE 1048494. Three timber houses with the centre
// jetty lifted above its neighbours. Retain the cellar light below
// the 24-pane shop window. Later door and sash replacements conjectural.
function jetties(){
  const s=run(9829.3,17010,9811,17010.5),wall=finish(wash)
  const b=building(s,{id:'wallingford/high/17-19',period:1905,source:source+', NHLE 1048494'+street,
    inferred:'Widths of tenements, door colours and jetty depths',width:s.w,depth:9,
    eaves:5.85,wall,roof:{rise:3.15,cover:tile}})
  s.block(0,-4.5,s.w,9)
  pitch(s,0,5.85,-4.26,s.w,9.48,3.15,tile,wall)
  stack(s,-8.39,8.82,-4.24,4,brick)
  for(const [i,x,h,z,paint] of [[0,-6.1,2.86,.35,wine],[1,0,3.27,.51,green],[2,6.1,2.78,.29,blue]]){
    const f=projection(b,'lower-'+i,face(s,x,0),{width:s.w/3,base:-1,top:h,depth:9,wall})
    const u=projection(b,'upper-'+i,face(s,x,z),{width:s.w/3,base:h,top:5.85,depth:9+z,wall})
    cornice(u,0,h,s.w/3,ivory,.16)
    u.opening({...sash,id:'chamber',x:i===0?-.76:.41,y:h+1.31,width:1.39,height:1.76})
    for(const dx of [-2.62,-1.53,1.53,2.62])u.box(dx,h-.12,-z/2,.13,.18,z+.11,'#674735')
    const door=i===0?1.88:-2.03
    f.door({id:'entry',x:door,width:1.09,height:2.36,kind:'panelled',paint})
    if(i<2)for(let j=0;j<2;j++)f.box(door,.056+j*.107,.31-j*.14,1.48,.117,.66-j*.28,'#ada598')
    if(i===1){
      f.opening({id:'display',kind:'fixed',x:.65,y:1.76,width:3.14,height:1.95,lights:6,rows:4})
      f.opening({id:'cellar',kind:'square',x:.61,y:.34,width:1.61,height:.42,lights:4,bars:0})
      for(const k of [-1,1]){
        f.box(.65+k*1.72,1.71,.135,.21,2.27,.26,trim)
        for(const y of [.62,2.79])f.box(.65+k*1.72,y,.15,.36,.16,.33,trim)
      }
      cornice(f,.65,2.88,3.99,green,.37)
    }else f.opening({...sash,id:'parlour',x:i===0?-.84:.51,y:1.56,width:1.56,height:1.74,
      lights:i===0?2:3,rows:i===0?2:4})
  }
  const r=b.elevation('yard',face(s,0,-9,pi))
  for(const x of [-6,0,6])r.opening({...sash,id:'rear-'+x,x,y:4.32,width:1.15,height:1.43})
}

function rubbedHeads(f,xs,y,width,field){
  flatArch(f,{width,positions:xs.map(x=>({x,y})),field,brick:'#964d34'})
}

// Left to right from the street. Keep the exposed passage alongside
// the bank, the gap at the Priory and both returns of the George court.
// NHLE 1284755. The Lamb turns from a Georgian coaching arch into
// the jettied Castle Street range. The OS leaves a narrow open way
// between the two long wings, aligned with the carriage entrance.
function lamb(){
  const s=run(9731.5,17007.4,9743.3,17006.87),depth=10.9,eaves=9.43,wall=finish('#998677')
  const data={period:1911,source:source+', NHLE 1284755'+street,inferred:'Coach arch span, sign, party line to No.82 and rear windows'}
  const b=building(s,{...data,id:'wallingford/lamb',width:s.w,depth,eaves,wall,roof:{rise:3.18,cover:tile}})
  const [f,r]=gateTower(b,s,{depth,eaves,radius:1.41,spring:2.55,rise:.78,wall})
  pitch(s,0,eaves,-depth/2,s.w,depth,3.18,tile,wall)
  const side=projection(b,'castle-street',face(s,-s.w/2-.21,-depth/2,-pi/2),
    {width:depth,base:-.9,top:eaves,depth:.23,wall:finish(red)})
  for(const x of [-3.75,-.82,2.17]){
    for(const [y,height] of [[1.7,1.81],[4.91,1.82],[7.87,1.41]]){
      side.opening({...sash,id:'return-'+x+'-'+y,x,y,height,width:1.24,rows:y>7?3:4})
      rubbedHeads(side,[x],y+height/2,1.24,red)
    }
  }
  side.box(0,3.64,.079,depth,.21,.23,trim)
  const ground=b.elevation('tap',s,{base:-1.12,top:3.36})
  for(const x of [-4.67,-2.54,0,2.54,4.67]){
    for(const [y,height] of [[1.7,1.86],[4.94,1.91],[7.89,1.42]]){
      if(!x&&y<2)continue
      const a=y<2?ground:f,head=y+height/2
      a.opening({...sash,id:'light-'+x+'-'+y,x,y,width:1.23,height,rows:y>7?3:4})
      if(y<2)brickHead(a,x,head,1.25)
      else rubbedHeads(a,[x],head,1.23,wall.tint)
      a.box(x,head+.16,.073,.19,.38,.16,trim)
    }
    r.opening({...sash,id:'chamber-'+x,x,y:5.05,width:1.16,height:1.74})
  }
  for(const k of [-1,1]){
    stack(s,k*5.04,12.23,-5.45,4,brick)
    s.box(k*3.7,.19,.043,4.32,.51,.15,'#c1b59d')
  }
  cornice(s,0,3.54,s.w,dark,.19)
  s.box(0,3.32,.19,.35,.52,.36,trim)
  s.sign('THE LAMB INN',0,6.43,.078,5.29,.49,wine,'#f4d795')
  entablature(s,{y:9.04,width:s.w,height:.39,depth:.14,colour:dark,dentils:.312})
  const {front:a}=streetRange({...data,id:'wallingford/lamb-east',from:[9743.3,17006.87],
    to:[9747,17006.7],eaves:9.65,depth:7.4,wall:finish(red),roof:{rise:1.3,cover:slate}})
  for(const y of [1.69,4.94,7.91]){
    for(const x of [-.92,0,.92])a.opening({...sash,id:'triplet-'+x+'-'+y,x,y,width:x?.61:1.11,
      height:y>7?1.48:1.81,lights:x?2:3,rows:y>7?3:4})
    a.box(0,y+1.55,.064,a.w,.18,.21,red)
  }
  a.box(0,9.84,0,a.w,.75,.33,red)
  cornice(a,0,9.32,a.w,ivory)
  const wing=run(9733.9,16967.2,9733.1,16995.97)
  const {front:g,model:wingModel}=streetRange({...data,id:'wallingford/lamb-court',depth:3.24,eaves:5.81,
    wall:finish(wash),roof:{rise:1.67,cover:tile}},wing)
  const j=projection(wingModel,'jetty',face(wing,0,.39),
    {width:wing.w,base:2.78,top:5.81,wall:finish(lime),depth:.41})
  j.box(0,2.87,.01,j.w,.17,.22,'#5b3a2e')
  for(const [i,x] of [-12.6,-9.13,-5.71,-2,1.74,5.25,8.64,12.04].entries()){
    const mullion=i===1||i===4||i===5
    j.opening({kind:mullion?'casement':'sash',id:'bed-'+i,x,y:4.28,width:mullion?2.47:1.57,
      height:mullion?1.24:1.66,lights:i===0?3:4,rows:4})
    if(i>=6)g.bay({id:'angled-'+i,x,y:1.47,width:2.93,projection:.59,frontWidth:1.92,
      lights:2,height:1.49,base:.14,top:2.51,surround:trim,columns:2})
    else if(i===2||i===5)g.door({id:'yard-'+i,x,width:1.16,height:2.28,kind:'boarded',paint:wine})
    else g.opening({kind:'casement',id:'bar-'+i,x,y:1.55,width:i===3?2.88:2.13,height:1.37,lights:i===3?5:3})
  }
  for(const x of [-5.71,5.25]){
    const plane=face(wing,x,.65)
    gableFace(plane,{width:4.36,base:5.74,eaves:5.8,rise:2.38,wall:finish(wash)})
    for(const k of [-1,1])j.box(x+k*1.14,6.96,-1.36,3.43,.14,3.48,tile,0,-k*.84)
    const attic=j.elevation('gable-'+x,plane,{width:4.36,base:5.74,top:8.18})
    attic.opening({kind:'casement',id:'loft',x:0,y:6.37,width:1.86,height:.89,lights:4})
  }
  path([[9737.54,17011],[9737.13,16996],[9738,16974]],2.32,gravel)
}

// POX0119867, Taunt 1911, looking east to the George. NHLE 1368919:
// five bays and a narrower grey brick addition under separate parapets.
// Reconstruct the arched lights before the banking hall was refitted.
function highBank(){
  const dress='#d6c5a8'
  for(const [east,from,to,d,h] of [
    [false,[9747,17006.7],[9758.7,17006.25],7.4,10.76],
    [true,[9758.7,17006.25],[9763.8,17006.2],9.8,10.13]]){
    const {front:f,rear:r}=streetRange({id:'wallingford/bank/'+(east?'extension':'hall'),
      period:1911,source:source+', NHLE 1368919, POX0119867'+street,inferred:'Glazing bars, paint and lettering',
      from,to,depth:d,eaves:h,wall:finish(east?'#918579':red),roof:{rise:1.19,cover:slate}})
    const n=east?3:6,p=f.w/n
    f.course({y:.055,height:.95,z:.065,depth:.26,material:'#9e9181'})
    // POX0119867 shows four lights between doors. Carry the deep
    // rustication up to the spring, with three splayed stones at each crown
    // (Street View 9757.2,17006.7 looking west and 9766.9 looking back).
    const spring=2.66,blocks=stoneBed(f,{arris:.013}),stone=new Color(dress)
    for(let j=0;j<6;j++)f.course({y:.53+(j+.5)*.355,height:.328,z:.063,depth:.198,material:dress})
    for(let j=0;j<n;j++){
      const x=p*(j+.5)-f.w/2,door=!j||(!east&&j===5),w=east?1.21:1.39,r=w/2
      if(door){
        f.door({id:'door-'+j,x,width:w,sill:.12,height:spring-.12,paint:green,fanlight:'round',fanHeight:r})
      }else{
        const height=spring+r-.81
        f.opening({id:'arcade-'+j,kind:'fan',x,y:.81+height/2,width:w,height,
          lights:2,rows:2,trim:dark})
        cornice(f,x,.595,w+.19,ivory,.26)
      }
      if(door)for(const k of [-1,1])f.box(x+k*(r+.048),1.33,.048,.099,2.66,.134,dress)
      const arc=archPath(x,spring,r,r,false,12)
      blocks.block([...arc,[x+p/2,spring],[x+p/2,3.93],[x-p/2,3.93],[x-p/2,spring]],.146,.16,stone,0)
      for(let i=-1;i<=1;i++){
        const a=i-.48,b=i+.48
        blocks.block([[x+a*.159,spring+r-.041],[x+b*.159,spring+r-.041],
          [x+b*.31,3.635],[x+a*.31,3.635]],i?.214:.248,.14,new Color(ivory))
      }
    }
    cornice(f,0,3.96,f.w,ivory,.36)
    if(!east)f.sign('LONDON COUNTY AND WESTMINSTER BANK',0,3.807,.171,11.56,.29,dress,'#443932')
    for(const [y,height,rows] of [[5.65,1.94,4],[8.72,1.43,3]]){
      for(const x of east?[-1.14,0,1.14]:[-4.62,-2.31,0,2.31,4.62]){
        const width=east?(x===0?1.26:.81):1.44
        f.opening({...sash,id:'sash-'+y+'-'+x,x,y,width,height,rows,lights:width<1?2:3})
        if(!east)rubbedHeads(f,[x],y+height/2,width,red)
      }
      for(const x of east?[-1.54,1.54]:[-4.55,-2.27,0,2.27,4.55])
        r.opening({...sash,id:'court-'+y+'-'+x,x,y,width:1.16,height,rows})
    }
    if(east){
      f.box(0,7.27,.034,f.w,.21,.09,red)
      for(const y of [6.62,9.435])rubbedHeads(f,[0],y,3.31,'#918579')
    }
    f.box(0,h+.29,0,f.w,.89,.38,east?'#918579':red)
    entablature(f,{width:f.w,y:h-.39,height:.38,depth:.18,colour:east?red:ivory})
    cornice(f,0,h+.68,f.w,east?red:trim)
    stack(f,-f.w/2+.72,h+1,-d/2,4,brick)
  }
}

// NHLE 1284690. The entrance pair between two sets of coupled
// sashes is visible beside the bakery in POX0424482 (1987–89).
function bakeryRow(){
  const {front:f}=streetRange({id:'wallingford/high/13-15',period:1905,source:source+', NHLE 1284690, POX0424482'+street,
    inferred:'Door colours, pane divisions and rear depth',from:[9849,17010.5],to:[9839,17010.7],
    depth:8.3,eaves:5.47,wall:finish(lime),roof:{rise:2.86,cover:tile}})
  for(const k of [-1,1]){
    f.door({id:'entry-'+k,x:k*.68,kind:'glazed',width:1.07,height:2.31,paint:k<0?wine:green})
    f.opening({...sash,id:'bedroom-'+k,x:k*2.94,y:4.16,width:1.35,height:1.62,lights:2,rows:2})
    for(const u of [-1,1])f.opening({...sash,id:'pair-'+k+'-'+u,x:k*2.94+u*.62,
      y:1.48,width:1.12,height:1.74,lights:2,rows:2})
    cornice(f,k*2.94,2.44,2.67,ivory,.19)
  }
  stack(f,-3.51,8.14,-4.15,3,brick)
}

// West approach to St Peter's. Taunt POX0119865 (1890) and POX0119866
// (1911) show the tall sash lights above the basement, the projecting
// doorstep and the paired bays across the street. Omit the later parapet.
// BLB 101182080-1738 shows the surviving fluted doorcase and its frieze.
function calleva(){
  const rubbed='#a4523e',grey=finish('#907e73'),paint='#30443f'
  const {front:f,rear:r}=streetRange({id:'wallingford/calleva',period:1911,
    source:source+', NHLE 1182080, POX0119865/6, BLB 101182080-1738'+street,
    inferred:'Roof pitch, rear fenestration, brick colours and relief depths',
    from:[9901.2,17014.4],to:[9886.1,17012.7],depth:10.16,eaves:11.84,
    wall:grey,roof:{rise:2.95,cover:tile}})
  f.course({y:.13,height:1.63,z:.036,depth:.14,material:finish(red)})
  for(const k of [-1,1]){
    stack(f,k*6.48,14.36,-5.08,5,brick)
    for(const x of [k*1.68,k*7.14]){
      f.box(x,1.94,.071,.56,4.21,.21,finish(rubbed))
      f.box(x,7.94,.087,.48,7.22,.22,finish(rubbed))
      for(const [y,w] of [[.93,.68],[4.49,.69],[4.64,.57],[11.14,.55],[11.27,.69]])
        f.box(x,y,.119,w,.126,.284,red)
    }
    f.opening({id:'cellar-'+k,kind:'segmental',x:k*4.62,y:.43,width:1.14,height:.63,lights:4,bars:0})
  }
  for(const [y,h,rows] of [[2.48,2.51,6],[6.35,2.46,6],[9.82,1.97,4]]){
    for(const x of [-5.88,-3.1,0,3.1,5.88]){
      if(y<3&&!x)continue
      const head=y+h/2
      f.opening({id:'light-'+x+'-'+rows+'-'+y,kind:'segmental',x,y,width:1.57,height:h,
        lights:4,rows,bars:rows-1,trim})
      brickHead(f,x,head,1.55,rubbed)
      f.box(x,head+.141,.082,.23,.335,.18,red)
      if(y>3){
        const apron=y-h/2-.26
        f.box(x,apron,.039,1.47,.135,.116,rubbed)
        for(const k of [-1,1]){
          f.box(x+k*.68,apron+.034,.048,.114,.41,.13,red)
          for(const a of [.54,.68,.82])f.box(x+k*a,apron-.123,.07,.078,.138,.11,red)
        }
      }
      r.opening({...sash,id:'back-'+x+'-'+y,x,y,width:1.41,height:h-.22,lights:4,rows})
    }
  }
  cornice(f,0,4.17,f.w,dark,.24)
  cornice(f,0,7.97,f.w,rubbed,.21)
  entablature(f,{width:f.w,y:11.25,height:.57,depth:.19,colour:red,dentils:.313})
  // Three stone treads and the green, partly glazed door under the
  // segmental hood. Five pale metopes alternate with narrow triglyphs.
  for(let i=0;i<3;i++)f.box(0,.08+i*.164,.51-i*.125,2.13-i*.17,.165,1.05-i*.25,'#b8afa1')
  f.door({id:'hall',width:1.17,height:2.48,sill:.49,paint,kind:'panelled'})
  for(const k of [-1,1]){
    shaft(face(f,k*.891,.143),{bottom:.6,top:2.91,radius:.157,pilaster:true,ratio:1,
      entasis:0,flutes:5,fluteDepth:.09,colour:trim})
    for(const y of [.57,2.92,3.05])f.box(k*.891,y,.216,.411,.105,.36,trim)
  }
  f.box(0,3.261,.178,2.21,.339,.25,paint)
  for(let j=-2;j<=2;j++)f.box(j*.376,3.261,.326,.162,.162,.074,trim)
  for(let j=0;j<6;j++)f.box((j-2.5)*.376,3.261,.343,.119,.317,.112,trim)
  pediment(f,{y:3.51,z:.413,width:2.32,rise:.493,depth:.421,round:true,colour:trim,stonework:lime})
}

// NHLE 1059626, BLB photo 22293. The five houses share a roof.
// The seven dormers, six upper sashes and five doors do not form
// a regular grid. Paired doors under the joint stack, outer singles.
function churchTerrace(){
  const {front:f,rear:r}=streetHouse({id:'wallingford/high/7-11',period:1911,
    source:source+', NHLE 1059626, BLB 101059626-22293, POX0119865',
    inferred:'Party lines behind the common front, rear doors and paint',
    from:[9886.1,17012.7],to:[9860,17010.5],depth:8.04,eaves:5.98,
    bays:6,storeys:[],wall:finish('#93857a'),roof:{...slateRoof,parapet:false,
      rise:3.07,dormers:[-11.02,-7.18,-3.73,-.39,3.29,6.83,10.59],stacks:[]}})
  f.course({y:-.18,height:1.32,z:.023,depth:.12,material:'#494344'})
  function surround(x,y,w,h){
    for(const k of [-1,1]){
      f.box(x+k*(w/2+.13),y,.012,.24,h,.066,finish('#a4543f'))
      f.box(x+k*(w/2+.086),y+h/2+.174,.058,.119,.39,.1,trim,0,k*-.38)
    }
    f.box(x,y+h/2+.172,.056,w+.19,.332,.125,trim)
    f.box(x,y+h/2+.181,.088,.209,.419,.149,lime)
  }
  for(const x of [-10.16,-6.42,-2.76,.77,5.94,10.02]){
    for(const y of [1.58,4.42]){
      f.opening({...sash,id:'sash-'+x+'-'+y,x,y,width:1.17,height:1.62})
      surround(x,y,1.17,1.62)
      r.opening({...sash,id:'rear-'+x+'-'+y,x,y,width:1.06,height:1.49})
    }
  }
  for(const [x,paint] of [[-12.19,wine],[-8.24,green],[-4.6,blue],[2.87,green],[4.21,blue]]){
    f.door({id:'front-'+x,x,width:.94,height:2.01,sill:.11,fanlight:'square',fanHeight:.28,paint})
    surround(x,1.25,1.02,2.3)
  }
  for(const x of [-12.86,-8.93,-4.2,3.54,7.98,12.9])
    f.box(x,3.18,.018,.286,5.4,.093,finish(red))
  for(const x of [-8.87,-1.98,3.56,8.16])stack(f,x,8.85,-4.01,4,brick)
}

// No.12. POX0424482 shows the old display still in place. BLB
// 101368511-24010 records its replacement by domestic joinery.
// Keep the C19 shop case and the step up over the carriage doors.
function oldBakery(){
  const data={period:1911,source:source+', NHLE 1368511, POX0424482, BLB 101368511-24010',
    inferred:'Display stock, unlettered fascia and colour of carriage doors',wall:finish(lime)}
  const {front:f,rear:r}=streetRange({...data,id:'wallingford/high/12',from:[9860,17010.5],
    to:[9852.3,17010.5],depth:7.36,eaves:5.58,roof:{rise:2.74,cover:tile}})
  f.opening({...sash,id:'left',x:-2.32,y:1.6,width:1.63,height:1.71,lights:5,rows:4})
  f.shop({id:'bakery',x:1.28,width:4.76,entry:-1,tint:'#514137',trade:'confectioner',lights:3,return:'square',shelves:2})
  for(const x of [-2.31,1.37]){
    f.opening({id:'loft-'+x,kind:'casement',x,y:4.59,width:1.54,height:1.18,lights:2,rows:3})
    r.opening({...sash,id:'yard-'+x,x,y:4.21,width:1.31,height:1.42})
  }
  stack(f,-3.13,8.14,-3.66,3,brick)
  const {front:g}=streetRange({...data,id:'wallingford/high/12-gate',
    from:[9852.3,17010.5],to:[9849,17010.5],depth:7.32,eaves:6.01,roof:{rise:2.99,cover:tile}})
  g.door({id:'carriage',x:.19,width:2.12,height:2.86,paired:true,kind:'panelled',paint:'#786955'})
  hoodMould(g,{x:.19,spring:3.06,radius:1.16,rise:.19,colour:'#c2b396'})
  g.opening({id:'over-gate',kind:'casement',x:-.14,y:4.55,width:1.55,height:1.33,lights:2,rows:3})
  cornice(g,-.14,3.71,1.79,trim,.23)
  stack(g,1.01,8.71,-3.62,2,brick)
}

// No.94, NHLE 1182176 SU60888 89506. POX0119865 shows the cornice
// and dormers west of the paired bays. Google 9885,17003 establishes
// the blind third and fifth openings. Approximate the unequal sash panes.
function stMichaels(){
  const {front:f,rear:r,model}=streetRange({id:'wallingford/st-michaels',period:1911,
    source:source+', NHLE 1182176, POX0119865'+street,inferred:'Pane pattern, dormer depth, returns and colour',
    from:[9880,17000.5],to:[9896,17001.5],depth:7.23,eaves:7.18,wall:finish(wash),roof:{rise:3.15,cover:tile}})
  f.course({y:.18,height:.91,z:.044,depth:.17,material:dark})
  f.course({y:3.71,height:.18,z:.056,depth:.17,material:ivory})
  for(let i=-3;i<=3;i++){
    const x=i*2.16
    if(i)f.opening({...sash,id:'lower-'+i,x,y:2.11,width:1.38,height:2.19,lights:4})
    if(Math.abs(i)===1){
      f.cut(x,5.26,1.38,2.03)
      f.box(x,5.26,-.124,1.38,2.03,.078,finish(wash))
      cornice(f,x,4.07,1.56,ivory,.17)
    }else f.opening({...sash,id:'upper-'+i,x,y:5.26,width:1.38,height:2.03,lights:4})
    r.opening({...sash,id:'rear-'+i,x,y:5.21,width:1.24,height:1.82})
  }
  for(const k of [-1,1]){
    for(let i=0;i<15;i++)f.box(k*(f.w/2-.19),.41+i*.41,.038,.38,.394,.14,ivory)
    column(f,{x:k*.97,z:.062,radius:.168,y:.11,height:3.01,order:'doric',engaged:.48,colour:ivory,trim:ivory})
  }
  f.door({id:'entry',width:1.43,height:2.45,paired:true,fanlight:'square',fanHeight:.46,paint:dark})
  for(const k of [-1,1])f.beam(k*.61,2.61,.056,-k*.61,2.99,.056,.035,ivory)
  entablature(f,{width:2.47,y:3.12,height:.29,depth:.26,colour:ivory})
  pediment(f,{width:2.54,y:3.43,rise:.49,z:.38,depth:.39,stonework:dark,colour:ivory})
  entablature(f,{width:f.w,y:6.62,height:.55,depth:.28,modillions:.54,colour:ivory})
  for(const x of [-6.08,-2.03,2.03,6.08]){
    const g=projection(model,'attic-'+x,face(f,x,-.26),{width:1.65,base:7.11,top:8.55,depth:2.46,wall:finish(lime)})
    g.opening({...sash,id:'light',x:0,y:7.84,width:1.39,height:1.18,lights:4,rows:3})
    pediment(g,{width:1.81,y:8.56,rise:.42,z:.14,depth:.19,colour:ivory})
    pitch(face(g,0,-1.19,pi/2),0,8.56,0,2.44,1.81,.42,tile,finish(lime),[])
  }
  for(const x of [-7.42,2.89])stack(f,x,10.12,-3.61,4,brick)
  const narrow=highRange([9896,17001.5],[9899.4,17002],7,6.28,2.53,red,'9895,17004')
  narrow.front.door({id:'entry',x:-.98,width:.96,height:2.35,paint:blue})
  narrow.front.opening({...sash,id:'lower',x:.57,y:1.64,width:1.71,height:1.64})
  narrow.front.opening({...sash,id:'upper',x:0,y:4.68,width:1.28,height:1.75})
  attic(narrow.model,narrow.front,'roof',0,6.21,1.54,1.43,.57,2.94)
}

// North side opposite Calleva House. POX0119865 shows the low rail
// plinth and two canted bays. POX0119866 (1911) confirms the gabled
// skyline. The OS does not resolve the bay faces or the garden gates.
function pairedGables(){
  // Street View 9906.8,17005.3 places the pair east of the narrow
  // house, not on the seven-window frontage of St Michael's.
  for(const [id,a,k] of [['west',9900,1],['east',9905.5,-1]]){
    const {ends}=streetRange({id:'wallingford/high/bay-'+id,period:1911,
      source:source+', Taunt POX0119865, POX0119866'+street,
      inferred:'Setback, roof pitch, entrance hand, paint and upper sash divisions',
      from:[a,16993],to:[a,17000.35],depth:5.5,eaves:6.48,gableEnds:[1],
      wall:finish('#975746'),roof:{rise:3.24,cover:slate}})
    const f=ends[1],x=-k*.71
    f.bay({id:'parlour',x,y:1.88,width:3.07,frontWidth:1.86,projection:.94,
      height:2.07,lights:1,columns:2,rows:2,base:.12,top:3.24,surround:'#bcab91'})
    hip(face(f,x,.48),3.04,1.04,3.24,.53,slate)
    f.door({id:'entry',x:k*1.81,width:1.04,height:2.47,paint:green,fanlight:'square',fanHeight:.42})
    f.opening({...sash,id:'first',x,y:4.95,width:1.18,height:1.96,lights:2,rows:2})
    rubbedHeads(f,[x],5.93,1.18,'#975746')
    f.opening({id:'loft',kind:'segmental',x:0,y:7.39,width:1.12,height:1.44,lights:2,rows:3})
    hoodMould(f,{spring:7.88,radius:.63,rise:.28,colour:brick})
    for(const sign of [-1,1])f.beam(0,9.73,.131,sign*2.78,6.4,.131,.158,dark)
    const u=-k*.85
    f.box(u,-.07,1.39,3.78,1.17,.29,finish(red))
    cornice(face(f,u,1.48),0,.47,3.78,trim,.16)
    f.obstacle(u,1.39,3.78,.29)
    for(const y of [.67,1.11])f.box(u,y,1.39,3.78,.04,.043,dark)
    for(let i=-8;i<=8;i++)f.box(u+i*.219,.911,1.39,.029,.65,.034,dark)
    stack(f,-k*1.72,8.22,-4.1,3,brick)
  }
}

// High Street north, from the Oxford road to the Priory. The OS
// breakpoints locate the ranges. Consecutive August views supply the
// surviving opening groups, not the modern tenants or replacement glass.
function highRange(from,to,depth,eaves,rise,colour,view,cover=eaves>7?slate:tile){
  return streetRange({id:'wallingford/high/'+from.join('-'),period:1905,
    source:source+street+' at '+view,inferred:'Party divisions, shop cases, rear lights and paint',
    from,to,depth,eaves,wall:finish(colour),roof:{rise,cover}})
}

function flatDormer(model,f,x,y,depth,rows=4){
  const g=projection(model,'attic-'+x,face(f,x,-.08),
    {width:1.54,base:y-.05,top:y+1.57,depth,wall:finish(lime)})
  g.opening({...sash,id:'sash',x:0,y:y+.77,width:1.19,height:1.35,rows})
  g.box(0,y+1.61,-depth/2,1.74,.12,depth+.33,slate)
}

function chambers(f,positions,y,height,width,field,lights=3,rows=4){
  for(const [i,x] of positions.entries()){
    f.opening({...sash,id:'sash-'+y+'-'+i,x,y,height,width,lights,rows})
  }
  if(y>3)rubbedHeads(f,positions,y+height/2,width,field)
}

// Looking north at 9684, 9696, 9706 and 9717. The low tile roof ends
// at a stepped white parapet. Four keyed lights precede the taller three.
function castleShops(){
  const house=highRange([9680,17013],[9693,17012],10,5.66,2.35,'#807570','9684,17017')
  const a=house.front
  chambers(a,[-4.76,-1.64,1.46,4.77],4.23,1.54,1.22,'#807570',2,2)
  for(const x of [-4.76,1.46]){
    a.door({id:'entry-'+x,x,width:1.08,height:2.31,paint:green,fanlight:'square',fanHeight:.34})
    cornice(a,x,2.84,1.62,ivory)
    a.opening({...sash,id:'room-'+x,x:x+3.08,y:1.62,width:1.56,height:1.74,lights:2,rows:2})
    attic(house.model,a,'attic-'+x,x+2.98,5.56,1.57,1.23,.43,3.72)
  }
  const low=highRange([9693,17012],[9699,17011.5],7,5.93,2.4,lime,'9696,17016')
  low.front.shop({id:'display',trade:'parcels',shelves:1,width:5.96,entry:1,tint:green,lights:5,return:'square'})
  for(const x of [-1.53,1.52])low.front.opening({...sash,id:'upper-'+x,x,y:4.71,width:1.22,height:1.42})
  stack(low.front,-2.36,8.19,-3.51,3,brick)
  // NHLE 1059625. Eight keyed lights and three flat dormers across four houses.
  for(const [west,from,to,depth] of [[true,[9700,17011],[9710,17010.5],11],
    [false,[9710,17010.5],[9724,17009],8.8]]){
    const {front:f,rear:r,model}=highRange(from,to,depth,7.03,2.81,'#937d70',
      (west?'9706,17015':'9717,17014')+', NHLE 1059625',tile)
    const w=f.w/2
    if(west){
      f.shop({id:'left',trade:'parcels',shelves:1,x:-w/2,width:w-.09,tint:ivory,entry:1,lights:4,return:'square'})
      f.shop({id:'right',trade:'parcels',shelves:1,x:w/2,width:w-.09,tint:wine,entry:1,lights:2,return:'splay'})
    }else{
      f.shop({id:'shop',trade:'parcels',shelves:1,x:-.92,width:f.w-1.92,tint:ivory,lights:3,entry:0,return:'splay'})
      f.door({id:'lodging',x:w-.93,width:1.17,height:2.65,fanlight:'square',fanHeight:.46,paint:blue})
    }
    const count=4
    for(let i=0;i<count;i++){
      const x=f.w*((i+.5)/count-.5)
      f.opening({...sash,id:'upper-'+i,x,y:5.21,width:1.38,height:2.03,lights:2,rows:2})
      rubbedHeads(f,[x],6.225,1.38,'#937d70')
      f.box(x,6.44,.083,.24,.44,.176,ivory)
      r.opening({...sash,id:'yard-'+i,x,y:5.14,width:1.24,height:1.67})
    }
    cornice(f,0,6.81,f.w,ivory,.24)
    for(const x of west?[w*.53]:[-w*.54,w*.52])flatDormer(model,f,x,7.01,depth*.31)
    stack(f,-w+.64,9.66,-depth/2,3,brick)
    stack(f,w-.71,9.66,-depth/2,4,brick)
  }
}

// The covered yard (Street View d8q509PER9RTl1SvOmmJXw) has a high
// open truss between two inward-facing lights. OS shows the roof, not
// the clear span. Infer the gate width and pre-war display glazing.
function coveredYard(){
  const s=run(9820,17002,9830,17001.5),depth=7.7,eaves=6.49,wall=finish(red)
  const b=building(s,{id:'wallingford/high/9820-17002',period:1905,width:s.w,depth,eaves,wall,
    source:source+street+' d8q509PER9RTl1SvOmmJXw',inferred:'Opening width, trusses, display cases and yard surface',
    roof:{rise:2.88,cover:tile}})
  const gap=1.57,w=s.w/2-gap
  b.part('passage',{kind:'passage',x:0,y:3.01,width:gap*2,height:6.02})
  pitch(s,0,eaves,-depth/2,s.w,depth,2.88,tile,wall)
  for(const k of [-1,1]){
    const x=k*(gap+w/2)
    s.block(x,-depth/2,w,depth)
    s.box(x+k*facingDepth/2,(eaves-1)/2,-depth/2,w-facingDepth,eaves+1,depth-2*facingDepth,wall)
    const f=b.elevation('shop-'+k,face(s,x,0),{width:w,base:-1,skin:true})
    const rear=b.elevation('back-'+k,face(s,x,-depth,pi),{width:w,base:-1,skin:true})
    rear.opening({...sash,id:'yard',x:0,y:4.93,width:1.28,height:1.66})
    rear.door({id:'back',x:0,width:1.24,height:2.33,kind:'boarded',paint:green})
    f.shop({id:'case',trade:'parcels',shelves:1,width:w-.07,entry:-k,lights:2,tint:k>0?green:blue,return:'splay'})
    f.opening({...sash,id:'upper',x:0,y:4.97,width:1.24,height:1.68})
    rubbedHeads(f,[0],5.81,1.24,red)
    const side=b.elevation('return-'+k,face(s,k*gap,-depth/2,-k*pi/2),
      {width:depth-2*facingDepth,base:-1,skin:true})
    side.opening({...sash,id:'yard-light',x:k*2.68,y:4.86,width:1.04,height:1.54})
    side.door({id:'yard-door',x:-k*1.63,width:1.11,height:2.22,paint:green,kind:'boarded'})
    stack(s,k*4.21,9.04,-3.87,3,brick)
  }
  for(const z of [-.19,-3.77,-7.45]){
    s.box(0,6.25,z,3.23,.47,.29,dark)
    for(const k of [-1,1])s.beam(k*gap,5.08,z,k*.65,6.09,z,.16,dark)
  }
  s.box(0,6.44,-depth/2,3.18,.135,depth,dark)
  for(const x of [-3.4,0,3.4])attic(b,s,'dormer-'+x,x,6.48,1.51,1.26,.61,2.59)
  path([s.survey(0,1),[9824.56,16993.1],[9819,16993.1],[9819,16987]],1.72,gravel)
}

function eastFronts(){
  const {front:a}=highRange([9796,17004.8],[9807,17004],8.2,6.37,2.8,lime,'9803,17003')
  for(const x of [-3.6,0,3.6]){
    a.opening({kind:'casement',id:'upper-'+x,x,y:4.81,width:x?1.94:2.47,height:1.62,lights:x?2:3,rows:3})
    casing(a,x,4,x?1.94:2.47,5.62,dark)
  }
  for(const x of [-4.19,-2.57,2.47,4.13])a.opening({...sash,id:'lower-'+x,x,y:1.59,width:1.32,height:1.89})
  a.door({id:'entry',width:1.22,height:2.54,paint:dark})
  a.course({y:.09,height:.51,z:.05,depth:.14,material:dark})
  cornice(a,0,3.14,a.w,dark,.16)
  const shop=highRange([9807,17004],[9820,17002],7,6.41,2.84,red,'9813,17003')
  for(const k of [-1,1]){
    const f=shop.front,x=k*f.w/4
    f.shop({id:'case-'+k,trade:'parcels',shelves:1,x,width:f.w/2-.06,entry:k,tint:k>0?blue:dark,lights:k>0?1:3})
    f.opening({...sash,id:'light-'+k,x,y:4.93,width:1.41,height:1.72})
    rubbedHeads(f,[x],5.79,1.41,red)
    attic(shop.model,f,'dormer-'+k,x,6.34,1.51,1.36,.62,2.58)
  }
  cornice(shop.front,0,6.14,shop.front.w,dark,.28)
  stack(shop.front,.28,9.14,-3.45,4,brick)
  coveredYard()
  const {front:b}=highRange([9830,17001.5],[9838,17001],10,8.93,1.41,wash,'9834,17003, NHLE 1059624')
  for(let i=0;i<8;i++)b.course({y:.21+i*.398,height:.387,z:.039,depth:.14,material:'#cec2ae'})
  for(const y of [1.64,4.88,7.52])for(const x of [-2.38,2.38]){
    for(const j of [-1,0,1])b.opening({...sash,id:'triplet-'+x+'-'+y+'-'+j,x:x+j*.744,
      y,height:y>7?1.28:1.97,width:j?.48:.94,lights:1,rows:2})
  }
  b.door({id:'entrance',width:1.19,height:2.29,fanlight:'square',fanHeight:.45,paint:blue})
  for(const k of [-1,1])column(b,{x:k*.87,z:.18,y:.118,height:2.93,radius:.138,
    order:'doric',pilaster:true,ratio:1,entasis:0,colour:ivory,trim:ivory})
  pediment(b,{y:3.12,width:2.04,z:.33,rise:.39,colour:ivory})
  for(const y of [3.55,8.71])cornice(b,0,y,b.w,ivory)
  // NHLE 1059629. The unfenestrated bay between 88 and 89 has its
  // own round-headed entrance below the uninterrupted red brick.
  const {front:link}=highRange([9838,17001],[9840,17001],9,9.62,1.68,red,'9844,17002, NHLE 1059629')
  link.door({id:'passage-door',width:1.17,height:2.41,paint:wine,fanlight:'round',fanHeight:.585})
  casing(link,0,.12,1.36,2.53,red,.68)
  link.box(0,9.79,0,link.w,.64,.36,finish(red))
  cornice(link,0,9.37,link.w,red)
  const {front:c}=highRange([9840,17001],[9847,17000.7],9,9.62,1.68,'#897b6d','9844,17002, NHLE 1059629')
  for(const y of [1.62,5.01,7.98]){
    const h=y>7?1.43:1.96
    chambers(c,y<3?[-2.62,-1.32,1.32,2.62]:[-2.62,-1.32,0,1.32,2.62],y,h,.94,'#897b6d',y<3?1:3,y>7?3:y<3?2:4)
    for(const x of [-2.62,-1.32,0,1.32,2.62]){
      if(y<3&&!x)continue
      for(const k of [-1,1]){
        const u=x+k*.541
        c.cut(u,y,.142,h)
        c.box(u,y,-facingDepth/2,.142,h,facingDepth,finish(red))
      }
      if(y<3)rubbedHeads(c,[x],y+h/2,.94,'#897b6d')
    }
  }
  c.door({id:'entry',width:1.05,height:2.32,fanlight:'round',fanHeight:.525,paint:dark})
  casing(c,0,.11,1.24,2.44,red,.62)
  for(const y of [3.18,6.41,9.37])cornice(c,0,y,c.w,red)
  c.box(0,9.79,0,c.w,.64,.36,finish(red))
  for(const k of [-1,1])stack(c,k*2.84,11.11,-4.51,3,brick)
  const {front:d}=highRange([9860,17000],[9870,17000],10,6.35,2.6,red,'9864,17003')
  chambers(d,[-3.21,0,3.21],4.69,1.66,1.22,red,2,2)
  chambers(d,[-1.93,3.09],1.58,1.71,1.41,red)
  for(const x of [-4,0])d.door({id:'door-'+x,x,width:1.14,height:2.28,paint:ivory,fanlight:'square',fanHeight:.38})
  cornice(d,0,2.95,1.89,dark,.45)
  const pair=highRange([9870,17000],[9880,17000.5],9.6,6.21,3.12,'#87796c','9874,17003, NHLE 1059628')
  for(const k of [-1,1]){
    const f=pair.front,x=k*3.94
    f.door({id:'entry-'+k,x,width:1.07,height:2.23,paint:k>0?blue:green,fanlight:'round',fanHeight:.535})
    casing(f,x,.12,1.28,2.35,red,.64)
    casing(f,k*1.72,3.735,1.4,5.605,ivory)
  }
  for(const y of [1.61,4.67])chambers(pair.front,[-1.72,1.72],y,1.87,1.4,'#87796c')
  // NHLE only dates the left dormer to the C20. Omit it in 1905.
  flatDormer(pair.model,pair.front,1.91,6.19,2.71)
  stack(pair.front,.94,9.04,-4.81,3,brick)
  entablature(pair.front,{width:pair.front.w,y:5.89,height:.31,depth:.12,colour:red,dentils:.21})
  cornice(pair.front,0,3.17,pair.front.w,red,.16)
}

// No.90 St Nicholas, NHLE 1368918, railings 1182199. Behind the
// forecourt at SU60853 89522. The centre bay is visible beyond the tree
// at 9854,17003 and from 9864,17003. Infer stair and basement depths.
function stNicholas(){
  const stone='#d6c5a6',wall=material('ashlar',stone)
  const data={period:1905,source:source+', NHLE 1368918, 1182199'+street,
    inferred:'Rear rooms, forecourt levels, step count and parapet sections',wall}
  const {front:f,rear:r}=hippedRange({...data,id:'wallingford/st-nicholas',
    from:[9847.25,16992.1],to:[9858.34,16992],depth:15.9,eaves:8.26,roof:{rise:0,cover:slate}})
  for(const x of [-3.58,0,3.58]){
    f.opening({...sash,id:'upper-'+x,x,y:6.32,width:1.39,height:1.94})
    casing(f,x,5.35,1.39,7.29,trim)
    for(const y of [2.86,6.22])r.opening({...sash,id:'rear-'+x+'-'+y,x,y,width:1.32,height:1.83})
    if(!x)continue
    f.opening({...sash,id:'basement-'+x,x,y:.48,width:1.38,height:.69,rows:2})
    f.opening({...sash,id:'saloon-'+x,x,y:3.02,width:1.47,height:2.24})
    casing(f,x,1.01,1.89,4.16,stone,.29)
    casing(f,x,1.18,1.42,1.69,trim)
    cornice(f,x,1.03,1.59,trim,.17)
  }
  f.door({id:'door',width:1.36,height:2.54,sill:1.02,paint:dark,fanlight:'square',fanHeight:.58})
  f.box(0,-.23,1.61,2.41,.46,3.24,wall)
  for(let i=0;i<6;i++)f.box(0,.085+.17*i,1.61-.15*i,2.41,.17,3.24-.3*i,'#b5a891')
  for(const k of [-1,1]){
    f.box(k*1.36,-.22,1.39,.64,.51,.64,wall)
    for(const z of [.12,1.39])column(f,{x:k*1.36,z,y:.03,height:4.21,radius:.229,order:'doric',
      pilaster:z<1,flutes:16,colour:stone,trim})
    f.obstacle(k*1.36,1.39,.61,.61)
    const x=k*3.32
    f.box(x,.07,7.69,4.48,.49,.29,wall)
    f.obstacle(x,7.69,4.48,.29)
    for(const y of [.47,1.43])f.box(x,y,7.69,4.48,.053,.046,dark)
    for(let j=-12;j<=12;j++)f.box(x+j*.181,.93,7.69,.028,1.31,.033,dark)
  }
  path([f.survey(0,3.22),f.survey(0,8.74)],1.94,gravel)
  f.box(0,4.47,.79,3.18,.48,1.61,wall)
  entablature(f,{path:[[-1.59,4.24,0],[-1.59,4.24,1.6],[1.59,4.24,1.6],[1.59,4.24,0]],
    depth:.13,height:.53,colour:trim})
  cornice(f,0,4.69,f.w,trim)
  entablature(f,{width:f.w,y:7.79,height:.48,depth:.21,colour:trim})
  f.box(0,8.51,0,f.w,.59,.34,wall)
  for(let j=-3;j<=3;j++)casing(face(f,0,.17),j*1.52,8.32,1.28,8.63,trim)
  cornice(f,0,8.78,f.w,trim)
  const {front:wing}=hippedRange({...data,id:'wallingford/st-nicholas-east',from:[9858.34,16992],
    to:[9859.96,16991.98],depth:8,eaves:4.27,roof:{rise:0,cover:slate}})
  wing.door({id:'service',width:.96,height:2.24,paint:green})
}

// West of the shops. The tall five-window rendered front and two roof
// lights survive at 9570,17029. The gabled red brick neighbour appears
// obliquely at 9540,17027. Its bay depth and timbering are approximate.
function westernHouses(){
  const {front:f,model}=hippedRange({id:'wallingford/high/9561-17021',period:1905,
    source:source+', NHLE 1284634'+street+' 9570,17029',inferred,
    from:[9561,17021],to:[9572,17021],depth:7,eaves:6.43,wall:finish(lime),roof:{rise:2.53,cover:tile}})
  f.course({y:.04,height:.46,z:.03,depth:.11,material:dark})
  for(const x of [-4,-2,0,2,4]){
    f.opening({...sash,id:'upper-'+x,x,y:4.78,width:1.14,height:1.61})
    casing(f,x,3.975,1.14,5.585,ivory)
    if(x){
      f.opening({...sash,id:'room-'+x,x,y:1.69,width:1.21,height:1.96})
      casing(f,x,.71,1.21,2.67,ivory)
    }
    else f.door({id:'entry',width:1.23,height:2.39,fanlight:'festoon',fanHeight:.56,paint:blue})
  }
  casing(f,0,.12,1.42,3.09,dark)
  cornice(f,0,6.19,f.w,ivory)
  for(const x of [-2.1,2.1]){
    const dormer=projection(model,'roof-'+x,face(f,x,-.12),{width:1.68,base:6.39,
      top:7.68,depth:2.54,wall:finish(lime)})
    dormer.opening({id:'light',kind:'casement',x:0,y:7.04,width:1.34,height:1.05,lights:2,rows:3})
    hip(face(dormer,0,-1.18),1.68,2.56,7.68,.42,tile)
    stack(f,2.21*x,8.64,-3.51,3,brick)
  }
  const {front:g}=highRange([9541,17019],[9546,17020],10,5.95,2.67,red,'9540,17027')
  g.bay({id:'bay',x:-.67,y:1.56,width:2.68,frontWidth:1.72,projection:.69,height:1.69,
    lights:2,columns:1,rows:2,base:.11,top:2.82,surround:ivory})
  g.door({id:'entry',x:1.57,width:1.03,height:2.27,paint:green})
  g.opening({...sash,id:'upper',x:-.61,y:4.43,width:1.46,height:1.74,lights:2,rows:2})
  crossGable(g,'gable',{x:0,width:g.w,eaves:5.95,rise:2.67,depth:5,wall:finish(lime),cover:tile,coping:dark})
  for(const i of [-2,-1,0,1,2]){
    const h=2.65-Math.abs(i)*.84
    g.box(i*.8,5.95+h/2,.04,.12,h,.11,dark)
  }
  stack(g,-1.93,8.27,-4.9,3,brick)
}

// Map-only plots, including the lost south side at the supermarket.
const fronts=[
 [9438,17014,9453,17015,5.2,5.1,2.4,4,red],
 [9480,17015,9497,17015,4.2,5,1.9,5,red],
 [9497,17015,9508,17015.5,10,5.9,2.7,3,wash],
 [9666,17014,9680,17013,8,5.4,2.3,4,buff],
 [9579,17041,9560,17042,7.8,5.2,2.4,5,red],
 [9601,17039,9581,17041,10,5.4,2.6,5,wash],
 [9620,17038,9612,17039,14,5.4,2.5,2,red],
 [9640,17038,9621,17038,9,5.6,2.6,5,buff],
 [9656,17024,9640,17026,7.6,6.3,2.5,4,wash],
 [9669,17023,9656,17024,11,6.6,2.8,4,red,wine],
 [9839,17010.7,9830,17010,9,5.6,2.1,3,buff,blue],
 [9907,17015,9901.2,17014.4,9.1,6.61,2.64,2,red]
]
export function wallingfordHigh(){
  // Beyond the Oxford road atlas, paint the same surveyed profiles
  // into the local land-cover pages beneath the flagged footways.
  const macadam={colour:'#a18e74',height:0,priority:22}
  // SU6089SE. Hard standings between the shop lines and the two
  // dotted kerbs. Macadam takes precedence through each street mouth.
  // Stop at the railings of St Nicholas and the paired front gardens.
  const standing={colour:'#b8aa93',height:0,priority:19}
  parcel([[9666,17013.5],[9699,17011],[9724,17008.5],[9731,17006.9],
    [9764,17005.7],[9807,17003.5],[9830,17001],[9860,16999.5],[9880,16999.5],
    [9900,17001.3],[9912,17001.6],[9912,17009],[9880,17006],[9850,17005],
    [9819,17006.53],[9785,17009],[9752,17011],[9728,17013],[9701,17016.35],[9666,17018.6]],standing)
  parcel([[9666,17018.6],[9701,17016.35],[9728,17013],[9752,17011],[9785,17009],
    [9819,17006.53],[9850,17005],[9880,17006],[9907,17008.3],[9907,17015.6],
    [9886,17013.2],[9860,17011],[9839,17011.2],[9811,17011.1],[9810,17014.4],
    [9790,17015.9],[9783,17018.4],[9765,17019.4],[9764,17016.1],[9755,17016.9],
    [9746,17020],[9720,17020.2],[9690,17023.1],[9666,17024.9]],standing)
  for(const [line,,,sections] of wallingfordRoads){
    const normals=mitres(line)
    const edge=k=>line.map(([a,b],i)=>{
      const d=k*(sections[i].width/2+.19)
      return [a+d*normals[i][0],b+d*normals[i][1]]
    })
    parcel([...edge(-1),...edge(1).reverse()],macadam)
  }
  westernHouses()
  castleShops()
  eastFronts()
  stNicholas()
  stoneHall()
  flintHouse()
  lamb()
  highBank()
  calleva()
  churchTerrace()
  stMichaels()
  pairedGables()
  oldBakery()
  bakeryRow()
  george()
  annexe()
  jetties()
  courts()
  for(const [a,b,A,B,depth,eaves,rise,bays,c,tint] of fronts){
    const tall=eaves>7
    streetHouse({id:'wallingford/high/'+a+'-'+b,period:1905,source,inferred,from:[a,b],to:[A,B],
      depth,eaves,bays,wall:finish(c),storeys:tall?[sash,sash]:[sash],cornice:tall,
      roof:{...slateRoof,parapet:tall,cover:tall?slate:tile,rise,chimney:brick},
      shop:tint?{name:'',tint}:undefined,rooms:tint?undefined:{bays,entrance:Math.floor((bays-1)/2)}})
  }
}

// Wings are entered from the yards. OS hatch breaks between the
// principal ranges, the stable courts and the back lane are left open.
const yards=[
 // Measured north returns, OS SU6089. Keep Stone Hall's garden,
 // the inn stable yard and the George carriageway open.
 [9435.5,17011,9436,17001,2.91,4.45,red],
 [9462,17007,9473.5,17007,3.41,4.62,buff],
 [9511.5,16972.4,9512.2,17006.9,8.03,5.53,red],
 [9520.5,16995,9526,16995.2,4.8,3.64,red],
 [9528.6,16994.3,9535,16994.5,5.28,3.54,buff],
 [9535.6,16995,9542.4,16997,2.26,3.21,red],
 [9566.7,17013.6,9576.2,17013.7,4.86,4.74,red],
 [9681.6,16983.6,9697.8,16984.7,5.42,4.35,red],
 [9687.3,17000.4,9686.9,16992.4,4.43,4.68,wash],
 [9698.6,16979.4,9698.3,16996.4,3.3,5.21,buff],
 [9708,16981,9707.8,16995,4.26,4.82,red],
 [9712.6,16982,9712.6,16995,3.07,4.77,red],
 [9740.2,16968.1,9740.2,16973.6,5.54,4.6,buff],
 [9757.4,16993.4,9757.1,16980,5.42,5.22,red],
 [9769.6,16989.8,9769,16982.4,1.8,3.57,wash],
 [9784.4,16977.8,9793.9,16978,10.2,5.13,red],
 [9789.8,16987,9789.9,16996,3.08,4.74,buff],
 [9801.6,16970.6,9806.8,16972.5,3.1,3.21,red],
 [9810.3,16971.4,9810,16976.7,5.61,3.83,wash],
 [9816.3,16967,9810.9,16967,4.11,3.72,red],
 [9831,16990.4,9831.4,16972,3.87,5.21,red],
 [9841.4,16974.1,9841.7,16967.4,2.46,3.54,wash],

 [9870.4,16989.5,9870.4,16980.4,4.64,4.14,buff],
 [9876.1,16987.4,9883.3,16987.9,3.39,4.41,wash],
 [9891.6,16992.4,9891.6,16984,4.25,4.88,red],
 [9899.1,16990.4,9899,16985,3.55,4.05,red],
 [9930.4,16978.7,9937.4,16978,6.3,4.74,buff],
 // End north returns
 [9768,16995.8,9766,16980,4.4,5.3,red],
 [9784,16981,9784,16996,5.4,5.6,wash],

 [9769,16978,9780,16978,8,4.2,wash],
 [9797,16977,9797,16995,4.1,4.6,red],
 [9814,16993,9814,16981,6.5,4.7,buff],
 [9827,16992,9827,16966,5.3,5,red],
 [9836,16968,9836,16975,2.9,4.1,wash],
 [9847,16990.4,9847,16975,8.1,6,red],
 [9865,16990,9865,16977,3.7,5,buff],
 [9905,16993,9905,16984,5,4.3,red],
 [9743,16995,9743,16974,3.8,4.1,red],
 [9747,16967,9747,16992,2.9,4.5,wash],
 [9681,17002,9680,16980,4,4,red],
 [9699,16979,9717,16979,4.1,3.9,buff],
 [9839,17041,9839,17020,5,4.3,red],
 [9854,17020,9854,17038,4,4.6,wash],
 [9876,17037,9878,17022,5.1,4.2,buff],
 [9817,17020,9817,17035,7,5,red]
]
function courts(){
  for(const [a,b,A,B,depth,eaves,c] of yards){
    const {front}=streetRange({id:'wallingford/yard/'+a,period:1905,source,inferred,
      from:[a,b],to:[A,B],depth,eaves,wall:finish(c),roof:{rise:Math.min(depth*.34,2.8),cover:tile}})
    front.door({id:'yard',x:0,width:1.58,height:2.46,kind:'boarded',paired:true,paint:green})
    for(const k of [-1,1])front.opening({...sash,id:'light-'+k,x:k*front.w*.31,y:1.8,width:1.08,height:1.28,rows:3})
    if(eaves>4.4)front.opening({...sash,id:'loft',x:0,y:3.62,width:1.16,height:1.03,rows:2})
  }
}

// NHLE 1182244, 51 and 51A. The same cornice runs over two different
// storey heights. The rear gambrel is approximated by a single pitch.
function stoneHall(){
  const house=(id,from,to,depth,eaves,rise,wall)=>streetRange({id:'wallingford/'+id,period:1905,
    source:source+', NHLE 1182244'+street,inferred,from,to,depth,eaves,wall,roof:{rise,cover:tile}}).front
  const hall=house('stone-hall',[9461,17015],[9480,17015],7.15,9.03,2.98,finish(wash))
  const centre=-2.76
  for(const x of [-9.32,3.7,9.32])hall.box(x,4.28,.075,.35,8.84,.22,buff)
  for(const x of [-7.1,centre,1.58]){
    for(const [i,y] of [1.77,4.92,7.52].entries()){
      if(!i&&x===centre)continue
      hall.opening({...sash,id:'sash-'+x+'-'+i,x,y,width:1.5,height:i===2?1.41:2.24,
        lights:3,rows:i===2?3:4})
    }
  }
  for(const y of [2.12,6.02])hall.opening({...sash,id:'east-'+y,x:6.52,y,width:1.71,height:2.79,lights:3,rows:4})
  hall.door({id:'entrance',x:centre,width:1.34,height:2.36,paint:green,fanlight:'round',fanHeight:.67})
  casing(hall,centre,.12,1.53,2.48,trim,.76)
  for(const k of [-1,1]){
    const x=centre+k*1.21
    column(hall,{x,z:.94,radius:.18,height:3.33,order:'doric',colour:trim,trim})
    hall.obstacle(x,.94,.49,.49)
    stack(hall,k*8.79,11.61,-3.57,3,brick)
  }
  entablature(hall,{path:[[centre-1.43,3.33,0],[centre-1.43,3.33,1.12],
    [centre+1.43,3.33,1.12],[centre+1.43,3.33,0]],depth:.136,height:.51,colour:trim,dentils:.21})
  hall.box(centre,3.56,.56,2.86,.46,1.12,wash)
  hall.box(0,9.12,.09,hall.w,.66,.34,wash)
  entablature(hall,{width:hall.w,y:8.48,height:.49,depth:.21,colour:trim})
  const {model,front:lodge}=streetRange({id:'wallingford/stone-lodge',from:[9455,17015],to:[9461,17015],
    period:1905,source:source+', NHLE 1182244'+street,inferred,depth:10,eaves:3.72,
    wall:material('flint','#ada28e'),roof:{rise:3.25,cover:tile}})
  lodge.door({id:'lodge-entry',x:-2,width:.98,height:2.23,paint:green})
  for(const x of [0,1.9])lodge.opening({...sash,id:'lodge-'+x,x,y:1.64,width:1.09,height:1.56,rows:3})
  const dormer=projection(model,'attic',face(lodge,1.85,-.08),
    {width:1.66,base:3.62,top:5.49,depth:3.44,wall:finish(lime)})
  dormer.opening({...sash,id:'loft',x:0,y:4.56,width:1.12,height:1.34,rows:2})
  lodge.box(1.85,5.56,-1.79,1.81,.14,3.68,slate)
  for(const x of [-2,0,1.9])casing(lodge,x,x===-2?.12:.86,1.15,x===-2?2.36:2.42,red)
}

// NHLE 1059630, 52–53. Three cross-gables and first-floor stone
// mullions; the flint wall extends back as a separate long range.
function flintHouse(){
  const spec={period:1905,source:source+', NHLE 1059630'+street+' 9509,17025 and 9520,17026',inferred,wall:material('flint','#847c70')}
  const {front:f}=streetRange({...spec,id:'wallingford/flint-house',from:[9508,17015.5],to:[9522.7,17016.25],
    depth:8.28,eaves:6.65,roof:{rise:3.12,cover:tile}})
  for(const i of [-1,0,1]){
    const x=i*4.84
    f.opening({...sash,id:'lower-'+i,x,y:1.73,width:2.43,height:1.76,lights:3,kind:i>0?'casement':'sash'})
    f.opening({id:'upper-'+i,kind:'square',x,y:4.97,width:2.78,height:1.99,lights:4,rows:2})
    casing(f,x,3.975,2.78,5.965,trim)
    hoodMould(f,{x,spring:6.19,radius:1.64,drop:.28,colour:trim})
    const g=crossGable(f,'gable-'+i,{x,width:4.79,eaves:6.65,rise:3.12,depth:4.19,
      wall:spec.wall,cover:tile,coping:brick})
    g.opening({id:'loft',kind:'square',x:0,y:7.66,width:i?1.27:1.81,height:1.32,lights:i?2:3,rows:2})
    casing(g,0,7,i?1.27:1.81,8.32,trim)
    if(i)for(let row=0;row<15;row++){
      const w=row%2?.21:.34
      f.box(i*(f.w-w)/2,.22+.436*row,.027,w,.425,.094,trim)
    }
  }
  for(const k of [-1,1]){
    const x=2.42*k
    f.door({id:'door-'+k,x,width:1.03,height:2.21,paint:k<0?blue:wine,fanlight:k<0?'round':'square',fanHeight:.5})
    casing(f,x,.12,1.23,k<0?2.33:2.87,trim,k<0?.61:0)
    if(k<0)entablature(face(f,x,0),{width:1.98,y:3.04,depth:.28,height:.29,colour:trim})
  }
  stack(f,-5.58,9.44,-4.1,3,brick)
  const {front:wing}=streetRange({...spec,id:'wallingford/flint-cottage-wing',
    from:[9522.7,17016.25],to:[9531,17017],depth:4.3,eaves:3.52,wall:finish(red),roof:{rise:2.15,cover:tile}})
  for(const x of [-2,2])wing.opening({...sash,id:'light-'+x,x,y:1.68,width:1.29,height:1.72})
}
