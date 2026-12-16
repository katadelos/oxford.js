import {placed} from '../core/placement.js'

// Open lane between 51 and 52, as on the 25-inch sheet. The 1879
// rebuilding returned the wine merchant's shop to the north side.
export function frewinGate(s){
  const p=placed(s.level(282.4,208.5),282.4,208.5,.363,0)
  const ash='#cdb798',pale='#ecdab8',glass='#364044',oak='#543425',brick='#975740',iron='#303533',gilt='#ecc781'
  function sash(f,x,y,w,h){
    f.box(x,y,.047,w+.25,h+.29,.17,pale)
    f.box(x,y,.157,w,h,.067,glass)
    f.box(x,y-h*.5-.16,.171,w+.52,.136,.42,ash)
    for(const d of [-1,1])f.box(x+d*w/6,y,.207,.041,h,.069,pale)
    for(let j=-1;j<2;j++)f.box(x,y+j*h*.25,.21,w,j?.046:.082,.072,pale)
    f.box(x,y+h*.5+.18,.154,w+.47,.18,.35,pale)
  }
  function shop(f,x,w,name,tint,bottles){
    f.box(x,1.71,.069,w,3.47,.18,tint)
    f.box(x,1.75,.18,w-.36,2.28,.089,glass)
    for(const k of [-1,1]){
      f.box(x+k*(w/2-.14),1.74,.207,.24,3.43,.38,tint)
      f.box(x+k*(w/2-.14),2.99,.341,.38,.31,.43,ash)
      for(const h of [.24,2.76])f.box(x+k*(w/2-.14),h,.34,.31,.104,.39,gilt)
    }
    f.box(x,3.27,.283,w,.61,.35,tint)
    f.sign(name,x,3.27,.476,w-.18,.51,tint,gilt)
    f.box(x,3.69,.272,w+.04,.184,.63,pale)
    const door=x-w/2+1
    f.box(door,1.36,.248,1.18,2.89,.12,oak)
    f.box(door,1.86,.341,.91,1.34,.07,glass)
    f.ball(door+.41,1.14,.416,.055,.054,.054,gilt)
    const n=Math.floor((w-2)/.26)
    for(let j=0;j<n;j++){
      const u=x-w/2+1.77+j*.26
      if(bottles){
        const c=['#263c2d','#65402d','#736148'][j%3]
        f.cyl(u,.84,.309,.083,.087,.44,c)
        f.cyl(u,1.118,.309,.033,.035,.17,c)
        f.cyl(u,.84,.309,.089,.089,.13,pale)
      }else{
        f.cyl(u,.75,.312,.113,.084,.22,pale)
        f.cyl(u,.85,.312,.117,.117,.034,'#556781')
      }
    }
    for(let j=0;j<=3;j++)f.box(x-w/2+1.59+(w-1.84)*j/3,1.71,.411,.074,2.41,.13,tint)
    f.box(x,2.41,.399,w,.074,.128,tint)
  }
  for(const d of [-1,1]){
    const width=d<0?9.26:7.84,h=d<0?12.09:13.59,depth=d<0?15.43:19.14
    const v=d*(1.43+width/2)
    p.box(-depth/2,h/2-.62,v,depth,h+1.24,width,d<0?brick:ash)
    p.block(-depth/2,v,depth,width)
    for(const k of [-1,1]){
      p.box(-depth/2,h+1.17,v+k*width/4,depth,.17,Math.hypot(width/2,2.34)+.16,'#544f4b',0,0,k*Math.atan2(4.68,width))
      p.gable(k<0?-depth+.18:-.18,h,v,.36,2.34,width,d<0?brick:ash)
    }
    const face=placed(p,0,v,Math.PI/2,0)
    const lane=placed(p,-depth/2,1.43*d,d<0?0:Math.PI,0)
    for(const [f,W,n] of [[face,width,4],[lane,depth,6]]){
      for(const y of [3.76,h-.36,h+.06])f.box(0,y,.086,W,.196,.38,pale)
      for(let i=0;i<n;i++){
        const x=W*((i+.5)/n-.5)
        for(const y of [5.32,8.08,h-1.57])sash(f,x,y,1.17,y>9?1.42:1.83)
        if(f===lane&&(d===1||i>=4))sash(f,x,1.91,1.14,1.74)
      }
      for(let j=.3;j<W;j+=.47)f.box(j-W/2,h-.57,.186,.146,.268,.32,pale)
      for(const k of [-1,1])f.cyl(k*(W/2-.19),h/2,.149,.064,.064,h,iron)
    }
    if(d<0){
      shop(face,-width/4,width/2,'J. HOPKINS','#24433f',false)
      shop(face,width/4,width/2,'BOSWELL','#583830',false)
      shop(lane,-depth/6,depth*2/3,'GAMMON, WICKS & CO.',oak,true)
      lane.sign('FREWIN COURT',depth/2-1.25,3.17,.125,2.24,.381,iron,pale)
      face.sign('51',-width/2+.39,3.96,.323,.46,.31,iron,pale)
    }else{
      for(const x of [-2.61,0,2.61])sash(face,x,1.86,1.59,2.31)
      face.sign('CLARENDON HOTEL',0,3.39,.27,width-.52,.51,oak,gilt)
      lane.box(depth/2-2,1.4,.282,1.43,2.96,.26,oak)
      lane.box(depth/2-2,3.02,.33,1.9,.16,.53,pale)
    }
    p.box(-5.24,h+1.82,v,1.36,3.87,.86,brick)
    p.box(-5.24,h+3.74,v,1.56,.17,1.05,pale)
    for(let j=-1;j<=1;j++)p.cyl(-5.24+j*.41,h+4.1,v,.124,.151,.67,'#a96143')
  }
}
