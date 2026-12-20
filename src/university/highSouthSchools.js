import {material} from '../architecture/materials.js'
import {streetRange,projection,stoneLight} from '../architecture/stoneRange.js'
import {run,face,wall,pediment,arch,ash,trim,stone,shadow,slate,iron,lead,sides,pi,surface} from '../architecture/range.js'

// The High Street entrance follows Jackson's engraving, including the open
// lantern, the advance of the corner bays and the five registers of lights.
// The carvings are reduced reliefs. The tall room roofs follow the EA DSM.
const clipsham=material('ashlar',ash),dress=material('ashlar',stone)
const roof={kind:'pitched',cover:material('slate',slate)}
const schools={period:1905,wall:clipsham,
  source:'Oxford History, 77–82 High Street. Jackson’s c.1882 engraving, c.1905 postcard and view from Merton Street. OS east plate and EA DSM.',
  inferred:'Storey levels, carving, roof structure and service openings.'}
const name=id=>'high-street/77-82/'+id

function pinnacle(f,x,y){
  f.box(x,y+.34,.18,.305,.74,.301,ash)
  f.box(x,y+.699,.18,.409,.127,.415,trim)
  f.cyl(x,y+1.271,.18,.037,.249,1.044,trim,4)
  f.ball(x,y+1.826,.18,.113,.165,.113,trim)
}
function chimney(f,x,y,z){
  f.box(x,y,z,1.714,5.235,.832,stone)
  for(let i=-1;i<=1;i++)f.box(x+i*.638,y,z,.477,5.313,1.068,trim)
  for(const dy of [1.911,2.329])f.box(x,y+dy,z,1.981,.191,1.216,trim)
}
function crest(f,x,y,r){
  f.cyl(x,y,.243,r,r,.188,shadow,8,0,pi/2)
  f.box(x,y,.367,r*1.148,r*1.14,.133,ash)
  f.box(x,y,.464,r*1.216,.109,.133,trim)
  f.box(x,y,.462,.107,r*1.231,.145,trim)
}
function screen(f,w,h,n){
  for(const dy of [0,1.443])f.box(0,h+dy,.069,w+.16,.217,.531,trim)
  for(let i=0;i<=n;i++){
    f.box((i/n-.5)*w,h+.693,.082,.176,1.357,.327,trim)
    if(i<n){
      const u=((i+.5)/n-.5)*w
      for(const k of sides)f.beam(u+k*w/(n*2),h+.968,.095,u,h+1.416,.095,.146,ash)
    }
  }
  for(const k of sides)pinnacle(f,k*w*.48,h+1.322)
}
function lantern(f){
  const c='#69675c'
  f.cyl(0,18.146,-6.3,1.877,1.877,4.227,stone,8)
  for(const [h,r] of [[19.976,1.799],[22.582,1.244]]){
    f.cyl(0,h,-6.3,r*1.141,r*1.141,.249,trim,8)
    f.cyl(0,h+2.447,-6.3,r*1.05,r*1.22,.363,c,8)
    for(let i=0;i<8;i++){
      const u=i*pi/4
      const b=face(f,r*Math.sin(u),r*Math.cos(u)-6.3,u)
      b.cyl(0,h+1.226,0,.156,.192,2.427,ash,8)
      for(const k of sides)b.beam(0,h+1.858,0,k*r*.354,h+2.331,-r*.148,.213,trim)
    }
  }
  f.cyl(0,25.861,-6.3,.225,1.593,1.884,c,8)
  f.cyl(0,26.948,-6.3,.118,.458,.969,c,8)
  f.cyl(0,27.771,-6.3,.046,.077,1.487,iron)
  f.box(0,28.093,-6.3,.996,.073,.091,iron)
}
function porch(model,f){
  const p=projection(model,'porch',face(f,0,2),{width:6.355,base:-.2335,top:5.9795,depth:2.146,wall:dress})
  f.block(0,1,6.38,2)
  p.door({id:'main-door',x:0,width:2.356,height:3.17,sill:.12,kind:'boarded',paint:'#65503b',
    trim:iron,paired:true,fanlight:'round',fanHeight:1.32})
  arch(p,0,3.414,1.235,1.253,.224,.213)
  for(const k of sides){
    p.box(k*1.43,2.07,.28,.276,4.312,.47,trim)
    p.box(k*2.13,3.43,.279,1.53,.181,.51,trim)
    p.box(k*2.13,3.72,.208,1.39,.296,.39,stone)
  }
  for(const x of [1.331,2.847,-1.331,-2.847]){
    p.cyl(x,1.706,.338,.167,.232,3.542,trim,10)
    for(const y of [.424,3.408])p.box(x,y,.309,.581,.333,.579,trim)
  }
  for(const k of sides){
    p.box(k*2.116,2.017,.066,1.047,2.354,.134,iron)
    crest(p,k*2.056,4.16,.552)
  }
  p.box(0,4.981,.231,6.753,.281,.71,trim)
  screen(p,6.292,4.961,11)
  p.box(0,6.655,.218,2.847,3.174,.274,ash)
  crest(face(p,0,.185),0,6.443,.938)
  pediment(face(p,0,.358),0,8.007,3.153,.812)
  pinnacle(p,0,8.691)
}
function entrance(){
  const depth=12.781
  const {model,front:f,ends}=streetRange({...schools,id:name('entrance'),from:[882.34,266.23],to:[845.89,259.94],
    depth,eaves:14.087,bays:5,storeys:[4.11,10.32],roof:{...roof,rise:4.985},gableEnds:sides})
  for(const y of [.679,1.628,12.977,13.971])f.box(0,y,.103,f.w,.249,.428,trim)
  const span=f.w/5
  for(let i=-2;i<=2;i++){
    const x=i*span,corner=Math.abs(i)===2
    const b=corner?projection(model,i<0?'east-bay':'west-bay',face(f,x,1.085),
      {width:span,base:-1.2115,top:14.0755,depth:1.214,wall:clipsham}):face(f,x,0)
    if(corner){
      f.obstacle(x,.549,span,1.121)
      for(const y of [.612,1.644,12.758,13.927])b.box(0,y,0,span+.22,.252,.424,trim)
      screen(b,span,14.009,8)
      chimney(f,x,16.881,-1.664)
      chimney(f,x,16.881,-10.254)
      const k=Math.sign(i),end=ends[k],offset=k*(5.643-depth/2)
      screen(face(end,offset,0),13.55,14.022,14)
      for(let a=-1;a<=1;a++)for(const [j,y] of [4.2,10.913].entries())
        stoneLight(end,'floor-'+j+'-bay-'+(a+2),offset+a*3.761,y,1.987,3.358,2)
      pediment(end,offset,14.253,11.536,4.762)
      stoneLight(end,'attic',offset,16.251,1.243,2.291,2)
    }
    // The projecting rooms have a solid band of carving between
    // the registers. Only the recessed centre has uninterrupted glass.
    if(corner){
      stoneLight(b,'lower',0,4.11,5.16,4.18,4)
      stoneLight(b,'upper',0,10.32,5.16,4.08,4)
      b.box(0,7.241,.058,5.34,2.05,.213,stone)
      for(let j=0;j<4;j++){
        const x=(j-1.5)*1.29
        b.box(x,7.23,.186,1.122,1.69,.17,ash)
        crest(b,x,7.28,.464)
        for(const k of sides)b.box(x+k*.59,7.24,.238,.082,2.01,.151,trim)
      }
    }else if(i)stoneLight(f,i<0?'east-hall':'west-hall',x,7.155,5.161,10.226,4,4)
    else stoneLight(f,'above-porch',0,10.472,5.161,3.592,4)
    for(let n=0;n<4;n++){
      const u=(n-1.5)*1.29
      for(const y of corner?[6.15,12.32]:[12.32]){
        arch(b,u,y-.59,.549,.56,.131,.11)
        for(const k of sides)b.beam(u+k*.544,y-.55,.148,u+k*.544,y,.148,.115,trim)
      }
    }
    for(const k of sides){
      const u=k*(span/2-.217)
      b.box(u,6.601,.224,.449,14.599,.577,trim)
      for(const y of [1.362,7.543,13.131])b.box(u,y,.317,.596,.257,.769,stone)
      if(!corner)pinnacle(b,u,13.987)
    }
  }
  // High elevation on the c.1905 postcard (Oxford History 77–82).
  for(const k of sides){
    const b=face(f,k*span*2,1.085)
    for(const y of [6.261,8.244]){
      b.box(0,y,.166,span,.182,.61,trim)
    }
    for(const x of [-2.62,2.62])for(let j=0;j<5;j++)
      b.box(x,2.93+j*2.02,.212,.17,1.83,.46,stone)
    chimney(f,k*span*1.41,16.62,-8.11)
  }
  for(let i=-1;i<=1;i++){
    const x=i*span
    for(const k of sides)f.box(x+k*2.69,7.161,.15,.236,10.57,.57,trim)
  }
  porch(model,f)
  lantern(f)
}
// Jackson's Delegacy, 1887–88 (HE 1369365). Oxford History 74–76,
// 2018 elevation and transcription of the five inscription stones.
// Arcaded spandrels, shields and gable crosses are simplified.
function delegacy(){
  const {model,front:s,rear:back}=streetRange({
    id:'high-street/74-76',period:1905,from:[906.74,270.61],to:[886.74,266.99],
    depth:10.87,eaves:10.949,bays:3,storeys:[2.44,6.212,9.506],wall:clipsham,roof:{...roof,rise:4.014},
    source:'Oxford History, 74–76 High Street, 2018 photograph and Jackson’s Oxford Journal, 15 October 1887. HE 1369365.',
    inferred:'Caen and Gibraltar stone colours, carving, secondary fronts and rear bay divisions.'})
  for(let j=-2;j<=2;j++)for(const [i,y] of [2.4,6.1,9.42].entries())
    stoneLight(back,'floor-'+i+'-bay-'+(j+3),j*3.66,y,1.94,2.16,2)
  for(const k of sides){
    const x=k*(s.w/2-.14)
    s.cyl(x,7.74,.143,.292,.292,5.98,stone,8)
    for(const y of [5.32,7.72,10.44])s.cyl(x,y,.143,.41,.41,.19,trim,8)
    s.cyl(x,11.27,.143,.032,.38,1.54,slate,8)
    for(const [i,u] of [1.58,2.96].entries())
      stoneLight(s,(k<0?'east':'west')+'-slit-'+(i+1),k*u,2.44,.446,2.53,1)
  }
  const words=['THOMAS GRAHAM JACKSON A.M.','ARCHITECTUS COLL. WADH. NUP. SOC.','A.D. 1887','HAS AEDES A','FUNDAMENTIS EREXIT']
  for(let i=-2;i<=2;i++){
    const x=i*s.w/5
    s.box(x,4.396,.133,s.w/5-.039,.42,.29,stone)
    s.sign(words[i+2],x,4.393,.288,3.88,.282,stone,'#604f37')
  }
  for(let i=0;i<36;i++){
    const w=s.w/36,x=(i-17.5)*w
    for(const y of [5.04,7.43]){
      s.box(x,y,.054,w-.076,.55,.132,shadow)
      for(const k of sides)s.beam(x+k*.23,y+.092,.181,x,y+.33,.181,.068,trim)
      s.box(x-w/2,y,.143,.077,.7,.135,trim)
    }
  }
  for(const y of [.851,4.106,4.627,7.811])s.course({y,z:.121,height:.19,depth:.451,material:trim})
  for(const i of [-1,0,1]){
    const w=s.w/3,x=i*w,b=face(s,x,0)
    const roof=face(b,0,-2.5,pi/2)
    for(const k of sides){
      roof.box(0,12.934,k*w/4,5.172,.144,Math.hypot(w/2,4.027),slate,0,0,k*Math.atan2(8.054,w))
      b.box(k*2.748,6.224,.073,1.217,2.887,.203,shadow)
      crest(b,k*2.748,6.142,.485)
      for(const dx of [2.133,2.991,3.413])b.box(k*dx,6.268,.259,.129,3.036,.195,trim)
    }
    b.gable(0,10.924,-.051,.312,4.096,w,ash,pi/2)
    for(const k of sides)b.beam(k*w/2,10.939,.086,0,15.064,.086,.177,trim)
    b.box(0,15.417,0,.125,1.61,.173,trim)
    b.box(0,15.79,0,.95,.121,.16,trim)
    for(const k of sides){
      b.ball(k*.46,15.8,0,.12,.16,.108,trim)
      b.beam(k*.66,14.45,.18,k*.19,15.32,.18,.136,trim)
    }
    const bay='bay-'+(i+2)
    stoneLight(s,bay+'-upper',x,9.506,3.127,2.824,4)
    pediment(b,0,11.145,3.517,1.102)
    stoneLight(s,bay+'-first',x,6.212,3.342,2.103,4,0)
    for(let j=-1.5;j<=1.5;j++)arch(b,j*.821,6.827,.367,.394,.153,.079)
    for(const k of sides)for(let j=0;j<2;j++){
      const x=k*(2.08+j*.66)
      arch(b,x,6.79,.308,.38,.14,.071)
      b.box(x-.309,6.18,.139,.074,2.07,.093,trim)
    }
    if(i)stoneLight(s,bay+'-ground',x,2.472,2.126,2.096,3)
    else{
      s.door({id:'main-door',x:0,width:1.83,height:2.53,sill:.399,kind:'panelled',paired:true,
        fanlight:'round',fanHeight:.82})
      for(const k of sides)b.box(k*1.135,1.772,.157,.27,3.646,.445,trim)
      for(let j=0;j<3;j++)b.box(0,.076+j*.117,.78-j*.236,2.43,.164,.53,stone)
      arch(b,0,3.005,1.041,.751,.242,.196)
    }
    if(i)chimney(s,x,13.773,-6.188)
  }
  const end=model.elevation('king-street',face(s,-s.w/2,-5.437,-pi/2),{width:10.87,base:-1.42})
  for(const j of sides)for(const [i,y] of [2.612,6.438,9.679].entries())
    stoneLight(end,'floor-'+i+(j<0?'-left':'-right'),j*2.28,y,2.105,2.488,3)
}
function range(id,from,to,d,n,centre=false){
  const hall=streetRange({...schools,id:name(id),from,to,depth:d,eaves:13.118,bays:n,storeys:[2.841,8.837],
    wall:dress,roof:{...roof,rise:5.838}})
  const {front:s,rear:r}=hall
  for(const f of [s,r]){
    for(const y of [1.082,4.883,12.853])f.box(0,y,.119,s.w,.247,.483,trim)
    for(let i=0;i<n;i++){
      const x=((i+.5)/n-.5)*s.w
      if(centre&&i===Math.floor(n/2))continue
      stoneLight(f,'lower-'+(i+1),x,2.841,2.23,2.516,3)
      stoneLight(f,'upper-'+(i+1),x,8.837,3.17,6.149,4,3)
      const u=x-s.w/(2*n)
      f.box(u,6.132,.144,.516,13.998,.879,ash)
      for(const y of [1.095,4.889,12.775])f.box(u,y,.235,.756,.245,1.057,trim)
      for(const k of sides)f.box(x+k*1.663,8.81,.086,.166,6.34,.383,trim)
      if(i%3===1&&f===s)chimney(s,x,15.73,-d*.23)
    }
  }
  return hall
}
// East-facing courtyard, Oxford History 77–82, Merton Street view.
// The tablet, roundels, urns and ironwork are relief approximations.
function stairTower({model,front:s}){
  const b=projection(model,'stair-tower',face(s,0,1.9),
    {width:6.49,base:-1.21,top:18.23,depth:2.02,wall:clipsham})
  s.block(0,.92,6.49,1.91)
  for(const y of [.69,5.32,11.78,17.83]){
    b.course({y,z:.228,height:.39,depth:.454,material:trim})
    b.course({y:y-.36,z:.183,height:.175,depth:.364,material:stone})
    for(const k of sides){
      b.box(k*3.425,y,-.91,.36,.39,2.73,trim)
      b.box(k*3.35,y-.36,-.91,.21,.175,2.55,stone)
    }
  }
  for(const k of sides)for(const x of [1.89,2.83])for(const [y,h] of [[2.91,4.5],[8.48,5.87],[14.89,5.54]]){
    b.cyl(k*x,y,.32,.191,.264,h,trim,10)
    for(const t of sides)b.box(k*x,y+t*(h/2-.25),.32,.68,.32,.64,trim)
  }
  b.door({id:'court-door',x:0,width:1.87,height:3.03,sill:.12,paired:true,
    kind:'panelled',fanlight:'round',fanHeight:1.24})
  arch(b,0,3.27,1.11,1.15)
  for(const [i,y] of [8.31,15.95].entries()){
    stoneLight(b,'landing-'+(i+1),0,y,2.2,2.52,2)
    arch(b,0,y+1.27,1.19,.75,.212,.226)
  }
  b.cyl(0,13.25,.196,.873,.873,.39,trim,24,0,pi/2)
  b.cyl(0,13.25,.41,.708,.708,.076,lead,24,0,pi/2)
  arch(b,0,18.11,2.16,1.82,.133,.351)
  b.cyl(0,18.03,-.42,1.82,1.82,.218,ash,32,0,pi/2)
  crest(b,0,18.77,.66)
  for(const k of sides)pinnacle(b,k*2.95,18.06)
}
function courtGate(){
  const f=run(900.9,293.95,891.18,324.95)
  for(const k of sides){
    for(const u of [2.42,8.76,15.48]){
      const x=k*u,h=u===2.42?4.11:3.46
      f.box(x,h/2-.34,0,.73,h+.68,.73,stone)
      for(const y of [.36,h-.31,h])f.box(x,y,0,.957,.21,.96,trim)
      f.cyl(x,h+.43,0,.37,.173,.676,ash,10)
      f.ball(x,h+.96,0,.195,.314,.195,trim)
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
export function examinationSchools(g){
  entrance()
  delegacy()
  // OS east plate, from the west service passage to the Merton Street
  // screen. The long examination rooms turn slightly across the site.
  range('north-room',[894.51,280.93],[836.89,270.23],13.69,11)
  stairTower(range('west-room',[840.45,315.21],[846.92,285.87],13.26,5,true))
  range('south-room',[885.96,324.62],[823.6,311.74],12.58,12)
  wall(886.74,266.99,882.34,266.23,3.043)
  // Set-back service wing at the west end and south stair by the
  // Merton plots. OS gives the outline, smaller openings conjectural.
  const {front:office}=streetRange({...schools,id:name('office'),from:[845.56,260.04],to:[839.67,258.7],
    depth:11.86,eaves:10.12,wall:dress,roof:{...roof,rise:3.47},storeys:[2.46,6.08,8.86]})
  for(const [i,y] of [2.46,6.08,8.86].entries())stoneLight(office,'floor-'+i,0,y,3.12,2.18,4)
  for(const y of [.69,4.65,9.94])office.box(0,y,0,office.w,.16,.43,trim)
  const {front:stair,rear:returnWall}=streetRange({...schools,id:name('south-stair'),
    from:[823.23,324.42],to:[820.1,336.02],depth:8.34,eaves:9.84,wall:dress,
    roof:{...roof,rise:3.88},storeys:[2.39,6.49]})
  for(const f of [stair,returnWall])for(const [i,x] of [-3.13,0,3.13].entries())
    for(const [j,y] of [2.39,6.49].entries())stoneLight(f,'floor-'+j+'-bay-'+(i+1),x,y,1.72,2.78,2)
  wall(904.83,281.46,900.9,293.95,1.27)
  wall(891.18,324.95,886.81,336.518,2.193)
  wall(886.81,336.518,882.868,335.562,2.193)
  courtGate()
  surface(g,869.25,305.45,49.1,29.81,.196,.062,'#bdac92')
  for(const k of sides)for(const j of sides)
    surface(g,869.25+k*9.96-j*1.36,305.45+k*1.98+j*6.63,16.42,10.12,.196,.092,'#78824a')
}
