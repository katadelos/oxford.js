import {arch} from '../central/highSouthStone.js'
import {eagleAndChild} from './eagle.js'
import {placed} from '../../core/placement.js'
import {masonry} from '../west/castle.js'

// Oxford History, St Giles tour (west 31–74 and church), in particular
// the old Pusey House and 62–64 views and plans of 65–74. Reverse later
// college acquisitions on the OS sheet. Heights of surviving groups use
// DSM minus terrain. Lost elevations, colour, lettering and stock inferred.
export function gilesWest(s){
  const pale='#e7d8ba',buff='#cdb999',white='#dfd5be',ash='#bdaa8b',brick='#a16650',glass='#38484c',slate='#56595d',lead='#696968',oak='#513c2e',iron='#33362f',gold='#eac684',green='#284137',two=[-1,1],pi=Math.PI
  // Frontages are measured north to south. Local +x runs north.
  function face(x,z,X,Z){
    return placed(s.level((x+X)/2,(z+Z)/2),(x+X)/2,(z+Z)/2,Math.atan2(Z-z,x-X),0)
  }
  function roof(p,u,h,z,w,d,r,col=slate,wall=buff){
    p.gable(u,h,z,w,r,d,wall)
    for(let k of two)p.box(u,h+r/2,z+k*d/4,w+.16,.15,Math.hypot(r,d/2)+.21,col,0,0,k*Math.atan2(2*r,d))
    p.box(u,h+r,z,w+.17,.14,.23,lead)
  }
  function sash(p,x,y,z,w,h,c=pale,n=3,arched=false){
    p.box(x,y,z+.044,w+.208,h+.218,.174,c)
    p.box(x,y,z+.151,w,h,.081,glass)
    if(arched){
      const r=w/2
      for(let j=0;j<2;j++)p.cyl(x,y+h/2,z+.069+.077*j,r+.108*(1-j),r+.108*(1-j),.12,j?glass:c,16,0,pi/2)
      for(let i=0;i<5;i++)p.beam(x,y+h/2,z+.221,x+r*Math.cos(i*pi/4),y+h/2+r*Math.sin(i*pi/4),z+.221,.043,c)
    }
    for(let i=1;i<n;i++)p.box(x+w*(i/n-.5),y,z+.211,.044,h,.054,c)
    for(let i of [-1,0,1])p.box(x,y+i*h*.25,z+.211,w,i?.036:.068,.054,c)
    p.box(x,y-h*.5-.132,z+.127,w+.36,.15,.387,c)
  }
  function door(p,x,y,c,fan=true){
    p.box(x,y+1.27,.03,1.64,2.7,.275,pale)
    p.box(x,y+1.2,.198,1.247,2.44,.192,c)
    for(let k of two)for(let t of [.54,1.52,2.11])p.box(x+k*.292,y+t,.317,.474,t<1?.79:.422,.061,'#423529')
    p.ball(x+.437,y+1.13,.38,.066,.071,.082,gold)
    if(fan){
      p.cyl(x,y+2.4,.15,.734,.734,.12,pale,18,0,pi/2)
      p.cyl(x,y+2.4,.207,.576,.576,.08,glass,18,0,pi/2)
      for(let j=0;j<=6;j++)p.beam(x,y+2.4,.268,x+.57*Math.cos(pi*j/6),y+2.4+.57*Math.sin(pi*j/6),.268,.043,pale)
    }
    for(let i=0;i<Math.ceil(y/.165);i++)p.box(x,y-i*.165-.083,.31+i*.274,1.83,.194,.65,buff)
  }
  function railing(p,x,y,z,w){
    for(let t of [.14,.91])p.box(x,y+t,z,w,.061,.069,iron)
    for(let i=0;i<=Math.ceil(w*4);i++)p.box(x+w*(i/Math.ceil(w*4)-.5),y+.535,z,.037,1.074,.038,iron)
  }
  function shop(p,w,name,c,kind){
    const x=.812,v=w-2.01,doorX=-w/2+.861
    p.box(0,1.45,.054,w,3.53,.283,c)
    door(p,doorX,.135,c,false)
    p.box(x,1.52,.211,v,2.11,.083,'#242b2c')
    for(let y of [.48,2.57,3.257])p.box(0,y,.297,w,.131,.524,c)
    const bays=Math.ceil(v/1.27)
    for(let i=0;i<=bays;i++)p.box(x+v*(i/bays-.5),1.55,.459,.067,2.1,.103,c)
    p.box(x,2.176,.462,v,.064,.095,c)
    if(name)p.sign(name,0,2.915,.347,w-.22,.531,c,gold)
    if(kind==='cycle'){
      for(let k of two)for(let j=0;j<16;j++){
        const a=j*pi/8,b=a+pi/8,u=x+.67*k
        p.beam(u+.46*Math.cos(a),1.11+.46*Math.sin(a),.39,u+.46*Math.cos(b),1.11+.46*Math.sin(b),.39,.06,iron)
        if(!(j%2))p.beam(u,1.11,.39,u+.46*Math.cos(a),1.11+.46*Math.sin(a),.39,.019,pale)
      }
      for(let [u,y,U,Y] of [[-.67,1.11,-.25,1.79],[-.25,1.79,-.05,1.08],[-.05,1.08,.47,1.79],[-.25,1.79,.47,1.79],[.67,1.11,.4,1.98],[-.67,1.11,-.05,1.08]])p.beam(x+u,y,.389,x+U,Y,.389,.063,'#a57442')
    }else for(let j=0;j<3;j++){
      const y=.634+j*.51
      p.box(x,y,.341,v,.064,.202,oak)
      for(let i=0;i<Math.floor(v/.37);i++){
        const u=x-v/2+.18+i*.37,col=[brick,buff,'#817349','#74523d','#677260'][((i+j*2)%5)]
        if(kind==='pictures'){
          if(i%2===0){
            p.box(u,y+.237,.332,.325,.361,.1,oak)
            p.box(u,y+.237,.396,.251,.312,.033,pale)
            p.box(u,y+.237,.426,.191,.238,.026,col)
          }
        }else if(kind==='jars'){
          p.cyl(u,y+.167,.352,.094,.141,.278,col,8)
          p.cyl(u,y+.328,.352,.092,.124,.056,gold,8)
        }else p.box(u,y+.151,.334,.294,.247,.137,col)
      }
    }
  }
  function dormer(p,x,h,w,top,gable=false){
    let z=gable?.071:-.81
    p.box(x,h+.718,z-1.09,w,1.44,2.18,top)
    roof(placed(p,x,z-1.09,pi/2,0),0,h+1.437,0,2.19,w,gable?w*.51:.62,slate,top)
    sash(p,x,h+.727,z,Math.min(w-.33,1.27),1.023,pale,2)
  }
  function row(A,B,depth,h,r,col,n,f,style='',label=null,c=green,kind=''){
    const [x,z]=A,[X,Z]=B,w=Math.hypot(x-X,z-Z),p=face(x,z,X,Z)
    if(col===brick||style==='bath'||style==='gothic')masonry(p,0,(h-.79)/2,-depth/2,w,h+.79,depth,col,0,col===brick?'brick':'ashlar')
    else p.box(0,(h-.79)/2,-depth/2,w,h+.79,depth,col)
    p.block(0,-depth/2,w,depth)
    if(r)roof(p,0,h,-depth/2,w,depth,r,style==='old'?'#775d50':slate,col)
    for(let k of (w>12?two:[1])){
      let sx=k*(w/2-.62),sz=-depth*.52
      p.box(sx,h+r,sz,1.14,3.19,.796,brick)
      p.box(sx,h+r+1.52,sz,1.29,.194,.917,'#785140')
      for(let t of [-1,0,1])p.cyl(sx+t*.339,h+r+1.947,sz,.108,.136,.757,'#af6e51',8)
    }
    for(let y of [.482,h-.127])p.box(0,y,.073,w+.049,.252,.382,buff)
    if(['bath','balcony','pair','pusey'].includes(style)){
      p.box(0,h+.337,.028,w,.766,.344,col)
      p.box(0,h+.74,.013,w+.11,.136,.536,pale)
      p.box(0,h/f,.047,w,.17,.283,ash)
    }
    const u=i=>w*((i+.5)/n-.5)
    const ds=style==='pair'?[n/2-1,n/2]:style==='central'?[Math.floor(n/2)]:style==='right'?[n-1]:[0]
    if(label!==null)shop(p,w,label,c,kind)
    for(let j=0;j<f;j++)for(let i=0;i<n;i++){
      const a=u(i),y=h*(j+.51)/f
      if(!j){
        if(label!==null)continue
        if(ds.includes(i)){
          door(p,a,style==='bath'?.62:.269,c)
          if(style==='central'||style==='pair'){
            for(let k of two)p.cyl(a+k*.92,1.715,.36,.113,.153,3.19,pale,10)
            p.box(a,3.36,.315,2.39,.176,.736,pale)
            p.gable(a,3.44,.315,.711,.47,2.39,pale,pi/2)
          }
          continue
        }
      }
      const v=style==='wide'&&j===1?2.18:Math.min(w/n*.558,1.487)
      const hh=Math.min(h/f*.57,j===f-1?1.469:2.118)
      const arched=style==='roman'||(!j&&(style==='bath'||style==='balcony'))||(style==='pair'&&j===1)
      const bay=(style==='gothic'&&i%2===0||style==='old'&&i===1)&&j===1
      if(bay)p.box(a,y,.365,v+.582,h/f,.804,col)
      sash(p,a,y, bay?.764:0,v,hh,style==='old'?oak:pale,style==='gothic'?2:3,arched)
      if(style==='gothic'||style==='bath')p.box(a,y+hh/2+.21,.119,v+.43,.136,.396,pale)
    }
    if(style==='balcony'||style==='bath'||style==='pair'){
      const width=style==='pair'?w*.48:w-.12
      p.box(0,h/f+.27,.39,width,.201,.85,ash)
      railing(p,0,h/f+.361,.762,width)
    }
    if(['gothic','twin','old','pub'].includes(style)){
      const count=style==='gothic'?Math.ceil(n/2):style==='twin'?2:3
      for(let i=0;i<count;i++)dormer(p,w*((i+.5)/count-.5),h,w/count*.973,col,true)
    }
    if(style==='mansard'||style==='pusey')for(let i=0;i<n;i++)dormer(p,u(i),h,1.52,col)
    const back=placed(p,0,-depth,pi,0)
    for(let i=0;i<n;i+=2)for(let j=0;j<2;j++)sash(back,u(i),1.86+j*h/f,0,1.077,1.62,buff,2)
    return p
  }
  function flank(p,w,d,k,n,f,h){
    const q=placed(p,w*k/2,-d/2,k*pi/2,0)
    for(let j=0;j<f;j++)for(let i=0;i<n;i++)sash(q,d*((i+.5)/n-.5),h*(j+.53)/f,0,1.26,j===f-1?1.28:1.77)
  }
  // Little Clarendon Street to Wellington Place
  let a=[101.26,-436.79]
  function next(x,z,...args){
    const b=[x,z],p=row(a,b,...args)
    a=b
    return p
  }
  let p=next(103.51,-426.16,11.1,9.04,2.04,buff,5,3,'','J. WIBLIN   •   FAMILY BUTCHER','#4e372d')
  flank(p,10.87,11.1,1,3,3,9.04)
  next(104.83,-419.64,10.68,8.37,2.75,'#d8bfae',2,3,'','',green)
  next(106.69,-411.57,11.26,9.13,2.73,white,3,3,'','G. BLAKE & CO.',oak)
  next(107.72,-406.68,10.41,9.16,2.67,white,2,3,'','A. T. WALKER','#3b4549','jars')
  // The entrance to Bridgwater’s Yard beside 33A.
  a=[108.13,-405.19]
  for(let [x,z] of [[109.21,-400.71],[110.83,-394.78],[112.56,-388.37]])next(x,z,11.87,11.89,3.25,buff,3,3,'bath')
  a=[114.09,-386.21]
  next(117.86,-374.11,13.54,10.51,2.15,buff,5,3,'central',null,'#2f3e51')
  next(121.83,-360.11,12.72,11.26,3.07,'#bd986a',5,3,'balcony')
  next(127.52,-339.91,14.72,14.67,3.68,white,8,4,'balcony')
  next(130.21,-330.29,9.31,7.32,2.23,ash,3,2,'gothic',null,'#273955')
  // Recessed seventeenth-century house and its garden wall at 40.
  row([119.92,-325.66],[123.17,-313.07],9.14,6.41,3.38,white,4,2,'old')
  const wall=face(130.21,-330.29,136.06,-313.81)
  for(let k of two){
    wall.box(k*4.86,.614,0,7.81,1.93,.47,ash)
    wall.block(k*4.86,0,7.81,.47)
    wall.box(k*1.09,1.073,0,.491,2.31,.62,buff)
    wall.ball(k*1.09,2.37,0,.258,.258,.258,pale)
  }
  a=[136.06,-313.81]
  next(138.34,-305.79,10.46,7.95,2.07,buff,4,3,'gothic')
  next(140.33,-298.15,11.83,9.65,2.25,white,2,3,'balcony')
  p=next(144.51,-288.89,10.19,8.99,2.29,white,3,3,'')
  p.sign('W   P   1660',1.51,7.56,.14,1.259,.39,white,oak)
  next(146.07,-282.57,10.06,10.65,2.82,'#b5926c',2,3,'')
  // Nos. 45–46: recessed iron balcony, first-floor arches and paired
  // doors in the view north from Matthews (POX0108738, c.1915).
  p=next(149.13,-267.27,11.22,10.65,3.16,'#e5dfcf',4,3,'pair')
  for(let k of two){
    for(let j=0;j<25;j++)p.box(k*7.34,.27+j*.417,.033,j%2?.58:.94,.384,.183,white)
    p.box(k*5.82,1.48,.21,2.47,2.74,.42,white)
    sash(p,k*5.82,1.57,.42,1.92,1.94)
    p.box(k*5.82,2.9,.24,2.65,.19,.76,ash)
  }
  // The Eagle & Child, trades and the grocery on Alfred Street
  eagleAndChild(s)
  // Insall, 49–51 St Giles, pp.21–22, pl.2.21, Minn c.1910.
  // Bellamy recorded 1896, Godfrey by 1898. Twin gables above one
  // stone cornice. The southern first-floor sash was widened earlier.
  a=[151.68,-254.42]
  for(const [x,z,name,c,kind,style] of [[152.69,-249.35,'M. E. BELLAMY',oak,'pictures',''],[153.59,-244.27,'F. W. GIBBS','#5f3931','jars','wide']]){
    const w=Math.hypot(x-a[0],z-a[1])
    p=next(x,z,9.45,9.36,0,ash,1,3,style,name,c,kind)
    p.gable(0,9.36,-4.71,9.52,2.18,w,white,pi/2)
    for(const k of two){
      p.box(k*w/4,10.45,-4.72,Math.hypot(w/2,2.18),.15,9.48,slate,0,-k*Math.atan2(4.36,w))
      p.beam(k*w/2,9.41,.039,0,11.61,.039,.14,pale)
    }
    p.box(0,9.32,.11,w,.23,.48,buff)
    p.box(0,6.68,.114,w,.174,.39,buff)
  }
  // Oxford History, Nos 52 and 53–54. Tanner's 1868 shop is the tall,
  // narrow one with three pairs of round lights in Minn's photograph.
  p=next(154.33,-240.49,9.23,12.48,0,brick,0,4,'','F. MATTHEWS',green,'jars')
  p.gable(0,12.48,-4.61,9.23,1.97,3.85,brick,pi/2)
  for(const k of two){
    p.box(k*.963,13.47,-4.61,2.91,.141,9.47,slate,0,-k*.797)
    p.beam(k*1.98,12.48,.118,0,14.54,.118,.194,white)
    p.box(k*1.81,6.31,.028,.197,12.52,.24,buff)
  }
  for(const y of [4.66,7.93,11.17]){
    for(const k of two)sash(p,k*.53,y,0,.74,1.56,buff,2,true)
    p.box(0,y-1.13,.1,3.88,.153,.33,buff)
    arch(p,0,y+.38,1.32,1.27,.148,.153,white)
  }
  // The overhanging bay spans the entry to Drewett's Yard.
  a=[154.62,-239.06]
  p=next(156,-231.42,10.55,6.96,3.59,buff,2,2,'twin','J. LISEMORE',oak,'jars')
  p.box(4.59,4.92,-4.53,1.51,4.07,9.06,buff)
  p.box(4.59,7,-4.53,1.66,.15,9.24,slate)
  p.sign('DREWETT’S YARD',4.59,3.14,.05,1.46,.25,iron,white)
  for(const x of [-1.94,1.94]){
    p.box(x,5.02,.39,2.56,2.96,.76,white)
    sash(p,x,5.03,.77,2.16,2.11,white,4)
    p.box(x,6.55,.38,2.78,.17,1.08,slate)
  }
  next(156.79,-226.31,10.03,10.36,2.93,white,3,3,'central')
  p=next(159.65,-219.86,13.45,10.48,2.91,white,2,3,'mansard','MRS A. COOK   •   TEA & GROCERY',green,'jars')
  flank(p,7.05,13.45,-1,4,3,10.48)
  // Original houses before Pusey's 1912 chapel, the 1918 library
  // and the Dominican priory. The University acquired the former
  // Wyatt's Yard beyond No. 73 in 1883.
  a=[161.39,-210.82]
  p=next(163.93,-202.78,12.12,9.81,2.68,buff,3,3,'','W. FORSHAW   •   PHOTOGRAPHER',oak,'pictures')
  flank(p,8.43,12.12,1,3,3,9.81)
  next(165.97,-196.22,10.78,9.34,2.84,ash,2,3,'')
  next(167.93,-189.49,11.12,9.41,2.88,buff,2,3,'right')
  p=next(174.44,-168.73,12.26,9.49,3.85,'#c2ab91',8,3,'pusey')
  door(p,9.516,.22,oak)
  p.sign('PUSEY HOUSE',-9.516,3.38,.277,2.14,.391,oak,gold)
  next(177.48,-158.94,12.1,10.32,2.79,buff,3,3,'right')
  next(181.35,-148.35,12.18,10.34,2.76,white,3,3,'central')
  next(188.33,-136.22,11.22,10.26,2.42,'#d4c3a8',4,3,'central')
  next(190.49,-129.29,11.62,10.18,3.21,ash,2,3,'gothic')
  next(192.34,-122.64,12.36,10.13,3.02,'#be996e',2,3,'roman','G. WYATT & SON',oak)
  next(193.47,-116.18,12.36,10.13,3.02,'#be996e',2,3,'roman','T. THURLAND   •   CHEMIST',green,'jars')
  a=[195.46,-109.61]
  next(196.73,-104.16,11.53,9.66,2.68,white,2,3,'','OXFORD CYCLE CO.','#683c34','cycle')
  next(197.68,-99.52,10.41,9.57,2.77,white,2,3,'','J. VINCENT',green,'pictures')
  next(198.39,-95.37,10.59,8.54,2.12,buff,1,3,'','W. HOWE',oak)
  next(199.17,-91.69,9.41,8.26,2.26,brick,1,3,'','',green)
  next(199.88,-87.85,9.83,8.42,2.34,white,1,3,'','',oak)
  next(200.46,-83.34,10.34,8.21,2.51,ash,2,3,'right')
  // The west end of the churchyard by Woodstock Road.
  a=[118.17,-485.81]
  for(let j=1;j<=4;j++)next(118.17+1.43*j,-485.81+j*4.487,8.23,5.44,2.29,ash,2,2,'')
  // Small houses along the edge of the churchyard.
  // St Giles: west tower, nave and two lower aisles, south porch and
  // lower chancel. The tower top registers at 18 m on the 1 m DSM.
  const church=placed(s.level(139,-483.8),139,-483.8,.19,0)
  function part(x,z,w,d,h,r){
    masonry(church,x,(h-.85)/2,z,w,h+.85,d,ash)
    church.block(x,z,w,d)
    church.box(x,.45,z,w+.291,.59,d+.298,buff)
    church.box(x,h-.186,z,w+.325,.269,d+.34,buff)
    if(r)roof(church,x,h,z,w,d,r,lead,ash)
  }
  function lancet(p,x,y,w,h,z=0,c=glass){
    const r=w*.5
    p.box(x,y+h*.5,z+.081,w,h,.164,c)
    p.gable(x,y+h,z+.081,.166,r*1.43,w,c,pi/2)
    for(let k of two){
      p.box(x+k*(r+.078),y+h/2,z+.127,.159,h,.224,buff)
      p.beam(x+k*(r+.078),y+h,z+.148,x,y+h+r*1.57,z+.148,.17,pale)
    }
    p.box(x,y-.074,z+.12,w+.47,.17,.338,buff)
    if(c===glass){
      p.box(x,y+h*.55,z+.182,.068,h*1.11,.071,iron)
      for(let j=1;j<4;j++)p.box(x,y+h*j/4,z+.182,w,.042,.074,iron)
    }
  }
  part(-1.66,0,19.52,7.49,9.48,2.39)
  part(13.84,-.27,11.88,9.87,6.15,3.93)
  for(let k of two){
    part(-4.18,5.65*k,22.92,3.99,5.39,1.36)
    const aisle=placed(church,-4.18,k*7.644,k>0?0:pi,0)
    const clerestory=placed(church,-1.66,k*3.745,k>0?0:pi,0)
    const chancel=placed(church,13.84,-.27+4.935*k,k>0?0:pi,0)
    for(let i=-2;i<=2;i++){
      lancet(aisle,i*4.47,1.63,1.12,2.01)
      sash(clerestory,i*3.79,8.032,0,1.342,1.23,buff,2)
    }
    for(let i=-1;i<=1;i++)lancet(chancel,i*3.31,1.65,1.04,2.47)
    for(let i of [-11.1,-6.705,-2.235,2.235,6.705,11.1]){
      aisle.box(i,1.91,.31,.637,4.35,.76,ash)
      aisle.box(i,4.05,.309,.754,.2,.873,buff,0,0,.47)
    }
  }
  const east=placed(church,19.78,-.27,pi/2,0)
  for(let i of [-1,0,1])lancet(east,i*1.75,2.09,1.29,i?3.73:4.74)
  part(-14.74,0,6.779,7.01,17.44,0)
  for(let k of two)for(let j of two)church.box(-14.74+k*3.209,7.91,j*3.34,.767,16.98,.74,buff)
  for(let y of [5.78,10.137,16.084])church.box(-14.74,y,0,7.163,.259,7.417,buff)
  for(let i=0;i<4;i++){
    const r=placed(church,-14.74,0,i*pi/2,0),q=placed(r,0,i%2?3.39:3.51,0,0)
    for(let j=-2;j<=2;j++)q.box(j*1.51,17.77,-.202,.804,.836,.547,ash)
    for(let k of two){
      lancet(q,k*.724,11.87,.926,2.41)
      for(let j=0;j<8;j++)q.box(k*.724,12.07+.281*j,.193,.904,.077,.143,oak,0,0,.39)
    }
    lancet(q,0,8.46,.469,1.071)
    if(i===3)lancet(q,0,.118,1.81,2.437,0,oak)
  }
  const porch=placed(church,-2.03,9.271,0,0)
  porch.box(0,1.712,-.897,3.258,4.18,2.047,ash)
  porch.block(0,-.897,3.258,2.047)
  roof(placed(porch,0,-.897,pi/2,0),0,3.802,0,2.047,3.258,1.781,lead,ash)
  lancet(porch,0,.081,1.717,2.077,.131,oak)
  for(let k of two)porch.box(k*.441,1.179,.346,.805,2.047,.081,'#52392b')
  porch.box(0,.081,.42,2.437,.207,.82,buff)
  // Keep gaps on either side of the approach to the porch.
  function boundary(A,B){
    const q=face(...A,...B),w=Math.hypot(A[0]-B[0],A[1]-B[1])
    q.box(0,.362,0,w,1.281,.432,ash)
    q.box(0,1.021,0,w+.09,.154,.54,buff)
    q.block(0,0,w,.432)
  }
  boundary([119.27,-467.41],[136.84,-470.11])
  boundary([140.56,-470.7],[166.47,-473.2])
  boundary([166.47,-473.2],[161.69,-507.88])
  boundary([161.69,-507.88],[117.67,-497.64])
  for(let i=0;i<12;i++)for(let j=0;j<3;j++){
    const x=-18+i*3.107+j*.22,z=-10.18-j*1.797
    if((i*5+j)%6===0)continue
    const h=.778+(i*j+2)%5*.097
    church.box(x,h/2,z,.137,h,.614,ash)
    church.cyl(x,h,z,.306,.306,.14,ash,10,pi/2)
    church.box(x,.144,z,.42,.307,.841,buff)
  }
}
