import * as T from 'three'
import {banburyNorth} from '../../survey/manorRoads.js'
import {banburyExtension} from '../../survey/summertown.js'
import {woodstock} from '../../survey/gilesSurvey.js'
import {woodstockNorth} from './summertownWest.js'
import {profiledStreet} from '../../survey/streetProfile.js'
import {world} from '../../survey/southRoads.js'
import {site} from '../../core/site.js'
import {tree,broadleaf} from '../../landscape/trees.js'
import {path,parcel,lawn} from '../../landscape/cover.js'
import {lamp} from '../central/pavement.js'
import {run,face,shell,pitch,sash,opening,arch,door,stack,trim,slate,oak,sides,pi} from '../central/highSouthStone.js'

// Southern approach, 1914. NLS OS 25-inch, Summertown inset, SP 506–511
// 082–087. The 1876 town plan stops south of Staverton. Dotted kerbs
// traced separately from the garden fences. Interpolate through lettering,
// along the curve by the lodge and past the last houses on the ferry road.
const staverton=profiledStreet([
  [-288.7,-1715,9.1,2.4,2.6],[-268,-1726,8.1,2.6,2.7],[-246,-1736.6,8.9,2.6,2.8],
  [-232,-1743.6,9,2.8,2.7],[-223,-1749.1,8.9,2.7,2.7],[-216,-1755.9,8.7,2.6,2.7],
  [-211,-1764.5,8.4,2.6,2.7],[-207.6,-1776,8.4,2.6,2.7],[-204,-1791,8.4,2.6,2.5],
  [-201.5,-1803,8.2,2.4,2.4],[-198.6,-1816,8.2,2.4,2.4],[-194.5,-1826,8.3,2.6,2.6],
  [-188.8,-1834,8.6,2.6,2.6],[-183,-1840,8.6,2.5,2.6],[-171,-1849,8.8,2.6,2.7],
  [-160,-1854.1,8.9,2.7,2.7],[-132,-1862.1,8.9,2.7,2.7],[-112,-1869.7,8.8,2.7,2.6],
  [-93,-1877,8.7,2.9,2.6],[-69,-1886,8.6,2.9,2.4],[-43,-1894,9.1,2.8,2.4]
],false)
const lathbury=profiledStreet([
  [-330,-1906.5,9.1,2,2.1],[-313,-1909.4,9,2,2.1],[-293,-1916,9,2,2],
  [-270,-1924.3,9,2,1.9],[-245,-1933.4,9.1,2,1.9],[-232,-1940.6,9,2,2],
  [-214,-1955,8.7,2,2],[-188,-1974.5,8.9,2,1.9],[-165,-1987.2,9.1,2.1,2],
  [-141,-1997.5,9,1.9,1.9],[-114,-2005.6,9,2,2.1],[-90,-2012,9,2,2],[-69,-2015,9.4,2,2]
],false)
const moreton=profiledStreet([
  [-338,-2015,9.4,2.1,2.1],[-305,-2029.5,9,1.9,2],[-278,-2040.5,9.2,1.8,2],
  [-253,-2050.5,9,1.8,2],[-229,-2060.5,8.8,2,2],[-204,-2070.8,8.5,1.8,2],
  [-179,-2082.3,8.5,1.8,2],[-151,-2097.5,8.7,2,2],[-139,-2101.8,9,2,2],
  [-122,-2104.5,9,2,2],[-90.5,-2106,9.3,2.1,2.1]
],false)
const beechCroft=profiledStreet([
  [-369,-2128,5.8,1.8,1.8],[-349,-2134.9,5.6,1.7,1.6],[-304,-2147.5,5.6,1.8,1.6],
  [-260,-2159.9,5.5,1.7,1.6],[-223,-2170,5.3,1.9,1.8],[-175,-2183.5,5.3,1.9,1.8],
  [-139,-2193,5.3,1.8,1.8],[-113,-2199,5.7,1.8,1.9]
],false)
const ferry=profiledStreet([
  [-97,-2141,8,2,2],[-74,-2146.4,7.9,2,2],[-43,-2160.6,7.9,2,2],
  [-12,-2174.9,8,2,2],[20,-2189.6,8.1,2,2],[54,-2205,7.5,2.4,2],
  [74,-2215,6.3,1.8,1.6],[88,-2221,5.9,1.6,1.5],[120,-2228,5.5,1.6,1.6],
  [157,-2234,5.26,1.2,1.2]
],false)

export const southRoads=[staverton,lathbury,moreton,beechCroft,ferry]
export const southViews=[
  ['Staverton Road',-213.8,-1759.8,18,1.7,6],
  ['Lathbury Road',-205,-1962,66,1.7,7],
  ['Moreton Road',-299,-2032,63,1.7,6],
  ['Beech Croft Road',-277,-2155,68,1.7,8],
  ['Victoria Hall',-355,-2115,74,1.7,5],
  ['Marston Ferry Road',-76,-2145.7,71,1.7,6],
  ['Somerville House',-12,-2082,52,1.7,8],
  ['Staverton from above',-196,-1657,4,160,-47]
]

const clay='#844535',red='#a2523e',russet='#944635',stock='#bea076',cream='#dfd4b9',render='#c3b28e'
const gates=['#4e3328','#394939','#58403b','#2c4146']

// Low paling fences on the party line, hedge banks at the longer
// boundaries. The OS records the divisions but not their materials.
function divide(a,b,hedge){
  const p=run(...a,...b),w=p.w
  if(w<.5)return
  if(hedge){
    const h=1.03+.043*(Math.round(w)%7)
    p.box(0,h/2-.28,0,w,h+.56,.59,'#49592e')
    p.ball(0,h-.07,0,w*.49,.29,.334,'#536534')
    p.obstacle(0,0,w,.57)
  }else{
    p.box(0,.29,0,w,1.26,.092,'#785c41')
    p.box(0,.93,0,w,.093,.152,'#927457')
    const n=Math.ceil(w/2.81)
    for(let j=0;j<=n;j++)p.box(w*(j/n-.5),.39,0,.127,1.39,.164,'#644e39')
    p.obstacle(0,0,w,.114)
  }
}

// Project the gate, not the masonry. The Lathbury pairs turn at different
// angles from their boundary walls. Keep a gap at each path to the door.
function forecourt(g,f,[line,width,,sections],entrances,c,key){
  const [x,z]=f.point(0,0)
  let near=Infinity,gate
  for(let i=1;i<line.length;i++){
    const [a,b]=line[i-1],dx=line[i][0]-a,dz=line[i][1]-b
    const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    const X=a+t*dx,Z=b+t*dz,d=Math.hypot(x-X,z-Z)
    if(d>=near)continue
    near=d
    const left=dx*(z-Z)<dz*(x-X)
    const edge=s=>s.width/2+(left?s.left:s.right)
    const offset=sections?(1-t)*edge(sections[i-1])+t*edge(sections[i]):width*.69+.19
    // Allow the inner footway to sweep past both ends of a long wall.
    const setback=!left&&f.w>17&&(line===staverton[0]||line===lathbury[0])?1.83:.64
    const r=(left?-1:1)*(offset+setback)/Math.hypot(dx,dz)
    gate=site(0,0,X-dz*r,Z+dx*r,Math.atan2(dz,dx)+(left?0:pi))
  }
  const half=f.w/2+.25
  parcel([gate.point(-half,0),gate.point(half,0),f.point(half,0),f.point(-half,0)],lawn)
  function section(a,b){
    if(b-a<.18)return
    const x=(a+b)/2,w=b-a
    gate.box(x,.06,0,w,.98,.31,c)
    gate.box(x,.57,0,w+.04,.13,.36,trim)
    gate.obstacle(x,0,w,.33)
    if(w>2){
      gate.box(x,.71,-.46,w-.05,.95,.74,'#455331')
      gate.ball(x,1.11,-.46,w/2,.32,.381,'#53633d')
    }
  }
  let start=-half
  for(const x of entrances){
    section(start,x-1)
    for(const k of sides){
      const u=x+k*1.03
      gate.box(u,.44,0,.377,1.76,.39,c)
      gate.box(u,1.35,0,.47,.123,.47,trim)
      gate.obstacle(u,0,.39,.39)
    }
    path([gate.point(x,.54),f.point(x,.3)],1.36)
    start=x+1
  }
  section(start,half)
  // Keep both stems and low shrubs to the lawn side of each gate.
  const close=line===beechCroft[0],widthPerHouse=f.w/entrances.length
  function lawnPoint(x,t){
    const a=gate.point(x,0),b=f.point(x,0)
    return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]
  }
  if(entrances.length===2)divide(gate.point(0,0),f.point(0,.1),!close&&key%3!==1)
  if(!close)for(const k of sides){
    const end=k*half
    divide(gate.point(end,0),f.point(end,.28),k===1)
  }
  for(let i=0;i<entrances.length;i++){
    const x=(i-(entrances.length-1)/2)*widthPerHouse
    const side=entrances[i]<x?1:-1
    const deep=near-(line===banburyExtension[0]||line===woodstockNorth[0]?9:7)
    const at=x+side*widthPerHouse*.272
    if(!close&&deep>5.5&&(key+i)%5!==1){
      const h=Math.min(4.91+(key+7*i)%6,deep*.81)
      broadleaf(g,...world(...lawnPoint(at,.39+(key%3)*.07)),h,h>7.5)
    }
    if(close&&key%3===0)continue
    const pos=lawnPoint(at,close?.48:.22),shrub=site(0,0,...pos)
    shrub.ball(0,.49,0,.73,.84,.69,'#40512b')
    shrub.ball(.59,.31,.17,.61,.65,.52,'#728043')
  }
}

function hip(f,w,d,y,r,c){
  const x=w/2+.18,z=d/2+.18,l=Math.max(.16,x-z)
  const a=[-x,y,z],b=[x,y,z],p=[x,y,-z],q=[-x,y,-z],L=[-l,y+r,0],R=[l,y+r,0]
  const shape=new T.BufferGeometry()
  shape.setAttribute('position',new T.Float32BufferAttribute([a,b,R,a,R,L,b,p,R,p,q,L,p,L,R,q,a,L].flat(),3))
  shape.computeVertexNormals()
  const roof=new T.Mesh(shape,new T.MeshLambertMaterial({color:c}))
  roof.castShadow=roof.receiveShadow=true
  f.add(roof)
  f.beam(...L,...R,.162,c)
  for(const v of [a,b,p,q])f.beam(...v,...(v[0]<0?L:R),.105,c)
}

function hipHouse(f,d,h,r,c,roof){
  f.box(0,h/2-.67,-d/2,f.w,h+1.34,d,c)
  f.block(0,-d/2,f.w,d)
  f.box(0,h-.1,-d/2,f.w+.28,.21,d+.29,trim)
  hip(face(f,0,-d/2),f.w,d,h,r,roof)
  return face(f,0,-d,pi)
}

// Oxford City Council North Oxford appraisal pp.45–46 figs.39–40
// and map 15. Stepped pairs, red tile, projecting gabled bays, with
// close timbering and roughcast on Lathbury. EA 1 m DSM less DTM and
// Earth plan / obliques at -171,-1820, -211,-2010 and -211,-2165.
// The OS widths, depth and party lines govern each pair. Upper lights,
// trims, gate positions and incomplete rear wings are inferred.
function bow(f,x,w,h,r,c,tile,timber,roofDepth){
  const front=face(f,x,1.12),top=roofDepth?h:3.25
  front.box(0,top/2-.35,-.59,w,top+.7,1.18,c)
  front.block(0,-.56,w,1.12)
  for(const y of roofDepth?[1.82,4.91]:[1.82]){
    opening(front,0,y,w-.53,1.71,3)
    for(const k of sides)opening(face(front,k*w/2,-.55,k*pi/2),0,y,.574,1.61,1)
  }
  front.box(0,3.16,-.54,w+.22,.14,1.34,trim)
  if(!roofDepth){
    front.box(0,3.49,-.54,w+.41,.156,1.57,tile,0,0,.36)
    opening(f,x,4.96,w-.76,1.57,2)
    return
  }
  front.box(0,h-.1,-.56,w+.18,.21,1.38,trim)
  const gable=face(front,0,.14),span=1.26+roofDepth/2
  pitch(face(gable,0,-span/2,pi/2),0,h,0,span,w+.32,r,tile,timber?cream:c)
  for(const k of sides){
    gable.beam(k*(w/2+.18),h,.11,0,h+r,.11,.158,timber?oak:trim)
    if(timber)gable.beam(k*w*.395,h,.059,k*w*.189,h+r*.54,.059,.133,oak)
  }
  if(timber){
    gable.box(0,h+.088,.07,w+.27,.179,.137,oak)
    gable.box(0,h+r/2,.06,.123,r,.127,oak)
  }
  if(r>2.4)opening(face(gable,0,.141),0,h+.84,Math.min(w*.45,1.62),1.16,2)
  gable.cyl(0,h+r+.11,0,.035,.07,.58,oak,6)
}

// Front corners, body depth, ridge, rear return, number of houses,
// wall and (where legible) the side of the return on a detached house.
function houses(g,road,plots){
  const narrow=road===beechCroft,hipped=road===moreton||road===ferry
  for(const [a,b,A,B,d,ridge,wing,n=1,c=red,hand] of plots){
    const f=run(a,b,A,B),w=f.w/n,key=Math.abs(Math.round(a+3*b))
    const tile=narrow||c===stock?slate:clay
    const h=Math.min(ridge-2.65,Math.max(6.12,ridge-(narrow?3.06:3.52))),rise=ridge-h
    const back=(hipped?hipHouse:shell)(f,d,h,rise,c,tile)
    const entries=[]
    for(let i=0;i<n;i++){
      const k=n===1?(hand??(key%2?1:-1)):i?1:-1,x=(i-(n-1)/2)*w
      const wide=w>9.5,entry=x-k*w*(wide?.04:.28),bay=x+k*w*(wide?.288:.16)
      const timber=road===lathbury||c===cream||road===staverton&&key%3===1
      const full=narrow?key%4!==2:!hipped||key%3===1
      entries.push(entry)
      bow(f,bay,Math.min(w*.45,3.78),h,rise*.93,c,tile,timber,full?d:0)
      const paint=gates[(key+i)%gates.length]
      door(f,entry,1.07,2.41,paint)
      sash(f,entry,4.97,1.02,1.57,2)
      if(narrow){
        arch(f,entry,2.45,.74,.5,.18,.166,russet)
        for(const k of sides)f.box(entry+k*.74,1.13,.166,.186,2.63,.19,trim)
      }else{
        for(const j of sides){
          f.box(entry+j*.919,1.22,.96,.14,2.91,.14,oak)
          f.beam(entry+j*.919,2.16,.96,entry+j*.43,2.72,.96,.102,oak)
        }
        f.box(entry,2.88,.63,2.14,.154,1.69,tile,0,0,.33)
      }
      if(wide)for(const y of [1.88,5.04])sash(f,x-k*w*.317,y,1.66,1.82,3)
      for(const y of [1.75,4.76])sash(back,-entry,y,1.17,1.52,2)
      if(wing){
        const extension=face(back,-bay,wing),eave=Math.min(5.83,h-.48)
        const span=Math.min(4.15,w*.55)
        extension.box(0,eave/2-.61,-wing/2,span,eave+1.22,wing,c)
        extension.block(0,-wing/2,span,wing)
        pitch(face(extension,0,-wing/2,pi/2),0,eave,0,wing,span,span*.42,tile,c)
        for(const y of [1.65,4.42])sash(extension,0,y,1.14,1.38,2)
        sash(face(extension,-k*span/2,-wing*.54,-k*pi/2),0,1.72,1.02,1.36,2)
      }else{
        for(const y of [1.77,4.86])sash(back,-bay,y,1.2,1.55)
        if(wide)for(const y of [1.77,4.86])sash(back,-x+k*w*.318,y,1.43,1.61)
      }
    }
    if(narrow)for(const y of [.68,3.32,h-.57])f.box(0,y,.033,f.w,.128,.163,trim)
    for(const k of sides){
      const end=face(f,k*f.w/2,-d/2,k*pi/2)
      for(const y of [1.86,4.9])sash(end,k*d*.226,y,1.085,1.528,2)
      if(!hipped){
        sash(end,0,h+.957,1.08,1.21,2)
        for(const j of sides)end.beam(j*(d/2+.12),h-.04,.05,0,h+rise+.03,.05,.155,trim)
        if(road===lathbury||road===staverton){
          end.box(0,h-.12,.023,d,.18,.17,trim)
          for(const j of sides){
            end.box(j*d*.152,h+.173*rise,.082,.132,rise*.36,.14,oak)
            end.beam(j*d*.36,h,.061,j*d*.152,h+.36*rise,.061,.14,oak)
          }
        }
      }
      if(!narrow){
        end.cyl(-k*(d/2-.207),h/2,.109,.071,.071,h+.22,'#473934',6)
        for(const y of [1.79,4.91]){
          sash(end,-k*d*.223,y,1.03,1.42,2)
          end.box(0,y+.93,.033,d,.137,.133,c===cream?stock:russet)
        }
      }
      if(!narrow)stack(f,k*f.w*(hipped?.216:.387),ridge-.4,-d/2,3,russet)
      if(road===lathbury&&c===cream){
        const x=k*(f.w/2-.27)
        f.box(x,1.71,.42,.66,4.78,.89,cream)
        f.box(x,4.24,.36,.74,.22,1.27,clay,0,0,.54)
        f.obstacle(x,.42,.66,.89)
      }
    }
    if(narrow)stack(f,0,ridge-.41,-d/2,4,russet)
    forecourt(g,f,road,entries,narrow?russet:red,key)
    const garden=narrow?15:road===lathbury?14:17
    parcel([f.point(-f.w/2,-d),f.point(f.w/2,-d),f.point(f.w/2,-d-garden),f.point(-f.w/2,-d-garden)],lawn)
    if(n===2){
      divide(f.point(0,-d),f.point(0,-d-garden),false)
      if(narrow)divide(f.point(-w,-d),f.point(-w,-d-garden),false)
    }
    if(!narrow)for(const k of sides)
      divide(f.point(k*(f.w*.5+.2),-d),f.point(k*(f.w*.5+.2),-d-garden),k<0)
    if(!narrow||key%3!==0)tree(g,...world(...f.point(f.w*.23,-d-garden+1.9)),5.5+key%5)
    if(!narrow&&key%4!==1)broadleaf(g,...world(...f.point(-f.w*.29,-d-Math.max(wing+2,garden*.68))),4+key%4)
  }
}

// S-bend. Leave the open plots at the Woodstock end and between the
// rear gardens on the south. Omit college buildings and later infill.
function gardenSuburb(g){
  houses(g,staverton,[
    [-232.9,-1773.9,-225.7,-1780.1,8.1,9.57,4.51,1,russet,1],
    [-227.5,-1790.3,-220.7,-1797,8.7,9.85,5.23,1,cream,1],
    [-222.2,-1810.5,-216.5,-1816.5,9.2,9.71,7.29,1,red,1],
    [-216.9,-1825.4,-211.9,-1834.1,9.6,9.96,4.27,1,russet,1],
    [-210,-1841,-197,-1849.9,9.2,10.27,5.99,2],
    [-195.2,-1854.3,-179.7,-1864.7,9.7,10.94,5.24,2,russet],
    [-175.4,-1868.7,-161.8,-1874.2,10.54,11.01,4.67,2],
    [-154.7,-1875.2,-139.8,-1879.9,10.2,10.43,6.18,2],
    [-130.4,-1884.8,-114.3,-1890.9,10.1,10.96,7.21,2,russet],
    [-104,-1846.5,-127.4,-1841.9,9.3,10.72,3.28,2],
    [-132.9,-1839.5,-153.3,-1834.5,11.84,11.19,3.64,2,russet],
    [-166.2,-1824.1,-180.9,-1811.5,11.28,10.86,2.29,2],
    [-183.2,-1794.7,-186.9,-1774.5,13.6,9.21,0,2],
    [-190.1,-1765.7,-193.9,-1757.9,10.1,9.5,9.73,1,render,-1],
    [-195,-1756.7,-199,-1749,9.77,9.52,8.31,1,render,-1],
    [-196.8,-1742.5,-205.2,-1733.9,10.05,9.3,0,1,russet],
    [-211.7,-1731.9,-219.6,-1725.6,8.7,9.26,0,1,red]
  ])
  houses(g,lathbury,[
    [-256.3,-1950.1,-240.7,-1952.8,10.7,10.46,7.43,2,render],
    [-239,-1961.7,-224.2,-1964.7,9.6,10.34,5.58,2,russet],
    [-223.4,-1974.4,-206.7,-1977.5,10.11,10.41,6.66,2],
    [-205.4,-1985.7,-190.4,-1988.7,11.49,10.58,5.75,2],
    [-188.3,-1996.8,-173.3,-1999.7,9.79,10.07,8.33,2,russet],
    [-170.7,-2004.1,-154.8,-2007.2,10.21,10.6,10.45,2,red],
    // Mountain's 1–3 (1905), south side at the east end. Council
    // appraisal Appendix 2 and map 15, consultation draft p.32.
    [-126.6,-1979.1,-148.6,-1974.4,9.27,9.01,7.16,2,cream],
    [-151.8,-1969.5,-168.5,-1965.9,10.48,10.08,7.53,2,render],
    [-171.9,-1958.5,-187.5,-1955.5,10,10.06,10.69,2,russet],
    [-192.9,-1942.3,-208.8,-1936.8,10.03,10.35,7.14,2],
    [-210.8,-1924.7,-225.1,-1921.7,10.52,10.34,5.44,2],
    [-227.5,-1918.7,-242.4,-1915.9,10.19,10.47,7.74,2,russet],
    [-244.1,-1911.7,-259.9,-1908.4,10.75,10.47,8.89,2]
  ])

  // Elmswood, 26 Lathbury. Architects of Greater Manchester, entry
  // for P. Morley Horder, c.1913. Low red brick eaves and dormers in
  // the wooded corner plot. Dormer count and garden planting estimated.
  const f=run(-286.7,-1933.4,-272.8,-1938)
  shell(f,8.65,4.32,4.79,russet,clay)
  door(f,-.16,1.19,2.41)
  for(const k of sides){
    opening(f,k*4.53,1.78,2.63,1.69,4)
    const light=face(f,k*3.89,-.33)
    light.box(0,4.91,-.89,2.83,1.73,1.85,render)
    pitch(face(light,0,-1.21,pi/2),0,5.77,0,2.99,3.08,1.45,clay,render)
    opening(face(light,0,.07),0,4.96,2.21,1.18,3)
    stack(f,k*5.88,8.72,-4.32,3,russet)
    const wing=face(f,k*(f.w/2+1.46),-3.01)
    wing.w=2.92
    shell(wing,5.4,3.03,2.33,russet,clay)
    sash(wing,0,1.63,1.46,1.36)
  }
  path([[-288,-1925],f.point(0,0)],1.6)
  for(const [a,b,A,B] of [
    [-321,-1919,-321.8,-1948],[-321,-1919,-293,-1929],[-288,-1930.5,-268.7,-1937.5]
  ]){
    const p=run(a,b,A,B)
    p.box(0,.32,0,p.w,1.98,.38,russet)
    p.box(0,1.31,0,p.w,.117,.46,clay)
    p.obstacle(0,0,p.w,.38)
  }
}

// Summertown & St Margaret's Neighbourhood Plan (2019), I.2 pp.75–76.
// The five generous plots south of Moreton and the bay windows under
// hipped roofs. Treat the mapped Edwardian row as built by 1914. The
// precise sequence is uncertain. No 1930s house or later gap infill.
function moretonPlots(g){
  houses(g,moreton,[
    [-278.4,-2053.1,-264.7,-2058.6,12.1,9.49,3.52,1,cream,1],
    [-262.1,-2060.8,-253.1,-2064.8,12.28,9.5,2.82,1,red,1],
    [-249.6,-2065.7,-242.5,-2069,11.45,9.24,3.13,1,cream,1],
    [-238.7,-2069,-230.9,-2072.7,10.84,9.38,3.28,1,russet,1],
    [-228.5,-2073.9,-218.3,-2078.2,12.05,9.6,3.58,1,red,1],
    [-216.5,-2079,-207.7,-2083.5,10.93,9.62,3.21,1,cream],
    [-204.2,-2083.5,-198.1,-2087.1,12.13,9.36,1.68,1,red],
    [-261.5,-2034.1,-272,-2029.8,13.1,10.61,0,1,render],
    [-248.1,-2039.5,-257.7,-2035.4,13.75,10.34,0,1,red],
    [-233.6,-2045.4,-244.2,-2040.7,14.23,10.39,0,1,russet],
    [-220.1,-2050.7,-229.7,-2046.8,14.15,10.62,0,1,red],
    [-207.3,-2056.2,-215.5,-2052.6,14.16,10.63,0,1,cream]
  ])
  // House, courtyard and glass range at the former Diamond Farm site.
  // H. Minn, Oxoniensia XI–XII p.157, pl.XVI A, May 1904, looking
  // north on Banbury. Keep the pines and drive, but use the later
  // building footprint shown after the new road cut through the land.
  const f=run(-160,-2110,-139.3,-2119.7)
  shell(f,6.73,6.88,3.78,stock,slate)
  for(const k of sides){
    const wing=face(f,k*7.18,-6.69)
    wing.w=6.38
    shell(wing,8.42,6.87,3.16,stock,slate)
    stack(wing,0,9.87,-4.4,3,russet)
    for(const x of [1.8,5.35,8.67])for(const y of [1.95,5.02])sash(f,k*x,y,1.42,1.88)
  }
  const rear=face(f,0,-10.27)
  rear.w=8.2
  shell(rear,4.85,5.53,2.74,stock,slate)
  const entry=face(f,10.36,-4.59,pi/2)
  door(entry,0,1.37,2.62)
  arch(entry,0,2.72,1.09,.68,.296,.23)
  const glass=face(f,0,3.78)
  glass.box(0,1.04,-1.87,8.66,2.57,3.82,'#708689')
  glass.block(0,-1.89,8.66,3.78)
  pitch(glass,0,2.33,-1.89,8.79,3.81,1.19,'#728684',trim)
  for(let i=-4;i<=4;i++){
    glass.box(i,1.09,.061,.063,2.64,.085,trim)
    glass.beam(i,2.31,.08,i,3.55,-1.91,.073,trim)
  }
  path([[-112,-2146],[-112.3,-2130],[-116,-2123],[-122,-2120],[-131,-2123],entry.point(0,1),
    [-135,-2131],[-129,-2135],[-113,-2139]],2.66)
  for(const [a,b,h] of [[-105,-2120,14],[-111,-2118,15.3],[-125,-2117,9],[-166,-2114,10]])tree(g,...world(a,b),h,2,true)
}

// The northern pairs on Beech Croft share a close line of full-height
// projecting bays. Earth looking north and south from SP 508 087. The
// 1890–94 speculative estate is described in Summertown & St Margaret's
// Neighbourhood Plan, Speculators' Streets, pp.77–78.
function beechPlots(g){
  houses(g,beechCroft,[
    [-318,-2153.5,-306.8,-2156.7,9.57,9.49,5.66,2,stock],
    [-306.8,-2156.7,-295,-2160,9.42,9.61,5.78,2,stock],
    [-295,-2160,-283.6,-2163.2,9.59,9.54,5.91,2,stock],
    [-283.6,-2163.2,-272.1,-2166.4,9.59,9.58,5.77,2,stock],
    [-272.1,-2166.4,-260.2,-2169.7,9.49,9.64,5.67,2,stock],
    [-253.7,-2171.5,-242.5,-2174.6,9.37,9.65,5.02,2,stock],
    [-242.5,-2174.6,-231.2,-2177.8,9.54,9.84,5.51,2,stock],
    [-231.2,-2177.8,-220,-2180.9,9.47,9.56,5.74,2],
    [-220,-2180.9,-208.4,-2184.1,9.5,9.61,5.82,2,stock],
    [-208.4,-2184.1,-196.8,-2187.3,9.55,9.61,5.71,2,stock],
    [-196.8,-2187.3,-185.4,-2190.5,9.45,9.57,5.52,2,stock],
    [-185.4,-2190.5,-174,-2193.5,9.4,9.6,5.68,2,stock],
    [-174,-2193.5,-168.1,-2195.15,9.48,9.36,5.16,1,stock,1],
    [-297,-2139.7,-308.2,-2136.6,10.1,9.5,5.4,2],
    [-285.9,-2142.9,-297,-2139.7,10.01,9.53,5.6,2,stock],
    [-274.6,-2146,-285.9,-2142.9,9.96,9.81,6.1,2,stock],
    [-263,-2149.2,-274.6,-2146,10.1,9.68,6.11,2],
    [-251.4,-2152.4,-263,-2149.2,10.04,9.62,6.1,2,stock],
    [-239.8,-2155.6,-251.4,-2152.4,10.11,9.51,6.2,2,stock],
    [-228.2,-2158.8,-239.8,-2155.6,9.87,9.54,6.21,2,stock],
    [-218.9,-2161.4,-228.2,-2158.8,10.72,9.47,5.24,1,russet],
    [-202.4,-2166.1,-213.7,-2162.9,9.7,9.83,5.27,2],
    [-191.3,-2169.3,-202.4,-2166.1,9.5,9.89,5.19,2,stock],
    [-181.1,-2172,-191.3,-2169.3,10.11,9.71,5.37,2,stock],
    [-171.9,-2174.7,-181.1,-2172,10.36,9.81,4.26,1,russet],
    [-165,-2176.6,-171.9,-2174.7,10.75,9.88,4.01,1,red]
  ])

  // Victoria Hall. JBKS Architects, Woodstock Road Baptist Church
  // Design & Access Statement, 13 Feb 2012 pp.3–4. The surviving hall
  // at the east end has a tall round-headed triplet and smaller porch.
  // EA DSM ridge 9.5 m. The extent and roof of the western range are
  // inferred from the stepped OS outline, before the 1930s enlargement.
  const hall=run(-316.6,-2120.2,-308.7,-2122.4),buff='#d0bd94'
  hall.box(0,2.28,-6.54,hall.w,6.76,13.08,buff)
  hall.block(0,-6.54,hall.w,13.08)
  pitch(face(hall,0,-6.54,pi/2),0,5.66,0,13.4,hall.w,3.86,slate,buff)
  for(const p of [face(hall,0,.18),face(hall,0,-13.26,pi)]){
    for(const x of [-1.33,0,1.33]){
      opening(p,x,3.15,1.07,3.97,1,2)
      p.cyl(x,5.13,.01,.53,.53,.119,'#404d50',16,0,pi/2)
      arch(p,x,5.13,.61,.6,.106,.133,trim)
    }
    arch(p,0,4.93,2.11,1.55,.092,.18,stock)
    opening(p,0,7.57,.45,.71,1,0)
  }
  const porch=face(hall,3.17,1.12,pi/2)
  porch.w=3.14
  shell(porch,2.58,2.81,1.56,buff,slate)
  door(porch,0,1.33,2.31)
  hall.box(3.67,3.08,-.48,.79,6.77,.81,buff)
  hall.box(3.67,6.41,-.48,.89,.21,.91,trim)

  const f=run(-334.2,-2127.7,-331.4,-2118.2)
  f.box(0,1.79,-7.41,f.w,5.78,14.82,buff)
  f.block(0,-7.41,f.w,14.82)
  const entry=face(f,0,.18)
  entry.box(0,1.93,-.11,f.w,5.44,.24,'#8b644b')
  pitch(face(f,0,-7.39,pi/2),0,4.68,0,15.15,f.w+.12,3.39,slate,'#926948')
  for(let i=-12;i<=12;i++)if(Math.abs(i)>3&&Math.abs(Math.abs(i)-8)>2)
    entry.box(i*.39,2.12,.037,.05,5.08,.067,'#6b4935')
  for(const k of sides){
    const side=face(f,k*f.w/2,-7.41,k*pi/2)
    for(let i=-1;i<=1;i++){
      const x=i*4.42
      opening(side,x,2.51,1.54,2.08,2,2)
      arch(side,x,3.62,.91,.54,.125,.174,red)
      side.box(x-2.19,1.93,.17,.58,4.81,.56,buff)
      side.box(x-2.19,4.32,.19,.68,.18,.73,red)
    }
    entry.beam(k*f.w*.5,4.69,.135,0,8.07,.135,.185,trim)
    entry.box(k*4.52,2.27,.091,.19,4.85,.14,trim)
    opening(entry,k*3.14,2.48,1.18,2.03,2)
  }
  door(entry,0,1.87,2.87)
  entry.box(0,3.25,.28,2.67,.187,.79,slate)
  entry.box(0,5.97,.18,.11,1.43,.13,trim)
  entry.box(0,6.22,.18,.87,.115,.16,trim)
  parcel([[-358,-2130],[-311,-2143],[-305,-2119],[-348,-2108]],lawn)
  path([[-356,-2124],f.point(0,0)],1.9)
}

// 25-inch SP 507–510 082–087. The crossed bays of the garden ranges
// are drawn in glass. The small plain footprints could be workshops,
// garden houses or coach houses. Their heights and uses are inferred.
function glasshouse(a,b,A,B,d){
  const f=run(a,b,A,B),w=f.w,n=Math.ceil(w/1.26)
  f.block(0,-d/2,w,d)
  f.box(0,-.02,-d/2,w,.99,d,russet)
  f.box(0,1.21,-d/2,w,1.48,d,'#7a9290')
  pitch(f,0,1.96,-d/2,w,d,1.15,'#809793',trim)
  for(let i=0;i<=n;i++)for(const k of sides){
    const x=w*(i/n-.5),z=k===1?0:-d
    f.box(x,1.23,z,.082,1.57,.09,trim)
    f.beam(x,1.99,z+.1*k,x,3.21,-d/2,.084,trim)
  }
}

function gardensAndYards(g){
  // The stepped range stands on the west side of the drive leading
  // back from the turn in Moreton Road, behind the Beech Croft plots.
  const house=run(-208.5,-2112.1,-197.12,-2118.23)
  const rear=shell(house,5.61,5.43,2.66,stock,slate)
  for(const k of sides){
    for(const y of [1.54,4.08]){
      sash(house,3.83*k,y,1.2,1.5)
      sash(face(house,k*house.w/2,-2.8,k*pi/2),0,y,1.02,1.4)
    }
    stack(house,4.74*k,7.79,-2.81,2,russet)
  }
  door(house,-.88,1.17,2.27,gates[1])
  sash(house,-.88,4.11,1.11,1.49)
  const scullery=face(rear,3.17,3.01)
  scullery.w=6.18
  shell(scullery,3.01,3.19,1.58,stock,slate)
  opening(scullery,0,1.71,2.08,1.39,3)
  path([[-192,-2076],[-198,-2093],[-206,-2110],house.point(-.88,.16)],1.7)
  path([[-167,-2103],[-171,-2117],[-179,-2122],[-193,-2119],[-198,-2114]],1.63)
  for(const [a,b,A,B,d,h,c] of [
    [-220.4,-2113.4,-216.3,-2115.3,2.37,2.52,russet],
    [-206.43,-2107.1,-202.32,-2109.1,4.44,2.71,stock],
    [-169.55,-2117.1,-166.88,-2118.46,3.73,3.11,stock],
    [-163.53,-2069.61,-159.58,-2070.4,5.6,2.91,red],
    [-308.5,-2041.55,-302.69,-2043.93,3.53,3.26,russet],
    [-117.86,-1912.73,-113.1,-1913.8,10.56,3.23,russet],
    [-117.95,-1903.69,-113.29,-1905.18,7.49,2.68,red],
    [-120.84,-1912.13,-117.86,-1912.73,4.07,2.94,red],
    [-327.1,-2167.45,-322.72,-2168.64,4.88,2.58,stock],
    [-279.56,-1869.7,-274.1,-1871.11,7.91,3.66,russet],
    [-278.87,-1844,-273.11,-1845.28,9.02,3.41,red],
    [-273.32,-1824.44,-267.44,-1825.45,3.42,2.89,stock],
    [-266.58,-1803.43,-261.38,-1804.52,3.16,2.46,oak],
    [-260.49,-1786.95,-255.2,-1788.14,3.46,2.63,stock],
    [-245.2,-1780.1,-241.49,-1780.79,9.68,2.88,russet],
    [-234.28,-1793.9,-232.28,-1795.85,5.54,2.45,stock],
    [-168.1,-1790.81,-163.28,-1790.01,2.74,2.51,oak],
    [-143.29,-1759.3,-137.51,-1760.62,2.69,2.64,red],
    [-137.55,-1719.52,-133.55,-1720.4,7.68,3.46,red],
    [-157.82,-1733.05,-152.64,-1730.55,8.79,3.03,stock],
    [-82.32,-1832.99,-78.87,-1833.67,5.86,2.89,russet],
    [-61.08,-1809.51,-54.63,-1810.85,4.42,3.27,stock],
    [-5.75,-1781.45,-2.03,-1782.18,4.14,2.78,red],
    [25.87,-1775.88,32.93,-1777.38,3.79,3.16,russet],
    [45.25,-1786.41,50.81,-1787.66,5.41,2.98,red],
    [-22.09,-2132.43,-17.9,-2134.38,5.31,2.93,red],
    [-5.89,-2151.02,-1.96,-2152.89,5.06,2.53,stock],
    [-1.29,-2205.58,3.27,-2207.62,7.11,2.97,stock],
    [35.96,-2163.49,39.98,-2165.23,4.99,2.84,stock],
    [54.16,-2175.05,56.04,-2170.87,2.84,3.04,russet],
    [78.71,-2190.78,80.5,-2186.8,3.54,3.01,red],
    [6.21,-2068.76,10.37,-2070.4,4.28,2.68,stock],
    [100.7,-2101.77,106.4,-2104.22,8.58,3.37,stock],
    [89.6,-1965.75,93.56,-1967.33,4.83,2.51,stock]
  ]){
    const f=run(a,b,A,B)
    shell(f,d,h,Math.min(f.w,d)*.39,c,c===stock?slate:clay)
    const wide=f.w>4.7,x=wide?-f.w*.22:0
    f.box(x,1.04,.04,wide?2.11:1.45,2.41,.12,oak)
    f.box(x,2.28,.068,wide?2.51:1.84,.15,.23,trim)
    f.box(x,1.03,.125,.055,2.41,.062,'#30271f')
    if(wide)opening(f,-x,1.54,Math.min(1.59,f.w*.24),1.04,2)
    if(d>5)for(const k of sides)opening(face(f,k*f.w/2,-d/2,k*pi/2),0,h*.57,1.58,1.07,3)
  }
  glasshouse(-200.18,-2113.04,-196.34,-2115.11,2.75)
  glasshouse(-97.24,-1912.2,-88.92,-1914.02,3.78)
  glasshouse(-260.71,-1804.7,-255.67,-1805.81,3.01)
  glasshouse(-143.84,-1753.26,-130.12,-1756.11,3.57)
  glasshouse(-147.33,-1762.83,-143.16,-1763.82,4.69)
  glasshouse(-81.01,-1698.94,-60.45,-1703.57,3.74)
  glasshouse(-7.73,-2092.36,-1.19,-2094.89,2.08)
  glasshouse(17.61,-2148.77,19.96,-2149.89,3.44)
  glasshouse(80.53,-2181.22,84.76,-2183.18,2.06)
  for(const [x,z,h] of [[-195,-2110,6],[-187,-2106,11],[-182,-2116,9],[-203,-2098,6],[-180,-2111,5]])
    broadleaf(g,...world(x,z),h,true)
}

function avenues(g){
  houses(g,woodstock,[
    [-281,-1784,-278.5,-1771.5,9.44,10.2,6.1,1,stock],
    [-286.4,-1800.8,-283.4,-1785.5,11.62,10.87,8.37,2]
  ])
  houses(g,woodstockNorth,[
    [-290.8,-1820.1,-287.6,-1803.6,10.87,11.58,7.84,2,russet],
    [-297.2,-1840.6,-293.1,-1823.3,11.2,10.98,8.26,2],
    [-302.3,-1865.7,-298.3,-1847.6,11.8,11.21,6.87,2,russet],
    [-314.9,-2012.1,-309,-1998.1,13.98,10.49,3.47,1,red],
    [-324,-2051.4,-318.3,-2037.5,10.55,11.24,8.37,1,russet],
    [-342.9,-2109.7,-338.8,-2092,10.54,10.54,6.67,2],
    [-357.5,-2158.2,-352.2,-2142.5,12.37,10.69,8.6,2,russet],
    [-364.6,-2171.1,-361.4,-2161.1,12.33,10.53,7.04,1,red]
  ])
  houses(g,banburyNorth,[
    [8.6,-1773.1,11.24,-1759.8,17.53,11.68,4.61,1,russet],
    [-68.4,-1755.2,-71.9,-1769.1,14.84,12.21,4.03,1,red]
  ])
  houses(g,banburyExtension,[
    [2.3,-1805.1,5.2,-1793.2,13.62,10.7,3.12,1,russet,-1],
    [-.37,-1825.1,2.3,-1812.2,13.13,10.83,3.18,1,red],
    [-4.3,-1843.4,-1.8,-1830.2,12.15,10.99,9.16,1,russet,-1],
    [-8.38,-1857.4,-5.94,-1846.8,14.28,11.23,7.1,1,red,-1],
    [-11.8,-1873.2,-9.33,-1863.8,12.29,10.53,8.44,1,russet,-1],
    [-49.5,-1791,-53.11,-1809,9.68,9.46,0,1,stock],
    [-52.2,-1822.2,-55,-1833.2,15.3,10.67,3.25],
    [-59.6,-1854.6,-63.2,-1866.1,17.21,11.68,0,1,russet],
    [-65.6,-1904.5,-68.7,-1918.3,13.47,11.87,6.17],
    [-71.2,-1930.5,-74.6,-1942.8,10.76,10.02,0,1,stock],
    [-74.2,-1945.4,-78.6,-1967.7,14.95,12.17,7.24,2,russet],
    [-80.9,-1982.8,-83.4,-1999.4,10.82,11.55,4.17],
    [-89.1,-2027.6,-92.5,-2040.3,12.8,11.51,12.51,1,russet,1],
    [-92.7,-2045.8,-96.9,-2064,14.78,11.56,6.88,2],
    [-98.6,-2066.4,-102.5,-2085.7,14.51,11.73,8.92,2,russet],
    [-103,-2088.2,-105.3,-2096.8,14.39,11.41,5.74],
    [-115,-2146.2,-117.5,-2154.2,15.28,9.93,0,1,russet],
    [-118,-2157.5,-120.4,-2165.4,14.75,10.78,0,1,red],
    [-120.5,-2169.5,-124,-2180.8,9.48,10.78,9.15,1,russet,-1]
  ])
  houses(g,ferry,[
    [-51.3,-2137.7,-68.3,-2129.4,15.62,10.57,3.89,1,stock],
    [-32.4,-2146.2,-46.6,-2139.8,15.23,10.69,0,1,russet],
    [-8.6,-2156.8,-17.9,-2152.5,15.45,10.44,0,1,cream],
    [6.9,-2164.5,-3.9,-2159.3,14.68,10.45,0],
    [30.1,-2174.2,18.95,-2169,13.48,10.04,0,1,render],
    [49.4,-2183,39.8,-2178.3,13.68,10.47,0,1,russet],
    [73.8,-2193,62,-2187.5,14.21,10.23,0,1,red],
    [-27.7,-2193.8,-18.2,-2198,10.69,9.79,0],
    [-18,-2198,-9.2,-2201.8,10.83,9.57,0,1,russet],
    [10.5,-2211.5,20.4,-2216.2,14.5,10.11,0,1,cream],
    [45.1,-2227.2,55.4,-2231.9,14.2,9.87,0],
    [60.2,-2234.1,68.6,-2238.1,14.67,9.67,0,1,stock]
  ])
}

// HE 1047077, no.130 Banbury Road. Two hipped slate ridges, five
// stacks, a Doric entrance on three steps and twelve-pane sashes.
// Earth plan and obliques at -10,-2105 and EA 1 m DSM/DTM, SP 51010
// 08600. Use the 25-inch footprint before the school additions.
function somerville(){
  const f=run(5.4,-2091.4,19.5,-2097),d=9.42,h=7.12
  f.box(0,h/2-.73,-d/2,f.w,h+1.46,d,cream)
  f.block(0,-d/2,f.w,d)
  for(const y of [.47,3.88,7.21])f.box(0,y,-d/2,f.w+.37,.216,d+.32,trim)
  for(const z of [-d/4,-d*.75])hip(face(f,0,z),f.w,d/2,h,1.61,slate)
  for(const k of sides){
    for(const y of [2.16,5.48])sash(f,k*4.63,y,1.47,2.14)
    f.cyl(k*1.42,1.88,1.78,.177,.215,2.84,trim,14)
    f.box(k*1.42,1.88,.084,.39,2.84,.25,trim)
    for(const y of [.61,3.23])f.box(k*1.42,y,1.78,.567,.179,.56,trim)
    const side=face(f,k*f.w/2,-d/2,k*pi/2)
    for(const y of [2.14,5.49])for(const x of [-1.47,1.47])sash(side,x,y,1.29,1.91)
    stack(f,k*3.41,8.94,-d+.45,3,stock)
  }
  for(const [x,z] of [[6.44,-2.71],[6.44,-7.22],[-6.49,-5.67]])stack(f,x,8.69,z,3,stock)
  sash(f,0,5.48,1.47,2.14)
  door(f,0,1.55,2.98,'#324135')
  for(let i=0;i<3;i++)f.box(0,.39-i*.15,1.12+i*.197,3.63+.35*i,.16,2.24+i*.394,trim)
  f.box(0,3.44,1.01,3.68,.37,2.27,trim)
  f.box(0,3.71,1.04,3.98,.21,2.44,cream)
  const back=face(f,0,-d,pi)
  for(const x of [-4.37,0,4.37])for(const y of [1.36,3.81,6.04])sash(back,x,y,1.18,1.53)
  path([[-67,-2052],[-44,-2061],[-31,-2069],[-13,-2079],f.point(0,3),[19,-2094],
    [25,-2095],[29,-2093],[28,-2090],[23,-2089],[19,-2094]],2.47)
  parcel([[-73,-2070],[84,-2142],[91,-2111],[-67,-2049]],lawn)
}

// Philip B. Archer, A History of Somerville House (2014), quoting
// Howell (Oxoniensia 1976), identifies the earlier Summer Villa with
// Cherwell Croft. The 25-inch drive loops behind the house to the
// lodge. Elevations of the lost villa and its service buildings inferred.
function cherwellCroft(g){
  const f=run(-47.6,-2034.3,-36.4,-2038.8)
  const back=hipHouse(f,14.18,7.54,3.13,'#c6b28c',slate)
  for(const k of sides){
    for(const y of [2.02,5.37]){
      sash(f,k*3.68,y,1.48,2.11)
      sash(back,k*3.59,y,1.46,2.01)
    }
    f.box(k*1.37,1.49,.937,.297,3.41,1.95,trim)
    stack(f,k*4.71,9.91,-6.88,4,stock)
    const end=face(f,k*f.w/2,-7.09,k*pi/2)
    bow(end,0,3.86,7.54,2.88,stock,slate,false,0)
    for(const x of [-4.51,4.51])for(const y of [1.96,5.42])sash(end,x,y,1.24,1.91)
  }
  door(f,0,1.38,2.72)
  f.box(0,3.27,.93,3.34,.21,2.27,trim)
  sash(f,0,5.37,1.49,2.09)
  path([[-51,-1959],[-38,-1961],[-28,-1969],[-12,-1972],[1,-1981],[7,-1989],
    [8,-1999],[1,-2016],[-11,-2034],[-30,-2045],[-35,-2042],f.point(0,3),
    [-49,-2027],[-47,-2016],[-38,-1996],[-37,-1974],[-32,-1968]],2.68)
  path([[1,-2016],[9,-2048],[63,-2073]],1.89)
  parcel([[-65,-2046],[68,-2102],[86,-2042],[-32,-1967],[-48,-1965]],lawn)
  for(const [a,b,A,B,d,h,c] of [
    [-45.4,-1965.5,-43.4,-1959,8.17,3.6,stock],[-40.6,-1955.4,-38.3,-1949.6,11.42,3.37,russet],
    [-36.3,-2055,-27.6,-2058.7,3.79,3.28,stock],[-12,-2095.8,-5.6,-2098.1,4.8,3.4,stock],
    [14,-2108,35,-2117,4.17,3.53,stock]
  ]){
    const lodge=run(a,b,A,B)
    shell(lodge,d,h,2.46,c,slate)
    door(lodge,0,1.34,2.39)
    for(const k of sides)sash(lodge,k*lodge.w*.314,1.84,1.15,1.57)
    stack(lodge,-lodge.w*.31,h+2.03,-d/2,2,c)
  }
  for(const [a,b,h] of [
    [-62,-2064,12],[-58,-2067,10],[-54,-2069,10],[-53,-2061,7],[-47,-2068,9],[-21,-2065,12],
    [-6,-2070,11],[6,-2079,8],[17,-2083,15],[29,-2085,13],[40,-2099,11],[45,-2106,8],
    [50,-2115,8],[65,-2118,9],[77,-2128,7],[-58,-2039,9],[-57,-2026,10],[-51,-2018,7],
    [-50,-2010,11],[-48,-1997,11],[-44,-1989,14],[-44,-1978,7],[-8,-2035,7],[10,-1986,9]
  ])tree(g,...world(a,b),h,0,h>11)
}

function boundaries(g){
  // The broad gardens and the undeveloped plots on the survey lean
  // across the road alignments. Use short lengths on sloping ground.
  // Staverton's long garden divisions fan out from the bend. Preserve
  // the unbuilt, nearly triangular field on the Woodstock corner.
  for(const [a,b,A,B] of [
    [-282,-1743,-277,-1745],[-277,-1745,-249,-1759],[-244,-1764,-239,-1755],
    [-242,-1752,-237,-1756],[-238,-1780,-230,-1761],[-246,-1800,-247,-1810],
    [-245,-1810,-244,-1815],[-244,-1815,-255,-1872],[-255,-1872,-261,-1900],
    [-269,-1784,-249,-1788],[-274,-1803,-248,-1811],[-278,-1822,-247,-1828],
    [-270,-1848,-249,-1852],[-285,-1860,-282,-1863],[-277,-1864,-256,-1868],
    [-237,-1796,-225,-1782],[-231,-1813,-217,-1793],[-239,-1832,-232,-1825],
    [-220,-1848,-243,-1873],[-209,-1865,-230,-1887],[-192,-1879,-208,-1897],
    [-178,-1884,-187,-1904],[-156,-1891,-163,-1914],[-137,-1900,-141,-1920],
    [-171,-1771,-150,-1761],[-171,-1755,-158,-1748],[-180,-1745,-157,-1735],
    [-180,-1728,-169,-1717],[-194,-1714,-180,-1701],[-211,-1706,-201,-1693],
    [-152,-1790,-149,-1767],[-143,-1751,-139,-1727],[-138,-1719,-131,-1690],
    [-165,-1807,-152,-1792],[-150,-1815,-146,-1795],[-133,-1821,-128,-1802],
    [-115,-1828,-108,-1806],[-88,-1824,-82,-1795],[-94,-1763,-87,-1738],
    [-101,-1761,-133,-1753],[-127,-1726,-80,-1736],[-80,-1736,-64,-1739],
    [-295,-1979,-305,-1998],[-277,-1987,-292,-2019],[-258,-1994,-270,-2024],
    [-237,-2003,-247,-2023],[-212,-2013,-220,-2032],[-189,-2024,-200,-2051],
    [-153,-2012,-159,-2040],[-159,-2040,-164,-2069],[-139,-2016,-147,-2053],
    [-138,-2078,-126,-2081],[-145,-2068,-120,-2073],[-145,-2056,-124,-2062],
    [-143,-2044,-118,-2050],[-300,-2079,-290,-2052],[-272,-2086,-280,-2105],
    [-251,-2098,-255,-2115],[-223,-2107,-229,-2121],[-213,-2098,-218,-2112],
    [-185,-2088,-196,-2111],[-215,-2124,-161,-2139],[-267,-2108,-217,-2121],
    [-306,-2099,-270,-2108],[-343,-2086,-303,-2098],[-329,-2156,-334,-2178],
    [-146,-2145,-133,-2148],[-153,-2169,-148,-2148],[-153,-2169,-158,-2182],
    [-62,-2116,-49,-2091],[-35,-2128,-22,-2103],[-2,-2141,9,-2114],
    [17,-2149,30,-2120],[36,-2159,50,-2129],[63,-2170,77,-2142],
    [86,-2184,101,-2152],[103,-2149,109,-2114],[107,-2100,115,-2075],
    [18,-1826,34,-1830],[20,-1846,47,-1853],[21,-1828,28,-1796],
    [3,-1778,35,-1785],[35,-1785,65,-1787],[62,-1803,85,-1808]
  ])divide([a,b],[A,B],false)
  for(const [a,b,A,B] of [
    [-284,-1740,-248,-1759],[-248,-1759,-248,-1792],[-247,-1794,-263,-1790],
    [-229,-1771,-241,-1751],[-206,-1729,-213,-1737],[-170,-1717,-159,-1734],
    [-241,-1855,-202,-1886],[-201,-1887,-167,-1902],[-162,-1905,-126,-1923],
    [-124,-1924,-119,-1909],[-112,-1898,-107,-1883],[-100,-1932,-107,-1963],
    [-109,-1964,-116,-1994],[-92,-1942,-110,-1937],[-97,-1976,-112,-1973],
    [-321.5,-1946,-323,-1972],[-323,-1975,-325,-1993],[-329,-2058,-335,-2084],
    [-262,-1937,-268,-1958],[-311,-1968,-291,-1976],[-216,-2005,-188,-2018],
    [-179,-2024,-149,-2038],[-145,-2038,-153,-2072],[-155,-2074,-159,-2073],
    [-300,-2126,-296,-2112],[-256,-2132,-253,-2123],[-214,-2148,-210,-2132],
    [-158,-2179,-164,-2180],[-188,-2129,-185,-2125],[-180,-2127,-165,-2134],
    [-83,-2116,-69,-2084],[-63,-2055,-59,-2046],[-57,-2041,-47,-2006],
    [-42,-1995,-36,-1971],[-23,-1944,24,-1958],[26,-1959,72,-1977],
    [73,-1978,102,-1989],[74,-2144,103,-2156],[25,-1883,65,-1891],
    [-274,-1832,-258,-1835],[-258,-1835,-224,-1868],[-224,-1868,-191,-1891],
    [-170,-1778,-154,-1776],[-154,-1776,-88,-1797],[-134,-1791,-76,-1810],
    [-154,-1793,-153,-1847],[-103,-1858,-91,-1812],[-129,-1875,-132,-1882],
    [-151,-1866,-164,-1890],[-170,-1862,-173,-1867],[-276,-1881,-281,-1910],
    [-317,-1882,-265,-1894],[-320,-1952,-264,-1971],[-265,-1971,-269,-1987],
    [-266,-1988,-222,-2011],[-201,-2022,-154,-2045],[-296,-2019,-285,-2001],
    [-299,-2039,-304,-2053],[-293,-2042,-305,-2072],[-328,-2065,-273,-2084],
    [-275,-2085,-234,-2105],[-232,-2105,-209,-2111],[-190,-2127,-153,-2137],
    [-155,-2137,-146,-2180],[-347,-2109,-309,-2118],[-308,-2119,-302,-2097],
    [-272,-2105,-276,-2120],[-240,-2111,-245,-2129],[-222,-2117,-224,-2133],
    [-73,-2077,-28,-2098],[-27,-2098,17,-2116],[19,-2117,84,-2145],
    [-33,-2102,-43,-2123],[-7,-2113,-15,-2138],[19,-2125,9,-2145],[60,-2143,47,-2164],
    [-2,-1786,64,-1800],[53,-1800,39,-1867],[40,-1867,21,-1864]
  ]){
    const p=run(a,b,A,B)
    p.box(0,.21,0,p.w,1.82,.6,'#566239')
    p.obstacle(0,0,p.w,.56)
  }
  // Tree symbols concentrate in the Somerville and Cherwell grounds.
  // The exact planting of younger garden trees and fruit trees between
  // the enclosed villa plots is conjectural. Leave the drives open.
  for(const [a,b,h] of [
    [-281,-1747,8],[-268,-1752,7],[-254,-1757,10],[-247,-1750,8],[-241,-1755,7],
    [-237,-1759,10],[-242,-1765,7],[-250,-1776,10],[-260,-1779,7],[-273,-1761,6],
    [-250,-1799,9],[-259,-1817,7],[-245,-1820,9],[-256,-1849,11],[-248,-1861,7],
    [-244,-1866,8],[-235,-1873,10],[-219,-1884,7],[-210,-1887,9],[-199,-1891,12],
    [-180,-1897,7],[-159,-1912,9],[-146,-1912,6],[-126,-1922,8],[-104,-1919,9],
    [-212,-1745,7],[-224,-1723,7],[-229,-1719,8],[-207,-1708,9],[-184,-1708,6],
    [-176,-1719,8],[-167,-1727,7],[-164,-1733,10],[-150,-1749,7],[-141,-1739,8],
    [-139,-1768,11],[-150,-1772,6],[-112,-1768,10],[-121,-1762,7],[-103,-1780,11],
    [-131,-1786,8],[-151,-1796,6],[-135,-1803,7],[-124,-1805,9],[-107,-1810,8],
    [-91,-1820,9],[-96,-1842,12],[-89,-1847,8],[-69,-1814,7],[-37,-1784,8],
    [-307,-1877,8],[-293,-1888,10],[-283,-1881,7],[-277,-1889,8],[-268,-1897,11],
    [-314,-1972,11],[-311,-1980,8],[-310,-1986,7],[-293,-1975,10],[-281,-1980,8],
    [-264,-1986,9],[-256,-1990,7],[-243,-1999,8],[-232,-2001,6],[-221,-2007,9],
    [-207,-2015,7],[-196,-2023,6],[-182,-2026,7],[-190,-2037,8],[-182,-2057,10],
    [-124,-1982,8],[-108,-1988,7],[-122,-1962,11],[-105,-1945,9],[-112,-1936,9],
    [-324,-2061,8],[-316,-2069,9],[-312,-2079,8],[-287,-2088,9],[-278,-2096,12],
    [-259,-2101,8],[-249,-2100,9],[-239,-2111,6],[-228,-2111,6],[-220,-2119,7],
    [-162,-2113,8],[-158,-2128,11],[-145,-2140,7],[-137,-2145,9],[-160,-2177,8],
    [-336,-2146,9],[-328,-2149,7],[-334,-2113,6],[-318,-2102,8],[-325,-2089,8],
    [-128,-2023,6],[-139,-2034,8],[-134,-2056,6],[-138,-2063,10],[-148,-2084,8],
    [-74,-2111,9],[-58,-2104,12],[-42,-2099,8],[-17,-2109,11],[-3,-2110,9],
    [23,-2119,7],[32,-2125,11],[50,-2126,9],[69,-2136,7],[82,-2124,12],[91,-2114,9],
    [98,-2116,7],[66,-2103,7],[72,-2099,8],[91,-2093,11],[78,-2085,10],[59,-2079,8],
    [41,-2074,7],[26,-2060,11],[4,-2043,8],[-5,-2036,7],[-19,-2045,10],[-28,-2022,11],
    [-41,-2010,9],[-32,-2001,8],[-43,-1986,8],[-23,-1971,10],[-28,-1955,8],
    [1,-1965,9],[11,-1961,8],[26,-1972,9],[36,-1976,8],[41,-1984,6],[54,-1992,7],
    [19,-1878,9],[31,-1866,8],[45,-1857,7],[45,-1848,8],[39,-1828,12],[29,-1809,7]
  ])broadleaf(g,...world(a,b),h,h>9)
  for(const [a,b,h] of [
    [-275,-1734,9],[-263,-1742,11],[-249,-1751,9],[-239,-1762,7],[-219,-1775,7],[-193,-1800,10],
    [-184,-1826,7],[-182,-1822,9],[-206,-1832,8],[-145,-1848,7],[-118,-1856,8],[-80,-1872,9],
    [-309,-1924,12],[-303,-1938,11],[-295,-1936,9],[-316,-1933,9],[-314,-1957,10],[-291,-1957,13],
    [-262,-1919,8],[-249,-1943,6],[-199,-1956,7],[-196,-1979,7],[-142,-1988,7],[-130,-1991,6],
    [-169,-1971,7],[-116,-1994,8],[-274,-2029,6],[-241,-2046,8],[-168,-2076,8],[-183,-2098,9],
    [-341,-2126,8],[-346,-2117,7],[-227,-2135,6],[-257,-2182,6],[-117,-2033,8],[-39,-1819,9],
    [-293,-1779,10],[-309,-1869,8],[-30,-1902,9],[-60,-1911,9],[-26,-1876,8],[-17,-1849,7],
    [-102,-2091,9],[-96,-2086,8],[-70,-2111,7],[-51,-2113,8],[-36,-2150,8],[-21,-2159,8],
    [1,-2168,8],[18,-2179,7],[21,-2207,7],[46,-2212,7],[83,-2185,8]
  ])tree(g,...world(a,b),h)
  // Positions inferred at the outer edges of the flags.
  for(const road of southRoads){
    const [line,,,sections]=road
    let last=line[0],sign=1
    for(let i=1;i<line.length-1;i++){
      const [x,z]=line[i],dist=Math.hypot(x-last[0],z-last[1])
      if(dist<51)continue
      const dx=line[i+1][0]-line[i-1][0],dz=line[i+1][1]-line[i-1][1]
      const section=sections[i],offset=section.width/2+(sign>0?section.right:section.left)-.13
      const r=sign*offset/Math.hypot(dx,dz)
      lamp([x-r*dz,z+r*dx])
      last=line[i]
      sign=-sign
    }
  }
}

export function summertownSouth(g){
  gardenSuburb(g)
  moretonPlots(g)
  beechPlots(g)
  gardensAndYards(g)
  avenues(g)
  somerville()
  cherwellCroft(g)
  boundaries(g)
}
