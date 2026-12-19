import * as T from 'three'

// Copper pipes and backhead instruments after the preserved Small Prairie
// 5542, Wikimedia Commons "5542 at Bridgenorth (2).jpg" (2010). This is
// a later 4575 variant. Arrangement on the 1908 Wolverhampton batch,
// gate hardware, firehole opening and colours are interpretive.
const iron='#373433',black='#1d1b1b',steel='#afaba0',brass='#d5a14b',red='#b6341e',
  copper='#bc6839',green='#244631',wood='#68503c',pi=Math.PI

export function footplate(f){
  // Grated footboards, coal door and shovel against the bunker.
  for(let i=-7;i<=7;i++){
    f.box(i*.146,1.485,-3.165,.142,.03,1.84,i%3?wood:'#594432')
    for(const z of [-3.875,-2.74])f.cyl(i*.146,1.501,z,.01,.004,.005,steel,8)
  }
  f.box(0,2.099,-4.085,2.307,1.18,.047,green)
  f.box(0,1.889,-4.043,.692,.764,.055,iron)
  f.box(0,1.77,-4.009,.583,.478,.03,black)
  for(let i=-3;i<=3;i++)f.ball(i*.078,1.596,-3.949,.094,.121+.034*Math.cos(i*6.86),.063,iron)
  f.box(.483,1.703,-3.98,.271,.323,.054,iron)
  f.beam(.48,1.73,-3.963,.68,2.504,-3.933,.04,wood)
  f.box(.701,2.509,-3.933,.191,.039,.041,wood)
  for(const k of [-1,1]){
    f.box(k*.376,1.907,-4.005,.055,.794,.077,iron)
    f.box(k*.856,2.31,-4.005,.519,.372,.098,'#614234')
    f.box(k*.856,2.515,-3.989,.54,.04,.135,wood)
    f.box(k*.856,2.391,-3.931,.046,.121,.068,brass)
  }
  backhead(f)
  return firebox(f)
}

// Dial markings and readings are illustrative.
export function gauge(f,x,y,r,limit,value,z=-2.545){
  const image=document.createElement('canvas')
  image.width=image.height=256
  const g=image.getContext('2d')
  g.fillStyle='#f0dbab'
  g.fillRect(0,0,256,256)
  g.translate(128,128)
  g.fillStyle=black
  g.font='bold 17px Georgia'
  g.textAlign='center'
  g.fillText('G.W.R.',0,-31)
  g.font='13px Georgia'
  g.fillText(limit===30?'VACUUM':'LBS',0,51)
  for(let i=0;i<=50;i++){
    const angle=(i/50-.5)*pi*1.49
    g.save()
    g.rotate(angle)
    g.fillRect(-1,-118,i%5?2:3,i%5?10:21)
    if(i%5===0){
      g.translate(0,-83)
      g.rotate(-angle)
      g.font='bold 15px Georgia'
      g.fillText(String(i*limit/50),0,5)
    }
    g.restore()
  }
  g.rotate((value/limit-.5)*pi*1.49)
  g.fillStyle='#732418'
  g.fillRect(-3,-101,6,128)
  g.beginPath()
  g.arc(0,0,8,0,2*pi)
  g.fill()
  const map=new T.CanvasTexture(image)
  map.colorSpace=T.SRGBColorSpace
  const face=new T.Mesh(new T.CircleGeometry(r*.92,32),new T.MeshBasicMaterial({map,color:'#c3ab88'}))
  face.position.set(x,y,z)
  face.rotation.y=pi
  f.add(face)
  f.cyl(x,y,z+.112,r*.52,r*.52,.146,iron,16,0,pi/2)
  f.cyl(x,y,z+.044,r,r,.082,brass,32,0,pi/2)
  f.cyl(x,y-r-.028,z+.066,.018,.018,.072,brass,8)
}

function backhead(f){
  f.box(0,2.242,-2.241,1.412,1.445,.264,black)
  f.box(0,2.23,-2.384,1.374,1.376,.028,iron)
  f.cyl(0,2.617,-2.42,.224,.224,.072,black,32,0,pi/2)
  f.cyl(0,2.617,-2.478,.158,.158,.06,iron,32,0,pi/2)
  f.cyl(0,2.617,-2.546,.071,.071,.095,steel,16,0,pi/2)
  f.beam(.082,2.766,-2.599,-.416,2.451,-2.599,.063,red)
  f.beam(-.416,2.451,-2.599,-.62,2.402,-2.622,.042,steel)
  gauge(f,.538,2.797,.115,200,164)
  gauge(f,.534,2.559,.083,30,21)
  gauge(f,-.503,3.033,.099,200,162)
  // The steam manifold feeds the injector pipes down either side of
  // the regulator. The gauge glass has an open protective cage.
  f.cyl(0,3.064,-2.366,.048,.048,.809,iron,16,pi/2)
  for(const k of [-1,1]){
    const x=.633*k
    for(let i=0;i<11;i++)f.cyl(x,1.643+i*.119,-2.409,.022,.022,.034,black,8,0,pi/2)
    for(const dx of [.278,.397]){
      f.cyl(k*dx,3.064,-2.398,.059,.059,.164,iron,8,0,pi/2)
      f.cyl(k*dx,3.064,-2.51,.034,.034,.09,brass,16,0,pi/2)
      f.cyl(k*dx,3.016,-2.542,.018,.029,.124,'#662e20',16)
    }
    f.cyl(k*.278,2.671,-2.454,.023,.023,.756,copper,16)
    f.beam(k*.278,2.296,-2.454,k*.39,2.19,-2.454,.042,copper)
    f.cyl(k*.39,1.869,-2.454,.023,.023,.649,copper,16)
    for(const y of [2.89,2.32,1.73])f.cyl(k*(y<2?.39:.278),y,-2.454,.034,.034,.045,brass,8)
    for(const y of [1.817,2.05]){
      f.cyl(k*.531,y,-2.434,.067,.067,.1,iron,16,0,pi/2)
      f.cyl(k*.531,y,-2.52,.031,.031,.098,brass,8,0,pi/2)
      f.box(k*.531,y,-2.56,.181,.023,.031,steel,0,k*.41)
    }
    f.cyl(k*.535,1.937,-2.479,.019,.019,.783,copper,16)
    f.beam(k*.535,2.326,-2.479,k*.397,2.418,-2.479,.037,copper)
    f.cyl(k*.395,2.558,-2.451,.02,.02,.289,copper,16)
    for(const y of [2.427,2.704])f.cyl(k*.395,y,-2.474,.048,.048,.077,brass,8,0,pi/2)
    f.cyl(k*.395,2.56,-2.482,.021,.021,.212,'#b7d2b5',16)
    for(const j of [-1,1])f.box(k*.395+j*.032,2.56,-2.507,.008,.254,.008,iron)
  }
}

function firebox(f){
  const coals=new T.MeshBasicMaterial({color:'#ff952c'})
  f.box(0,1.844,-2.426,.672,.453,.072,black)
  f.box(0,1.862,-2.469,.484,.293,.026,{fabric:coals,tint:'#ffffff'})
  f.box(0,1.929,-2.516,.529,.179,.054,iron)
  f.box(0,1.678,-2.511,.748,.046,.194,'#706560')
  for(let i=-6;i<=6;i++)f.ball(i*.037,1.714,-2.49,.033,.035+.019*Math.sin(i*4),.033,'#4a190f')
  for(const k of [-1,1]){
    f.box(k*.287,1.869,-2.513,.044,.38,.048,iron)
    f.beam(0,1.893,-2.571,k*.284,2.006,-2.571,.026,red)
    f.cyl(k*.284,2.006,-2.569,.029,.029,.089,steel,16,0,pi/2)
  }
  f.beam(-.286,2.013,-2.582,-.355,2.179,-2.623,.028,iron)
  const heat={value:1}
  // Keep the firelight on the moving footplate. The surrounding town
  // shares the viewer's fixed lights and cached shadows.
  function light(part){
    part.traverse(mesh=>{
      if(!mesh.isInstancedMesh||!mesh.material.isMeshLambertMaterial)return
      mesh.material.onBeforeCompile=shader=>{
        shader.uniforms.heat=heat
        shader.vertexShader='varying vec3 cab;\n'+shader.vertexShader.replace(
          '#include <project_vertex>',`
            cab=(instanceMatrix*vec4(transformed,1.)).xyz-vec3(6.,0.,6.);
            #include <project_vertex>`)
        shader.fragmentShader='varying vec3 cab; uniform float heat;\n'+shader.fragmentShader.replace(
          '#include <opaque_fragment>',`
            vec3 d=cab-vec3(0.,1.80,-2.62);
            float inside=1.-smoothstep(1.,1.17,abs(cab.x));
            inside*=smoothstep(-4.1,-4.,cab.z)*(1.-smoothstep(-2.32,-2.1,cab.z));
            inside*=smoothstep(1.45,1.50,cab.y);
            outgoingLight*=1.-inside*.4;
            outgoingLight+=inside*diffuseColor.rgb*vec3(1.,.39,.12)*(.15+heat*.24/(.12+dot(d,d)));
            #include <opaque_fragment>`)
      }
    })
  }
  let time=0
  function update(dt){
    time+=dt
    heat.value=1+.13*Math.sin(12*time)+.08*Math.sin(17*time)
    coals.color.setRGB(1,.24*heat.value,.029)
  }
  return {update,light}
}
