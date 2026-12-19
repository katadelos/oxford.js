import {face,run,door,opening,pediment,passage,arch,stack,trim,slate,pi,sides,iron,pane,gilt} from '../central/highSouthStone.js'
import {house,shell,boundary,lime,tile,brick,red,buff,sash,green} from '../east/oldHeadingtonFabric.js'
import {parcel,gravel,lawn,path} from '../../landscape/cover.js'

const claret='#64242a',blue='#75594e'

// The Clock House, 22–28. NHLE 1368304 and Savills 26A/28 particulars
// p.1, photograph looking SW. Narrow lights flank the middle bays.
// EA 1m DSM-DTM up to 13 m. Carved heads and brick diapers simplified.
// The eastern wing and clock yard follow the early OS, before conversion.
function clockHouse(){
  const f=run(-1488,9461,-1512,9464)
  const rear=shell(f,11.8,11.53,2.25,red,tile,true)
  f.box(0,6,.04,23.8,11.32,.12,blue)
  for(const y of [.68,4.58,8.02,11.31,11.64,13]){
    f.box(0,y,.16,24.3,.18,.32,y===.68?buff:brick)
    f.box(0,y-.13,.18,24.06,.09,.35,y>11?trim:red)
  }
  f.box(0,12.28,-.11,24,1.35,.47,red)
  for(let j=-4;j<=4;j++){
    const x=j*2.57
    f.box(x,12.26,.17,2.17,.97,.13,blue)
    f.box(x,12.26,.25,1.88,.72,.1,brick)
    for(let n=0;n<3;n++){
      const y=[2.78,6.39,9.77][n],w=[1,4].includes(Math.abs(j)) ? .71 : 1.38
      if(n===0&&Math.abs(j)<=1)continue
      f.box(x,y,.14,w+.48,2.57,.14,brick)
      sash(face(f,0,.24),x,y,w,2.15,w<1?1:3)
      sash(rear,-x,y,1.28,1.97,3)
    }
  }
  for(const k of sides){
    stack(f,k*10.87,13.32,-5.2,4,red)
    const x=k*1.35
    f.box(x,2.47,.21,1.95,3.68,.24,trim)
    f.box(x,2.19,.35,1.64,2.84,.1,claret)
    for(const i of sides)for(const y of [1.57,2.87])f.box(x+.37*i,y,.424,.55,1.09,.06,'#793233')
    opening(face(f,0,.31),x,3.92,1.59,.44,4,0)
    f.box(k*7.26,.16,.87,9.1,.3,1.6,buff)
    for(const y of [.43,1.23])f.box(k*7.26,y,1.58,9,.05,.08,iron)
    for(let i=0;i<45;i++)f.box(k*(2.8+.203*i),.9,1.58,.042,1.34,.043,iron)
    f.beam(2.62*k,1.94,.31,2.62*k,1.16,1.91,.084,iron)
    f.box(2.62*k,.64,1.91,.092,1.21,.092,iron)
  }
  for(let i=0;i<5;i++)f.box(0,.079*i,.98-.156*i,5.24,.21+.16*i,1.96-.31*i,buff)
  const wing=run(-1482.9,9460.36,-1488,9461)
  shell(wing,18,8.37,1.85,brick,tile)
  pediment(wing,0,8.27,4.94,1.55,red)
  sash(wing,0,2.5,1.56,2,3)
  sash(wing,0,6,1.53,1.99,3)
  arch(wing,0,7,.98,.94,.15,.22,red)
  const back=house(-1456,9497,-1474,9498,7.6,6.7,2.76,brick,3)
  back.box(0,10.12,-3.5,3,3.63,3,red)
  back.box(0,11.92,-3.5,3.47,.37,3.46,trim)
  for(let i=0;i<4;i++){
    const side=face(back,0,-3.5,i*pi/2)
    side.cyl(0,10.51,1.51,.96,.96,.16,iron,22,0,pi/2)
    side.cyl(0,10.51,1.62,.83,.83,.07,lime,22,0,pi/2)
    side.beam(0,10.51,1.7,.47,10.89,1.7,.07,iron)
    side.beam(0,10.51,1.7,-.51,10.84,1.7,.06,iron)
  }
  back.cyl(0,12.94,-3.5,.21,2.42,1.91,slate,4,0,0,pi/4)
  back.ball(0,14.1,-3.5,.22,.24,.22,gilt)
}

// Davies's Baptist chapel of 1841 (NHLE 1048854), back from the
// schoolrooms and burial ground. J S Dodd, Congregational Chapel,
// 1862 (1368326), seen obliquely from the Square. EA ridge samples
// 10.7 and 11.4 m. Rear openings and the parapet profiles estimated.
function chapels(){
  for(const baptist of [true,false]){
    const f=baptist?run(-1560,9419,-1546.6,9417.5):run(-1414.5,9417.5,-1402,9413.6)
    const d=baptist?26:25,w=f.w,h=baptist?8.73:9.42
    const side=face(f,-w/2,-d/2,-pi/2)
    side.w=d
    shell(side,w,h,2.24,brick,slate)
    const other=face(f,w/2,-d/2,pi/2)
    for(const wall of [side,other])for(let j=-2;j<=2;j++){
      const x=j*4.31
      opening(wall,x,4.45,1.74,4.96,3,6)
      arch(wall,x,6.99,.96,.8)
    }
    f.box(0,h/2-.41,.09,w,h+.82,.33,baptist?lime:buff)
    for(const [y,t] of [[.47,.92],[4.26,.19],[h-.77,.34],[h-.31,.38],[h,.21]])
      f.box(0,y,.38,w+.43,t,.58,trim)
    pediment(face(f,0,.44),0,h,w+.37,2.12,baptist?lime:buff)
    const a=face(f,0,.31)
    for(let j=-1;j<=1;j++){
      const x=j*3.52
      if(baptist||!j)door(a,x,1.68,2.87,green)
      else opening(a,x,1.87,1.39,2.02,3,3)
      arch(a,x,2.91,.96,.85,.22,.19,trim)
      a.cyl(x,3.15,.13,.41,.41,.08,pane,14,0,pi/2)
      sash(a,x,5.97,1.57,2.23,3)
      if(!baptist)pediment(a,x,7.27,1.92,.45)
    }
    for(const x of [-w/2+.29,-5.21,-1.76,1.76,5.21,w/2-.29]){
      if(baptist&&Math.abs(x)<6)f.cyl(x,h/2,.62,.29,.36,h-1.1,trim,12)
      else f.box(x,h/2,.51,.52,h,.56,trim)
      for(const y of [.8,h-1.09])f.box(x,y,.58,.82,.32,.84,lime)
    }
    for(let i=0;i<3;i++)f.box(0,i*.08,1.29-.16*i,w,.18+i*.16,1.54-.31*i,buff)
  }
  parcel([[-1560,9421],[-1541,9419],[-1544,9449],[-1555,9450]],lawn)
  boundary([[-1560,9421],[-1555,9442]],.53,true)
  boundary([[-1540,9420],[-1543,9446]],.56,true)
  parcel([[-1414,9417],[-1402,9413],[-1401,9425],[-1415,9428]],gravel)
  path([[-1404,9435],[-1407,9419]],3.5)
}

// Tomkins almshouses, 1733. NHLE 1368299, end elevations and two
// terraces of four. Keep the central arch open into the court. The
// Dutch gables, weathercock and painted dressings are schematic.
function tomkins(){
  const f=run(-1718.7,9497,-1704.6,9494)
  for(const k of sides){
    const end=face(f,k*4.84,0),d=34,w=4.43
    const row=face(end,-k*w/2,-d/2,-k*pi/2)
    row.w=d
    shell(row,w,5.28,2.4,red,tile)
    for(let j=-3;j<=3;j+=2){
      const x=j*d/8
      door(row,x+1.21,1.03,2.1,green)
      opening(row,x-1.32,1.46,1.55,1.23,3)
      for(const u of sides)sash(row,x+1.44*u,4.08,.95,1.33)
      stack(row,x+2.88,7.66,-2.15,2,brick)
    }
    end.box(0,2.71,.04,w,5.6,.29,blue)
    for(const i of sides){
      end.box(i*1.97,2.76,.18,.43,5.54,.25,lime)
      end.box(i*1.97,5.47,.19,.59,.28,.41,trim)
      end.ball(i*1.97,5.82,.2,.22,.22,.22,trim)
      const points=[[2.15,5.59],[1.6,5.57],[1.16,5.8],[.99,6.34],[1.09,6.81],[.68,7.54],[0,7.8]]
      for(let j=1;j<points.length;j++){
        const [x,y]=points[j-1],[X,Y]=points[j]
        end.beam(i*x,y,.17,i*X,Y,.17,.19,trim)
      }
    }
    end.box(0,6,.01,2.16,1.67,.26,red)
    end.ball(0,8,.15,.23,.24,.23,trim)
    opening(face(end,0,.27),0,1.61,2.7,1.44,4)
    arch(end,0,2.39,1.52,.35,.38,.15,brick)
    opening(face(end,0,.27),0,4.11,1.34,1.46,2)
    end.box(0,3.06,.33,w,.15,.16,brick)
  }
  f.w=5.31
  passage(f,.57,4.91,1.21,2.41,1.16,red)
  pediment(f,0,4.91,5.33,1.07)
  f.sign('1733',0,4.16,.11,2.43,.61,trim,iron)
  f.box(0,6.4,0,.057,1.41,.06,iron)
  f.beam(-.61,6.75,.01,.66,6.75,.01,.06,gilt)
  f.box(.53,6.75,0,.33,.35,.06,gilt)
  path([[-1711,9497],[-1718,9463]],2.8)
  boundary([[-1726,9463],[-1711,9460]],1.8)
}

export function ockCivic(){
  clockHouse()
  chapels()
  tomkins()
}
