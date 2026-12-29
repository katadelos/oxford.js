import {channels,signedDistance,level} from './channelLevels.js'
import {bankMeshes} from './bankMesh.js'
import {bankMaterial} from './bankMaterial.js'
import {reachesV2} from '../landscape/v2/channel.js'
import {channelSurface,channelMargins} from '../landscape/v2/channelMesh.js'
import {axis,deckLevel} from '../survey/folly.js'
import {lockHead,lockMouth,lockWidth} from '../survey/iffley.js'
import {parkLakes} from '../survey/eynshamPark.js'
import {blenheimLake} from '../data/blenheimLake.js'
import {waterWalk,ditch} from '../survey/magdalenSurvey.js'
import {waterFragment} from './surface.js'
import {nearestBank,reaches,worcesterLake,lakeLevel,hinkseyLake,hinkseyLevel,coolingPond,pondLevel,
  minsterPond,minsterPondLevel,ducklingtonPond,ducklingtonPondLevel} from './valley.js'
import {ferryChannel,ferryLevel} from '../districts/east/marstonLevels.js'
import {streamLine} from '../survey/castleSurvey.js'
import {radii,water} from '../districts/west/castleMillPlan.js'
import {race,mouths} from '../districts/west/castleMillRace.js'
import * as T from 'three'
import {garden,basins,gardenBank,bridge,bridgeBearing,bridgeLength,deck} from '../survey/botanicSurvey.js'
import {gradeTerrainSteps,terrain,townTerrain} from '../landscape/terrain.js'
import {grid,world} from '../survey/southRoads.js'
// Raise the gravel circuit above the flood meadow without filling the
// river. Keep the inside drain shallow enough for the 4 m terrain grid.
function waterMeadow(x,z,h,bank){
  function distance(line){
    let best=36
    for(let i=1;i<line.length;i++){
      const [a,b]=line[i-1],[A,B]=line[i]
      if(x<Math.min(a,A)-6||x>Math.max(a,A)+6||z<Math.min(b,B)-6||z>Math.max(b,B)+6)continue
      const u=A-a,v=B-b,t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1)
      best=Math.min(best,(x-a-u*t)**2+(z-b-v*t)**2)
    }
    return Math.sqrt(best)
  }
  const shoulder=(1-T.MathUtils.smoothstep(distance(waterWalk),1,6))*T.MathUtils.smoothstep(bank,0,2.5)
  const drain=1-T.MathUtils.smoothstep(distance(ditch),0,4)
  return T.MathUtils.lerp(h,Math.max(h,level+1.31),shoulder)-.39*drain
}

export function* gradeSouth(){
  yield* gradeTerrainSteps(130,-140,1660,1500,(X,Z,h)=>{
    if((Z<68&&X<294)||X< -480)return h
    const [x,z]=grid(X,Z)
    if(x<130||x>1660||z< -140||z>1500)return h
    // Masonry follows stepped building platforms, not every dip in the DTM.
    function terrace(a,b,w,d,datum,turn){
      const u=(x-a)*Math.cos(turn)-(z-b)*Math.sin(turn)
      const v=(z-b)*Math.cos(turn)+(x-a)*Math.sin(turn)
      const dist=Math.max(Math.abs(u)-w/2,Math.abs(v)-d/2)
      if(dist<9)h=T.MathUtils.lerp(datum-64,h,T.MathUtils.smoothstep(dist,0,9))
    }
    if(x<875&&z<660){
      terrace(742.4,80.72,57.4,41.55,63.28,-.13963)
      terrace(796.44,87.99,44.38,22.48,62.67,-.13963)
      terrace(464,509,106,98,60.93,.092)
      terrace(547,526,68,68,60.8,.092)
      terrace(527,396,79,80,62,.12)
      terrace(559,594,107,24,57.86,.092)
      terrace(616,447,83,73,60.4,.12)
      terrace(621,360,56,99,61.2,.02)
      terrace(703,431,83,76,60,.22)
      terrace(751,438,66,66,59.85,.22)
    }
    // Set the New Building sill before cutting the millstream. The
    // masonry plinth retains the east end where the bank falls away.
    if(x>1080&&z<254)terrace(1150.09,198.07,96.7,13.4,57.5,-.454)
    if(z>455||x>950){
      const dist=signedDistance(x,z)
      if(dist<10){
        const bank=level+Math.min(1.35,dist*.195)
        // At a junction the landward slope of one arm must never fill
        // the other arm, already excavated by valleyBed.
        const graded=T.MathUtils.lerp(bank,h,T.MathUtils.smoothstep(dist,1,10))
        h=nearestBank(x,z,true) ? Math.min(h,graded) : graded
      }
      if(x>1136&&x<1545&&z>24&&z<385)h=waterMeadow(x,z,h,dist)
      if(z>885&&z<1040&&x>340&&x<500){
        const offset=Math.abs(x-axis(z))
        // The quay supplies the entire island surface. Submerge the
        // coarse grid even at the tip so grass cannot pierce the wall.
        if(z>952&&z<992&&x>=348&&x<492)h=Math.min(h,level-.82)
        if(z<925||z>995){
          const ramp=Math.max(offset-8,Math.abs(z-959)-42)
          h=T.MathUtils.lerp(deckLevel,h,T.MathUtils.smoothstep(ramp,0,21))
        }else if(offset<10)h=Math.min(h,level-.82)
      }
    }
    // Cut the bank below the masonry face and bring the lawn up behind
    // it. Stop short of the bridge ramp and taper out into the meadow.
    if(x>970&&x<1120&&z>394&&z<550){
      for(let i=1;i<gardenBank.length;i++){
        const [a,b]=gardenBank[i-1],[A,B]=gardenBank[i]
        if(z>B)continue
        const d=((a-x)*(B-b)+(z-b)*(A-a))/Math.hypot(A-a,B-b)
        if(Math.abs(d)<6){
          const cut=level-.62+2*T.MathUtils.smoothstep(d,-1.5,1.45)
          const weight=T.MathUtils.smoothstep(z,394,410)*(1-T.MathUtils.smoothstep(z,532,550))
          h=T.MathUtils.lerp(h,cut,weight*(1-T.MathUtils.smoothstep(Math.abs(d),3,6)))
        }
        break
      }
    }
    // OS college sheet and EA DTM (57.0–57.3 m). Retain the kitchen
    // yard on the west bank. The graded channel had cut into its sill.
    if(x>1114&&x<1153&&z>312&&z<358){
      const u=(x-1134.6)*.899+(z-334.5)*.438
      const v=(z-334.5)*.899-(x-1134.6)*.438
      const edge=Math.max(Math.abs(u)-7,Math.abs(v)-9.7)
      h=Math.max(h,T.MathUtils.lerp(-6.94,h,T.MathUtils.smoothstep(edge,0,4)))
    }
    // The surveyed road rises to each end of the eleven-arch bridge.
    // Keep the bed under the deck open to the two arms of the Cherwell.
    if(x>1050&&x<1260&&z>325&&z<520){
      for(const end of [0,bridgeLength]){
        const [a,b]=bridge(end,0),c=Math.cos(bridgeBearing),s=Math.sin(bridgeBearing)
        const along=((x-a)*c+(z-b)*s)*(end?1:-1),across=(z-b)*c-(x-a)*s
        // Support every corner of the 4 m cells under the end flags, even
        // where the abutment crosses a cell diagonally above the bank.
        // The garden walk runs parallel to the rising road, below its
        // south parapet. End the fill before the walk reaches the wall.
        const gardenSide=end===0&&across>0
        const shoulder=gardenSide?9.45:11.6
        const dist=Math.max((Math.abs(across)-shoulder)/5,(-along-4.1)/5,(along-7)/25)
        h=T.MathUtils.lerp(deck(end)-.004,h,T.MathUtils.smoothstep(dist,0,1))
      }
    }
    return h
  })
}

// Water is added after the land materials are bound. Keep it horizontal across
// both channels, with the banks providing the actual waterline.
export function river(scene,air){
  const clock={value:0}
  const material=new T.ShaderMaterial({
    uniforms:{clock,terrain,townTerrain,...air,...(import.meta.webgpu?{}:T.UniformsUtils.clone(T.UniformsLib.fog))},fog:true,side:T.DoubleSide,
    vertexColors:true,
    vertexShader:`
      varying vec2 current;
      varying vec3 profile;
      #include <fog_pars_vertex>
      varying vec3 p;
      void main(){
        current=uv;
        profile=color.rgb;
        p=(modelMatrix*vec4(position,1.)).xyz;
        vec4 mvPosition=viewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader:waterFragment
  })
  // Profiled and fixed water share the lock chamber material.
  const positions=[],indices=[]
  function surface(points,faces){
    const base=positions.length/3
    for(const value of points)positions.push(value)
    for(const index of faces)indices.push(base+index)
  }
  // The Botanic Garden pools sit on level masonry. Share sky, rain
  // and reflections with the river but never follow the channel datum.
  for(const {z,scale,datum} of basins){
    const [x,y]=world(...garden(0,z))
    for(const [r,h] of [[3.452,.353],[.785,1.316]]){
      const disk=[x,datum+h,y],faces=[]
      for(let i=0;i<56;i++){
        const t=i*Math.PI/28
        const [u,v]=world(...garden(r*scale*Math.cos(t),z+r*Math.sin(t)))
        disk.push(u,datum+h,v)
        faces.push(0,(i+1)%56+1,i+1)
      }
      surface(disk,faces)
    }
  }
  // Intersect successive bank offsets at each bend. Limit the extension at
  // acute turns so a tight mill race cannot project across the next bank.
  function ribbon(line,radius,height){
    const vertices=[],faces=[]
    const normals=line.slice(1).map(([x,z],i)=>{
      const dx=x-line[i][0],dz=z-line[i][1],length=Math.hypot(dx,dz)
      return [dz/length,-dx/length]
    })
    for(let i=0;i<line.length;i++){
      const [x,z]=line[i],r=radius(line[i],i)
      const [a,b]=normals[Math.max(0,i-1)],[c,d]=normals[Math.min(i,line.length-2)]
      const k=r/Math.max(.55,1+a*c+b*d)
      for(const side of [-1,1]){
        const [u,v]=world(x+side*k*(a+c),z+side*k*(b+d))
        vertices.push(u,height(z,x),v)
      }
      const n=2*i
      if(i)faces.push(n-2,n-1,n,n,n-1,n+1)
    }
    surface(vertices,faces)
  }
  for(const line of channels)ribbon(line,p=>p[2]*1.12+3,()=>level)
  // The plan ribbons diverge around the masonry island. Continue
  // the water plane under its vertical quay and both landings.
  surface([[347,950],[494,950],[494,993],[347,993]].flatMap(([a,b])=>{
    const [x,z]=world(a,b)
    return [x,level,z]
  }),[0,2,1,0,3,2])
  for(const reach of reachesV2)scene.add(channelSurface(reach,material))
  const sediment=bankMaterial(air)
  const margins=channelMargins(scene,reachesV2,sediment)
  const banks=bankMeshes(scene,sediment)
  // Carry the water a hand's breadth under the earthen toe. Even
  // where a bite falls between two stations it meets the wet step.
  for(const {points,width,level,chamber,sections} of reaches)if(!chamber&&!sections)
    ribbon(points,([x,z,w=width])=>w/2+(x>1100&&z> -490&&z<350?2.4:Math.min(.22,.041*w)),level)
  // At Iffley the surveyed cut ends obliquely under the west stage.
  // Cover the round end of the excavation right up to the Thames.
  const [fx,fz]=world(...lockMouth),radius=lockWidth/2+.22
  const inlet=[fx,lockHead,fz],fan=[]
  for(let i=0;i<24;i++){
    const t=i*Math.PI/12
    inlet.push(fx+radius*Math.cos(t),lockHead,fz+radius*Math.sin(t))
    fan.push(0,(i+1)%24+1,i+1)
  }
  surface(inlet,fan)
  ribbon(ferryChannel,p=>p[2],()=>ferryLevel)
  ribbon(streamLine,(_,i)=>radii[i],()=>water)
  // A second wetted opening beside St George's Tower. Its west seam
  // coincides with the bends of the main Castle Mill Stream ribbon.
  const spill=[],bankside=[]
  for(const [x,z,u,v,h] of race){
    const i=spill.length/3,[a,b]=world(x,z),[c,d]=world(u,v)
    spill.push(a,h,b,c,h,d)
    if(i)bankside.push(i-2,i-1,i,i,i-1,i+1)
  }
  for(const triangle of mouths){
    const i=spill.length/3
    for(const [x,z] of triangle){
      const [a,b]=world(x,z)
      spill.push(a,water,b)
    }
    bankside.push(i,i+1,i+2)
  }
  surface(spill,bankside)
  for(const [outline,y,islands=[]] of [[blenheimLake,12.88],[worcesterLake,lakeLevel],[hinkseyLake,hinkseyLevel],
    [coolingPond,pondLevel],[minsterPond,minsterPondLevel],[ducklingtonPond,ducklingtonPondLevel],
    ...parkLakes.map(({bank,level,islands})=>[bank,level,islands])]){
    const vectors=points=>points.map(([x,z])=>new T.Vector2(x,z))
    const triangles=T.ShapeUtils.triangulateShape(vectors(outline),islands.map(vectors))
    surface(outline.concat(...islands).flatMap(([x,z])=>{
      const [u,v]=world(x,z)
      return [u,y,v]
    }),triangles.flat())
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setIndex(indices)
  scene.add(new T.Mesh(geo,material))
  return {flow(t,eye){
    clock.value=t
    if(eye){
      margins(eye)
      banks(eye)
    }
  },material}
}
