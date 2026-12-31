import {site} from '../../core/site.js'
import {capeCorners as corners,capeOrigin,capeRise} from '../../survey/cape.js'
import {capeRooms,lineRoom} from './plainCapeBar.js'
import {clearPane} from '../../architecture/plateGlass.js'
import {retain} from '../../core/placement.js'
import {building} from '../../architecture/building.js'
import {face,gradedSill,groundLevel,stack,pi,sides} from '../../architecture/range.js'
import {material} from '../../architecture/materials.js'
import {stockSection} from '../../architecture/geometry/stock.js'
import {sweep,revolve} from '../../architecture/geometry/surfaces.js'
import {roofSheet,laidEaves} from '../../architecture/roofs/cover.js'

// The Cape, 1900. The 1897 slide gives a surprisingly tall *back* ridge,
// several stacks clear of it and an uninterrupted view up Iffley Road.
// The name turns above five counters. The middle one faces the bridge,
// the two beside it have their centre pair of lights taken down to doors.
const source='OS 25-inch East. OHC POX0066453 (1897), Oxford City Council St Clement’s appraisal p.7, Street View July 2026 at 1278.15/549.10, 1282.17/559.98, 1293.73/574.22 and 1310.19/551.13.'
const inferred='Surviving stone divisions, stair windows and cross gables. Roof valleys, rear windows, glazing patterns, lantern, paint, lettering, interior layout and fittings inferred.'
const brick=material('brick','#a45339'),tile=material('tile','#855441')
const freestone=material('ashlar','#d4bc93'),sill=material('weatheredAshlar','#baa57f')
const iron=material('iron','#302e29'),brass=material('brass','#be9356')
const board=material('paint','#172f31'),timber=material('wood','#392e29')
const plaster=material('render','#ecdfc0'),lead=material('lead','#666464')
const glass=material('glass','#344147'),dark=material('paint','#29221b')
const wallTop=7.226,crossTop=8.092
// The moulded jamb stones alternate long and short tails into the brick.
// At the centre of the bar front the same bevel turns through 90 degrees
// under the lintel and stops on a weathered sill.
const stoneBar=stockSection('cape/stoneBar',[
  [-.5,-.5],[.174,-.5],[.381,-.206],[.4,-.137],[.444,-.112],[.5,-.103],
  [.5,.103],[.444,.112],[.4,.137],[.381,.206],[.174,.5],[-.5,.5]
])(freestone)
const cill=stockSection('cape/cill',[
  [-.5,-.5],[.26,-.5],[.283,-.428],[.32,-.408],[.36,-.5],[.487,-.5],
  [.5,-.44],[.5,.109],[.45,.17],[-.076,.5],[-.5,.5]
])(sill)
const ovolo=stockSection('cape/ovolo',[
  [-.5,-.5],[-.037,-.5],[-.036,-.34],[.112,-.32],[.17,-.196],[.273,-.103],
  [.43,-.087],[.43,.01],[.344,.018],[.347,.166],[.5,.28],[.5,.5],[-.5,.5]
])
const glazingBead=stockSection('cape/bead',[
  [-.5,-.5],[.106,-.5],[.125,-.322],[.32,-.293],[.454,-.12],[.5,.1],[.5,.5],[-.5,.5]
])(board)
function pane(f,x,y,w,h,leaded,through=false){
  if(through)clearPane(face(f,0,-.023),x,y,w-.078,h-.078)
  else f.box(x,y,-.157,w,h,.022,glass)
  // 7 mm lead cames just behind the putty line in the small top lights.
  const frame=retain(f,'cape-casement')
  for(const k of sides){
    frame.box(x+k*(w/2-.025),y,-.128,.05,h,.048,board)
    frame.box(x,y+k*(h/2-.025),-.128,w-.1,.05,.048,board)
    f.box(x+k*(w/2-.052),y,-.119,h-.089,.016,.031,glazingBead,0,k*pi/2)
    f.box(x,y+k*(h/2-.052),-.119,w-.089,.016,.031,glazingBead,0,k<0?0:pi)
  }
  if(!leaded)return
  const n=Math.max(3,Math.round(w/.137)),m=Math.max(3,Math.round(h/.182))
  for(let i=1;i<n;i++)f.box(x+w*(i/n-.5),y,-.14,.007,h-.09,.012,lead)
  for(let j=1;j<m;j++)f.box(x,y+h*(j/m-.5),-.139,w-.09,.007,.012,lead)
}
// Two meeting stiles take the pull plates. Each narrow lower field
// stands a little proud of the mitred ovolo and the kick plate protects
// both the end grain and the closing stile.
function leaves(host,x,width,base,head){
  const h=head-base
  const depth=host.aperture({part:'bar-doors',x,width,base,top:head,through:true})
  host.part('bar-doors',{kind:'entrance',leaf:'glazed',x,y:(head+base)/2,width,height:h,
    z:-.184,depth,sill:base,leafHeight:h,paired:true,paint:board,trim:board})
  const half=width/2
  for(const k of sides){
    const u=-k*half/2
    // Fold the pull plates inwards with each door. The hinge stands
    // against the edge of the opening and the stop stays on the jamb.
    const f=face(host,x+k*(half-.081),-.184,-k*1.53)
    const frame=retain(f,'cape-doors')
    frame.obstacle(u,-.074,half,.112)
    for(const y of [.218,.977,1.799]){
      host.cyl(x+k*(half-.061),base+y,-.174,.016,.016,.134,brass,10)
      host.box(x+k*(half-.028),base+y,-.174,.062,.103,.013,brass)
    }
    frame.box(u,base+.522,-.134,half-.006,1.036,.075,board)
    frame.box(u,head-.046,-.134,half-.006,.084,.075,board)
    for(const sign of sides){
      frame.box(u+sign*(half/2-.038),base+h/2,-.084,.071,h-.006,.035,board)
      const v=u+sign*(half-.132)/4,w=(half-.222)/2
      f.box(v,base+.487,-.079,w,.564,.042,board)
      for(const side of sides){
        f.box(v,base+.487+side*.286,-.069,w+.031,.039,.038,ovolo(board),0,side<0?0:pi)
        f.box(v+side*w/2,base+.487,-.069,.582,.035,.038,ovolo(board),0,side*pi/2)
      }
    }
    frame.box(u,base+.939,-.081,half-.028,.129,.053,board)
    frame.box(u,base+.098,-.086,half-.051,.117,.031,brass)
    const w=half-.152,y=(base+1.044+head-.085)/2
    const g=face(f,0,.073)
    pane(g,u,y,w,h-1.129,false,true)
    const v=u-k*(half/2-.063)
    f.box(v,base+1.031,-.051,.081,.401,.015,brass)
    for(const sign of sides){
      f.cyl(v,base+1.031+sign*.131,-.013,.017,.017,.079,brass,12,0,pi/2)
      f.cyl(v,base+1.031+sign*.181,-.038,.006,.006,.011,iron,8,0,pi/2)
      f.cyl(u+sign*(half/2-.056),base+.098,-.063,.005,.005,.015,iron,8,0,pi/2)
    }
    f.cyl(v,base+1.031,.024,.016,.016,.269,brass,18)
    for(const j of sides)frame.box(u+j*(half/2-.038),base+h/2,-.142,.072,h-.006,.09,board)
    frame.box(u,base+.562,-.17,half-.114,.781,.039,board)
    frame.box(u,base+.093,-.181,half-.052,.118,.027,brass)
    frame.box(u,base+1.023,-.188,half-.068,.051,.069,brass)
    host.box(x+k*(half+.026),base+h/2,-.047,.052,h,.124,board)
  }
}
function quoins(f,x,y,w,h){
  const rows=Math.ceil(h/.239)
  for(const k of sides)for(let j=0;j<rows;j++){
    const d=j%2?.18:.268
    f.box(x+k*(w+d)/2,y+h*((j+.5)/rows-.5),-.046,d,h/rows-.003,.126,freestone)
  }
  f.box(x,y+h/2+.106,-.041,w+.515,.212,.128,freestone)
}
function window(f,id,x,b,t,w,n,{bar=false,entry=false,split=b+(t-b)*.604,leadwork=false}={}){
  const h=t-b,y=(b+t)/2,barWidth=bar?.131:.126,step=(w+barWidth)/n
  const jamb=bar?.155:.128,head=bar?.162:.124
  const opening={id,x,y,kind:'square',width:w,height:h,lights:n,bars:split?1:0}
  if(entry){
    const transom=split-.063
    for(const k of sides)f.opening({...opening,id:id+'-side-'+k,x:x+k*1.5*step,y:(b+transom)/2,
      width:step-barWidth,height:transom-b,lights:1,bars:0},()=>{})
    Object.assign(opening,{height:t-transom,y:(t+transom)/2,bars:0})
  }
  f.opening(opening,()=>{
    const side=(k,u)=>x+k*u
    if(!bar)quoins(f,x,y,w,h)
    for(const k of sides){
      const u=side(k,(w+jamb)/2)
      f.box(u,y,-.064,h,jamb,.256,stoneBar,0,pi/2)
      if(bar)f.box(side(k,w/2+.162),y,-.026,.166,h,.237,freestone)
    }
    f.box(x,t+head/2,-.064,w+2*jamb,head,.256,stoneBar)
    if(split)f.box(x,split,-.063,w,.126,.252,stoneBar)
    const post=retain(f,'cape-stone')
    for(let j=1;j<n;j++){
      const foot=entry&&j===n/2?split+.058:b
      post.box(x+step*(j-n/2),(foot+t)/2,-.063,t-foot,.13,.256,stoneBar,0,pi/2)
    }
    for(let i=0;i<n;i++){
      const u=x+step*(i-(n-1)/2),span=step-barWidth
      if(split)pane(f,u,(split+t+.063)/2,span,t-split-.063,leadwork,b<3)
      if(!entry||i===0||i===n-1){
        const upper=split?split-.063:t
        pane(f,u,(b+upper)/2,span,upper-b,!split&&leadwork,b<3)
        if(entry)f.box(u,b-.076,-.015,step+.016,.152,.266,cill)
      }
    }
    if(!entry)f.box(x,b-.076,-.015,w+2*jamb,.152,.266,cill)
    if(bar){
      f.box(x,t+.184,.037,w+.45,.082,.165,ovolo(freestone))
    }
    if(entry){
      const width=step*2-barWidth,s=capeRise
      // Below the transom the jamb stones continue straight past the
      // two short sills flanking the entrance.
      for(const k of sides){
        f.box(side(k,step),(b+s)/2,-.063,b-s,.131,.256,stoneBar,0,pi/2)
        f.box(side(k,step+.124),(b+s)/2,-.056,.125,b-s,.14,freestone)
      }
      leaves(f,x,width,s,split-.063)
      f.box(x,s-.114,.017,width+.279,.228,.421,cill)
      f.box(x,s-.087,-.286,width,.174,.224,sill)
      f.box(x,s-.003,-.038,width,.008,.059,brass)
      for(const k of sides)f.obstacle(x+k*(f.w+width-.143)/4,-.173,(f.w-width+.143)/2,.412)
    }
  })
}

// The opposite edges of each bent string use the same mitre. Set out
// every plane from a single outline, including the short stair return.
const at=(i,y)=>[corners[i][0],y,corners[i][1]]
function path(base,start,end,y,colour,profile){
  sweep(base,colour,corners.slice(start,end+1).map(([x,z])=>[x,y,z]),profile,{closed:true,caps:true,range:640})
}
const drip=[[-.031,0],[.101,0],[.106,.009],[.119,.009],[.123,0],[.147,0],[.147,.054],[.022,.094],[-.031,.094]]
function cornices(base){
  path(base,0,7,3.264,sill,drip)
  path(base,8,10,3.264,sill,drip)
  path(base,0,7,4.402,freestone,drip)
  path(base,8,10,4.402,freestone,drip)
  path(base,2,7,3.637,freestone,[
    [-.025,0],[.122,0],[.129,.009],[.129,.03],[.157,.032],[.164,.049],[.19,.072],
    [.206,.079],[.206,.089],[.186,.089],[.186,.101],[.24,.101],[.24,.131],[-.025,.131]])
  path(base,2,7,3.768,board,[[0,0],[.187,0],[.187,.634],[0,.634]])
  for(const y of [3.782,4.355])path(base,2,7,y,brass,[[.176,0],[.194,0],[.199,.005],[.199,.011],[.194,.016],[.176,.016]])
  path(base,2,7,4.392,lead,[[0,0],[.226,0],[.235,-.012],[.242,-.012],[.242,.02],[.194,.028],[0,.041]])
  // A shallow box gutter breaks over the staircase.
  for(const [a,b] of [[1,4],[5,7],[8,9]])path(base,a,b,wallTop-.127,iron,
    [[-.015,0],[.164,0],[.193,.022],[.203,.072],[.222,.074],[.224,.09],[.211,.099],[.155,.099],[.129,.044],[-.015,.044]])
}
function pier(f,k){
  // Half piers on adjoining faces share the arris in plan.
  const full=retain(f,'cape-piers'),x=k*(f.w/2-.121)
  for(const [a,b,d] of [[-.7,.194,.148],[.194,.829,.119],[.957,3.092,.095],[3.169,3.26,.158]]){
    full.box(x,(a+b)/2,d/2-.034,.242,b-a,d+.068,freestone)
  }
  for(const [y,h,d] of [[.187,.056,.174],[.873,.121,.208],[.95,.051,.177],[3.114,.135,.219]]){
    f.box(x,y,.058,.27,h,d,ovolo(sill))
  }
}
function rain(f,x,top){
  const bottom=groundLevel(f,x,.127)+.213
  f.cyl(x,(top+bottom)/2,.103,.052,.052,top-bottom,iron,12)
  for(let y=top-.299;y>bottom;y-=1.714){
    f.cyl(x,y,.103,.069,.058,.083,iron,14)
    f.cyl(x,y+.04,.103,.073,.073,.012,iron,16)
    f.box(x,y,.061,.217,.051,.061,iron)
    for(const k of sides)f.cyl(x+.09*k,y,.098,.009,.009,.018,brass,6,0,pi/2)
  }
  f.cyl(x,top-.116,.103,.1,.056,.196,iron,10)
  f.beam(x,bottom,.103,x,bottom-.137,.267,.094,iron)
  f.cyl(x,bottom-.137,.266,.061,.061,.071,iron,10,0,pi/2)
}

function timberGable(f,y,rise,windows){
  const w=f.w,p=r=>y+rise*(1-Math.abs(r)*2/w)
  f.gable(0,y,-.111,.216,rise,w,plaster,pi/2)
  f.box(0,y,.031,w,.143,.174,timber)
  const rail=y+rise*(windows?.276:.427)
  f.box(0,rail,.037,w*(1-(rail-y)/rise),.108,.15,timber)
  const count=windows?6:5
  for(let i=1-count;i<count;i++){
    const x=w*i/(2*count),h=p(x)-y
    if(!windows||!i||Math.abs(i)>=3)f.box(x,y+h/2,.031,.119,h,.146,timber)
    else f.box(x,(y+rail)/2,.031,.104,rail-y,.146,timber)
  }
  for(const k of sides){
    const a=k*w/2,b=Math.hypot(a,rise)
    f.beam(a*1.038,y-.079,.224,0,y+rise+.056,.224,.184,timber)
    f.box(a/2,y+rise/2,.339,b+.219,.074,.054,ovolo(board),0,-k*Math.atan2(2*rise,w))
    f.box(a/2,y+rise/2+.115,.194,b+.324,.103,.452,tile,0,-k*Math.atan2(2*rise,w))
    if(windows){
      f.beam(k*w*.274,rail,.039,k*w*.197,p(w*.197),.039,.106,timber)
      f.beam(k*w*.093,p(w*.093),.039,0,y+rise*.761,.039,.107,timber)
      const x=k*w*.115
      f.box(x,rail+.676,.075,1.174,1.402,.126,timber)
      for(const a of sides){
        const q=face(f,x+a*.263,.302)
        pane(q,0,rail+.678,.511,1.245,true)
      }
    }else{
      f.box(a*.846,y-.295,.161,.16,.695,.273,timber)
      f.beam(a*.846,y-.563,.128,a*.846,y+.018,.421,.136,timber)
    }
  }
}
function lantern(f){
  // Pair of forged scrolls, cantilevered from the stair jamb.
  const x=f.w/2-.046,y=5.54
  f.box(x,y-.149,.069,.123,.638,.132,iron)
  for(const y0 of [y-.26,y])f.beam(x,y0,.066,x,y+.144,1.426,.027,iron)
  for(let i=0;i<5;i++){
    const z=.241+i*.215,r=.104-i*.013
    const p=Array.from({length:21},(_,j)=>[x,y-.123+.191*z+r*Math.cos(j*pi/10),z+r*Math.sin(j*pi/10)])
    sweep(f,iron,p,[[-.008,-.009],[.008,-.009],[.008,.009],[-.008,.009]],{up:[1,0,0],closed:true})
  }
  const z=1.39
  f.cyl(x,y-.021,z,.021,.025,.347,iron,8)
  f.cyl(x,y-.565,z,.263,.153,.566,{gas:'#ffe4a3',burner:1},6)
  for(let i=0;i<6;i++){
    const a=i*pi/3,u=Math.sin(a),v=Math.cos(a)
    f.beam(x+u*.152,y-.851,z+v*.152,x+u*.269,y-.28,z+v*.269,.019,iron)
  }
  revolve(f,iron,[[y-.319,.285],[y-.289,.294],[y-.276,.293],[y-.26,.263],[y-.154,.094],
    [y-.126,.094],[y-.118,.067],[y-.084,.066]],{x,z,steps:6,faceted:true,caps:true})
  f.cyl(x,y-.862,z,.168,.141,.039,iron,6)
  f.ball(x,y-.923,z,.049,.069,.049,brass)
}
function stair(f){
  const s=gradedSill(f,0,1.41,.156)
  f.door({id:'stair-door',width:1.412,sill:s,height:2.312,paired:true,z:-.114,kind:'panelled',paint:board,trim:board})
  for(const k of sides)f.box(k*.842,1.239,-.015,.266,2.708,.217,freestone)
  f.box(0,s-.093,.056,1.924,.189,.448,cill)
  f.box(0,s+2.444,.02,1.946,.287,.142,freestone)
  f.box(0,s+2.609,.042,2.124,.181,.245,ovolo(freestone))
  f.sign('IFFLEY ROAD',0,3.035,.03,1.586,.253,board.tint,'#ebdfbd')
  window(f,'stair-lower',0,3.378,4.582,1.533,2,{split:0,leadwork:true})
  window(f,'stair-upper',0,6.225,7.458,1.533,2,{split:0,leadwork:true})
  const w=f.w+.138,y=7.735
  f.gable(0,y,-.114,.232,1.322,w,brick,pi/2)
  for(const k of sides){
    f.beam(0,y+1.36,.193,k*w/2,y,.193,.162,timber)
    f.box(k*w/4,y+.673,-.874,Math.hypot(1.34,w/2)+.155,.128,2.283,tile,0,-k*Math.atan2(2.677,w))
  }
  f.box(0,5.136,.068,f.w,.086,.29,timber)
  lantern(f)
}

function roof(base,frames){
  // A continuous saddle between the tall gables. Fold the two inner
  // pitches towards the same lead valley behind the three hipped faces.
  const tileFace=roofSheet(base,tile)
  const roofFace=(...points)=>tileFace(tile,...points)
  const gable=(i,y)=>[(corners[i][0]+corners[i+1][0])/2,y,(corners[i][1]+corners[i+1][1])/2]
  const cowley=gable(0,11.423),iffley=gable(9,11.423)
  const valley=[3.64,9.873,2.237]
  const low=at(1,crossTop),high=at(9,crossTop)
  roofFace(at(0,crossTop),cowley,iffley,at(10,crossTop))
  roofFace(cowley,low,valley)
  roofFace(cowley,valley,iffley)
  roofFace(iffley,valley,high)
  // Raise the exposed gable ends above the eaves of the bar wings.
  for(const i of [1,9]){
    const a=at(i,wallTop),b=at(i,crossTop)
    tileFace(brick,a,b,valley)
    tileFace(lead,b,valley,[valley[0],valley[1]+.095,valley[2]],[b[0],b[1]+.095,b[2]])
  }
  const h=10.373,ridge=[[6.522,h,.183],[1.477,h,-3.326],[-.644,h,-3.398],
    [-2.02,h,-2.826],[-2.619,h,-1.817],[-2.535,h,-.489],[.269,h,3.614]]
  const seam=(p,q,d=.119,c=tile)=>base.beam(...p,...q,d,c)
  seam(cowley,iffley,.169)
  for(let i=1;i<=6;i++){
    const a=at(i,wallTop),b=at(i===6?9:i+1,wallTop)
    // Between the bar and the stair the same ridge covers three wall
    // lengths. Keep the valley gutter continuous behind the projection.
    const left=ridge[i-1],right=ridge[i]
    roofFace(a,b,right,left)
    roofFace(left,right,valley)
    seam(left,right,.157)
    if(i>1)seam(a,left)
    if(i!==4)laidEaves(base,a,b,.861,tile)
  }
  for(const [p,i] of [[ridge[0],1],[ridge.at(-1),9]]){
    roofFace(at(i,wallTop),p,valley)
    seam(at(i,wallTop),valley,.151,lead)
    seam(p,valley,.147,lead)
  }
  // The central gable dies into its own hip before the chimney.
  const apex=gable(4,9.792),seat=[-1.798,9.825,-3.25]
  for(const i of [4,5])roofFace(at(i,wallTop),apex,seat)
  seam(apex,seat,.144)
  for(const i of [0,4,9]){
    const f=frames[i],y=i===4?wallTop:crossTop,rise=(i===4?apex:cowley)[1]-y
    timberGable(f,y,rise,i!==4)
  }
  // The two large stacks are separated by sky in POX0066453. A lower
  // third shaft appears over the Cowley flank and a fourth at its verge.
  for(const [x,z,n,y,angle] of [[-.124,-1.648,6,11.382,.75],[3.563,4.53,5,11.284,.75],
    [5.18,-.912,3,11.016,.67],[10.78,1.272,2,11.284,.67]]){
    const q=face(base,x,z,angle)
    q.box(0,y-1.336,0,n*.388+.17,2.781,.736,brick)
    stack(q,0,y,0,n,brick)
    for(const k of sides)q.box(0,y+.864,k*.369,n*.388+.225,.088,.079,ovolo(sill))
  }
}
function counter(f,i){
  const w=f.w,doors=i===3||i===5
  window(f,'bar',0,1.024,2.994,w-.666,4,{bar:true,entry:doors,split:2.237,leadwork:true})
  window(f,'rooms',0,4.632,6.472,w-.981,3,{split:5.734})
  for(const k of sides)pier(f,k)
  if(i===2)f.sign('COWLEY ROAD',0,3.493,.025,1.86,.211,board.tint,'#f1e3cf')
  const letters=['CAPE','OF GOOD','HOPE'][i-3]
  if(letters)f.sign(letters,0,4.076,.191,w-.21,.543,board.tint,'#e1c48b',0,{font:'roman',style:'paint'})
  if(i!==4)for(let j=0;j<10;j++)
    f.box(w*((j+.5)/10-.5),wallTop-.196,.065,.079,.177,.23,timber)
}
function crossRange(f,cowley){
  for(const k of sides){
    const x=k*(cowley?1.409:1.174)
    window(f,'saloon-'+k,x,1.121,3.026,cowley&&k>0?2.13:1.433,cowley&&k>0?3:2,{split:2.242})
    window(f,'bedroom-'+k,x,4.634,7.146,1.675,2,{split:6.102})
  }
  f.box(0,crossTop-.104,.023,f.w,.136,.143,ovolo(freestone))
  rain(f,(cowley?1:-1)*(f.w/2-.067),crossTop)
}
export function cape(){
  const base=site(0,0,...capeOrigin)
  const model=building(base,{id:'plain/cape-of-good-hope',period:1900,wall:brick,eaves:wallTop,storeys:2,
    width:21.817,depth:20.208,base:-1.264,roof:{kind:'hipped',rise:4.197,cover:tile},source,inferred,
    outline:corners.map(p=>base.survey(...p))})
  base.footprintPolygon(corners)
  const ids=['cowley-gable','cowley','cowley-bar','cowley-doors','front','iffley-doors',
    'iffley-bar','stair','iffley','iffley-gable','yard']
  const frames=corners.map(([x,z],i)=>{
    const [u,v]=corners[(i+1)%corners.length],width=Math.hypot(u-x,v-z)
    const p=face(base,(x+u)/2,(z+v)/2,-Math.atan2(v-z,u-x))
    const top=i===0||i>=9?crossTop:i===7?7.735:wallTop
    const f=model.elevation(ids[i],p,{width,skin:true,top})
    if(i!==3&&i!==5)f.obstacle(0,-.18,width,.396)
    f.box(0,(top+3.371)/2,-.376,width-.129,top-3.371,.406,dark)
    if(i===0||i===9)crossRange(f,i===0)
    else if(i>=2&&i<=6)counter(f,i)
    else if(i===1){
      window(f,'tap',-1.971,1.121,3.022,.746,1,{split:2.242})
      window(f,'jug',.687,1.121,3.022,1.586,2,{split:2.242})
      window(f,'chamber',.098,4.632,6.472,2.387,3,{split:5.734})
      for(const x of [-2.99,2.52])rain(f,x,wallTop)
    }else if(i===7)stair(f)
    else if(i===8){
      window(f,'parlour',0,1.391,3.022,1.264,2,{split:2.323})
      window(f,'chamber',0,4.632,6.472,1.364,2,{split:5.734})
      for(const k of sides)rain(f,k*(width/2-.076),wallTop)
    }else{
      for(let j=-2;j<=2;j++)for(const y of [1.803,5.611]){
        if(j===0&&y<2)continue
        const o={id:'yard-'+j+'-'+y,x:j*3.044,y,width:1.189,height:1.729,kind:'sash',lights:2,rows:4}
        if(y>3)f.opening(o)
        else f.opening(o,(s,wall)=>{
          f.box(s.x,y,0,s.width,s.height,.06,{window:{...s,wall,blind:true}})
          for(const k of sides)clearPane(face(f,0,k>0?.049:0),s.x,y+k*(s.height-.144)/4,s.width-.157,(s.height-.144)/2)
        })
        f.box(j*3.044,y+.966,.012,1.454,.196,.121,freestone)
      }
      const s=gradedSill(f,0,1.529,.138)
      f.door({id:'service',width:1.529,sill:s,height:2.295,paired:true,kind:'boarded',trim:timber,paint:timber})
      f.box(0,s+2.422,.012,1.898,.224,.217,freestone)
      f.box(0,crossTop-.121,.023,width,.129,.238,timber)
      f.cyl(0,crossTop-.051,.139,.083,.083,width,iron,10,pi/2)
      for(const k of sides)rain(f,k*(width/2-.092),crossTop)
    }
    lineRoom(f,i)
    return f
  })
  capeRooms(base,model)
  cornices(base)
  roof(base,frames)
}
