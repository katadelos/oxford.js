import {site} from '../../core/site.js'
import {thruppMargins} from './thruppMargins.js'
import {path,parcel,gravel,lawn} from '../../landscape/cover.js'
import {thruppCut,thruppLevel} from '../../survey/thruppCanal.js'
import {face,run,shell,door,opening,slate} from '../../architecture/range.js'

// NHLE 1015172, SP 48047 15772. Oolite base, socket and leaded
// octagonal shaft. The lost head is omitted. Step heights inferred.
function cross(){
  const f=site(0,0,-2953,-9272,.72)
  for(let i=0;i<3;i++){
    const width=2.85-i*.53
    for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
      const stone=(i+j+k)%2?'#afa287':'#b9af97'
      f.box(j*width/3,i*.19-.12,k*width/3,width/3-.012,.6,width/3-.012,stone)
    }
  }
  f.obstacle(0,0,2.85,2.85)
  f.box(0,.86,0,1,.6,1,'#bfb398')
  f.cyl(0,1.17,0,.29,.29,.026,'#595956',8)
  f.cyl(0,3.41,0,.17,.248,4.5,'#ada083',8)
}

// OS Baptist Chapel immediately east of the cross. Converted cottage,
// 1876, refitted 1889 (Cherwell Community Archaeology, Canal Bridges,
// bridge 222). The window treatment and doorway are conjectural.
function chapel(){
  const f=run(-2928.6,-9263,-2936.8,-9270.4)
  const back=shell(f,4.42,3.39,1.63,'#baad91',slate)
  door(f,3.42,1.03,2.17,'#534936')
  for(const x of [-3.32,-1.03,1.26]){
    opening(f,x,1.81,1.19,1.77,2,3)
    opening(back,-x,1.81,1.19,1.77,2,3)
  }
  const end=face(f,-f.w/2,-2.21,-Math.PI/2)
  opening(end,0,1.91,1.66,1.89,3,3)
}

// OS 25-inch parcels 33, 42 and 43. Orchard symbols give the extent,
// not a count of trees. The low wall, mooring posts and bank planting
// are inferred from the plan and Cherwell canal appraisal §7.16.6.
function orchardWall(){
  const wall=run(-2873,-9321,-2796.6,-9395.8)
  const n=Math.ceil(wall.w/3),w=wall.w/n
  for(let i=0;i<n;i++){
    if(i===8)continue
    const f=site(0,0,...wall.point((i+.5)*w-wall.w/2,0),-.775)
    f.box(0,.19,0,w+.01,1.49,.41,i%3?'#ac9e82':'#b3a689')
    f.box(0,.98,0,w,.14,.48,'#c1b59a')
    f.obstacle(0,0,w,.41)
  }
}

function banks(){
  const tow=[]
  for(let i=1;i<thruppCut.length;i++){
    const [x,z,w]=thruppCut[i-1],[a,b,W]=thruppCut[i]
    const angle=Math.atan2(b-z,a-x),length=Math.hypot(a-x,b-z)
    const f=site(0,0,x,z,angle),y=thruppLevel-f.height
    if(i===1)tow.push(f.point(0,-w/2-2.1))
    tow.push(f.point(length,-W/2-2.1))
    const count=Math.ceil(length/3),step=length/count
    for(let j=0;j<count;j++){
      const t=(j+.5)/count,u=t*length,r=(w+t*(W-w))/2
      const [A,B]=f.point(u,0)
      if(Math.hypot(A+2726,B+9444)<12||Math.hypot(A+2979,B+8917)<12)continue
      if(B< -9260&&B> -9443){
        f.box(u,y-.16,-r,step+.05,.79,.2,'#5c4737')
        if(j%3===1){
          f.cyl(u,y+.09,-r+.13,.113,.134,.94,'#3f342a',9)
          f.cyl(u,y+.56,-r+.13,.135,.135,.064,'#766652',9)
        }
      }
    }
  }
  // Hoof-worn shoulder on the grass reaches. The piled wharf is hard
  // to its edge. Neither grass nor reeds occupy its mooring face.
  const worn={colour:'#909053',height:.066,priority:15}
  path(tow.slice(0,16),3.08,worn)
  path(tow.slice(27),3.08,worn)
  path(tow,1.64,{...gravel,colour:'#a29573'})
}

export function thruppBanks(g){
  cross()
  chapel()
  orchardWall()
  thruppMargins(g)
  banks()
  parcel([[-2779,-9464],[-2756,-9484],[-2738,-9462],[-2747,-9450],[-2764,-9446]],gravel)
  parcel([[-2953,-9282],[-2941,-9272],[-2921,-9270],[-2940,-9257],[-2958,-9269]],lawn)
  path([[-2736,-9449],[-2752,-9453],[-2765,-9464]],3.6)
  path([[-2942,-9286],[-2946,-9275],[-2945,-9267]],1.9)
}
