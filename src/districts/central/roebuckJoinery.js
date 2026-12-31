// Roebuck Hotel, 1908. The two long chimney rows and the half-glazed
// street elevation set the rooms out. Details within are conjectural.
// For the scribed counter pilasters, enriched ceiling, bevelled mirrors
// and carved chimney-piece compare the c.1898 refit of the Salisbury,
// St Martin's Lane (CAMRA 128829). Use a quieter hotel scale here.
import {placed} from '../../core/placement.js'
import {face,sides,pi} from '../../architecture/range.js'
import {material,reliefColour} from '../../architecture/materials.js'
import {revolve,sweep,loft,samples} from '../../architecture/geometry/surfaces.js'
import {course,profile} from '../../architecture/geometry/moulding.js'
import {panel,consoleBracket} from '../../architecture/craft/oak.js'
import {tradePrint} from '../../architecture/tradePrint.js'
import {picture} from '../../architecture/sittingRoom.js'

const show=ornament=>({ornament})
const paint=(c,role='wood')=>material(role,c)
const dark=paint('#472820'),oak=paint('#704027'),edge=paint('#99613c'),gilt=paint('#c79b59','brass')
const iron=paint('#222221','iron'),lap=paint('#cebd98','paint'),slip=paint('#ede2c2','paint')
const honey=reliefColour(edge.tint,'glaze'),brass=reliefColour(gilt.tint,'polishedBrass'),plaster=reliefColour(slip)
const range=95,H=3.194
const rim=profile().projection(.019).ovolo(.013,.014).fillet(.008).projection(-.009).astragal(.007).points
const cornice=profile().projection(.044).astragal(.009).fillet(.015)
  .cavetto(.064,.057).ovolo(.035,.035).fillet(.012).projection(.038).astragal(.008).points

export function rosette(f,x,y,z,r){
  for(let j=0;j<8;j++){
    const a=j*pi/4
    f.box(x+r*.58*Math.cos(a),y+r*.58*Math.sin(a),z,r*.684,r*.26,.01,gilt,0,a)
  }
  f.cyl(x,y,z+.006,r*.34,r*.34,.023,gilt,12,0,pi/2)
}

// A single stop at the end of the ogee; the narrow inner pin catches
// the light where it disappears behind the rolled brass handle.
export function fitting(f,x,y,z){
  f.box(x,y,z,.104,.041,.007,dark)
  for(const d of sides){
    f.cyl(x+.04*d,y,z+.006,.013,.016,.012,gilt,10,0,pi/2)
    f.cyl(x+.04*d,y,z+.016,.005,.005,.031,gilt,8,0,pi/2)
  }
  f.cyl(x,y,z+.032,.007,.007,.092,gilt,9,pi/2)
}

function paper(f,w,n){
  const count=Math.ceil(w/.58),bay=w/count
  for(let j=0;j<count;j++){
    const x=(j+.5-count/2)*bay
    panel(face(f,x,.039),{width:bay,height:1.026,style:'raised',colour:oak})
    tradePrint(f,'paper',x,1.866,.006,bay,1.644,n)
  }
  for(const [y,h,z,c] of [[.089,.17,.088,dark],[.192,.04,.09,edge],[1.025,.085,.102,oak],
    [1.053,.01,.114,gilt],[2.62,.085,.039,oak],[2.837,.347,.012,n?'#495646':'#705243']])
    f.box(0,y,z/2,w,h,z,c)
  for(const y of [1.058,2.588,2.638])
    course(f,honey,[[-w/2,y,.017],[w/2,y,.017]],rim,{range})
  for(let j=0;j<count;j++){
    const x=(j+.5-count/2)*bay
    f.box(x,2.842,.017,bay-.051,.24,.013,lap)
    f.box(x,2.842,.028,bay-.069,.222,.012,n?'#536554':'#714536')
    rosette(f,x,2.842,.038,.074)
    for(const k of sides){
      f.box(x+.148*k,2.842,.04,.106,.106,.009,lap,0,pi/4)
      f.box(x+.148*k,2.842,.045,.078,.078,.012,dark,0,pi/4)
    }
  }
}

// Draw the pressed decoration in low relief around the actual gas
// pendant's supply. The little bead also runs inside the ceiling field.
export function ceiling(f,l,r,x,z){
  const c=(l+r)/2,w=r-l,b=-5.758,a=-.16
  const corners=[[l,b],[r,b],[r,a],[l,a]]
  course(f,plaster,corners.map(([u,v])=>[u,H-.199,v]),cornice,{loop:true,range})
  for(const [inset,breadth,h,tint] of [[.207,.079,.041,lap],[.29,.023,.02,slip],[.438,.041,.026,slip]]){
    for(const k of sides){
      f.box(c,H-.041-h/2,k<0?b+inset:a-inset,w-2*inset+breadth,h,breadth,tint)
      f.box(k<0?l+inset:r-inset,H-.041-h/2,(a+b)/2,breadth,h,a-b-2*inset-breadth,tint)
    }
  }
  for(const [u,v] of corners){
    const base=face(f,u+(u<c?.445:-.445),v+(v<b/2?.445:-.445))
    revolve(base,plaster,[[3.076,.023],[3.094,.062],[3.101,.06],[3.128,.121],[3.155,.126]],{range,steps:18,caps:true})
  }
  const boss=face(f,x,z)
  revolve(boss,plaster,[[3.009,.043],[3.024,.119],[3.038,.132],[3.055,.12],[3.102,.175],
    [3.112,.213],[3.129,.308],[3.102,.353],[3.096,.38],[3.128,.401],[3.153,.425]],{steps:38,caps:true,range})
  for(let i=0;i<16;i++){
    const leaf=face(boss,0,0,i*pi/8)
    loft(leaf,reliefColour(lap),[[.139,.014,3.067],[.211,.038,3.082],[.269,.043,3.103],[.348,.003,3.099]]
      .map(([d,w,h])=>[[-w,h+.011,d],[0,h-.01,d],[w,h+.011,d],[0,h+.041,d]]),{range,caps:true})
    leaf.ball(0,3.095,.365,.014,.012,.014,show('#ead7ac'))
  }
}

// A pair of lined draperies gathers to a short braid. Keep the centre
// clear, particularly the lower part of the writing-room sash.
export function casing(f,w,n){
  const r=w/2
  for(const k of sides){
    f.box(k*(r+.041),1.907,-.185,.109,2.222,.08,oak)
    f.box(k*(r+.023),1.9,-.227,.017,2.161,.018,edge)
    f.box(k*(r+.082),1.9,-.226,.015,2.161,.021,dark)
    for(const y of [1.808,1.915])f.box(k*(r-.029),y,-.158,.066,.021,.033,oak)
    const fold=(u,t)=>{
      const a=6*pi*u,pinch=Math.exp(-((t-.648)**2)*66)
      const width=.183+.075*(1-t)-.107*pinch
      return [k*(r+.098-u*width+.035*pinch),2.952-2.497*t+.024*Math.cos(a)*t**5,
        -.322-(.041-.023*pinch)*Math.cos(a)-.04*Math.sin(pi*t)*u]
    }
    const silk=reliefColour(n?'#374f41':'#773733','paint')
    loft(f,silk,samples(18,t=>samples(28,u=>fold(u,t))),{closed:false,range})
    loft(f,brass,[.639,.653].map(t=>samples(28,u=>{
      const [x,y,z]=fold(u,t)
      return [x,y,z-.007]
    })),{closed:false,range})
    for(const u of [.034,.966]){
      const line=samples(21,t=>fold(u,t))
      sweep(f,brass,line,samples(7,t=>[.005*Math.cos(t*pi*2),.005*Math.sin(t*pi*2)],true),
        {up:[0,0,1],closed:true,range})
    }
    const x=k*(r+.018)
    f.cyl(x,1.236,-.367,.009,.008,.172,gilt,9)
    revolve(f,brass,[[1.056,.03],[1.119,.016],[1.128,.021],[1.154,.019],[1.162,.007]],
      {x,z:-.367,steps:10,caps:true,range})
  }
  f.box(0,2.981,-.312,w+.303,.151,.292,oak)
  f.box(0,3.034,-.448,w+.321,.034,.056,edge)
  f.box(0,2.927,-.46,w+.287,.013,.019,gilt)
  f.box(0,.78,-.232,w+.203,.122,.113,dark)
  f.box(0,.839,-.271,w+.222,.035,.135,edge)
  f.cyl(0,1.872,-.159,.028,.031,.018,gilt,12,0,pi/2)
  f.beam(-.011,1.874,-.171,.06,1.909,-.173,.014,gilt)
  for(let i=0;i<3;i++)panel(placed(f,(i-1)*w/3,-.202,pi,.028),{width:w/3,height:.7,colour:dark})
}

export function chimney(f){
  const p=face(f,0,.14)
  const glaze=paint('#265048','paint'),stone=paint('#cab594','paint')
  f.box(0,1.504,.123,1.823,3.009,.246,dark)
  p.box(0,.037,.456,2.01,.074,.711,iron)
  p.box(0,.086,.457,1.969,.025,.648,stone)
  p.box(0,.604,.187,1.36,1.044,.158,iron)
  p.box(0,.497,.269,.864,.86,.026,'#110f10')
  for(const k of sides){
    for(let i=0;i<6;i++){
      const x=k*.529,y=.18+.156*i
      p.box(x,y,.277,.154,.153,.028,glaze)
      p.box(x,y,.294,.094,.094,.009,stone,0,pi/4)
      p.box(x,y,.298,.077,.077,.009,glaze,0,pi/4)
      rosette(p,x,y,.302,.036)
    }
    p.box(.724*k,.613,.232,.219,1.116,.239,oak)
    panel(placed(p,k*.724,.355,0,.137),{width:.194,height:.811,colour:dark})
    consoleBracket(placed(p,k*.724,.361,0,.849),{width:.162,height:.274,depth:.141,colour:edge})
    for(const y of [.135,.806,1.07])p.box(.724*k,y,.349,.261,.072,.084,edge)
    p.box(.788*k,1.817,.211,.106,1.185,.153,edge)
    p.box(.788*k,1.817,.283,.068,1.154,.044,dark)
    for(const y of [1.369,2.288])rosette(p,.788*k,y,.316,.039)
    p.box(k*.379,.514,.318,.048,.853,.092,iron)
    p.cyl(k*.35,.29,.598,.027,.033,.41,iron,12)
    p.ball(k*.35,.498,.598,.032,.035,.032,gilt)
  }
  for(let i=0;i<4;i++)p.cyl(0,.173+.075*i,.574,.014,.014,.699,iron,12,pi/2)
  for(let i=0;i<12;i++){
    const x=i*.057-.3135
    p.box(x,.197,.439,.026,.044,.261,iron)
    p.box(x,.299+.027*Math.sin(i*1.71),.422+.035*Math.cos(i),.105,.119,.143,i%2?'#25211e':'#393636',.57*i,.316*i)
  }
  p.box(0,.971,.32,.823,.12,.127,iron)
  for(let i=-6;i<=6;i++)p.box(.054*i,.963,.391,.019,.058,.018,edge)
  p.box(0,1.124,.248,1.883,.128,.325,oak)
  for(const y of [1.068,1.151,2.452])
    course(p,honey,[[-.966,y,.151],[-.966,y,.435],[.966,y,.435],[.966,y,.151]],rim,{range})
  p.box(0,1.214,.291,1.924,.061,.417,dark)
  p.box(0,2.432,.229,1.967,.109,.239,edge)
  p.box(0,2.527,.208,2.022,.083,.283,oak)
  picture(p,0,1.861,.167,0,1.287,2.434)
  for(const k of sides){
    const base=face(p,k*.735,.393)
    revolve(base,reliefColour('#286056','glaze'),[[1.245,.058],[1.256,.069],[1.272,.044],
      [1.363,.087],[1.405,.081],[1.452,.037],[1.507,.046],[1.514,.055],
      [1.514,.046],[1.498,.036],[1.454,.03],[1.369,.062]],{steps:20,caps:true,range})
    for(const [h,r] of [[1.256,.07],[1.385,.087],[1.509,.055]])
      revolve(base,brass,[[h-.006,r-.003],[h,r+.001],[h+.005,r-.002]],{steps:20,range})
  }
  // Coal scuttle, rolled brass lip and swing handle.
  const scuttle=face(p,-.906,.541,.35)
  revolve(scuttle,brass,[[.101,.103],[.13,.126],[.142,.11],[.386,.154],[.402,.157],
    [.411,.153],[.411,.144],[.389,.141],[.149,.101]],{range,caps:true,steps:22})
  for(let i=0;i<6;i++)scuttle.box(.07*Math.sin(i),.373,.07*Math.cos(i),.086,.045,.079,iron,i)
  sweep(scuttle,brass,samples(18,t=>[.147*Math.cos(t*pi),.321+.264*Math.sin(t*pi),0]),
    samples(8,t=>[.009*Math.cos(t*2*pi),.009*Math.sin(t*2*pi)],true),{up:[0,0,1],closed:true,range})
}

export function walls(f,width,divide){
  const station=(width-.32)/2
  const north=face(f,-station,-2.959,pi/2),south=face(f,station,-2.959,-pi/2)
  paper(north,5.598,0)
  paper(south,5.598,1)
  chimney(north)
  for(const k of sides){
    paper(face(f,divide+k*.063,-1.758,k*pi/2),3.196,k<0?0:1)
    picture(north,k*1.858,1.849,.015,k<0?2:1,1.251)
    picture(south,k*1.295,1.844,.015,k<0?3:0,1.561)
  }
  f.box(divide,1.574,-3.37,.209,3.148,.083,oak)
  for(const y of [.105,1.046,2.657,3.007])f.box(divide,y,-3.372,.239,.12,.124,edge)
}
