import {maryStone as tone} from './maryStone.js'
import {Color} from 'three'
import {face} from '../../architecture/range.js'
import {vault,vaultRib} from '../../architecture/gothic/vaults.js'
import {revolve,samples} from '../../architecture/geometry/surfaces.js'
import {rosette} from '../../architecture/ornament/relief.js'

const stone=new Color(tone.dress),fillet=new Color(tone.edge)
const a=1.535,b=1.145,y=3.45,crest=y+a

// St Mary's High Street porch. The photograph shows grouped springers,
// a collar of cusps and a second tier spreading towards the crown. The
// reflected pattern between the four partial fans is reconstructed.
export function porchVault(f){
  f.part('vault',{kind:'vault',x:0,y:y+a/2,z:-1.385,width:2*a,height:a,depth:2*b})
  const bay=face(f,0,-1.385)
  function springer(x,h,z){
    // The rear and front rolls die into the impost before the ribs divide.
    revolve(bay,stone,[[h,.045],[h+.029,.069],[h+.052,.073],[h+.066,.064],
      [h+.114,.085],[h+.139,.106],[h+.156,.108],[h+.167,.085]],{
      x,z,steps:16,caps:true,creases:[2,3,5],range:185})
  }
  function fanPanel(point,normal){
    const lines=[[0,0],[.025,.26],[.085,.49],[.19,.59],[.28,.56],
      [.254,.69],[.294,.807],[.395,.91],[.5,1]]
    for(const [t,h,width] of [[.39,.158,.022],[.692,.241,.032]]){
      const path=[...lines,...lines.slice(0,-1).reverse().map(([u,v])=>[1-u,v])]
      vaultRib(bay,path.map(([u,v])=>point(u,t+v*h,.007)),fillet,width,normal(0,t),92)
    }
    // The head and the intermediate foil are drawn on the actual web.
    const foil=samples(20,t=>{
      const angle=t*2*Math.PI,r=.82+.18*Math.cos(4*angle)
      return point(.5+.402*r*Math.cos(angle),.624+.066*r*Math.sin(angle),.006)
    })
    vaultRib(bay,foil,stone,.019,normal(.902,.624),92)
  }
  // The solid flanks close the side lunettes, the front and back orders
  // share this arch radius. Leave the passage at its full clear width.
  const paths=[]
  for(const i of [-1,1]){
    paths.push([[0,i*b],[0,i*.543]],[[i*.586,0],[i*a,0]])
    for(const j of [-1,1])paths.push([[0,j*.543],[i*.193,j*.132],[i*.586,0]])
  }
  vault(bay,{style:'fan',width:2*a,depth:2*b,y,rise:a,fanRadii:[a,b],count:5,
    colour:tone.bed,trim:stone,ribWidth:.062,fanPanel,springer,paths,
    bosses:[[.586,0],[-.586,0],[0,.543],[0,-.543]]})
  revolve(bay,stone,[[crest-.094,.12],[crest-.071,.165],[crest-.041,.179],[crest,.161]],
    {steps:24,caps:true,range:185})
  rosette(bay,{y:crest-.093,ceiling:true,colour:fillet,size:.35,petals:8})
}
