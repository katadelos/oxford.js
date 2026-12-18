import * as T from 'three'
import {sunShadows} from './sun.js'
import {snowCover} from './snow.js'
import {glazing} from './glass.js'
import {valleyDraws} from './valley.js'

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
    vec2 uv=abs(outward.y)>.74?site.xz:vec2(dot(site.xz,normalize(vec2(axis.z,-axis.x)+vec2(.000001))),site.y);
    float f=0.;
    #ifdef FIXTURES
      f=vFixture;
    #endif
    #ifdef LEVEL
      float h=site.y-heightAt(site.xz);
    #else
      float h=clearance;
    #endif
    // Alpha selects sheltered wood and paintings, moving figures or
    // outdoor surfaces. Only the last group collects snow.
    #ifdef USE_MAP
      gl_FragColor=vec4(texture2D(map,vMapUv).rgb,-1.);
    #elif defined(AUDITORIUM)
      gl_FragColor=vec4(vColor,-1.);
    #elif defined(ACTOR)
      gl_FragColor=vec4(vColor,0.);
    #else
      gl_FragColor=vec4(vColor,1.);
    #endif
    basis=vec4(normal,f);
    faceData=vec4(outward,h);
    // Preserve linear depth beyond half precision. Compute derivatives
    // here, before neighbouring pixels can belong to a different wall.
    float z=vViewPosition.z;
    float coarse=unpackHalf2x16(packHalf2x16(vec2(z,0.))).x;
    footprint=vec4(fwidth(uv),coarse,z-coarse);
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
      footprint:{value:footprint},depth:{value:target.depthTexture},lens:{value:lens},roadMap:{value:atlas}})
    shader.vertexShader='void main(){gl_Position=vec4(position.xy,0.,1.);}'
    shader.fragmentShader=`
      #define USE_COLOR
      #define FIXTURES
      #define RESOLVE
      ${surface}
      uniform highp sampler2D paint,basis,faces,footprint,depth;
      uniform mat4 directionalShadowMatrix[1];
      uniform vec2 lens;
      uniform vec3 fogColor;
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
        float vFixture=axes.w;
        vec3 normal=normalize(axes.xyz);
        vec3 axis=inverseTransformDirection(normal,viewMatrix);
        vec3 outward=normalize(facet.xyz);
        DirectionalLightShadow sun=directionalLightShadows[0];
        vDirectionalShadowCoord[0]=directionalShadowMatrix[0]*vec4(site+axis*sun.shadowNormalBias,1.);
        ${relief}
        float incidence=max(0.,dot(normal,directionalLights[0].direction));
        vec3 direct=directionalLights[0].color*incidence;
        if(incidence>0.)direct*=sunlightAt();
        direct*=sunlightThroughCloud(site);
        vec3 sky=getHemisphereLightIrradiance(hemisphereLights[0],normal);
        vec3 outgoingLight=(direct+sky)*diffuseColor.rgb*RECIPROCAL_PI;
        ${finish}
        #include <colorspace_fragment>
        #include <fog_fragment>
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
  scene.add(quad)

  const materials=new Map(),batch=new T.Scene(),actors=[]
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
    output.onBeforeCompile=shader=>{
      source.onBeforeCompile(shader)
      shader.fragmentShader=source.defines?.LEVEL?terrainShader+capture:capture
    }
    materials.set(source,output)
    return output
  }
  // The colour list shares the original mesh transforms and GPU buffers.
  // Shadow refreshes and higher quality modes use the complete scene.
  const list=batch.children,original=[]
  // Reuse the street selection for the forward pass too. Reference the
  // same world matrices without moving objects out of the shadow scene.
  const forward=new T.Scene(),trees=new Set(),nested=new Set(),rooms=[]
  forward.matrixWorldAutoUpdate=false
  const draws=forward.children
  let fixed,roots,valley
  // Queue the lighting programs before indexing the districts. WebKit
  // can link them without drawing or uploading any of the textures.
  function prepare(camera,sun){
    const seen=new Set()
    forward.fog=scene.fog
    scene.traverse(mesh=>{
      if(mesh===sun||mesh.isHemisphereLight)draws.push(mesh)
      if(mesh.userData.walkers)actors.push(mesh)
      if(!mesh.isMesh||mesh.children.length)return
      const m=mesh.material
      if(seen.has(m)||!(m.isMeshLambertMaterial||m.isMeshPhongMaterial))return
      seen.add(m)
      if(isInterior(mesh)||!m.map&&!m.transparent&&(mesh.userData.walkers||
         mesh.userData.stream!==undefined||stone(mesh))){
        const sample=Object.create(mesh)
        sample.material=material(mesh)
        list.push(sample)
      }else draws.push(mesh)
    })
    renderer.compile(forward,camera)
    renderer.setRenderTarget(target)
    renderer.compile(batch,camera)
    renderer.setRenderTarget(null)
    list.length=draws.length=0
  }
  function partition(cells,tiles,root){
    const managed=new Set(),stands=new Set()
    function mark({mesh}){
      if(mesh.userData.plant)stands.add(mesh.parent.parent)
      for(let node=mesh;node&&!managed.has(node);node=node.parent)managed.add(node)
    }
    tiles.forEach(mark)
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
    if(root===scene){
      scene.children.forEach(collect)
      valley=valleyDraws(tiles)
      glazing(cells,forward,quad)
      roots=scene.children.length
    }else{
      // Replace the empty district root with its managed contents.
      draws.length=fixed
      draws.splice(draws.indexOf(root),1)
      root.children.forEach(collect)
    }
    fixed=draws.length
    forward.fog=scene.fog
  }
  function clear(){
    list.length=0
    draws.length=fixed
    trees.clear()
    valley.clear()
  }
  // Curved masonry carries its tint per vertex instead of per instance.
  function stone(mesh){
    const m=mesh.material
    return !mesh.isInstancedMesh&&m.isMeshLambertMaterial&&m.vertexColors&&mesh.receiveShadow
  }
  function include(mesh,stream){
    if(mesh.userData.groundLevels&&(!mesh.visible||valley.add(mesh,draws)))return
    if(mesh.userData.plant){
      trees.add(mesh.parent.parent)
      return
    }
    if(nested.has(mesh))return
    if((stream||stone(mesh))&&add(mesh))return
    draws.push(mesh)
  }
  function add(mesh){
    // Transparent panes need their own shading and ordered blending.
    if(!mesh.visible||mesh.material.map||mesh.material.transparent)return false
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
  function render(camera){
    if(!list.length)return renderer.render(scene,camera)
    const count=list.length
    const selected=draws.length
    for(const tree of trees)draws.push(tree)
    // Vehicles, weather and on-demand instance buffers are appended
    // to the scene after the static district survey.
    for(let i=roots;i<scene.children.length;i++)draws.push(scene.children[i])
    for(const actor of actors)if(actor.count)add(actor)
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
    target.setSize(width,height)
    const m=camera.projectionMatrix.elements
    lens.set(1/m[0],1/m[5])
    try{
      renderer.setRenderTarget(target)
      renderer.render(batch,camera)
      renderer.setRenderTarget(null)
      // Let WebKit submit the surface pass while the CPU builds the
      // lighting and transparency draws. There is no readback or wait.
      renderer.getContext().flush()
      for(const mesh of list)mesh.visible=false
      quad.visible=true
      renderer.render(forward,camera)
    }finally{
      if(renderer.getRenderTarget()===target)renderer.setRenderTarget(null)
      for(let i=0;i<list.length;i++){
        list[i].material=original[i]
        list[i].visible=true
      }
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
  return {prepare,partition,clear,include,add,render,release}
}
