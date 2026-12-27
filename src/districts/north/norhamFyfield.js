import {face,pi,sides,stack,gradedSill} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {villaHost,villaLight,villaBay,villaDoor,villaPeak,villaDormer,rain} from './norhamVillas.js'

// Fyfield Road, 1898. OS 25-inch SP 515 077. The pairs between the
// corner house and the red triplet each have their entries at the ends.
// May 2019 (433.78,-1226.71), June 2022 (440.47,-1209.88) and
// (448.58,-1191.41): stock brick, two floors of canted sashes, three
// flat boxes beneath the eaves and two little slated attic caps per pair.
// Keep the garden divisions through the shared stacks. Hedges estimated.
const stock='#b99b72',red='#a2573d',tile='#834a3c',slate='#50535b',black='#3d3731'
const source='OS 25-inch, SP 515 077. Saint, Three Oxford Architects, pp.90–91. Fyfield views 2019, 2022.'
function band(f,y,col){
  f.course({y,height:.142,z:.012,depth:.163,material:material('brick',col)})
}
function service(p,w,d,h,r,col,id){
  const {front,ends}=villaHost(face(p,0,d/2),{id:'fyfield/'+id,w,d,h,r,col,source})
  villaLight(front,'kitchen',0,h-1.26,1.136,1.276,1,false)
  const g=ends[1]
  g.door({id:'yard',height:2.027,width:.922,sill:gradedSill(g,0,.922),kind:'boarded',paint:'#504537'})
  rain(front,h)
}
function pair(plot,z,w,d,h,r,id){
  const p=plot(-35.9+d/2,z,-pi/2)
  const {front:f,rear,ends}=villaHost(face(p,0,d/2),{id:'fyfield/'+id,w,d,h,r,col:stock,hip:1.984,source})
  for(const k of sides){
    const u=k*w*.198,x=k*(w/2-1.385)
    villaBay(f,'bay'+k,u,{tall:true,w:4.73,front:2.496,upper:5.426,roof:true,plinth:stock})
    villaLight(f,'upper'+k,u,8.415,2.643,1.61,3)
    villaDoor(f,'entry'+k,x,{hood:'flat',paint:'#343731'})
    for(const y of [5.42,8.427])villaLight(f,'hall'+k+'-'+y,x,y,.817,1.632)
    villaDormer(f,'dormer'+k,u,h,2*r/(d+.31))
    for(const y of [2.178,5.42,8.38]){
      for(const j of [-1,1])villaLight(ends[k],'return-'+y+'-'+j,j*d*.267,y,.924,1.632,1,false)
      for(const t of [.084,.261,.396]){
        if(y<3&&t===.396)continue
        villaLight(rear,'back'+k+'-'+t+'-'+y,k*w*t,y,1.12,1.698,1,false)
      }
    }
    service(face(p,k*(w/2-2.155),-d/2-1.94,pi),4.11,3.88,3.147,1.481,stock,id+'-kitchen'+k)
  }
  const count=Math.floor(w/.347)
  for(let i=0;i<count;i++)f.box(((i+.5)/count-.5)*w,h-.32,.064,.145,.174,.186,stock)
  for(const y of [.561,3.768,7.128])band(f,y,'#aa8962')
  rain(f,h,0)
  rain(rear,h,0)
  stack(f,0,h+r-.047,-d/2,5,stock)
}

export function fyfield(plot){
  endHouse(plot(-29.9,-56.48,-pi/2),'corner',12.4,12.94,6.85,3.39,'#a25941',slate,-2.94,1.35)
  const wing=plot(-19.9,-60.02,pi)
  const {front,rear}=villaHost(face(wing,0,2.155),{id:'fyfield/corner-wing',w:7.45,d:4.31,h:5.98,r:1.97,col:red,source})
  for(const x of [-2,1.45])for(const y of [1.87,4.75])villaLight(front,'side'+x+'-'+y,x,y,1.05,1.53,1,false)
  rear.door({id:'service',sill:gradedSill(rear,0,.94),width:.94,height:2.09,kind:'boarded'})
  rain(front,5.98)
  triplet(plot,16.64,34.36,12.46,7.34,3.54,red,false)
  triplet(plot,60.96,28.07,11.04,8.21,4.781,stock,true)
  endHouse(plot(-23.31,95.74,-pi/2+.13),'lodge',11.64,12.33,7.19,3.45,red,tile,2.32,-2.57)
  pair(plot,-37.78,15.94,11.88,9.77,4.34,'north')
  pair(plot,-12.86,17.28,11.41,9.42,4.61,'south')
}

// June 2022 from (461.29,-1163.80), (465.72,-1142.09), (476.25,-1131.18).
// Three plots on each side of the lane, six peaks on each ridge. The red
// run has low bays, the buff one two-storey cants by narrow hall gables.
function triplet(plot,z,w,d,h,r,col,tall){
  const p=plot(-28.96,z,-pi/2)
  const {front:f,rear,ends}=villaHost(face(p,0,d/2),{id:tall?'fyfield/buff':'fyfield/red',
    w,d,h,r,col,source})
  const step=w/3,cap=tall?black:'#925649'
  for(const i of [-1,0,1]){
    const u=i*step,k=tall||i>=0?1:-1,b=u+k*step/4,x=u-k*step/4
    villaBay(f,'bay'+i,b,{tall,w:step*.409,d:1.193,front:step*.246,lights:3,plinth:col,roof:true})
    villaDoor(f,'door'+i,x,{hood:false,sill:.425,width:1.218})
    villaLight(f,'stair'+i,x,5.335,1.119,1.728)
    if(!tall)villaLight(f,'chamber'+i,b,5.335,2.236,1.738,2)
    for(const j of sides) villaPeak(f,'gable'+i+'-'+j,u+j*step/4,step/2-.06,h,r-.08,d/2,col,slate,2,cap)
    for(const j of [-1,0,1]){
      const at=-u+j*step*.27
      if(j===k)rear.door({id:'service'+i,x:at,sill:gradedSill(rear,at,.977),width:.977,height:2.066,paint:'#4d4034',kind:'boarded'})
      else villaLight(rear,'room'+i+'-'+j,at,2.064,1.124,1.693,1,false)
      villaLight(rear,'above'+i+'-'+j,at,5.365,1.087,1.703,1,false)
    }
    stack(f,u+step*.346,h+r-.199,-d*.489,4,col)
    const pipe=u-step/2+.116
    f.cyl(pipe,h/2,.151,.051,.059,h+.24,black,8)
  }
  for(const y of [.519,3.886,h-.296])band(f,y,tall?'#90765a':'#803e2f')
  for(const k of sides){
    const side=ends[k]
    for(const y of [1.969,5.417])for(const x of [-d*.256,d*.256])villaLight(side,'flank'+y+'-'+x,x,y,1.053,1.694)
    villaLight(side,'loft',0,h+1.08,1.013,1.476)
  }
  rain(f,h,f.w/2-.146)
  rain(rear,h)
}

function endHouse(p,name,w,d,h,r,col,cover,b,entry){
  const {front:f,rear,ends}=villaHost(face(p,0,d/2),{id:'fyfield/'+name,w,d,h,r,col,source,cover})
  villaBay(f,'bay',b,{plinth:col,roof:true})
  villaPeak(f,'gable',b,5.155,h,r,d/2,col,cover,1)
  villaDoor(f,'door',entry)
  villaLight(f,'upper',b,5.209,2.651,1.767,2)
  villaLight(f,'stair',entry,5.209,1.173,1.767)
  if(name==='corner')for(const y of [2.086,5.209])villaLight(f,'right'+y,4.43,y)
  for(const y of [2.024,4.834]){
    for(const k of sides)for(const j of [-1,0,1])villaLight(ends[k],'flank'+y+'-'+j,j*d*.289,y,1.043,1.514,1,false)
    for(const x of [-3.285,0,3.285])if(name!=='corner'||x<=0)villaLight(rear,'back'+y+'-'+x,x,y)
  }
  stack(p,b>0?-4.5:4.83,h+r-.38,.364,3,col)
  rain(f,h)
  rain(rear,h)
}
