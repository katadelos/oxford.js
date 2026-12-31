import {sculpt,tint} from './figure.js'
import {bag,townPieces} from './rig.js'

const willow=0xb98548,leather=0x673d25,brass=0xd2a759,paper=0xeadfc9,twine=0xe2c699
// Cases, straps and basket bows share the hanging hand. Reading,
// calling the news and working with tools use the two-hand poses.
function goods(item){
  const {joint,oval,loft,line,finish}=sculpt(0)
  joint(bag)
  function block(c,x,y,z,w,h,d){
    const a=y-h/2,b=y+h/2,r=w/2,s=d/2
    loft([[a,0,0,z,x],[a,r,s,z,x],[b,r,s,z,x],[b,0,0,z,x]],c,8,(p,t)=>{
      if(Math.abs(Math.sin(t))>.5)p[0]=x+Math.sign(Math.sin(t))*Math.abs(p[0]-x)/Math.abs(Math.sin(t))
      if(Math.abs(Math.cos(t))>.5)p[2]=z+Math.sign(Math.cos(t))*Math.abs(p[2]-z)/Math.abs(Math.cos(t))
    },true)
  }
  function bow(c,r,drop,width){
    line(c,r,[[0,-drop,-width],[0,-.009,-.073],[0,0,0],[0,-.009,.073],[0,-drop,width]],0,5,28)
  }
  if(item===1||item===7){
    loft([[-.358,0,0],[-.352,.103,.153],[-.196,.143,.207],[-.195,.135,.199],
      [-.339,.095,.143],[-.34,0,0]],willow,28,null,true)
    for(let j=0;j<9;j++){
      const t=j/8,y=-.347+.152*t,x=.106+.037*t,z=.156+.052*t
      loft([[y-.005,x,z],[y,x+.004,z+.004],[y+.005,x,z]],tint(willow,j===8?.66:1.25),24,null,true)
    }
    for(let j=0;j<18;j++){
      const a=j*Math.PI/9,x=Math.sin(a),z=Math.cos(a)
      line(0x90612f,.004,[[.108*x,-.35,.158*z],[.143*x,-.19,.209*z]])
    }
    bow(0x83502b,.013,.229,.206)
    if(item===7){
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
        const x=.075*i,y=-.208+.024*((i+j)&1),z=.105*j
        oval(i===j?0x962912:j<0?0xe88827:0x9fac46,x,y,z,.046,.049,.048,17,14)
        line(0x455224,.004,[[x,y+.036,z],[x+.014,y+.061,z+.01]])
      }
    }
  }else if(item===2||item===3||item===8){
    const h=item===8?.273:.191,d=item===8?.464:.331,w=.177,top=-.076
    const c=item===2?twine:leather,r=item===2?.004:.012
    if(item===3){
      ;[0x54291e,0x214d43,0x854821,0x322e40].forEach((cloth,j)=>{
        const y=top-.024-.047*j,l=d-.023*(j%3)
        block(paper,0,y,0,w-.006,.043,l-.008)
        for(const s of [-1,1])block(cloth,0,y+s*.021,0,w,.005,l)
        block(cloth,.087,y,0,.011,.045,l)
        for(const s of [-1,1])block(brass,.093,y,s*.106,.002,.033,.006)
      })
    }else block(item===8?0x884a2c:0xc79a63,0,top-h/2,0,w,h,d)
    bow(c,r, -top,.081)
    for(const s of [-1,1]){
      const z=s*d*.26
      for(const side of [-1,1]){
        block(c,side*w/2,top-h/2,z,.006,h,2*r)
        block(c,0,top-h/2+side*h/2,z,w,.006,2*r)
      }
      if(item===8)block(brass,.093,top-.052,z,.01,.036,.035)
    }
    if(item===2)block(paper,.09,-.164,.016,.004,.063,.081)
  }else if(item===4||item===10){
    // Leave the type too small to read. Column density carries the
    // broadsheet, the contrasting cloth spine the little guidebook.
    const news=item===4,w=news?.265:.221,h=news?.342:.157,c=news?paper:0x762f20
    block(c,0,0,0,w,h,.021)
    block(paper,0,0,-.012,w-.007,h-.01,.005)
    if(!news)block(c,0,0,-.014,.009,h,.006)
    for(const sign of news?[-1,1]:[-1]){
      block(0x4e4337,0,h*.378,sign*.016,w*.77,.014,.003)
      for(const x of [-1,1])for(let j=0;j<10;j++)
        block(0x877d69,x*w*.24,h*(.269-j*.073),sign*.016,w*(j%4?.37:.261),.003,.002)
    }
  }else if(item===5){
    bow(leather,.013,.152,.177)
    loft([[-.48,0,0],[-.48,.109,.156],[-.424,.133,.211],[-.149,.077,.158],
      [-.138,0,0]],0x58463a,14,null,true)
    block(leather,.09,-.222,0,.024,.166,.321)
    block(brass,.109,-.269,0,.019,.042,.047)
  }else if(item===6){
    loft([[.072,.017,.017],[1.412,.016,.016],[1.435,0,0]],0xb17f4b,10,null,true)
    block(leather,0,.094,0,.273,.043,.064)
    for(let i=-9;i<=9;i++)line(i%2?0x796042:willow,.019,[[i*.014,.086,0],[i*.016,0,.009]])
  }else if(item===9){
    const ring=Array.from({length:17},(_,i)=>[0,-.054+.057*Math.cos(i*Math.PI/8),.057*Math.sin(i*Math.PI/8)])
    line(brass,.005,ring,0,4,48)
    for(let i=-2;i<=2;i++){
      const z=i*.02,y=-.103+.009*Math.abs(i),l=.105-.009*i
      oval(brass,0,y,z,.009,.017,.015)
      line(0x897350,.006,[[0,y,z],[.009,y-l,z]])
      block(brass,.017,y-l+.01,z,.021,.018,.007)
    }
  }else if(item===11){
    line(leather,.021,[[0,0,-.094],[0,0,.114]])
    block(0x989a95,0,-.036,.187,.014,.105,.181)
    block(0xe5e8de,0,-.088,.187,.009,.007,.181)
  }
  if(item===12){
    loft([[-.05,0,0],[-.05,.031,.031],[-.041,.041,.041],[.05,.054,.054],
      [.05,.05,.05],[.038,.049,.049],[.038,0,0]],0xf0e6d4,20,null,true)
    loft([[.026,.052,.052],[.034,.053,.053]],0x2c5662,20,null,true)
    loft([[.039,.049,.049],[.039,0,0]],0x845139,20,null,true)
    line(0xf0e6d4,.009,[[.047,.033,0],[.081,.019,0],[.08,-.019,0],[.043,-.031,0]],0,4,24)
  }
  return finish((joint,points)=>{
    if([6,11,12].includes(item))return
    for(let i=0;i<points.count;i++)
      points.setXYZ(i,points.getX(i)+.204,points.getY(i)+.694,points.getZ(i)+.103)
  })
}

export function townKit(){
  return Array.from({length:townPieces},(_,i)=>goods(i+1))
}
