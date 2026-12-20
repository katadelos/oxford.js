import {entrance} from '../../architecture/door.js'
import {framedSash} from '../../core/sash.js'
import {facade} from '../../core/facade.js'
import * as T from 'three'
import {masonry} from '../../architecture/materials.js'

// George Street, south side. OS frontage breaks in the printed 25-inch sheet,
// SP 51000 06500 origin. Kelly's 1896/7 via Oxford History, shops_1895.html.
// Later combinations of plots on the sheet are divided among the older trades.
// The EA surface gives ridges of 13–16 m around the west end; the taller
// east-end bank and central replacement blocks are not Victorian evidence.
const stone='#c9b99d',cream='#e5d5b6',brick='#9c5640',buff='#ad7852'
const dark='#302923',iron='#293334',slate='#534f50',glass='#35464b'
const gold='#d1af69',wine='#622b33',green='#233f36',blue='#243748',brown='#593725'
const sides=[-1,1]
const glazing=new T.MeshPhongMaterial({color:'#96adb3',specular:'#eff4f5',shininess:52,transparent:true,depthWrite:false,opacity:.24})
const sheet=new T.PlaneGeometry()

// A baseline runs left to right as seen from the pavement. Returns and
// recessed plate glass use the same datum as the main elevation.
export function frontage(p,[x,z],[X,Z]){
  const w=Math.hypot(X-x,Z-z),yaw=-Math.atan2(Z-z,X-x),c=(X-x)/w,t=(Z-z)/w
  const point=(u,v)=>[(x+X)/2+c*u-t*v,(z+Z)/2+t*u+c*v]
  function box(u,y,v,W,H,D,col,roll=0,pitch=0){
    const [a,b]=point(u,v)
    p.box(a,y,b,W,H,D,col,yaw,roll,pitch)
  }
  function cyl(u,y,v,r,R,h,col,n=10,rx=0){
    const [a,b]=point(u,v)
    p.cyl(a,y,b,r,R,h,col,n,0,rx,yaw)
  }
  function label(text,u,y,v,width,height,bg,fg=gold){
    const [a,b]=point(u,v)
    p.sign(text,a,y,b,width,height,bg,fg,yaw)
  }
  function triangle(u,y,v,width,rise,depth,col){
    const [a,b]=point(u,v)
    p.gable(a,y,b,depth,rise,width,col,yaw+Math.PI/2)
    for(const k of sides)box(u+k*width/4,y+rise/2,v+depth/2,Math.hypot(width/2,rise)+.12,.126,.19,stone,-k*Math.atan2(2*rise,width))
  }
  function arch(u,y,v,r,rise,col){
    for(let j=0;j<16;j++){
      const f=(j+.5)*Math.PI/16
      const dx=-r*Math.sin(f),dy=rise*Math.cos(f)
      box(u+r*Math.cos(f),y+rise*Math.sin(f),v,Math.hypot(dx,dy)*.202,.112,.14,col,Math.atan2(dy,dx))
    }
  }
  let opening
  function shell(depth,h,rise,material,across=false){
    const [a,b]=point(0,-depth/2)
    function build(x,y,z,W,H,D){
      const [A,B]=point(x,z)
      masonry(p,A,y,B,W,H,D,material,yaw,material===brick||material===buff?'brick':'ashlar')
    }
    opening=facade(p,w,h,-.65,build)
    build(0,(h-.65)/2,-depth/2-.08,w,h+.65,depth-.16)
    p.footprint(a,b,w,depth,yaw)
    p.obstacle(a,b,w,depth,yaw)
    if(across){
      triangle(0,h,-depth/2,w,rise,depth,material)
      for(const k of sides)box(k*w/4,h+rise/2,-depth/2,Math.hypot(w/2,rise)+.26,.17,depth+.39,slate,-k*Math.atan2(2*rise,w))
    }else{
      p.gable(a,h,b,w,rise,depth,material,yaw)
      for(const k of sides)box(0,h+rise/2,-depth/2+k*depth/4,w+.13,.18,Math.hypot(depth/2,rise)+.28,slate,0,k*Math.atan2(2*rise,depth))
      box(0,h+rise,-depth/2,w+.16,.18,.26,'#885843')
      box(0,h,.03,w,.23,.44,stone)
    }
    const pos=w/2-.54,base=h+rise-.8
    box(pos,base,-depth*.55,.85,3.65,1.24,brick)
    box(pos,base+1.79,-depth*.55,1.04,.19,1.41,buff)
    for(const k of sides)cyl(pos,base+2.26,-depth*.55+k*.32,.115,.168,.77,'#9a4e34')
    for(let y=h-1.58;y>1.6;y-=3.21)for(const k of sides){
      framedSash(box,k*w*.24,y,-depth,1.02,1.57,glass,cream,stone,1,2,-1)
    }
  }
  function sash(u,y,W,H,n=2,v=0,trim=cream){
    const z=opening&&v===0?opening(u,y,W,H):v+.065
    for(const k of sides)box(u+k*(W/2+.067),y,v+.026,.134,H+.18,.19,trim)
    box(u,y+H/2+.062,v+.042,W+.32,.124,.232,trim)
    box(u,y,z-.019,W,H,.038,z<v?{inset:glass}:glass)
    for(let i=1;i<n;i++)box(u+W*(i/n-.5),y,z+.031,.056,H,.069,trim)
    for(const k of [-1,0,1])box(u,y+.073+k*H*.243,z+.037,W,k?.035:.078,.077,trim)
    box(u,y-H/2-.088,v+.057,W+.5,.176,.46,trim)
  }
  function bow(u,y,W,H){
    box(u,y,.37,W,H,.84,stone)
    sash(u,y,W-.4,H-.64,3,.77)
    for(const k of sides){
      box(u+k*W/2,y,.46,.06,H-.67,.47,glass)
      box(u+k*W/2,y,.46,.087,.068,.49,cream)
      box(u,y+k*H/2,.46,W+.23,.17,1,cream)
    }
  }
  function goods(u,width,kind,tint){
    const panel=new T.Mesh(sheet,glazing)
    const [a,b]=point(u,.617)
    panel.position.set(a,1.62,b);panel.scale.set(width,2.01,1);panel.rotation.y=yaw;p.add(panel)
    box(u,1.63,.031,width,2.13,.066,'#201d19')
    box(u,.295,.32,width,.72,.66,tint)
    for(const k of sides)box(u+k*width/2,1.59,.35,.068,2.13,.61,tint)
    if(kind==='cycles'){
      // HE CC72/02293, caption at Oxford History 36. A roadster
      // displayed broadside to the glass above the stall board.
      for(const k of sides){
        for(let i=0;i<20;i++){
          const a=i*Math.PI/10
          box(u+k*.567+.367*Math.cos(a),1.046+.367*Math.sin(a),.401,.124,.039,.042,iron,a+Math.PI/2)
          if(i<10)box(u+k*.567,1.046,.388,.701,.011,.014,stone,a)
        }
      }
      for(const [x,y,X,Y] of [[-.567,1.046,-.228,1.657],[-.567,1.046,0,1.046],[0,1.046,-.276,1.815],
        [0,1.046,.411,1.625],[-.228,1.657,.411,1.625],[.567,1.046,.345,1.904]]){
        box(u+(x+X)/2,(y+Y)/2,.444,Math.hypot(X-x,Y-y),.048,.04,green,Math.atan2(Y-y,X-x))
      }
      box(u-.317,1.814,.444,.29,.076,.122,brown)
      box(u+.453,1.904,.444,.252,.045,.131,cream)
      cyl(u,1.046,.498,.114,.114,.065,gold,12,Math.PI/2)
      return
    }
    const n=Math.max(2,Math.floor(width/.46))
    for(let tier=0;tier<2;tier++){
      const y=.65+tier*.71
      box(u,y,.34,width,.055,.58,stone)
      for(let j=0;j<n;j++){
        const q=u+width*((j+.5)/n-.5),col=[wine,green,buff,blue,cream][(j+tier)%5]
        switch(kind){
          case 'optician':
            for(const k of sides){
              cyl(q+k*.084,y+.17,.396,.082,.082,.057,gold,14,Math.PI/2)
              cyl(q+k*.084,y+.17,.429,.066,.066,.019,glass,14,Math.PI/2)
            }
            box(q,y+.19,.44,.064,.017,.022,gold)
            break
          case 'grocer':
            if((tier+j)%2){
              cyl(q,y+.213,.36,.179,.179,.404,green,12)
              cyl(q,y+.435,.36,.187,.187,.054,gold,12)
              box(q,y+.223,.537,.208,.162,.026,cream)
              box(q,y+.226,.553,.167,.034,.012,wine)
            }else{
              for(const k of sides){
                box(q+k*.103,y+.209,.347,.197,.397,.315,k<0?buff:cream)
                box(q+k*.103,y+.211,.507,.153,.108,.023,k<0?wine:blue)
              }
            }
            break
          case 'corn':
            cyl(q,y+.224,.34,.139,.201,.404,'#c0a277',10)
            cyl(q,y+.436,.34,.11,.157,.055,'#dfb161',10)
            box(q,y+.21,.505,.164,.082,.024,cream)
            break
          case 'trunks':
            box(q,y+.206,.327,.433,.382,.413,brown)
            for(const k of sides)box(q+k*.12,y+.213,.334,.04,.398,.421,buff)
            box(q,y+.296,.544,.088,.061,.031,gold)
            break
          case 'umbrellas':
            cyl(q,y+.316,.388,.144,.031,.521,col,8)
            box(q,y+.589,.388,.04,.142,.044,brown)
            break
          case 'hardware':
            cyl(q,y+.15,.379,.18,.12,.285,iron,9)
            cyl(q,y+.303,.379,.19,.19,.035,stone,9)
            break
          case 'baker':
            for(let k=0;k<2;k++){
              const [a,b]=point(q,.26+k*.19)
              p.ball(a,y+.13,b,.161,.112,.13,k?'#c68c4a':'#d8ab69')
            }
            break
          case 'frames':
            box(q,y+.295,.33,.41,.49,.057,gold)
            box(q,y+.295,.37,.32,.39,.05,cream)
            box(q,y+.295,.41,.25,.32,.042,col)
            break
          case 'books':
            for(let r=0;r<4;r++)box(q+(r-1.5)*.093,y+.23,.38,.084,.4-.026*r,.31,[brown,wine,green,buff][r])
            box(q,y+.32,.55,.361,.033,.025,gold)
            break
          case 'boots':
            box(q,y+.128,.38,.39,.138,.19,dark)
            box(q-.106,y+.274,.38,.16,.28,.19,brown)
            break
          case 'flowers':
            cyl(q,y+.143,.37,.142,.092,.23,'#a9684a')
            for(let k=-1;k<=1;k++){
              box(q+k*.042,y+.32,.37,.024,.32,.024,green,-k*.31)
              const [a,b]=point(q+k*.089,.37)
              p.ball(a,y+.47-Math.abs(k)*.046,b,.077,.061,.077,[wine,cream,gold][k+1])
            }
            break
          case 'clock':
            cyl(q,y+.3,.41,.194,.194,.1,gold,16,Math.PI/2)
            cyl(q,y+.3,.48,.168,.168,.07,cream,16,Math.PI/2)
            box(q,y+.35,.53,.02,.13,.024,dark,.44)
            box(q+.043,y+.29,.53,.109,.02,.023,dark)
            break
          case 'cloth':
            for(let k=0;k<3;k++)box(q,y+.113+.139*k,.35,.429,.122,.385,k===2?buff:col)
            box(q,y+.22,.55,.063,.374,.035,cream)
            break
          default:
            for(const k of sides){
              cyl(q+k*.097,y+.19,.37,.086,.086,.324,k<0?green:brown,8)
              cyl(q+k*.097,y+.386,.37,.037,.086,.085,iron,8)
              cyl(q+k*.097,y+.463,.37,.037,.037,.104,green,8)
              box(q+k*.097,y+.211,.464,.124,.13,.027,cream)
            }
        }
      }
    }
    const count=Math.ceil(width/1.25)
    for(let j=1;j<count;j++)box(u+width*(j/count-.5),1.63,.65,.056,2.08,.08,tint)
    box(u,2.26,.65,width,.064,.086,gold)
    box(u,.59,.64,width,.071,.14,tint)
  }
  function shop(name,trade,tint,door,blind=false,cut=opening){
    box(0,3.015,.314,w,.806,.68,tint)
    box(0,3.45,.41,w,.16,.94,dark)
    label(name,0,3.016,.668,w-.38,.629,tint)
    // The structural block still closes the doorway to the player.
    // Leave room for visitors between the two projecting shop windows.
    for(const [l,r] of [[-w/2,door-.59],[door+.59,w/2]])
      if(r>l)p.obstacle(...point((l+r)/2,.337),r-l,.674,yaw)
    const jambs=[-w/2+.131,door-.689,door+.689,w/2-.131]
    for(const q of jambs){
      box(q,1.33,.324,.193,2.79,.751,tint)
      box(q,.246,.38,.297,.62,.771,dark)
      box(q,2.548,.407,.316,.275,.813,tint)
      box(q,2.446,.819,.301,.054,.08,gold)
    }
    cut?.(door,1.35,1.04,2.38)
    entrance(box,door,.119,1.04,2.38,brown,tint,.16,0,true)
    box(door,.052,.418,1.311,.221,.836,stone)
    for(const j of [0,2]){
      const span=jambs[j+1]-jambs[j]-.17
      if(span>.25)goods((jambs[j]+jambs[j+1])/2,span,trade,tint)
    }
    if(blind)for(let i=0;i<16;i++){
      const u=w*((i+.5)/16-.5),col=i%2?cream:tint
      box(u,2.49,1.339,w/16,.055,1.63,col,0,.34)
      box(u,2.126,2.105,w/16,.206,.052,col)
    }
  }
  return {w,yaw,point,box,wall:shell,arch,triangle,label,sash,bow,shop,cyl}
}

// Drinkwater's 1894 Grapes, the red gable and triple-arched bar front
// in Oxford History's photograph, with the door on the right.
function grapes(f){
  const {w,box,triangle,cyl,arch,label}=f
  box(0,5.29,.099,w*.49+.39,2.37,.31,stone)
  for(let i=-1;i<=1;i++){
    box(i*w*.155,5.32,.28,w*.14,2.09,.098,glass)
    box(i*w*.155,5.74,.34,w*.14,.089,.144,stone)
    box(i*w*.255,1.634,.154,w*.251,2.688,.319,wine)
    box(i*w*.255,2.04,.336,w*.219,1.52,.103,glass)
    arch(i*w*.255,2.176,.456,w*.123,.46,wine)
    for(let j=-2;j<=2;j++)box(i*w*.255+j*w*.043,2.352,.417,.022,.364,.022,iron)
  }
  box(w*.255,1.239,.414,w*.217,2.123,.121,wine)
  box(w*.255+.34,1.133,.49,.057,.207,.079,gold)
  for(let i=0;i<8;i++){
    const u=-w*.357+i*w*.064
    box(u,.62,.337,w*.061,.809,.066,gold)
    box(u,.62,.389,w*.054,.746,.062,wine)
  }
  triangle(0,6.61,.187,w*.56,.889,.373,stone)
  box(0,6.53,.249,w*.58,.157,.478,cream)
  for(const k of sides){
    box(k*w*.424,1.678,.229,.46,3.556,.541,stone)
    box(k*w*.43,5.292,.15,.104,3.03,.172,iron)
    box(k*w*.424,2.8,.62,.103,.151,.648,iron)
    cyl(k*w*.424,2.827,.939,.169,.112,.379,{gas:cream},4)
    cyl(k*w*.424,3.108,.939,.039,.234,.187,iron,4)
  }
  box(0,3.264,.263,w*.914,.778,.625,stone)
  arch(0,2.356,.546,w*.382,.54,stone)
  label('THE GRAPES',0,3.335,.589,w*.692,.424,stone,dark)
  box(0,3.772,.331,w*.969,.173,.851,stone)
  cyl(0,9.93,0,.024,.118,.485,stone,8)
}

export function georgeSE(s){
  // NLS 25-inch city plate, 1900 OS inset in Oxford History's
  // boys_high_school.html. The upper storeys at the grocer's corner
  // use the modern Earth oblique (160°) and EA DSM at E451121 as
  // height guides only. The return towards Liberal Hall is inferred.
  // The shop boundaries run from Cornmarket towards New Inn Hall Street.
  // Names are period occupiers; displays and lost elevations are interpreted.
  // Each row gives west end, depth, eaves, roof rise, finish and joinery.
  const plots=[
    [[231.4,113.48],9.4,9.32,2.59,stone,'HEWLETT  •  PASTRY COOK','baker',green,'blind'],
    [[224.1,116.31],12.8,9.15,3.01,brick,'HOPE & ANCHOR','ale',wine,'bay'],
    [[213,120.45],9.7,7.04,2.66,cream,'G. W. COOPER  •  BAKER','baker',brown,'dormer'],
    [[207.4,122.55],16.6,6.95,2.79,brick,'THE GRAPES','ale',wine,'grapes'],
    [[201.91,124.58],16.3,9.68,2.7,buff,'W. ROGERS  •  TAILOR','cloth',blue,'parapet'],
    [[197.04,126.04],11.1,9.29,2.32,stone,'O. HARVEY  •  CORN','corn',brown,'flat'],
    [[191.93,127.25],13.3,9.81,2.46,brick,'BAXTER & CO.','boots',blue,'gable'],
    [[187.19,128.25],12.2,7.28,2.55,buff,'K. A. PRATT','flowers',green,'blind'],
    [[182.53,129.26],13.5,9.6,2.68,stone,'S. WHITCOMB','cloth',wine,'bay'],
    [[176.6,130.49],18.3,10.72,3.46,brick,'WILLIAM BAKER & CO.','frames',brown,'factory'],
    [[171.2,131.64],13.65,10.353,2.685,stone,'CHARITY ORGANIZATION SOCIETY','books',green,'parapet'],
    [[164.19,133.19],19.2,9.149,3.11,buff,'T. A. HUGGINS  •  COACH MAKER','coach',blue,'factory'],
    [[157.4,134.63],16.5,10.86,3.53,brick,'HILLS & ROWNEY','frames',brown,'gable'],
    [[154.02,135.41],10.3,8.82,2.35,cream,'BLAGROVE','barber',wine,'flat'],
    [[148.56,136.62],15.7,10.92,3.16,brick,'PICTURE FRAMES','frames',brown,'dormer'],
    [[141.32,138.2],15.5,9.63,2.91,stone,'C. CURTIS  •  POST OFFICE','grocer',green,'post'],
    [[137.12,139.07],13.67,9.84,2.46,cream,'A. JOYNER','clock',blue,'clock'],
    [[129.4,140.83],11.74,10.34,2.71,buff,'DRUID’S HEAD','ale',wine,'bay'],
    [[116.6,143.71],15.82,12.12,3.64,brick,'ROBERT TWINING  •  GROCER','grocer',green,'corner']
  ]
  let start=[237.2,111.22]
  for(const [stop,depth,h,rise,col,name,trade,tint,style] of plots){
    const w=Math.hypot(stop[0]-start[0],stop[1]-start[1])
    const door=w>6.6||style==='factory'?0:w/2-.926
    const t=.5+door/w,p=s.level(start[0]+t*(stop[0]-start[0]),start[1]+t*(stop[1]-start[1]))
    const f=frontage(p,start,stop),{box,sash,arch,triangle,bow,label,cyl}=f
    f.wall(depth,h,rise,col,style==='grapes'||style==='gable')
    start=stop
    if(style==='grapes'){grapes(f);continue}
    const rows=Math.round((h-3.34)/3.14),n=style==='corner'?4:Math.max(2,Math.round(w/2.43))
    for(let j=0;j<rows;j++){
      const y=3.52+(h-3.52)*(j+.52)/rows
      if(j===0&&style==='bay'){bow(0,y,w*.651,2.657);continue}
      for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5),W=Math.min(w/n-.645,1.41),H=j===0?1.93:1.48
        sash(u,y,W,H,style==='factory'?4:2)
        if(style==='corner'||style==='post'||style==='factory'){
          arch(u,y+H/2+.097,.19,W/2+.146,.397,stone)
          box(u,y+H/2+.49,.235,.194,.24,.28,cream)
        }else box(u,y+H/2+.217,.093,W+.43,.166,.365,stone)
      }
    }
    if(style==='factory'){
      box(0,1.52,.12,w-.37,3.07,.29,tint)
      for(let j=-8;j<=8;j++)box(j*(w-.4)/17,1.48,.311,(w-.4)/17-.021,2.89,.095,brown)
      for(const k of sides){
        for(const y of [.56,2.36])box(k*w*.282,y,.392,w*.365,.114,.086,iron)
        box(k*w*.467,1.541,.21,.382,3.12,.649,stone)
      }
      label(name,0,3.192,.413,w-.17,.526,tint)
      if(trade==='coach'){
        cyl(0,1.646,.527,.811,.811,.098,iron,24,Math.PI/2)
        cyl(0,1.646,.591,.721,.721,.044,brown,24,Math.PI/2)
        for(let i=0;i<8;i++)box(0,1.646,.633,1.49,.054,.056,stone,i*Math.PI/8)
        cyl(0,1.646,.678,.123,.123,.149,iron,10,Math.PI/2)
      }
    }else f.shop(name,trade,tint,door,style==='blind')
    if(style==='post'){
      box(w*.438,1.236,.729,.504,.838,.297,'#972c22')
      box(w*.438,1.475,.89,.376,.084,.035,dark)
      box(w*.438,1.182,.89,.316,.245,.035,cream)
    }
    if(style==='clock'){
      box(-1.4,5.971,.783,.086,.103,1.744,iron)
      box(-1.4,5.687,1.446,.062,.56,.064,iron)
      const [x,z]=f.point(-1.4,1.446)
      const yaw=f.yaw+Math.PI/2
      p.cyl(x,4.962,z,.547,.547,.205,gold,32,0,Math.PI/2,yaw)
      for(const k of sides){
        const [a,b]=f.point(-1.4+k*.113,1.446)
        p.cyl(a,4.962,b,.477,.477,.044,cream,32,0,Math.PI/2,yaw)
        box(-1.4+k*.146,5.126,1.446,.045,.34,.035,dark)
        box(-1.4+k*.146,4.962,1.559,.045,.044,.239,dark)
      }
    }
    if(style==='corner'||style==='parapet'){
      box(0,h+.387,0,w,.79,.43,col)
      box(0,h+.824,.087,w+.19,.157,.681,stone)
      for(let j=.24;j<w;j+=.45)box(j-w/2,h-.24,.174,.19,.301,.361,stone)
    }
    if(style==='dormer')for(const k of sides){
      const u=k*w*.224
      box(u,h+.914,-1.75,1.61,1.955,3.52,col)
      sash(u,h+.915,1.079,1.184)
      triangle(u,h+1.902,-.085,1.84,.865,.53,col)
    }
    if(style==='gable')sash(0,h+.95,1.12,1.27)
    if(style==='corner'){
      const corner=frontage(p,stop,f.point(w/2,-depth))
      for(const y of [3.58,6.48,9.24])box(0,y,.079,w,.195,.39,stone)
      for(const k of sides){
        for(let j=0;j<17;j++){
          const span=j%2?.46:.69
          box(k*(w-span)/2,3.81+j*.485,.087,span,.429,.336,stone)
          corner.box(k*(depth-span)/2,3.81+j*.485,.087,span,.429,.336,stone)
        }
      }
      corner.sash(0,h+1.12,1.07,1.34,2)
      corner.box(0,h+1.93,.11,1.56,.145,.32,cream)
      corner.label('NEW INN HALL STREET',-5.85,3.981,.214,3.28,.398,iron,cream)
      label('GEORGE STREET',w/2-1.89,3.981,.214,2.66,.398,iron,cream)
      for(let j=0;j<3;j++)for(let i=-2;i<=2;i++)corner.sash(i*2.913,5.049+2.81*j,1.235,1.664)
      for(let i=-2;i<=2;i++)corner.sash(i*2.913,1.71,2.071,2.09,3,.057,green)
      corner.box(0,3.143,.108,depth,.761,.363,green)
      corner.label('R. TWINING   •   TEA & PROVISIONS',0,3.152,.32,10.823,.614,green)
      for(const y of [3.568,6.481,9.24,12.071])corner.box(0,y,.104,depth,.197,.461,stone)
    }
  }

  // c.1910, before the bank. Oxford History, Cornmarket west 33–37,
  // directory tables and caption to HE CC75/00147. Wilkins's 1907
  // rebuild at 36 has three plaster gables and two shops. Rudge-Whitworth
  // at 36A is listed from 1911. Paintwork and displays inferred.
  let north=[249.64,106.46]
  for(const [south,depth,h,name,trade,tint] of [
    [[251.69,113.14],13.16,9.74,'EDWIN SAUNDERS  •  SPECTACLE MAKER','optician',blue],
    [[253.62,119.43],13.28,9.74,'THOMAS GRUBB  •  CORN MERCHANT','corn',green],
    [[255.87,126.73],14.19,10.1,'ALDEN & CO.  •  BOOKSELLERS','books',wine],
    [[259.04,137.06],13.1,9.35,'NORTHGATE TAVERN','ale',brown],
    [[261.09,143.73],15.12,12.735,'UNDERHILL  •  GROCERS','grocer',green]
  ]){
    const p=s.level((south[0]+north[0])/2,(south[1]+north[1])/2)
    const f=frontage(p,south,north),{box,w,sash,arch}=f
    const last=trade==='grocer',alden=trade==='books'
    const tavern=trade==='ale'
    f.wall(depth,h,alden?2.53:2.76,last||tavern?brick:stone)
    if(tavern){
      const joint=f.point(.18,0)
      frontage(p,south,joint).shop(name,trade,tint,-1.52)
      frontage(p,joint,north).shop('RUDGE-WHITWORTH','cycles',blue,1.58)
      f.label('OXFORD BREWERY LTD.',-w*.248,6.647,.413,4.162,.319,brown)
      for(const k of sides){
        sash(k*w*.248,5.12,2.42,2.316,3,0,stone)
        for(const x of [-1.47,1.47])box(k*w*.248+x,5.159,.088,.217,2.71,.286,stone)
      }
      box(0,8.112,.04,w,3.073,.231,cream)
      box(0,6.621,.146,w,.186,.43,stone)
      for(const j of [-1,0,1]){
        const x=j*w/3
        f.triangle(x,9.53,-1.46,w/3,2.158,3.37,cream)
        for(const k of sides){
          box(x+k*w/12,10.609,-1.39,Math.hypot(w/6,2.158)+.23,.139,3.57,slate,-k*Math.atan2(2.158,w/6))
          box(x+k*.725,10.003,.266,.099,.982,.095,stone)
          box(x+k*w/6,8.168,.22,.084,2.924,.139,iron)
        }
        box(x,10.531,.265,.123,1.938,.114,stone)
        sash(x,8.32,2.58,1.507,5,.151)
        for(const k of sides)box(x+k*.887,7.226,.221,.139,.472,.284,stone)
      }
    }else f.shop(name,trade,tint,w/2-.921,trade==='corn')
    if(alden){
      // The Venetian window, asymmetrical outer sash and paired dormers.
      sash(-w*.32,5.31,1.07,2.31)
      sash(-w*.32,8.44,1.13,1.64)
      sash(w*.179,8.44,1.42,1.64)
      const u=w*.156
      f.cyl(u,5.95,.112,.676,.676,.16,glass,24,Math.PI/2)
      sash(u,5.27,1.34,1.96,3)
      for(const k of sides)sash(u+k*1.163,5.18,.64,1.79,1)
      arch(u,5.72,.282,1.73,1.34,dark)
      for(const k of sides){
        box(k*1.73,h+.714,-1.56,1.73,1.5,3.22,cream)
        sash(k*1.73,h+.739,1.29,1.036)
        box(k*1.73,h+1.54,-1.56,1.87,.14,3.44,slate)
      }
    }else if(last){
      // c.1860 brick return at St Michael's Street; the projecting cast
      // iron lamp is recorded by Oxford History at No. 37 from c.1895.
      const side=frontage(p,f.point(-w/2,-depth),south)
      for(const y of [3.74,6.64,9.6,12.62]){
        box(0,y,.091,w+.07,.167,.354,stone)
        side.box(0,y,.091,depth,.167,.354,stone)
      }
      for(const y of [5.203,8.15,11.14]){
        for(const j of [-1,0,1]){
          sash(j*2.015,y,1.173,1.846)
          if(y<6)arch(j*2.015,6.173,.224,.743,.614,cream)
        }
        for(const j of [-5.52,-2.89,.22,4.526])side.sash(j,y,1.06,1.74)
      }
      side.shop('UNDERHILL  •  TEAS & PROVISIONS','grocer',green,0)
      box(-w/2+.11,6.847,1.019,.089,.102,2.163,iron)
      box(-w/2+.11,6.418,.926,.075,.081,1.916,iron,0,-.461)
      f.cyl(-w/2+.11,6.461,1.987,.328,.194,.563,cream,6)
      f.cyl(-w/2+.11,6.864,1.987,.073,.411,.255,iron,6)
    }else if(!tavern){
      const n=2
      for(let i=0;i<n;i++)for(const y of [5.107,8.072])sash(((i+.5)/n-.5)*w,y,1.367,y<6?1.964:1.462)
    }
    if(trade==='optician'){
      const side=frontage(p,north,f.point(w/2,-depth))
      for(const u of [-4.829,-1.609,1.609,4.829])for(const y of [1.691,5.16,8.142])side.sash(u,y,y<2?2.22:1.405,1.922)
      side.box(0,3.182,.184,depth,.618,.446,blue)
      side.label('EDWIN SAUNDERS',0,3.19,.426,5.17,.51,blue)
    }
    north=south
  }
  stMichaels(s)
}

// North side of St Michael's Street. The narrow courts link the two
// streets visually but the party walls and workshops close off the yards.
function stMichaels(s){
  let start=[134.03,189.31]
  const plots=[
    [[144.92,184.63],8.1,8.56,2.17,cream,'corner'],
    [[149.19,182.79],11.41,5.81,1.96,stone,'dormer'],
    [[154.36,180.58],8.32,5.33,2.02,cream,'low'],
    [[156.77,179.56],7.04,6.14,1.86,buff,'narrow'],
    [[163.53,176.63],11.34,8.57,2.37,brick,'sash'],
    [[166.83,175.21],6.67,7.93,2.32,stone,'narrow'],
    [[174.91,171.85],9.76,7.95,2.28,stone,'sash'],
    [[186.52,167.58],10.05,8.25,2.07,cream,'paired'],
    [[199.71,162.92],14.15,9.25,2.08,stone,'vanburgh'],
    [[215.68,157.39],12.77,10.72,2.73,stone,'chapel'],
    [[223.04,155.14],6.54,8.39,2.51,brick,'sash'],
    [[227.13,153.96],6.03,6.44,2.1,stone,'passage'],
    [[232.55,152.31],6.88,7.23,2.19,cream,'paired'],
    [[239.33,150.27],6.82,7.71,1.97,stone,'sash'],
    [[242.94,149.17],7.36,6.31,2.19,buff,'narrow'],
    [[246.55,148.15],7.24,7.94,2.29,stone,'narrow']
  ]
  for(const [end,depth,h,rise,material,type] of plots){
    const p=s.level((start[0]+end[0])/2,(start[1]+end[1])/2)
    const f=frontage(p,start,end),{w,sash,box,arch,cyl}=f
    if(type==='passage'){
      box(0,4.49,-3.01,w,3.05,6.02,material)
      box(0,6.09,-3.01,w,.171,6.02,slate)
      for(const k of sides){
        box(k*1.758,1.23,-3.01,.79,3.69,6.02,material)
        p.obstacle(...f.point(k*1.758,-3.01),.79,6.02,f.yaw)
      }
      p.footprint(...f.point(0,-3.01),w,6.02,f.yaw)
      sash(0,4.41,1.57,1.48)
      arch(0,2.42,.109,1.33,.58,stone)
      box(0,1.48,-5.86,2.89,3.06,.18,brown)
      p.obstacle(...f.point(0,-5.86),2.89,.18,f.yaw)
      start=end
      continue
    }
    f.wall(depth,h,rise,material,type==='chapel')
    if(type==='chapel'){
      // J. C. Curtis's United Methodist Free Church and schoolroom,
      // 1871. The later North Gate Hall inscription is omitted.
      box(0,5.34,.061,10.44,10.68,.39,stone)
      for(const y of [.63,4.04,9.54,10.21])box(0,y,.184,10.81,.233,.59,cream)
      for(const j of [-1,0,1]){
        const u=j*3.023
        sash(u,2.27,1.48,2.01,3,.29)
        cyl(u,7.526,.331,1.017,1.017,.14,glass,32,Math.PI/2)
        box(u,6.183,.332,2.034,2.702,.14,glass)
        arch(u,7.526,.49,1.126,1.126,cream)
        for(const k of sides){
          box(u+k*1.129,6.183,.485,.197,2.769,.248,cream)
          box(u+k*.339,6.183,.465,.066,2.702,.083,cream)
          for(let r=0;r<6;r++)box(u+k*.924,1.37+.363*r,.411,.293,.324,.294,cream)
        }
        for(let r=0;r<6;r++)box(u,4.959+.509*r,.456,2.034,.066,.083,cream)
        for(let r=1;r<8;r++){
          const a=r*Math.PI/8
          box(u+.51*Math.cos(a),7.526+.51*Math.sin(a),.436,1.012,.045,.062,cream,a)
        }
      }
      f.triangle(0,10.331,.265,11.01,2.001,.516,stone)
      for(const k of sides){
        const u=k*6.741
        box(u,1.698,.071,1.625,3.28,.225,brown)
        box(u,2.827,.204,1.423,.688,.091,glass)
        box(u,6.049,.072,1.672,2.91,.279,cream)
        box(u,6.049,.221,1.376,2.62,.088,'#ad9f86')
        for(let j=0;j<8;j++)for(const d of sides)box(u+d*.958,.521+j*.39,.214,.309,.367,.446,cream)
        for(let j=0;j<3;j++)box(u,.089+j*.143,.714-j*.151,2.295,.165,1.428-j*.302,stone)
        for(let j=0;j<17;j++)box(k*7.86,.433+j*.514,.154,j%2?.56:.41,.486,.361,cream)
      }
    }else if(type==='vanburgh'){
      // HE 1068871. The centre has a heavy keystone beneath a Doric
      // entablature, shuttered outer lights and segmental heads above.
      box(0,3.146,.19,3.03,6.292,.53,stone)
      box(0,1.334,.451,1.51,2.717,.146,brown)
      cyl(0,2.63,.454,.746,.746,.17,glass,28,Math.PI/2)
      arch(0,2.63,.61,.818,.81,cream)
      box(0,3.398,.657,.405,.536,.287,cream)
      for(const k of sides){
        box(k*1.313,3.05,.449,.298,6.19,.466,cream)
        for(const y of [.46,5.876])box(k*1.313,y,.53,.51,.33,.537,stone)
      }
      for(const y of [6.232,6.521,9.142])box(0,y,.222,w,.157,.763,cream)
      for(let j=-2;j<=2;j++){
        const u=j*2.484
        if(j){
          sash(u,1.803,1.035,1.889,3)
          for(const k of sides)box(u+k*.843,1.803,.125,.446,2.094,.114,green)
          box(u,3.515,.14,1.322,.397,.25,cream)
        }
        sash(u,4.879,1.105,1.812,3,j?0:.434)
        box(u,5.941,j?.193:.628,.274,.369,.278,cream)
        sash(u,7.782,1.134,1.371)
        arch(u,8.531,.244,.743,.219,cream)
      }
    }else if(type==='corner'){
      // HE 1047121, Nos 34–36. Yellow brick on New Inn Hall Street,
      // stucco facing St Michael's, central stack and unequal sashes.
      for(const y of [4.293,7.064]){
        for(const u of [-3.539,.199])sash(u,y,2.071,1.547,4)
        sash(3.823,y,1.14,1.547)
      }
      box(-2.76,1.323,.092,5.24,2.737,.32,green)
      sash(-3.335,1.389,3.335,1.757,4,.23,brown)
      for(const u of [-1.013,1.038])box(u,1.204,.232,1.093,2.411,.18,brown)
      sash(3.665,1.527,2.072,1.765,4)
      box(0,9.521,-4.051,1.064,4.423,1.452,brick)
      const side=frontage(p,f.point(-w/2,-depth),start)
      side.box(0,4.193,.054,depth,8.481,.169,buff)
      for(const y of [1.462,4.293,7.064])for(const u of [-2.398,.104,2.328])side.sash(u,y,1.28,1.63,2,.115)
    }else{
      const n=Math.max(1,Math.round(w/2.7)),levels=h>7.45?3:2
      for(let j=0;j<levels;j++)for(let i=0;i<n;i++){
        const u=w*((i+.5)/n-.5),y=h*(j+.539)/levels
        if(!j&&!i){
          box(u,1.191,.061,1.249,2.427,.198,brown)
          box(u,2.081,.206,1.058,.368,.094,glass)
          box(u,.093,.238,1.427,.165,.561,stone)
          for(const k of sides)box(u+k*.673,1.229,.19,.129,2.447,.262,cream)
        }else sash(u,y,type==='paired'?1.69:1.105,j===levels-1?1.318:1.66,type==='paired'?4:2)
      }
      if(type==='dormer'){
        box(0,h+.711,-1.471,1.755,1.526,3.011,cream)
        sash(0,h+.772,1.239,1.046)
        f.triangle(0,h+1.467,-.153,1.868,.547,.548,stone)
      }
    }
    start=end
  }
  // Return beside the grocer and the low cross ranges through the yards.
  // OS cross-hatching distinguishes buildings from open courts. Eaves
  // and materials are inferred, especially under later rebuilt premises.
  for(const [a,b,A,B,d,h,finish=buff] of [
    [141.54,170.32,145.44,168.78,9.25,5.91,stone],
    [145.78,167.33,152.44,164.67,6.96,4.73,brick],
    [145.45,174.51,152.26,171.49,3.6,4.14,stone],
    [153.22,159.67,155.56,165.44,4.2,5.73,brick],
    [162.52,158.36,169.11,155.67,5.63,5.79,brick],
    [160.67,159.0,157.11,151.22,2.76,5.02,cream],
    [162.56,158.22,158.89,145.11,2.57,6.64,brick],
    [169.26,155.69,174.87,153.52,3.76,4.37,buff],
    [186.22,148.56,189.89,147.56,4.89,5.31,brick],
    [189.78,147.78,196.33,146.67,6.05,5.47,buff],
    [196.44,146.67,207.78,145.11,5.85,6.09,brick],
    [190.0,150.11,196.0,148.67,2,3.42,brick],
    [221.0,139.33,228.33,136.89,8.83,5.69,buff],
    [228.44,136.89,233.44,135.22,7.45,6.97,brick],
    [233.67,135.22,238.56,133.56,8.47,6.13,stone],
    [238.67,133.44,242.22,132.22,7.15,5.83,buff],
    [239.0,135.89,241.0,142.78,3.66,5.31,stone],
    [137.1,161.97,155.13,155.33,3.51,4.035],
    [158.92,167.01,166.12,163.99,4.383,4.814],
    [182.84,152.88,187.43,151.86,2.35,4.35],
    [218.32,143.67,230.44,139.37,3.03,3.891],
  ]){
    const p=s.level((a+A)/2,(b+B)/2)
    const f=frontage(p,[a,b],[A,B])
    f.wall(d,h,d*.235,finish)
    const n=Math.max(1,Math.round(f.w/2.89))
    for(let j=0;j<n;j++){
      const u=f.w*((j+.5)/n-.5)
      if(!j){
        const paint=finish===brick?green:brown
        f.box(u,1.21,.053,1.63,2.53,.22,dark)
        for(const k of sides){
          f.box(u+k*.373,1.21,.16,.724,2.4,.083,paint)
          for(const y of [.45,1.93])f.box(u+k*.46,y,.22,.53,.071,.046,iron)
        }
        f.box(u,2.56,.095,1.94,.203,.29,stone)
      }
      else f.sash(u,1.917,1.305,1.157,3)
      if(h>6)f.sash(u,4.644,1.077,1.508)
    }
  }
}
