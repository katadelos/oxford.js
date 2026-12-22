// High Street, Jackson's examination and admission groups. Drawn from
// the close views of the two reliefs. Folds and obscured hands inferred.
import {carving} from '../architecture/ornament/relief.js'
import {figureRelief} from '../architecture/ornament/figureRelief.js'

export function scholars(p,k){
  const x=k*2.21,y=4.492-.488
  const g=carving(p,{x,y,range:85})
  g.child(0,0,0,1,0,.355).block(0,.488,0,1.19,.976,.014)
  const person=(u,v,z,yaw,role,options)=>figureRelief(p,{x:x+u,y:y+v,z,yaw,
    scale:.584,compression:.224,hands:[[-.083,1.108,.36],[.083,1.116,.36]],
    dress:tailor=>gown(tailor,role),...options})
  if(k<0)exam(g,person)
  else admission(g,person)
}

function gown({joint,line,loft,oval},role){
  const seated=role==='seated',bowing=role==='candidate',rear=role==='assessor'
  const hem=bowing?.149:seated?.323:.023
  joint(0,role==='witness'||rear?.54:.86)
  const skirt=seated?[[.462,.179,.18,.097],[.566,.188,.246,.136],[.774,.168,.321,.161],
    [.832,.169,.244,.133],[.969,.166,.165,.017]]:
    [[hem,.269,.207],[hem+.043,.263,.197],[.54,.217,.187],[.958,.178,.139]]
  loft([...skirt,[1.17,.171,.137],[1.33,.212,.119],[1.394,.147,.112],[1.462,.072,.07]],'white',68,(p,t,j)=>{
    const a=.024*Math.cos(10*t+j*.392)
    p[0]+=a*Math.sin(t)
    p[2]+=a*Math.cos(t)
    if(seated&&j<=2)p[1]+=.119*Math.cos(t)
  })
  joint(0,1.04)
  for(const k of [-1,1]){
    line('white',.016,[[.062*k,1.44,.068],[.113*k,1.287,.126],[.065*k,1.117,.137],[0,.987,.164]])
    line('white',.019,[[.062*k,1.44,.068],[.14*k,1.354,.107],[.181*k,1.314,-.031],[.102*k,1.378,-.119]])
    if(seated){
      loft([[.296,.045,.056,.491,.091*k],[.545,.061,.064,.409,.091*k],[.764,.076,.077,.354,.091*k]],'white',22)
      oval('white',.089*k,.302,.537,.055,.039,.129,16,10)
    }
  }
  joint(0,.65)
  loft([[hem,.211,.109,-.123],[.619,.193,.098,-.114],[.95,.185,.106,-.111],
    [1.288,.226,.117,-.067],[1.381,.16,.071,-.073],[1.432,.063,.04,-.054]],'white',65,(p,t,j)=>{
    p[2]+=.027*Math.cos(t*9+.2*j)
    p[1]+=.015*Math.sin(t*4)
  })
  // Pick out the rolled facing on the mantle over the shoulder.
  for(const k of [-1,1]){
    joint(0,1.036)
    line('white',.019,[[k*.074,1.42,-.043],[k*.194,1.344,-.106],
      [k*.214,1.222,-.115],[k*.182,.936,-.123],[k*.212,hem,-.149]])
    joint(0,.46)
    line('white',.009,[[k*.079,1.42,-.043],[k*.189,1.344,-.129],
      [k*.21,1.222,-.137],[k*.179,.936,-.151],[k*.207,hem,-.17]])
  }
  if(rear){
    joint(3,.77)
    loft([[1.644,.092,.114,.021],[1.72,.11,.119,.024]],'white',25)
    loft([[1.716,.169,.187,.015],[1.74,.169,.187,.015],[1.747,.01,.01,.015]],'white',4)
    line('white',.007,[[0,1.751,.015],[-.107,1.748,.047],[-.132,1.672,.047]])
  }
}

function exam(g,person){
  // Trestle, chair and open examination volume.
  chair(g,-.521)
  const base=g.child(0,0,.07,1,0,.826)
  base.block(0,.066,0,.293,.061,.108,.012)
  base.slab([[-.106,.102],[-.057,.16],[-.086,.309],[-.069,.378],[-.113,.435],
    [.113,.435],[.069,.378],[.086,.309],[.057,.16],[.106,.102]],0,.085,.014)
  for(let i=-2;i<=2;i++)base.tube([[i*.019,.146,.082],[i*.034,.304,.082],[i*.024,.384,.082]],.008)
  g.block(.006,.48,.04,.689,.045,.144,.009)
  for(const k of [-1,1]){
    const page=g.child(.044,.519,.1,1,.121*k,.607)
    page.block(k*.068,.025,0,.137,.089,.035,.005)
    page.child(0,0,0,1,0,1.92).block(k*.068,.064,.033,.14,.013,.014)
  }
  person(-.111,.813,.044,-.129,'assessor',{scale:.497})
  person(.138,.8,.049,-.08,'assessor',{scale:.493,bow:.214})
  person(-.387,.807,.127,1.824,'seated',{look:-.384})
  person(.384,.793,.132,-1.27,'seated',{look:.341})
}

function admission(g,person){
  chair(g,-.52)
  person(-.028,.721,.039,.476,'witness',{scale:.449})
  person(.408,.771,.047,-.852,'witness',{scale:.477,lean:.039,bow:.162})
  person(-.327,.809,.137,1.239,'seated',{hands:[[-.094,1.554,.444],[.111,1.495,.379]]})
  person(.12,.732,.125,-1.28,'candidate',{lean:.344,bow:.49,scale:.492,
    hands:[[-.053,.876,.348],[.028,.85,.335]]})
  g.child(0,0,0,1,0,.57).tube([[.069,.055,.153],[.069,.335,.153],[.104,.38,.153]],.013)
  g.oval(.104,.375,.153,.023,.022,.022)
  g.oval(.374,.054,.137,.064,.029,.034)
  const cap=g.child(-.066,.821,.159,1,.353,.758)
  cap.block(0,0,0,.218,.023,.048,.004)
  cap.oval(-.011,.037,.016,.078,.044,.038)
  cap.tube([[-.014,.07,.045],[-.091,.018,.045],[-.115,-.054,.046]],.006)
}

function chair(g,x){
  const oak=g.child(x,0,.122,1,0,.7)
  oak.block(.094,.324,0,.22,.042,.046,.004)
  oak.tube([[-.034,.017,0],[.013,.343,0],[-.027,.763,0]],.014)
  oak.tube([[.078,.024,.046],[.111,.363,.046],[.061,.712,.044]],.013)
  for(const y of [.389,.533,.725])oak.block(.03,y,.013,.104,.02,.035)
}
