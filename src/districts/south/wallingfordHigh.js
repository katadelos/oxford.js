import {wallingfordRoads} from '../../survey/wallingford.js'
import {mitres} from '../../survey/streetProfile.js'
import {streetHouse,sash,slateRoof} from '../../architecture/streetHouse.js'
import {streetRange,projection,gateTower} from '../../architecture/stoneRange.js'
import {gableFace} from '../../architecture/gable.js'
import {building} from '../../architecture/building.js'
import {run,face,pitch,stack,pi,brick,slate,trim,arch,brickHead} from '../../architecture/range.js'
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

// NHLE 1284711, SU60778 89502. The inn symbol is in the court,
// behind the narrow central carriage entrance. Slatted gates folded back.
function george(){
  const s=run(9763.8,17006.2,9786.4,17005.5)
  const wall=finish(wash),depth=6.1,eaves=6.37
  const spec={id:'wallingford/george',source:source+', NHLE 1284711',period:1905,
    inferred:'Jetty projection, gate width, dormer height and joinery',width:s.w,depth,eaves,wall,roof:{rise:2.8,cover:tile}}
  const b=building(s,spec)
  const base=3.28
  b.part('passage',{kind:'passage',x:0,y:base/2,width:3.3,height:base})
  const f=projection(b,'street',face(s,0,.69),{width:s.w,base,top:eaves,wall,depth:depth+.69})
  const r=b.elevation('court',face(s,0,-depth,pi),{base})
  pitch(s,0,eaves,-depth/2,s.w,depth,2.8,tile,wall)
  f.box(0,3.36,.04,s.w,.19,.26,'#513829')
  for(const k of [-1,1]){
    const width=s.w/2-1.65,centre=k*(1.65+width/2)
    const pier=projection(b,'pier-'+k,face(s,centre,0),{width,base:-1.1,top:base,depth,wall})
    s.block(centre,-depth/2,width,depth)
    const x=k*8.43
    f.gable(x,6.3,-3.3,6.6,2.67,5.74,wall,Math.PI/2)
    for(const side of [-1,1])f.box(x+side*1.47,7.66,-3.3,4.13,.15,6.84,tile,0,-side*.75)
    for(const u of [4.2,8.43]){
      pier.opening({...sash,id:'lower-'+k*u,x:k*u-centre,y:1.78,width:k<0&&u>8?2.75:1.45,height:1.92,lights:4})
    }
    for(let i=0;i<12;i++)s.box(k*1.62,2.55,-.2-i*.13,.08,.76,.065,'#483426')
    s.box(k*1.62,1.08,-.92,.09,2.16,1.6,'#483426')
  }
  // The blade sign hangs above the pavement, clear of the coach opening.
  s.box(-6.21,6.23,1.69,.085,.105,2.39,'#3a342c')
  for(const k of [-1,1])s.sign('GEORGE HOTEL',-6.21+k*.049,5.34,1.94,1.65,1.32,green,'#ebd094',k*pi/2)
  for(const k of [-1,1]){
    f.box(k*6.37,3.51,.08,9.47,.13,.23,trim)
    f.box(k*6.37,3.63,.04,9.47,.065,.15,trim)
    f.box(k*6.37,3.25,-.32,9.47,.09,.73,'#674939')
  }
  for(const x of [-8.43,-4.2,0,4.2,8.43]){
    for(const side of [f,r])side.opening({...sash,id:'upper-'+x,x,y:4.94,width:1.55,height:1.79,lights:4})
  }
  f.gable(0,7.65,-1,2.35,.94,2.45,wall,Math.PI/2)
  f.box(0,7,-1,2.15,1.36,2.38,wall)
  for(const k of [-1,1])f.box(k*.59,8.13,-1,1.62,.13,2.67,tile,0,-k*.68)
  f.box(0,7.07,.23,1.51,1.04,.09,'#38454a')
  f.box(0,7.07,.3,.085,1.04,.1,trim)
  stack(s,10.45,8.8,-3,5,brick)
  path([[9775,17008],[9775,16981],[9781,16972]],3,gravel)
}

// Picture Oxon POX0106739 (1900–10) looks west along the north side.
// The lower left window of the annexe has a broad shop-like surround.
// NHLE 1284711 records the two attic lights and the wider ground sash.
function annexe(){
  const {front:f,rear:r}=streetRange({id:'wallingford/george-east',period:1905,
    source:source+', POX0106739, NHLE 1284711',inferred:'Door colour, attic cheeks and court elevation',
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
    f.box(x,6.44,-1.38,1.58,1.42,2.5,wash)
    f.gable(x,7.15,-1.38,1.58,.75,2.5,finish(wash),pi/2)
    for(const k of [-1,1])f.box(x+k*.42,7.54,-1.35,1.23,.11,2.67,tile,0,-k*.75)
    f.box(x,6.52,-.09,1.11,1,.11,'#303c3e')
    f.box(x,6.52,-.02,.08,1,.08,trim)
  }
  f.door({id:'door',x:-1.36,width:1.06,height:2.51,kind:'panelled',paint:green})
  f.opening({...sash,id:'saloon',x:-3.34,y:1.54,width:2.44,height:2.05,lights:7})
  f.box(-2.71,2.76,.16,4.11,.28,.44,green)
  for(let i=1;i<7;i++)f.box(0,.47+i*.73,.016,9.57,.018,.03,'#baae99')
  stack(f,4.1,8.91,-4.3,4,brick)
}

// Nos 17–19, NHLE 1048494. Three timber houses with the centre
// jetty lifted above its neighbours. Retain the cellar light below
// the 24-pane shop window. Later door and sash replacements conjectural.
function jetties(){
  const s=run(9829.3,17010,9811,17010.5),wall=finish(wash)
  const b=building(s,{id:'wallingford/high/17-19',period:1905,source:source+', NHLE 1048494',
    inferred:'Widths of tenements, door colours and jetty depths',width:s.w,depth:9,
    eaves:5.85,wall,roof:{rise:3.15,cover:tile}})
  s.block(0,-4.5,s.w,9)
  pitch(s,0,5.85,-4.26,s.w,9.48,3.15,tile,wall)
  stack(s,-8.39,8.82,-4.24,4,brick)
  for(const [i,x,h,z,paint] of [[0,-6.1,2.86,.35,wine],[1,0,3.27,.51,green],[2,6.1,2.78,.29,blue]]){
    const f=projection(b,'lower-'+i,face(s,x,0),{width:s.w/3,base:-1,top:h,depth:9,wall})
    const u=projection(b,'upper-'+i,face(s,x,z),{width:s.w/3,base:h,top:5.85,depth:9+z,wall})
    u.box(0,h+.02,.01,6.09,.17,.23,'#5c4131')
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
      f.box(.65,2.98,.17,3.99,.21,.45,green)
    }else f.opening({...sash,id:'parlour',x:i===0?-.84:.51,y:1.56,width:1.56,height:1.74,
      lights:i===0?2:3,rows:i===0?2:4})
  }
  const r=b.elevation('yard',face(s,0,-9,pi))
  for(const x of [-6,0,6])r.opening({...sash,id:'rear-'+x,x,y:4.32,width:1.15,height:1.43})
}

// Left to right from the street. Keep the exposed passage alongside
// the bank, the gap at the Priory and both returns of the George court.
// NHLE 1284755. The Lamb turns from a Georgian coaching arch into
// the jettied Castle Street range. The OS leaves a narrow open way
// between the two long wings, aligned with the carriage entrance.
function lamb(){
  const s=run(9731.5,17007.4,9743.3,17006.87),depth=10.9,eaves=9.43,wall=finish('#998677')
  const data={period:1911,source:source+', NHLE 1284755',inferred:'Coach arch span, sign, party line to No.82 and rear windows'}
  const b=building(s,{...data,id:'wallingford/lamb',width:s.w,depth,eaves,wall,roof:{rise:3.18,cover:tile}})
  const [f,r]=gateTower(b,s,{depth,eaves,radius:1.41,spring:2.55,rise:.78,wall})
  pitch(s,0,eaves,-depth/2,s.w,depth,3.18,tile,wall)
  const side=projection(b,'castle-street',face(s,-s.w/2-.21,-depth/2,-pi/2),
    {width:depth,base:-.9,top:eaves,depth:.23,wall:finish(red)})
  for(const x of [-3.75,-.82,2.17]){
    for(const [y,height] of [[1.7,1.81],[4.91,1.82],[7.87,1.41]]){
      side.opening({...sash,id:'return-'+x+'-'+y,x,y,height,width:1.24,rows:y>7?3:4})
      brickHead(side,x,y+height/2,1.24)
    }
  }
  side.box(0,3.64,.079,depth,.21,.23,trim)
  const ground=b.elevation('tap',s,{base:-1.12,top:3.36})
  for(const x of [-4.67,-2.54,0,2.54,4.67]){
    for(const [y,height] of [[1.7,1.86],[4.94,1.91],[7.89,1.42]]){
      if(!x&&y<2)continue
      const a=y<2?ground:f,head=y+height/2
      a.opening({...sash,id:'light-'+x+'-'+y,x,y,width:1.23,height,rows:y>7?3:4})
      brickHead(a,x,head,1.25)
      a.box(x,head+.16,.073,.19,.38,.16,trim)
    }
    r.opening({...sash,id:'chamber-'+x,x,y:5.05,width:1.16,height:1.74})
  }
  for(const k of [-1,1]){
    stack(s,k*5.04,12.23,-5.45,4,brick)
    s.box(k*3.7,.19,.043,4.32,.51,.15,'#c1b59d')
  }
  s.box(0,3.64,.079,s.w,.21,.23,trim)
  s.box(0,3.32,.19,.35,.52,.36,trim)
  s.sign('THE LAMB INN',0,6.43,.078,5.29,.49,wine,'#f4d795')
  for(let i=-18;i<=18;i++)s.box(i*.312,9.2,.063,.172,.19,.21,trim)
  const {front:a}=streetRange({...data,id:'wallingford/lamb-east',from:[9743.3,17006.87],
    to:[9747,17006.7],eaves:9.65,depth:7.4,wall:finish(red),roof:{rise:1.3,cover:slate}})
  for(const y of [1.69,4.94,7.91]){
    for(const x of [-.92,0,.92])a.opening({...sash,id:'triplet-'+x+'-'+y,x,y,width:x?.61:1.11,
      height:y>7?1.48:1.81,lights:x?2:3,rows:y>7?3:4})
    a.box(0,y+1.55,.064,a.w,.18,.21,red)
  }
  a.box(0,9.84,0,a.w,.75,.33,red)
  a.box(0,9.41,.08,a.w,.21,.37,trim)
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
      period:1911,source:source+', NHLE 1368919, POX0119867',inferred:'Glazing bars, paint and lettering',
      from,to,depth:d,eaves:h,wall:finish(east?'#918579':red),roof:{rise:1.19,cover:slate}})
    const n=east?3:6,p=f.w/n
    f.course({y:.055,height:.95,z:.065,depth:.26,material:'#9e9181'})
    for(let j=0;j<10;j++)f.course({y:.692+j*.34,height:.324,z:.052,depth:.19,material:dress})
    for(let j=0;j<n;j++){
      const x=p*(j+.5)-f.w/2
      if(!j||(!east&&j===5)){
        f.door({id:'door-'+j,x,width:1.36,height:2.55,paint:green,fanlight:'round',fanHeight:.69})
      }else{
        f.opening({id:'arcade-'+j,kind:'segmental',x,y:2.05,width:1.48,height:2.62,
          lights:2,bars:2,trim:'#453e36'})
        f.box(x,.69,.15,1.71,.13,.37,dress)
      }
      arch(f,x,2.66,.79,.74,.186,.155,dress)
      f.box(x,3.42,.19,.31,.44,.29,trim)
    }
    f.box(0,4,.11,f.w,.16,.45,trim)
    if(!east)f.sign('LONDON COUNTY AND WESTMINSTER BANK',0,3.807,.171,11.56,.29,dress,'#443932')
    for(const [y,height,rows] of [[5.65,1.94,4],[8.72,1.43,3]]){
      for(const x of east?[-1.14,0,1.14]:[-4.62,-2.31,0,2.31,4.62]){
        const width=east?(x===0?1.26:.81):1.44
        f.opening({...sash,id:'sash-'+y+'-'+x,x,y,width,height,rows,lights:width<1?2:3})
        if(!east)brickHead(f,x,y+height/2,width)
      }
      for(const x of east?[-1.54,1.54]:[-4.55,-2.27,0,2.27,4.55])
        r.opening({...sash,id:'court-'+y+'-'+x,x,y,width:1.16,height,rows})
    }
    if(east){
      f.box(0,7.27,.034,f.w,.21,.09,red)
      brickHead(f,0,6.64,3.31)
      brickHead(f,0,9.46,3.31)
    }
    f.box(0,h+.29,0,f.w,.89,.38,east?'#918579':red)
    for(const [y,w] of [[-.29,.35],[-.12,.56],[.76,.44]])
      f.box(0,h+y,.07,f.w,.145,w,east?red:trim)
    stack(f,-f.w/2+.72,h+1,-d/2,4,brick)
  }
}

// NHLE 1284690. The entrance pair between two sets of coupled
// sashes is visible beside the bakery in POX0424482 (1987–89).
function bakeryRow(){
  const {front:f}=streetRange({id:'wallingford/high/13-15',period:1905,source:source+', NHLE 1284690, POX0424482',
    inferred:'Door colours, pane divisions and rear depth',from:[9849,17010.5],to:[9839,17010.7],
    depth:8.3,eaves:5.47,wall:finish(lime),roof:{rise:2.86,cover:tile}})
  for(const k of [-1,1]){
    f.door({id:'entry-'+k,x:k*.68,kind:'glazed',width:1.07,height:2.31,paint:k<0?wine:green})
    f.opening({...sash,id:'bedroom-'+k,x:k*2.94,y:4.16,width:1.35,height:1.62,lights:2,rows:2})
    for(const u of [-1,1])f.opening({...sash,id:'pair-'+k+'-'+u,x:k*2.94+u*.62,
      y:1.48,width:1.12,height:1.74,lights:2,rows:2})
    f.box(k*2.94,2.52,.08,2.67,.147,.23,trim)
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
    source:source+', NHLE 1182080, POX0119865/6, BLB 101182080-1738',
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
  for(const [y,h,d,c] of [[4.22,.17,.28,trim],[4.36,.085,.37,trim],[7.98,.16,.24,rubbed],
    [8.12,.08,.32,red],[11.51,.19,.37,red],[11.67,.13,.53,rubbed]])
    f.box(0,y,.105,f.w,h,d,c)
  for(let i=-23;i<=23;i++)f.box(i*.313,11.35,.17,.151,.17,.23,red)
  // Three stone treads and the green, partly glazed door under the
  // segmental hood. Five pale metopes alternate with narrow triglyphs.
  for(let i=0;i<3;i++)f.box(0,.08+i*.164,.51-i*.125,2.13-i*.17,.165,1.05-i*.25,'#b8afa1')
  f.door({id:'hall',width:1.17,height:2.48,sill:.49,paint,kind:'panelled'})
  for(const k of [-1,1]){
    for(let i=0;i<3;i++)f.box(k*.267,1.52+i*.523,.139,.393,.402,.038,'#263034')
    f.box(k*.891,1.68,.183,.31,2.59,.27,paint)
    for(let i=-2;i<=2;i++)f.box(k*.891+i*.054,1.75,.329,.022,2.23,.038,'#263732')
    for(const y of [.57,2.92,3.05])f.box(k*.891,y,.216,.411,.105,.36,trim)
  }
  f.box(0,3.261,.178,2.21,.339,.25,paint)
  for(let j=-2;j<=2;j++)f.box(j*.376,3.261,.326,.162,.162,.074,trim)
  for(let j=0;j<6;j++)f.box((j-2.5)*.376,3.261,.343,.119,.317,.112,trim)
  f.box(0,3.482,.209,2.38,.136,.444,trim)
  arch(f,0,3.54,1.18,.493,.237,.151,trim)
  for(let i=-10;i<=10;i++){
    const height=.478*Math.sqrt(1-(i/10.7)**2)
    f.box(i*.105,3.53+height/2,.109,.108,height,.11,paint)
  }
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
  arch(g,.19,3.02,1.16,.19,.162,.125,'#c2b396')
  g.opening({id:'over-gate',kind:'casement',x:-.14,y:4.55,width:1.55,height:1.33,lights:2,rows:3})
  g.box(-.14,3.83,.08,1.79,.11,.26,trim)
  stack(g,1.01,8.71,-3.62,2,brick)
}

// North side opposite Calleva House. POX0119865 shows the low rail
// plinth and two canted bays. POX0119866 (1911) confirms the gabled
// skyline. The OS does not resolve the bay faces or the garden gates.
function pairedGables(){
  for(const [id,a,b,k] of [['west',9880.54,16998.78,1],['east',9888.31,16999.27,-1]]){
    const {ends}=streetRange({id:'wallingford/high/bay-'+id,period:1911,
      source:source+', Taunt POX0119865, POX0119866',
      inferred:'Setback, roof pitch, entrance hand, paint and upper sash divisions',
      from:[a+.318,b-5.12],to:[a,b],depth:7.72,eaves:6.48,gableEnds:[1],
      wall:finish('#975746'),roof:{rise:3.24,cover:slate}})
    const f=ends[1],x=-k*.92
    f.bay({id:'parlour',x,y:1.88,width:4.12,frontWidth:2.32,projection:1.07,
      height:2.07,lights:2,columns:1,rows:2,base:.12,top:3.24,surround:'#bcab91'})
    f.box(x,3.27,.57,4.15,.16,1.24,trim)
    f.box(x,3.72,.58,4.21,.121,1.59,slate,0,0,.57)
    f.door({id:'entry',x:k*2.43,width:1.09,height:2.47,paint:green,fanlight:'square',fanHeight:.42})
    for(const u of [-2.14,-.03,2.1]){
      f.opening({...sash,id:'first-'+u,x:u,y:4.95,width:1.18,height:1.96,lights:2,rows:2})
      brickHead(f,u,5.94,1.18)
    }
    f.opening({id:'loft',kind:'casement',x:0,y:7.29,width:1.18,height:1.19,lights:2,rows:3})
    for(const sign of [-1,1])f.beam(0,9.73,.131,sign*3.98,6.4,.131,.178,'#543e31')
    const u=-k*1.07
    f.box(u,-.07,1.55,5.44,1.17,.29,finish(red))
    f.box(u,.54,1.55,5.52,.107,.38,'#bdaf99')
    f.obstacle(u,1.55,5.45,.29)
    for(const y of [.67,1.11])f.box(u,y,1.55,5.41,.04,.043,'#343432')
    for(let i=-12;i<=12;i++)f.box(u+i*.219,.911,1.55,.029,.65,.034,'#343432')
    stack(f,-k*2.84,7.25,-3.8,3,brick)
  }
}

const fronts=[
 [9438,17014,9453,17015,5.2,5.1,2.4,4,red],
 [9480,17015,9497,17015,4.2,5,1.9,5,red],
 [9497,17015,9508,17015.5,10,5.9,2.7,3,wash],
 [9541,17019,9546,17020,10,5.5,2.1,2,red],
 [9561,17021,9572,17021,7,5.3,2.3,3,wash],
 [9666,17014,9680,17013,8,5.4,2.3,4,buff],
 [9680,17013,9693,17012,10,5.5,2.1,4,wash,blue],
 [9693,17012,9699,17011.5,7,5.7,2.4,2,red,green],
 [9700,17011,9710,17010.5,11,7.9,2.7,3,lime,wine],
 [9710,17010.5,9724,17009,8.8,7.4,2.9,4,red,blue],
 [9796,17004.8,9807,17004,8.2,6.7,2.8,3,red,green],
 [9807,17004,9819,17002.8,7,5.8,2.3,3,lime,blue],
 [9820,17002,9830,17001.5,7.7,6.6,2.7,3,buff],
 [9830,17001.5,9838,17001,10,6.4,2.8,3,red],
 [9840,17001,9847,17000.7,9,6.1,2.6,2,wash],
 [9860,17000,9870,17000,10,7.8,2.6,3,red],
 [9870,17000,9880,17000.5,9.6,6.4,2.2,3,lime],
 [9896,17001.5,9899.4,17002,7,5.7,2,1,red],
 [9900,17002,9911,17002,9,7.9,2.6,3,wash],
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
  for(const [line,,,sections] of wallingfordRoads){
    const normals=mitres(line)
    const edge=k=>line.map(([a,b],i)=>{
      const d=k*(sections[i].width/2+.19)
      return [a+d*normals[i][0],b+d*normals[i][1]]
    })
    parcel([...edge(-1),...edge(1).reverse()],macadam)
  }
  stoneHall()
  flintHouse()
  lamb()
  highBank()
  calleva()
  churchTerrace()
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
 [9861.3,16989.9,9860.9,16975.4,7.29,5.62,red],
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
    source:source+', NHLE 1182244',inferred,from,to,depth,eaves,wall,roof:{rise,cover:tile}}).front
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
  hall.door({id:'entrance',x:centre,width:1.34,height:2.36,paint:green,fanlight:'square',fanHeight:.75})
  arch(hall,centre,2.49,.77,.73,.19,.15,trim)
  for(const k of [-1,1]){
    const x=centre+k*1.21
    hall.cyl(x,1.67,.94,.15,.19,3.33,trim,14)
    for(const y of [.15,3.23])hall.box(x,y,.94,.49,.26,.49,trim)
    hall.obstacle(x,.94,.49,.49)
    stack(hall,k*8.79,11.61,-3.57,3,brick)
  }
  hall.box(centre,3.49,.63,3.21,.36,1.39,wash)
  for(let i=-4;i<=4;i++)hall.box(centre+i*.34,3.48,1.35,.12,.29,.084,buff)
  hall.box(centre,3.76,.67,3.44,.18,1.51,trim)
  hall.box(0,9.12,.09,hall.w,.66,.34,wash)
  hall.box(0,8.76,.17,hall.w,.17,.46,trim)
  const lodge=house('stone-lodge',[9455,17015],[9461,17015],10,3.72,3.25,material('rubble','#ada28e'))
  lodge.door({id:'lodge-entry',x:-2,width:.98,height:2.23,paint:green})
  for(const x of [0,1.9])lodge.opening({...sash,id:'lodge-'+x,x,y:1.64,width:1.09,height:1.56,rows:3})
  lodge.box(1.85,4.56,-1.82,1.66,1.94,3.44,wash)
  lodge.box(1.85,5.56,-1.79,1.81,.14,3.68,slate)
  lodge.box(1.85,4.56,-.08,1.12,1.34,.07,{window:{kind:'sash',lights:3,rows:2,glass:'#394349',trim,sill:trim}})
}

// NHLE 1059630, 52–53. Three cross-gables and first-floor stone
// mullions; the flint wall extends back as a separate long range.
function flintHouse(){
  const spec={period:1905,source:source+', NHLE 1059630',inferred,wall:material('rubble','#89877a')}
  const {front:f}=streetRange({...spec,id:'wallingford/flint-house',from:[9508,17015.5],to:[9522.7,17016.25],
    depth:8.28,eaves:6.65,roof:{rise:3.12,cover:tile}})
  for(const i of [-1,0,1]){
    const x=i*4.84
    f.opening({...sash,id:'lower-'+i,x,y:1.73,width:2.43,height:1.76,lights:3,kind:i>0?'casement':'sash'})
    f.opening({id:'upper-'+i,kind:'square',x,y:4.97,width:2.78,height:1.99,lights:4,rows:2})
    f.box(x,6.11,.12,3.2,.14,.28,trim)
    const g=face(f,x,-2.07,pi/2)
    pitch(g,0,6.57,0,4.34,4.67,3.08,tile,spec.wall,[1])
    for(const k of [-1,1])f.beam(x+k*2.38,6.53,.18,x,9.71,.18,.17,i?trim:brick)
    f.box(x,7.53,.13,i?1.27:1.81,1.32,.08,{window:{kind:'square',lights:i?2:3,rows:2,glass:'#364046',trim,sill:trim}})
  }
  for(const k of [-1,1]){
    const x=2.42*k
    f.door({id:'door-'+k,x,width:1.03,height:2.21,paint:green,fanlight:'square',fanHeight:.5})
    if(k<0)arch(f,x,2.29,.71,.66,.18,.17,trim)
    else f.box(x,2.88,.22,1.59,.15,.62,trim)
  }
  stack(f,-5.58,9.44,-4.1,3,brick)
  const {front:wing}=streetRange({...spec,id:'wallingford/flint-cottage-wing',
    from:[9522.7,17016.25],to:[9531,17017],depth:4.3,eaves:3.52,wall:finish(red),roof:{rise:2.15,cover:tile}})
  for(const x of [-2,2])wing.opening({...sash,id:'light-'+x,x,y:1.68,width:1.29,height:1.72})
}
