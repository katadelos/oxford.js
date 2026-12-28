import * as T from 'three'
import {seatHeight,driverTread} from './people/rig.js'
import {axle,coachwork} from './coachwork.js'
import {traceEye} from './harness.js'

// Cart coordinates run along +X. The character rig faces +Z. Each
// transform locates the character on the corresponding seat cushion.
function perch(x,top,z){
  return new T.Matrix4().makeRotationY(Math.PI/2).setPosition(x,top-seatHeight,z)
}
const carrierSeat=perch(.878,1.5255,0),boxSeat=perch(1.1,1.433,.25)
export const cabTypes={
  hansom:{driver:perch(-1.123,2.1055,0),seat:[0,1.94,-.27],name:'Hansom'},
  victoria:{driver:boxSeat,seat:[-.12,1.97,-.32],name:'Victoria'},
  brougham:{driver:boxSeat,seat:[-.12,1.92,-.32],name:'Brougham'}
}

export function driverSeat(kind){
  return kind?cabTypes[kind].driver:carrierSeat
}

// Local +x points towards the horse.
export function tradeCart(s,joint,green,kind){
  const iron='#242824',leather='#39251d',oak='#8a572e'
  const {box,ball,beam:bar}=s
  const passenger=!!kind
  if(passenger)coachwork(s,joint,kind)
  else{
    axle(s,joint,0,.73,oak)
    // Deck boards sit on two painted bearers. The bolts through each
    // upright and the corners of the tailboard take the side thrust.
    const planks=['#80532f','#91613b','#86552e','#97643b']
    for(let i=0;i<8;i++)box(0,.935,(i-3.5)*.178,2.36,.08,.173,planks[i%4])
    for(const d of [-1,1]){
      box(0,.861,d*.633,2.36,.088,.148,green)
      for(let i=0;i<3;i++){
        box(0,1.04+i*.155,d*.69,2.35,.136,.055,green)
        box(1.14*d,1.04+i*.155,0,.065,.136,1.36,oak)
        for(const x of [-1.04,0,1.04])ball(x,1.04+i*.155,d*.762,.018,.018,.009,iron)
      }
      box(0,1.434,d*.69,2.38,.035,.072,oak)
      for(const x of [-1.04,0,1.04])box(x,1.23,d*.73,.086,.6,.06,oak)
      for(const z of [-.49,.49]){
        box(d*1.179,1.099,z,.015,.288,.058,iron)
        box(d*1.182,.956,z,.052,.047,.16,iron)
      }
    }
    for(const x of [-.73,.04])for(const z of [-.32,.32]){
      s.cyl(x,1.23,z,.319,.25,.51,'#b38650',14)
      for(const y of [1.17,1.42])s.cyl(x,y,z,y===1.17?.288:.318,y===1.17?.288:.318,.026,leather,14)
      for(let i=0;i<16;i++){
        const a=i*2.4,r=.066*Math.sqrt(i)
        ball(x+r*Math.cos(a),1.55-r*.33,z+r*Math.sin(a),.066,.065,.067,z>0?'#a9462a':'#879847')
      }
    }
  }
  const [a,b,c]=traceEye
  box(a-.047,b,0,.066,.062,1.149,iron)
  for(const d of [-1,1]){
    // The shaft passes through the leather tug at the saddle. The
    // trace below it bears on an eye at the end of the crossbar.
    const path=new T.CatmullRomCurve3([[.62,.84,.63],[1.2,.883,.582],[1.84,.945,.55],
      [2.48,1.051,.504],[3.093,1.14,.479],[3.34,1.163,.48],[3.59,1.188,.507]]
      .map(([x,y,z])=>new T.Vector3(x,y,d*z)))
    const shaft=new T.TubeGeometry(path,32,1,12,false)
    const p=shaft.attributes.position,v=new T.Vector3()
    for(let j=0;j<=32;j++){
      const t=j/32,c=path.getPointAt(t)
      for(let i=0;i<=12;i++){
        const k=j*13+i
        v.fromBufferAttribute(p,k).sub(c).multiplyScalar(.052-.023*t)
        v.y*=1.13
        p.setXYZ(k,c.x+v.x,c.y+v.y,c.z+v.z)
      }
    }
    shaft.computeVertexNormals()
    s.surface(shaft,passenger?'#223830':oak)
    for(const [x,y,z,r] of [[1.19,.883,.582,.049],[2.96,1.122,.484,.041],
      [3.209,1.152,.479,.039],[3.565,1.185,.502,.035]]){
      const ferrule=new T.CylinderGeometry(r,r,.057,16)
      s.surface(ferrule.rotateZ(Math.PI/2+.12).translate(x,y,z*d),iron)
    }
    s.surface(new T.TorusGeometry(.036,.008,6,16).translate(a,b,d*c),iron)
    bar(a-.047,b,d*.552,a-.047,.893,d*.582,.034,iron)
    ball(3.593,1.188,d*.507,.017,.031,.031,passenger?'#c49042':iron)
  }
  if(!passenger){
    box(.84,1.48,0,.49,.091,1.53,oak)
    // Inferred footboard beyond the headboard, braced back to the
    // bed. Its tread is one seated leg drop below the perch.
    const tread=carrierSeat.elements[13]+driverTread
    box(1.335,tread-.022,0,.306,.044,.808,oak)
    for(const d of [-1,1])bar(1.14,.923,d*.34,1.423,tread-.054,d*.34,.032,iron)
  }
}
