// Oxford Earth scene viewer. Invoked by earth.py.
// Packed geometry reference: github.com/legrandtheo/Geo-Mesh-3D/blob/main/METHOD.md
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <iostream>
#include <map>
#include <memory>
#include <stdexcept>
#include <string>
#include <string_view>
#include <vector>
#include <turbojpeg.h>
#include <curl/curl.h>

using Bytes=std::string_view;
using namespace std;

Bytes take(Bytes &b,size_t n) {
    if(n>b.size()) throw runtime_error("short record");
    auto s=b.substr(0,n);b.remove_prefix(n);return s;
}
template<class T> T fixed(Bytes b) {
    T x; memcpy(&x,take(b,sizeof x).data(),sizeof x);return x;
}
uint64_t var(Bytes &b) {
    uint64_t n=0;
    for(unsigned s=0;s<64;s+=7) {
        auto byte=uint8_t(take(b,1)[0]);
        n|=uint64_t(byte&127)<<s;
        if(byte<128)return n;
    }
    throw runtime_error("invalid varint");
}
Bytes sized(Bytes &b){size_t n=var(b);return take(b,n);}

struct Field {
    int id;
    Bytes data;
    uint64_t number=0;
    explicit Field(Bytes &b) {
        auto t=var(b);id=t>>3;
        switch(t&7) {
            case 0:number=var(b);break;
            case 1:data=take(b,8);break;
            case 2:data=sized(b);break;
            case 5:data=take(b,4);break;
            default:throw runtime_error("invalid protobuf");
        }
    }
};

struct Vec {
    double x,y,z;
    double dot(Vec v) const {return x*v.x+y*v.y+z*v.z;}
    Vec operator+(Vec v) const {return {x+v.x,y+v.y,z+v.z};}
    Vec operator-(Vec v) const {return {x-v.x,y-v.y,z-v.z};}
    Vec operator*(double k) const {return {x*k,y*k,z*k};}
};

struct Scene {
    Vec origin,east,north,up;
    double radius;
    Scene(double lat,double lon,double h,double radius):radius(radius) {
        lat*=M_PI/180;lon*=M_PI/180;
        up={cos(lon)*cos(lat),sin(lon)*cos(lat),sin(lat)};
        east={-sin(lon),cos(lon),0};
        north={-cos(lon)*sin(lat),-sin(lon)*sin(lat),cos(lat)};
        origin=up*(6371010.+h);
    }
    Vec local(Vec v) const {return {east.dot(v),north.dot(v),up.dot(v)};}

    array<Vec,4> transform(Bytes value) const {
        if(value.size()<131 || value.substr(0,3)!="\x0a\x80\x01")
            throw runtime_error("missing Earth model transform");
        array<Vec,4> axes;
        for(int i=0;i<4;i++) {
            auto v=fixed<Vec>(value.substr(3+i*32));
            axes[i]=local(i==3?v-origin:v);
            if(!isfinite(axes[i].dot(axes[i])) || axes[i].dot(axes[i])>1e11)
                throw runtime_error("invalid Earth transform");
        }
        return axes;
    }
};

struct Colour {uint8_t r,g,b;};
struct Texture {
    int width=0,height=0;
    vector<Colour> pixels;
    void load(Bytes b) {
        Bytes encoded;
        int format=0;
        while(!b.empty()) {
            Field f(b);
            if(f.id==1&&encoded.empty())encoded=f.data;
            if(f.id==2)format=f.number;
        }
        if(format!=1)throw runtime_error("unsupported Earth texture");
        static thread_local unique_ptr<void,decltype(&tj3Destroy)> decoder(tj3Init(TJINIT_DECOMPRESS),tj3Destroy);
        auto jpeg=decoder.get();
        auto data=reinterpret_cast<const unsigned char*>(encoded.data());
        if(!jpeg||tj3DecompressHeader(jpeg,data,encoded.size())<0)
            throw runtime_error("invalid JPEG header");
        width=tj3Get(jpeg,TJPARAM_JPEGWIDTH);
        height=tj3Get(jpeg,TJPARAM_JPEGHEIGHT);
        if(width<=0||height<=0||width>4096||height>4096)throw runtime_error("invalid JPEG size");
        tj3Set(jpeg,TJPARAM_BOTTOMUP,1);
        pixels.resize(width*height);
        if(tj3Decompress8(jpeg,data,encoded.size(),reinterpret_cast<unsigned char*>(pixels.data()),0,TJPF_RGB)<0)
            throw runtime_error("JPEG decompression failed");
    }
};
struct Vertex {Vec p;double u,v;};

struct View {
    int w,h;
    double scale,foreground;
    Vec right,vertical,towards;
    vector<Colour> image;
    vector<float> depth;
    int triangles=0;
    View(int w,int h,double span,double az,double el,double clip):w(w),h(h),scale(w/span),foreground(clip),
          image(w*h,{43,49,52}),depth(w*h,-1e9f) {
        az*=M_PI/180;el*=M_PI/180;
        right={cos(az),-sin(az),0};
        vertical={sin(az)*sin(el),cos(az)*sin(el),cos(el)};
        towards={-sin(az)*cos(el),-cos(az)*cos(el),sin(el)};
    }
    Vec project(Vec p) const {
        return {w*.5+scale*right.dot(p),h*.5-scale*vertical.dot(p),towards.dot(p)};
    }
    void triangle(const Vertex &a,const Vertex &b,const Vertex &c,const Texture &tex) {
        Vec p=a.p,q=b.p,r=c.p;
        const int x0=max(0,int(ceil(min({p.x,q.x,r.x})))),x1=min(w-1,int(floor(max({p.x,q.x,r.x}))));
        const int y0=max(0,int(ceil(min({p.y,q.y,r.y})))),y1=min(h-1,int(floor(max({p.y,q.y,r.y}))));
        if(x1<x0||y1<y0)return;
        q=q-p;r=r-p;
        double det=q.x*r.y-q.y*r.x;
        if(abs(det)<1e-8)return;
        ++triangles;
        for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++) {
            double s=((x-p.x)*r.y-(y-p.y)*r.x)/det;
            double t=((y-p.y)*q.x-(x-p.x)*q.y)/det;
            if(s<0||t<0||s+t>1)continue;
            double z=p.z+q.z*s+r.z*t;
            auto i=y*w+x;
            if(z>foreground||z<=depth[i])continue;
            depth[i]=z;
            int u=clamp(int(a.u+s*(b.u-a.u)+t*(c.u-a.u)+.5),0,tex.width-1);
            int v=clamp(int(a.v+s*(b.v-a.v)+t*(c.v-a.v)+.5),0,tex.height-1);
            image[i]=tex.pixels[(tex.height-1-v)*tex.width+u];
        }
    }
};

void mesh(const array<Vec,4> &a,Bytes b,vector<View> &views) {
    Bytes points,strip,uv,layers,encoded;
    while(!b.empty()){
        Field f(b);
        if(f.id==1)points=f.data;
        if(f.id==3)strip=f.data;
        if(f.id==6)encoded=f.data;
        if(f.id==7)uv=f.data;
        if(f.id==8)layers=f.data;
    }
    size_t n=points.size()/3;
    if(!n||uv.size()!=4*n+4||strip.empty()||layers.empty())return;
    Texture texture;texture.load(encoded);
    int modU=1+fixed<uint16_t>(take(uv,2)),modV=1+fixed<uint16_t>(take(uv,2));
    vector<Vertex> vertices(n),screen(n);
    uint8_t x=0,y=0,z=0;
    int u=0,v=0;
    for(size_t i=0;i<n;i++) {
        x+=points[i];y+=points[n+i];z+=points[n*2+i];
        u=(u+uint8_t(uv[i])+(uint8_t(uv[2*n+i])<<8))%modU;
        v=(v+uint8_t(uv[i+n])+(uint8_t(uv[3*n+i])<<8))%modV;
        vertices[i]={a[3]+a[0]*x+a[1]*y+a[2]*z,double(u),double(v)};
    }
    uint64_t count=var(strip);
    if(count>strip.size())throw runtime_error("short index strip");
    vector<size_t> indices;
    size_t high=0;
    for(size_t i=0;i<count;i++){
        auto back=var(strip);
        if(back>high||high-back>=n)throw runtime_error("bad mesh index");
        indices.push_back(high-back);if(!back)high++;
    }
    const int segments=min<uint64_t>(24,var(layers));
    vector<array<size_t,3>> triangles;
    size_t offset=0;
    for(int k=0;k<segments;k++){
        auto last=offset+var(layers);
        if(last>indices.size())throw runtime_error("bad layer boundary");
        for(size_t j=offset+2;j<last;j++) {
            auto i=indices[j-2],t=indices[j-1],l=indices[j];
            if(i!=t&&t!=l&&i!=l)triangles.push_back({i,t,l});
        }
        offset=last;
    }
    for(auto &view:views) {
        for(size_t i=0;i<n;i++)screen[i]={view.project(vertices[i].p),vertices[i].u,vertices[i].v};
        for(auto [i,j,k]:triangles)view.triangle(screen[i],screen[j],screen[k],texture);
    }
}

#include "earth_tiles.h"

int main(int argc,char **argv) try {
    if(argc<12||(argc-10)%2)throw runtime_error("run via earth.py");
    Scene scene(stod(argv[1]),stod(argv[2]),stod(argv[3]),stod(argv[7]));
    int width=stoi(argv[4]),height=stoi(argv[5]);
    double span=stod(argv[6]);
    vector<View> views;
    for(int i=10;i<argc;i+=2)views.emplace_back(width,height,span,stod(argv[i]),stod(argv[i+1]),stod(argv[9]));
    stream(scene,views,stoi(argv[8]));
    for(auto &v:views) {
        if(!v.triangles)throw runtime_error("no 3D mesh coverage at this location and angle");
        cerr<<v.triangles<<" triangles in frame\n";
        cout.write((const char*)v.image.data(),v.image.size()*sizeof(Colour));
    }
} catch(const exception &e) {cerr<<e.what()<<"\n";return 1;}
