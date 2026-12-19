import {site} from '../../core/site.js'
import {parcel,path,lawn,clay,pasture} from '../../landscape/cover.js'
import {broadleaf} from '../../landscape/trees.js'
import {run,face,sides,pi,brick,oak,slate,pitch,door,opening,stack} from '../central/highSouthStone.js'
import {range} from './wolvercotHouses.js'
import {barn} from './ducklington.js'

export const bicknellViews=[
  ['Wolvercot Brick Works',-1155,-3846,273,5],
  ['Bicknell Cottage',-1050,-3938,347,5]
]

// OS 25-inch SP 498 103, plots 63–66. Liz Woolley, Kingerlee 150
// (2018), p.12 reproduces the 1899 OS; pumping stopped in the 1930s.
// Keep the clay exposed. The mapped circle, diameter 27 m, is treated
// as a ring kiln. Firing chambers, central stack and roof conjectural.
function kiln(){
  const f=site(0,0,-1222,-3843)
  f.cyl(0,1.27,0,12.19,12.52,4.96,brick,40)
  f.cyl(0,3.74,0,12.58,12.58,.32,'#764331',40)
  f.cyl(0,5.32,0,5.21,13.56,3.01,'#655c51',40)
  f.cyl(0,6.89,0,5.22,5.22,.22,'#4a4239',40)
  f.cyl(0,17.24,0,1.21,2.42,21.18,'#874f3a',24)
  for(const y of [26.71,27.65])f.cyl(0,y,0,1.47,1.47,.31,brick,24)
  f.cyl(0,27.86,0,1.12,1.12,.08,'#392c26',24)
  for(let j=0;j<20;j++){
    const t=j*pi/10,g=face(f,12.43*Math.sin(t),12.43*Math.cos(t),t)
    g.obstacle(0,0,3.96,.34)
    g.box(0,.87,.02,1.51,2.24,.17,'#422e24')
    for(const k of sides)g.box(k*.88,.82,0,.25,2.54,.33,'#b06d47')
    g.box(0,2.09,0,2.1,.26,.38,'#724331')
    g.box(1.96,1.62,.56,.15,4.3,.15,oak)
    g.beam(1.96,2.62,.56,.92,3.72,.56,.13,oak)
  }
}

// Long parallel divisions on the survey interpreted as open drying
// sheds, with planked racks and low stacked bricks along their axes.
function drying(a,b,A,B,rows,depth){
  const f=run(a,b,A,B),w=f.w/rows,n=Math.ceil(depth/4.5)
  for(let i=0;i<rows;i++){
    const x=w*(i+.5)-f.w/2
    pitch(face(f,x,-depth/2,pi/2),0,2.38,0,depth,w,.75,i%2?'#776551':'#736856',oak)
    for(let j=0;j<=n;j++){
      const z=-depth*j/n
      for(const k of sides)f.box(x+k*(w/2-.24),.88,z,.16,3.08,.16,oak)
      f.box(x,2.29,z,w,.16,.19,oak)
      if(j===n||(i+j)%6===2)continue
      const mid=z-depth/n/2
      const h=.72+.18*((i+2*j)%5)
      f.box(x,h/2-.19,mid,w*.47,h+.38,depth/n-.6,(i+j)%2?'#ad7150':'#a7825a')
      f.obstacle(x,mid,w*.47,depth/n-.6)
      for(let y=.26;y<h;y+=.34)f.box(x,y,mid,w*.51,.063,depth/n-.45,'#795840')
    }
  }
}

// Bicknell Cottage, OS plot 64 north of the orchard.
// The short return and two eastern sheds are mapped. The cottage
// openings, brick finish and tree varieties are inferred.
function cottage(s){
  parcel([[-1083,-3946],[-1035,-3972],[-1020,-3941],[-1065,-3921]],lawn)
  parcel([[-1046,-3924],[-1005,-3944],[-986,-3907],[-1035,-3884]],pasture)
  path([[-1036,-3869],[-1050,-3901],[-1079,-3942],[-1050,-3956]],2.12)
  const f=range(-1056,-3947,-1045,-3953,7.3,4.87,2.42,brick,slate)
  door(f,0,1.08,2.27)
  for(const k of sides){
    for(const y of [1.46,3.92])opening(f,k*3.37,y,1.31,1.26,2,2)
    stack(f,4.72*k,7.03,-3.66,2,brick)
  }
  barn([-1045,-3957,-1031,-3964],4.54)
  barn([-1017,-3975,-1003,-3982],4.23)
  for(const [a,b,h] of [[-1035,-3929,5],[-1018,-3935,6],[-1004,-3941,5],
    [-1036,-3909,5],[-1015,-3915,6],[-998,-3921,5],[-1030,-3888,6],
    [-1020,-3894,5],[-1068,-3933,10],[-1065,-3916,8],[-1043,-3938,9]]){
    broadleaf(s,a,b,h,true)
  }
}

export function bicknell(s){
  const dust={colour:'#ae8965',height:0}
  parcel([[-1270,-3938],[-1184,-3914],[-1120,-3978],[-1048,-3881],[-1265,-3771]],dust)
  parcel([[-1271,-3985],[-1169,-4051],[-1145,-4023],[-1138,-4028],[-1123,-3998],
    [-1167,-3928],[-1184,-3916],[-1271,-3942]],{colour:'#927254',height:0})
  path([[-1158,-3810],[-1150,-3841],[-1173,-3896],[-1182,-3906]],4.1,clay)
  path([[-1150,-3841],[-1170,-3851],[-1208,-3851]],3.28,clay)
  kiln()
  drying(-1205,-3854,-1186,-3865,6,34)
  // Three hatched ranges at the ends of the roadside strips.
  for(let i=0;i<3;i++){
    const a=-1092+10.7*i,b=-3857-5.35*i
    barn([a,b,a+6.6,b-3.3],12.7,3.29,2.26,slate)
    path([[a+2,b-1],[a-14,b-33]],8.4,clay)
  }
  drying(-1166,-3914,-1138,-3960,13,6.5)
  barn([-1222,-3892,-1228,-3903],5.1)
  barn([-1228,-3903,-1211,-3915],6.15,3.71,2.04)
  barn([-1205,-3901,-1201,-3916],6.12,3.43,2.2)
  barn([-1138,-3886,-1128,-3891],5.02)
  barn([-1226,-3866,-1230,-3873],6.5)
  barn([-1262,-3853,-1256,-3843],4.34)
  cottage(s)
}
