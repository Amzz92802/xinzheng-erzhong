/* 重生之我在新郑二中上高三 · 03a-params-stairs.js
   教学楼连廊关系/全校建模参数表/楼梯模板/室内实景/教学楼西端连廊/路网/房间模板
   2026-12-23 拆多文件: 与 index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
"use strict";
var TEACH_LINKS={lide:[{s:-1,to:"teach2"}],
  teach2:[{s:-1,to:"teach3"},{s:1,to:"lide"}],teach3:[{s:1,to:"teach2"}]};
var TEACH_BRIDGE_X=0.5;   /* 室外西侧连廊轴线: 三栋西端 */
/* 用户试玩纠正 (2026-12-21): 面朝西侧连廊厕所, 左边男厕所、右边女厕所。
   厕所在连廊西边、门朝东开, 面朝西时左手是南 (+z)、右手是北 (-z),
   所以不论从哪栋楼进哪段连廊, 都是南门男厕、北门女厕 (与室外连廊一致)。
   s 是连廊方向 (s<0 往北、s>0 往南), t 是沿连廊的距离, 两门以 t=11.2 为界:
   往北走先遇到南门 (男), 往南走先遇到北门 (女)。标识牌和进门设施共用此函数。 */
function teachWcGender(s,t){ return ((s<0)===(t<11.2))?"m":"f"; }
function wcSignMesh(gender){
  window.__wcSigns=window.__wcSigns||{};
  if(!window.__wcSigns[gender])window.__wcSigns[gender]=canvasTex(300,190,function(c,W,H){
    var main=gender==="f"?"#a83a5c":"#24507e";
    c.fillStyle="#f4f6f8";c.fillRect(0,0,W,H);
    c.fillStyle=main;c.fillRect(0,0,W,16);c.fillRect(0,H-16,W,16);
    c.strokeStyle=main;c.lineWidth=5;c.strokeRect(6,6,W-12,H-12);
    /* 人形标识 */
    c.fillStyle=main;
    c.beginPath();c.arc(62,52,15,0,7);c.fill();
    if(gender==="f"){ c.beginPath();c.moveTo(62,70);c.lineTo(38,124);c.lineTo(86,124);c.closePath();c.fill();
      c.fillRect(50,124,8,38);c.fillRect(66,124,8,38); }
    else{ c.fillRect(48,70,28,52);c.fillRect(48,122,11,42);c.fillRect(65,122,11,42);
      c.fillRect(36,74,9,44);c.fillRect(79,74,9,44); }
    c.font="900 56px 'PingFang SC','Microsoft YaHei',sans-serif";
    c.textAlign="center";c.textBaseline="middle";
    c.fillText(gender==="f"?"女厕所":"男厕所",192,80);
    c.font="700 26px Georgia,sans-serif";
    c.fillText(gender==="f"?"WOMEN":"MEN",192,132);
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(1.05,.66),
    new THREE.MeshStandardMaterial({map:window.__wcSigns[gender],roughness:.45}));
}
/* ============ 全校建模重做: 参数表 + 实体原语阵列 (2026-12-21, 学原作方法) ============
   学的是方法, 不是内容: 真实米制 (层高3.7/门2.1/栏板1.1/窗台0.9, 人物1.74标尺)、
   一张参数表驱动全部几何、约20种实体原语阵列堆细节 (窗凹进带框带台/门/柱/栏板/
   腰线檐口薄盒收边/台阶/雨棚/空调/落水管/阳台/百叶)、统一色板、实例化一批次。
   旧版假在哪: 盒子贴立面图 + 外面再叠一套错位的立体窗 + 班牌面糊假亮窗 +
   后加的空调落水管基座又叠一层, 一栋楼四套细节打架。现在只剩一套, 逐栋对照片:
   教学楼 灰首层/粉红砖/米白顶层/粗白腰线/开敞走廊白柱红栏板/北面大窗百叶条
   行政楼 米白 + 深灰竖鳍 + 蓝灰窗阵列   宿舍 红砖 + 阳台栏杆 + 空调逐间
   蓝顶馆 红棕砖 + 窄高白框窗 + 大挑檐   食堂 整面玻璃 + 白板带
   校园事实不变: 三栋教学楼西侧连廊/东西楼梯/连廊男女厕/无校服/不挂崇德楼。 */
(function buildFacadeRelief(){
  var L={white:[],cream:[],glass:[],glass2:[],glass3:[],dark:[],brown:[],grey:[],greyrail:[],
         steel:[],lit:[],ac:[],snow:[],blue:[],rail:[],green:[],louver:[],wallin:[],red:[]};
  var pipes=[];
  function put(list,x,y,z,w,h,d){L[list].push([x,y,z,w,h,d])}
  function facer(r,face){
    var len=(face==="s"||face==="n")?r.w:r.d;
    return {len:len,face:face,put:function(list,u,y,out,l,h,dep){
      if(face==="s")put(list,r.x+u,y,r.z+r.d/2+out,l,h,dep);
      else if(face==="n")put(list,r.x-u,y,r.z-r.d/2-out,l,h,dep);
      else if(face==="e")put(list,r.x+r.w/2+out,y,r.z-u,dep,h,l);
      else put(list,r.x-r.w/2-out,y,r.z+u,dep,h,l);
    }};
  }
  var GLASS=["glass","glass2","glass3"];
  /* 窗原语: 洞口阴影 + 凹进玻璃 (三色交替, 固定种子) + 四边框 + 竖梃 + 横梃 + 挑出窗台 */
  function win(F,u,y,w,h,o){
    o=o||{}; var fr=o.frame||"dark", out=o.out||0, seed=Math.abs(Math.round(u*7+y*13));
    F.put("dark",u,y,out+.03,w+.18,h+.18,.07);
    F.put(o.glass||GLASS[seed%3],u,y,out+.07,w,h,.05);
    if(o.lit)F.put("lit",u,y,out+.11,w*.94,h*.94,.03);
    F.put(fr,u,y+h/2+.05,out+.11,w+.2,.11,.16);
    F.put(fr,u-w/2-.05,y,out+.11,.11,h+.1,.16);
    F.put(fr,u+w/2+.05,y,out+.11,.11,h+.1,.16);
    F.put(o.sill||"white",u,y-h/2-.07,out+.15,w+.34,.1,.3);
    var n=o.mull!=null?o.mull:Math.max(1,Math.round(w/1.15));
    for(var i=1;i<n;i++)F.put(fr,u-w/2+w*i/n,y,out+.1,.07,h,.07);
    if(o.transom!==0)F.put(fr,u,y+h*.24,out+.1,w,.07,.07);
  }
  /* 门原语: 门框 + 深棕门扇 + 门上小窗 + 把手位 */
  function door(F,u,Y,o){
    o=o||{}; var w=o.w||1.02, h=2.12, out=o.out||0;
    F.put("dark",u,Y+h/2,out+.03,w+.2,h+.14,.08);
    F.put("brown",u,Y+h/2,out+.08,w,h,.09);
    F.put(o.lit?"lit":"glass2",u,Y+1.62,out+.14,w*.52,.62,.04);
    F.put("white",u,Y+h+.1,out+.1,w+.3,.12,.18);
    F.put("steel",u+w/2-.13,Y+1.05,out+.17,.05,.3,.06);
  }
  /* 空调外机原语 */
  function acUnit(F,u,y,out){
    F.put("ac",u,y,out+.24,.84,.6,.34);
    F.put("dark",u-.14,y,out+.43,.46,.46,.04);
    F.put("grey",u+.27,y,out+.43,.2,.42,.04);
    F.put("steel",u-.28,y-.4,out+.16,.06,.2,.26);
    F.put("steel",u+.28,y-.4,out+.16,.06,.2,.26);
  }
  /* 参数表: 开间/窗洞/节奏全部米制, 改楼只改这一行 */
  var SPEC={
    teach:{unit:9.6, corr:2.35, col:.52, railH:1.08, winW:4.9, winH:1.92, sill:.92},
    dorm:{bay:3.73, winW:1.15, winH:1.5, sill:.92},
    grey:{bay:3.85, winW:1.78, winH:2.02, sill:.88},
    hall:{bay:5.6, winW:1.12, winH:5.4},
    canteen:{bay:3.83, winH:2.9}
  };
  var teachZ={ "-72":"lide","-104":"teach2","-136":"teach3" };
  mapRects.filter(function(r){return r.h&&r.floors}).forEach(function(r){
    var FH=r.h/r.floors, tid=(r.style==="teach"&&r.x===28)?teachZ[String(r.z)]:null;
    return;   /* 全部建筑已由 Blender 重建 campus.glb 替代 (见下方加载器),
                 程序化立面细节不再叠加, 避免与 GLB 重叠穿模。
                 注意: 下面整段是死代码, L.lit 永远为空——夜里亮窗
                 已在 01c buildNightWindows 真建 (A137), 别再往这里加。 */
    var sp=SPEC[r.style]||SPEC.teach;
    ["s","n","e","w"].forEach(function(face){
      var F=facer(r,face), len=F.len, long=len>=20, fi,Y,c,u;
      /* 勒脚 + 檐口线脚 + 积雪压顶 (每面都有厚度) */
      F.put("grey",0,.3,.09,len+.3,.6,.2);
      if(typeof snowCover!=="undefined")F.put("snow",0,r.h+.16,.24,len+.5,.13,.52);
      /* 落水管: 两角, 长面再加中段 */
      [-len/2+.7,len/2-.7].concat(len>44?[0]:[]).forEach(function(uu){
        var q={s:[r.x+uu,r.z+r.d/2+.2],n:[r.x-uu,r.z-r.d/2-.2],
               e:[r.x+r.w/2+.2,r.z-uu],w:[r.x-r.w/2-.2,r.z+uu]}[face];
        pipes.push([q[0],r.h/2,q[1],r.h]);
      });

      if(r.style==="teach"){
        /* 连廊口 (西端 x=0.5) 不许有窗/栏板/柱子挡: 南面 teach2/3、北面 lide/teach2 */
        var bridgeFace=!!tid&&((face==="n"&&tid!=="teach3")||(face==="s"&&tid!=="lide"));
        var hitsBridge=function(wx,half){return bridgeFace&&Math.abs(wx-TEACH_BRIDGE_X)<half+1.95};
        var units=Math.max(3,Math.round((r.w-6)/sp.unit));
        var uw=sp.unit, x0=-(units*uw)/2;
        if(face==="s"){
          /* ---- 开敞外走廊 (灵魂): 白墙退在里面, 白柱红栏板在外面, 中间是真进深 ---- */
          F.put("wallin",0,r.h/2,.05,len-.2,r.h,.1);          /* 走廊内墙: 白墙 (照片) */
          var entU=(tid==="lide")?-2:0;
          for(fi=0;fi<r.floors;fi++){
            Y=fi*FH;
            F.put("white",0,Y+FH-.13,sp.corr/2+.1,len+.4,.26,sp.corr+.5);  /* 走廊楼板 */
            F.put("white",0,Y+FH-.48,sp.corr,len+.3,.46,.3);               /* 板边白梁 */
            if(fi>0)F.put("cream",0,Y+.04,sp.corr/2,len,.09,sp.corr);      /* 走廊地面 */
            for(c=0;c<units;c++){
              u=x0+c*uw+uw/2;
              var lit=((fi*3+c*2)%8)<3;   /* 夜景照片: 教学楼亮窗约三成, 不是整排全亮 */
              if(!hitsBridge(r.x+u-3.55,.61))door(F,u-3.55,Y,{out:.1,lit:lit});   /* 后门 (西) */
              if(!hitsBridge(r.x+u+3.55,.61))door(F,u+3.55,Y,{out:.1,lit:lit});   /* 前门 (东) */
              if(fi===0){
                /* 一楼 (用户2026-12-22照片): 米白墙 + 深色小窗, 不是整面大窗 */
                [-1.7,1.7].forEach(function(off){
                  if(!hitsBridge(r.x+u+off,.66))
                    win(F,u+off,Y+1.78,1.15,1.35,{frame:"dark",out:.1,lit:lit,mull:1,transom:0});
                });
              }else if(!hitsBridge(r.x+u,2.29))
                win(F,u,Y+sp.sill+sp.winH/2,4.4,sp.winH,{frame:"green",out:.1,lit:lit});
              F.put("lit",u,Y+FH-.34,1.25,1.3,.06,.18);                    /* 走廊吊灯 */
              /* 栏板逐跨: 一楼灰色栏板 (照片), 二楼以上红栏板; 入口跨与连廊口留空 */
              [-uw/4,uw/4].forEach(function(off){
                var segWx=r.x+u+off;
                if(hitsBridge(segWx,uw/4))return;
                if(fi===0&&Math.abs(segWx-(r.x+entU)+(entU===0?2.4:0))<1.2)return;   /* 一楼入口开口一跨 */
                F.put(fi===0?"greyrail":"rail",u+off,Y+sp.railH/2+.06,sp.corr,uw/2-sp.col-.06,sp.railH,.16);
                F.put("white",u+off,Y+sp.railH+.13,sp.corr,uw/2-sp.col+.04,.11,.28);
                if(fi>0&&typeof snowCover!=="undefined")
                  F.put("snow",u+off,Y+sp.railH+.24,sp.corr,uw/2-sp.col+.02,.1,.3);
              });
            }
            /* 两端楼梯间: 窄窗 + 门 */
            [-len/2+1.6,len/2-1.6].forEach(function(eu,ei){
              if(fi===0){
                if(!hitsBridge(r.x+eu,.72))
                  win(F,eu,Y+1.78,1.05,1.35,{frame:"dark",out:.1,lit:(fi+ei)%3===0,mull:1,transom:0});
              }else win(F,eu,Y+1.9,1.25,1.9,{frame:"green",out:.1,lit:(fi+ei)%3===0,mull:2});
              if(!hitsBridge(r.x+eu,1.35)){
                F.put(fi===0?"greyrail":"rail",eu,Y+sp.railH/2+.06,sp.corr,2.7,sp.railH,.16);
                F.put("white",eu,Y+sp.railH+.13,sp.corr,2.8,.11,.28);
              }
            });
          }
          /* 白柱: 半开间一根, 通高, 入口那根一层让开 */
          var nCol=units*2;
          for(c=0;c<=nCol;c++){
            var pu=x0+c*(uw/2);
            if(hitsBridge(r.x+pu,0))continue;   /* 连廊口正中的柱子去掉 */
            var skip=Math.abs(pu-entU)<2.4;
            F.put("white",pu,skip?FH+(r.h-FH)/2:r.h/2,sp.corr,sp.col,skip?r.h-FH:r.h,sp.col);
            if(!skip)F.put("grey",pu,.28,sp.corr,.58,.56,.58);
          }
          [-len/2+.25,len/2-.25].forEach(function(pu2){
            F.put("white",pu2,r.h/2,sp.corr,sp.col,r.h,sp.col);
          });
          return;
        }
        if(face==="n"){
          /* ---- 北面 (院落照片): 白柱 + 棕百叶条 + 大块深窗, 窗下白板 ---- */
          for(fi=0;fi<r.floors;fi++){
            Y=fi*FH;
            for(c=0;c<units;c++){
              u=x0+c*uw+uw/2;
              var lit2=((fi*5+c*3)%5)<2;
              [-2.35,2.35].forEach(function(off,oi){
                if(hitsBridge(r.x-(u+off),1.87))return;          /* 连廊口不糊窗 */
                win(F,u+off,Y+.95+1.0,3.55,2.0,{frame:"green",lit:lit2&&oi===0});
                F.put("white",u+off,Y+.62,.1,3.55,.5,.14);        /* 窗下白板 (照片) */
              });
              if(!hitsBridge(r.x-u,.19))F.put("white",u,Y+FH/2,.13,.38,FH,.26);  /* 间中白柱 */
              if(!hitsBridge(r.x-(x0+c*uw),.43))
                F.put("louver",x0+c*uw,Y+FH/2,.11,.85,FH-.3,.2);  /* 棕百叶条 */
              if((fi+c)%2===0&&!hitsBridge(r.x-(u+3.9),.5))acUnit(F,u+3.9,Y+.62,0);
            }
            if(!hitsBridge(r.x-(x0+units*uw),.43))
              F.put("louver",x0+units*uw,Y+FH/2,.11,.85,FH-.3,.2);
            [-len/2+1.6,len/2-1.6].forEach(function(eu){
              win(F,eu,Y+1.95,1.3,1.9,{frame:"green",mull:2});
            });
          }
          return;
        }
        /* 山墙: 只留楼梯间窄高竖窗 (building 里) + 每层一扇小窗, 不糊满 */
        for(fi=0;fi<r.floors;fi++){
          Y=fi*FH;
          win(F,0,Y+1.95,1.5,1.9,{frame:"green",mull:2,lit:fi%3===1});
        }
        return;
      }

      if(r.style==="hall"){
        /* 红棕砖 + 窄高白框窗成对 + 米黄壁柱 + 檐下高窗带 */
        var nh=Math.max(3,Math.round(len/sp.bay)), bwh=len/nh;
        for(c=0;c<nh;c++){
          u=-len/2+c*bwh+bwh/2;
          if(face===r.face&&Math.abs(u)<4.6){ /* 入口门廊那跨只留高窗 */ }
          else [-1.05,1.05].forEach(function(off){
            win(F,u+off,5.55,sp.winW,7.0,{frame:"white",mull:1,lit:(c%4===0&&off>0)});
            F.put("white",u+off,5.55,.12,sp.winW+.1,.12,.1);
          });
          win(F,u,r.h-.72,bwh*.72,.95,{frame:"dark",glass:"glass2",mull:4,transom:0,sill:"cream"});
          F.put("cream",-len/2+c*bwh,r.h/2,.13,.42,r.h-1.2,.28);
        }
        F.put("cream",len/2-.2,r.h/2,.13,.42,r.h-1.2,.28);
        return;
      }

      if(r.style==="canteen"){
        /* 三层整面玻璃 + 白板带挑出, 深色框分格 */
        var nc=Math.max(3,Math.round(len/sp.bay)), bwc=len/nc;
        for(fi=0;fi<r.floors;fi++){
          Y=fi*FH;
          F.put("white",0,Y+FH-.18,.22,len+.4,.38,.5);            /* 白板带 */
          for(c=0;c<nc;c++){
            u=-len/2+c*bwc+bwc/2;
            if(fi===0&&face===r.face&&Math.abs(u)<3.4)continue;   /* 大门 */
            win(F,u,Y+FH/2-.1,bwc-.62,sp.winH,{frame:"dark",mull:3,lit:(c+fi)%3!==1,sill:"grey"});
          }
          for(c=0;c<=nc;c++)F.put("cream",-len/2+c*bwc,Y+FH/2,.14,.3,FH,.3);
        }
        return;
      }

      if(r.style==="bath"){
/* 浴室: 每层一排高窗 (窗台 1.9m, 磨砂玻璃), 层间米白带, 墙上排气口 */
var nb=Math.max(2,Math.round(len/3.4)), bwb=len/nb;
for(fi=0;fi<r.floors;fi++){
Y=fi*FH;
F.put("cream",0,Y+FH-.07,.08,len+.12,.15,.18);
for(c=0;c<nb;c++){
u=-len/2+c*bwb+bwb/2;
if(fi===0&&face===r.face&&Math.abs(u)<2.6)continue; /* 楼门 */
win(F,u,Y+2.35,1.5,.95,{frame:"dark",glass:"glass3",mull:2,transom:0,
lit:((fi*5+c*3)%7)<2});
if(c%2===0)F.put("dark",u+bwb/2-.3,Y+2.9,.1,.42,.42,.1); /* 排气扇口 */
}
}
return;
}
if(r.style==="grey"){
        /* 行政楼: 深灰竖鳍分隔 + 蓝灰窗阵列 + 层间细带 */
        var ng=Math.max(2,Math.round(len/sp.bay)), bwg=len/ng;
        for(fi=0;fi<r.floors;fi++){
          Y=fi*FH;
          F.put("cream",0,Y+FH-.07,.07,len+.1,.14,.16);
          for(c=0;c<ng;c++){
            u=-len/2+c*bwg+bwg/2;
            if(fi===0&&face===r.face&&Math.abs(u)<4.4)continue;   /* 门廊 */
            win(F,u+.28,Y+sp.sill+sp.winH/2,sp.winW,sp.winH,
                {frame:"dark",glass:(fi+c)%3===0?"glass2":"glass",mull:2,lit:((fi*5+c*3)%11)<1});   /* 夜景照片: 行政楼只亮几扇 */
            F.put("dark",u-bwg/2+.32,Y+FH/2,.15,.62,FH-.22,.3);   /* 深灰竖条百叶 */
            for(var lv=0;lv<4;lv++)F.put("grey",u-bwg/2+.32,Y+.7+lv*(FH-1.4)/3,.32,.5,.07,.05);
          }
        }
        return;
      }

      /* 宿舍: 一间一阳台一窗一空调, 金属栏杆, 少量晾衣 */
      if(!long){
        for(fi=0;fi<r.floors;fi++){Y=fi*FH;
          [-4.2,4.2].forEach(function(eu){win(F,eu,Y+1.75,1.2,1.5,{frame:"white",mull:2})});}
        return;
      }
      var nd=Math.max(4,Math.round(len/sp.bay)), bwd=len/nd;
      for(fi=0;fi<r.floors;fi++){
        Y=fi*FH;
        F.put("cream",0,Y+FH-.07,.08,len+.12,.15,.18);            /* 层间米白带 */
        for(c=0;c<nd;c++){
          u=-len/2+c*bwd+bwd/2;
          if(fi===0&&face===r.face&&Math.abs(u)<2.6)continue;     /* 楼门 */
          var lit3=((fi*7+c*3)%7)<2;
          /* 阳台: 板 + 玻璃推拉门 + 金属栏杆 */
          F.put("white",u-.55,Y+.05,.62,2.0,.13,1.3);
          F.put("dark",u-.55,Y+1.18,.04,1.66,2.3,.08);
          F.put("glass2",u-.55,Y+1.18,.09,1.5,2.16,.05);
          if(lit3)F.put("lit",u-.55,Y+1.18,.12,1.42,2.08,.03);
          F.put("white",u-.55,Y+1.18,.13,.08,2.16,.07);
          F.put("steel",u-.55,Y+1.12,1.24,2.0,.06,.06);
          for(var rb=0;rb<7;rb++)F.put("dark",u-1.45+rb*.3,Y+.6,1.24,.035,1.02,.035);
          [-1.52,.42].forEach(function(off){F.put("steel",u+off,Y+1.12,.62,.06,.06,1.28)});
          if(fi>0&&(fi*3+c)%6===2)                                  /* 栏杆上晾的衣服 */
            F.put(["white","red","glass3","cream"][(fi+c)%4],u-.9,Y+.78,1.3,.62,.72,.04);
          win(F,u+1.12,Y+sp.sill+sp.winH/2,sp.winW,sp.winH,{frame:"white",mull:2,lit:lit3});
          if((fi*3+c)%4!==1)acUnit(F,u+1.12,Y+.48,0);
        }
      }
    });
    /* 屋顶: 脊线 + 檐沟 + 积雪 (平顶整片雪, 坡顶脊雪+檐雪) */
    if(r.flat){
      if(typeof snowCover!=="undefined")put("snow",r.x,r.h+1.16,r.z,r.w-.6,.16,r.d-.6);
    }else{
      var rh=r.roofH||3.2, alongX=r.w>=r.d, baseY=r.h+(r.style==="teach"?.55:.35);
      put("blue",r.x,baseY+rh+.06,r.z,alongX?r.w-4.2:.5,.3,alongX?.5:r.d-4.2);
      if(typeof snowCover!=="undefined"){
        put("snow",r.x,baseY+rh+.26,r.z,alongX?r.w-3.8:1.5,.15,alongX?1.5:r.d-3.8);
        [-1,1].forEach(function(sd){
          if(alongX)put("snow",r.x,baseY+.32,r.z+sd*(r.d/2-.4),r.w-.6,.14,1.7);
          else put("snow",r.x+sd*(r.w/2-.4),baseY+.32,r.z,1.7,.14,r.d-.6);
        });
      }
      [-1,1].forEach(function(sd){
        if(alongX)put("dark",r.x,baseY-.06,r.z+sd*(r.d/2+.66),r.w+1.1,.16,.22);
        else put("dark",r.x+sd*(r.w/2+.66),baseY-.06,r.z,.22,.16,r.d+1.1);
      });
    }
  });
  /* 统一色板 (对照片压过饱和: 红砖不橙, 米白不纯白, 屋顶不黑) */
  var mats={
    white:new THREE.MeshStandardMaterial({color:0xf2ecdd,roughness:.88}),
    cream:new THREE.MeshStandardMaterial({color:0xe2d2ae,roughness:.9}),
    wallin:photoMatRep("brick-cream",38,12,0xf2ead6,.95),
    glass:new THREE.MeshStandardMaterial({color:0x46637c,roughness:.08,metalness:.18,emissive:0x1c2f42,emissiveIntensity:.5}),
    glass2:new THREE.MeshStandardMaterial({color:0x7190a8,roughness:.09,metalness:.16,emissive:0x2c4356,emissiveIntensity:.55}),
    glass3:new THREE.MeshStandardMaterial({color:0x354e64,roughness:.12,metalness:.18,emissive:0x162636,emissiveIntensity:.5}),
    dark:new THREE.MeshStandardMaterial({color:0x3a3e44,roughness:.7}),
    brown:new THREE.MeshStandardMaterial({color:0x5c4034,roughness:.9}),
    grey:new THREE.MeshStandardMaterial({color:0x7d7f82,roughness:.85}),
    greyrail:new THREE.MeshStandardMaterial({color:0x8d979f,roughness:.8}),
    steel:new THREE.MeshStandardMaterial({color:0xb9bec6,roughness:.3,metalness:.7}),
    ac:new THREE.MeshStandardMaterial({color:0xcdd1d5,roughness:.55,metalness:.2}),
    blue:new THREE.MeshStandardMaterial({color:0x33455c,roughness:.6}),
    snow:new THREE.MeshStandardMaterial({color:0xeef1f6,roughness:.95}),
    rail:photoMatRep("brick-pink",3.2,.8,0xd8c0b4,.92),
    red:new THREE.MeshStandardMaterial({color:0xb84a42,roughness:.95}),
    green:new THREE.MeshStandardMaterial({color:0x27392f,roughness:.6}),
    louver:new THREE.MeshStandardMaterial({color:0x5e463a,roughness:.9}),
    /* 夜景照片 (2026-12-23 用户操场夜景): 亮窗以冷白日光灯为主、暖光稀少,
       逐窗明暗不一。Basic 材质 + instanceColor 一份网格全装下, 亮度由
       applySky 调 material.color 标量 (乘 instanceColor)。 */
    lit:new THREE.MeshBasicMaterial({color:0xffffff})};
  var unit=new THREE.BoxGeometry(1,1,1), M=new THREE.Matrix4(),
      Q=new THREE.Quaternion(), V=new THREE.Vector3(), S=new THREE.Vector3();
  Object.keys(L).forEach(function(k){
    if(!L[k].length)return;
    var im=new THREE.InstancedMesh(unit,mats[k],L[k].length);
    L[k].forEach(function(a,i){
      M.compose(V.set(a[0],a[1],a[2]),Q,S.set(a[3],a[4],a[5])); im.setMatrixAt(i,M);
    });
    im.instanceMatrix.needsUpdate=true;
    im.castShadow=!LOWGPU&&(k==="white"||k==="rail"||k==="cream"||k==="dark");
    im.receiveShadow=true;
    if(k==="snow"&&typeof snowCover!=="undefined")snowCover.add(im);
    else scene.add(im);
    if(k==="lit"){window.__nightWins=im; window.__nightWinBase=L[k];   /* 入夜逐间亮要原始尺寸 */
      im.visible=false; im.castShadow=false;
      var _lc=new THREE.Color();
      L[k].forEach(function(a,i){
        var h1=Math.sin(a[0]*12.9898+a[1]*78.233+a[2]*37.719)*43758.5453; h1-=Math.floor(h1);
        var h2=Math.sin(a[0]*26.651+a[1]*11.135+a[2]*83.713)*28001.8384; h2-=Math.floor(h2);
        var b=.5+.5*h2;                                   /* 逐窗明暗 */
        if(a[4]<.1)_lc.setRGB(1,.82,.58).multiplyScalar(b);        /* 走廊吊灯偏暖 */
        else if(h1<.78)_lc.setRGB(.8,.89,1).multiplyScalar(b);    /* 冷白日光灯 (照片主体) */
        else _lc.setRGB(1,.76,.48).multiplyScalar(b);             /* 少数暖光 */
        im.setColorAt(i,_lc);
      });
      if(im.instanceColor)im.instanceColor.needsUpdate=true}
  });
  var pipeIm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.07,1,7),
    new THREE.MeshStandardMaterial({color:0x9aa0a6,roughness:.45,metalness:.4}),pipes.length);
  pipes.forEach(function(a,i){M.compose(V.set(a[0],a[1],a[2]),Q,S.set(1,a[3],1));pipeIm.setMatrixAt(i,M)});
  pipeIm.instanceMatrix.needsUpdate=true; scene.add(pipeIm);
})();

/* ---- 西侧连廊 (室外): 灰柱 + 绿顶 + 每层楼板深棕栏板 + 连廊上男女厕 ---- */
function teachBridgeExt(z1,z2,wcZ){
  var x=TEACH_BRIDGE_X, FH=3.7, len=Math.abs(z2-z1), cz=(z1+z2)/2;
  var g=new THREE.Group(); g.position.set(x,0,cz); scene.add(g);
  var greyC=mat(0x9a9c98,.8), whiteM=mat(0xf1ead8,.85), brownM=mat(0x8a5a44,.92),
      creamM=mat(0xe0cfa8,.9), darkM=mat(0x2c2c30,.7);
  box(5.6,.18,len+2.4,photoMat("concrete",3.2,0xcaccc8,1),0,.09,0,g);              /* 连廊地面硬化 */
  for(var fi=0;fi<5;fi++){
    var Y=fi*FH;
    if(fi>0){ box(5.2,.26,len+1.6,whiteM,0,Y-.1,0,g);           /* 楼板 */
              box(4.6,.08,len+1.2,mat(0xcac2b0,.9),.2,Y+.06,0,g); }
    /* 东侧深棕栏板 (一层开敞柱廊) */
    if(fi>0){ box(.17,1.08,len+1.2,brownM,2.42,Y+.66,0,g);
              box(.32,.13,len+1.2,whiteM,2.42,Y+1.27,0,g);
              box(.2,.14,len+1.2,darkM,2.42,Y+.16,0,g); }
    /* 西侧栏板, 厕所那段是实体墙 */
    var w0=wcZ-cz;
    [[-len/2-.6,w0-2.3],[w0+2.3,len/2+.6]].forEach(function(seg){
      if(fi===0||seg[1]-seg[0]<.3)return;
      box(.17,1.08,seg[1]-seg[0],brownM,-2.42,Y+.66,(seg[0]+seg[1])/2,g);
      box(.32,.13,seg[1]-seg[0],whiteM,-2.42,Y+1.27,(seg[0]+seg[1])/2,g);
    });
    /* 厕所间: 红砖米黄带 + 高小窗 + 两扇门 + 男女牌 */
    var wc=new THREE.Group(); wc.position.set(-1.35,Y,w0); g.add(wc);
    box(2.3,FH-.2,4.6,photoMat("brick-pink",1.35),0,(FH-.2)/2,0,wc);   /* 红砖实体墙, 不贴立面图 */
    box(2.44,.3,4.74,creamM,0,FH-.35,0,wc);
    [-1.5,0,1.5].forEach(function(dz){                          /* 西墙高小窗 */
      box(.1,.62,.95,darkM,-1.18,2.55,dz,wc);
      box(.06,.5,.82,new THREE.MeshStandardMaterial({color:0x33485e,roughness:.2,metalness:.3}),-1.24,2.55,dz,wc);
    });
    [["f",-1.18],["m",1.18]].forEach(function(q){   /* 北门女、南门男: 面朝厕所左男右女 (同 teachWcGender) */
      box(.12,2.25,1.02,mat(0x3d2c22,.6),1.18,1.13,q[1],wc);    /* 门开向连廊 */
      box(.06,.6,.6,darkM,1.26,1.72,q[1],wc);
      var sn=wcSignMesh(q[0]); sn.rotation.y=Math.PI/2;
      sn.position.set(1.18,2.62,q[1]); wc.add(sn);   /* 贴厕所砖墙 */
    });
    /* 走廊灯 */
    for(var lz=-len/2+1.2;lz<len/2;lz+=2.6)
      box(.24,.07,1.0,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff0d0,emissiveIntensity:1.4}),
        .7,Y+FH-.42,lz,g).castShadow=false;
  }
  /* 灰柱 + 柱础 */
  [-len/2+.2,-len/6,len/6,len/2-.2].forEach(function(dz){[-2.42,2.42].forEach(function(dx){
    box(.4,18.5,.4,greyC,dx,9.25,dz,g); box(.64,.6,.64,mat(0x6d6f72,.85),dx,.3,dz,g);
    for(var f=0;f<5;f++)box(.58,.17,.58,creamM,dx,f*FH+FH-.7,dz,g);
  })});
  /* 绿顶: 双坡绿金属顶 + 脊 + 檐口 (照片绿顶连廊) */
  var greenM=new THREE.MeshStandardMaterial({color:0x1f6a5e,roughness:.42,metalness:.25,side:THREE.DoubleSide});
  [-1,1].forEach(function(sd){
    var slab=box(3.4,.14,len+2.6,greenM,sd*1.45,19.45,0,g); slab.rotation.z=-sd*.24;
  });
  box(.4,.3,len+2.6,mat(0x175048,.5),0,19.92,0,g);
  box(5.9,.3,len+2.2,creamM,0,18.68,0,g);
  for(var sz=-len/2;sz<=len/2;sz+=1.3)box(5.7,.06,.09,mat(0x175048,.5),0,19.52,sz,g).castShadow=false;
  /* 两端进楼洞口: 暗门洞 + 米白框, 每层都有 */
  [[z1,1],[z2,-1]].forEach(function(e){
    for(var fi2=0;fi2<5;fi2++){
      var Y2=fi2*FH, zz=e[0]-cz+e[1]*.12;
      /* 开敞洞口后真小厅 (旧版深色平面): 地面/侧墙/后墙教室门窗/灯带,
         中轴无门无墙, 步行穿过才换室内 */
      var _hz=zz-e[1]*1.5;
      box(3.9,.1,3.2,mat(0xcac2b0,.9),.5,Y2+.02,_hz,g).castShadow=false;
      box(3.9,.16,3.2,mat(0xf0ece0,.95),.5,Y2+3.28,_hz,g).castShadow=false;
      [-1.85,2.85].forEach(function(sx){
        box(.18,3.2,3.2,mat(0xefe9da,.96),sx,Y2+1.6,_hz,g).castShadow=false;});
      box(3.9,3.2,.2,mat(0xf1ebdc,.96),.5,Y2+1.6,zz-e[1]*3.1,g).castShadow=false;
      box(1.06,2.42,.1,mat(0x3d2c22,.55),-.6,Y2+1.21,zz-e[1]*2.95,g).castShadow=false;
      box(1.7,1.7,.1,new THREE.MeshStandardMaterial({color:0x8fb0c0,roughness:.15,metalness:.2}),
        1.55,Y2+1.95,zz-e[1]*2.97,g).castShadow=false;
      box(1.6,.07,.18,new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xfff0d0,emissiveIntensity:1.6}),
        .5,Y2+3.02,_hz,g).castShadow=false;
      box(4.2,.26,.32,whiteM,.5,Y2+3.14,zz,g);
      [-1.45,2.45].forEach(function(dx){box(.26,3.05,.32,whiteM,dx,Y2+1.52,zz,g)});
    }
  });
  colliders.push({x1:x-2.6,x2:x-.1,z1:wcZ-2.3,z2:wcZ+2.3});    /* 厕所间实体, 连廊地面可穿行 */
  mapRects.push({x:x,z:cz,w:5,d:len,c:"#7a5c48",name:"西侧连廊"});
}

/* ================= 真实双跑楼梯间模板 (2026-12-21 重做) =================
   用户截图反馈: 踏步悬空漂浮、台阶过大、扶手一根粗斜杆、墙面空、顶板悬空。
   本模板按真实学校楼梯尺度参数化, 每栋多层楼东西两部共用:
   层高按楼型 (教学/实验3.7 宿舍3.3 行政3.9 食堂4.2 两馆4.5), 半层一跑,
   踏步高≈0.154m 踏面深0.28m 梯段净宽1.9m 梯井0.24m 休息平台1.75m 楼层平台1.85m,
   实体踏步块+斜梯板(板底平整)+梯梁, 水磨石踏面带防滑条, 不锈钢扶手0.95m+密竖杆
   +靠墙扶手, 白墙+1.15m墙裙(随梯段斜走), 休息平台大窗/侧窗真开洞看得见院落,
   楼层大字牌/安全出口/吸顶灯/灭火器箱, 顶层有顶板, 地面层梯下储物间。
   官方文件无楼梯间详图, 以上为学校通用真实尺度, 未确证标语一概不编。 */
function stairSpec(fh){
  var half=fh/2, risers=Math.max(8,Math.round(half/.155));
  var s={half:half,risers:risers,riser:half/risers,tread:.28,fw:1.9,well:.24,
         entry:1.85,land:1.75};
  s.run=(risers-1)*s.tread;
  s.len=s.entry+s.run+s.land;
  return s;
}
function geoBatch(g){
  var bags={};
  function bag(kind,material){
    var k=kind+"|"+material.uuid;
    if(!bags[k])bags[k]={kind:kind,mat:material,list:[]};
    return bags[k];
  }
  return {
    box:function(material,w,h,d,x,y,z,rz,ry){
      var q=new THREE.Quaternion().setFromEuler(new THREE.Euler(0,ry||0,rz||0));
      bag("box",material).list.push(new THREE.Matrix4().compose(
        new THREE.Vector3(x,y,z),q,new THREE.Vector3(w,h,d)));
    },
    tube:function(material,r,ax,ay,az,bx,by,bz){
      var a=new THREE.Vector3(ax,ay,az), b=new THREE.Vector3(bx,by,bz);
      var v=b.clone().sub(a), len=v.length(); if(len<.001)return;
      var q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());
      bag("cyl",material).list.push(new THREE.Matrix4().compose(
        a.add(b).multiplyScalar(.5),q,new THREE.Vector3(r,len,r)));
    },
    flush:function(){
      Object.keys(bags).forEach(function(k){
        var b=bags[k]; if(!b.list.length)return;
        var im=new THREE.InstancedMesh(
          b.kind==="box"?new THREE.BoxGeometry(1,1,1):new THREE.CylinderGeometry(1,1,1,10),
          b.mat,b.list.length);
        b.list.forEach(function(m,i){im.setMatrixAt(i,m)});
        im.instanceMatrix.needsUpdate=true;
        im.castShadow=!LOWGPU; im.receiveShadow=true; g.add(im);
      });
      bags={};
    }
  };
}
/* 楼板: 顶面真实尺度瓷砖 / 板底白 / 板边米白 (天花不再是地砖) */
function slabMesh(g,w,d,x,y,z,thick){
  var t=thick||.22, edge=mat(0xdccfb4,.9), under=mat(0xf3eee0,.96);
  var m=new THREE.Mesh(new THREE.BoxGeometry(w,t,d),
    [edge,edge,floorMat("tile",w,d),under,edge,edge]);
  m.position.set(x,y-t/2,z); m.receiveShadow=true; m.castShadow=false; g.add(m);
  return m;
}
/* 带窗洞的墙: rects=[u1,u2,y1,y2], place(uC,yC,uL,yL) 落一块墙板 */
function wallWithHoles(len,hgt,rects,place){
  var xs=[0,len], ys=[0,hgt];
  rects.forEach(function(r){xs.push(r[0],r[1]); ys.push(r[2],r[3])});
  function clean(a,hi){
    a=a.map(function(v){return Math.max(0,Math.min(hi,v))}).sort(function(p,q){return p-q});
    return a.filter(function(v,i){return i===0||v-a[i-1]>.005});
  }
  xs=clean(xs,len); ys=clean(ys,hgt);
  for(var j=0;j<ys.length-1;j++){
    var y1=ys[j],y2=ys[j+1], runStart=null;
    for(var i=0;i<=xs.length-1;i++){
      var solid=false;
      if(i<xs.length-1){
        var uc=(xs[i]+xs[i+1])/2, yc=(y1+y2)/2;
        solid=!rects.some(function(r){return uc>r[0]&&uc<r[1]&&yc>r[2]&&yc<r[3]});
      }
      if(solid&&runStart===null)runStart=xs[i];
      if(!solid&&runStart!==null){
        place((runStart+xs[i])/2,(y1+y2)/2,xs[i]-runStart,y2-y1); runStart=null;
      }
    }
  }
}
function floorSignMesh(n,label){
  return new THREE.Mesh(new THREE.PlaneGeometry(.86,1.06),
    new THREE.MeshStandardMaterial({roughness:.5,map:inTex("flsign"+n+label,220,272,function(c,W,H){
      c.fillStyle="#f6f3ea";c.fillRect(0,0,W,H);
      c.fillStyle="#24365a";c.fillRect(0,0,W,26);c.fillRect(0,H-26,W,26);
      c.strokeStyle="#24365a";c.lineWidth=5;c.strokeRect(8,8,W-16,H-16);
      c.fillStyle="#24365a";c.textAlign="center";
      c.font="900 138px Georgia,serif";c.fillText(String(n),W/2,168);
      c.font="700 40px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText(label,W/2,232);
    })}));
}
function exitSignMesh(){
  return new THREE.Mesh(new THREE.PlaneGeometry(.72,.26),
    new THREE.MeshBasicMaterial({side:THREE.DoubleSide,map:inTex("exitsign",360,130,function(c,W,H){
      c.fillStyle="#0a7a3d";c.fillRect(0,0,W,H);
      c.fillStyle="#ffffff";c.textAlign="center";
      c.font="900 62px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText("安全出口",W/2-16,86);
      c.font="900 66px sans-serif";c.fillText("›",W-34,90);
    })}));
}
/* 一部楼梯: o={x0 入口线, dir +1向东/-1向西, label 东楼梯/西楼梯}
   南跑向内上行 → 休息平台 → 北跑折返, 与走廊同层平台连通, 逐层步行。 */
function buildStairwell(o){
  var g=buildingG, S=bState.stair, FH=FLOOR_H, D=bState.D;
  var n=bState.b.floors.length, f=bState.flights, roof=!!bState.b.roof;
  var ceil=f*FH+(roof?2.85:FH);
  var B=geoBatch(g), dir=o.dir;
  function X(u){return o.x0+dir*u}
  var wallM=mat(0xf1ebdc,.96), wainsM=mat(0xb7c0b2,.55), trimM=mat(0x5d6a60,.7),
      bodyM=mat(0xcac0aa,.8), soffitM2=mat(0xeae2cf,.92), darkM=mat(0x2e3a36,.55),
      steelM=new THREE.MeshStandardMaterial({color:0xb9c0c8,roughness:.28,metalness:.82}),
      glassM=new THREE.MeshStandardMaterial({color:0xaecad8,roughness:.08,metalness:.15,
        transparent:true,opacity:.26,side:THREE.DoubleSide}),
      treadM=new THREE.MeshStandardMaterial({roughness:.34,map:inTex("terrazzo",256,256,function(c,W,H){
        c.fillStyle="#d3cab8";c.fillRect(0,0,W,H);
        for(var i=0;i<2400;i++){
          c.fillStyle=["#b8ad97","#e6dfcd","#8f8471","#c2b6a0","#6e6455"][i%5];
          c.fillRect((i*73)%W,(i*149)%H,2.6,2.6);
        }
        c.strokeStyle="rgba(120,110,92,.7)";c.lineWidth=2;c.strokeRect(1,1,W-2,H-2);
      })}),
      nosingM=mat(0x3d3a34,.75), lampM=new THREE.MeshStandardMaterial({color:0xffffff,
        emissive:0xfff0d0,emissiveIntensity:1.9,roughness:.4});
  var ang=Math.atan2(S.half,S.run+S.tread), slopeLen=Math.hypot(S.run+S.tread,S.half);

  /* ---- 窗洞: 南墙楼层平台窗 + 休息平台窗; 端墙休息平台大窗 ---- */
  var southWins=[], endWins=[];
  for(var fi=0;fi<n;fi++)southWins.push([.28,1.78,fi*FH+1.2,fi*FH+Math.min(FH-.45,2.85)]);
  if(roof)southWins.push([.28,1.78,n*FH+1.05,ceil-.35]);
  for(var fj=0;fj<f;fj++){
    southWins.push([S.len-1.62,S.len-.28,fj*FH+S.half+1.2,
      Math.min(ceil-.3,fj*FH+S.half+2.8)]);
    endWins.push([D/2-1.3,D/2+1.3,fj*FH+S.half+1.05,
      Math.min(ceil-.3,fj*FH+S.half+2.85)]);
  }
  if(!roof)endWins.push([D/2-1.3,D/2+1.3,f*FH+1.2,ceil-.45]);
  function windowUnit(rect,place){
    /* place(material,uC,yC,uL,yL,thick,off)  off: 相对墙面中心线偏移 */
    var u1=rect[0],u2=rect[1],y1=rect[2],y2=rect[3], w=u2-u1, h=y2-y1;
    if(h<.4)return;
    place(glassM,(u1+u2)/2,(y1+y2)/2,w,h,.03,.02);
    place(darkM,(u1+u2)/2,y2-.045,w+.08,.09,.3,0);
    place(darkM,(u1+u2)/2,y1+.045,w+.08,.09,.3,0);
    place(darkM,u1+.045,(y1+y2)/2,.09,h,.3,0);
    place(darkM,u2-.045,(y1+y2)/2,.09,h,.3,0);
    var bays=Math.max(2,Math.round(w/.72));
    for(var i=1;i<bays;i++)place(darkM,u1+w*i/bays,(y1+y2)/2,.06,h-.08,.12,0);
    place(darkM,(u1+u2)/2,y2-h*.3,w-.06,.06,.12,0);          /* 上部开启扇横梃 */
    place(mat(0xe8e0cc,.8),(u1+u2)/2,y1-.035,w+.16,.07,.4,0); /* 窗台板 */
  }
  /* 南墙 (真开洞, 窗外就是院落) */
  wallWithHoles(S.len,ceil,southWins,function(uc,yc,ul,yl){
    B.box(wallM,ul,yl,.24,X(uc),yc,D/2);
  });
  southWins.forEach(function(r){
    windowUnit(r,function(m,uc,yc,ul,yl,th,off){B.box(m,ul,yl,th,X(uc),yc,D/2+off)});
  });
  /* 北墙整面 */
  B.box(wallM,S.len,ceil,.24,X(S.len/2),ceil/2,-D/2);
  /* 端墙 + 休息平台大窗 */
  wallWithHoles(D,ceil,endWins,function(uc,yc,ul,yl){
    B.box(wallM,.24,yl,ul,X(S.len),yc,-D/2+uc);
  });
  endWins.forEach(function(r){
    windowUnit(r,function(m,uc,yc,ul,yl,th,off){B.box(m,th,yl,ul,X(S.len)+dir*off,yc,-D/2+uc)});
  });
  /* 楼梯间横幅 (2026-12-21 用户照片): 深红框+米黄底+红字, 挂在休息平台北墙 */
  if(bState.b.id==="lide"||bState.b.id==="teach2"||bState.b.id==="teach3"){
    for(var bf=0;bf<f;bf++){
      var bn=new THREE.Mesh(new THREE.PlaneGeometry(3.6,.58),new THREE.MeshStandardMaterial({
        map:inTex("stairbanner",1024,165,function(c,W,H){
          c.fillStyle="#4a1f1a";c.fillRect(0,0,W,H);
          c.fillStyle="#e8c07a";c.fillRect(10,10,W-20,H-20);
          c.fillStyle="#f2e4c4";c.fillRect(20,20,W-40,H-40);
          c.fillStyle="#9e1f14";c.textAlign="center";
          c.font="900 52px 'Kaiti SC','KaiTi','Songti SC',serif";
          c.fillText("烈火试真金，逆境试强者，珍惜眼前时，再创更高峰！",W/2,106);
        }),roughness:.8}));
      bn.position.set(X(S.len-2.1),bf*FH+S.half+2.25,-D/2+.16); g.add(bn);
    }
  }
  /* 顶板 + 梁 (不再悬空见天) */
  slabMesh(g,S.len+.3,D+.3,X(S.len/2),ceil+.22,0,.22);
  B.box(soffitM2,.3,.44,D,X(S.entry),ceil-.22,0);
  B.box(soffitM2,.3,.44,D,X(S.entry+S.run),ceil-.22,0);
  /* 地面层整间地坪 */
  slabMesh(g,S.len,D,X(S.len/2),0,0,.18);

  function wainscotFlat(u1,u2,y,side){
    var z=side*(D/2-.135);
    B.box(wainsM,Math.abs(u2-u1),1.15,.03,X((u1+u2)/2),y+.575,z);
    B.box(trimM,Math.abs(u2-u1),.07,.045,X((u1+u2)/2),y+1.18,z);
    B.box(nosingM,Math.abs(u2-u1),.12,.04,X((u1+u2)/2),y+.06,z);
  }
  function railRun(side,base){
    /* 梯井侧不锈钢栏杆: 圆管扶手 + 密竖杆 + 下弦 + 立柱; 靠墙扶手 */
    var z=side*(S.well/2+.09);
    var yA=side>0?base:base+FH, yB=base+S.half;   /* 入口端 / 平台端楼面 */
    function yAt(u){return yA+(yB-yA)*Math.max(0,Math.min(1,(u-S.entry+.14)/(S.run+S.tread)))}
    B.tube(steelM,.032,X(S.entry-.12),yA+.95,z,X(S.entry+S.run+.1),yB+.95,z);
    B.tube(steelM,.014,X(S.entry+.02),yA+.14,z,X(S.entry+S.run-.02),yB+.14,z);
    for(var u=S.entry+.08;u<S.entry+S.run;u+=.14)
      B.tube(steelM,.011,X(u),yAt(u)+.02,z,X(u),yAt(u)+.92,z);
    [S.entry+.04,S.entry+S.run/2,S.entry+S.run-.04].forEach(function(u){
      B.tube(steelM,.026,X(u),yAt(u),z,X(u),yAt(u)+.96,z);
    });
    var wz=side*(D/2-.24);
    B.tube(steelM,.028,X(S.entry-.05),yA+.92,wz,X(S.entry+S.run+.05),yB+.92,wz);
    for(var u2=S.entry+.3;u2<S.entry+S.run;u2+=1.05)
      B.tube(steelM,.01,X(u2),yAt(u2)+.9,side*(D/2-.13),X(u2),yAt(u2)+.92,wz);
  }
  function flight(base,side){
    var zc=side*(S.well/2+S.fw/2);
    for(var k=0;k<S.risers-1;k++){
      var u1=S.entry+k*S.tread;
      var top=side>0?base+(k+1)*S.riser:base+FH-(k+1)*S.riser;
      /* 实体踏步块 (踢面+踏面一体, 向下扎进斜板, 绝不悬空) */
      B.box(bodyM,S.tread,.30,S.fw,X(u1+S.tread/2),top-.15,zc);
      /* 水磨石踏面, 踏口出挑 0.03 */
      var nose=side>0?u1:u1+S.tread, inDir=side>0?1:-1;
      B.box(treadM,S.tread+.035,.032,S.fw-.02,
        X(u1+S.tread/2-inDir*.012),top+.008,zc);
      /* 防滑条: 踏口后一道深色嵌条 */
      B.box(nosingM,.055,.012,S.fw-.14,X(nose+inDir*.075),top+.026,zc);
    }
    /* 斜梯板: 板底一整面平整斜面 + 侧边梁 */
    var midY=(side>0?base+S.half/2:base+S.half+S.half/2)-.13;
    var rz=(side>0?dir:-dir)*ang;
    B.box(soffitM2,slopeLen+.3,.23,S.fw+.02,X(S.entry+S.run/2),midY,zc,rz);
    B.box(mat(0xd8cdb2,.85),slopeLen+.3,.44,.07,X(S.entry+S.run/2),midY+.05,
      side*(S.well/2+.02),rz);
    /* 墙裙随梯段斜走 + 收口线 */
    var wz=side*(D/2-.135);
    B.box(wainsM,slopeLen+.1,1.12,.03,X(S.entry+S.run/2),
      (side>0?base+S.half/2:base+S.half+S.half/2)+.4,wz,rz);
    B.box(trimM,slopeLen+.1,.07,.045,X(S.entry+S.run/2),
      (side>0?base+S.half/2:base+S.half+S.half/2)+.99,wz,rz);
    railRun(side,base);
  }
  var fi2, base;
  for(fi2=0;fi2<f;fi2++){
    base=fi2*FH;
    flight(base,1); flight(base,-1);
    /* 休息平台: 整块楼板 + 平台梁 + 墙裙 + 梯井端栏杆 + 吸顶灯 */
    slabMesh(g,S.land,D-.1,X(S.entry+S.run+S.land/2),base+S.half,0,.2);
    B.box(soffitM2,.26,.46,D-.2,X(S.entry+S.run+.1),base+S.half-.32,0);
    wainscotFlat(S.entry+S.run,S.len,base+S.half,1);
    wainscotFlat(S.entry+S.run,S.len,base+S.half,-1);
    B.box(wainsM,.03,1.15,D-.3,X(S.len)-dir*.135,base+S.half+.575,0);
    B.box(trimM,.045,.07,D-.3,X(S.len)-dir*.135,base+S.half+1.18,0);
    var gu=S.entry+S.run+.03;
    B.tube(steelM,.032,X(gu),base+S.half+.95,-(S.well/2+.09),X(gu),base+S.half+.95,S.well/2+.09);
    for(var zz=-.14;zz<=.15;zz+=.14)
      B.tube(steelM,.011,X(gu),base+S.half+.02,zz,X(gu),base+S.half+.92,zz);
    var lampY=fi2<f-1?base+FH+S.half-.24:ceil-.05;
    B.tube(lampM,.2,X(S.entry+S.run+S.land/2),lampY-.07,0,X(S.entry+S.run+S.land/2),lampY,0);
    B.tube(mat(0x9aa0a6,.4),.21,X(S.entry+S.run+S.land/2),lampY,0,X(S.entry+S.run+S.land/2),lampY+.04,0);
  }
  /* 每层楼层平台: 楼板只到梯段口 (楼梯洞口真开) + 墙裙/楼层牌/出口灯/灭火器 */
  for(fi2=0;fi2<=f;fi2++){
    base=fi2*FH;
    if(fi2>0){
      slabMesh(g,S.entry,D-.1,X(S.entry/2),base,0,.22);
      B.box(soffitM2,.26,.46,D-.2,X(S.entry-.1),base-.34,0);   /* 洞口边梁 */
    }
    if(fi2<n||roof){
      wainscotFlat(0,S.entry,base,1); wainscotFlat(0,S.entry,base,-1);
      var lpY=fi2<f?base+FH-.26:ceil-.05;
      B.tube(lampM,.2,X(S.entry/2),lpY-.07,0,X(S.entry/2),lpY,0);
      B.tube(mat(0x9aa0a6,.4),.21,X(S.entry/2),lpY,0,X(S.entry/2),lpY+.04,0);
    }
    if(fi2<n){
      var sn=floorSignMesh(fi2+1,bState.b.floors[fi2].n);
      sn.position.set(X(S.entry/2),base+2.02,-D/2+.16); g.add(sn);
      var ex=exitSignMesh();
      ex.position.set(X(.12),base+Math.min(2.84,FH-.42),.92); ex.rotation.y=Math.PI/2; g.add(ex);
      B.tube(mat(0x6a6e74,.5),.012,X(.12),base+2.79,.92,X(.12),Math.min(ceil,base+FH-.2),.92);
      /* 灭火器箱 (平台北角) */
      B.box(mat(0xb0271c,.5),.62,.68,.24,X(.42),base+.34,-D/2+.28);
      B.box(mat(0xf2e8d8,.5),.4,.2,.02,X(.42),base+.48,-D/2+.41);
      B.box(mat(0x7e1a12,.5),.64,.05,.26,X(.42),base+.7,-D/2+.28);
    }
  }
  /* 顶层无上行梯段时, 洞口南侧加栏杆 (真实做法, 不让人掉下去) */
  if(!roof){
    var ty=f*FH, gu2=S.entry-.02;
    B.tube(steelM,.032,X(gu2),ty+1.05,S.well/2,X(gu2),ty+1.05,D/2-.15);
    B.tube(steelM,.014,X(gu2),ty+.55,S.well/2,X(gu2),ty+.55,D/2-.15);
    for(var z2=S.well/2+.07;z2<D/2-.12;z2+=.14)
      B.tube(steelM,.011,X(gu2),ty+.02,z2,X(gu2),ty+1.02,z2);
  }
  /* 地面层梯下储物间: 北跑下封墙 + 小门 (不是黑洞) */
  B.box(wallM,.18,FH-.4,S.fw+.1,X(S.entry),(FH-.4)/2,-(S.well/2+S.fw/2));
  B.box(mat(0x4a4238,.7),.08,2.0,.86,X(S.entry)-dir*.1,1.0,-1.1);
  B.box(darkM,.1,.1,1.0,X(S.entry)-dir*.1,2.05,-1.1);
  B.tube(steelM,.016,X(S.entry)-dir*.18,1.02,-.78,X(S.entry)-dir*.18,1.02,-.66);
  /* 入口门框梁 + 楼梯牌 (走廊里一眼认得出) */
  for(fi2=0;fi2<n;fi2++){
    B.box(mat(0xe6dcc2,.88),.34,.5,D,X(.02),fi2*FH+FH-.25,0);
    var pl=plateMesh(o.label,false);
    pl.scale.set(.72,.8,1);
    pl.position.set(X(-.16),fi2*FH+FH-.25,-.78);   /* 贴在入口梁面上 (旧版在梁底下悬着) */
    pl.rotation.y=dir>0?-Math.PI/2:Math.PI/2; g.add(pl);
  }
  if(roof){
    /* 楼梯间顶层出屋面门: 门框 + 半开的门 + 牌子 */
    var ry=f*FH;
    B.box(wallM,.2,ceil-ry,1.2,X(.05),ry+(ceil-ry)/2,-D/2+.6);
    B.box(wallM,.2,ceil-ry,1.2,X(.05),ry+(ceil-ry)/2,D/2-.6);
    B.box(wallM,.2,ceil-ry-2.25,D-2.4,X(.05),ry+2.25+(ceil-ry-2.25)/2,0);
    B.box(darkM,.26,.12,1.24,X(.05),ry+2.28,0);
    var leaf=box(.06,2.18,1.02,mat(0x3c4a58,.45),0,0,0,g);
    leaf.position.set(X(.55),ry+1.09,-.95); leaf.rotation.y=dir*.9;
    var rp=plateMesh("楼顶",false); rp.scale.set(.66,.8,1);
    rp.position.set(X(.17),ry+2.56,0); rp.rotation.y=dir>0?Math.PI/2:-Math.PI/2; g.add(rp);   /* 贴出屋面门上方墙面 */
    var ex2=exitSignMesh(); ex2.position.set(X(.3),ry+2.1,0);
    ex2.rotation.y=Math.PI/2; g.add(ex2);
    [-.26,.26].forEach(function(_o){   /* 出口灯两根吊杆连到过梁 */
      B.tube(mat(0x6a6e74,.5),.012,X(.3),ry+2.22,_o,X(.3),ry+2.34,_o);});
  }
  B.flush();
  return o;
}
/* 楼梯区地面高度: 与几何同一套参数, 脚踩真实踏步面 (2026-12-22 用户实测穿模:
   旧版用斜面直线算高度, 脚有一半时间陷进踏步里 7cm。改成踏步台阶面:
   第 k 级踏面顶高与 buildStairwell 里实体踏步块逐级对齐, 跟脚平滑在
   checkThresholds 里做, 上下楼是一级一级踩上去的。) */
function stairCandidates(st,x,z,cands){
  var S=bState.stair, FH=FLOOR_H, f=bState.flights;
  var u=(x-st.x0)*st.dir;
  if(u<-.02||u>S.len+.05)return false;
  if(u<S.entry){
    for(var i=0;i<=f;i++)cands.push(i*FH);
  }else if(u>S.entry+S.run){
    for(var j=0;j<f;j++)cands.push(j*FH+S.half);
  }else{
    var k=Math.max(0,Math.min(S.risers-2,Math.floor((u-S.entry)/S.tread)));
    for(var q=0;q<f;q++)
      cands.push(z>0?q*FH+(k+1)*S.riser:q*FH+FH-(k+1)*S.riser);
  }
  return true;
}
/* 楼梯碰撞: 梯井栏杆不穿、地面层不钻梯下、顶层洞口栏杆 */
function stairCollide(lx,lz,y){
  var S=bState.stair, FH=FLOOR_H, f=bState.flights;
  (bState.stairs||[]).forEach(function(st){
    var u=(lx-st.x0)*st.dir;
    if(u<S.entry-.4||u>S.len+.1)return;
    /* 梯井栏杆: 人有半径, 中心线离井口至少 0.34, 不许贴着栏杆穿到对面梯段
       (穿过去地面高度会跳一整跑, 这就是实测的穿模) */
    if(u>S.entry-.05&&u<S.entry+S.run&&Math.abs(lz)<.34)lz=lz>=0?.34:-.34;
    /* 休息平台梯井端栏杆: 绕过栏杆端头再横穿, 不从栏杆中间穿 */
    if(u>S.entry+S.run-.02&&u<S.entry+S.run+.38&&Math.abs(lz)<.34)
      lx=st.x0+st.dir*(S.entry+S.run+.38);
    /* 地面层北跑下储物间封墙: 挡在墙面处, 不是墙前 0.32m 的空气墙 */
    if(lz<0&&y<1.0&&u>S.entry-.05)lx=st.x0+st.dir*(S.entry-.05);
    /* 顶层无上行梯段的洞口栏杆 */
    if(!bState.b.roof&&lz>0&&y>f*FH-.6&&u>S.entry-.05)lx=st.x0+st.dir*(S.entry-.05);
  });
  return [lx,lz];
}

/* ---- 室内楼外实景: 地面/院落铺装/树池行道树/绿篱/对面楼 (走廊和楼梯窗望出去是校园, 不是虚空) ---- */
function ctxGround(g,base,w,d,x,z,y,scale){
  var m;
  if(typeof snow!=="undefined"&&snow&&base!==null)
    m=new THREE.MeshStandardMaterial({color:0xdfe5ec,roughness:.95});
  else if(base&&base.map){
    var t=base.map.clone(); t.needsUpdate=true;
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/(scale||6),d/(scale||6));
    m=new THREE.MeshStandardMaterial({map:t,color:base.color||0xffffff,roughness:1});
  }else m=base;
  var p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);
  p.rotation.x=-Math.PI/2; p.position.set(x,y,z); p.receiveShadow=true; g.add(p);
  return p;
}
function ctxTree(g,x,z,s,pit){
  var snowing=(typeof snow!=="undefined"&&snow);
  if(pit!==false){
    box(1.9,.34,1.9,mat(0x8d8880,1),x,.17,z,g);
    box(1.62,.1,1.62,mat(snowing?0xe9edf2:0x4c3f30,1),x,.36,z,g);
  }
  /* 和室外同一套枝干: 雪天只剩光枝桠, 平时叶簇有空档 */
  return __placeTree(makeTree("broad",__posSeed(x+31,z-7),snowing),x,z,(s||1)*.92,g);
}
function buildInteriorContext(b){
  var g=buildingG, W=bState.W, D=bState.D, FH=FLOOR_H;
  var snowing=(typeof snow!=="undefined"&&snow);
  var night=snowing||(typeof timeMin!=="undefined"&&(timeMin>1080||timeMin<380));
  var teach=!!TEACH_LINKS[b.id]||b.id==="lab"||b.id==="labW";
  var xMin=bState.xMin, xMax=bState.xMax, midX=(xMin+xMax)/2, lenX=xMax-xMin;
  /* 大地面先铺死 (旧版室内在校园地面之外, 一抬头就是蓝虚空) */
  ctxGround(g,grassMat,340,260,midX,26,-.16,5);
  /* 本楼散水 + 南院落: 灰方砖硬化 / 红砖格栅带 / 路 / 草坪带, 不填一整片草 */
  ctxGround(g,plazaMat,lenX+34,26,midX,D/2+13,-.07,1.6);
  ctxGround(g,paveMat,lenX+34,3.2,midX,D/2+2.4,-.045,1.6);
  ctxGround(g,roadMat,lenX+90,7,midX,D/2+29.5,-.06,3.2);
  ctxGround(g,plazaMat,30,60,xMax+15,4,-.07,1.6);
  ctxGround(g,plazaMat,30,60,xMin-15,4,-.07,1.6);
  ctxGround(g,roadMat,7,120,xMax+34,6,-.06,3.2);
  ctxGround(g,roadMat,7,120,xMin-34,6,-.06,3.2);
  /* 本楼基座 + 墙脚绿篱 (从栏板低头看, 楼是落在地上的) */
  box(lenX+.7,.55,D+(bState.roomDepth||0)+1.1,mat(0x8d8880,1),midX,-.05,-(bState.roomDepth||0)/2,g);  /* 基座托住走廊+房间带 */
  var hedgeM=new THREE.MeshStandardMaterial({color:snowing?0xb9c4c2:0x33502c,roughness:1,flatShading:true});
  for(var hx=xMin+2;hx<xMax-1;hx+=4.4){
    if(Math.abs(hx-bState.entranceX)<3.2)continue;
    var hm=new THREE.Mesh(new THREE.IcosahedronGeometry(1,1),hedgeM);
    hm.scale.set(2.15,.3,.42); hm.position.set(hx,.34,D/2+1.05);
    hm.castShadow=true; g.add(hm);
  }
  /* 院落方形树池两排 + 石球 + 宣传栏 + 路灯 */
  var ti;
  for(ti=0;ti<8;ti++){
    var tx=xMin+5+ti*(lenX-6)/7;
    if(Math.abs(tx-bState.entranceX)>3.4)ctxTree(g,tx,D/2+9,.84+(ti%3)*.06);
    ctxTree(g,tx+3.2,D/2+19,.86+((ti+1)%3)*.07);
  }
  for(ti=0;ti<6;ti++){
    var ball=new THREE.Mesh(new THREE.SphereGeometry(.34,14,10),mat(0x9a9c98,.6));
    ball.position.set(bState.entranceX-7.5+ti*3,.34,D/2+4.6); ball.castShadow=true; g.add(ball);
  }
  [xMin+9,xMax-9].forEach(function(bx){
    box(.14,2.2,.14,mat(0x5a6068,.5),bx-1.5,1.1,D/2+5.6,g);
    box(.14,2.2,.14,mat(0x5a6068,.5),bx+1.5,1.1,D/2+5.6,g);
    box(3.5,1.5,.12,mat(0x33424e,.6),bx,1.75,D/2+5.6,g);
    var bd=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.26),
      new THREE.MeshStandardMaterial({map:classBoardTex(),roughness:.8}));
    bd.position.set(bx,1.75,D/2+5.5); bd.rotation.y=Math.PI; g.add(bd);
    box(3.7,.1,.5,mat(0x2e3d55,.6),bx,2.6,D/2+5.6,g);
  });
  for(ti=0;ti<5;ti++){
    var lx=xMin+6+ti*(lenX-8)/4;
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,7,8),mat(0x6a7078,.45));
    pole.position.set(lx,3.5,D/2+24.5); g.add(pole);
    box(1.5,.09,.34,mat(0x3c424c,.5),lx,7.05,D/2+24.5,g);
    box(1.3,.06,.24,new THREE.MeshStandardMaterial({color:0xffffff,
      emissive:0xffe2b0,emissiveIntensity:night?2.4:.08}),lx,6.97,D/2+24.5,g).castShadow=false;
  }
  /* 两端和北边: 行道树 + 远楼, 楼梯间端窗望出去也有校园 */
  for(ti=0;ti<7;ti++){
    ctxTree(g,xMax+9+(ti%2)*5,-16+ti*7,1+((ti*2)%3)*.09,ti%2===0);
    ctxTree(g,xMin-9-(ti%2)*5,-14+ti*7,.96+((ti*3)%3)*.09,ti%2===1);
    var _ntx=xMin+4+ti*(lenX-4)/6;
    /* 北边树退到房间带北墙外 (旧版 z=-13, 房间带建起后树会长进教室) */
    if(Math.abs(_ntx+25.3)>3.6)ctxTree(g,_ntx,-(D/2+(bState.roomDepth||8)+3.6)-(ti%2)*4,1.05,false);
  }
  function farBuilding(x,z,w,floors,style,ry){
    /* 窗外远楼与室外同一套: 分色带 + 实体窗阵列 (旧版贴立面图, 走廊里一看就假) */
    var fg=new THREE.Group(); fg.position.set(x,0,z); fg.rotation.y=ry||0; g.add(fg);
    var h=floors*3.6, B=geoBatch(fg);
    var main=style==="grey"?photoMat("brick-cream",1.5,0xe2e6e8)
             :style==="hall"?photoMat("brick-red",1.35)
             :photoMat("brick-pink",1.35),
        top=photoMat("brick-cream",1.5), base=photoMat("block-grey",1.9,0xbfc2c4),
        white=mat(0xf2ecdd,.9),
        glass=new THREE.MeshStandardMaterial({color:0x40586c,roughness:.16,metalness:.3}),
        litW=new THREE.MeshStandardMaterial({color:0xffe0ae,emissive:0xffc978,
          emissiveIntensity:night?1.4:.05,roughness:.4}), dark=mat(0x3a3e44,.7);
    box(w,3.6,12,base,0,1.8,0,fg);
    box(w,h-7.2,12,main,0,3.6+(h-7.2)/2,0,fg);
    box(w,3.6,12,style==="grey"?main:top,0,h-1.8,0,fg);
    B.box(white,w+.34,.38,12.34,0,3.6,0); B.box(white,w+.34,.38,12.34,0,h-3.6,0);
    var bay=style==="dorm"?3.73:4.8, n=Math.max(3,Math.round(w/bay)), bw=w/n;
    for(var f=0;f<floors;f++)for(var c=0;c<n;c++){
      var u=-w/2+c*bw+bw/2, y=f*3.6+1.95;
      [-1,1].forEach(function(sd){
        B.box(dark,style==="dorm"?1.7:3.0,2.0,.1,u,y,sd*6.04);
        B.box(night&&(f*3+c)%4!==1?litW:glass,style==="dorm"?1.5:2.8,1.82,.12,u,y,sd*6.07);
        B.box(white,style==="dorm"?1.9:3.2,.1,.3,u,y-1.05,sd*6.1);
        B.box(dark,.07,1.82,.14,u,y,sd*6.09);
      });
      B.box(white,.34,3.6,.24,-w/2+c*bw,f*3.6+1.8,6.08);
    }
    B.flush();
    var rf=gableRoof(w,12,3.0,ROOF); rf.position.y=h+.2; fg.add(rf);
    box(w+1.1,.45,13.1,mat(0xf2ecdd,1),0,h+.1,0,fg);
    return fg;
  }
  farBuilding(xMax+58,-6,44,5,teach?"teach":"dorm",Math.PI/2);
  farBuilding(xMin-58,2,40,5,teach?"teach":"dorm",Math.PI/2);
  /* 北边远楼让开西侧连廊中轴 (教学楼 bridgeX=-25.3): 旧版正堵在连廊
     远端视线上, 红墙+黑窗挡路 (2026-12-22 用户截图)。东移后连廊
     一眼望穿到下一栋, 北窗外仍有远楼。 */
  farBuilding(midX+22,-38,52,5,teach?"teach":"dorm",0);
  farBuilding(midX+52,66,44,6,"dorm",0);
  farBuilding(midX-58,62,46,5,teach?"teach":"dorm",0);
  farBuilding(midX+6,84,54,6,"dorm",0);
  farBuilding(xMax+62,44,40,5,"dorm",Math.PI/2);
  farBuilding(xMin-62,40,40,5,teach?"teach":"dorm",Math.PI/2);
  for(ti=0;ti<16;ti++){   /* 远处行道树一线, 地平线不裸奔 */
    ctxTree(g,midX-86+ti*11.5,52+(ti%3)*5,1.05,false);
    ctxTree(g,midX-80+ti*11,-30-(ti%2)*6,1.0,false);
  }

  /* ---- 对面楼: 教学楼群做实体开敞走廊立面 (白柱/深棕栏板/暗进深/教室窗), 其余按楼型 ---- */
  var dist=teach?24:21, zF=D/2+dist;
  if(!teach){
    var style=b.id==="admin"||b.id==="annexA"?"grey":b.id==="canteen"?"canteen":
      (b.id==="art"||b.id==="gym")?"hall":"dorm";
    farBuilding(midX,zF+6,Math.max(38,lenX-4),Math.max(3,b.floors.length),style,0);
    return;
  }
  var L=lenX+10, floors=5, hgt=floors*3.7, B=geoBatch(g);
  var brickM=photoMat("brick-pink",1.35,0xe2c4b8,.95), creamM=photoMat("brick-cream",1.5,0xece0c4,.92), whiteM=mat(0xf4eedd,.9),
      darkIn=mat(0xa1745e,.98), railM=mat(0x6e4a3a,.9), frameM=mat(0x2e3a36,.55),
      winM=new THREE.MeshStandardMaterial({color:0x54707f,roughness:.15,metalness:.25}),
      litM=new THREE.MeshStandardMaterial({color:0xffd98c,emissive:0xffb85c,
        emissiveIntensity:night?1.5:.04,roughness:.4});
  /* 主体退在走廊后面: 红砖 + 米黄顶层 + 山墙 */
  box(L,hgt-3.7,11,brickM,midX,(hgt-3.7)/2,zF+2.2+5.5,g);
  box(L,3.7,11,creamM,midX,hgt-1.85,zF+2.2+5.5,g);
  box(1.2,hgt,13.4,brickM,midX-L/2+.6,hgt/2,zF+6.7,g);
  box(1.2,hgt,13.4,brickM,midX+L/2-.6,hgt/2,zF+6.7,g);
  for(var fi=0;fi<floors;fi++){
    var Y=fi*3.7;
    B.box(darkIn,L-1.6,3.7,.3,midX,Y+1.85,zF+2.1);            /* 走廊进深阴影 */
    B.box(whiteM,L+.4,.24,2.6,midX,Y+3.58,zF+1.05);           /* 走廊顶板 */
    B.box(whiteM,L+.4,.46,.34,midX,Y+3.28,zF);                /* 白梁 */
    if(fi>0){
      B.box(railM,L-1.2,1.1,.17,midX,Y+.55,zF);               /* 深棕栏板 1.1m */
      B.box(whiteM,L-1.2,.09,.3,midX,Y+1.14,zF);
      if(snowing)B.box(mat(0xe9edf2,.95),L-1.2,.1,.32,midX,Y+1.24,zF);
    }else{ B.box(mat(0x8d8880,1),L+.6,.5,2.9,midX,.12,zF+1.1);
      /* 一楼灰色栏板 (照片), 中间入口留空 */
      var segW=(L-1.2)/2-2.6;
      [-1,1].forEach(function(sd){
        B.box(mat(0x8d979f,.8),segW,1.08,.17,midX+sd*(2.6+segW/2),Y+.6,zF);
        B.box(whiteM,segW,.09,.3,midX+sd*(2.6+segW/2),Y+1.18,zF);
      });
    }
    /* 教室大窗 + 门, 退在走廊里; 夜里大半亮灯 */
    for(var bx2=midX-L/2+4.2;bx2<midX+L/2-3;bx2+=8.4){
      var lit=night&&((fi*3+Math.round(bx2))%4)!==1;
      B.box(frameM,3.5,1.95,.14,bx2+.6,Y+1.95,zF+1.9);
      B.box(lit?litM:winM,3.3,1.78,.08,bx2+.6,Y+1.95,zF+1.84);
      B.box(frameM,.07,1.78,.1,bx2+.6,Y+1.95,zF+1.8);
      B.box(frameM,.07,1.78,.1,bx2-.5,Y+1.95,zF+1.8);
      B.box(frameM,.07,1.78,.1,bx2+1.7,Y+1.95,zF+1.8);
      [-2.6,3.35].forEach(function(_o){   /* 后门+前门 */
        B.box(mat(0x3d2c22,.6),1.05,2.25,.12,bx2+_o,Y+1.13,zF+1.9);
        B.box(lit?litM:winM,.62,.7,.06,bx2+_o,Y+1.72,zF+1.82);
      });
      B.box(litM,1.5,.07,.22,bx2,Y+3.32,zF+1.1);              /* 走廊灯 */
    }
  }
  for(var cx=midX-L/2+.6;cx<=midX+L/2-.4;cx+=4.2){
    B.box(whiteM,.42,hgt,.42,cx,hgt/2,zF);
    B.box(mat(0x9a948a,.9),.62,.55,.62,cx,.28,zF);
  }
  B.box(creamM,L+1.2,.5,14.2,midX,hgt+.14,zF+6.6);
  B.flush();
  var gold=new THREE.Mesh(new THREE.PlaneGeometry(L*.72,.62),
    new THREE.MeshStandardMaterial({transparent:true,map:railGoldTex(),roughness:.45,metalness:.3}));
  gold.position.set(midX,3.7*3+.55,zF-.12); gold.rotation.y=Math.PI; g.add(gold);
  var gold2=gold.clone(); gold2.position.y=3.7+.55; g.add(gold2);
  var orf=gableRoof(L,13.6,3.4,ROOF); orf.position.set(midX,hgt+.4,zF+6.6); g.add(orf);
  /* 屋檐一排小红旗 */
  var FB=geoBatch(g);
  for(var fx=midX-L/2+2;fx<midX+L/2-1;fx+=3.4){
    FB.tube(mat(0xd8dce0,.4),.018,fx,hgt+.35,zF-.2,fx,hgt+1.75,zF-.2);
    FB.box(mat(0xc0271c,.85),.78,.5,.03,fx+.42,hgt+1.45,zF-.2);
  }
  FB.flush();
}
/* 走廊侧教室窗里看得见的教室 (黑板/吊灯/课桌人头, 不是一面蓝玻璃) */
function corridorWindowTex(lit,kind){
  kind=kind||"class";
  return inTex("corrwin"+kind+(lit?"L":"D"),512,300,function(c,W,H){
    if(kind!=="class"){
      c.fillStyle=lit?"#ece5d4":"#39424e";c.fillRect(0,0,W,H);
      c.fillStyle=lit?"#f4efe0":"#2c343e";c.fillRect(0,0,W,46);
      c.fillStyle=lit?"#fff6da":"#4a545e";c.fillRect(150,26,210,10);
      c.fillStyle=lit?"#cfe0ea":"#46545e";c.fillRect(196,60,130,150);   /* 远侧窗/阳台门 */
      c.fillStyle="rgba(60,70,66,.9)";c.fillRect(258,60,5,150);c.fillRect(196,128,130,5);
      if(kind==="dorm"){   /* 两侧灰金属上下铺 + 粉紫床帘被褥 */
        [18,356].forEach(function(x,sd){
          for(var lv=0;lv<2;lv++){
            var y=92+lv*96;
            c.fillStyle="#7d838c";c.fillRect(x,y-34,8,116);c.fillRect(x+130,y-34,8,116);
            c.fillStyle="#9aa0a8";c.fillRect(x,y+34,138,9);
            c.fillStyle=lv?"#d8c8dc":"#e8d4da";c.fillRect(x+8,y+14,122,22);
            c.fillStyle="#f2ece2";c.fillRect(x+(sd?92:12),y+6,34,14);
            c.fillStyle=lv?"rgba(168,140,180,.85)":"rgba(196,150,168,.85)";
            c.fillRect(x+8,y-30,52,66);
          }
          c.fillStyle="#7d838c";for(var q=0;q<5;q++)c.fillRect(x+104,66+q*26,30,5);
        });
        c.fillStyle=lit?"#c9c2b2":"#2e343c";c.fillRect(0,252,W,48);
      }else{   /* 办公室: 文件柜 + 办公桌 + 显示器 */
        c.fillStyle="#8a94a0";c.fillRect(24,74,120,168);
        c.fillStyle="rgba(50,58,68,.8)";
        for(var i2=0;i2<4;i2++){c.fillRect(32,86+i2*40,104,4);c.fillRect(76,100+i2*40,18,5)}
        c.fillStyle="#a8825e";c.fillRect(356,84,128,150);
        c.fillStyle="rgba(90,66,40,.8)";for(var j=0;j<4;j++)c.fillRect(364,112+j*32,112,5);
        ["#33424e","#7a3a30","#2e5a44","#c8b490"].forEach(function(col,q2){
          c.fillStyle=col;c.fillRect(372+q2*26,86,16,26);c.fillRect(372+q2*26,150,16,26)});
        [70,286].forEach(function(x){
          c.fillStyle="#c4a06a";c.fillRect(x,214,170,14);
          c.fillStyle="#5a6068";c.fillRect(x+10,228,10,52);c.fillRect(x+150,228,10,52);
          c.fillStyle="#22262c";c.fillRect(x+52,168,66,44);
          c.fillStyle=lit?"#bcd2e2":"#33404a";c.fillRect(x+57,173,56,34);
          c.fillStyle="rgba(250,248,240,.95)";c.fillRect(x+126,202,34,12);
        });
      }
      if(!lit){c.fillStyle="rgba(16,22,32,.42)";c.fillRect(0,0,W,H)}
      return;
    }
    c.fillStyle=lit?"#e9e2d0":"#39424e";c.fillRect(0,0,W,H);
    c.fillStyle=lit?"#f4efe0":"#2c343e";c.fillRect(0,0,W,52);
    for(var i=0;i<3;i++){                                   /* 吊挂日光灯 */
      c.fillStyle=lit?"#fff6da":"#4a545e";c.fillRect(50+i*160,30,118,10);
      c.fillStyle="rgba(90,90,90,.8)";c.fillRect(70+i*160,6,3,26);c.fillRect(146+i*160,6,3,26);
    }
    c.fillStyle=lit?"#274d3d":"#1d2c26";c.fillRect(150,72,250,104);   /* 绿黑板 */
    c.fillStyle=lit?"#dfe8e2":"#33404a";c.fillRect(238,82,92,84);     /* 中间大屏 */
    c.fillStyle="rgba(240,240,230,.75)";
    for(var l=0;l<5;l++){c.fillRect(164,90+l*17,58-(l%3)*12,4);c.fillRect(344,90+l*17,42-(l%2)*10,4)}
    c.fillStyle="#c0271c";c.fillRect(262,56,34,20);                     /* 黑板上方国旗 */
    c.fillStyle=lit?"#cfe0ea":"#46545e";c.fillRect(18,66,104,128);     /* 远侧大窗 */
    c.fillStyle="rgba(60,70,66,.9)";c.fillRect(66,66,5,128);c.fillRect(18,124,104,5);
    c.fillStyle=lit?"#b9c4b2":"#2e3830";c.fillRect(0,196,W,16);
    for(var r=0;r<3;r++)for(var q=0;q<7;q++){                            /* 课桌 + 人头 */
      var x=26+q*70+(r%2)*16, y=216+r*30, s=.72+r*.2;
      c.fillStyle=lit?"#d8b078":"#4e463c";c.fillRect(x,y+12*s,52*s,9*s);
      c.fillStyle=lit?"#5a6068":"#2c3036";c.fillRect(x+4,y+20*s,6,14*s);c.fillRect(x+42*s,y+20*s,6,14*s);
      c.fillStyle=["#f0ece2","#33424e","#7a4a52","#e8e2d2","#2c2c30","#c8b490","#4a5a72"][(q+r*2)%7];
      c.fillRect(x+14*s,y-2*s,24*s,16*s);
      c.fillStyle="#2a2320";c.beginPath();c.arc(x+26*s,y-8*s,8.5*s,0,7);c.fill();
      c.fillStyle="rgba(250,248,240,.95)";c.fillRect(x+8*s,y+6*s,20*s,7*s); /* 试卷书堆 */
    }
    if(!lit){c.fillStyle="rgba(16,22,32,.45)";c.fillRect(0,0,W,H)}
  });
}

