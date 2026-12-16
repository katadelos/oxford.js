// Fetch only the tiles intersecting the requested views.
// All requests in a render share one connection pool.
#pragma once

class EarthHTTP {
    using Handle=unique_ptr<CURL,decltype(&curl_easy_cleanup)>;
    unique_ptr<CURLM,decltype(&curl_multi_cleanup)> pool{curl_multi_init(),curl_multi_cleanup};
    static size_t receive(char *data,size_t size,size_t n,void *p) {
        auto &body=*static_cast<string*>(p);
        if(body.size()+size*n>8*1024*1024)return 0;
        body.append(data,size*n);
        return size*n;
    }
public:
    EarthHTTP(){
        if(!pool)throw runtime_error("cannot initialise Earth connection pool");
        curl_multi_setopt(pool.get(),CURLMOPT_MAX_HOST_CONNECTIONS,6L);
    }
    void fetch(map<string,string> &requests) {
        if(requests.empty())return;
        vector<Handle> jobs;
        auto check=[](CURLMcode code){
            if(code!=CURLM_OK)throw runtime_error(curl_multi_strerror(code));
        };
        for(auto &[path,bytes]:requests) {
            auto h=curl_easy_init();
            if(!h)throw runtime_error("cannot create Earth request");
            jobs.emplace_back(h,curl_easy_cleanup);
            curl_easy_setopt(h,CURLOPT_URL,("https://kh.google.com/rt/earth/"+path).c_str());
            curl_easy_setopt(h,CURLOPT_ACCEPT_ENCODING,"");
            curl_easy_setopt(h,CURLOPT_CONNECTTIMEOUT,10L);
            curl_easy_setopt(h,CURLOPT_TIMEOUT,45L);
            curl_easy_setopt(h,CURLOPT_WRITEFUNCTION,receive);
            curl_easy_setopt(h,CURLOPT_WRITEDATA,&bytes);
            check(curl_multi_add_handle(pool.get(),h));
        }
        int remaining=0;
        do {
            check(curl_multi_perform(pool.get(),&remaining));
            if(remaining)check(curl_multi_poll(pool.get(),nullptr,0,1000,nullptr));
        } while(remaining);
        int pending;
        string failure;
        while(auto msg=curl_multi_info_read(pool.get(),&pending)){
            auto h=msg->easy_handle;
            long code=0;
            curl_easy_getinfo(h,CURLINFO_RESPONSE_CODE,&code);
            if(msg->data.result!=CURLE_OK||code!=200) {
                char *url=nullptr;
                curl_easy_getinfo(h,CURLINFO_EFFECTIVE_URL,&url);
                failure=string(url?url:"Earth")+": "+(code ? "HTTP "+to_string(code) : curl_easy_strerror(msg->data.result));
            }
            check(curl_multi_remove_handle(pool.get(),h));
        }
        if(!failure.empty())throw runtime_error(failure);
    }
};

struct Tile {
    string path;
    uint64_t epoch=0, imagery=0;
    unsigned flags=0;
    Bytes bounds;
    Tile(Bytes blob,const string &prefix) :path(prefix) {
        while(!blob.empty()){
            Field f(blob);
            if(f.id==1){
                int levels=1+(f.number&3);
                auto bits=f.number>>2;
                for(int i=0;i<levels;i++,bits>>=3)path+=char('0'+(bits&7));
                flags=bits;
            }
            if(f.id==2)epoch=f.number;
            if(f.id==3)bounds=f.data;
            if(f.id==7)imagery=f.number;
        }
    }
    string request() const {
        string id="NodeData/pb=!1m2!1s"+path+"!2u"+to_string(epoch)+"!2e1";
        if(imagery)id+="!3u"+to_string(imagery);
        return id;
    }
};

// Each index spans four octree levels. Its origin and metres-per-texel
// scales put compact oriented bounds in the same frame as the renderer.
struct Index {
    Vec origin{};
    array<float,4> scale{};
    uint64_t imagery=0;
    vector<Tile> tiles;
    Index(Bytes b,const string &prefix,const Scene &scene) {
        while(!b.empty()){
            Field f(b);
            if(f.id==1)tiles.emplace_back(f.data,prefix);
            if(f.id==3)origin=scene.local(fixed<Vec>(f.data)-scene.origin);
            if(f.id==4)scale=fixed<array<float,4>>(f.data);
            if(f.id==5)imagery=f.number;
        }
        if(tiles.empty()||!(scale[0]>0))throw runtime_error("empty or invalid Earth index");
    }
    bool visible(const Tile &t,const Scene &scene,const vector<View> &views) const {
        if(t.bounds.size()<9)return false;
        auto offset=fixed<array<int16_t,3>>(t.bounds);
        auto ext=fixed<array<uint8_t,3>>(t.bounds.substr(6));
        double step=scale[(t.path.size()-1)%4];
        Vec c=origin+scene.local({offset[0]*step,offset[1]*step,offset[2]*step});
        double r=hypot(ext[0],ext[1],ext[2])*step+2*step;
        if(c.dot(c)>pow(scene.radius+r,2))return false;
        // Coarse boxes can be tilted considerably. At street scale their
        // axes are radial, east and north, to within the quantisation margin.
        if(t.path.size()<16)return true;
        auto reach=[&](Vec axis){
            return step*(abs(axis.x)*ext[1]+abs(axis.y)*ext[2]+abs(axis.z)*ext[0]+3)+.5;
        };
        for(auto &v:views) {
            if(abs(v.right.dot(c))<=v.w/(2*v.scale)+reach(v.right)&&
               abs(v.vertical.dot(c))<=v.h/(2*v.scale)+reach(v.vertical))return true;
        }
        return false;
    }
};

void stream(const Scene &scene,vector<View> &views,size_t level) {
    EarthHTTP http;
    map<string,string> root{{"PlanetoidMetadata",{}}};
    http.fetch(root);
    Bytes b=root.begin()->second;
    uint64_t epoch=0;
    while(!b.empty()){
        Field f(b);
        if(f.id==1)while(!f.data.empty()){
            Field item(f.data);
            if(item.id==2)epoch=item.number;
        }
    }
    if(!epoch)throw runtime_error("missing Earth scene epoch");
    // Start at the regional index containing Oxford.
    vector<string> prefixes{"21615351"};
    map<string,string> tiles;
    auto indexPath=[&](const string &p){
        return "BulkMetadata/pb=!1m2!1s"+p+"!2u"+to_string(epoch);
    };
    while(!prefixes.empty()){
        if(prefixes.size()>120)throw runtime_error("narrow the view or reduce --level");
        map<string,string> requests;
        for(auto &p:prefixes)requests[indexPath(p)];
        http.fetch(requests);
        vector<string> next;
        for(auto &p:prefixes){
            Index index(requests.at(indexPath(p)),p,scene);
            for(auto &t:index.tiles){
                size_t depth=t.path.size();
                bool leaf=t.flags&1;
                if(depth>level||depth<=p.size()||(!leaf&&depth!=level&&depth%4!=0))continue;
                if(!index.visible(t,scene,views))continue;
                if(depth<level&&!leaf)next.push_back(t.path);
                else if(t.epoch && !(t.flags&8)){
                    if(!t.imagery)t.imagery=index.imagery;
                    tiles.try_emplace(t.request());
                }
            }
        }
        prefixes=std::move(next);
    }
    if(tiles.empty())throw runtime_error("Earth has no indexed geometry in this view");
    if(tiles.size()>220)throw runtime_error("too many tiles, narrow the view or lower --level");
    cerr<<"Earth index "<<epoch<<" · "<<tiles.size()<<" tiles up to L"<<level<<"\n";
    http.fetch(tiles);
    for(const auto &[path,data]:tiles) {
        try {
            const auto axes=scene.transform(data);
            Bytes record=data;
            while(!record.empty()) {
                Field field(record);
                if(field.id==2)mesh(axes,field.data,views);
            }
        } catch(const exception &e){
            throw runtime_error("tile "+path+": "+e.what());
        }
    }
}
