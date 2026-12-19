import {site} from '../../core/site.js'
import {facade,facingDepth} from '../../core/facade.js'
import {framedSash} from '../../core/sash.js'
import {face,run,pitch,arch,door,iron,pane,oak,trim,sides,pi} from '../central/highSouthStone.js'
import {masonry} from '../west/castle.js'
import {parcel,path,gravel,lawn,pasture} from '../../landscape/cover.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {house,boundary} from './ducklington.js'
import {hedge} from './duckWest.js'
import {hanboroughParish} from './churchHanboroughParish.js'

// OS 25-inch SP4212, Church Hanborough c.1902. E442350–442850,
// N212500–213150 EA 1 m DSM minus DTM used for surviving roof sections.
// Keep the OS yards, including ranges missing from the modern surface.
// The road widens between the school and inn. No later housing estate.
const limestone='#c6b69b',buff='#b9a887',slate='#565962',tile='#835242'
const stoneSlate='#7f715e',brick='#98553c',paint='#e9e0cb',sage='#4e5848'

function range(ends,d,h,r,roof=stoneSlate,wall=limestone){
  const s=run(...ends),w=s.w
  const back=face(s,0,-d,pi)
  masonry(s,0,h/2-.8,-d/2,w,h+1.6,d-2*facingDepth,wall)
  s.block(0,-d/2,w,d)
  for(const f of [s,back]){
    f.cut=facade(f,w,h,-1.6,(...args)=>masonry(f,...args,wall))
    f.box(0,h-.08,.069,w+.17,.128,.143,iron)
  }
  pitch(s,0,h,-d/2,w,d,r,roof,wall)
  return {s,back,d,h,top:h+r}
}

function stack({s,top,d},x,c=brick,n=2){
  const w=.4*n+.2
  masonry(s,x,top-.22,-d/2,w,2.54,.71,c,0,c===brick?'brick':'ashlar')
  for(const y of [.72,.97])s.box(x,top+y,-d/2,w+.17,.129,.83,c)
  for(let i=0;i<n;i++){
    const u=x+.4*(i-(n-1)/2)
    s.cyl(u,top+1.33,-d/2,.109,.143,.61,'#ac684a',9)
    s.cyl(u,top+1.61,-d/2,.144,.139,.097,'#a05a42',9)
    s.cyl(u,top+1.663,-d/2,.089,.089,.022,iron,9)
  }
}

function quoins({s,h},stone){
  const n=Math.round(h/.314)
  for(const k of sides)for(let i=0;i<n;i++){
    const w=(i%2?.34:.52),d=.86-w
    s.box(k*(s.w-w)/2,(i+.5)*h/n,-d/2,w+.057,h/n-.019,d+.055,stone)
  }
}

function casement(f,x,y,w=1.37,h=1.23,n=3,colour=paint){
  const z=f.cut?.(x,y,w,h)??.024
  framedSash(f.box,x,y,0,w,h,pane,colour,trim,n,3,1,z)
  f.box(x,y+h/2+.136,.019,w+.45,.16,.161,oak)
  for(let j=1;j<n;j++)f.box(x+w*(j/n-.5),y,z+.028,.068,h,.088,colour)
}

function service(ends,d,h,r,material=stoneSlate){
  const {s}=range(ends,d,h,r,material,buff)
  const count=Math.max(1,Math.floor(s.w/4))
  const width=Math.min(2.69,s.w/count-.62),height=Math.min(2.63,h-.25)
  for(let i=0;i<count;i++){
    const x=s.w*((i+.5)/count-.5)
    if(i%3===1){
      casement(s,x,1.48,1.21,.79,2,sage)
      continue
    }
    const z=s.cut(x,height/2,width,height)
    s.box(x,height/2-.24,z,width,height+.48,.081,oak)
    s.box(x,height+.095,.02,width+.41,.19,.23,oak)
    for(const k of sides){
      const u=x+k*width*.48
      for(const j of [.16,.84])s.box(x+k*width*.31,height*j,z+.063,.36*width,.068,.046,iron)
      s.beam(u,.21,z+.074,x+k*.061,height-.19,z+.074,.089,'#72563e')
    }
  }
  return s
}

// Geograph 8417869, former school from Church Road. Retain the three
// pointed classroom lights and tall chimney of the earlier range. The
// link glazing, from conversion to a dwelling, is omitted. The L.B.
// is marked at the north end of the school. Box pattern conjectural.
function school(){
  const classroom=range([-8397.73,-6391.15,-8389.73,-6400.63],5.61,3.96,1.76,slate)
  const {s}=classroom
  quoins(classroom,'#d3c4a6')
  for(const x of [-3.97,0,3.97]){
    const z=s.cut(x,2.07,1.84,1.72)
    framedSash(s.box,x,2.07,0,1.84,1.72,pane,paint,trim,3,3,1,z)
    for(const k of sides){
      s.box(x+k*1.004,2.09,.04,.172,1.88,.27,trim)
      s.box(x+k*1.056,2.919,.073,.364,.126,.335,trim)
      for(let j=0;j<6;j++){
        const t=j/6,T=(j+1)/6
        const edge=t=>x+k*1.02*(1-t*t)
        s.beam(edge(t),2.91+t*.851,.107,edge(T),2.91+T*.851,.107,.153,trim)
      }
    }
    // Recess just the fanlight above the transom. A complete disc
    // here would conceal the lower glazing and its two meeting rails.
    for(let j=0;j<10;j++){
      const t=(j+.5)/10,w=1.714*Math.sqrt(1-t*t)
      s.cut(x,2.93+t*.752,w,.076)
      s.box(x,2.93+t*.752,z,w,.077,.045,{inset:pane})
    }
    for(const dx of [-.31,.31])s.box(x+dx,3.262,z+.044,.053,.67,.058,paint)
    s.box(x,2.93,.018,1.87,.121,.146,paint)
    arch(s,x,2.93,.846,.75,-.028,.082,paint)
    s.box(x,1.167,.138,2.26,.151,.342,trim)
  }
  s.box(0,3.912,.093,s.w+.28,.136,.258,trim)
  for(const k of sides){
    const x=k*(s.w/2-.318)
    s.cyl(x,1.67,.158,.064,.064,3.91,paint,7)
    s.cyl(x,3.615,.158,.158,.064,.31,paint,8)
    const end=face(s,k*s.w/2,-classroom.d/2,k*pi/2)
    for(const j of sides)end.beam(j*2.934,3.93,.05,0,5.826,.05,.167,trim)
  }
  const room=range([-8405.84,-6392.33,-8390.17,-6410.03],4.88,3.64,1.74,slate)
  stack(room,-8.65,buff,1)
  stack(room,9.58,buff,1)
  door(room.s,-9.58,1.06,2.27,sage)
  for(const x of [-7.12,-2.33,2.54,7.49])casement(room.back,x,2.01,1.6,1.71,3)
  const chimney=face(room.s,-6.41,.01)
  masonry(chimney,0,1.65,0,1.46,5.47,.69,buff)
  masonry(chimney,0,5.5,0,.96,2.28,.69,buff)
  chimney.box(0,6.64,0,1.09,.17,.86,trim)
  for(const k of sides)chimney.beam(k*.68,4.32,.16,k*.43,4.97,.16,.22,buff)
  for(const x of [7.27,9.68])casement(room.s,x,1.97,1.58,1.77,3)
  service([-8402.9,-6385.13,-8400.12,-6388.36],3.64,2.27,1.14,slate)
  const letter=site(0,0,-8395.52,-6415.69,-pi/2)
  masonry(letter,0,.4,0,.86,2.45,.54,limestone)
  letter.box(0,1.677,0,.97,.13,.66,trim)
  letter.box(0,1.15,.279,.47,.66,.081,'#a33a30')
  letter.box(0,1.37,.327,.344,.056,.021,iron)
  letter.box(0,1.1,.33,.192,.23,.02,paint)
  for(let i=0;i<5;i++)letter.box(0,1.158-i*.027,.343,i%2?.14:.11,.009,.009,iron)
  letter.obstacle(0,0,.86,.54)
}

// The projecting windows in the surviving bar stop below the lintels.
// Use shallow painted frames and omit the much deeper glazed entrance.
// The extent of these fittings in 1902 is conjectural.
function barWindow(s,x,w,d){
  const f=face(s,x,d)
  s.cut(x,1.65,w,1.57)
  f.box(0,.81,-d/2,w+.113,.176,d+.16,paint)
  f.box(0,2.52,-d/2,w+.149,.133,d+.159,paint)
  f.box(0,2.641,-d/2,w+.23,.107,d+.261,slate,0,0,.145)
  framedSash(f.box,0,1.665,0,w,1.53,pane,paint,paint,6,3)
  for(const k of sides){
    f.box(k*w/6,1.665,.047,.066,1.54,.092,paint)
    const end=face(f,k*w/2,-d/2,k*pi/2)
    framedSash(end.box,0,1.665,0,d,1.53,pane,paint,paint,1,3)
    f.beam(k*w*.371,.42,-d,k*w*.371,.776,.014,.083,iron)
  }
  s.obstacle(x,d/2,w+.13,d+.08)
}

// Hand & Shears Inn, opposite the school. OS label and Geograph
// 5470711 (18 July 2017) looking north-east: continuous pale stone range, brick
// stacks, end return and narrow paired lights. Omit the recent
// projecting vestibule. Sign, threshold and service range inferred.
function handAndShears(){
  const inn=range([-8371.58,-6409.36,-8363.94,-6385.96],6.06,5.28,2.17,slate)
  const {s,d}=inn
  quoins(inn,'#c4b395')
  for(const x of [-11.1,-4.9,1.16,11.59])stack(inn,x,brick,x===1.16?3:2)
  for(const x of [-10.66,-7.64,-4.74,-1.49,2.27,5.13,7.82,10.48]){
    casement(s,x,4.21,1.03,1.32,2)
    if(x===-7.64||x===5.13){
      door(s,x,1.08,2.28,sage)
      s.box(x,.081,.31,1.54,.179,.71,buff)
      s.box(x,2.491,.211,1.61,.106,.59,slate,0,0,.14)
      for(const k of sides)s.beam(x+.647*k,2.209,.05,x+.647*k,2.43,.396,.067,oak)
    }else if(x>0)barWindow(s,x,x===10.48?1.91:1.79,x===10.48?.37:.266)
    else casement(s,x,1.61,1.28,1.51,3)
  }
  for(const x of [-11.98,-.52,12.11]){
    s.cyl(x,2.49,.107,.059,.059,5.41,iron,7)
    s.cyl(x,5.01,.107,.157,.064,.29,iron,8)
    for(const y of [.62,2.48,4.27])s.cyl(x,y,.107,.081,.081,.079,iron,7)
  }
  const end=face(s,s.w/2,-d/2,pi/2)
  end.cyl(0,5.44,.06,.392,.392,.135,trim,20,0,pi/2)
  end.cyl(0,5.44,.144,.294,.294,.068,sage,20,0,pi/2)
  for(const k of sides){
    end.cyl(k*.088,5.332,.188,.064,.064,.031,'#e2bd6d',10,0,pi/2)
    end.beam(k*.086,5.343,.207,-k*.131,5.609,.207,.038,'#e2bd6d')
  }
  for(const [name,y,w,h] of [['THE',4.779,.68,.231],['HAND',4.383,1.8,.454],
    ['AND',3.984,.86,.242],['SHEARS',3.582,2.39,.449]])
    end.sign(name,0,y,.059,w,h,'#c5b599','#483523')
  end.box(0,3.184,.073,2.83,.089,.168,oak)
  end.box(0,3.228,.077,2.89,.049,.18,trim)
  for(const x of [-2.46,2.46])end.box(x,.141,.084,.54,.77,.242,buff)
  const arm=face(s,3.54,1.03,pi/2)
  s.box(3.54,4.46,1.04,.082,.095,2.11,iron)
  s.beam(3.54,3.81,.08,3.54,4.46,1.36,.071,iron)
  arm.box(0,3.59,0,1.18,1.42,.089,'#792e20')
  arm.cyl(0,4.362,.011,.164,.164,.091,'#b99354',16,0,pi/2)
  for(const y of [2.88,4.283])arm.box(0,y,0,1.263,.075,.136,oak)
  for(const k of sides){
    arm.box(k*.423,4.33,0,.041,.23,.045,iron)
    const sign=face(arm,0,.049*k,k<0?pi:0)
    sign.sign('HAND',0,4.021,.006,.86,.255,'#792e20','#f6dfac')
    sign.sign('& SHEARS',0,3.148,.006,1.03,.213,'#792e20','#f6dfac')
    for(const j of sides){
      sign.cyl(j*.159,3.455,.026,.104,.104,.036,'#e6ba6a',12,0,pi/2)
      sign.beam(j*.13,3.5,.037,-j*.177,3.858,.037,.057,trim)
    }
  }
  const wing=range([-8358.13,-6387.88,-8353.15,-6389.46],6.54,5.08,1.69,slate)
  for(const y of [1.49,4.03])casement(wing.s,-.37,y,1.24,1.31,2)
  wing.s.box(-.37,2.718,.047,.57,.61,.083,iron)
  for(const y of [2.453,2.97])wing.s.box(-.37,y,.097,.502,.034,.037,'#b9a276')
  for(const x of [-10.42,-6.67,-3.05,1.09,4.29,8.52]){
    casement(inn.back,x,4.12,1.04,1.31,2)
    if(x>4)casement(inn.back,x,1.55,1.34,1.28,2)
  }
  service([-8345.9,-6390.89,-8354.05,-6414.01],5.67,3.11,2.21)
  service([-8363.67,-6404.54,-8357.99,-6406.42],6.33,3.11,1.18,slate)
  service([-8359.76,-6399.92,-8355.59,-6401.49],3.56,2.36,1.06,tile)
  parcel([[-8396,-6415],[-8371,-6417],[-8363,-6386],[-8397,-6385],[-8390,-6403]],gravel)
  parcel([[-8371,-6409],[-8354,-6416],[-8345,-6390],[-8364,-6386]],gravel)
}

// Surviving frontages of the north court, Geograph 8417870, SP4262
// 1294. The smaller roof at right has low eaves. Dormers omitted where
// their age is uncertain. Yard elevations and service doors inferred.
function northCourt(g){
  house([-8423.7,-6472.9,-8406.2,-6456.36],5.06,4.99,2.93,'wwddww','w-w-w-',stoneSlate,'lm')
  house([-8406.2,-6456.36,-8401.4,-6452.07],4.86,3.34,2.61,'ww','',stoneSlate,'')
  service([-8426.45,-6475.65,-8423.16,-6472.63],3.31,2.38,1.45)
  const low=range([-8394.12,-6439.3,-8375.37,-6454.76],6.78,3.12,3.63)
  door(low.s,-1.58,1.06,2.27,oak)
  for(const x of [-9.63,-5.81,2.07,6.22,9.89])casement(low.s,x,1.52,1.91,1.21,4)
  stack(low,-3.84,buff)
  stack(low,11.32,buff)
  service([-8382.8,-6464.07,-8387.48,-6471.67],3.77,2.37,1.47)
  service([-8385.04,-6473.61,-8376.01,-6479.82],3.76,2.57,1.79)
  house([-8348.97,-6451.97,-8365.14,-6469.47],6.14,4.49,2.78,'wwdwwdw','ww-w--w',stoneSlate,'mr')
  service([-8350.26,-6461.98,-8353.8,-6468.96],3.94,2.6,1.32,tile)
  path([[-8396,-6435],[-8375,-6448],[-8366,-6453]],3.19)
  parcel([[-8397,-6436],[-8375,-6453],[-8364,-6441],[-8388,-6431]],lawn)
  parcel([[-8422,-6469],[-8405,-6486],[-8386,-6468],[-8403,-6453]],lawn)
  boundary([[-8390,-6433],[-8378,-6428],[-8368,-6433]],.84)
  boundary([[-8419,-6471],[-8406,-6484],[-8395,-6474]],1.12)
  boundary([[-8387,-6429],[-8380,-6410]],.74)
  // Plot 119 on the corner of the approach. Two parallel ranges open
  // to the lane between them, with the gables presented to Church Road.
  const row=house([-8422.4,-6427.72,-8406.42,-6441.63],5.73,4.7,2.31,'dwwwdw','ww-ww-',slate,'lr')
  const gable=face(row,row.w/2,-2.865,pi/2)
  for(const y of [1.55,3.7])casement(gable,0,y)
  service([-8434.54,-6435.03,-8419.84,-6449.03],4.18,2.91,1.74)
  service([-8452.03,-6421.82,-8447.99,-6425.71],3.26,2.13,1.27,tile)
  path([[-8408,-6450],[-8417,-6456],[-8435,-6440]],2.21)
  hedge([[-8441,-6432],[-8427,-6423],[-8401,-6433]])
  hedge([[-8453,-6423],[-8467,-6407],[-8472,-6402]])
  for(const [a,b,h] of [[-8449,-6462,8],[-8454,-6446,12],[-8466,-6453,11],
    [-8444,-6457,6],[-8398,-6479,7],[-8372,-6475,6],[-8394,-6426,8]])tree(g,a,b,h)
}

// Church Cottage, NHLE 1052997, T.W. 1893. Central boarded door,
// common lintel and three-light casements. No later roof dormer.
function churchCottage(){
  const c=range([-8371.4,-6360.27,-8376.32,-6368.37],5.61,4.72,2.91)
  for(const x of [-2.7,2.7]){
    casement(c.s,x,1.48,1.83,1.39)
    casement(c.s,x,3.68,1.46,1.13)
    stack(c,x<0?-4.16:4.16)
  }
  const z=c.s.cut(0,1.04,1.02,2.08)
  for(let j=-3;j<=3;j++)c.s.box(j*.145,1,z,.14,2.19,.083,sage)
  c.s.box(0,2.32,.047,7.79,.178,.17,oak)
  c.s.box(0,.01,.157,1.43,.23,.52,trim)
  c.s.ball(.39,1.06,.018,.067,.067,.067,iron)
  c.s.sign('T.W.  1893',0,3.88,.029,.88,.29,trim,oak)
  service([-8385.2,-6363.61,-8380.78,-6356.37],3.25,2.42,1.38)
  service([-8381.49,-6370.25,-8375.73,-6373.02],5,2.46,1.29,tile)
  boundary([[-8384,-6374],[-8378,-6377],[-8376.95,-6375.15]],.91)
  boundary([[-8374.96,-6371.17],[-8366.07,-6353.51],[-8369.18,-6352.07]],.91)
  service([-8369.29,-6351.83,-8365.91,-6353.5],3.02,2.08,1.29)
}

// The post office at plot 300. Geograph 4835349 from SP4272 1273
// shows the high thatch abutting the stepped stone roofs. The exact
// location of the postal counter, signs and period glazing are unknown.
function postOffice(){
  const po=house([-8286.98,-6256.49,-8282.24,-6250.1],7.06,4.36,3.62,'wdw','w-w','#978565','l')
  po.sign('POST OFFICE',0,2.63,.139,2.64,.38,sage,'#ecd9ac')
  const pair=range([-8282.24,-6250.1,-8276.04,-6242.06],5.99,4.74,2.79)
  for(const x of [-3.84,-1.33,1.66,4.12]){
    casement(pair.s,x,3.59,1.26,1.13,2)
    casement(pair.s,x,1.44,1.41,1.21)
  }
  stack(pair,4.37,buff)
  service([-8268.75,-6251.55,-8267.23,-6258.05],2.85,2.39,1.73)
  house([-8229.39,-6245.22,-8231.89,-6226.14],5.99,4.41,2.52,'wwdwdw','ww-w-w',stoneSlate,'mr')
  service([-8236.25,-6231.35,-8231.38,-6230.47],5.56,2.78,1.34)
  service([-8233.01,-6245.84,-8224.16,-6244.56],3.02,2.38,1.36)
  const gp=site(0,0,-8269,-6221.5,-.21)
  gp.box(0,1.1,0,.163,3.42,.163,paint)
  gp.box(0,.09,0,.181,.96,.181,iron)
  gp.ball(0,2.82,0,.119,.121,.119,paint)
  gp.obstacle(0,0,.181,.181)
  for(const [name,a,y] of [['EYNSHAM',0,2.58],['LONG HANBOROUGH',2.18,2.33]]){
    const arm=face(gp,0,0,a)
    arm.box(.78,y,0,1.56,.214,.061,paint)
    for(const k of sides)arm.sign(name,.81,y,.036*k,1.32,.18,paint,iron,k===1?0:pi)
  }
}

// Rectory west of the churchyard, and its detached northern stables.
// The roof mass survives on the EA DSM, bay divisions and finish inferred.
function rectory(g){
  const r=range([-8486.48,-6352.32,-8474.82,-6356.27],13.95,6.04,3.34,slate)
  for(const f of [r.s,r.back])for(const x of [-3.81,0,3.81]){
    if(!x)door(f,0,1.18,2.57,sage)
    else casement(f,x,1.84,1.45,1.84,3)
    casement(f,x,4.52,1.31,1.63,3)
  }
  for(const k of sides){
    const f=face(r.s,k*r.s.w/2,-6.98,k*pi/2)
    for(const x of [-4.19,0,4.19])for(const y of [1.84,4.52])casement(f,x,y,1.46,1.69)
    stack(r,k*4.97,buff,4)
  }
  service([-8502,-6361.11,-8491,-6372.16],3.13,2.61,1.45,slate)
  service([-8487.1,-6383.29,-8483.1,-6373.52],4.65,2.97,1.81)
  service([-8486.84,-6384.64,-8477.98,-6388.49],2.64,2.37,1.46,tile)
  parcel([[-8489,-6365],[-8475,-6370],[-8454,-6342],[-8484,-6330]],lawn)
  path([[-8477,-6354],[-8474,-6363],[-8486,-6371]],2.41)
  hedge([[-8472,-6368],[-8468,-6359],[-8451,-6360]])
  boundary([[-8487,-6353],[-8483,-6343],[-8479,-6334]],1.22)
  for(const [a,b,h] of [[-8497,-6355,9],[-8473,-6342,7],[-8469,-6387,11],
    [-8448,-6368,13],[-8460,-6381,8],[-8454,-6392,10],[-8433,-6414,6]])tree(g,a,b,h)
}

// Rectory Farm, plot 115. NHLE 1052967, SP42610 12811. The west
// range in the Geograph 336896 view from the garden has a dormer
// between its end stacks. Retain the eight-pane sashes and French
// window. The verandah belongs to the later phase in the listing.
function rectoryFarm(){
  const house=range([-8398.13,-6303.75,-8390.12,-6306.54],8.35,5.88,3.54)
  const wing=range([-8382.53,-6305.23,-8387.66,-6318.29],6.68,5.21,3.23)
  quoins(house,'#d3c29e')
  quoins(wing,'#ccba9d')
  for(const x of [-2.27,1.89]){
    for(const y of [1.72,4.48]){
      const h=y<2&&x<0?2.35:1.57,v=h>2?1.24:y
      framedSash(house.s.box,x,v,0,1.33,h,pane,paint,trim,2,4,1,house.s.cut(x,v,1.33,h))
      house.s.box(x,v+h/2+.16,.026,1.71,.18,.19,oak)
    }
    casement(house.back,x,4.43,1.11,1.28,2)
  }
  const dormer=face(house.s,-.53,-.71)
  dormer.box(0,6.52,-.89,1.75,1.39,1.82,buff)
  pitch(face(dormer,0,-.89,pi/2),0,7.19,0,2.11,1.79,.96,stoneSlate,limestone)
  casement(dormer,0,6.52,1.25,1.04,3)
  for(const k of sides){
    dormer.beam(0,8.224,.124,k*.967,7.197,.124,.132,paint)
    const west=face(house.s,k*house.s.w/2,-4.175,k*pi/2)
    west.beam(0,9.53,.031,4.28,5.92,.031,.217,trim)
    west.beam(0,9.53,.031,-4.28,5.92,.031,.217,trim)
    if(k<0){
      casement(west,.04,7.13,1.23,.941,2)
      for(const y of [1.78,4.29])casement(west,-2.18,y,1.44,1.29,3)
    }
  }
  stack(house,-3.47,brick,3)
  stack(house,3.49,buff,2)
  const south=face(wing.s,-wing.s.w/2,-3.34,-pi/2)
  casement(south,1.21,1.59,1.61,1.36)
  casement(south,1.21,4.08,1.48,1.27)
  door(south,-1.57,1.15,2.32,sage)
  for(const x of [-4.52,.04,4.97]){
    casement(wing.s,x,1.68)
    casement(wing.s,x,3.93)
  }
  stack(wing,6.36,buff,3)
  stack(wing,-6.3,buff,3)
  service([-8400.52,-6313.13,-8396.1,-6314.74],3.45,3.09,1.57)
  service([-8396.97,-6318.04,-8379.63,-6324.75],5.22,3.23,2.68)
  const threshing=range([-8379.64,-6324.74,-8366.82,-6329.91],8.46,4.17,3.7)
  for(const f of [threshing.s,threshing.back]){
    const z=f.cut(0,1.88,3.79,3.76)
    for(let i=-7;i<=7;i++)f.box(i*.251,1.71,z,.242,4.11,.105,oak)
    for(const k of sides){
      for(const y of [.55,3.27])f.box(k*.97,y,.018,1.83,.088,.11,iron)
      for(const y of [1.57,2.96]){
        f.box(k*4.63,y,.013,.154,.84,.092,iron)
        for(const j of sides)f.box(k*4.63,y+j*.473,.058,.37,.11,.167,trim)
      }
      f.box(k*1.991,1.69,.057,.209,4.32,.204,oak)
      f.beam(k*1.88,.24,.021,k*.18,3.59,.021,.124,'#806040')
      for(const y of [.535,3.247])f.box(k*1.941,y,.117,.27,.146,.175,iron)
    }
    f.box(0,3.89,.058,4.39,.26,.34,oak)
  }
  // Large roof return over the opposed threshing doors. The OS shows
  // the wing, but the timber hood and its knees are interpretations.
  const hood=face(threshing.s,0,.89)
  pitch(face(hood,0,-1.78,pi/2),0,4.07,0,3.66,4.41,2.16,stoneSlate,buff)
  for(const k of sides){
    hood.beam(k*2.24,4.036,.154,0,6.322,.154,.148,oak)
    hood.beam(k*1.99,3.14,-.858,k*1.99,4.045,-.033,.177,oak)
  }
  for(let i=-4;i<=4;i++)hood.box(i*.187,5.122,.092,.092,.673,.049,oak)
  hood.box(0,4.693,.09,1.901,.14,.163,oak)
  service([-8366.83,-6329.89,-8357.2,-6333.58],4.54,2.65,1.67,tile)
  service([-8358.67,-6321.29,-8344.93,-6293.13],5.55,3.47,2.49)
  service([-8379.73,-6300.18,-8374.48,-6286.86],5.28,3.42,2.03)
  service([-8369.03,-6288.88,-8381.67,-6283.97],5.48,3.19,2.28)
  parcel([[-8383,-6319],[-8358,-6331],[-8340,-6293],[-8372,-6280]],gravel)
  parcel([[-8410,-6318],[-8389,-6325],[-8379,-6275],[-8413,-6255]],lawn)
  path([[-8397,-6267],[-8391,-6282],[-8394,-6304]],1.97)
  boundary([[-8404,-6319],[-8400,-6308],[-8397,-6297],[-8397,-6281]],1.06)
  boundary([[-8382,-6278],[-8369,-6283],[-8363,-6285]],1.13)
}

// Cart standing against the north range of the College Farm court.
// Thin yard edge on the OS and a low continuous roof on the EA DSM.
// Four bays, the arcade timbers and the stone pads are conjectural.
function cartLodge(){
  const f=run(-8318.5,-6178.19,-8298.3,-6181.64),d=4.97,h=2.78
  f.footprint(0,-d/2,f.w,d)
  masonry(f,0,.82,-d+.21,f.w,3.86,.42,buff)
  f.obstacle(0,-d+.21,f.w,.42)
  for(const k of sides){
    const x=k*(f.w/2-.18)
    masonry(f,x,.82,-d/2,.36,3.86,d,buff)
    f.obstacle(x,-d/2,.36,d)
  }
  for(let i=0;i<=4;i++){
    const x=(i/4-.5)*(f.w-.39)
    if(i&&i!==4){
      f.box(x,.055,-.24,.421,1.13,.447,buff)
      f.box(x,.641,-.24,.462,.138,.48,trim)
      f.box(x,1.65,-.24,.229,2.07,.264,oak)
      f.obstacle(x,-.24,.41,.44)
    }
    f.box(x,2.662,-d/2,.19,.203,d,oak)
    for(const k of sides){
      if(!i&&k<0||i===4&&k>0)continue
      f.beam(x,1.913,-.24,x+k*.883,2.653,-.24,.142,oak)
    }
  }
  f.box(0,2.672,-.24,f.w,.216,.237,oak)
  pitch(f,0,h,-d/2,f.w,d,2.44,stoneSlate,buff)
  for(let j=0;j<3;j++)for(let i=0;i<6;i++)
    f.box(-6.941+j*.41,.82,-3.84+i*.321,.383,2.14-.173*(j%2),.265,i%2?'#966f42':'#745433',0,0,.139)
  f.obstacle(-6.53,-3.07,1.29,2.089)
}

// College Farm and the small yards south of BM 303.6. Roof heights
// follow the surviving east end and the paired barns in the EA DSM.
// Farm functions, yard gates and the lost north sheds are inferred.
function collegeFarm(g){
  const house=range([-8298.36,-6181.65,-8281.65,-6185.05],8.31,5.42,3.58)
  quoins(house,'#d2c2a6')
  for(const f of [house.s,house.back])for(const x of [-6.57,-3.74,-.33,3.58,6.76]){
    if(x===-.33)door(f,x,1.09,2.35,sage)
    else casement(f,x,1.58,1.54,1.48)
    casement(f,x,4.1,1.33,1.32)
  }
  stack(house,-7.58,buff,3)
  stack(house,7.52,buff,3)
  const end=face(house.s,house.s.w/2,-4.16,pi/2)
  for(const x of [-2.09,2.09])for(const y of [1.57,4.06])casement(end,x,y)
  casement(end,0,6.67,.83,.92,2)
  for(const k of sides){
    end.beam(k*4.251,5.45,.13,0,9.089,.13,.172,trim)
    house.s.beam(-.33+k*.736,2.011,0,-.33+k*.736,2.52,.69,.108,oak)
    house.s.box(-.33+k*.736,2.537,.44,.112,.136,.91,oak)
  }
  house.s.box(-.33,2.751,.412,2.032,.124,.982,stoneSlate,0,0,.248)
  house.s.box(-.33,.086,.327,1.76,.207,.798,buff)
  cartLodge()
  service([-8339.17,-6179.9,-8310.21,-6194.03],5.21,3.13,2.02,slate)
  const barn=service([-8323.78,-6141.85,-8339.29,-6174.81],8.8,4.11,3.94)
  for(const k of sides){
    const end=face(barn,k*barn.w/2,-4.4,k*pi/2)
    for(const j of sides){
      end.beam(j*4.48,4.13,.051,0,8.155,.051,.16,trim)
      for(const y of [1.52,3.18,4.84])end.box(2.26*j,y,.02,.122,.828,.091,iron)
    }
    for(let i=0;i<9;i++)end.box((i-4)*.178,5.372,.043,.174,1.674,.095,oak)
    for(const y of [4.526,6.265])end.box(0,y,.063,1.98,.146,.283,oak)
    end.beam(-.74,4.62,.128,.74,6.15,.128,.11,'#775231')
  }
  service([-8318.64,-6130.29,-8300.65,-6137.12],5.66,3.54,2.41)
  service([-8285.87,-6163.45,-8284.79,-6146.98],5.77,3.33,2.31)
  service([-8285.08,-6138.1,-8279.85,-6137.86],6.47,2.26,1.53,tile)
  service([-8271.44,-6153.66,-8270.56,-6136.03],6.42,3.33,2.08)
  service([-8297.42,-6190.09,-8292.42,-6191.08],5.32,3.61,1.94)
  service([-8255.71,-6120.94,-8226.43,-6123.34],4.66,3.17,2.41,slate)
  service([-8229.57,-6116.51,-8255.57,-6114.34],4.92,2.51,1.91,tile)
  parcel([[-8333,-6175],[-8284,-6187],[-8279,-6132],[-8319,-6123]],gravel)
  path([[-8276,-6143],[-8302,-6144],[-8315,-6157]],3.39)
  boundary([[-8299,-6193],[-8315,-6187],[-8330,-6181]],1.16)
  boundary([[-8280,-6179],[-8281,-6164]],.86)
  boundary([[-8279,-6145],[-8279,-6140]],1.01)
  hedge([[-8291,-6203],[-8319,-6191],[-8343,-6178],[-8388,-6154]])
  for(const [x,z] of [[-8306,-6197],[-8286,-6205],[-8270,-6204],[-8267,-6170],
    [-8263,-6140],[-8269,-6129],[-8317,-6122],[-8308,-6128],[-8271,-6190]])tree(g,x,z,6.07+Math.abs(z%6))
}

// Church Road, plots 120–126 and 79–80. The staggered fronts,
// party walls and cross-wings follow the OS. Casements, stacks and
// missing stable roofs are interpolated from the neighbouring ranges.
function lowerStreet(){
  house([-8341.8,-6403.41,-8318.01,-6405.62],6.11,4.49,2.51,'wwdwwdw','ww-ww-w',stoneSlate,'lm')
  service([-8307.62,-6394.86,-8335.48,-6395.65],4.71,2.77,1.65)
  service([-8291.24,-6390.87,-8277.74,-6395.22],7.74,3.01,2.42)
  service([-8280.96,-6384.91,-8270.18,-6386.04],6.39,3.58,2.37)
  service([-8279.18,-6382.18,-8278.29,-6369.97],7.52,2.74,2.36)
  service([-8279.42,-6372.67,-8297.15,-6371.27],2.84,2.14,1.18,tile)
  house([-8347.38,-6373.69,-8329.69,-6372.42],8.23,4.44,2.38,'sdswdw','s-swww',slate,'lr')
  service([-8328.84,-6359.38,-8321.98,-6359.02],3.97,2.37,1.32)
  house([-8333.65,-6312.28,-8327.8,-6298.51],5.96,4.56,2.14,'wdwwd','w-ww-',slate,'mr')
  house([-8326.22,-6296.79,-8320.18,-6290.31],5.92,4.66,2.33,'dww','-ww',tile,'r')
  house([-8307.71,-6283.67,-8295.08,-6290.1],7.96,4.51,2.83,'sdsw','s-ss',stoneSlate,'lr')
  service([-8310.19,-6322.13,-8302.17,-6305.72],6.92,3.31,2.15)
  service([-8281,-6304.31,-8278.82,-6291.92],4.82,2.63,1.52)
  service([-8272.28,-6302.63,-8258.38,-6305.32],3.74,2.42,1.29,tile)
  service([-8274.73,-6275.11,-8266.84,-6278.16],10.69,2.77,2.23)
  service([-8291.18,-6267.81,-8275.04,-6274.92],4.16,2.53,1.61)
  const row=house([-8334.19,-6283.56,-8358.26,-6273.66],5.89,4.69,2.53,'wdwwdwwdw','w-w--ww-w',stoneSlate,'lmr')
  casement(face(row,-row.w/2,-2.94,-pi/2),0,3.66,1.06,1.1,2)
  service([-8347.56,-6251.22,-8353.54,-6260.84],3.42,2.43,1.89)
  service([-8382.74,-6255.79,-8373.21,-6231.01],4.05,2.48,1.79)
  house([-8375.97,-6239.03,-8379.88,-6249.23],5.55,4.64,2.31,'wdw','w-w',slate,'l')
  house([-8158.69,-6231.76,-8182.94,-6226.62],4.73,3.61,2.18,'wdwwdw','w-ww-w',stoneSlate,'lm')
}

// Plot boundaries 79, 114–126. Stone walls at the church and yards,
// hedge and orchard rows beyond. Gate widths, planting and the well
// covers are inferred. Keep the church walks and yard mouths open.
function enclosures(g){
  boundary([[-8406,-6391],[-8417,-6377],[-8429,-6362],[-8438,-6351]],1.03)
  boundary([[-8447,-6344],[-8444,-6337],[-8437,-6326],[-8425,-6312],[-8417,-6316],[-8404,-6321]],1.03)
  boundary([[-8404,-6321],[-8394,-6325],[-8387,-6328]],.87)
  boundary([[-8399,-6380],[-8394,-6377],[-8386,-6365],[-8382,-6357],[-8374,-6350]],.98)
  boundary([[-8367,-6380],[-8359,-6381]],.65)
  boundary([[-8351,-6383],[-8347,-6373],[-8349,-6354],[-8344,-6333]],1.29)
  boundary([[-8354,-6349],[-8348,-6350],[-8333,-6351]],1.08)
  boundary([[-8342,-6317],[-8336,-6305],[-8325,-6292]],.85)
  boundary([[-8332,-6318],[-8313,-6323]],.96)
  boundary([[-8317,-6293],[-8310,-6282]],.73)
  boundary([[-8303,-6278],[-8290,-6285],[-8282,-6291]],.87)
  boundary([[-8298,-6271],[-8292,-6273]],.81)
  boundary([[-8289,-6274],[-8277,-6279],[-8262,-6284]],.81)
  boundary([[-8282.35,-6249.47],[-8276.54,-6241.76]],.68)
  boundary([[-8334,-6274],[-8320,-6260],[-8308,-6243]],1.11)
  boundary([[-8344,-6286],[-8337,-6288]],.85)
  boundary([[-8391,-6264],[-8378,-6269],[-8363,-6273]],.86)
  boundary([[-8418,-6421],[-8408,-6425],[-8397,-6429]],.93)
  boundary([[-8380,-6410],[-8376,-6396]],.74)
  boundary([[-8389,-6429],[-8390,-6433]],1.03)
  hedge([[-8458,-6492],[-8476,-6461],[-8490,-6438],[-8504,-6425]])
  hedge([[-8392,-6484],[-8379,-6488],[-8367,-6489],[-8356,-6498]])
  hedge([[-8335,-6420],[-8304,-6425],[-8286,-6423],[-8281,-6407]])
  hedge([[-8319,-6382],[-8310,-6368],[-8283,-6367],[-8263,-6369]])
  hedge([[-8268,-6373],[-8266,-6339],[-8258,-6313],[-8250,-6289]])
  hedge([[-8320,-6368],[-8327,-6342],[-8350,-6341],[-8352,-6346]])
  hedge([[-8302,-6328],[-8271,-6335],[-8220,-6344],[-8155,-6363]])
  hedge([[-8262,-6285],[-8230,-6293],[-8194,-6304],[-8151,-6315]])
  hedge([[-8260,-6237],[-8252,-6256],[-8250,-6274]])
  hedge([[-8354,-6265],[-8347,-6244],[-8334,-6214]])
  hedge([[-8387,-6259],[-8380,-6238],[-8369,-6212],[-8356,-6189]])
  hedge([[-8415,-6247],[-8382,-6266],[-8362,-6275]])
  hedge([[-8429,-6307],[-8422,-6287],[-8419,-6263]])
  hedge([[-8472,-6301],[-8443,-6310],[-8428,-6314]])
  parcel([[-8378,-6381],[-8366,-6355],[-8390,-6343],[-8402,-6374]],lawn)
  parcel([[-8348,-6418],[-8285,-6422],[-8275,-6371],[-8342,-6373]],gravel)
  parcel([[-8346,-6343],[-8314,-6350],[-8308,-6328],[-8341,-6321]],lawn)
  parcel([[-8410,-6456],[-8401,-6431],[-8411,-6426],[-8435,-6443]],gravel)
  parcel([[-8349,-6319],[-8332,-6321],[-8299,-6283],[-8312,-6283]],gravel)
  parcel([[-8282,-6243],[-8258,-6234],[-8224,-6224],[-8222,-6253],[-8270,-6262]],lawn)
  path([[-8371,-6372],[-8375,-6364]],1.41)
  path([[-8354,-6331],[-8342,-6333],[-8330,-6319]],2.67)
  path([[-8312,-6278],[-8302,-6287]],2.06)
  path([[-8291,-6255],[-8283.5,-6253.5]],2.12)
  for(const [a,b,h] of [
    [-8498,-6322,11],[-8475,-6306,8],[-8461,-6307,15],[-8450,-6308,9],[-8436,-6313,12],
    [-8474,-6327,8],[-8440,-6346,8],[-8454,-6345,12],[-8432,-6320,6],
    [-8566,-6614,12],[-8507,-6576,9],[-8497,-6532,8],[-8466,-6525,11],[-8485,-6503,10],
    [-8420,-6483,11],[-8399,-6489,8],[-8413,-6466,6],[-8377,-6470,7],[-8344,-6477,11],
    [-8349,-6433,8],[-8337,-6439,10],[-8365,-6422,8],[-8391,-6426,7],[-8418,-6426,11],
    [-8441,-6409,8],[-8407,-6413,12],[-8431,-6396,9],[-8453,-6355,11],[-8444,-6325,9],
    [-8403,-6377,11],[-8387,-6385,7],[-8390,-6350,8],[-8377,-6352,6],[-8352,-6370,7],
    [-8333,-6344,9],[-8329,-6326,7],[-8303,-6331,8],[-8304,-6301,7],[-8351,-6359,7],
    [-8299,-6322,7],[-8272,-6320,10],[-8252,-6382,12],[-8273,-6414,7],[-8321,-6365,7],
    [-8395,-6288,7],[-8404,-6288,8],[-8421,-6311,8],[-8427,-6284,9],[-8419,-6269,7],
    [-8362,-6255,8],[-8336,-6241,7],[-8354,-6233,9],[-8296,-6258,5],[-8306,-6250,6],
    [-8266,-6253,7],[-8253,-6241,10],[-8242,-6251,8],[-8270,-6216,10],[-8312,-6219,9],
    [-8224,-6211,11],[-8155,-6214,9],[-8169,-6240,7],[-8102,-6266,12],[-8116,-6310,9]
  ])tree(g,a,b,h)
  for(const [a,b] of [[-8346,-6415],[-8360,-6459],[-8400,-6445],[-8381,-6380],[-8160,-6226]]){
    const f=site(0,0,a,b,.28)
    f.cyl(0,.28,0,.81,.84,1.32,buff,14)
    f.cyl(0,.96,0,.88,.88,.13,trim,14)
    f.cyl(0,1.03,0,.65,.65,.045,oak,14)
    for(const k of sides)f.box(k*.69,1.42,0,.094,1.09,.13,oak)
    f.beam(-.86,1.84,0,.86,1.84,0,.116,oak)
    f.obstacle(0,0,1.65,1.65)
  }
}

// OS 25-inch SP4212, fruit-tree symbols in the narrow croft north
// of plot 120, in 124 above the Eynsham bend and in the small strips
// by plot 79. Follow the boundaries, inferring spacing and crown sizes.
function orchards(g){
  parcel([[-8347,-6503],[-8311,-6529],[-8267,-6562],[-8250,-6541],[-8334,-6483]],pasture)
  parcel([[-8261,-6330],[-8153,-6364],[-8100,-6315],[-8254,-6279]],pasture)
  parcel([[-8383,-6237],[-8339,-6254],[-8317,-6203],[-8355,-6186]],pasture)
  function row(a,b,A,B,n,skip=-1){
    for(let j=0;j<n;j++){
      if(j===skip)continue
      const t=j/(n-1),phase=a+b+j*13.71
      const x=a+(A-a)*t+.69*Math.cos(phase),z=b+(B-b)*t+.57*Math.sin(phase)
      broadleaf(g,x,z,5.08+1.41*Math.sin(phase*2.681),true)
    }
  }
  row(-8338,-6500,-8265,-6552,11,7)
  row(-8331,-6492,-8258,-6544,10,1)
  row(-8252,-6323,-8157,-6354,12,3)
  row(-8251,-6312,-8146,-6344,13,10)
  row(-8247,-6301,-8135,-6335,14,5)
  row(-8239,-6292,-8127,-6324,14,8)
  row(-8376,-6229,-8361,-6195,6)
  row(-8367,-6231,-8352,-6201,5,1)
  row(-8358,-6236,-8344,-6202,5)
  row(-8349,-6241,-8333,-6210,5,3)
  row(-8337,-6244,-8322,-6216,5)
  path([[-8346,-6490],[-8305,-6520],[-8254,-6551]],1.1)
  path([[-8246,-6307],[-8186,-6326],[-8137,-6343]],1.21)
}

// Gardens in 114–117, school verge in Geograph 8417869 and the
// spreading crowns visible behind Rectory Farm in Geograph 336896.
// Planting is interpretive. Keep the gap from the yard to the spire.
function gardens(g){
  for(const [x,z,h] of [
    [-8499,-6393,14],[-8485,-6406,9],[-8466,-6372,15],[-8458,-6363,8],
    [-8473,-6313,13],[-8465,-6321,16],[-8443,-6310,12],[-8421,-6294,9],
    [-8414,-6282,8],[-8406,-6277,7],[-8409,-6298,11],[-8382,-6297,7],
    [-8435,-6413,16],[-8423,-6413,12],[-8417,-6406,16],[-8412,-6401,14],
    [-8397,-6421,10],[-8383,-6424,11],[-8376,-6419,9],[-8368,-6426,14],
    [-8345,-6370,11],[-8322,-6317,8],[-8317,-6307,9],[-8304,-6262,6],
    [-8317,-6233,12],[-8237,-6214,11],[-8254,-6239,10],[-8207,-6243,13],
    [-8540,-6584,12],[-8548,-6598,9],[-8516,-6558,11],[-8479,-6508,14],
    [-8466,-6493,9],[-8436,-6506,11],[-8414,-6483,9],[-8388,-6489,12],
    [-8104,-6299,10],[-8082,-6314,13],[-8071,-6295,9],[-8041,-6315,12]
  ])broadleaf(g,x,z,h,true)
  for(const [a,b,A,B] of [
    [-8444,-6467,-8460,-6445],[-8442,-6427,-8472,-6391],
    [-8411,-6415,-8426,-6422],[-8408,-6403,-8423,-6385],
    [-8389,-6400,-8396,-6390],[-8411,-6396,-8413,-6393],
    [-8379,-6423,-8355,-6427],[-8382,-6432,-8371,-6437],
    [-8359,-6387,-8354,-6387],[-8355,-6368,-8353,-6352],
    [-8392,-6359,-8399,-6373],[-8426,-6298,-8422,-6271],
    [-8406,-6311,-8400,-6281],[-8321,-6262,-8304,-6231],
    [-8322,-6317,-8314,-6320],[-8296,-6276,-8288,-6280],
    [-8254,-6258,-8248,-6273],[-8310,-6205,-8293,-6213]
  ]){
    const n=Math.ceil(Math.hypot(A-a,B-b)/2.3)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,r=Math.sin(a*3.9+i*7)
      broadleaf(g,a+(A-a)*t+r*.45,b+(B-b)*t+.39*Math.cos(i*2.39),1.97+r*.91,true)
    }
  }
  // Vegetable beds separated by grass paths in the rectory garden.
  const soil={colour:'#836749',height:.12},shoots={colour:'#697737',height:.21}
  for(let i=0;i<5;i++){
    const x=-8465+i*3.29,z=-6335-i*1.2
    parcel([[x,z],[x+2.43,z-.87],[x+6.05,z+8.79],[x+3.52,z+9.65]],soil)
    for(const u of [.5,1.21,1.89])path([[x+u,z+.41-u*.35],[x+u+3.17,z+9-u*.35]],.29,shoots)
  }
}

export function churchHanborough(g){
  hanboroughParish(g)
  school()
  handAndShears()
  northCourt(g)
  churchCottage()
  postOffice()
  rectory(g)
  rectoryFarm()
  collegeFarm(g)
  lowerStreet()
  enclosures(g)
  orchards(g)
  gardens(g)
}
