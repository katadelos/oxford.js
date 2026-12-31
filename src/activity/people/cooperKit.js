import {fruitBox} from '../../survey/cooperCrate.js'
import {bag,parasol,caseHand,rainHand,stepLength,pushBarrow} from './rig.js'
import {tint} from './figure.js'

const oak=0x986335,ash=0xc99156,iron=0x383638,steel=0xadb5b3
const brass=0xc89743,twine=0xe3c7a1,paper=0xf5e9cd
const {sin,cos,PI}=Math

// Small hand truck inferred from the tray and handle in Taunt
// POX0106035. The square fruit box fits either approach to the platform.
function caseOfFruit({loft,oval,line},block){
  fruitBox(block,oval)
  // Two layers of straw packing lift the bottom row clear of the nails.
  block(0xb98c42,0,.038,0,.405,.02,.405)
  for(let i=-8;i<=8;i++){
    block(i%2?0xe0bd72:0xd1a661,.023*i,.052,0,.022,.01,.404)
    block(0xd6af60,0,.056,.023*i,.404,.006,.009)
  }
  // Full lower row, then a few fruits above the top rail. Retain the
  // dry calyx in its dimple and a sliver of pith on the cut fruit.
  for(let layer=0;layer<2;layer++){
    const n=5-layer
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const x=(i-(n-1)/2)*.082,z=(j-(n-1)/2)*.082,y=.094+layer*.069
      if(layer&&i===2&&j===1){
        loft([[y-.04,.009,.009,z,x],[y-.026,.032,.032,z,x],[y,.041,.041,z,x],[y,0,0,z,x]],0xf2aa2e,20,null,true)
        loft([[y,.041,.041,z,x],[y+.002,.036,.036,z,x],[y+.002,0,0,z,x]],0xffdda6,20,null,true)
        for(let k=0;k<10;k++){
          const a=k*PI/5
          oval(0xf89927,x+.02*sin(a),y+.002,z+.02*cos(a),.006,.002,.015,12,9,[0,a,0])
        }
      }else{
        const colour=[0xe58318,0xed9c22,0xd6731e,0xe78922][(i+3*j+layer)%4]
        oval(colour,x,y,z,.041,.039,.041,21,16)
        if(layer){
          oval(0x765626,x,y+.038,z,.006,.003,.006)
          line(0x65622d,.002,[[x,y+.039,z],[x+.004,y+.045,z-.002]])
        }
      }
    }
  }
}

function handcart(model,block){
  const {joint,line,loft}=model
  // Model the frame relative to the table top. It keeps the load at
  // the same working height at both stations.
  const r=stepLength[pushBarrow]/PI
  for(const s of [-1,1]){
    block(oak,s*.263,-.067,0,.054,.089,.937)
    for(const k of [-1,1]){
      block(oak,s*.257,(r-.84)/2,k*.32,.055,.84-r,.052)
      block(iron,s*.257,r-.798,k*.32,.061,.112,.06)
      line(iron,.018,[[s*.257,-.104,k*.069],[s*.257,r-.762,k*.32]])
      line(iron,.011,[[s*.255,-.075,k*.32],[.014,r-.79,k*.32]])
    }
    line(iron,.024,[[s*.255,-.066,-.376],[s*.255,-.048,-.533],
      [s*.255,.104,-.608],[s*.218,.111,-.628]],0,12,24)
  }
  line(ash,.024,[[-.245,.111,-.628],[.245,.111,-.628]])
  for(let i=-3;i<=3;i++)block(i%2?oak:ash,0,-.018,i*.133,.597,.036,.13)
  for(const axle of [caseHand,rainHand]){
    joint(axle,'tack')
    line(iron,.028,[[-.391,0,0],[.391,0,0]])
    for(const s of [-1,1]){
      const cx=s*.34
      const ring=(colour,rows)=>loft(rows.map(([x,d])=>[x,d,d]),colour,32,(p,t)=>{
        const [x,y]=p
        p[0]=cx+y
        p[1]=-x
        p[3].multiplyScalar(.91+.19*cos(12*t))
      },true)
      ring(iron,[[-.023,r-.023],[-.023,r-.004],[-.019,r],[.019,r],[.023,r-.004],[.023,r-.023],[-.023,r-.023]])
      ring(0x855333,[[-.025,r-.046],[-.025,r-.021],[.025,r-.021],[.025,r-.046],[-.025,r-.046]])
      ring(iron,[[-.055,.023],[-.055,.043],[-.032,.047],[.032,.047],[.055,.043],[.055,.023]])
      ring(brass,[[-.059,0],[-.059,.024],[.059,.024],[.059,0]])
      for(let j=0;j<10;j++){
        const a=j*PI/5
        line(oak,.015,[[cx,.043*cos(a),.043*sin(a)],[cx,.14*cos(a),.14*sin(a)]])
      }
    }
  }
}

export function cooperKit(model,block,item){
  const {joint,line,loft,oval}=model
  joint(bag)
  if(item===19){
    // Broad, thin blade through a narrower round shaft. The end beyond
    // the visible tide mark is dark with marmalade.
    loft([[-1.087,0,0],[-1.084,.065,.013],[-1.051,.081,.017],[-.854,.079,.018],
      [-.768,.071,.018],[-.708,.046,.018],[-.694,.021,.02],[-.029,.018,.018],
      [.009,.024,.024],[.027,.016,.016],[.029,0,0]],ash,20,(p,t)=>{
      p[3].multiplyScalar((.94+.14*sin(9*t))*(p[1]<-.79?.58:1))
    },true)
    for(const y of [-.864,-.771])oval(0x844515,0,y,-.018,.019,.006,.003)
  }else if(item===20){
    block(0x56382c,0,0,0,.022,.029,.116)
    for(const k of [-1,1])oval(brass,0,0,k*.034,.012,.005,.005)
    loft([[-.047,.001,.059,.108],[-.039,.002,.073,.113],[-.004,.003,.082,.123],[0,0,0,.124]],
      steel,14,(p,t,j)=>p[3].multiplyScalar(j<2?1.52:.9),true)
  }else if(item===21){
    for(const j of [bag,parasol]){
      joint(j)
      line(twine,.0026,[[0,0,0],[.5,-.006,0],[1,0,0]],0,5,11)
    }
  }else if(item===22||item===23){
    if(item===22)caseOfFruit(model,block)
    handcart(model,block)
  }else if(item===24){
    // Stoneware with a rolled neck, pleated cover and a pair of turns
    // of string. Leave the lettering off the little paper label.
    loft([[0,0,0],[0,.049,.049],[.007,.053,.053],[.105,.053,.053],[.114,.05,.05],
      [.122,.055,.055],[.132,.055,.055],[.132,0,0]],0xe0cfaa,26,null,true)
    loft([[.018,.054,.054],[.093,.054,.054]],paper,26,null,true)
    for(const y of [.024,.083])loft([[y,.0545,.0545],[y+.004,.0545,.0545]],0x54412b,26,null,true)
    loft([[.091,.072,.072],[.111,.055,.055],[.135,.057,.057],[.136,0,0]],paper,44,(p,t,j)=>{
      if(j===0){
        p[1]+=.006*cos(13*t)
        p[0]+=.004*cos(13*t)*sin(t)
        p[2]+=.004*cos(13*t)*cos(t)
      }
      p[3]=tint(p[3],.91+.13*cos(13*t))
    },true)
    for(const y of [.108,.113])loft([[y,.058,.058],[y+.004,.058,.058]],0x98764d,26,null,true)
  }else if(item===25){
    joint(bag,'tack')
    loft([[0,0,0],[.004,.032,.05],[.019,.054,.081],[.062,.071,.096],[.066,.07,.096],
      [.066,.067,.093],[.019,.048,.074],[.009,.03,.047],[.009,0,0]],steel,26,null,true)
    line(steel,.013,[[0,.034,-.078],[0,.061,-.173]])
    line(oak,.021,[[0,.061,-.152],[0,.061,-.282]])
    joint(caseHand)
    loft([[.019,.051,.074],[.062,.067,.093],[.088,.039,.054],[.094,0,0]],paper,24,null,true)
    joint(parasol)
    loft([[0,.031,.021],[.037,.021,.016],[.649,.009,.012],[1,.015,.018]],paper,14,null,true)
  }else if(item===26){
    caseOfFruit(model,block)
  }else if(item===27){
    loft([[0,0,0],[.013,.003,.002],[.022,.003,.003],[.023,0,0]],steel,10,null,true)
    loft([[.019,.004,.004],[.041,.005,.005],[.183,.003,.003],[.186,0,0]],0x44281d,10,null,true)
    loft([[.018,.005,.005],[.029,.005,.005]],brass,10,null,true)
  }else if(item===28){
    // The bottom clears the .964 m orders counter at full reach.
    block(0xc39154,0,.196,0,.421,.144,.29)
    for(const k of [-1,1]){
      block(twine,0,.196,k*.145,.006,.146,.004)
      for(const j of [-1,1]){
        block(twine,0,.196+k*.072,j*.102,.422,.004,.005)
        block(twine,k*.211,.196,j*.102,.004,.145,.005)
      }
      block(twine,0,.196+k*.072,0,.005,.004,.291)
      block(paper,.078,.269,k*.044,.113,.003,.065)
      line(twine,.003,[[0,.271,0],[.036*k,.28,.018],[.053*k,.284,.006],[0,.271,0]])
    }
  }else if(item===29||item===30){
    block(oak,0,.052,0,.449,.024,.311)
    for(const s of [-1,1]){
      block(ash,s*.216,.101,0,.016,.089,.31)
      block(ash,0,.087,s*.147,.42,.057,.016)
    }
    if(item===30)return
    for(let i=-1;i<=1;i++)for(const k of [-1,1]){
      const x=i*.124,z=k*.065
      loft([[.064,.042,.042,z,x],[.067,.051,.051,z,x],[.172,.051,.051,z,x],
        [.181,.047,.047,z,x],[.188,.053,.053,z,x],[.197,.053,.053,z,x],
        [.197,.041,.041,z,x],[.092,.041,.041,z,x],[.092,0,0,z,x]],
        0xe4d5b5,24,(p,t,j)=>p[3].multiplyScalar(j>6?.47:.94+.09*cos(t)),true)
    }
  }else if(item===31||item===32){
    // The guide leaves 5 mm each side of an 85 mm card. The impression
    // is made below the throat, where the operator cannot yet see it.
    block(0xf3e0b4,0,.07,0,.085,.14,.0016)
    for(let i=0;i<=7;i++)block(0x616973,0,.012+i*.016,-.00091,.078,.0008,.00018)
    for(const x of [-.037,0,.037])block(0x984e3b,x,.06,-.00095,.0008,.096,.00019)
    for(const x of [-.022,-.009,.016,.03])block(0x697381,x,.116,-.00095,.0007,.016,.00019)
    block(0x984e3b,0,.131,-.00091,.078,.0008,.00018)
    function imprint(x,z){
      for(const dx of [-.008,-.004,.004,.008])
        block(0x443447,x+dx,.054,z,.0024,.005,.00025)
      for(const y of [.053,.055])block(0x443447,x,y,z,.001,.001,.00025)
    }
    if(item===32)imprint(-.018,-.001)
    joint(item===31?parasol:caseHand)
    imprint(item===31?-.018:.018,0)
  }
}
