import * as T from 'three'
import {profile} from '../engine/profile.js'

// Full precision record pages give each visible box a stable 16-bit address.
// Positive X, Y and Z quads occupy vertex groups 0, 2 and 4. The same
// face selection and camera jitter run in both passes. Raster replay
// retains perspective interpolation and derivatives across thin mouldings.
export const visibilityBuffer=!import.meta.webgpu&&import.meta.prebuilt&&!profile.compact&&new URLSearchParams(location.search).get('visibility')==='1'
const winners={value:null}

export function visibilityTarget(colour){
  const target=new T.WebGLRenderTarget(1,1,{
    format:T.RedIntegerFormat,type:T.UnsignedIntType,
    depthTexture:colour.depthTexture,minFilter:T.NearestFilter,magFilter:T.NearestFilter
  })
  winners.value=target.texture
  return target
}

export function identify(shader,page){
  shader.uniforms.visibilityPage={value:page.id??0}
  shader.uniforms.winners=winners
  shader.vertexShader=`
    uniform highp uint visibilityPage;
    flat out highp uint faceId;
  `+shader.vertexShader.replace('void main() {',`
    void main() {
    faceId=(visibilityPage<<18u)|(uint(gl_VertexID/8)<<16u)|(recordId&65535u);
  `)
  shader.fragmentShader=`
    #if NUM_DIR_LIGHT_SHADOWS == 2
      flat in highp uint faceId;
      uniform highp usampler2D winners;
    #endif
  `+shader.fragmentShader.replace('void main() {',`
    void main() {
    #if NUM_DIR_LIGHT_SHADOWS == 2
      if(texelFetch(winners,ivec2(gl_FragCoord.xy),0).r!=faceId)discard;
    #endif
  `)
}

export const writeVisibility=`
  flat in highp uint faceId;
  layout(location=0) out highp uint winner;
  void main(){winner=faceId;}
`
