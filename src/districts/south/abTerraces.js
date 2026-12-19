import {broadleaf} from '../../landscape/trees.js'
import {hedge} from '../north/duckWest.js'
import {run,face,pitch,opening,trim,slate,iron} from '../central/highSouthStone.js'
import {house,outbuilding,gable,sign,red,brick,buff,lime} from '../east/oldHeadingtonFabric.js'

// OS Berkshire 25-inch, Abingdon c.1910, and EA 1 m DSM minus DTM.
// Rows are split at the breaks of level, with the paired scullery
// projections taken from the plot divisions. Rear heights, garden
// fences and the repetition of the sash and bay types are estimates.
function terrace(a,b,A,B,n,d,h,c,style='',setback=0){
  const point=i=>[a+(A-a)*i/n,b+(B-b)*i/n]
  for(let j=0;j<n;j+=4){
    const count=Math.min(4,n-j)
    const f=house(...point(j),...point(j+count),d,h,2.32+d*.042,c,count,style)
    const w=f.w/count
    for(let i=0;i<count;i++){
      const x=w*(i+.5-count/2),k=i%2?-1:1
      const back=face(f,x+k*(w/2-1.22),-d,Math.PI)
      back.box(0,1.94,1.74,2.4,5.04,3.51,c)
      back.block(0,1.74,2.4,3.48)
      pitch(back,0,4.46,1.74,2.4,3.55,1.14,slate,c)
      for(const y of [1.49,3.47])opening(face(back,0,3.5),0,y,.88,1.05,2)
      if(!setback)continue
      // The low brick front walls finish at the gap for each gate.
      const r=face(f,x-k*.66,setback),span=w-1.32
      r.box(0,-.11,0,span,1.05,.24,red)
      r.box(0,.43,0,span,.09,.29,trim)
      r.obstacle(0,0,span,.26)
      r.box(0,1.03,0,span,.053,.058,iron)
      const bars=Math.ceil(span/.214)
      for(let t=0;t<bars;t++)r.box(span*((t+.5)/bars-.5),.81,0,.035,.77,.043,iron)
      r.box(k*(span/2-.13),.47,0,.26,1.59,.31,brick)
      r.box(k*(span/2-.13),1.32,0,.36,.13,.37,trim)
    }
  }
}

// Christ's Hospital, Historical Figures (Thomas Tesdale), and Abingdon
// Town Council, J G T West. OBR Gazetteer of Historic Ironwork, fig.28
// description of the pre-war Bostock Avenue trees, brick walls and iron.
function bostock(s){
  terrace(-1891,9429.9,-1936.6,9436.3,10,7.96,5.51,brick,'',3.33)
  terrace(-1936.6,9436.3,-1995.1,9444.1,13,8.02,5.68,red,'',3.36)
  house(-1996,9444.2,-2016,9447,8.19,5.86,2.65,brick,3)
  const pairs=[
    [-1987,9423.5,-1976,9422],[-1972.7,9421.6,-1960.7,9419.9],[-1958.2,9419.6,-1947.4,9418.2],
    [-1944.8,9417.7,-1934.1,9416.3],[-1931.6,9415.8,-1920.7,9414.4],[-1918,9414,-1906.5,9412.4],
    [-1904,9412.2,-1892.8,9410.7],[-1873.2,9406.9,-1862,9405.4],[-1859.7,9405,-1848.8,9403.5],
    [-1845.2,9402.6,-1834.4,9401.1],[-1831.3,9400.7,-1820.3,9399.2],[-1817.5,9398.8,-1807.5,9397.3],
    [-1804.6,9396.9,-1794.7,9395.5],[-1791.3,9392.2,-1781.1,9390.7],[-1776.8,9387.6,-1766.4,9386]
  ]
  for(const [i,p] of pairs.entries())terrace(...p,2,7.47,5.83+i%3*.12,i%3?brick:red,'bay',3.23)
  for(const [a,b,z] of [[-2010,9435.7,1],[-2004,9435,-1],[-1990,9433,1],[-1981,9431.8,-1],
    [-1966,9429.8,1],[-1958,9428.8,-1],[-1940,9426.4,1],[-1931,9425.2,-1],[-1916,9423.2,1],
    [-1902,9421.5,-1],[-1869,9416.9,-1],[-1852,9414.5,1],[-1839,9412.6,-1],[-1821,9410,1],
    [-1808,9408,-1],[-1798,9406.4,1],[-1779,9401,-1],[-1764,9395,1]])
    broadleaf(s,a,b+z*5.22,8.84+1.43*Math.sin(a))
  // Conduit Road and the truncated St Michael's Avenue north of Bostock.
  terrace(-1884,9337,-1881.3,9358.4,4,8.05,5.45,brick)
  house(-1735,9379.6,-1737,9368,10.13,5.96,2.9,red,2,'bay')
  house(-1710.5,9373.2,-1708.4,9381.1,10.28,5.86,2.85,brick,1,'villa')
  house(-1706.7,9389.1,-1702,9406.7,9.19,5.54,2.86,red,3,'bay')
  house(-1700.5,9411,-1698.8,9419.7,11,5.67,2.75,brick)
  house(-1697.3,9426.1,-1695.4,9439,9.73,5.68,2.52,brick,2)
  outbuilding(-1703,9441.1,-1701.5,9449.9,11.85,3.31,1.97,red)
  outbuilding(-1700.8,9455.6,-1699.9,9461.3,7.84,2.96,1.56)
}

export function abTerraces(s){
  bostock(s)
  // Park Road, Victoria Road, then the two east-west terraces.
  for(const [a,b] of [[-2111,9343.4],[-2097,9341.4]]){
    const f=house(a,b,a-12.1,b+1.82,9.15,6.16,2.98,brick,2,'bay')
    gable(f,0,7.69,5.99,3.31,red,4.82)
    outbuilding(a-2.62,b+10,a-9.78,b+11,4.76,4.6,1.87,red)
  }
  for(const x of [-2125,-2110,-2096,-2070])hedge([[x,9335-.14*(x+2125)],[x+4,9372-.14*(x+2125)]],1.15)
  house(-2054.8,9364.5,-2057.4,9347.1,10.8,6.05,3.04,red,2,'villa')
  house(-2050.5,9379.8,-2052.2,9367.7,12.51,6.03,2.86,brick,2,'bay')
  terrace(-2039.4,9432,-2045.1,9393,7,8.51,5.75,brick,'bay',2.16)
  house(-2035.6,9456.5,-2036.5,9449.4,9.38,5.82,2.91,brick)
  terrace(-2025.5,9388.4,-2022.4,9399.4,2,8.22,5.81,brick,'bay',3.1)
  terrace(-2022.4,9402.8,-2020.8,9413.2,2,8.54,5.63,red,'bay',3.1)
  house(-2020.4,9416.7,-2018.7,9428.8,12.21,6.03,2.64,brick,2,'bay')
  // Exbourne Road. GPO corner and opposite PH are marked separately.
  terrace(-2151,9395.5,-2073.1,9385.5,17,7.64,5.47,red)
  terrace(-2068.8,9395.7,-2126.5,9403,12,7.5,5.68,brick)
  const post=house(-2159,9396.7,-2151,9395.5,8.39,5.91,2.57,brick)
  sign(post,'POST OFFICE',5.89)
  // Pubwiki, Abingdon 1911, Prince of Wales, 25 Spring Road.
  const inn=house(-2159.5,9417.3,-2159.4,9427.7,9.88,5.78,2.93,lime)
  sign(inn,'PRINCE OF WALES',7.23,3.24)
  house(-2152.5,9406.5,-2151.3,9416.2,5.43,5.12,2.54,red,2)
  terrace(-2159.6,9436.8,-2158.1,9455.3,4,8.17,5.43,brick)
  house(-2156,9456.2,-2155.4,9466,11.2,5.75,2.74,buff)
  terrace(-2152.7,9487.9,-2151,9509.3,5,6.14,5.21,red)
  // Edward Street, paired rear wings with long strips of kitchen garden.
  terrace(-2142.4,9468.1,-2094.1,9462.7,11,7.58,5.15,red)
  terrace(-2094.1,9462.7,-2045.2,9457.5,11,7.7,5.43,brick)
  terrace(-2055.2,9467.3,-2109.3,9473.2,12,7.56,5.34,brick)
  terrace(-2109.3,9473.2,-2155.7,9478.9,10,7.37,5.21,red)
  for(let j=0;j<8;j++){
    const a=-2137+j*11.5,b=9453.4-.115*(a+2137)
    hedge([[a,b],[a-2.82,b-21.7]],.93)
  }
}
