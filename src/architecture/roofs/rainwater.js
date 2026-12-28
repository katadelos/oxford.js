import {material,reliefColour} from '../materials.js'
import {profile,course} from '../geometry/moulding.js'
import {loft,samples,sweep,revolve,stations} from '../geometry/surfaces.js'
import {face} from '../range.js'
import {mouldings} from '../nearby.js'

const iron=material('iron','#454545'),lead=reliefColour('#7b7b7b','lead')
const circle=r=>samples(10,t=>[r*Math.cos(t*2*Math.PI),r*Math.sin(t*2*Math.PI)],true)

export function gutter(f,{path=[[-1.5,0,0],[1.5,0,0]],parapet=false,colour=lead}={}){
  const section=parapet?[[0,.22],[0,0],[.32,-.014],[.32,.116],[.347,.116],[.347,-.043],[-.02,-.043],[-.02,.22]]:
    samples(10,t=>[.094-.088*Math.cos(t*Math.PI),-.088*Math.sin(t*Math.PI)])
  sweep(f,colour,path,section,{caps:true,closed:parapet,smooth:!parapet})
  if(!parapet)for(const d of [.006,.182])
    sweep(f,colour,path,circle(.009).map(([x,y])=>[x+d,y]),{closed:true,smooth:true})
}

// A measured pipe centre line includes offsets past projecting courses.
// Head and clips remain fixed to the first and last pieces of straight pipe.
export function downpipe(f,{path=[[0,3,.129],[0,2.56,.129],[0,2.4,.344],[0,2.08,.344],
    [0,1.93,.129],[0,.18,.129],[0,.076,.26]],radius=.056,colour=iron,head=true}={}){
  sweep(f,colour,path,circle(radius),{up:[0,0,1],closed:true,smooth:true})
  const [x,y,z]=path[0],g=face(f,x,z)
  if(head){
    const ring=(v,r)=>[[-r,v,r],[r,v,r],[r,v,-r],[-r,v,-r]]
    const levels=[[0,.055],[.056,.075],[.167,.182],[.273,.182],[.3,.209],[.336,.209]]
    loft(g,colour,levels.map(([h,r])=>ring(y+h,r)),{smooth:false})
    course(g,colour,[[-.198,y+.195,.18],[.198,y+.195,.18]],profile(0,0).ovolo(.019,.032).fillet(.019).points)
    for(let i=-1;i<=1;i++)g.ball(.097*i,y+.148,.17,.027,.032,.027,colour)
  }
  for(let i=1;i<path.length;i++){
    const [a,b,d]=path[i-1],end=path[i]
    if(a!==end[0]||d!==end[2])continue
    const h=Math.abs(end[1]-b)
    if(h<.4)continue
    const n=Math.ceil(h/1.6)
    for(let j=0;j<n;j++){
      const v=b+(end[1]-b)*(j+.5)/n
      f.cyl(a,v,d,radius*1.22,radius*1.22,.046,colour,12)
      f.box(a,v,d/2,.209,.03,d,colour)
    }
  }
}

export function flashing(f,{path=[[-1,0,0],[1,1.5,0]],step=.16,width=.19,colour=lead}={}){
  const draw=mouldings(f)
  sweep(f,colour,path,[[.004,width],[.004,0],[width,-.018]])
  for(let i=1;i<path.length;i++){
    const [x,y,z]=path[i-1],[a,b,d]=path[i],n=Math.ceil(Math.abs(b-y)/step)
    for(let j=0;j<n;j++){
      const t=j/n,u=(j+1)/n
      const A=[x+t*(a-x),y+t*(b-y),z+t*(d-z)+.011],B=[x+u*(a-x),y+u*(b-y),z+u*(d-z)+.011]
      const h=Math.max(A[1],B[1])+width
      draw(colour,A,B,[B[0],h,B[2]],[A[0],h,A[2]])
    }
  }
}

export function saddle(f,{width=1.4,depth=.75,y=0,rise=.55,colour=lead}={}){
  const a=[-width/2,y,0],b=[width/2,y,0],c=[0,y+rise,0],d=[0,y+rise,-depth]
  const draw=mouldings(f)
  draw(colour,a,c,d);draw(colour,d,c,b)
  draw(colour,a,b,c)
}

export function tiles(f,{path=[[-1.4,0,0],[1.4,0,0]],length=.345,radius=.139,colour=reliefColour('#99593d','brick')}={}){
  const track=stations(path),n=Math.ceil(track.length/length)
  for(let i=0;i<n;i++){
    const a=track.at(i*track.length/n).point,b=track.at((i+1)*track.length/n).point
    const arc=samples(10,t=>[radius*Math.cos(Math.PI*t),radius*Math.sin(Math.PI*t)])
    sweep(f,colour,[a,b],[...arc,...arc.slice().reverse().map(([u,v])=>[u*.84,v*.84])],{closed:true,caps:true})
    sweep(f,colour,[a,a.map((x,j)=>x+(b[j]-x)*.114)],arc.map(([u,v])=>[u*1.08,v*1.08]),{smooth:true})
  }
}

export function chimney(f,{width=1.5,depth=.73,height=2.4,count=3,colour='#a56c50',pitch=.68}={}){
  const clay=reliefColour(colour,'brick'),a=width/2,b=depth/2
  f.box(0,(height-pitch*depth)/2,0,width,height+pitch*depth,depth,colour.role?colour:material('brick',colour))
  const rim=(r,y)=>[[-r-a,y,r+b],[a+r,y,b+r],[a+r,y,-b-r],[-r-a,y,-b-r]]
  loft(f,reliefColour('#b9ab96','render'),[rim(.08,height),rim(.08,height+.1),rim(-.061,height+.215)],{smooth:false,caps:true})
  for(let i=0;i<count;i++){
    const x=width*((i+.5)/count-.5),r=Math.min(.18,.41*width/count)
    const profile=[[.21,1.117],[.32,1.117],[.36,.966],[.83,.85],[.86,1.01],[.936,1.01],[.936,.711],[.712,.711]]
    revolve(f,clay,profile.map(([h,k])=>[height+h,k*r]),{x,steps:16,creases:[1,2,3,4,5,6],range:380})
    f.cyl(x,height+.725,0,.714*r,.714*r,.022,'#3e3833',16)
  }
  for(const k of [-1,1]){
    const g=face(f,k*a,0,k*Math.PI/2)
    flashing(g,{path:[[-b,-k*pitch*b,0],[b,k*pitch*b,0]]})
  }
  saddle(face(f,0,-b),{width,y:pitch*b,rise:.337,depth:.337/pitch})
  flashing(f,{path:[[-a,-pitch*b,b],[a,-pitch*b,b]]})
}

export function scupper(f,{width=.26,length=.48,colour=reliefColour('#c4ad8c','ashlar')}={}){
  const a=width/2
  const section=[[-a,.084],[-a,-.078],[a,-.078],[a,.084],[a*.63,.084],[a*.63,-.026],[-a*.63,-.026],[-a*.63,.084]]
  sweep(f,colour,[[0,0,0],[0,-.047,length]],section,{closed:true,caps:true})
}
