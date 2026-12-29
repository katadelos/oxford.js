import {range,window,door,chimney,oak} from './north/swinbrookStone.js'
import {path,parcel,clay,gravel} from '../landscape/cover.js'
import {dryWall} from './north/duckWalls.js'

// 1913. OS 25-inch Oxfordshire mosaic (NLS), registered with prepare_wide.
// Hatching fixes ranges and yard divisions. Later revisions may include
// additions. Swinbrook limestone construction is a local analogy throughout.
// The farm and cottage elevations are provisional, including the bay counts.
function block(id,line,depth,h,options={}){
  return range('wychwood/'+id,line,depth,h,depth*.435,{
    source:'NLS OS 25-inch Oxfordshire SP2613–2817, '+id,
    inferred:'Use, eaves, roof, openings and stacks estimated from neighbouring Swinbrook',
    ...options
  })
}

function house(id,line,d,h,bays,lights=[]){
  const {front:f,rear,ends}=block(id,line,d,h,{lights})
  for(const [x,n,upper=n] of bays){
    if(n)window(f,'room-'+x,x,1.36,n*.55,1.23,n)
    else door(f,x)
    if(upper)window(f,'chamber-'+x,x,h-.91,upper*.5,1.06,upper)
  }
  for(const k of [-1,1]){
    const x=k*f.w*.275
    window(rear,'kitchen-'+k,x,1.38,1.04,1.13)
    window(rear,'back-'+k,x,h-.87,.91,1.04)
    if(k<0||f.w>13)chimney(f,k*(f.w/2-.6),-d/2,h+.435*d)
  }
  if(f.w>16)chimney(f,0,-d/2,h+.435*d)
  door(rear,0,.91)
  window(ends[1],'loft',0,h+.48,.64,.78,1)
}

function byre(id,line,d,h,cart=false){
  const {front:f,ends}=block(id,line,d,h)
  door(f,0,cart?2.82:1.19,'boarded',cart?2.68:2.03,oak)
  for(const k of [-1,1]){
    if(f.w>8)window(f,'vent-'+k,k*(f.w/2-1.35),h-.81,.54,.74,1,'fixed')
    if(f.w>18)door(f,k*f.w*.26,1.22,'boarded',2,oak)
    if(cart){
      const g=ends[k]
      g.opening({id:'hayloft',x:0,y:h+.23,width:1.04,height:1.21,kind:'fixed',lights:1},()=>{
        g.box(0,h+.23,-.093,1.04,1.21,.07,oak)
        for(const y of [h-.21,h+.64])g.box(-.21,y,-.046,.62,.04,.025,'#393631')
      })
    }
  }
  path([f.survey(0,0),f.survey(0,2.6)],cart?3.1:1.42)
}

// SP2813, plot 125. The 1861 Primitive Methodist Magazine records the
// gift of a barn. The OS identifies the chapel but not its street face.
// Keep a plain boarded gable and two side lights in the narrow court.
function eastHill(){
  const {front:f,ends}=block('swinbrook-chapel',[-22683,-6514,-22687,-6521],5.4,3.64)
  door(ends[1],0,1.42)
  for(const x of [-1.96,1.96])window(f,'light-'+x,x,1.91,1.08,1.94,2,'fixed')
  house('chapel-row',[-22694,-6517,-22711,-6508],5.6,4.71,
    [[-7,2],[-4.48,0],[-1.73,2],[1.44,2],[4.47,0],[7.22,2]])
  house('trough',[-22745,-6518,-22736,-6524],5.55,4.52,[[-3.21,2],[.48,0],[3.21,2]])
  byre('chapel-back',[-22661,-6503,-22678,-6494],4,3.03)
  // Pain's Farm, plots 142–144. The detached western barn stands
  // across the lane. Keep the slot open all the way up to the wood.
  byre('pains-barn',[-22810,-6818,-22805,-6798],8.1,4.47,true)
  byre('pains-fold',[-22787,-6760,-22774,-6740],5.98,3.1)
  byre('pains-yard',[-22780,-6762,-22767,-6764],4.24,3.22)
  house('pains-house',[-22758,-6786,-22755,-6768],6.71,5.01,
    [[-7.17,2],[-3.63,2],[.46,0,1],[4.12,3],[7.36,2]],[[-4.2],[4.2]])
  parcel([[-22792,-6768],[-22763,-6774],[-22756,-6740],[-22776,-6738]],clay)
  path([[-22789,-6741],[-22780,-6749],[-22759,-6757],[-22760,-6776]],2.9)
  house('pains-bend',[-22673,-6756,-22666,-6747],6.28,4.7,[[-3.5,2],[0,0],[3.24,2]])
  house('pains-east',[-22629,-6736,-22618,-6738],5.52,4.44,[[-3.48,2],[.79,0],[3.54,2]])
}

function southLawn(){
  // SP2814, house and curving approach, then the paired long ranges
  // of the farm north of the trees (174). The deeper west shed is
  // separated from the east shed by a cart court.
  house('south-lawn',[-22278,-7929,-22253,-7947],9.16,5.83,
    [[-12.51,3],[-8.41,2],[-4.45,2],[0,0,2],[4.21,2],[8.43,2],[12.67,3]],[[-8.41],[0],[8.43]])
  path([[-22345,-8074],[-22322,-7980],[-22309,-7956],[-22297,-7950],[-22285,-7953],[-22259,-7972]],3.84)
  path([[-22347,-7860],[-22303,-7925],[-22284,-7948],[-22286,-7953]],1.33)
  byre('south-lawn-west',[-22316,-8115,-22317,-8143],10.8,4.44,true)
  byre('south-lawn-east',[-22307,-8143,-22306,-8115],6.05,3.6,true)
  byre('south-lawn-fold',[-22300,-8137,-22265,-8139],6.94,3.61,true)
  byre('south-lawn-north',[-22334,-8149,-22302,-8151],6.26,3.73,true)
  house('south-lawn-farm',[-22334,-8101,-22329,-8082],6.42,4.98,
    [[-7.66,3],[-3.49,2],[-.64,0,1],[3.23,2],[7.51,2]])
  parcel([[-22341,-8144],[-22264,-8149],[-22262,-8090],[-22330,-8102]],clay)
  path([[-22346,-8100],[-22330,-8109],[-22312,-8109],[-22311,-8146],[-22346,-8144]],3.41)
  dryWall([[-22342,-8125],[-22327,-8125]],1.33)
  house('south-lawn-cottages',[-22436,-8417,-22408,-8425],6.39,4.6,
    [[-12.46,2],[-9.18,0],[-6.91,2],[-3.77,0],[0,2],[3.59,2],[6.93,0],[9.69,2],[12.36,0]])
  byre('south-lawn-coal',[-22429,-8431,-22421,-8433],3.82,2.59)
  // Forest Farm, SP2815, 183–184. Orchard outside the fold.
  house('forest-farm',[-22559,-8934,-22555,-8924],6.42,4.93,[[-3.54,2],[0,0],[3.37,2]])
  byre('forest-fold',[-22579,-8938,-22561,-8944],5.42,3.62,true)
  byre('forest-west',[-22625,-8922,-22608,-8928],5.9,3.32)
  path([[-22542,-8946],[-22555,-8953],[-22584,-8941],[-22623,-8927]],2.91)
}

function burfordRoad(){
  // The two sides of Fulbrook Gap (plots 312, 314), then the pump
  // and the detached L beside the old quarry (plot 309).
  house('fulbrook-gap-west',[-24102,-7974,-24097,-7987],5.8,4.52,[[-4.64,2],[0,0],[4.27,2]])
  house('fulbrook-gap-east',[-24069,-7997,-24056,-7993],5.6,4.36,[[-4.92,2],[-1,0],[3.98,2]])
  house('quarry-road',[-24033,-8118,-24037,-8107],7.1,4.63,[[-3.48,2],[.38,0],[3.79,2]])
  byre('quarry-yard',[-23963,-8102,-23945,-8096],7.3,3.84,true)
  byre('quarry-return',[-23954,-8087,-23951,-8098],4.85,3.2)
  path([[-24051,-8097],[-23985,-8078],[-23970,-8082],[-23963,-8094]],2.85)
  // Down’s Farm. Access runs west of the roadside range.
  house('downs',[-24127,-8657,-24133,-8639],6.34,4.9,
    [[-7.29,2],[-3.63,2],[.21,0,1],[3.88,2],[7.14,2]])
  byre('downs-fold',[-24120,-8646,-24105,-8641],7.32,3.98,true)
  byre('downs-east',[-24093,-8674,-24099,-8685],4.4,3.11)
  parcel([[-24120,-8695],[-24090,-8684],[-24105,-8650],[-24132,-8659]],clay)
  // Hill Buildings. The track passes between the two courts.
  byre('hill-back',[-24022,-9719,-24011,-9721],6.2,3.8,true)
  byre('hill-west',[-24024,-9705,-24027,-9722],5.61,3.29)
  byre('hill-east',[-24003,-9727,-24000,-9710],4.65,3.1)
  byre('hill-south',[-23996,-9689,-24016,-9685],7.04,4.3,true)
  byre('hill-west-end',[-24025,-9697,-24022,-9680],5.49,3.24)
  parcel([[-24035,-9721],[-23985,-9731],[-23978,-9682],[-24025,-9678]],clay)
}

function fiddlersHill(){
  // SP2717 plots 231, 232. The first two groups follow the two
  // diverging roads. Their narrow ends look down the long climb.
  house('hill-junction',[-23413,-10426,-23411,-10409],7.09,4.58,
    [[-6.45,2],[-3.14,0],[.47,2],[3.43,0],[6.41,2]])
  house('hill-turn',[-23392,-10409,-23374,-10403],5.7,4.41,
    [[-7.07,2],[-3.97,0],[-.53,2],[3.11,0],[7.33,2]])
  house('hill-corner',[-23316,-10434,-23298,-10443],5.39,4.76,
    [[-8.24,2],[-4.51,0],[-1.58,2],[2.05,2],[5.03,0],[8.33,2]])
  house('hill-green',[-23294,-10451,-23278,-10456],7.08,4.91,
    [[-6.1,2],[-2.94,3],[.74,0,1],[5.57,2]])
  byre('hill-green-back',[-23290,-10464,-23280,-10467],4.21,3.07)
  // Mission Room, immediately opposite the group at the bend.
  const mission=block('mission-room',[-23250,-10426,-23255,-10440],6.06,3.93)
  door(mission.ends[1],0,1.41)
  for(const x of [-4.41,0,4.41])window(mission.front,'bay-'+x,x,1.96,1.2,2.06,2,'fixed')
  house('fiddlers-west',[-23130,-10460,-23121,-10461],5.64,4.52,[[-2.94,2],[.26,0],[3,2]])
  house('fiddlers-back',[-23118,-10461,-23102,-10464],6.38,4.94,
    [[-6.16,2],[-2.74,0],[.72,2],[3.14,0],[6.39,2]])
  house('fiddlers-east',[-23057,-10462,-23077,-10456],6.14,4.79,
    [[-8.29,2],[-5.03,0],[-1.63,2],[1.92,2],[5.5,0],[8.52,2]])
  house('fiddlers-south',[-23087,-10449,-23098,-10431],6.1,4.53,
    [[-8.36,2],[-5.34,0],[-1.77,2],[1.84,2],[5.08,0],[8.36,2]])
  house('trots-east',[-23136,-10549,-23129,-10530],6.43,4.87,
    [[-8.06,3],[-3.82,2],[.4,0,1],[4.31,2],[8.33,2]])
  house('trots-west',[-23158,-10535,-23143,-10543],5.6,4.74,
    [[-6.66,2],[-3.24,0],[.23,2],[3.58,0],[6.64,2]])
  // Mount Pleasant. The closely spaced succession of short units is
  // staggered in plan. Preserve the footpath below the last one.
  for(const [i,[a,b]] of [[-22873,-10666],[-22875,-10683]].entries())
    house('mount-pleasant-'+i,[a-2,b-16.6,a,b],6,4.64,
      [[-6.41,2],[-3.55,0],[-.16,2],[3.19,0],[6.18,2]])
  house('newbarn-lower',[-22849,-10773,-22842,-10745],6.3,4.87,
    [[-12,2],[-9.3,0],[-6.32,2],[-3.56,0],[0,2],[3.14,0],[6.22,2],[9.5,0],[12,2]])
  house('newbarn-upper',[-22883,-10830,-22873,-10807],6.25,4.6,
    [[-10.06,2],[-6.52,0],[-3.07,2],[.14,0],[3.48,2],[6.42,0],[10,2]])
  path([[-22895,-10808],[-22870,-10800],[-22861,-10782],[-22849,-10754]],2.1)
}

function lambCorner(){
  // Plots 145–147. The Lamb's rear range turns away from the
  // roadside block. Keep the smithy yard separate to the south.
  house('lamb',[-23319,-10863,-23319,-10842],7.05,5.33,
    [[-8.16,3],[-4.02,2],[.58,0,2],[4.96,3],[8.53,2]],[[-4.02],[4.96]])
  byre('lamb-wing',[-23311.95,-10854,-23285,-10842],5.6,3.5,true)
  parcel([[-23318,-10880],[-23283,-10880],[-23281,-10856],[-23314,-10865]],gravel)
  byre('smithy',[-23318,-10825,-23316,-10803],7.9,3.9,true)
  byre('smithy-back',[-23308,-10815,-23294,-10818],5.03,3.41)
  house('smithy-opposite',[-23326,-10803,-23328,-10822],6.56,4.71,
    [[-7.36,3],[-3.34,0],[.19,2],[3.6,0],[7.45,2]])
  house('smithy-row',[-23322,-10781,-23326,-10802],6.94,4.81,
    [[-8.41,2],[-5.01,0],[-1.73,2],[1.67,2],[4.97,0],[8.12,2]])
  house('high-street-east',[-23308,-10770,-23304,-10755],7.98,4.88,
    [[-5.79,2],[-.58,0,1],[4.63,3]])
  house('high-street-west',[-23314,-10721,-23315,-10745],7.17,4.59,
    [[-9.86,2],[-6.53,0],[-3.36,2],[.1,0],[3.35,2],[6.66,0],[9.82,2]])
  const chapel=block('baptist-chapel',[-23263,-10713,-23249,-10712],9.04,4.62)
  door(chapel.front,0,1.42)
  for(const k of [-1,1]){
    window(chapel.front,'chapel-'+k,k*4.35,2.27,1.49,2.69,2,'fixed')
    for(const x of [-2.11,2.11])window(chapel.ends[k],'side-'+x,x,2.18,1.31,2.58,2,'fixed')
  }
  path([[-23256,-10702],[-23256,-10712]],1.82)
  house('springhill',[-23102,-10845,-23085,-10870],6.34,4.92,
    [[-12.12,2],[-7.92,2],[-4,3],[0,0,1],[4.38,2],[8.05,2],[12.6,2]])
  byre('springhill-fold',[-23083,-10873,-23056,-10876],6.1,3.61,true)
  byre('springhill-east',[-23051,-10849,-23028,-10850],7.48,4.1,true)
  byre('springhill-south',[-23064,-10836,-23084,-10831],6.57,3.62,true)
  parcel([[-23097,-10840],[-23078,-10872],[-23026,-10878],[-23024,-10847]],clay)
}

export function fulbrookUplandsEast(){
  eastHill()
  southLawn()
  burfordRoad()
  fiddlersHill()
  lambCorner()
  // Milton fringe. The return on the last house follows the west edge
  // of the strip just inside the cut. The outer plots continue north.
  house('milton-edge',[-24390,-11344,-24399,-11353],6.3,4.57,[[-4.46,2],[-.4,0],[4.32,2]])
  house('milton-lane',[-24308,-11369,-24294,-11377],6.49,4.63,
    [[-6.09,2],[-2.63,0],[.11,2],[2.46,0],[5.89,2]])
  byre('milton-return',[-24287,-11381,-24299,-11396],6.4,3.57,true)
  house('milton-strip',[-24313,-11410,-24303,-11399],5.71,4.68,[[-5.07,2],[-.67,0],[4.79,2]])
}
