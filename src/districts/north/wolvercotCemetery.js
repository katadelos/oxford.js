import {broadleaf,tree} from '../../landscape/trees.js'
import {parcel,path,lawn,gravel} from '../../landscape/cover.js'
import {run,face,arch,door,sash,stack,slate,trim,iron,oak,pi,sides} from '../central/highSouthStone.js'
import {range,rubble,brick,tile} from './wolvercotHouses.js'
import {lancet} from './wolvercot.js'

// Wolvercot Cemetery c.1907, NLS OS 25-inch SP 502 106, plot 58.
// Oxfordshire Buildings Index, Jackson's Oxford Journal 15 Oct 1892
// p.6 c–d (Halliday, iron fence, lodge and chapel), 13 Oct 1894
// p.6 c (March opening and cast-iron section standards). EA 1 m
// DSM minus DTM at E450120 N210660 shows the 8 m chapel ridge and
// 7 m cross roofs at the lodge. Wall finish and openings inferred.
export const wolvercotCemeteryViews=[
  ['Wolvercot Cemetery',-687,-4051,265,3],
  ['Wolvercot Mortuary Chapel',-801,-4095,315,7]
]

function chapel(){
  const f=range(-821.4,-4102.5,-809.4,-4102.1,7.45,4.88,3.24,rubble,slate)
  for(const side of [f,f.back]){
    for(const x of [-4,0,4])for(const k of sides)lancet(side,x+k*.426,1.56,.306,1.83)
    for(const x of [-5.77,-2,2,5.77]){
      side.box(x,1.27,.27,.49,3.76,.61,rubble)
      side.box(x,3.19,.25,.55,.15,.72,trim,0,0,.42)
    }
    side.box(0,.48,.059,12.16,.17,.23,trim)
  }
  const east=face(f,6,-3.725,pi/2)
  const west=face(f,-6,-3.725,-pi/2)
  door(east,0,1.94,2.66,oak)
  arch(east,0,2.28,1.02,.62,.26,.19,trim)
  for(const k of sides){
    lancet(east,k*2.26,1.5,.36,1.95)
    east.box(k*1.038,1.05,.218,.19,2.48,.29,trim)
    for(const end of [east,west])end.beam(k*3.82,4.88,0,0,8.23,0,.217,trim)
  }
  for(const x of [-1.25,0,1.25])lancet(west,x,1.56,.487,x?2.84:3.89)
  east.cyl(0,5.33,.054,.777,.777,.17,trim,16,0,pi/2)
  east.cyl(0,5.33,.144,.615,.615,.044,'#404749',16,0,pi/2)
  for(let i=0;i<4;i++)east.box(0,5.33,.18,.078,1.25,.079,trim,0,i*pi/4)
  east.box(0,8.6,0,.145,1.24,.171,trim)
  east.box(0,8.83,0,.85,.14,.17,trim)
}

function lodge(){
  const f=range(-708,-4062,-701,-4064,5.62,4.62,2.45,brick,tile)
  door(f,1.69,1.02,2.19,'#344339')
  for(const y of [1.46,3.72])sash(f,-1.57,y,1.41,1.45)
  stack(f,-2.65,6.67,-2.81,2,brick)
  const wing=range(-697.3,-4061.2,-700.6,-4071.7,4.11,4.8,2.34,brick,tile)
  for(const x of [-3.19,1.51])for(const y of [1.51,3.81])sash(wing,x,y,1.18,1.45)
  const end=face(wing,-wing.w/2,-2.055,-pi/2)
  for(const y of [1.45,3.74])sash(end,0,y,1.46,1.54)
  stack(wing,3.68,6.76,-2,2,brick)
  const scullery=range(-706,-4074,-710,-4073,4.85,2.55,1.73,brick,tile)
  sash(scullery,0,1.29,1.13,1.2)
  path([[-705,-4053],[-704,-4059],[-703,-4063]],1.43)
}

// Short stretches share a sill so the rails keep the fall across
// the burial ground. Leave the two leaves open against the drive.
function fence(points){
  for(let j=1;j<points.length;j++){
    const [a,b]=points[j-1],[A,B]=points[j]
    const n=Math.ceil(Math.hypot(A-a,B-b)/7.2)
    const p=i=>[a+(A-a)*i/n,b+(B-b)*i/n]
    for(let i=0;i<n;i++){
      const f=run(...p(i),...p(i+1))
      for(let k=0;k<3;k++)f.box(f.w*(k/3-.5),.47,0,.079,1.57,.079,iron)
      for(const y of [.26,.68,1.14])f.box(0,y,0,f.w+.048,.064,.054,iron)
      f.obstacle(0,0,f.w,.09)
    }
  }
}

function entrance(){
  const edge=[[-695,-4054],[-701,-4092],[-703,-4124],[-700,-4169],[-689,-4239],
    [-810,-4215],[-870,-4200],[-873,-4205],[-979,-4179],[-919,-4029],[-885,-3953],
    [-817,-3981],[-695,-4035],[-693,-4039],[-694,-4047]]
  parcel(edge,lawn)
  fence(edge)
  fence([[-701,-4088],[-720,-4080],[-712,-4055],[-707,-4054]])
  fence([[-702,-4054],[-695,-4055]])
  fence([[-746,-4050],[-739,-4023],[-707,-4036],[-710,-4045],[-746,-4050]])
  for(const [a,b,A,B] of [[-695,-4054,-697.96,-4054.1],[-694,-4047,-696.96,-4047.7]]){
    const g=run(a,b,A,B)
    g.box(-g.w/2,.84,0,.64,2.88,.64,rubble)
    g.box(-g.w/2,2.31,0,.81,.19,.81,trim)
    g.ball(-g.w/2,2.61,0,.225,.225,.225,trim)
    for(let j=0;j<=14;j++)g.box(g.w*(j/14-.5),.94,0,.049,1.77+.18*Math.cos(j*.4),.049,iron)
    for(const y of [.29,1.34,1.62])g.box(0,y,0,g.w,.065,.08,iron)
    g.obstacle(0,0,g.w,.4)
  }
}

function walks(){
  path([[-684,-4051],[-698,-4050],[-715,-4052],[-731,-4056],[-750,-4060],[-768,-4067],
    [-787,-4077],[-811,-4094]],4.62,gravel)
  path([[-811,-4094],[-820,-4095],[-828,-4099],[-831,-4106],[-827,-4115],[-821,-4118],
    [-810,-4118],[-804,-4113],[-802,-4105],[-805,-4099],[-811,-4094]],3.43)
  for(const line of [
    [[-884,-3959],[-963,-4155],[-956,-4170],[-949,-4174],[-872,-4193],[-810,-4210],[-698,-4231],[-693,-4227],[-703,-4180],[-706,-4146],[-704,-4088],[-721,-4080],[-712,-4053]],
    [[-884,-3959],[-814,-3986],[-696,-4040],[-698,-4050]],
    [[-922,-4181],[-893,-4139],[-878,-4099],[-869,-4062],[-855,-4020],[-830,-3980]],
    [[-872,-4193],[-841,-4157],[-831,-4137],[-823,-4117]],
    [[-771,-4217],[-783,-4198],[-794,-4165],[-810,-4118]],
    [[-730,-4225],[-748,-4167],[-756,-4114],[-750,-4060]],
    [[-816,-4094],[-816,-4072],[-808,-4035],[-789,-3997]],
    [[-950,-4126],[-918,-4132],[-893,-4139],[-841,-4157],[-794,-4165],[-768,-4165],[-748,-4167],[-703,-4180]],
    [[-931,-4081],[-906,-4090],[-878,-4099],[-852,-4105],[-831,-4108]],
    [[-802,-4105],[-778,-4109],[-756,-4114],[-706,-4132]],
    [[-915,-4040],[-869,-4062],[-842,-4068],[-816,-4072]],
    [[-899,-4000],[-855,-4020],[-838,-4029],[-808,-4035],[-781,-4043],[-750,-4055]]
  ])path(line,2.19)
}

// Oxford Chronicle 11 Oct 1907 p.9 via Oxfordshire Buildings Index:
// 652 interments here. Individual plots, stone types, planting and
// number of marked graves illustrative. Keep the outer sections open.
function burialGround(s){
  for(const [a,b,n,rows] of [[-869,-4092,12,5],[-852,-4093,9,3],[-862,-4054,14,4],
    [-797,-4135,10,5],[-792,-4155,13,5],[-797,-4099,7,3],[-776,-4099,8,4]]){
    const standard=run(a-1,b-2,a,b-2)
    standard.cyl(0,.41,0,.045,.061,1.17,iron,6)
    standard.box(0,.91,0,.31,.21,.056,iron)
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      const k=Math.abs(17*i+31*j+a)
      if(k%7<2)continue
      const x=a+j*2.85,z=b+i*1.34
      const f=run(x,z+.38,x,z-.38),h=.61+.071*(k%8),c=[trim,'#99968d',rubble,'#cfcabf'][k%4]
      f.box(0,.047,0,.82,.23,.4,c)
      if(k%6===0){
        f.box(0,h*.61,0,.127,h*1.32,.136,c)
        f.box(0,h,0,.61,.119,.147,c)
      }else{
        f.box(0,h*.5,0,.576,h,.13,c)
        if(k%3)f.cyl(0,h-.03,0,.288,.288,.13,c,12,0,pi/2)
      }
      f.obstacle(0,0,.62,.14)
    }
  }
  for(const [a,b,h] of [[-798,-4088,9],[-786,-4080,8],[-774,-4074,9],[-761,-4068,7],
    [-805,-4081,7],[-793,-4074,8],[-781,-4067,9],[-768,-4061,7],[-747,-4051,8],
    [-710,-4144,7],[-710,-4126,9],[-711,-4106,8],[-811,-4129,9],[-866,-4150,9],
    [-850,-4060,7],[-896,-4121,7],[-735,-4083,8]])broadleaf(s,a,b,h)
  for(const [a,b] of [[-726,-4062],[-736,-4066],[-844,-4112],[-837,-4094],[-821,-4078],
    [-797,-4118],[-758,-4134],[-709,-4160],[-886,-4068]])tree(s,a,b,6.6,0,true)
}

export function wolvercotCemetery(s){
  entrance()
  lodge()
  chapel()
  walks()
  burialGround(s)
}
