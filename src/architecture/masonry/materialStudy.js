// The return and the projecting stonework belong to the same scene as
// the panes. Changing the included angle moves a real reflection target.
import {Color} from 'three'
import {placed} from '../../core/placement.js'
import {face,trim,ash,brick,lead,slate} from '../range.js'
import {masonry} from '../materials.js'
import {stoneTrace} from '../stoneTrace.js'
import {glassFaces} from './deepOpening.js'
import {panel} from '../craft/oak.js'
import {timber} from '../craft/timber.js'
import {clearPane} from '../plateGlass.js'
import {leadedLight} from '../craft/leaded.js'
import {roofPlanes} from '../roofs/roofPlanes.js'
import {downpipe,gutter} from '../roofs/rainwater.js'
import {sweep} from '../geometry/surfaces.js'

function pane(f,{width:w,height:h,style}){
  const y=.38,top=h-.424
  for(const k of [-1,1])f.box(k*(w/2-.056),h/2,-.124,.112,h,.248,trim)
  f.box(0,y/2,-.108,w-.224,y,.276,ash)
  f.box(0,top+.212,-.092,w-.224,.424,.306,ash)
  f.box(0,y-.044,0,w,.097,.328,trim)
  const width=w-.224
  if(style==='plate'){
    clearPane(f,0,(top+y)/2,width,top-y)
    f.box(0,(top+y)/2,-.626,w,top-y,.08,'#372b26')
    for(const k of [-1,1]){
      f.box(k*(w/2-.056),(top+y)/2,-.416,.112,top-y,.36,'#634737')
      f.box(0,k<0?y-.063:top+.063,-.416,w,.126,.36,'#76543d')
    }
    panel(placed(f,0,-.489,0,y),{width:width*.775,height:(top-y)*.68,style:'linenfold'})
  }else{
    const r=width/2,cut=[[-r,y],[-r,top],[r,top],[r,y]]
    stoneTrace(glassFaces(f,380)).plane(new Color('#899796'),-.123,cut)
    leadedLight(f,cut,{z:-.097,pitch:.192})
  }
}

function cover(f,{width:w,height:h,style}){
  const a=w/2,low=.358,d=2.009
  const path=x=>[[x,low,d],[x,h,0]]
  const left=path(-a),right=path(a)
  const isLead=style==='lead'
  roofPlanes(f,{faces:[[...left,...right.reverse()]],colour:isLead?lead:slate,thickness:.093})
  if(isLead){
    const rolls=Math.ceil(w/.51)
    for(let i=0;i<=rolls;i++)sweep(f,new Color('#767977'),path(-a+w*i/rolls),
      [[-.046,-.009],[-.028,.044],[0,.057],[.028,.044],[.046,-.009]],
      {up:[0,1,0],smooth:true,caps:true,closed:true})
  }
  gutter(f,{path:[[-a,low-.065,d-.04],[a,low-.065,d-.04]]})
}

export function materialStudy(f,{style='ashlar',width=3.4,height=3.3,angle=78}={}){
  if(!(width>2.4&&height>1.84&&angle>0&&angle<180))throw Error('Invalid material study')
  const a=width/2,h=height,u=angle*Math.PI/180
  const g=face(f,-a,0,u),l=2.31
  masonry(g,-l/2,h/2,-.158,l,h,.316,brick,0,'brick')
  for(const v of [.37,h-.41,h-.069])g.box(-l/2,v,.031,l,.139,.182,trim)
  downpipe(g,{path:[[-l+.413,h-.555,.148],[-l+.413,.591,.148],
    [-l+.413,.411,.236],[-l+.413,.13,.236],[-l+.413,.066,.32]]})
  if(style==='glass'||style==='plate'){
    pane(f,{width,height,style})
    return
  }
  const w=width*.638,s=face(f,(w-width)/2,0)
  pane(face(f,w/2,0),{width:width-w,height})
  if(style==='lead'||style==='slate')cover(s,{width:w,height,style})
  else if(style==='timber'){
    const cols=3
    for(let i=0;i<cols;i++)for(const j of [0,1]){
      const b=placed(s,(i+.5-cols/2)*w/cols,0,0,j*h/2)
      panel(b,{width:w/cols,height:h/2,style:j?'raised':'linenfold'})
    }
    timber(s,[-w/2,h/2,0],[w/2,h/2,0],{width:.139,depth:.181})
  }else if(style==='ashlar'||style==='brick'){
    masonry(s,0,h/2,-.148,w,h,.296,style==='ashlar'?ash:brick,0,style)
    sweep(s,new Color(trim),[[-w/2,h-.395,0],[w/2,h-.395,0]],
      [[0,0],[.052,0],[.052,.037],[.123,.092],[.123,.127],[.157,.127],[.157,.16],[0,.205]],
      {closed:true,caps:true})
  }else throw Error('Unknown sample '+style)
}
