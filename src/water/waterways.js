import {reachesV2} from '../landscape/v2/channel.js'
import {channelSurface,channelMargins} from '../landscape/v2/channelMesh.js'
import {axis,deckLevel} from '../survey/folly.js'
import {parkLakes} from '../survey/eynshamPark.js'
import {blenheimLake} from '../data/blenheimLake.js'
import {waterWalk,ditch} from '../survey/magdalenSurvey.js'
import {spatialIndex} from '../core/spatial.js'
import {auroraField} from '../lighting/skyFields.js'
import {nearestBank,reaches,worcesterLake,lakeLevel,hinkseyLake,hinkseyLevel,coolingPond,pondLevel,
  minsterPond,minsterPondLevel,ducklingtonPond,ducklingtonPondLevel} from './valley.js'
import {ferryChannel,ferryLevel} from '../districts/east/marstonFerry.js'
import {streamLine} from '../survey/castleSurvey.js'
import {radii,water} from '../districts/west/castleMillPlan.js'
import {race,mouths} from '../districts/west/castleMillRace.js'
import * as T from 'three'
import {garden,basins,gardenBank,cherwellNorth,cherwellHead,bridge,bridgeBearing,bridgeLength,deck} from '../survey/botanicSurvey.js'
import {gradeTerrainSteps,terrain,townTerrain,terrainShader} from '../landscape/terrain.js'
import {grid,world} from '../survey/southRoads.js'

// Plan centreline and half widths, checked against breaks of slope on the DTM.
// Traced between the two printed banks. Preserve the valley join and
// the two deck crossings at Folly Bridge. Widths are normal to the reach.
const isis=[[190,835,14],[224,841,16],[246,853,17],[268,873,17],[284,901,18],
  [301,934,19],[320,952,19],[344,957,15],[364,954,14],[397,946,16],
  [423,943,18],[436,942,19],[465,943,18],[483,955,16],[504,972,15],
  [536,993,15],[559,1016,19],[580,1051,23],[600,1070,24.5],
  [645,1106,25],[720,1167,26],[780,1211,26],[851,1269,27],[902,1320,27],[949,1379,27],[986,1430,26.5],[1016,1490,23]]
const back=[[296,926,11],[315,957,15],[343,979,13],[363,990,13],
  [391,998,13],[416,992,9],[440,989,7],[479,990,9],[507,994,11],[534,1003,15],[557,1020,16]]
const cherwell=[[1182,-108,6],[1189,-82,6],[1191,-57,6],[1188,-21,6],[1187,4,5],[1189,23,5.6],[1191,36,5.6],[1189,47,5.4],[1187,58,5.3],[1185,68,5.1],...cherwellNorth,[949,617,7],[914,688,7],[920,714,6],[965,728,8],[973,757,8],[966,815,8],[979,863,8],[1022,953,10],[1063,1014,12],[1078,1087,12],[1067,1138,11],[1030,1170,9],[981,1194,10],[939,1170,9],[900,1188,10],[828,1170,10],[776,1151,10],[749,1168,12]]
const branch=[[1067,1138,9],[1094,1162,10],[1111,1206,10],[1129,1260,10]]
export const millStream=[[466,624,2],[474,636,2],[490,663,2],[510,690,2],[517,709,2],
  [516,723,2],[505,752,2],[490,796,2],[488,824,2.5],[495,858,2],
  [501,885,2],[499,898,2],[489,927,2.5],[490,941,3],[498,957,3]]
export const channels=[isis,back,cherwell,branch,millStream,...cherwellHead]
// The bank grades reach ten metres past the waterline, plus the
// irregular shoreline and the change of width between survey points.
const banks=spatialIndex(64)
for(const line of channels)for(let i=1;i<line.length;i++){
  const [a,b,r]=line[i-1],[c,d,R]=line[i],u=c-a,v=d-b
  const pad=Math.max(r,R)+12
  banks.add({a,b,r,u,v,dr:R-r,length2:u*u+v*v},
    Math.min(a,c)-pad,Math.min(b,d)-pad,Math.max(a,c)+pad,Math.max(b,d)+pad)
}
export function signedDistance(x,z){
  const nearby=banks.at(x,z)
  if(!nearby)return 100
  let best=100
  for(const {a,b,r,u,v,dr,length2} of nearby){
    const t=T.MathUtils.clamp(((x-a)*u+(z-b)*v)/length2,0,1)
    best=Math.min(best,Math.hypot(x-a-u*t,z-b-v*t)-r-t*dr)
  }
  const ripple=.53*Math.sin(x*.29+z*.33)+.41*Math.cos(z*.57-x*.14)+.66*Math.sin(.13*x+.2*z)
  return best+ripple*(x>1100&&z<400 ? .46 : 1)
}
export function inChannel(x,z){
  return signedDistance(x,z)<.25
}
export const level=54.86-64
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
    uniforms:{clock,terrain,townTerrain,...air,...T.UniformsUtils.clone(T.UniformsLib.fog)},fog:true,side:T.DoubleSide,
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
    fragmentShader:`varying vec3 p,profile;varying vec2 current;uniform float clock,wetness,sunlight,dusk,night,haze;
    uniform vec3 skyLight,sunDir,sunColor;
    uniform vec4 flash;
    ${terrainShader}
    ${auroraField}
    #include <fog_pars_fragment>
    void main(){
      vec3 v=cameraPosition-p;float dist=length(v);v/=dist;
      vec2 q=p.xz;
      if(profile.b<0.)q-=current*(.26*sin(clock*.72));
      float s=q.x*.79+q.y*.61,t=q.y*.79-q.x*.61;
      s+=.16*sin(1.9*t+.38*s)+.14*sin(t*3.1-s*1.4)+.25*sin(1.6*s-.7*t);
      float advection=profile.b<0.?dot(current,vec2(4.74,3.66))+.89*dot(current,vec2(-.61,.79)):2.;
      float a=sin(s*6.+t*.89-clock*advection+sin(t*5.))+.6*sin(s*21.-t*3.-clock*3.4)+.45*sin(17.*t+s*37.-clock*4.);
      a+=wetness*.62*sin(56.*s+clock*9.)*sin(81.*t-clock*14.);
      // Depth gives both arms the same colour at a confluence, including
      // where the water meshes overlap beneath the banks.
      float shore=0.;
      if(dist<200.){
        float depth=profile.b<0.?profile.r:p.y-heightAt(p.xz);
        shore=(1.-smoothstep(.04,.83,depth))*(1.-smoothstep(90.,200.,dist));
      }
      a*=1.-.42*shore;
      vec3 n=normalize(vec3(.038*a,1.,.04*sin(t*3.+s*13.-clock*2.)));
      vec3 r=reflect(-v,n);
      float horizon=smoothstep(.04,.45,r.y+.07*sin(16.*r.x)+.08*sin(9.*r.z));
      vec3 c=mix(vec3(.065,.106,.077),skyLight,horizon);
      c=mix(vec3(.04,.088,.067),c,.32+.65*pow(1.-abs(v.y),3.));
      c=mix(c,vec3(.036,.073,.034)+c*.34,shore*(.53+.12*sin(s*.52+t)));
      c*=1.-.68*dusk-.18*wetness;
      if(aurora>.5 && horizon>0.)c+=northernLights(r)*horizon*(1.-haze)*(.81-.53*abs(v.y));
      if(flash.w>0.){
        vec3 delta=r-normalize(flash.xyz-p);
        c+=vec3(.52,.68,1.)*flash.w/(1.+65.*dot(delta,delta));
      }
      c+=sunColor*sunlight*pow(max(0.,dot(r,sunDir)),160.)+.007*a;
      gl_FragColor=vec4((1.-.64*night)*mix(c,vec3(.045,.094,.081)*(1.-.7*dusk),smoothstep(200.,750.,dist)),1.);
      #include <colorspace_fragment>
      #include <fog_fragment>
    }`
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
  const margins=channelMargins(scene,reachesV2)
  for(const {points,width,level,chamber,sections} of reaches)if(!chamber&&!sections)ribbon(points,([x,z,w=width])=>w/2+(x>1100&&z> -490&&z<350?2.4:0),level)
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
    if(eye)margins(eye)
  },material}
}
