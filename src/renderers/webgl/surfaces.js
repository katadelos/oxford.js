import * as T from 'three'
import {streamMaterial} from '../../core/visible.js'
import {recordSample} from '../../core/staticInstances.js'
import {sunShadows} from '../../lighting/sun.js'
import {snowCover} from '../../lighting/snow.js'
import {glazing} from '../../lighting/glass.js'
import {surfaceCoordinates} from '../../lighting/surfaceDetail.js'

// The workshops submit thousands of overlapping, often subpixel faces.
// Rasterise their attributes together. Only the nearest surface at a pixel
// needs the full material, weather, window and lantern calculations.
const capture=`
  #include <common>
  #include <color_pars_fragment>
  #include <uv_pars_fragment>
  #include <map_pars_fragment>
  #include <normal_pars_fragment>
  varying vec3 site;
  #ifdef FINISH
    varying vec2 vCutUV;
  #endif
  #ifdef PAVING
    varying vec2 vPaving;
  #endif
  #ifdef DOOR
    varying float doorFinish,boardPhase;
    varying vec4 panel;
  #endif
  #ifdef PANE
    varying vec3 vPane;
    varying vec2 vRoom;
  #endif
  #ifdef BOX
    varying float vWall;
    varying float boardPhase;
    varying vec4 panel;
  #endif
  #ifdef STATIC_RECORDS
    flat in int surfaceCode;
  #endif
  ${surfaceCoordinates}
  varying vec3 vViewPosition;
  #ifndef LEVEL
    varying float clearance;
  #endif
  #ifdef FIXTURES
    varying float vFixture;
  #endif
  layout(location=1) out vec4 basis;
  layout(location=2) out vec4 faceData;
  layout(location=3) out vec4 footprint;
  void main(){
    #include <normal_fragment_begin>
    vec3 outward=inverseTransformDirection(normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition))),viewMatrix);
    vec3 axis=inverseTransformDirection(normal,viewMatrix);
    float f=0.;
    #ifdef FIXTURES
      f=vFixture;
    #endif
    #ifdef LEVEL
      float h=site.y-heightAt(site.xz);
    #else
      float h=clearance;
    #endif
    #ifdef STATIC_RECORDS
      int tag=surfaceCode>>8;
    #elif defined(FINISH)
      int tag=FINISH;
    #elif defined(DOOR)
      int tag=int(doorFinish+.5);
      if(tag!=0)f=float(tag*256+1);
    #else
      const int tag=0;
    #endif
    vec2 uv=surfaceUV(site,axis,abs(outward),h,tag);
    // Fixture powers occupy [-3,1]. A positive integer above one
    // identifies an unlit architectural record, exact in half precision.
    #ifdef STATIC_RECORDS
      if(f==0.&&surfaceCode!=0)f=float(surfaceCode+1);
    #elif defined(FINISH)
      // The low eleven bits already hold finish and exposure on static
      // boxes. Cut pieces use exact multiples of 256 above that range.
      f=float(FINISH*256+(FINISH<8?1:0));
    #elif defined(PAVING)
      // 2049 (material 8 plus one) would round down to 2048 in half.
      f=4096.;
    #endif
    basis=vec4(axis,f);
    faceData=vec4(outward,h);
    #ifdef PAVING
      faceData.xz=vPaving;
    #endif
    // A mapped box takes USE_MAP below but still carries its panel.
    #if defined(DOOR) || defined(BOX)
      vec2 panelWidth=fwidth(panel.xy);
    #endif
    // Alpha selects sheltered wood and paintings, moving figures or
    // outdoor surfaces. Positive values also identify the wall bond.
    #ifdef USE_MAP
      gl_FragColor=vec4(texture2D(map,vMapUv).rgb,-1.);
    #elif defined(AUDITORIUM)
      gl_FragColor=vec4(vColor,-1.);
    #elif defined(ACTOR)
      gl_FragColor=vec4(vColor,0.);
    #elif defined(DOOR)
      // Distinguish moving door glass (.625) from flat glass boxes
      // (.75) and the sash sheets (.5) in the shared lighting pass.
      gl_FragColor=vec4(vColor,tag==0?.625:1.);
    #elif defined(LEADED_GLASS)
      gl_FragColor=vec4(vColor,.875);
    #elif defined(PANE)
      gl_FragColor=vec4(vColor,.5);
      faceData.xyz=vPane;
    #elif defined(BOX)
      float wall=vWall>0.||abs(outward.y)<.23?vWall:0.;
      gl_FragColor=vec4(vColor,1.+wall);
      if(wall==-.25)faceData.xyz=vec3(panel.xy,boardPhase);
      if(axis.y>.92&&h<.42)gl_FragColor.rgb*=flagShade(panel,panelWidth);
      // Reprojecting half-precision camera normals makes mortar swim,
      // especially far from the origin. Flat walls can use their spare
      // face components to carry the original position along the course.
      if(wall>.5&&abs(outward.y)<.23){
        float whole=unpackHalf2x16(packHalf2x16(vec2(uv.x,0.))).x;
        faceData.xz=vec2(whole,uv.x-whole);
      }
    #else
      gl_FragColor=vec4(vColor,1.);
    #endif
    #if defined(DOOR) || (defined(BOX) && !defined(PROFILE))
      if(tag==1||tag==2){
        vec3 board=boardCoordinates(panel,panelWidth,boardPhase);
        faceData.xz=board.xy;
        faceData.y=2.+board.z;
        uv=board.xy;
      }
    #endif
    #ifdef FINISH
      if(tag>=17&&tag<=19){
        faceData.xyz=vec3(vCutUV.x,2.,vCutUV.y);
        uv=vCutUV;
      }
    #endif
    // The eave coordinate can exceed 25 km. Split it before rounding
    // the normal, and retain the fractional metre up the pitch.
    if(roofCover(tag)&&axis.y>.33&&axis.y<.985){
      float whole=unpackHalf2x16(packHalf2x16(vec2(uv.x,0.))).x;
      faceData.xyz=vec3(whole,-2.-fract(uv.y),uv.x-whole);
    }
    // Preserve linear depth beyond half precision. Compute derivatives
    // here, before neighbouring pixels can belong to a different wall.
    float z=vViewPosition.z;
    float coarse=unpackHalf2x16(packHalf2x16(vec2(z,0.))).x;
    #ifdef PANE
      // Store local metres across both leaves of the sash. The resolve
      // can recover the screen footprint from the flat glass plane.
      footprint=vec4(vRoom,coarse,z-coarse);
    #else
      footprint=vec4(fwidth(uv),coarse,z-coarse);
    #endif
  }
`

export function surfacePass(renderer,scene,air,{surface,relief,finish,terrainShader,atlas}){
  const target=new T.WebGLRenderTarget(1,1,{
    count:4,type:T.HalfFloatType,minFilter:T.NearestFilter,magFilter:T.NearestFilter,
    depthTexture:new T.DepthTexture(1,1)
  })
  const [paint,basis,faces,footprint]=target.textures
  const lens=new T.Vector2()
  const resolve=new T.MeshLambertMaterial()
  resolve.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,air,{paint:{value:paint},basis:{value:basis},faces:{value:faces},
      footprint:{value:footprint},depth:{value:target.depthTexture},lens:{value:lens},roadMap:{value:atlas},roadBounds:{value:atlas.userData.bounds}})
    shader.vertexShader='void main(){gl_Position=vec4(position.xy,0.,1.);}'
    shader.fragmentShader=`
      #define USE_COLOR
      #define FIXTURES
      #define RESOLVE
      ${surface}
      uniform highp sampler2D paint,basis,faces,footprint,depth;
      uniform mat4 directionalShadowMatrix[1];
      uniform vec2 lens;
      uniform float fogDensity;
      #include <common>
      #include <packing>
      #include <lights_pars_begin>
      #include <shadowmap_pars_fragment>
      void main(){
        ivec2 pixel=ivec2(gl_FragCoord.xy);
        float z=texelFetch(depth,pixel,0).r;
        if(z>=1.)discard;
        gl_FragDepth=z;
        vec4 colour=texelFetch(paint,pixel,0);
        vec4 axes=texelFetch(basis,pixel,0);
        vec4 facet=texelFetch(faces,pixel,0);
        vec4 span=texelFetch(footprint,pixel,0);
        float vFogDepth=span.z+span.w;
        vec2 ray=1.-gl_FragCoord.xy*2./vec2(textureSize(paint,0));
        vec3 vViewPosition=vec3(ray*lens,1.)*vFogDepth;
        vec3 site=cameraPosition-vViewPosition*mat3(viewMatrix);
        vec3 survey=vec3(site.x,facet.w,site.z);
        vec3 vColor=colour.rgb;
        vec4 diffuseColor=vec4(vColor,1.);
        float vFixture=axes.w>1.?0.:axes.w;
        vec3 axis=normalize(axes.xyz);
        vec3 normal=mat3(viewMatrix)*axis;
        vec3 outward=axes.w==4096.||abs(facet.y)>=2.||colour.a>1.||colour.a==.5||colour.a==.75?axis:normalize(facet.xyz);
        DirectionalLightShadow sun=directionalLightShadows[0];
        vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(site+axis*sun.shadowNormalBias,1.);
        ${relief}
        float incidence=max(0.,dot(normal,directionalLights[0].direction));
        vec3 direct=directionalLights[0].color*incidence;
        if(incidence>0.)direct*=sunlightAt(axis);
        direct*=cloudLight*movingShade(site,axis);
        vec3 sky=getHemisphereLightIrradiance(hemisphereLights[0],normal)*skyExposure(normal);
        #ifdef STREET_FIELD
          vec3 hemisphere=sky;
          vec3 beam=sunColor*(sunlight*3.)*cloudLight*(1.-.89*shelterLight.x);
          if(!indoors)sky=streetIrradiance(survey,axis,normal*mat3(viewMatrix),sky,beam,snow,skylineUV,vaultBlock);
        #endif
        sky*=localExposure*(1.-vaultBlock);
        #ifdef STREET_FIELD
          if(!indoors)sky=nearIrradiance(site,axis,normal*mat3(viewMatrix),length(vViewPosition),
            sky,hemisphere,sunColor*(sunlight*3.)*cloudLight);
        #endif
        sky*=movingAmbient(site,axis);
        vec3 outgoingLight=(direct+sky)*diffuseColor.rgb*RECIPROCAL_PI;
        ${finish}
        #include <colorspace_fragment>
      }
    `
    sunShadows(shader)
    snowCover(shader,air.snow)
    // In this pass the shadow projection is evaluated at the recovered
    // surface, not interpolated between the corners of the screen.
    shader.fragmentShader=shader.fragmentShader
      .replace('#include <shadowmap_pars_fragment>',T.ShaderChunk.shadowmap_pars_fragment.replace('varying vec4 vDirectionalShadowCoord','vec4 vDirectionalShadowCoord'))
      .replace('#include <normal_fragment_maps>','')
  }
  const quad=new T.Mesh(new T.PlaneGeometry(2,2),resolve)
  quad.visible=false
  quad.receiveShadow=true
  quad.frustumCulled=false
  quad.renderOrder=-1

  const materials=new WeakMap(),batch=new T.Scene(),actors=[]
  batch.matrixWorldAutoUpdate=false
  function material(mesh){
    const source=mesh.material
    let output=materials.get(source)
    if(output)return output
    output=new T.MeshLambertMaterial()
    output.map=source.map
    output.side=source.side
    output.vertexColors=source.vertexColors
    output.defines={...source.defines,CAPTURE:1}
    output.onBeforeCompile=(shader,renderer)=>{
      source.onBeforeCompile(shader,renderer)
      shader.fragmentShader=source.defines?.LEVEL?terrainShader+capture:capture
    }
    materials.set(source,output)
    source.addEventListener('dispose',()=>output.dispose())
    return output
  }
  // Both colour paths share the selection, transforms and GPU buffers.
  // The complete scene remains available to the sun and lamp passes.
  const list=batch.children,original=[]
  // Reuse the street selection for the forward pass too. Reference the
  // same world matrices without moving objects out of the shadow scene.
  const forward=new T.Scene(),trees=new Set(),nested=new WeakSet(),rooms=[]
  forward.matrixWorldAutoUpdate=false
  const draws=forward.children
  let fixed,roots
  // Compile the same two passes as render(), including the vehicles added
  // after the static survey. A sample never joins the live draw lists.
  const samples=new T.Scene(),captures=new T.Scene()
  const seen=new WeakMap()
  // Keep bind-space textiles and the special ground finishes in the
  // forward pass. The deferred buffer cannot represent their inputs.
  const tailored=({defines:d})=>d&&(d.SADDLERY||d.CROWD||d.EARTH_BANK||d.STOCK_YARD||d.QUARRY_FLOOR)
  function sample(mesh,vehicle=false){
    if(!mesh.isMesh&&!mesh.isSprite&&!mesh.isPoints&&!mesh.isLine)return
    const m=mesh.material
    const capture=mesh.isMesh&&!vehicle&&!tailored(m)&&(isInterior(mesh)||!m.map&&!m.transparent&&
      (mesh.userData.walkers||mesh.userData.levels&&!mesh.userData.field&&!mesh.userData.plant||stone(mesh)))
    queue(mesh,m,capture)
    if(!capture||!mesh.userData.levels)return
    const stream=streamMaterial(mesh)
    if(stream)queue(mesh,stream,true)
    const page=recordSample(mesh)
    if(page)queue(page,page.material,true)
  }
  function queue(mesh,m,capture){
    const bit=1<<((capture?4:0)+(mesh.isInstancedMesh?2:0)+(mesh.instanceColor?1:0))
    const flags=seen.get(m)??0
    if(flags&bit)return
    seen.set(m,flags|bit)
    const proxy=Object.create(mesh)
    proxy.children=[]
    proxy.material=m
    if(capture)proxy.material=material(proxy)
    ;(capture?captures:samples).children.push(proxy)
  }
  function compile(camera){
    // Both passes write offscreen. Warm the linear output variant used
    // by the colour and depth pair for metering and reflections.
    renderer.setRenderTarget(target)
    if(samples.children.length>2)renderer.compile(samples,camera)
    if(captures.children.length)renderer.compile(captures,camera)
    renderer.setRenderTarget(null)
    samples.children.length=2
    captures.children.length=0
  }
  // A second region can contain hundreds of materials. Issue small
  // batches as they are discovered, then finish each new program once.
  function* prepareDistrict(camera,meshes){
    const initial=new Set(renderer.info.programs)
    for(const mesh of meshes){
      sample(mesh)
      if(samples.children.length+captures.children.length>=18){
        compile(camera)
        yield
      }
    }
    compile(camera)
    yield
    // Retiring a street can remove a program and swap the last one into
    // its slot between frames. Walk a snapshot and skip released handles.
    for(const program of renderer.info.programs.slice()){
      if(initial.has(program))continue
      // Uniform discovery can otherwise wait synchronously on the GPU.
      while(program.program&&!program.isReady())yield true
      if(!program.program)continue
      program.getUniforms()
      yield
    }
  }
  function prepare(camera,sun,warm){
    samples.fog=scene.fog
    samples.children.push(sun,scene.children.find(light=>light.isHemisphereLight))
    // Keep the single-shadow resolve out of the two-shadow High warmup.
    if(warm)sample(quad)
    scene.traverse(mesh=>{
      if(mesh.userData.walkers)actors.push(mesh)
      if(warm)sample(mesh)
    })
    if(warm)compile(camera)
  }
  // A switch down from High has never compiled the capture shaders.
  // Districts supply their own stream samples, including the static pages.
  function preparePerformance(camera){
    sample(quad)
    scene.traverse(mesh=>{
      const defines=mesh.material?.defines
      if(defines?.STATIC_RECORDS||defines?.PANE_GRID||defines?.TAPER)return
      sample(mesh)
    })
    compile(camera)
  }
  function* prepareVehicles(camera){
    const maps=new Set()
    for(let i=roots;i<scene.children.length;i++)scene.children[i].traverse(mesh=>{
      sample(mesh,true)
      const map=mesh.material?.map
      if(map?.isCanvasTexture&&map.image?.width)maps.add(map)
    })
    for(const map of maps)renderer.initTexture(map)
    compile(camera)
    // Three discovers uniforms on first use. Asking for a link log too
    // early can block input for seconds on a cold Metal shader cache.
    const programs=renderer.info.programs
    for(const program of programs){
      while(program.program&&!program.isReady()){
        yield new Promise(requestAnimationFrame)
        if(programs!==renderer.info.programs||renderer.getContext().isContextLost())return
      }
      if(program.program)program.getUniforms()
      yield
    }
  }
  function partition(cells,tiles,root,retain){
    const managed=new Set(),stands=new Set()
    function mark({mesh}){
      if(mesh.userData.plant)stands.add(mesh.parent.parent)
      for(let node=mesh;node&&!managed.has(node);node=node.parent)managed.add(node)
    }
    if(root===scene){
      tiles.forEach(mark)
      // Walkers enter the colour pass after animation. Keep the empty
      // outfit and vehicle batches out of the forward traversal entirely.
      for(const mesh of actors)mark({mesh})
    }
    for(const cell of cells.values())cell.items.forEach(mark)
    function collect(node){
      if(!managed.has(node))draws.push(node)
      else if(node.isLOD&&!stands.has(node)){
        // Keep the library and theatre under their distance switches.
        // Tree stands have already selected their level in visiblePlants.
        draws.push(node)
        rooms.push(node)
        node.traverse(child=>{if(child.isMesh)nested.add(child)})
      }else for(const child of node.children)collect(child)
    }
    // On High, a district can arrive partway through a cached view.
    // Insert its fixed objects before the selected streets, preserving
    // that selection until the next full visibility update.
    const selected=retain&&draws.length>fixed?draws.splice(fixed):null
    if(root===scene){
      for(const child of scene.children)if(!child.userData.districts)collect(child)
      draws.push(quad)
      glazing(cells,forward,quad)
      roots=scene.children.length
    }else{
      // Replace the empty district root with its managed contents.
      draws.length=fixed
      const placeholder=draws.indexOf(root)
      if(placeholder>=0)draws.splice(placeholder,1)
      root.children.forEach(collect)
    }
    fixed=draws.length
    if(selected)for(const mesh of selected)draws.push(mesh)
    forward.fog=scene.fog
  }
  function remove(nodes){
    function prune(list){
      let kept=0
      for(const mesh of list)if(!nodes.has(mesh))list[kept++]=mesh
      list.length=kept
    }
    draws.length=fixed
    prune(draws)
    prune(rooms)
    fixed=draws.length
  }
  function clear(){
    list.length=0
    draws.length=fixed
    trees.clear()
  }
  // Curved masonry carries its tint per vertex instead of per instance.
  function stone(mesh){
    const m=mesh.material
    return !mesh.isInstancedMesh&&m.isMeshLambertMaterial&&m.vertexColors&&mesh.receiveShadow
  }
  function include(mesh,stream,capture=true){
    if(mesh.userData.groundLevels&&!mesh.visible)return
    if(mesh.userData.plant){
      trees.add(mesh.parent.parent)
      return
    }
    if(nested.has(mesh))return
    if(capture&&(stream||stone(mesh))&&add(mesh))return
    draws.push(mesh)
  }
  function add(mesh){
    // Transparent panes need their own shading and ordered blending.
    if(!mesh.visible||mesh.material.map||mesh.material.transparent||tailored(mesh.material))return false
    list.push(mesh)
    return true
  }
  function isInterior(mesh){
    return mesh.isMesh&&mesh.receiveShadow&&mesh.material.defines?.AUDITORIUM&&
       mesh.material.isMeshLambertMaterial&&!mesh.material.transparent&&
       (mesh.instanceColor||mesh.material.vertexColors||mesh.material.map)
  }
  function interior(mesh){
    if(isInterior(mesh))list.push(mesh)
  }
  function appendDynamic(){
    for(const tree of trees)draws.push(tree)
    // Vehicles, weather and on-demand instance buffers are appended
    // to the scene after the static district survey.
    for(let i=roots;i<scene.children.length;i++)draws.push(scene.children[i])
  }
  const forwardPass={
    include(mesh){include(mesh,null,false)},
    // The workshop streams are already among the dynamic scene children.
    add(){},
    render(camera){
      const selected=draws.length
      appendDynamic()
      for(const actor of actors)if(actor.count)draws.push(actor)
      try{
        renderer.render(forward,camera)
      }finally{
        draws.length=selected
      }
    }
  }
  function render(camera){
    if(!list.length&&draws.length===fixed)return renderer.render(scene,camera)
    const count=list.length
    const selected=draws.length
    appendDynamic()
    for(const actor of actors)if(actor.count&&!add(actor))draws.push(actor)
    for(const room of rooms){
      room.update(camera)
      room.traverseVisible(interior)
    }
    for(let i=0;i<list.length;i++){
      const mesh=list[i]
      original[i]=mesh.material
      mesh.material=material(mesh)
    }
    const {width,height}=renderer.domElement
    const output=renderer.getRenderTarget()
    target.setSize(width,height)
    const m=camera.projectionMatrix.elements
    lens.set(1/m[0],1/m[5])
    try{
      renderer.setRenderTarget(target)
      renderer.render(batch,camera)
      renderer.setRenderTarget(output)
      // Let WebKit submit the surface pass while the CPU builds the
      // lighting and transparency draws. There is no readback or wait.
      renderer.getContext().flush()
      for(const mesh of list)mesh.visible=false
      quad.visible=true
      renderer.render(forward,camera)
    }finally{
      if(renderer.getRenderTarget()===target)renderer.setRenderTarget(output)
      for(let i=0;i<list.length;i++){
        list[i].material=original[i]
        list[i].visible=true
      }
      original.length=0
      list.length=count
      draws.length=selected
      quad.visible=false
    }
  }
  // High and Ultra allocate their own temporal targets. Free the four
  // half-float attachments and depth until a performance mode draws again.
  function release(){
    target.dispose()
  }
  return {prepare,preparePerformance,prepareVehicles,prepareDistrict,partition,remove,clear,include,add,render,release,forward:forwardPass}
}
