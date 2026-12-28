// World-space gusts cross district boundaries and rows of crops. Stems
// respond to short ripples too, while wood follows the slower pressure wave.
export const windShader=`
  #if defined(GROWTH) || defined(TREE)
    uniform float windTime,wetness,snow,storm;
    const vec2 downwind=vec2(.91,.41);
    float gust(vec2 p,float t){
      return .38+.64*sin(dot(p,vec2(.121,.054))-.87*t)
                +.41*sin(dot(p,vec2(.067,.092))-.53*t);
    }
    float windStrength(){
      return 1.+.55*wetness-.28*snow+storm*(.45+.24*sin(.93*windTime));
    }
  #endif
  #ifdef GROWTH
    uniform float mapOpacity;
    void bendStems(inout vec3 p, float blade, float height){
      float tip=max(0.,blade);
      float ripple=sin(dot(p.xz,vec2(.53,.38))-windTime*1.9)
                  +.47*sin(3.1*windTime-p.z*1.3);
      p.xz+=downwind*height*tip*tip*windStrength()*(.11*gust(p.xz,windTime)+.081*ripple);
      p.y-=tip*max(0.,height)*max(mapOpacity,min(.94,snow*.16/max(.05,height)));
    }
  #endif
  #ifdef TREE
    #ifdef HERB
      attribute vec4 binding;
    #elif defined(CANOPY)
      attribute vec3 twigOffset;
    #endif
    vec3 treeMotion(vec3 p){
      #ifdef USE_INSTANCING
        vec2 root=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xz;
        mat3 basis=mat3(modelMatrix)*mat3(instanceMatrix);
      #else
        vec2 root=modelMatrix[3].xz;
        mat3 basis=mat3(modelMatrix);
      #endif
      #ifdef HERB
        float phase=6.283185*binding.x;
        float tip=max(0.,position.y);
        float ripple=sin(dot(p.xz,vec2(.53,.38))-1.9*windTime+.29*sin(phase));
        float flex=length(basis[1])*tip*tip*windStrength();
        float bow=.081*gust(root,windTime)+.057*ripple;
        float roll=.029*binding.y*sin(dot(p,vec3(1.73,.81,-.92))+phase-5.7*windTime);
        return vec3(downwind.x*bow,roll,downwind.y*bow)*flex;
      #elif defined(LEAF_BLADE)
        vec3 blade=basis*twigOffset;
        vec3 joint=p-blade;
        float roll=sin(dot(joint,vec3(1.73,.81,-.92))-5.7*windTime);
        float breeze=sin(dot(joint,vec3(.53,.39,.38))-1.9*windTime);
        return cross(vec3(-downwind.y,0.,downwind.x),blade)*((.108*roll+.075*breeze)*windStrength());
      #else
      vec2 delta=root-cameraPosition.xz;
      float distance2=dot(delta,delta);
      if(distance2>640000.)return vec3(0.);
      float height=length(basis[1]);
      float t=windTime;
      // All forks and leaf sprays on a tree share the same delayed sway.
      // A straight lower stem keeps the root flare and buttresses still.
      vec3 local=position;
      #ifdef CANOPY
        local-=twigOffset;
      #endif
      float flex=clamp((local.y-.095)/.905,0.,1.);
      float pressure=gust(root,t-.035*height);
      float sway=height*.014*flex*flex*pressure;
      vec3 motion=vec3(downwind.x,0.,downwind.y)*sway;
      // Smaller boughs bend more freely than the trunk. Evaluate the
      // wave at the twig so all its leaves travel with the branch.
      float detail=1.-smoothstep(1600.,32400.,distance2);
      if(detail>0.){
        vec3 twig=p;
        #ifdef CANOPY
          vec3 arm=basis*twigOffset;
          twig-=arm;
        #endif
        float reach=min(1.,length(local.xz)*4.2);
        float wave=sin(dot(twig.xz,vec2(.53,.38))+.39*twig.y-1.9*t);
        float bend=detail*reach*min(1.,height*.12)*smoothstep(.03,.33,local.y);
        motion.xz+=downwind*bend*.089*wave;
        motion.y+=bend*.039*wave;
        #ifdef CANOPY
          // Small rotation around the twig, plus a ripple at the tips.
          float flutter=sin(dot(twig,vec3(1.73,.81,-.92))-5.7*t);
          vec3 axis=vec3(-downwind.y,0.,downwind.x);
          vec3 twist=axis*(.045*flutter+.022*wave)+vec3(downwind.x,0.,downwind.y)*(.051*wave);
          motion+=cross(twist,arm)*bend;
          motion.y+=.031*length(arm)*bend*sin(dot(p.xz,vec2(3.1,1.7))-7.2*t);
        #endif
      }
      return motion*windStrength()*(1.-smoothstep(90000.,640000.,distance2));
      #endif
    }
  #endif
`
