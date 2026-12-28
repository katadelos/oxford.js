import * as T from 'three'
import {scanShader} from '../lighting/surfaceDetail.js'

// Water-relative height and degree of sorting follow the cross section,
// even on a falling reach. A negative sorting value denotes a towpath.
export function bankMaterial(air){
  const material=new T.MeshLambertMaterial({vertexColors:true})
  material.defines={RIPARIAN:1}
  material.onBeforeCompile=shader=>{
    shader.uniforms.mineral=air.mineral
    shader.uniforms.rainWater=air.wetness
    const varying='varying vec2 beach; varying vec3 reach;\n'
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      beach=uv;
      reach=(modelMatrix*vec4(position,1.)).xyz;
    `)
    shader.fragmentShader=varying+scanShader+'uniform float rainWater;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        // Carry the bed up the cut face. Hold the damp line at the local
        // water level, higher in fine sediment than on free-draining shingle.
        vec2 bed=reach.xz;
        vec3 reachX=dFdx(reach),reachY=dFdy(reach);
        vec2 bx=reachX.xz,by=reachY.xz;
        vec2 widthM=abs(bx)+abs(by);
        float scour=surfaceSample(bed*.109,widthM*.109).g;
        float tread=smoothstep(.07,.86,-beach.y+.37*scour);
        float shingle=smoothstep(.14,.76,beach.y+.55*scour);
        float lip=beach.x+.071*scour;
        float silt=(1.-shingle)*(1.-smoothstep(.025,.18,lip));
        // Hooves and barrows pack the centre and squeeze the coarser
        // fraction out against the raised shoulders of a tow or mill walk.
        float ridge=4.*tread*(1.-tread);
        float stones=max(shingle,.44*tread+.69*ridge);
        vec4 cut=cutGrad(bed,bx,by,layerSoil);
        vec4 skin=finishSample(bed,widthM,layerSoil);
        if(silt>0.){
          cut=mix(cut,cutGrad(bed,bx,by,layerSediment),silt);
          skin=mix(skin,finishSample(bed,widthM,layerSediment),silt);
        }
        if(stones>0.){
          vec4 grit=cutGrad(bed,bx,by,layerGravel);
          stones=smoothstep(.04,.94,stones+.34*grit.g-.19*cut.g);
          cut=mix(cut,grit,stones);
          skin=mix(skin,finishSample(bed,widthM,layerGravel),stones);
        }
        // The survey supplies the turf/loam blend in the bank colour.
        // Let the turf break up along the exposed edge of a sod.
        float sod=smoothstep(-.036,.016,diffuseColor.g-diffuseColor.r+.045*cut.g)
          *smoothstep(.079,.219,lip)*(1.-tread);
        if(sod>0.){
          cut=mix(cut,cutGrad(bed,bx,by,layerTurf),sod);
          skin=mix(skin,finishSample(bed,widthM,layerTurf),sod);
        }
        // A single oblique projection stretches into stripes on the
        // matching slope. Expose the vertical cut through the soil there.
        vec3 bankSlope=vec3(cut.b,0.,cut.a);
        vec3 bankAxis=inverseTransformDirection(vNormal,viewMatrix);
        float steep=1.-smoothstep(.37,.94,abs(bankAxis.y));
        if(steep>0.){
          vec2 side=bankAxis.xz*bankAxis.xz;
          side*=steep/(side.x+side.y);
          vec4 east=cutGrad(reach.zy,reachX.zy,reachY.zy,layerSoil);
          vec4 south=cutGrad(reach.xy,reachX.xy,reachY.xy,layerSoil);
          cut.rg=cut.rg*(1.-steep)+east.rg*side.x+south.rg*side.y;
          skin.rgb*=1.-steep;
          bankSlope=bankSlope*(1.-steep)+vec3(0.,east.a,east.b)*side.x+vec3(south.b,south.a,0.)*side.y;
        }
        lip+=.029*cut.g;
        float damp=1.-smoothstep(.018,.29-.17*stones,lip);
        float mark=(1.-smoothstep(.004,.039,abs(lip-.116)))*(1.-.72*stones);
        float pocket=smoothstep(.05,.34,-cut.g)*(1.-.53*tread);
        float pack=.12*ridge-.067*tread-.23*pocket;
        diffuseColor.rgb*=max(vec3(.31),1.+(1.06+.24*ridge)*(cut.r+skin.rgb)+.32*scour+pack);
        diffuseColor.rgb*=1.-vec3(.36,.35,.28)*damp-vec3(.12,.075,.15)*mark
          -vec3(.11,.085,.062)*silt-.23*rainWater*(1.-damp);
      `).replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 slope=mat3(viewMatrix)*bankSlope;
        normal=normalize(normal-(slope-normal*dot(normal,slope))*(.87-.43*tread-.24*damp));
      `)
  }
  return material
}
