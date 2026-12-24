/* 重生之我在新郑二中上高三 · 01a-core-facades.js
   核心/横屏/渲染/材质/立面/地面道路/操场/建筑外观/校门/树木路灯/远景/活校园
   2026-12-23 拆多文件: 与 index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
"use strict";
var $=function(id){return document.getElementById(id)};
/* 版本号单源 (A124): 主菜单页脚 + 留言附带, 同学报问题能对上是哪一版; 与 index.html 的 ?v= 同步 bump */
var GAME_VERSION="2026.12.24 · a241";
/*__groundPureStart*/
/* 人在天上/楼顶不算到场 (A233): 摸橘猫/保洁大爷/翻围栏早有
   y>3 守卫, 其余室外判定只看平面距离——站立德楼楼顶能把课
   「上完」、开无人机隔空收纪念章跟同学说话做活动、飞过校门
   被保安摸兜、夜巡手电逮天上的人、计时跑飞过金圈也冲线。
   统一一把尺: 离地 3 米内才算在场 (主席台 2.93 米照常、
   跳跃/花坛绿篱/看台低排不受影响); 楼里的人由 indoor 状态
   另行放行, 不看这个高度。 */
function groundActOk(y){return !(y>3)}
/*__groundPureEnd*/
/*__capsulePureStart*/
/* 胶囊横向推出 (A234, 借鉴 three-mesh-bvh 胶囊控制器): 旧版
   人物碰撞是点 vs AABB——中心贴到墙面、肩膀书包陷进墙里, 第一
   人称脸贴墙镜头穿墙, 斜撞凸角时最小轴推出逐帧翻轴抖动卡住。
   现在人是半径 CAPSULE_R 的圆 (胶囊横截面): 找盒上最近点, 沿
   法向横向推出到半径处, 贴边走切向分量保留、滑过去不卡死,
   拐角自动圆滑。半径核对: 条目里 0.34 米不能照搬——本校楼梯
   踏面深 0.28 米是真实尺寸 (03a tread=.28), 半径大于踏面深
   上楼会别住, 也不为迁就控制器改建筑; 楼梯/走廊/连廊/门洞
   本就是解析钳制层 (stairCollide/teachCollide, 余量 .26/.56/
   1.68/梯井.34 已含人体), 不走这层。教室课桌间过道 0.5 米
   (05a 桌距 1.2-碰撞宽.7), 半径须 ≤.25 才不堵过道; 躯干半宽
   约 .22, 取 .24。带 h 的台阶/绿篱跨步规则不变: 脚离顶 .66
   内不推 (能跨上/跳上), 太高才横向推出。 */
var CAPSULE_R=.24;
function capsulePushOut(c,p){
  /* 悬空件底高 yb (A283): 牌面/横梁/篮板这类下沿离地两米多的
     薄件, 以前碰撞体只有顶高 h 一把尺——登记了地面就多一堵
     隐形墙, 不登记跳起来头就从牌面里穿过去。现在带 yb 的盒子
     只挡头顶够得着它的人: 脚下+1.74 米标尺头高没到下沿就从
     底下照常走过 (同学/猫同理), 跳起来头进牌面高度才横向推出。 */
  if(c.yb!=null&&p.y+1.74<=c.yb)return;
  if(c.h!=null&&p.y>=c.h-.66)return;
  __capsulePushBody(c,p);
}
function __capsulePushBody(c,p){
  var qx=p.x<c.x1?c.x1:(p.x>c.x2?c.x2:p.x);
  var qz=p.z<c.z1?c.z1:(p.z>c.z2?c.z2:p.z);
  var dx=p.x-qx,dz=p.z-qz,d2=dx*dx+dz*dz;
  if(d2>=CAPSULE_R*CAPSULE_R)return;
  if(d2>1e-9){var d=Math.sqrt(d2);
    p.x=qx+dx/d*CAPSULE_R; p.z=qz+dz/d*CAPSULE_R; return}
  /* 中心已在盒内 (传送落点/高速穿入): 沿最小穿透轴推出盒外+R */
  var dl=p.x-c.x1,dr=c.x2-p.x,dn=p.z-c.z1,ds=c.z2-p.z,
      m=Math.min(dl,dr,dn,ds);
  if(m===dl)p.x=c.x1-CAPSULE_R; else if(m===dr)p.x=c.x2+CAPSULE_R;
  else if(m===dn)p.z=c.z1-CAPSULE_R; else p.z=c.z2+CAPSULE_R;
}
/* 同学走路认实体 (A298): 路线是 2026-12-22 按当时的碰撞采样
   的, 之后 A278-A297 新登记的路灯杆/垃圾桶/绿篱/花箱正压在
   路线上——林小满 [20,-52]->[44,-52] 正穿路灯杆 (28,-52),
   同学路线 x=57 正穿灯杆 (57,90), 同学角色路线点 [28,-52]
   干脆就是灯杆本身; 高三模式每人还带 ±1.65 米偏移, 路边
   道具更躲不开。走路线以前只躲人 (npcReact) 不查实体, 被挤
   时钳墙 (npcClampWalls) 又沿用玩家跨步尺: 脚离顶 .66 内
   不推, 绿篱 .62/花箱 .92 对地面的人全是虚的, 同学趟篱而过
   (A280 记的尾巴)。同学不会跳: 路缘台阶 h<=.34 照常跨,
   再高的台面/绿篱/桶都挡; 头顶牌面 yb>=1.74 照常从底下过。
   硬推会把人卡死在绿篱正中走原地, 所以走路先转向避让
   (同方阵让缝一把尺): 前方 .55/1.05 米两探针, 探进实体
   净空圈就侧向让, 正对长绿篱沿篱面滑到端头/缺口再过;
   钳墙只做兜底不留穿身帧。证据档位: 通用生活常识。 */
function npcBlocks(c){
  if(c.yb!=null&&1.74<=c.yb)return false;
  if(c.h!=null&&c.h<=.34)return false;
  return true;
}
function npcCapsulePushOut(c,p){
  if(npcBlocks(c))__capsulePushBody(c,p);
}
/* 猫认低台面 (A299, A267 尾巴): 橘猫以前跟同学共用钳墙、
   坐标里还没有 y——路缘台阶、绿篱、花箱对它全是墙, 跟人
   绕到篱子后头就贴篱滑到端头, 滑不到就贴篱等跟随过期。
   真猫不绕: 路缘 h<=.34 直接跨, 绿篱 .62/.88、花箱 .92、
   垃圾桶 1.02 这类 h<=1.12 一跃过去 (慢走跃程短就落篱顶
   走过去再跳下), 牌面下沿高过猫头 (.42) 照常从底下过,
   楼墙围栏没 h/太高照旧挡死。hopClear 是这一跃能越过的
   顶高: 起跳头几帧脚还没高过篱顶, 不放行会被胶囊推回
   篱面冻住横移; 跃程内同高以下的低台面一并放行, 高墙
   不在此列。证据档位: 通用生活常识。 */
function catBlocks(c,feetY,hopClear){
  if(c.yb!=null&&feetY+.42<=c.yb)return false;
  if(c.h!=null){
    if(c.h<=.34)return false;
    if(feetY>=c.h-.05)return false;
    if(hopClear!=null&&c.h<=hopClear)return false;
  }
  return true;
}
function catCapsulePushOut(c,p,feetY,hopClear){
  if(catBlocks(c,feetY,hopClear))__capsulePushBody(c,p);
}
function catCanHop(c,feetY){
  return c.h!=null&&c.yb==null&&c.h>.34&&c.h<=1.12&&c.h>feetY+.34;
}
function catHopVy(h,feetY){   /* 跃顶高过台面 .30, 重力 11 同 updateCat */
  return Math.sqrt(2*11*Math.max(.2,h+.30-feetY));
}
function catSupportY(cols,x,z,feetY){
  var gy=0;
  if(x>136.4&&x<144.6&&Math.abs(z-8)<40)   /* 门前广场台地, 同 groundY */
    gy=x<142.5?.36:Math.max(0,.36-(x-142.5)*.2);
  for(var i=0;i<cols.length;i++){var c=cols[i];
    if(c.h!=null&&c.yb==null&&c.h>gy&&c.h<=1.12&&c.h<=feetY+.34&&
       x>c.x1&&x<c.x2&&z>c.z1&&z<c.z2)gy=c.h;
  }
  return gy;
}
/* 猫雪脚印步距 (A330): 同学/玩家雪地留印 (A269), 橘猫走过去
   雪面干干净净, 只会甩爪子。按走过的距离攒 .34 米一爪
   (猫步比人步密), 返回 [余数, 这一帧落几爪]。纯逻辑可单测。 */
function catPrintStep(acc,dist){
  acc+=dist; var n=0;
  while(acc>=.34){acc-=.34;n++}
  return [acc,n];
}
function npcAvoidSteer(x,z,ux,uz,cols,out){
  out.x=0; out.z=0;
  var R=.46;
  for(var i=0;i<cols.length;i++){
    var c=cols[i];
    if(!npcBlocks(c))continue;
    for(var pi=0;pi<2;pi++){
      var t=pi?.55:1.05, w=pi?1:.62;
      var px=x+ux*t, pz=z+uz*t;
      var qx=px<c.x1?c.x1:(px>c.x2?c.x2:px);
      var qz=pz<c.z1?c.z1:(pz>c.z2?c.z2:pz);
      var vx=px-qx, vz=pz-qz, d=Math.hypot(vx,vz);
      if(d>=R)continue;
      if(d>1e-4){
        var s=(R-d)/R*w;
        out.x+=vx/d*s; out.z+=vz/d*s;
      }else{
        /* 探针已进盒内 (正对长绿篱/墙面): 沿行进方向的垂直
           方向让, 往离盒中心更远的一侧滑; 正对中心时取定侧,
           不逐帧翻面抖动。 */
        var cx=(c.x1+c.x2)/2-x, cz=(c.z1+c.z2)/2-z;
        var cross=ux*cz-uz*cx, side=cross>0?1:-1;
        out.x+=uz*side*w; out.z+=-ux*side*w;
      }
    }
  }
  var m=Math.hypot(out.x,out.z);
  if(m>1.15){out.x*=1.15/m; out.z*=1.15/m}
  return out;
}
/* 起身落点 (A281): 坐/趴/躺是传送进家具里的姿势 (课桌椅/沙发/
   床铺), 家具补上实体后, 起身第一帧胶囊在盒内被最小穿透轴推出,
   课桌行间隙 .16 米塞不下胶囊直径 .48, 两排课桌间来回推、朝桌
   方向走不动。起身时若真陷在家具碰撞里, 在 1.2 米内找最近的
   胶囊净空位滑过去 (偏向玩家推的方向, 沙发茶几间要滑到茶几
   外侧才算出来, 半径给到 2.2 米), 没陷不挪、找不到不挪。 */
function poseExitSpot(cols,p,dirx,dirz,bnd){
  function clear(x,z){
    if(bnd&&(x<bnd.x1||x>bnd.x2||z<bnd.z1||z>bnd.z2))return false;
    for(var i=0;i<cols.length;i++){var c=cols[i];
      if(c.yb!=null&&p.y+1.74<=c.yb)continue;   /* 悬空件不挡起身 (A283) */
      if(c.h!=null&&p.y>=c.h-.66)continue;
      var qx=x<c.x1?c.x1:(x>c.x2?c.x2:x), qz=z<c.z1?c.z1:(z>c.z2?c.z2:z);
      var dx=x-qx,dz=z-qz;
      if(dx*dx+dz*dz<CAPSULE_R*CAPSULE_R-.0004)return false;
    }
    return true;
  }
  if(clear(p.x,p.z))return null;
  var dl=Math.hypot(dirx,dirz)||1, ux=dirx/dl, uz=dirz/dl, best=null,bs=1e9;
  for(var r=.25;r<=2.21;r+=.12)for(var k=0;k<16;k++){
    var a=k*Math.PI/8, ox=Math.cos(a)*r, oz=Math.sin(a)*r;
    var score=r-.55*(ox*ux+oz*uz);
    if(score<bs&&clear(p.x+ox,p.z+oz)){bs=score;best=[p.x+ox,p.z+oz]}
  }
  return best;
}
/* 高速分步 (A235, A234 留的尾巴): 胶囊推出只看落点, 一帧步子
   比墙厚+直径还大就整个人跳过墙去——开放世界 ×5 变速跑一帧
   0.62 米 (60 帧)、卡顿 dt 钳 .07 时 2.6 米, 薄墙/围栏/伸缩门/
   梯井栏杆全能穿; 北墙与进房间的判定带只有约 1 米深, 一步
   跨过去判定以为人已经在房间里、不再拦, 人就卡在墙后假室内。
   修法是 BVH 控制器同款分步: 一帧位移切成每步 ≤.2 米 (小于
   胶囊半径 .24, 相邻两步的胶囊重叠, 墙再薄也必被某一步碰上),
   逐段走逐段 collide。正常跑速 60 帧一帧 .12 米=1 步, 行为与
   旧版逐值一致; 30 帧 2 步、×5 卡顿 13 步, 上限 64 步盖住
   飞行 ×5 的最大一帧 (约 10.9 米)。 */
function moveStepCount(dx,dz){
  var d=Math.hypot(dx,dz);
  if(!(d>.2))return 1;
  var n=Math.ceil(d/.2);
  return n>64?64:n;
}
/*__capsulePureEnd*/
/*__camPureStart*/
/* 镜头避障 (A236): 旧版室外镜头拉近有个最小值——不管墙离人多近,
   镜头至少退到 1.5 米外。背贴教学楼墙站 (胶囊半径 .24, 墙面离
   人中心约 .24 米), 镜头目标点算出在墙后 1.2 米多, 整面墙糊脸
   还能看进楼里假室内; 绕墙角转镜头时目标点在墙外、平滑跟随的
   直线却切进建筑, 镜头在墙里停半秒。现在拉近只认墙面: 停在
   入墙点前 .18 米, 墙贴得再近也不越过入墙点一半; 跟随完再对
   实际镜头位置查一遍人到镜头线段, 切进建筑就当场钳回墙外。
   镜头被墙逼到 .95 米内时人物退场 (同望远镜到眼前), 不再后脑
   勺糊满屏; 离开墙镜头拉开人物自动回来。 */
function camRayBoxT(ox,oz,dx,dz,c){
  var t0=0,t1=1;
  if(Math.abs(dx)<1e-6){ if(ox<c.x1||ox>c.x2)return -1; }
  else{ var ta=(c.x1-ox)/dx,tb=(c.x2-ox)/dx;
    if(ta>tb){var tt=ta;ta=tb;tb=tt;} t0=Math.max(t0,ta); t1=Math.min(t1,tb); }
  if(Math.abs(dz)<1e-6){ if(oz<c.z1||oz>c.z2)return -1; }
  else{ var tc=(c.z1-oz)/dz,td=(c.z2-oz)/dz;
    if(tc>td){var tu=tc;tc=td;td=tu;} t0=Math.max(t0,tc); t1=Math.min(t1,td); }
  if(t0>t1||t1<0)return -1;
  return t0;
}
function camPullT(best,rayLen){
  if(!(best<1))return 1;
  var len=Math.max(rayLen,.001);
  var t=best-.18/len;                       /* 停在墙面前 .18 米 */
  var floor=Math.min(best*.5,.34/len);      /* 墙再近也不进墙 */
  return Math.max(t,floor);
}
function camPlayerHidden(dist,binoAmt){return binoAmt>=.82||dist<.95}
/*__camPureEnd*/
/*__personPureStart*/
/* 人与人分离 (A237): 同学给玩家让 0.95 米以前是纯渐进退让,
   退让只改坐标不查碰撞——把人顶到墙边能一路推进墙里、树干
   里、围栏外 (npcReact 现在挪完钳墙, 见 04a npcClampWalls)。
   分离本身再加一条 0.5 米硬底线兜底: 高刷屏 dt 小、或慢速
   顶人时渐进退让一帧补不回身体半径和 (约 0.46 米), 挤进
   0.5 米内当帧补足; 0.95 米舒适圈的渐进退让不变。同学背靠
   墙退无可退时 (钳完墙再量), 玩家被顶回 0.42 米外。 */
function npcSepPush(d,closing,dt){
  if(!(d<.95))return 0;
  var soft=(.95-d)*Math.min(1,Math.max(0,dt)*(closing>2?14:8));
  var hard=d<.5?.5-d:0;
  return Math.max(soft,hard);
}
function npcCorneredPush(d){return d<.42?.42-d:0}
/* 整队人群实体 (A239): 跑操方阵/球场 3v3 是实例化整队, 以前
   没接单人碰撞, 冲进去能从人身上穿过去。身体圈硬底线跟同学
   同一把尺 (中心距 0.5 米); 方阵学生见玩家在前方 3.4 米内、
   横向差 0.8 米内先侧身让缝: 目标横向偏移让出 0.64 米净空,
   封顶 0.55 米不撞进邻列 (列距 1.25 米); 正对着时往队边让
   (edge 由列号定), 人过去 (along<-1.3) 返回 null 平滑回队。 */
function crowdBodyPush(d,r){return d<r?r-d:0}
function crowdDodgeTarget(along,lat,edge){
  if(along>3.4||along<-1.3||Math.abs(lat)>.8)return null;
  var away=lat>.04?-1:(lat<-.04?1:edge);
  var t=lat+away*.64;
  return Math.max(-.55,Math.min(.55,t));
}
/* 同学也进整队实体 (A240): 方阵让缝以前只认玩家, 同学 NPC
   站跑道上四个班照样穿身、走过球场运球人也穿。让缝目标改
   对玩家+全体同学逐个算、取偏移最大那个 (crowdDodgePick);
   身体圈硬推出抽成 crowdPushOut, 玩家和同学共用同一把尺,
   正中心重合退回人群来向。没挤到返回 null 不分配。 */
function crowdDodgePick(cur,along,lat,edge){
  var t=crowdDodgeTarget(along,lat,edge);
  return t!=null&&(cur==null||Math.abs(t)>Math.abs(cur))?t:cur;
}
function crowdPushOut(px,pz,bx,bz,r,hx,hz){
  var dx=px-bx,dz=pz-bz;
  if(dx>r||dx<-r||dz>r||dz<-r)return null;
  var d=Math.hypot(dx,dz),push=crowdBodyPush(d,r);
  if(push<=0)return null;
  if(d>.01)return [px+dx/d*push,pz+dz/d*push];
  return [px-hx*push,pz-hz*push];
}
/* 走廊散步的人也让路 (A241): 楼里走廊来回走的同学/老师/巡楼
   的岳主任以前是参数化直线——固定车道 z=±.95 从一头走到另一
   头, 不躲玩家也不躲同层同伴, 站走廊中间他直接从你身上穿过
   去, 两人同层同车道也互穿 (室外同学 A237、整队 A239/A240、
   屋里站着的人 A238 都接了实体, 就剩这批走动的人)。让法同
   方阵: 前方 3.4 米内、横向差 .85 米内侧身让到净空 .62 米,
   目标 z 钳在走廊内 [-1.55,1.42] (北墙 -2.2、栏板内侧约
   1.94, 身体半径 .24 不蹭墙不蹭栏); 正对着时往 edge 指定的
   那侧让 (玩家挡路往走廊中线让, 同伴挡路按序号分两侧, 不
   往同一边挤)。人过去 (along<-1.2) 返回 null 平滑回车道。 */
function corridorDodgeZ(baseZ,along,lat,edge){
  if(along>3.4||along<-1.2||Math.abs(lat)>.85)return null;
  var away=lat>.04?-1:(lat<-.04?1:edge);
  var t=baseZ+lat+away*.62;
  return Math.max(-1.55,Math.min(1.42,t));
}
/*__personPureEnd*/
window.addEventListener("error",function(e){if(window.__loadFailed)return;var l=$("loadTx");if(l&&$("loading")&&!$("loading").classList.contains("hidden"))l.textContent="校园没打开，点下面重新加载试试";if(typeof __loadRetry==="function")__loadRetry()});
if(matchMedia("(pointer:coarse)").matches||"ontouchstart" in window)document.body.classList.add("touch");

/* ============ 横屏 (2026-12-21 同学反馈: 没办法横屏) ============
   微信/内嵌浏览器常常锁竖屏, 转手机没反应。点「横屏」先试系统全屏+锁横屏;
   宿主不给, 游戏自己把整个画面转 90 度 (画布/HUD/摇杆/按钮一起), 手机横过来照样玩。
   真横屏矮屏和转屏共用 body.land 的紧凑布局。 */
var fakeLand=false, __landReq=0;   /* 横屏请求序号 (A125): 取消/重按后旧定时器不许再把画面转过去 */
function VW(){return fakeLand?innerHeight:innerWidth}
function VH(){return fakeLand?innerWidth:innerHeight}
function layoutViewport(){
  if(fakeLand&&innerWidth>innerHeight)fakeLand=false;   /* 宿主真转过来了, 别转两次 */
  var app=$("app");
  if(fakeLand){
    app.style.width=innerHeight+"px"; app.style.height=innerWidth+"px";
    app.style.right="auto"; app.style.bottom="auto";
    app.style.transform="translate("+innerWidth+"px,0) rotate(90deg)";
  }else{
    app.style.width=""; app.style.height=""; app.style.right=""; app.style.bottom="";
    app.style.transform="";
  }
  document.body.classList.toggle("fakeLand",fakeLand);
  document.body.classList.toggle("land",VW()>VH()&&VH()<=560);
  var isLand=VW()>VH();
  if($("btnLand"))$("btnLand").textContent=fakeLand?"竖":"横";
  if($("landSt"))$("landSt").textContent=fakeLand?"回竖屏":isLand?"已横屏":"横屏";
  if($("btnLandMenu"))$("btnLandMenu").textContent=fakeLand?"回竖屏":"横屏玩";
  if(typeof renderer!=="undefined"&&renderer&&typeof camera!=="undefined"&&camera){
    camera.aspect=VW()/VH(); camera.fov=camera.aspect<0.8?74:58; camera.updateProjectionMatrix();
    renderer.setSize(VW(),VH());
  }
}
function setFakeLand(on){
  fakeLand=!!on; layoutViewport();
  if(on&&typeof toast==="function"&&typeof mode!=="undefined"&&mode!=="menu")
    toast("横屏了","把手机横过来。摇杆在左手、互动在右手，再点右上「竖」能转回去。");
}
function toggleLandscape(){
  var req=++__landReq;
  if(fakeLand){setFakeLand(false); return}
  if(innerWidth>innerHeight){
    if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen();
    else if(typeof toast==="function")toast("已经是横屏","校园宽敞了。想竖着玩把手机转回来就行。");
    return;
  }
  var done=false;
  function fallback(){ if(!done&&req===__landReq){done=true; setFakeLand(true)} }
  try{
    var el=document.documentElement;
    var fs=el.requestFullscreen?el.requestFullscreen():null;
    var chain=(fs&&fs.then)?fs:Promise.reject(new Error("no fullscreen"));
    chain.then(function(){
      if(screen.orientation&&screen.orientation.lock)return screen.orientation.lock("landscape");
      throw new Error("no orientation lock");
    }).then(function(){
      setTimeout(function(){
        if(req!==__landReq)return;
        if(innerWidth>innerHeight){done=true; layoutViewport()} else fallback();
      },380);
    }).catch(fallback);
    setTimeout(function(){ if(req===__landReq&&innerWidth<=innerHeight)fallback() },900);
  }catch(e){ fallback() }
}
["btnLand","btnLandMenu","btnLandPause","rotateHint"].forEach(function(id){
  var b=$(id); if(b)b.addEventListener("click",function(e){e.preventDefault(); toggleLandscape()});
});
addEventListener("orientationchange",function(){setTimeout(layoutViewport,120)});

/* ============ renderer / scene ============ */
/* 弱 GPU / 软件渲染自动降档 (真机保持全效果) */
var LOWGPU=(function(){
  try{
    var c=document.createElement("canvas"),gl=c.getContext("webgl2")||c.getContext("webgl");
    if(!gl)return true;
    var ext=gl.getExtension("WEBGL_debug_renderer_info");
    var name=ext?String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)):"";
    return /SwiftShader|llvmpipe|Software|Basic Render/i.test(name);
  }catch(e){return false}
})();
var IS_TOUCH=("ontouchstart" in window)||(navigator.maxTouchPoints||0)>0;
/* 手机性能档 (A148, 用户实测特别卡+发烫, 卡到二楼都上不去):
   粗指针为主 + 小屏才算手机, 触屏笔记本仍走桌面档。手机关抗锯齿
   (MSAA 带宽大户)、像素比起步 1.0、阴影改普通 PCF+768、远平面
   和雾收近做深度剔除; 帧率还低时 06a 的自动降档再往下压。 */
var IS_PHONE=IS_TOUCH&&matchMedia("(pointer:coarse)").matches&&
  Math.min(screen.width||9999,screen.height||9999)<900;
/*__particleCountPureStart*/
/* 手机粒子减量 (A153): 雪2400/雨2200/落叶260 每帧 CPU 逐个算位置再整表
   上传 GPU, 手机只留约六成——密度在 150m 范围内仍够看, 算和传都省四成。 */
function particleCountFor(isPhone,desktopCount){
  return isPhone?Math.round(desktopCount*.58):desktopCount;
}
/*__particleCountPureEnd*/
var renderer;
/* alpha/stencil 关掉 (A150): 场景和白模都有不透明背景、不用模板,
   手机少一块绘图缓冲带宽和显存。 */
try{renderer=new THREE.WebGLRenderer({antialias:!LOWGPU&&!IS_PHONE,alpha:false,stencil:false,powerPreference:"high-performance"})}
catch(e){window.__loadFailed=true;var _lt=$("loadTx");
  if(_lt)_lt.textContent="这个浏览器没打开三维画面（WebGL）。换个浏览器，或关掉省电/无痕模式再试。";
  if(typeof __loadRetry==="function")__loadRetry(); throw e}
renderer.setPixelRatio(LOWGPU?.3:Math.min(devicePixelRatio||1,IS_PHONE?1.0:IS_TOUCH?1.25:1.75));
renderer.setSize(VW(),VH());
renderer.shadowMap.enabled=!LOWGPU;
renderer.shadowMap.type=IS_PHONE?THREE.PCFShadowMap:THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping; renderer.toneMappingExposure=1.12;
renderer.domElement.setAttribute("role","img");
renderer.domElement.setAttribute("aria-label","新郑市第二中学新校区三维校园");
$("gl").appendChild(renderer.domElement);
/* 黑屏抢救 (2026-12-23 用户手机实测: HUD 在、校园全黑):
   iOS 内嵌浏览器 GPU 内存吃紧时会丢 WebGL 上下文, 不 preventDefault 就永远恢复不了,
   画布只剩背景色。丢了先稳住, 恢复后把材质/贴图/阴影全部标脏重传。 */
var glLost=false;
renderer.domElement.addEventListener("webglcontextlost",function(e){
  e.preventDefault(); glLost=true;
  if(typeof toast==="function")toast("画面恢复中","手机把图形资源收走了，正在把校园重新画回来，稍等一下。");
});
renderer.domElement.addEventListener("webglcontextrestored",function(){
  glLost=false; glRecover("context");
  if(typeof toast==="function")toast("画面回来了","校园重新画好了，接着玩。");
});
function glRecover(why){
  try{
    var __roots=(typeof scene!=="undefined"&&typeof __sceneRoots==="function")
      ?__sceneRoots():[];   /* 含摘出去的室外/室内组 (A159) */
    /* 远处同学整组摘出场景 (A156), 上下文恢复时也要标脏重传 */
    if(typeof npcs!=="undefined")npcs.forEach(function(n){if(!n.g.parent)__roots.push(n.g)});
    if(typeof friends!=="undefined")friends.forEach(function(n){if(!n.g.parent)__roots.push(n.g)});
    ["xiaoman","yue","patrol"].forEach(function(k){
      if(typeof window[k]!=="undefined"&&window[k]&&!window[k].parent)__roots.push(window[k])});
    __roots.forEach(function(root){root.traverse(function(o){
      if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(function(m){
        m.needsUpdate=true;
        ["map","emissiveMap","roughnessMap","metalnessMap","normalMap","alphaMap"].forEach(function(k){
          if(m[k])m[k].needsUpdate=true});
      })}
    })});
    renderer.shadowMap.needsUpdate=true;
    if(typeof layoutViewport==="function")layoutViewport();
  }catch(e){}
}
var scene=new THREE.Scene();
/* 静态矩阵冻结 (A152): 楼/树/地面/实例化批次摆好就不再动, 以前每帧
   还逐个重算本地矩阵 (全校几千个对象, 手机 CPU 白烧)。冻结后只在
   真改位置/缩放处手动 updateMatrix (树冠换季 __styleTree 已补)。
   只冻确证静态的: 树/建筑组/geoBatch/深度分块/campus GLB/路灯实例/
   亮窗/落叶层/门卫; 人物/门/扇叶/车流等会动的都不碰。 */
function __freeze(o){ if(!o)return o; o.updateMatrix(); o.matrixAutoUpdate=false; return o }
function __freezeTree(o){ if(!o)return o; o.traverse(function(c){__freeze(c)}); return o }
/* 世界矩阵冻结 (A154): A152 只冻了本地矩阵, 每帧 updateMatrixWorld
   还把全校几千个静态对象的世界矩阵逐个乘一遍。boot 收尾时全校
   建完、先整树算一遍世界矩阵, 再把已冻结对象的 matrixWorldAutoUpdate
   关掉——之后遍历到它们直接跳过乘法 (子件照常递归, 后加的金字/LED
   这类活子件靠父级已算好的世界矩阵照常更新)。树冠换季改缩放走
   __styleTree 手动刷新世界矩阵, 其余冻结对象位置永不改。 */
function __freezeWorlds(root){
  if(!root)return 0;
  root.updateMatrixWorld(true);
  var n=0;
  root.traverse(function(o){
    if(o.matrixAutoUpdate===false&&o.matrixWorldAutoUpdate!==false){
      o.matrixWorldAutoUpdate=false; n++;
    }
  });
  return n;
}
/* 场景分区摘挂 (A159): 室内场景在 z=430 独立搭、远平面把室外整片
   裁掉 (A150), 可 three 的 updateMatrixWorld 不看 visible——室外全校
   几千个对象每帧照样逐个遍历、逐个判视锥, 上课爬楼时手机 CPU 白烧
   (A158 只停了室外系统的计算, 遍历和剔除判定还在)。boot 收尾把
   室外世界收进 __outdoorRoot 一组 (根在原点, 世界坐标不变), 进楼
   整组摘出场景、出楼挂回; 反过来室外时 buildingG/interiorG 两组
   室内也摘掉 (visible=false 照样被遍历), 进哪种室内挂哪组。
   天空/星月/降水粒子/主角/特殊人物/灯光留在 scene 不进组。 */
var __outdoorRoot=null;
/*__scenePartitionPureStart*/
function scenePartitionWant(isIndoor,indoorMode){
  return {outdoor:!isIndoor,
    building:!!isIndoor&&indoorMode==="building",
    interior:!!isIndoor&&indoorMode==="room"};
}
/*__scenePartitionPureEnd*/
function __setAttached(obj,want){
  if(!obj)return;
  if(want){if(!obj.parent)scene.add(obj)}
  else if(obj.parent===scene)scene.remove(obj);
}
function __syncScenePartition(){
  var isIn=typeof indoor!=="undefined"&&!!indoor;
  var want=scenePartitionWant(isIn,isIn?indoor.mode:null);
  __setAttached(__outdoorRoot,want.outdoor);
  if(typeof buildingG!=="undefined")__setAttached(buildingG,want.building);
  if(typeof interiorG!=="undefined")__setAttached(interiorG,want.interior);
}
/* 上下文恢复/画质切换要遍历全部材质标脏: 摘出去的组也要算上,
   不然在室内丢了上下文, 出楼室外材质没重传会黑一片。 */
function __sceneRoots(){
  var r=[scene];
  if(__outdoorRoot&&!__outdoorRoot.parent)r.push(__outdoorRoot);
  if(typeof buildingG!=="undefined"&&!buildingG.parent)r.push(buildingG);
  if(typeof interiorG!=="undefined"&&!interiorG.parent)r.push(interiorG);
  return r;
}
/*__shadowFlushPureStart*/
/* 阴影图重绘合并 (A154, A155 再放宽): 走动时树冠/同学投射开关、
   阴影罩换格、太阳挪位都会要重绘整张阴影图, 以前来一个绘一个,
   临界区一秒能绘好几张。手机合并成至多 1100ms 一张 (新进范围的
   树影晚一秒出现看不出来, 阴影罩 56m 半径也够人跑; 重绘一张等于
   把罩内投射体再画一遍, 是走动时最贵的一帧), 桌面不合并。
   画质切换/上下文恢复这类急事仍直写 needsUpdate 不走这里。 */
function shadowFlushDue(isPhone,pending,now,lastFlush){
  if(!pending)return false;
  return now-lastFlush>=(isPhone?1100:0);
}
/* 路灯光晕显隐 (A155): 白天 lamp=0 时光晕透明度为 0、缩放也被
   updateDuskLamps 收成一个点, 但精灵照样逐个占一次绘制。距离
   (zoneLOD 记 __near) 与天黑程度两个条件都满足才画; __near 还没
   记过 (开机头半秒) 按近处算, 不闪。 */
function glowVisible(near,lamp){return near!==false&&lamp>.02}
/*__shadowFlushPureEnd*/
var __shPending=false,__shFlushAt=-1e9;
function __requestShadow(){ __shPending=true }
function __flushShadow(now){
  if(!shadowFlushDue(IS_PHONE,__shPending,now,__shFlushAt))return false;
  __shPending=false; __shFlushAt=now;
  renderer.shadowMap.needsUpdate=true;
  return true;
}
scene.background=new THREE.Color(0x9fc3e8);
scene.fog=new THREE.Fog(0xaac6e2,IS_PHONE?240:300,IS_PHONE?720:900);
var camera=new THREE.PerspectiveCamera(VW()<VH()*0.8?74:58,VW()/VH(),.1,IS_PHONE?750:1600);
camera.position.set(230,110,190);
var sun=new THREE.DirectionalLight(0xfff0d6,2.6);
sun.castShadow=true; sun.shadow.mapSize.set(IS_PHONE?768:IS_TOUCH?1024:1536,IS_PHONE?768:IS_TOUCH?1024:1536);
sun.shadow.camera.left=-280;sun.shadow.camera.right=280;sun.shadow.camera.top=280;sun.shadow.camera.bottom=-280;
sun.shadow.camera.far=800; sun.shadow.bias=-0.0002; sun.shadow.normalBias=.05; sun.shadow.radius=2.2;
scene.add(sun); scene.add(sun.target);
var hemi=new THREE.HemisphereLight(0xbdd6f2,0x5a6b4a,.85); scene.add(hemi);
/* 环境反射: 一张天空渐变等距图喂 PBR, 玻璃/金属/车漆不再是死色块 */
(function(){
  var c=document.createElement("canvas"); c.width=512; c.height=256;
  var g=c.getContext("2d"), gr=g.createLinearGradient(0,0,0,256);
  gr.addColorStop(0,"#7fa8d8"); gr.addColorStop(.42,"#c8dcee"); gr.addColorStop(.55,"#f2d8ae");
  gr.addColorStop(.62,"#8a927c"); gr.addColorStop(1,"#4c5548");
  g.fillStyle=gr; g.fillRect(0,0,512,256);
  var sg=g.createRadialGradient(360,104,4,360,104,90);
  sg.addColorStop(0,"rgba(255,244,214,1)"); sg.addColorStop(.25,"rgba(255,214,150,.75)");
  sg.addColorStop(1,"rgba(255,214,150,0)"); g.fillStyle=sg; g.fillRect(0,0,512,256);
  var t=new THREE.CanvasTexture(c);
  t.mapping=THREE.EquirectangularReflectionMapping; t.colorSpace=THREE.SRGBColorSpace;
  window.__envTex=t;
  /* 手机环境反射只喂亮面 (A156): scene.environment 会让全校每个标准
     材质每像素都采样环境图算 PBR 反射, 楼墙地面衣服 roughness 都在
     .9 上下、反射几乎看不见却全屏付费。手机改成 boot 时只给玻璃/
     金属/低粗糙材质单独挂 envMap (06b __applyPhoneEnv), 普通材质
     着色器里整段环境反射不存在; 少掉的那点漫反射环境光由 amb/hemi
     补回。桌面照旧全场环境反射。 */
  if(!IS_PHONE){scene.environment=t;
    if("environmentIntensity" in scene)scene.environmentIntensity=.38}
})();
var amb=new THREE.AmbientLight(0xdde6f2,IS_PHONE?.30:.14); scene.add(amb);   /* 手机补环境漫反射 (A156) */

/*__lambertPureStart*/
/* 手机粗糙材质改 Lambert 着色 (A157): 楼墙/地面/树冠/衣服 roughness
   都在 .55 以上、非金属, 标准材质每像素还要算 GGX 高光+环境反射,
   高光宽到几乎看不见却全屏付费。Lambert 只算漫反射, 颜色/贴图/
   自发光/顶点色/平涂/透明度全保留, 校园样子基本不变; 玻璃/金属/
   低粗糙亮面 (roughness<.55 或 metalness≥.25, 与 A156 挂环境图的
   判定同线) 和带粗糙/金属贴图的仍走标准材质。桌面一律不变。
   全校材质创建统一走 __stdMat 工厂, 创建时就定型——换季/淡出/
   路灯这些握着材质引用改颜色透明度的系统不受影响。 */
function lambertEligible(isPhone,roughness,metalness,hasRoughMap,hasMetalMap){
  if(!isPhone||hasRoughMap||hasMetalMap)return false;
  return (roughness==null?1:roughness)>=.55&&(metalness||0)<.25;
}
/*__lambertPureEnd*/
function __stdMat(o){
  o=o||{};
  if(!lambertEligible(IS_PHONE,o.roughness,o.metalness,!!o.roughnessMap,!!o.metalnessMap))
    return new THREE.MeshStandardMaterial(o);
  var p={},k;
  for(k in o)if(k!=="roughness"&&k!=="metalness"&&
    k!=="roughnessMap"&&k!=="metalnessMap")p[k]=o[k];
  return new THREE.MeshLambertMaterial(p);
}
/* GLB 材质同规则 (A157): campus/seat 模型材质由加载器建, 引用只在
   加载合并处, 手机把粗糙非金属的复制成 Lambert (copy 保留颜色/
   贴图/自发光/名字); 玻璃名/金属/已挂环境图的原样保留。 */
function __phoneLambertCopy(m){
  if(!m||!m.isMeshStandardMaterial||m.envMap)return m;
  if(/Glass/.test(m.name||""))return m;
  if(!lambertEligible(IS_PHONE,m.roughness,m.metalness,!!m.roughnessMap,!!m.metalnessMap))return m;
  var l=new THREE.MeshLambertMaterial(); l.copy(m); return l;
}

var __matCache={}, __grainTex=null;
function mat(c,r){var k=c+"|"+(r==null?.9:r);
  if(!__grainTex){__grainTex=canvasTex(128,128,function(g,W,H){
      g.fillStyle="#808080"; g.fillRect(0,0,W,H);
      for(var i=0;i<2600;i++){var v=104+Math.random()*48|0;
        g.fillStyle="rgb("+v+","+v+","+v+")"; g.fillRect(Math.random()*W,Math.random()*H,1.6,1.6)}
    }); __grainTex.wrapS=__grainTex.wrapT=THREE.RepeatWrapping; __grainTex.repeat.set(3,3)}
  /* 手机去 bump (A152): 粒面凹凸 .012 在像素比 1.0 下看不见, 却让
     全校标准材质着色器多一段导数扰动; 桌面保留质感。 */
  return __matCache[k]||(__matCache[k]=__stdMat({color:c,roughness:r==null?.9:r,
    metalness:0,bumpMap:IS_PHONE?null:__grainTex,bumpScale:.012}))}
var __geoCache={};
function box(w,h,d,c,x,y,z,parent){
  var k=w.toFixed(2)+"|"+h.toFixed(2)+"|"+d.toFixed(2);
  var geo=__geoCache[k]||(__geoCache[k]=new THREE.BoxGeometry(w,h,d));
  var mm=typeof c==="number"?mat(c):c;
  if(mm&&mm.userData&&mm.userData.texName)geo=boxPhotoGeo(w,h,d,mm.userData.texScale);
  var m=new THREE.Mesh(geo,mm);
  m.position.set(x||0,y||0,z||0);m.castShadow=!LOWGPU;m.receiveShadow=true;(parent||scene).add(m);return m}
/*__disposeStart*/
/* 临时场景释放 (A220): 室内/整栋楼室内/旧主角每次进出都现建一批
   材质和画布贴图 (班牌/黑板/挂钟/海报…), 旧版清理只 dispose 几何,
   材质与贴图的 GPU 资源不释放、JS 对象被回收后显存还占着, 手机上
   进出几十间房就越占越多、最后上下文被系统收走。反过来几何又
   dispose 过头: box() 的几何是全校共享缓存, 出一间房就把室外同
   尺寸盒子的几何一起释放, 下一帧整片重传。现在一处释放: 新建的
   几何/材质/贴图/实例缓冲真释放, 共享缓存 (盒子几何/照片材质/
   室内贴图缓存/布料发丝贴图等) 一律跳过; skip 子树 (绑骨组) 不碰。 */
function __sharedRenderAssets(){
  var geo=new Set(),matS=new Set(),tex=new Set();
  function addAll(set,obj){if(obj)for(var k in obj)if(obj[k])set.add(obj[k])}
  addAll(geo,typeof __geoCache!=="undefined"?__geoCache:null);
  addAll(geo,typeof __boxPhotoGeoCache!=="undefined"?__boxPhotoGeoCache:null);
  addAll(matS,typeof __matCache!=="undefined"?__matCache:null);
  addAll(matS,typeof __photoMatCache!=="undefined"?__photoMatCache:null);
  addAll(tex,typeof __photoTex!=="undefined"?__photoTex:null);
  addAll(tex,typeof __facadeCache!=="undefined"?__facadeCache:null);
  addAll(tex,typeof __inTex!=="undefined"?__inTex:null);
  if(typeof __grainTex!=="undefined"&&__grainTex)tex.add(__grainTex);
  if(typeof window!=="undefined"){
    ["__fabricTex","__hairTex","__contactTex"].forEach(function(k){
      if(window[k])tex.add(window[k])});
    if(window.__sphereGeo)geo.add(window.__sphereGeo);
    addAll(tex,window.__wcSigns);
  }
  return {geo:geo,mat:matS,tex:tex};
}
function disposeObjectTree(root,skip){
  if(!root)return;
  var shared=__sharedRenderAssets(),
      seenG=new Set(),seenM=new Set(),seenT=new Set();
  (function walk(o){
    if(!o||o===skip)return;
    if(o.geometry&&!o.isSprite&&!shared.geo.has(o.geometry)&&
       !seenG.has(o.geometry)){
      seenG.add(o.geometry); o.geometry.dispose();
    }
    if(o.isInstancedMesh&&o.dispose)o.dispose();
    var mats=o.material?(Array.isArray(o.material)?o.material:[o.material]):[];
    mats.forEach(function(m){
      if(!m||seenM.has(m))return;
      seenM.add(m);
      ["map","emissiveMap","roughnessMap","metalnessMap","normalMap",
       "alphaMap","bumpMap","aoMap","lightMap"].forEach(function(k){
        var t=m[k];
        if(t&&t.dispose&&!shared.tex.has(t)&&!seenT.has(t)){
          seenT.add(t); t.dispose();
        }
      });
      if(!shared.mat.has(m)&&m.dispose)m.dispose();
    });
    (o.children||[]).slice().forEach(walk);
  })(root);
}
/*__disposeEnd*/
/* roundRect 老 Safari (<16) 没有 (A187/A188): 名牌/班牌贴图在加载时就画,
   直接调会抛错把整个脚本带停、卡在加载页; 统一走 __rr, 没有就退回直角 rect */
function __rr(g,x,y,w,h,r){g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h)}
function canvasTex(w,h,fn){var c=document.createElement("canvas");c.width=w;c.height=h;fn(c.getContext("2d"),w,h);var t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=(typeof IS_PHONE!=="undefined"&&IS_PHONE)?2:4;return t}   /* 手机各向异性减半省带宽 (A149) */
var colliders=[], mapRects=[], labelSprites=[];
/* 降水遮蔽表 (A300): 雨雪粒子以前只认室内外——站在车棚/雨棚/连廊/
   牌坊底下照样淋, 从院子里看雪整片落进敞开走廊、穿过屋顶落进楼里,
   雨圈涟漪在棚底下和楼墙里照常冒。现在每栋楼/雨棚/车棚/连廊/牌坊
   建模时把占地+顶高登记进来 (同 colliders 一把尺, 建模处同源),
   粒子落到顶面就回收、被风横吹进棚下也回收, 涟漪不在遮蔽下生成。
   树冠不登记: 雨本来就从树叶里滴下来。纯逻辑可单测。 */
var shelters=[];
function addShelter(x1,x2,z1,z2,top){
  shelters.push({x1:x1,x2:x2,z1:z1,z2:z2,top:top});
}
/* 露天家具雪盖登记 (A329): 屋顶/绿篱/停着的车/棚顶雪夜都白了
   (A324/A327), 露天看台座席、乒乓球台、篮板顶、足球门横梁、
   花坛、宣传栏顶、垃圾箱、路灯横臂还光秃秃。建模处同 colliders
   一把尺登记顶面 (x,y=顶面高,z,w,d,ry,tx 坡面倾角), 雪天懒建
   一份实例化雪盖进 snowCover; 压在遮蔽底下的 (雨棚下器材箱
   那类) 纯函数剔除, 不在棚底下凭空长雪。 */
var snowSlabs=[];
function addSnowSlab(x,y,z,w,d,ry,tx){
  snowSlabs.push({x:x,y:y,z:z,w:w,d:d,ry:ry||0,tx:tx||0});
}
/*__SHELTER_PURE__*/
function shelterTopAt(x,z,list){
  var top=-1;
  for(var i=0;i<list.length;i++){var s=list[i];
    if(x>s.x1&&x<s.x2&&z>s.z1&&z<s.z2&&s.top>top)top=s.top}
  return top;
}
/* 粒子这一帧进了遮蔽顶面以下 (从顶上落下 crossing, 或横着被风
   吹进棚/楼体积) 就回收; 还在顶上方的照常落。top=-1 无遮蔽。 */
function precipUnderShelter(y,top){return top>=0&&y<top}
/* 地面在遮蔽底下 (A304): 雪脚印/水洼这类贴地痕迹, 顶高出地面
   .4 米以上就算有顶罩着 (同 A300 雨圈一把尺); 站屋顶上 top 只高
   .15 不算, 楼顶照常留印成洼。top=-1 无遮蔽。 */
function groundUnderShelter(y,top){return top>y+.4}
/* 落叶旋风只拦高遮蔽 (A302): 楼/雨棚/连廊/牌坊 (顶>3.2) 中心
   不许钻进去, 车棚顶 2.9 底下旋风照常卷——叶子在棚下打转是真的。 */
function leafDevilBlocked(top){return top>3.2}
/* 雨伞认人自己的位置 (A305): 以前开合只看玩家在不在室内——
   玩家在室外, 教室/走廊里的人下雨也撑伞; 玩家进楼, 室外同学
   的伞隔着窗全收掉; 走进连廊雨棚车棚牌坊底下也不收。现在按
   每个人自己: 下雨+带了伞+不是室内人+头顶没遮蔽才撑。 */
function umbrellaWant(rain,hasUmb,noUmb,indoorPerson,underShelter,snowUse){
  /* 雪天也撑伞 (A359): 以前伞只认下雨, 雪夜全校没一个人撑伞——
     真校园里下大雪撑伞挡雪的不少。snowUse 是这个人雪天愿不愿意
     撑 (约半数带伞的愿意, 其余嫌麻烦拍拍就走), 雨天照旧人人撑 */
  return ((rain||snowUse)&&hasUmb&&!noUmb&&!indoorPerson&&!underShelter)?1:0;
}
/* 雨天赶路认遮蔽 (A306): 没带伞小跑躲雨、雨里不久站, 躲进
   连廊雨棚底下就恢复正常步速和停留, 不在棚下还一路小跑。 */
function rainWalkMul(rain,hasUmb,underShelter){
  return (!rain||underShelter)?1:(hasUmb?1.1:1.5);
}
function rainWaitMul(rain,hasUmb,underShelter){
  return (rain&&!hasUmb&&!underShelter)?2.2:1;
}
/* 只留粒子盒范围内的遮蔽, 每帧查一次表、逐粒子只查近的几处 */
function sheltersNear(x,z,r,list,out){
  out.length=0;
  for(var i=0;i<list.length;i++){var s=list[i];
    if(s.x2>x-r&&s.x1<x+r&&s.z2>z-r&&s.z1<z+r)out.push(s)}
  return out;
}
/* 雪盖能不能建 (A329): 退化尺寸不建; 顶面压在遮蔽底下
   (同 A304 地面一把尺, 顶高出顶面 .4 米算有罩) 不建——
   雨棚/连廊底下的家具雪落不到。 */
function snowSlabOk(s,list){
  if(!(s.w>.05&&s.d>.05))return false;
  return !groundUnderShelter(s.y,shelterTopAt(s.x,s.z,list));
}
/* 淋雨衣服变深 (A343): 鞋底带水 (A335)、收伞滴水 (A338) 都有了,
   可人本身淋多久雨衣服都干爽——没带伞小跑躲雨的同学、没伞的
   主角, 雨里站半天白T还是白的。湿布料颜色变深是常识: 上身/裤子
   分开算湿量, 撑伞上身只溅一点、裤脚溅得多; 躲进棚/进楼慢慢
   晾干, 干得比淋透慢得多。exposed=不在室内且头顶没遮蔽
   (同 umbrellaWant 一把尺)。 */
function clothWetTargets(rain,umbAmt,exposed){
  if(!rain||!exposed)return [0,0];
  var u=Math.max(0,Math.min(1,umbAmt||0));
  return [1-u*.88,.85-u*.4];   /* 无伞上身全湿/裤子 .85; 撑满伞上身 .12/裤脚 .45 */
}
function clothWetStep(cur,target,dt){
  var tau=target>cur?16:80;    /* 淋透约半分钟, 进楼晾干慢五倍 */
  var v=cur+(target-cur)*(1-Math.exp(-dt/tau));
  return Math.abs(v-target)<.01?target:v;
}
function clothWetShade(wet,depth){ /* 湿量→颜色乘数, depth 是这块料子湿透深多少 */
  return 1-depth*Math.max(0,Math.min(1,wet||0));
}
/* 肩头/猫背积雪 (A344/A346): 屋顶绿篱车顶都积雪 (A324/A327/A329),
   人在雪里走肩头头顶、猫背上却光秃秃。积起来慢, 雨一冲就没,
   进屋慢慢化。exposedSnow=正在下雪且头顶没遮蔽。 */
function snowCapStep(cur,exposedSnow,raining,dt){
  var target=exposedSnow?1:0;
  var tau=exposedSnow?22:(raining?6:30);
  var v=cur+(target-cur)*(1-Math.exp(-dt/tau));
  return Math.abs(v-target)<.01?target:v;
}
/* 湿透了站着滴水 (A345): 收伞伞尖续滴 (A340) 有了, 淋透的衣服
   躲进棚/进楼站着却一滴不滴。湿量过 .65、没在淋雨时, 脚边
   约一两秒落一小滴进湿印池, 越湿滴得越勤。返回 [新计时, 滴不滴] */
function clothDripTick(wet,notRainedOn,timer,dt,speed){
  if(wet<.65||!notRainedOn)return [timer,0];
  timer-=dt;
  if(timer>0)return [timer,0];
  /* 边走边滴 (A377): 以前只有站着才滴, 淋透的人走进走廊一路
     干干净净——化雪滴水走着都滴 (A358), 淋透的衣服反倒不滴。
     走起来滴得稀一点 (水被步子甩散), 一路留小湿点; speed
     省略同旧版逐值一致 */
  var sp=Math.min(3,Math.max(0,speed||0));
  return [(1.1+(1-wet)*1.6)*(1+sp*.35),1];
}
/* 眼镜镜片起雾/挂雨珠 (A347): 以前眼镜只有镜框没有镜片, 同学
   looks 里还没一个人戴眼镜——高中生一半戴眼镜, 校园里全是裸眼
   不像。镜片补上以后: 隆冬室外镜片冻凉, 一进暖和的楼里立刻
   蒙一层雾、过一会儿慢慢散; 没伞淋雨镜片挂雨珠。chilled 是
   镜片凉透的程度, env: cold=冷室外 warm=暖室内 rain=淋雨
   snow=没伞沾雪 (A364) mild=其余。返回 [雾, 凉, 雨珠] */
function lensFogStep(fog,chilled,drop,env,dt,hoodAmt){
  var cT=(env==="cold"||env==="snow")?1:0;
  var cTau=(env==="cold"||env==="snow")?20:(env==="warm"?35:30);
  chilled=chilled+(cT-chilled)*(1-Math.exp(-dt/cTau));
  if(Math.abs(chilled-cT)<.01)chilled=cT;
  var fT=env==="warm"?chilled:0;      /* 进楼才起雾, 雾随镜片回暖散 */
  var fTau=fT>fog?2.5:14;             /* 起雾几秒, 散雾慢得多 */
  fog=fog+(fT-fog)*(1-Math.exp(-dt/fTau));
  if(Math.abs(fog-fT)<.01)fog=fT;
  /* 雪花落镜片化珠 (A364): 以前雪天只算镜片冻凉, 没伞的人
     镜片上雪花一片不化、干干净净。雪珠比雨珠少、化得慢,
     过擦镜线照样抬手擦; 撑伞的人 env 走 cold 不沾。 */
  /* 兜帽遮镜片 (A379): 兜帽扣上 (A375) 帽檐挡掉大半雨雪,
     镜片以前照样挂满。hoodAmt 省略同旧版逐值一致 */
  var _hood=Math.max(0,Math.min(1,hoodAmt||0));
  var dT=(env==="rain"?.55:(env==="snow"?.38:0))*(1-.55*_hood);
  var dTau=dT>drop?(env==="snow"?7:3):20; /* 雨珠挂得快, 雪珠慢, 干得更慢 */
  drop=drop+(dT-drop)*(1-Math.exp(-dt/dTau));
  if(Math.abs(drop-dT)<.01)drop=dT;
  return [fog,chilled,drop];
}
function lensOpacity(fog,drop){ /* 平时一层淡淡反光, 起雾挂珠才白 */
  return Math.min(.8,.08+.52*Math.max(0,Math.min(1,fog||0))
    +.3*Math.max(0,Math.min(1,drop||0)));
}
/* 伞沿滴水 (A348): 收伞滴水 (A338/A340) 有了, 可撑着伞走在雨里
   伞沿一滴不滴, 伞面颜色也不变深——水像被伞面吃掉了一样。
   撑开淋雨时伞沿约半秒一滴顺边落下。返回 [新计时, 滴不滴] */
function canopyDripTick(timer,active,dt){
  if(!active)return [timer,0];
  timer-=dt;
  if(timer>0)return [timer,0];
  return [.45,1];
}
/* 伞顶积雪+收伞抖雪 (A360/A361): 雪天撑伞有了 (A359), 可伞面
   顶上光秃秃——肩头头顶书包顶都积雪, 雪单单绕开伞顶下。
   撑开在雪里伞顶慢慢白 (比肩头快, 伞面平), 进棚/收伞慢慢化;
   收伞那一下大半抖落在脚边, 不是收起来雪凭空没了。
   canopySnowShake 返回 [新积雪量, 抖没抖] */
function canopySnowStep(cur,exposedSnow,raining,dt){
  var target=exposedSnow?1:0;
  var tau=exposedSnow?16:(raining?5:26);
  var v=cur+(target-cur)*(1-Math.exp(-dt/tau));
  return Math.abs(v-target)<.01?target:v;
}
function canopySnowShake(arm,umbAmt,canopySnow){
  if(umbAmt>.6)return [canopySnow,1,0];
  if(arm&&umbAmt<.3)return [canopySnow*.22,0,canopySnow>.22?1:0];
  return [canopySnow,arm,0];
}
/* 撑伞肩头少积雪 (A362): 伞顶积雪有了, 可撑伞的人肩头头顶
   照样积满——伞挡了个寂寞。cover=umbAmt: 撑满时肩头只剩
   一成半 (斜飘的雪), 积得也慢; 没撑伞同 snowCapStep 一把尺 */
function snowCapCoverStep(cur,exposedSnow,raining,dt,cover){
  var c=Math.max(0,Math.min(1,cover||0));
  var target=exposedSnow?1-c*.85:0;
  var tau=exposedSnow?22*(1+c*1.6):(raining?6:30);
  var v=cur+(target-cur)*(1-Math.exp(-dt/tau));
  return Math.abs(v-target)<.01?target:v;
}
/* 伞顶雪积厚了抖一抖 (A365): 伞顶积雪 (A360) 以前只在收伞时
   抖落 (A361), 雪里走久了伞顶白满、伞面还挺得笔直, 没人
   抬手抖。积过线、还撑着在雪里、冷却过了就抖几下, 雪抖掉
   大半留一层; 伞面也随雪重微微下沉倾斜, 不是硬挺着。
   canopySag 返回 [伞面高度倍率, 额外后倾] */
function canopyHeavyShakeWant(canopySnow,umbAmt,exposedSnow,cooldown){
  return canopySnow>.78&&(umbAmt||0)>.6&&!!exposedSnow&&cooldown<=0;
}
function canopyHeavyShakeStep(canopySnow,dt){
  var v=canopySnow+(.38-canopySnow)*(1-Math.exp(-dt/.22));
  return v<.39?.38:v;
}
/* 重雪抖落有落点 (A367): 伞顶雪积厚抬手抖 (A365) 以前只见伞上
   的白少一截, 抖下来的雪团凭空没了——收伞抖雪脚边还有一摊
   (A361), 撑着抖反倒干干净净。返回 [湿印浓淡, 湿印大小],
   雪越厚落得越实; 没到重雪线不落。 */
function canopyHeavyShakePatch(canopySnow){
  if(!(canopySnow>.78))return [0,0];
  var k=Math.min(1,(canopySnow-.78)/.22);
  return [.55+.35*k,1.7+.8*k];
}
function canopySag(canopySnow,umbAmt){
  var load=Math.max(0,Math.min(1,canopySnow||0))*
    Math.max(0,Math.min(1,umbAmt||0));
  return [1-.12*load,.055*load];
}
/* 伞顶残雪化湿伞面 (A363): 收伞抖掉大半 (A361), 剩下的残雪
   进棚慢慢化以前凭空消失——伞面一点不潮、伞尖一滴不滴。
   自然化掉的渗进伞面 (同化雪湿肩 A355 一把尺), 收伞/重雪
   抖掉的大半是干着落地的只潮一点点, 雨冲掉的不另算
   (雨本身已把伞面淋湿 A348)。三段损失分开算湿量增量 */
function canopySnowWetGain(prevSnow,afterStep,afterClose,afterHeavy,raining){
  if(raining)return 0;
  var melt=Math.max(0,(prevSnow||0)-(afterStep||0));
  var close=Math.max(0,(afterStep||0)-(afterClose||0));
  var heavy=Math.max(0,(afterClose||0)-(afterHeavy||0));
  return melt*.55+close*.15+heavy*.08;
}
/* 伞顶残雪化滴 (A363): 残雪还厚、正在化 (进了棚/收了伞/
   雪停了, 没被雨冲) 时伞尖一两秒落一小滴, 雪越厚滴得越勤;
   还在雪里撑着积雪不滴。返回 [新计时, 滴不滴] */
function canopyMeltDripTick(canopySnow,melting,timer,dt){
  if(canopySnow<.07||!melting)return [timer,0];
  timer-=dt;
  if(timer>0)return [timer,0];
  return [1.5+(.3-Math.min(.3,canopySnow))*3,1];
}
/* 撑伞站雪里空手揣兜 (A366): 待机动作撑伞时全停 (右手占着),
   雪天站着等人的同学左手干晾在冷风里、两脚纹丝不动, 不像
   没伞的人搓手哈气跺脚。冷天撑满伞站稳, 左手揣兜、脚下
   轻轻跺; 走起来左臂照常摆, 进棚收伞回普通待机 */
function umbrellaColdIdleWant(cold,indoorPerson,umbAmt,speed,moveW){
  return !!cold&&!indoorPerson&&(umbAmt||0)>.6&&
    speed<=.35&&(moveW||0)<=.3;
}
/* 撑伞左手擦镜片 (A369): 擦镜片 (A351) 以前只认没撑伞——右手
   举着伞, 左手明明空着 (冷天还揣兜 A366), 镜片蒙了雾挂了
   雪珠也只能干等它自己散。站稳、伞撑满、雾/珠过线就左手
   抬起来擦, 走起来不擦 (免跟步态打架)。 */
function umbrellaLensWipeWant(fog,drop,umbAmt,speed,moveW,cooldown){
  return (fog>.42||drop>.34)&&(umbAmt||0)>.6&&
    speed<=.35&&(moveW||0)<=.3&&cooldown<=0;
}
/* 猫抖水 (A350): 毛淋湿变深、背积雪 (A346) 都有, 可橘猫淋透了
   躲进棚下从不抖水——真猫淋完雨第一件事就是全身一抖甩一圈水。
   湿量过 .45、没在淋雨、站着/坐着/舔毛时抖, 抖完毛干一截,
   冷却一阵不连抖。amp 是抖动幅度随时间衰减的包络 */
function catShakeWant(wetFur,rainedOn,state,cooldown,snowAmt,snowSheltered,followStill){
  /* 背雪进棚也抖 (A370): 抖水只认淋湿量, 可背上积了雪躲进
     棚下 (或雪停了) 的猫从不抖——雪只靠体温慢慢化进毛里。
     真猫背上白一层, 进棚第一件事也是全身一抖。还在雪里
     不抖 (抖了又落), 窜逃睡觉翻肚皮不抖。 */
  var wetWant=wetFur>.45&&!rainedOn;
  var snowWant=(snowAmt||0)>.42&&!!snowSheltered;
  /* 跟随停下也抖 (A378): 猫认了人跟着走, 淋透了在你脚边坐下
     状态还是 follow, 以前不在抖水名单里——跟一路淋一路, 停下
     也不抖, 非等跟随过期。followStill=跟随中已停稳才算 */
  return (wetWant||snowWant)&&cooldown<=0&&
    (state==="sit"||state==="groom"||state==="wander"||
     (state==="follow"&&!!followStill));
}
function catShakeAmp(t){ /* t=抖了多久, 约 .7 秒抖完 */
  if(t<0||t>=.7)return 0;
  return Math.sin(t/.7*Math.PI);
}
/* 擦镜片 (A351): 镜片起雾挂雨珠 (A347) 有了, 可戴眼镜的同学
   站在棚下雾蒙蒙一片也从不抬手擦, 全靠自己慢慢散。雾/雨珠
   过线、没撑伞、冷却过了就擦, 擦的时候雾和雨珠散得快得多。 */
function lensWipeWant(fog,drop,umbAmt,cooldown){
  return (fog>.42||drop>.34)&&(umbAmt||0)<.3&&cooldown<=0;
}
function lensWipeStep(fog,drop,dt){
  fog*=Math.exp(-dt/.45); drop*=Math.exp(-dt/.35);
  return [fog<.01?0:fog,drop<.01?0:drop];
}
/* 进棚抖雪 (A354): 肩头头顶积雪 (A344) 有了, 可同学走进连廊
   车棚, 肩上的雪还得靠体温慢慢化半分钟, 没人拍一拍。积雪
   过线、头顶有遮蔽或进了楼、没撑伞就抬手拍, 拍的时候雪
   掉得快得多; 还在雪里走不拍 (拍了又落)。 */
function snowBrushWant(snowAmt,exposedSnow,underRoof,umbAmt,cooldown){
  return snowAmt>.32&&!exposedSnow&&underRoof&&
    (umbAmt||0)<.3&&cooldown<=0;
}
function snowBrushStep(snowAmt,dt){
  var v=snowAmt*Math.exp(-dt/.55);
  return v<.01?0:v;
}
/* 化雪湿肩 (A355): 肩头头顶积雪进棚进楼会化 (A344), 可化掉的
   雪凭空消失——衣服一点不潮。真化雪是渗进肩头的: 积雪少一截,
   上身湿量涨一截; 拍掉的雪大半是干着落地的, 只潮一点点;
   雨冲掉的不另算 (雨本身已经在淋湿)。返回湿量增量 */
function meltWetGain(prevSnow,newSnow,brushing,raining){
  var lost=Math.max(0,(prevSnow||0)-(newSnow||0));
  if(!lost||raining)return 0;
  return lost*(brushing?.15:.55);
}
/* 裤脚鞋面沾雪 (A356): 肩头头顶书包顶都积雪了, 可雪地里走
   一圈裤脚鞋面干干净净——真走雪地裤脚鞋帮全是白的, 进棚
   慢慢化、化成湿裤脚。站着不动沾得慢 (雪只落不踢), 走起来
   踢雪沾得快; 雨一冲就没。返回新沾雪量 */
function snowLegStep(cur,walkingSnow,standingSnow,raining,dt,cover){
  /* 撑伞站着裤脚少沾雪 (A368): 肩头认伞 (A362), 裤脚不认——
     撑满伞站在雪里等人, 裤脚鞋面照样积满, 像雪专挑伞下钻。
     站着落雪被伞挡掉大半 (只剩斜飘的), 走起来踢雪是脚下
     的事、伞挡不住, 照旧沾得快。cover 省略同旧版逐值一致。 */
  var c=Math.max(0,Math.min(1,cover||0));
  var target=walkingSnow?1:(standingSnow?1-c*.78:0);
  var tau=walkingSnow?14:(standingSnow?45*(1+c*1.4):(raining?6:25));
  var v=cur+(target-cur)*(1-Math.exp(-dt/tau));
  return Math.abs(v-target)<.01?target:v;
}
/* 沾雪化湿裤脚 (A356): 裤脚的雪进棚化掉不是消失, 是渗进
   裤脚——沾雪少一截, 裤子湿量涨一截 (同化雪湿肩一把尺,
   雨冲不另算)。返回湿量增量 */
function snowLegMeltGain(prevLegs,newLegs,raining){
  var lost=Math.max(0,(prevLegs||0)-(newLegs||0));
  if(!lost||raining)return 0;
  return lost*.5;
}
/* 化雪滴水 (A358): 淋透的衣服站着滴水 (A345), 可积着雪进
   走廊, 肩上的雪化了脚边一滴没有。积雪还厚、正在化 (进了
   棚/楼, 没在下雪里、没被雨冲) 时, 脚边一两秒落一小滴,
   雪越厚滴得越勤。返回 [新计时, 滴不滴] */
function meltDripTick(snowAmt,melting,timer,dt){
  if(snowAmt<.25||!melting)return [timer,0];
  timer-=dt;
  if(timer>0)return [timer,0];
  return [1.3+(1-snowAmt)*1.8,1];
}
/* 拍雪落地有痕 (A371): 进棚拍肩头头顶的雪 (A354) 以前只见
   肩上白少一截, 拍下来的雪凭空没了——收伞抖雪脚边有一摊
   (A361)、重雪抖伞沿伞边落三摊 (A367), 人自己拍的反倒
   干干净净。返回 [湿印浓淡, 湿印大小], 积雪越厚落得越实;
   没到拍雪线 (.32) 不落。 */
function snowBrushPatch(snowAmt){
  if(!(snowAmt>.32))return [0,0];
  var k=Math.min(1,(snowAmt-.32)/.68);
  return [.5+.35*k,1.5+.9*k];
}
/* 待机动作认淋雨 (A372): 待机轮换以前只认冷 (搓手) 和热
   (扇风), 没带伞淋着雨站着的同学照样低头刷手机、双臂举过
   头伸懒腰——真淋雨站着的人是缩着脖子抱着胳膊等雨小。
   rainExposed=下雨+没撑伞+头顶没遮蔽+不是室内人。非淋雨
   时与旧轮换逐值一致 (冷 .45 搓手/热 .42 扇风/手机 .3/
   聊天 .58/伸懒腰 .74/揣兜), 淋雨时大半缩脖抱臂, 其余
   揣兜或短聊, 不刷手机不伸懒腰。 */
function idleKindPick(roll,cold,hot,rainExposed,sleepy,pollen){
  if(rainExposed)return roll<.62?"hunch":(roll<.82?"pocket":"chat");
  /* 冷天不光搓手也哈气暖手 (A406): 以前 warm 一套双手拢到
     嘴前来回搓, 真人隆冬站着是搓一阵、拢起手哈一口热气
     暖一阵。冷天总量仍 .45, 匀一截给 blow; 非冷天逐值同旧版 */
  /* 冷天/春天也打喷嚏 (A408): 鼻尖冻红、围巾结霜都有了,
     隆冬站着的人从不打喷嚏, 海棠季花粉满天也没人打。
     冷天总量仍 .45 匀一截给 sneeze; 春天室外 (pollen)
     单独匀 .07, 不传 pollen 且非冷天逐值同旧版 */
  if(cold&&roll<.24)return "warm";
  if(cold&&roll<.39)return "blow";
  if(cold&&roll<.45)return "sneeze";
  /* 热天拽衣领扇风 (A410): 扇风擦汗都有了, 夏日站着的
     人没人拽着衣领一扇一扇往里灌风。热天总量仍 .42
     三套分; 非热天逐值同旧版 */
  if(hot&&roll<.16)return "fan";
  if(hot&&roll<.29)return "sweat";   /* 热天不光扇风, 也抬胳膊擦汗 (A394) */
  if(hot&&roll<.37)return "collar";
  /* 夏日手搭凉棚望远 (A411): 扇风擦汗拽衣领都有了, 正午
     站在广场上的人没人抬手遮阳眯眼找人。热天总量仍 .42 */
  if(hot&&roll<.42)return "visor";
  if(pollen&&roll<.07)return "sneeze";
  /* 清晨/深夜犯困 (A401): 早读前和晚自习后站着等人的同学
     以前照样精神抖擞刷手机聊天, 没人打哈欠。sleepy 时先
     匀三成给哈欠, 其余轮换照旧; 不传 sleepy 逐值同旧版 */
  /* 犯困不光打哈欠也揉眼睛 (A402): 哈欠匀一半给双手揉眼,
     总量仍是 .28, 不传 sleepy 逐值同旧版 */
  /* 犯困站着打瞌睡点头 (A405): 哈欠揉眼都有了, 清晨深夜
     站着等人的同学还站得笔直——真人这时候头一点一点往
     下栽、猛地一惊抬起来。犯困总量匀到 .30 三套分, 白天
     (不传 sleepy) 逐值同旧版 */
  if(sleepy&&roll<.11)return "yawn";
  if(sleepy&&roll<.20)return "rub";
  if(sleepy&&roll<.30)return "doze";
  /* 站着弯腰系鞋带 (A409): 鞋带建模都有了, 全校没人鞋带
     开过——真校园里站着等人的同学隔一阵就弯腰系一下。
     揣兜份额匀 .08 给 lace, 其余轮换逐值同旧版 */
  /* 等人抬腕看表+往上颠书包 (A412/A413): 站着等人只会
     刷手机聊天揣兜系鞋带, 没人抬腕看时间, 背书包的同学
     肩带滑下来也从不往上颠一下。手机/聊天/伸懒腰/揣兜
     各匀一点, 鞋带份额不动 */
  /* 踮脚张望+拍兜找东西+活动脖子 (A414/A415/A416): 等人
     抬腕看表都有了, 校门口人多时没人踮起脚越过人头找人;
     揣兜站着的人从不拍兜确认钥匙纸巾还在不在; 站久了
     没人活动活动脖子。各套匀一点, 总量仍是 1 */
  /* 挠头+抱臂抖腿+低头踢石子 (A417/A418/A419): 站着等人的
     同学想事从不挠头, 不耐烦也没人抱着胳膊抖腿, 脚边有
     石子更没人低头踢着玩。各套匀一点, 总量仍是 1 */
  /* 扭腰+耸肩+仰头看天 (A420/A421/A422): 活动脖子都有了,
     站久了的同学腰从来不扭、肩从来不耸着放松, 更没人
     叉着腰仰头看天发呆。各套匀一点, 总量仍是 1 */
  /* 挥手+踱步+甩胳膊 (A423/A424/A425): 站着等人的同学
     看见熟人从不抬手打招呼, 等急了没人原地小步踱来踱
     去, 站久了更没人甩甩胳膊活动肩。各套匀一点, 总量
     仍是 1; 冷/热/淋雨/犯困/花粉旧轮换逐值不变 */
  /* 蹲下+扎头发+看鞋底 (A426/A427/A428): 等人等久了没人
     蹲下歇腿, 扎马尾的女生散了也从不重新扎, 走着走着
     觉得鞋底粘了东西更没人抬脚看。手机/聊天/伸懒腰各
     匀一点, 总量仍是 1; 冷/热/淋雨/犯困/花粉旧轮换不变 */
  /* 背手+戴耳机+转脚踝 (A429/A430/A431): 站着等人的同学
     没人背着手晃悠着看, 掏耳机戴上更没人做, 站久了脚
     踝僵也没人抬脚转一转。手机/聊天各匀 .02, 伸懒腰/
     揣兜/看表/颠书包/踮脚各匀 .01, 总量仍是 1; 冷/热/
     淋雨/犯困/花粉旧轮换逐值不变 */
  /* 转手腕+托下巴+压腿 (A432/A433/A434): 转脚踝都有了,
     站久了手腕发僵没人握着转一转; 等人想事的同学没人
     托着下巴出神; 跑完站着的更没人退一步压压小腿。手
     机/聊天各匀 .02, 伸懒腰/揣兜/看表/颠书包/踮脚各匀
     .01, 总量仍是 1; 冷/热/淋雨/犯困/花粉旧轮换不变 */
  /* 推眼镜+自拍+扭头往后看 (A435/A436/A437): 眼镜会滑到
     鼻尖 (A396) 却没人抬手推回去; 刷手机的同学从不举起
     来自拍一张; 身后有人喊更没人扭头看。手机/聊天各匀
     .02, 拍兜/活动脖子/系鞋带/挠头/抖腿各匀 .01, 总量
     仍是 1; 冷/热/淋雨/犯困/花粉旧轮换逐值不变 */
  /* 整理拉链+拍裤腿灰+叉腰叹气 (A438/A439/A440): 站着等
     人的同学衣服拉链开了没人低头整理, 裤腿沾了灰没人弯
     腰拍一拍, 等久了更没人叉着腰叹口气。手机/聊天各匀
     .02, 伸懒腰/揣兜/看表/颠书包/踮脚各匀 .01, 总量仍
     是 1; 冷/热/淋雨/犯困/花粉旧轮换逐值不变 */
  /* 揉肩膀+原地小跳+拽袖口 (A441/A442/A443): 活动脖子
     甩胳膊都有了, 肩膀发僵没人抬手揉一揉; 踮脚踱步都有
     了, 等人等得发冷没人原地小跳两下热热身; 整理拉链有
     了, 袖口缩上去没人轮着往下拽。手机/聊天/伸懒腰/揣
     兜/拍兜/活动脖子/系鞋带/挠头/抖腿各匀 .01, 总量仍
     是 1; 冷/热/淋雨/犯困/花粉旧轮换逐值不变 */
  /* 揉脸+捶腿+扶腰后仰 (A444/A445/A446): 揉眼睛有了,
     犯困站着的人没人双手搓脸醒醒神; 系鞋带看鞋底都有
     了, 腿酸没人弯腰捶捶大腿; 扭腰压腿都有了, 站久了
     没人双手扶腰往后仰一仰。踢石子/扭腰/耸肩/看天/挥
     手/踱步/甩胳膊/蹲下/看鞋底各匀 .01, 总量仍是 1;
     冷/热/淋雨/犯困/花粉旧轮换逐值不变 */
  /* 推掌+脚尖蹭地+倒脚掌 (A447/A448/A449): 伸懒腰是双臂
     举过头, 站久了没人十指交叉掌心朝外往前推一推; 踢石
     子看鞋底都有了, 等人无聊没人低头拿脚尖在地上蹭来蹭
     去; 踮脚踱步都有了, 双手揣兜站着的更没人脚跟脚尖前
     后倒着晃。背手/戴耳机/转脚踝/转手腕/托下巴/压腿/推
     眼镜/自拍/扭头往后看各匀 .01, 总量仍是 1; 冷/热/淋
     雨/犯困/花粉旧轮换逐值不变 */
  /* 掰手指+交叉腿站+抠指甲 (A450/A451/A452): 推掌转手腕
     都有了, 手指发僵没人轮着压手指掰关节; 揣兜压一条腿
     有了, 等久了没人双腿交叉脚尖点地站; 拍兜找东西都有
     了, 站着无聊没人低头抠指甲。整理拉链/拍裤腿灰/叉腰
     叹气/揉肩膀/原地小跳/拽袖口/搓脸/捶大腿/扶腰后仰各
     匀 .01, 总量仍是 1; 冷/热/淋雨/犯困/花粉旧轮换不变 */
  /* 单脚站+揉鼻子+抱肘拉伸 (A453/A454/A455): 交叉腿站
     都有了, 等人无聊没人抬起一条腿单脚站着晃; 打喷嚏
     抠指甲都有了, 鼻子痒没人抬手揉一揉; 压腿推掌都有
     了, 肩发僵没人抱着胳膊肘往胸前拉。伸懒腰/揣兜/看
     表/颠书包/踮脚/拍兜各匀 .005, 推掌/脚尖蹭地/倒脚
     掌/掰手指/交叉腿/抠指甲各匀 .01, 总量仍是 1; 冷/
     热/淋雨/犯困/花粉旧轮换逐值不变 */
  /* 挠背+甩手+吹刘海 (A456/A457/A458): 揉肩抱肘都有
     了, 后背痒没人反手挠一挠; 转手腕掰手指都有了, 手
     麻了没人垂着甩一甩; 挠头扎头发都有了, 刘海垂下来
     挡眼没人仰头吹一吹。手机/聊天/单脚站/揉鼻子/抱肘
     各匀 .01, 伸懒腰/揣兜/看表/颠书包/踮脚/拍兜各匀
     .005, 活动脖子匀 .01, 总量仍是 1; 冷/热/淋雨/犯
     困/花粉旧轮换逐值不变 */
  /* 侧弯腰+摆腿+揉太阳穴 (A459/A460/A461): 扭腰扶腰
     后仰都有了, 站久了没人一手叉腰一手过头往侧边弯一
     弯; 压腿转脚踝都有了, 腿僵没人扶着胯前后摆一摆;
     揉眼睛搓脸都有了, 头发胀没人双手揉太阳穴。系鞋
     带/挠头/抖腿/踢石子/扭腰/耸肩/看天/挥手/踱步各
     匀 .01, 总量仍是 1; 冷/热/淋雨/犯困/花粉旧轮换
     逐值不变 */
  /* 拉大腿+摸肚子+抱臂敲手指 (A462/A463/A464): 压小腿
     摆腿都有了, 大腿前侧发僵没人反手抓脚踝拉一拉; 等
     饭等人的同学饿了没人摸摸肚子; 抱臂抖腿有了, 等得
     不耐烦没人抱着胳膊手指在胳膊上敲。甩胳膊/蹲下/扎
     头发/看鞋底/背手/戴耳机/转脚踝/转手腕/托下巴各
     匀 .01, 总量仍是 1; 冷/热/淋雨/犯困/花粉旧轮换
     逐值不变 */
  /* 提裤腰+捏眉心+数手指 (A465/A466/A467): 整理拉链
     拽袖口都有了, 裤腰松了没人双手拽着往上提; 揉太阳
     穴托下巴都有了, 想事想得头疼没人捏捏眉心; 掰手指
     抠指甲都有了, 算日子算分没人摊开手一根一根数。压
     腿/推眼镜/自拍/扭头/拉链/拍灰/叹气/揉肩/小跳各匀
     .01, 总量仍是 1; 冷/热/淋雨/犯困/花粉旧轮换不变 */
  /* 掏耳朵+揉后颈+抖鞋 (A468/A469/A470): 揉鼻子抠指
     甲都有了, 耳朵痒没人歪着头掏一掏; 活动脖子揉肩膀
     都有了, 低头久了后颈发僵没人抬手揉一揉; 看鞋底踢
     石子都有了, 鞋里进了沙子没人抬脚抖一抖。挠背/甩
     手/吹刘海/侧弯腰/摆腿/揉太阳穴/拉大腿/摸肚子/抱
     臂敲手指各匀 .01, 总量仍是 1; 冷/热/淋雨/犯困/花
     粉旧轮换逐值不变 */
  /* 挽袖子+弓步压腿+抱膝抬腿 (A472/A473/A474): 拽袖口
     都有了, 热了想干活没人轮着把袖子往上挽; 压小腿拉
     大腿都有了, 没人弓步往前压一压; 单脚站都有了, 没
     人抱着一条腿的膝盖站着晃。提裤腰/捏眉心/数手指/
     掏耳朵/揉后颈/抖鞋各匀 .01, 新三套各 .02, 总量仍
     是 1; 冷/热/淋雨/犯困/花粉旧轮换逐值不变 */
  /* 双臂画圈+原地高抬腿+拍手灰 (A475/A476/A477): 甩胳
     膊活动肩都有了, 跑前站着的同学没人双臂抡圆了画圈;
     原地小跳都有了, 没人轮着把大腿抬到腰高原地踏步热
     身; 拍裤腿灰都有了, 手上沾了灰没人双手对拍拍掉。
     拽袖口/搓脸/捶大腿/扶腰后仰/推掌/脚尖蹭地各匀
     .01, 新三套各 .02, 总量仍是 1; 冷/热/淋雨/犯困/
     花粉旧轮换逐值不变 */
  return roll<.02?"phone":roll<.04?"chat":roll<.05?"stretch":
    roll<.06?"pocket":roll<.07?"watch":roll<.08?"strap":
    roll<.09?"tiptoe":roll<.10?"pat":roll<.11?"neck":
    roll<.12?"lace":roll<.13?"scratch":roll<.14?"legshake":
    roll<.15?"kick":roll<.16?"twist":roll<.17?"shrug":
    roll<.18?"gaze":roll<.19?"wave":roll<.20?"pace":
    roll<.21?"swing":roll<.22?"squat":roll<.23?"hairtie":
    roll<.24?"sole":roll<.25?"behind":roll<.26?"earbud":
    roll<.27?"ankle":roll<.28?"wrist":roll<.29?"chin":
    roll<.30?"calf":roll<.31?"push":roll<.32?"selfie":
    roll<.33?"lookback":roll<.34?"zip":roll<.35?"dust":
    roll<.36?"sigh":roll<.37?"shoulder":roll<.38?"hop":
    roll<.39?"cuff":roll<.40?"facerub":roll<.41?"thigh":
    roll<.42?"backbend":roll<.43?"palmstretch":
    roll<.44?"toescuff":roll<.46?"heelrock":
    roll<.48?"knuckle":roll<.50?"crossleg":roll<.52?"nailpick":
    roll<.54?"balance":roll<.56?"noserub":roll<.58?"armstretch":
    roll<.60?"backscratch":roll<.62?"handflick":
    roll<.64?"blowfringe":roll<.66?"sidebend":
    roll<.68?"legswing":roll<.70?"temple":
    roll<.72?"quad":roll<.74?"belly":roll<.76?"fingertap":
    roll<.78?"waistband":roll<.80?"browpinch":
    roll<.82?"fingercount":roll<.84?"earpick":
    roll<.86?"neckrub":roll<.88?"shoeshake":
    roll<.90?"rollsleeve":roll<.92?"lunge":roll<.94?"kneehug":
    roll<.96?"armcircles":roll<.98?"highknee":"handclap";
}
/* 打喷嚏姿势 (A408): 先慢慢仰头吸气 (酝酿), 猛地往前一
   栽打出来, 再缓过来, 一周期约 1.3 秒。返回 [头前倾,
   躯干前倾, 胸口起伏, 喷气团强度], t=0 时全 0 同站直,
   栽得最深在周期约六成处, 喷气团只在打出来那一下有 */
function sneezePose(t){
  var p=((t||0)%1.3)/1.3, head,tor,chest,puff=0;
  if(p<.55){var q=p/.55, e=q*q*(3-2*q);       /* 仰头酝酿 */
    head=-.20*e; tor=-.05*e; chest=.035*e}
  else if(p<.68){var q2=(p-.55)/.13;          /* 猛地栽下去 */
    head=-.20+.58*q2; tor=-.05+.17*q2;
    chest=.035-.055*q2; puff=Math.sin(q2*Math.PI)}
  else{var q3=(p-.68)/.32, e3=(1-q3)*(1-q3);  /* 缓过来 */
    head=.38*e3; tor=.12*e3; chest=-.02*e3}
  return [head,tor,chest,puff];
}
/* 打瞌睡点头姿势 (A405): 头慢慢往下栽、栽到底猛地一惊
   抬起来, 一周期约 1.7 秒。返回 [头前倾, 躯干前倾, 重心
   侧晃], t=0 时全 0 同站直, 栽得最深在周期约七成处 */
function dozeNodPose(t){
  var p=((t||0)%1.7)/1.7, e;
  if(p<.72){var q=p/.72; e=q*q*(3-2*q)}        /* 慢慢栽下去 */
  else{var q2=(p-.72)/.28; e=(1-q2)*(1-q2)}   /* 一惊抬起来, 快 */
  return [.40*e,.07*e,.018*Math.sin((t||0)*1.9)*e];
}
/* 抱臂抖腿姿势 (A418): 等人不耐烦的经典抖法——脚尖点地、
   脚跟高频上下抖, 膝盖跟着颤, 整个人微微发颠。返回
   [膝弯, 脚踝, 重心颠], t=0 时全 0, 约 2.4 次/秒 */
function legShakePose(t){
  var b=Math.max(0,Math.sin((t||0)*15.08));
  return [.15*b,-.22*b,.006*b];
}
/* 低头踢石子姿势 (A419): 右脚先慢慢往后收蓄势, 猛地往前
   一踢, 再落回来晃两下, 一周期约 1.4 秒。返回 [大腿摆,
   膝弯, 脚踝], t=0 时全 0 同站直, 踢出去在周期约四成处 */
function kickPebblePose(t){
  var p=((t||0)%1.4)/1.4, leg,knee,ank;
  function ss(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
  if(p<.35){var e=ss(p/.35); leg=.28*e; knee=.50*e; ank=.18*e}
  else if(p<.50){var q=(p-.35)/.15;
    leg=.28-.83*q; knee=.50-.42*q; ank=.18-.40*q}
  else{var e2=1-ss((p-.50)/.50);
    leg=-.55*e2; knee=.08*e2+.10*Math.sin((p-.50)*12.56)*e2;
    ank=-.22*e2}
  return [leg,knee,ank];
}
/* 扭腰活动腰 (A420): 站久了叉腰左右扭腰, 上身转、胯
   反着稳住、头跟着慢半拍反向, 一周期约 1.5 秒。返回
   [躯干转, 胯转, 头转], t=0 时全 0 同站直 */
function waistTwistPose(t){
  var w=Math.sin((t||0)*4.19);
  return [.42*w,-.10*w,-.20*w];
}
/* 耸肩放松 (A421): 双肩一耸一落、摊手, 头往肩膀里
   缩。返回 [耸起量 0..1, 肘弯增量], t=0 时全 0, 约
   0.67 次/秒一耸 */
function shoulderShrugPose(t){
  var lift=Math.pow(Math.max(0,Math.sin((t||0)*4.2)),1.5);
  return [lift,.55*lift];
}
/* 挥手打招呼 (A423): 看见熟人抬起右手左右挥, 头跟着
   一点一点。返回 [挥手摆 -1..1, 点头量], t=0 时摆在
   正中、头不点, 约 1.2 次/秒挥一个来回 */
function wavePose(t){
  var tt=t||0;
  return [Math.sin(tt*7.54),
    .07*Math.pow(Math.max(0,Math.sin(tt*2.6)),2)];
}
/* 原地踱步 (A424): 等急了在原地小步踱——双脚轮着往前
   探一小步再收回来, 重心左右倒、胯跟着转, 不真走开
   (路线作息不动)。返回 [左腿摆, 右腿摆, 左膝弯,
   右膝弯, 重心侧移, 重心起伏, 胯转], t=0 时双腿中立、
   左膝正抬起迈第一步, 一步约 0.58 秒 */
function pacePose(t){
  var tt=t||0, s=Math.sin(tt*5.46), c=Math.cos(tt*5.46);
  return [.22*s,-.22*s,
    .20*Math.max(0,c),.20*Math.max(0,-c),
    .032*s,.011*Math.abs(c),.07*s];
}
/* 甩胳膊活动肩 (A425): 站久了双臂前后交替甩起来松松
   肩, 躯干跟着左右转、膝盖微微弹。返回 [左臂摆,
   右臂摆, 躯干转, 重心起伏], t=0 时双臂中立、重心
   正弹起, 一周期约 1.43 秒 */
function armSwingPose(t){
  var tt=t||0, s=Math.sin(tt*4.4);
  return [.55*s,-.55*s,.13*s,.010*Math.abs(Math.cos(tt*4.4))];
}
/* 蹲下等人 (A426): 等久了蹲在路边歇腿是校园常景, 以前
   全校站得再久也没人蹲。按大腿小腿各 .42 米算: 大腿前
   倾 1.12、膝弯 1.92、脚踝回 .80, 鞋底正好贴地, 胯降
   .385 米; 蹲稳了微微起伏。返回 [胯降, 大腿摆, 膝弯,
   脚踝, 重心侧晃], 进出由待机淡入淡出带 */
function squatPose(t){
  var tt=t||0;
  return [.385+.008*Math.sin(tt*1.7),-1.12,1.92,-.80,
    .016*Math.sin(tt*.9)];
}
/* 重新扎马尾 (A427): 马尾会摆 (A389) 了, 散了却没人重
   扎——真校园里女生站着等人的时候双手拢到脑后重新扎
   一下太常见。返回 [拢头发的顿挫 -1..1, 马尾抬起量,
   低头量], 约 0.83 次/秒拢一下 */
function hairTiePose(t){
  var tt=t||0, b=Math.sin(tt*5.2);
  return [b,.45+.12*Math.sin(tt*5.2+.6),
    .16+.05*Math.sin(tt*2.6)];
}
/* 抬脚看鞋底 (A428): 系鞋带 (A409)、踢石子 (A419) 都
   有了, 走着觉得鞋底粘了东西, 没人停下来抬脚扭身看
   一眼。右腿往后抬、膝弯起来、脚尖抖两下想甩掉, 上身
   扭过去看。返回 [大腿后摆, 膝弯, 脚踝, 躯干扭] */
function soleCheckPose(t){
  var tt=t||0;
  return [.52,1.30+.10*Math.sin(tt*6.0),-.55,.38];
}
/* 背手等人 (A429): 挥手踱步都有了, 站着等人的同学没人
   背着手在原地轻轻晃、脑袋左右扫着看来没来——真校园
   里这是等人最常见的站姿之一。返回 [重心侧晃, 头扫视,
   胸口起伏], t=0 时全 0 同站直, 扫视一来回约 11 秒 */
function behindBackPose(t){
  var tt=t||0;
  return [.020*Math.sin(tt*.8),.35*Math.sin(tt*.55),
    .03*Math.sin(tt*1.6)];
}
/* 戴耳机 (A430): 刷手机聊天都有了, 站着等人的同学没人
   掏出耳机塞进耳朵——右手抬到耳边按一按、头往手那边
   歪, 按稳了才放下。返回 [按耳量 0..1, 头歪量], t=0
   时全 0, 约 0.38 次/秒按一下 */
function earbudPose(t){
  var tt=t||0, press=Math.pow(Math.max(0,Math.sin(tt*2.4)),2);
  return [press,.12*press];
}
/* 转脚踝 (A431): 踢石子看鞋底都有了, 站久了脚踝发僵
   没人抬起一只脚脚尖点地转一转活动活动。返回 [膝弯,
   脚踝俯仰, 大腿侧摆], 脚尖点地画圈约 0.57 次/秒 */
function ankleCirclePose(t){
  var tt=t||0;
  return [.20+.05*Math.sin(tt*3.6),-.38+.20*Math.sin(tt*3.6),
    .10+.07*Math.cos(tt*3.6)];
}
/* 转手腕 (A432): 转脚踝 (A431) 都有了, 站久了手腕发僵
   没人右手握着左手腕转一转活动活动。返回 [转腕摆
   -1..1, 左肘弯增量, 低头量], t=0 时摆在正中, 约
   0.7 次/秒转一个来回 */
function wristCirclePose(t){
  var tt=t||0;
  return [Math.sin(tt*4.4),.14*Math.cos(tt*4.4),
    .22+.03*Math.sin(tt*2.2)];
}
/* 托下巴想事 (A433): 挠头 (A417) 都有了, 站着等人想事
   的同学没人右手托着下巴、左手抱着右肘出神。返回
   [思考点头量, 头歪量, 重心侧晃], t=0 时全 0 同站直,
   点头一来回约 4.5 秒, 慢悠悠的 */
function chinThinkPose(t){
  var tt=t||0;
  return [.05*Math.pow(Math.max(0,Math.sin(tt*1.4)),2),
    .10+.03*Math.sin(tt*.7),.018*Math.sin(tt*.55)];
}
/* 压腿拉伸 (A434): 蹲下歇腿 (A426)、转脚踝 (A431) 都
   有了, 跑完站着等人的同学没人退一步、后脚跟踩实压
   压小腿。返回 [后撤腿摆, 前腿膝弯, 躯干前倾, 胯降],
   压稳了轻轻弹两下, 一弹约 1.1 秒 */
function calfStretchPose(t){
  var tt=t||0, b=Math.pow(Math.max(0,Math.sin(tt*5.7)),2);
  return [.48,.34+.07*b,.16+.035*b,-.052-.010*b];
}
/* 推眼镜 (A435): 眼镜跑累了会滑到鼻尖 (A396)、镜片会起
   雾有人擦 (A351), 可站着等人的同学镜框滑下来从不抬手
   推回去——戴眼镜的人一天推八百回。返回 [推的劲 0..1,
   头微低量], 一周期约 1.15 秒推一下, t=0 时劲在谷底 */
function glassesPushPose(t){
  var tt=t||0, p=Math.pow(Math.max(0,Math.sin(tt*5.46)),2);
  return [p,.06+.03*p];
}
/* 举手机自拍 (A436): 刷手机聊天都有了, 站着等人的同学
   从不举起手机自拍一张——真校园里对着海棠和晚霞自拍的
   一大把。返回 [举机晃 -1..1, 头歪量, 重心轻颠], t=0 时
   晃在正中、头不歪, 找角度约 0.45 次/秒慢慢挪 */
function selfiePose(t){
  var tt=t||0;
  return [Math.sin(tt*2.83),.14+.05*Math.sin(tt*1.9),
    .008*Math.abs(Math.sin(tt*3.4))];
}
/* 扭头往后看 (A437): 挥手打招呼都有了, 身后有人喊名字
   没人扭头看——站着等人的同学听见动静先扭头是本能。
   返回 [躯干扭, 头扭, 重心侧移], t=0 时全 0 同站直,
   扭过去停一停再扭回来, 一周期约 2.6 秒 */
function lookBackPose(t){
  var p=((t||0)%2.6)/2.6, e;
  function ss(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
  if(p<.30)e=ss(p/.30);              /* 猛地扭过去 */
  else if(p<.68)e=1;                 /* 停住看清是谁 */
  else e=1-ss((p-.68)/.32);          /* 扭回来 */
  return [.38*e,.62*e,.020*e];
}
/* 整理拉链 (A438): 拽衣领扇风 (A410)、拍兜找东西 (A415)
   都有了, 站着等人的同学拉链开了、衣领歪了从不低头整
   理——右手捏着拉链头往上拉、左手拽着下摆。返回 [拉起
   量 0..1, 低头量, 胸口起伏], 一周期约 1.6 秒拉一下,
   t=0 时拉起量在谷底 */
function zipperTidyPose(t){
  var p=((t||0)%1.6)/1.6, pull;
  function ss(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
  if(p<.45)pull=ss(p/.45);              /* 慢慢拉上去 */
  else if(p<.60)pull=1;                 /* 拉到头顿一下 */
  else pull=1-ss((p-.60)/.40);          /* 松手落回来 */
  return [pull,.30+.08*pull,.012*pull];
}
/* 拍裤腿灰 (A439): 系鞋带 (A409)、踢石子 (A419)、看鞋
   底 (A428) 都有了, 裤腿沾了灰站着等人的同学从不弯腰
   拍一拍。返回 [左右手交替相位 -1..1, 躯干前倾, 低头
   量], t=0 时相位在正中, 约 1.1 次/秒轮着拍 */
function dustPantsPose(t){
  var tt=t||0;
  return [Math.sin(tt*7.0),.42+.04*Math.sin(tt*3.5),.30];
}
/* 叉腰叹气 (A440): 抱臂抖腿 (A418)、踱步 (A424) 都有
   了, 等人等久了没人叉着腰深吸一口气再长长叹出来。返
   回 [胸口起伏, 头俯仰, 肩膀垮下量 0..1, 躯干前倾],
   t=0 时全 0 同站直, 一周期约 2.8 秒: 先吸气挺胸、再
   叹气垮肩低头、最后缓回来 */
function sighPose(t){
  var p=((t||0)%2.8)/2.8, chest,head,drop,tor;
  function ss(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
  if(p<.35){var e=ss(p/.35);            /* 深吸一口气 */
    chest=.030*e; head=-.10*e; drop=0; tor=-.03*e}
  else if(p<.75){var q=ss((p-.35)/.40); /* 长长叹出来 */
    chest=.030-.040*q; head=-.10+.38*q; drop=q; tor=-.03+.11*q}
  else{var e2=1-ss((p-.75)/.25);        /* 缓回来站直 */
    chest=-.010*e2; head=.28*e2; drop=e2; tor=.08*e2}
  return [chest,head,drop,tor];
}
/* 揉肩膀 (A441): 活动脖子 (A416)、甩胳膊 (A425) 都有
   了, 站久了肩膀发僵没人抬手揉一揉——右手搭到左肩上
   一下一下捏。返回 [揉动相位 -1..1, 按压力 0..1, 头
   歪量], t=0 时相位在正中、还没按下去, 约 0.8 次/秒 */
function shoulderRubPose(t){
  var tt=t||0, s=Math.sin(tt*5.0);
  return [s,Math.pow(Math.max(0,s),2),.07+.03*Math.sin(tt*2.5)];
}
/* 原地小跳热身 (A442): 踮脚张望 (A414)、踱步 (A424)
   都有了, 等人等得身上发僵没人原地小跳两下——先屈膝
   蓄势、双脚离地、落地屈膝缓冲, 胳膊跟着摆。返回
   [胯升降, 膝弯, 脚踝, 摆臂 -1..1], t=0 时全 0 同站
   直, 一跳约 0.72 秒; 蓄势/落地时胯降与膝弯按大腿小
   腿各 .42 米对齐, 鞋底不穿地 */
function warmupHopPose(t){
  var p=((t||0)%0.72)/0.72, knee,ank,arm,clear=0;
  function ss(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
  if(p<.28){var e=ss(p/.28);                 /* 屈膝蓄势 */
    knee=.42*e; ank=-.18*e; arm=-e}
  else if(p<.62){var q=(p-.28)/.34;          /* 双脚离地 */
    knee=.42-.30*Math.sin(q*Math.PI);
    ank=-.18-.20*Math.sin(q*Math.PI); arm=-1+2*q;
    clear=.058*Math.sin(q*Math.PI)}
  else if(p<.82){var e2=ss((p-.62)/.20);     /* 落地缓冲 */
    knee=.42-.08*e2; ank=-.18+.06*e2; arm=1-1.4*e2}
  else{var e3=1-ss((p-.82)/.18);             /* 站直缓回来 */
    knee=.34*e3; ank=-.12*e3; arm=-.4*e3}
  /* 胯降按膝弯几何算 (小腿 .42 米): 蓄势/落地鞋底正好
     贴地不沉, 离地那截才是真净空 */
  return [-.42*(1-Math.cos(knee))+clear,knee,ank,arm];
}
/* 轮着拽袖口 (A443): 整理拉链 (A438)、拍裤腿灰
   (A439) 都有了, 袖口缩上去站着等人的同学从不低头轮
   着往下拽。返回 [哪边袖子 -1..1, 拽的劲 0..1, 低头
   量], 正数是右手拽左袖、负数反过来, t=0 时在正中
   换手, 一边约 0.7 秒拽一下 */
function cuffTugPose(t){
  var tt=t||0, s=Math.sin(tt*4.49);
  return [s,Math.pow(Math.abs(s),1.5),.30+.04*Math.abs(s)];
}
/* 双手搓脸醒神 (A444): 揉眼睛 (A402) 是拳头揉眼窝,
   犯困站着等人的同学还会双手捂住整张脸上下搓一搓醒
   神。返回 [搓动相位 -1..1, 按压力 0..1, 头俯仰],
   t=0 时相位在正中、头还没低下去, 约 0.9 次/秒 */
function faceRubPose(t){
  var tt=t||0, s=Math.sin(tt*5.65);
  return [s,Math.pow(Math.abs(s),1.5),.14+.05*s];
}
/* 弯腰捶大腿 (A445): 系鞋带 (A409)、看鞋底 (A428)、
   拍裤腿灰 (A439) 都有了, 站久了跑完腿酸没人弯腰轮
   着拳头捶捶大腿。返回 [哪边捶 -1..1, 落拳劲 0..1,
   躯干前倾], 正数是右拳落下, t=0 时在正中换手, 两
   边轮着约 1.2 次/秒 */
function thighPoundPose(t){
  var tt=t||0, s=Math.sin(tt*7.54);
  return [s,Math.pow(Math.abs(s),2),.17+.03*Math.abs(s)];
}
/* 扶腰后仰 (A446): 扭腰 (A420)、压腿 (A434)、伸懒
   腰都有了, 站久了腰发僵没人双手扶着后腰往后仰一仰
   挺挺胸。返回 [后仰量 0..1, 胸口起伏, 头后仰],
   t=0 时全 0 同站直, 一周期约 3.4 秒: 慢慢仰下去、
   停一停、再缓回来 */
function backBendPose(t){
  var p=((t||0)%3.4)/3.4, e;
  function ss(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
  if(p<.38)e=ss(p/.38);              /* 慢慢往后仰 */
  else if(p<.62)e=1;                 /* 仰到底停一停 */
  else e=1-ss((p-.62)/.38);          /* 缓回来站直 */
  return [e,.030*e,-.30*e];
}
/* 十指交叉往前推掌 (A447): 伸懒腰是双臂举过头, 转手腕
   (A432) 是握着手腕转, 站久了手指发僵没人十指交叉、掌
   心朝外往前推一推。返回 [推开量 0..1, 胸口起伏, 头微
   低量], t=0 时全 0 同站直, 一周期约 3.2 秒: 慢慢推开、
   推到底停一停、再收回来 */
function palmStretchPose(t){
  var p=((t||0)%3.2)/3.2, e;
  function ss(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
  if(p<.38)e=ss(p/.38);              /* 掌心朝外慢慢推开 */
  else if(p<.62)e=1;                 /* 推到底停一停 */
  else e=1-ss((p-.62)/.38);          /* 收回来站直 */
  return [e,.018*e,.16*e];
}
/* 脚尖蹭地 (A448): 踢石子 (A419)、看鞋底 (A428)、转脚
   踝 (A431) 都有了, 等人无聊站着的同学没人低头拿一只脚
   的脚尖在地上左右蹭来蹭去。返回 [蹭动相位 -1..1, 脚尖
   压地劲 0..1, 低头量], t=0 时相位在正中、还没压下去,
   约 0.42 次/秒蹭一个来回 */
function toeScuffPose(t){
  var tt=t||0, s=Math.sin(tt*2.62);
  return [s,Math.pow(Math.abs(s),1.5),.30+.04*Math.abs(s)];
}
/* 前后倒脚掌 (A449): 踮脚张望 (A414)、原地踱步 (A424)、
   原地小跳 (A442) 都有了, 双手揣兜站着等人的同学没人脚
   跟脚尖前后倒着晃。返回 [倒动相位 -1..1, 脚踝俯仰, 重
   心起伏, 躯干俯仰], 正数是重心倒向脚尖、脚跟离地, 负
   数是倒回脚跟、脚尖翘起, 一周期约 2.24 秒 */
function heelToeRockPose(t){
  var tt=t||0, s=Math.sin(tt*2.8);
  return [s,-.10-.12*s,
    .012*Math.max(0,s)-.004*Math.max(0,-s),-.03*s];
}
/* 轮着掰手指 (A450): 推掌 (A447)、转手腕 (A432) 都
   有了, 站久了手指发僵没人双手在胸前轮着压手指掰一掰
   关节。返回 [哪边压 -1..1, 压的劲 0..1, 低头量], 正
   数是右手压左手指、负数反过来, t=0 时在正中换手,
   一边约 0.85 秒压一下 */
function knuckleCrackPose(t){
  var tt=t||0, s=Math.sin(tt*3.67);
  return [s,Math.pow(Math.abs(s),1.5),.26+.04*Math.abs(s)];
}
/* 双腿交叉站 (A451): 揣兜压一条腿、踮脚踱步都有了,
   等久了的同学没人右腿交叉到左腿前、脚尖点地站着晃。
   返回 [重心侧晃 -1..1, 胯沉量, 头扫视], t=0 时重心
   在正中、头正对前方, 晃一个来回约 7 秒, 慢悠悠的 */
function crossLegPose(t){
  var tt=t||0, s=Math.sin(tt*.9);
  return [s,.010+.004*Math.abs(s),.30*Math.sin(tt*.55)];
}
/* 低头抠指甲 (A452): 拍兜找东西 (A415)、整理拉链
   (A438) 都有了, 站着无聊等人的同学没人低头抠指甲边
   上的倒刺。返回 [抠动相位 -1..1, 抠的劲 0..1, 低头
   量], t=0 时相位在正中、还没抠下去, 约 1.4 次/秒 */
function nailPickPose(t){
  var tt=t||0, s=Math.sin(tt*8.8);
  return [s,Math.pow(Math.abs(s),2),.38+.03*Math.abs(s)];
}
/* 单脚站平衡 (A453): 交叉腿站 (A451)、踮脚张望都有了,
   等人无聊的同学没人抬起一条腿单脚站着晃。返回 [晃动
   -1..1, 胳膊扑腾量, 头扫视], t=0 时晃动在正中、头正
   对前方, 晃得不匀速像真在找平衡 */
function balancePose(t){
  var tt=t||0, w=(Math.sin(tt*2.6)+.5*Math.sin(tt*4.3))/1.5;
  return [w,Math.abs(w),.26*Math.sin(tt*.8)];
}
/* 揉鼻子 (A454): 打喷嚏 (A408)、抠指甲都有了, 鼻子痒
   站着等人的同学没人抬手揉一揉。返回 [揉动相位 -1..1,
   揉的劲 0..1, 低头量], t=0 时相位在正中, 约 1.4 次/秒
   左右蹭 */
function noseRubPose(t){
  var tt=t||0, s=Math.sin(tt*9.0);
  return [s,Math.abs(s),.30+.04*Math.abs(s)];
}
/* 抱肘拉伸肩 (A455): 压腿 (A434)、推掌都有了, 站久了
   肩发僵没人把一条胳膊横过胸前、另一只手抱着肘往里
   拉。返回 [拉的劲 0..1, 躯干跟着转, 头侧倾], t=0 时
   还没拉上劲, 一拉一松约 3 秒 */
function armStretchPose(t){
  var tt=t||0, p=.5-.5*Math.cos(tt*2.1);
  return [p,-.10*p,.08*p];
}
/* 反手挠背 (A456): 揉肩膀 (A441)、抱肘拉伸 (A455) 都
   有了, 后背痒站着等人的同学没人反手到背后挠一挠。返
   回 [挠动相位 -1..1, 挠的劲 0..1, 躯干跟着扭], t=0
   时相位在正中, 约 1.4 次/秒上下挠 */
function backScratchPose(t){
  var tt=t||0, s=Math.sin(tt*8.6);
  return [s,Math.pow(Math.abs(s),1.5),.07*s];
}
/* 垂手甩一甩 (A457): 转手腕 (A432)、掰手指 (A450) 都
   有了, 手麻了站着等人的同学没人垂着手快速甩几下。返
   回 [甩动 -1..1, 甩的劲 0..1, 头扫视], 一周期约 2.8
   秒: 前半段连甩几下、后半段停下看看人来没来, t=0
   时还没甩起来 */
function handFlickPose(t){
  var tt=t||0, p=(tt%2.8)/2.8;
  var env=p<.55?Math.sin(p/.55*Math.PI):0;
  return [Math.sin(tt*13)*env,env,.24*Math.sin(tt*.7)];
}
/* 仰头吹刘海 (A458): 挠头 (A417)、扎头发 (A427) 都
   有了, 刘海垂下来挡眼站着等人的同学没人仰起头吹一
   吹。返回 [吹的劲 0..1, 头后仰量, 胸口起伏], t=0 时
   全 0 同站直, 约 1.5 秒吹一口、连吹两口歇一歇 */
function blowFringePose(t){
  var tt=t||0, e=Math.pow(Math.abs(Math.sin(tt*2.1)),3);
  return [e,-.20*e,.022*e];
}
/* 侧弯腰拉伸 (A459): 扭腰 (A420)、扶腰后仰 (A446) 都
   有了, 站久了腰侧发僵没人一手叉腰、一手举过头往侧边
   弯一弯。返回 [弯的劲 0..1, 躯干侧倾, 头侧倾], t=0
   时全 0 同站直, 一弯一回约 3.4 秒, 弯到底停一停 */
function sideBendPose(t){
  var tt=t||0, e=Math.pow(Math.abs(Math.sin(tt*.92)),1.6);
  return [e,.24*e,.10*e];
}
/* 前后摆腿 (A460): 压小腿 (A434)、转脚踝都有了, 腿
   僵站着等人的同学没人扶着胯把一条腿前后摆一摆活动
   髋。返回 [摆动 -1..1 (正=往前), 膝弯, 重心晃], t=0
   时腿在正中, 约 0.9 次/秒一个来回, 往后摆膝弯得多 */
function legSwingPose(t){
  var tt=t||0, s=Math.sin(tt*5.65);
  return [s,.28-.24*s,.010*s];
}
/* 揉太阳穴 (A461): 揉眼睛、搓脸都有了, 头发胀站着
   等人的同学没人双手食指按着太阳穴画圈揉一揉。返回
   [揉动相位 -1..1, 揉的劲 0..1, 低头量], t=0 时相位
   在正中, 约 1.1 次/秒画圈 */
function templeRubPose(t){
  var tt=t||0, s=Math.sin(tt*6.9);
  return [s,.5+.5*Math.abs(s),.30+.03*Math.abs(s)];
}
/* 反手拉大腿 (A462): 压小腿 (A434)、摆腿 (A460) 都
   有了, 大腿前侧发僵站着等人的同学没人反手抓着脚踝
   把脚跟往屁股上拉。返回 [拉的摆动 -1..1, 拉的劲
   0..1, 重心晃], t=0 时摆在正中, 一拉一松约 0.57
   次/秒, 拉的时候整个人微微晃着找平衡 */
function quadStretchPose(t){
  var tt=t||0, s=Math.sin(tt*3.6);
  return [s,.5+.5*Math.abs(s),.018*Math.sin(tt*1.8)];
}
/* 摸肚子 (A463): 拍兜找东西、叉腰叹气都有了, 等饭
   等人饿了的同学没人低头摸摸肚子。返回 [揉动相位
   -1..1, 揉的劲 0..1, 低头量], t=0 时相位在正中,
   约 0.8 次/秒画圈揉 */
function bellyRubPose(t){
  var tt=t||0, s=Math.sin(tt*5.0);
  return [s,.5+.5*Math.abs(s),.26+.04*Math.abs(s)];
}
/* 抱臂敲手指 (A464): 抱臂抖腿 (A418) 有了, 等得不
   耐烦的同学没人抱着胳膊、手指在胳膊上一下一下敲。
   返回 [敲动 0..1, 敲的劲 0..1, 头扫视], t=0 时还没
   敲下去, 约 1.5 次/秒敲一下, 敲着还左右看着等人 */
function fingerTapPose(t){
  var tt=t||0, tap=Math.pow(Math.max(0,Math.sin(tt*9.4)),1.5);
  return [tap,.4+.6*tap,.26*Math.sin(tt*.75)];
}
/* 提裤腰 (A465): 整理拉链 (A438)、拽袖口 (A443) 都有
   了, 裤腰松了往下坠站着等人的同学没人双手拽着裤腰
   两侧往上提。返回 [提的劲 0..1, 提的量 0..1, 低头
   量], t=0 时还没提, 约 0.83 次/秒提一下、提完顿一顿 */
function waistbandTugPose(t){
  var tt=t||0, tug=Math.pow(Math.max(0,Math.sin(tt*5.2)),1.4);
  return [tug,.35+.65*tug,.24+.05*tug];
}
/* 捏眉心 (A466): 揉太阳穴 (A461)、托下巴 (A433) 都
   有了, 想事想得头疼站着等人的同学没人抬手捏捏眉心
   鼻梁。返回 [捏动相位 -1..1, 捏的劲 0..1, 低头量],
   t=0 时相位在正中, 一捏一松约 0.41 次/秒慢慢捏 */
function browPinchPose(t){
  var tt=t||0, s=Math.sin(tt*2.6);
  return [s,.5+.5*Math.abs(s),.30+.04*Math.abs(s)];
}
/* 数手指 (A467): 掰手指 (A450)、抠指甲 (A452) 都有
   了, 算还剩几天、算分够不够站着等人的同学没人摊开
   左手一根一根数。返回 [数到哪边 -1..1, 点的劲
   0..1, 低头量], t=0 时在正中还没点下去, 约 1.6
   次/秒点一根、数过一遍再数回来 */
function fingerCountPose(t){
  var tt=t||0, tap=Math.pow(Math.max(0,Math.sin(tt*10.1)),1.5);
  return [Math.sin(tt*3.2),tap,.30+.035*tap];
}
/* 掏耳朵 (A468): 揉鼻子 (A454)、抠指甲都有了, 耳朵
   痒站着等人的同学没人歪着头抬手掏一掏。返回 [掏动
   相位 -1..1, 掏的劲 0..1, 头往手那边歪的量], t=0
   时相位在正中, 约 1.2 次/秒转着掏 */
function earPickPose(t){
  var tt=t||0, s=Math.sin(tt*7.5);
  return [s,.5+.5*Math.abs(s),.20+.04*Math.abs(s)];
}
/* 揉后颈 (A469): 活动脖子 (A416)、揉肩膀都有了, 低
   头久了后颈发僵站着等人的同学没人抬手捏揉后颈。返
   回 [揉动相位 -1..1, 揉的劲 0..1, 低头量], t=0 时
   相位在正中, 约 0.73 次/秒一捏一松慢慢揉 */
function neckRubPose(t){
  var tt=t||0, s=Math.sin(tt*4.6);
  return [s,.5+.5*Math.abs(s),.26+.05*Math.abs(s)];
}
/* 抖鞋里的沙子 (A470): 看鞋底 (A428)、踢石子都有
   了, 鞋里进了沙子站着等人的同学没人抬起脚抖一抖把
   沙子抖出来。返回 [抖动 0..1, 抬脚量 0..1, 重心
   晃], t=0 时还没抖下去, 约 1.75 次/秒连抖几下 */
function shoeShakePose(t){
  var tt=t||0, sh=Math.pow(Math.max(0,Math.sin(tt*11.0)),1.3);
  return [sh,.55+.45*sh,.02*Math.sin(tt*2.2)];
}
/* 挽袖子 (A472): 拽袖口 (A443) 是往下拽, 天热了/要干
   活前站着等人的同学还会轮着把袖子往上挽。返回 [哪
   边袖子 -1..1, 挽的劲 0..1, 低头量], t=0 时相位在
   正中, 一边挽两下换另一边 */
function sleeveRollPose(t){
  var tt=t||0, s=Math.sin(tt*1.7);
  var roll=Math.pow(Math.abs(Math.sin(tt*3.4)),1.4);
  return [s,roll,.28+.04*roll];
}
/* 弓步压腿 (A473): 压小腿 (A434)、拉大腿都有了, 跑
   前站着等人的同学没人弓步往前、双手撑着前腿压一
   压。返回 [下压的劲 0..1, 胯下沉量, 躯干前倾],
   t=0 时还没压下去, 约 0.57 次/秒轻轻弹压 */
function lungeStretchPose(t){
  var tt=t||0, b=Math.pow(Math.max(0,Math.sin(tt*3.6)),1.6);
  return [b,.105+.028*b,.14+.05*b];
}
/* 抱膝抬腿 (A474): 单脚站 (A453)、拉大腿都有了, 等
   人无聊的同学没人把一条腿抱到胸前、双手抱着小腿站
   着晃。返回 [晃动 -1..1, 往怀里抱的劲 0..1, 头扫
   视], t=0 时晃动在正中, 抱着还左右看着等人 */
function kneeHugPose(t){
  var tt=t||0, w=(Math.sin(tt*2.4)+.5*Math.sin(tt*4.1))/1.5;
  var pull=.5+.5*Math.sin(tt*2.2);
  return [w,pull,.24*Math.sin(tt*.7)];
}
/* 双臂画圈 (A475): 甩胳膊 (A425) 是前后甩, 跑前热身
   站着等人的同学还会双臂伸直抡圆了画圈活动肩。返回
   [圈的余弦 -1..1, 圈的正弦 -1..1, 头扫视], t=0 时
   双臂垂在身侧, 约 0.57 圈/秒, 画着还左右看着等人 */
function armCirclePose(t){
  var tt=t||0, a=tt*3.6;
  return [Math.cos(a),Math.sin(a),.22*Math.sin(tt*.8)];
}
/* 原地高抬腿 (A476): 原地小跳 (A442) 都有了, 跑前站
   着等人的同学没人轮着把大腿抬到腰高、原地踏步热
   身。返回 [左腿抬起量 0..1, 右腿抬起量 0..1, 重心
   颠], t=0 时双脚落地, 约 1.6 步/秒左右轮换 */
function highKneePose(t){
  var tt=t||0, s=Math.sin(tt*5.0);
  return [Math.max(0,s),Math.max(0,-s),Math.abs(Math.cos(tt*5.0))];
}
/* 拍手灰 (A477): 拍裤腿灰 (A439) 都有了, 扶过栏杆搬
   过东西手上沾了灰, 站着等人的同学没人双手对拍把灰
   拍掉。返回 [拍合的劲 0..1, 低头量], t=0 时还没拍
   合, 约 2.2 次/秒连拍几下 */
function handClapPose(t){
  var tt=t||0, c=Math.pow(Math.abs(Math.sin(tt*6.9)),1.5);
  return [c,.30+.05*c];
}
/* ============ 程序化行走 (A471 样板 → A478 正式做进游戏) ============
   参考 three-procedural-locomotion 的方法 (MIT, 只学思路不拷代码):
   步态节奏 + 落脚规划 + 双骨 IK + 脚贴地面, 楼梯一级一踏面。
   本实现自研: 脚在世界坐标钉住 (支撑脚零滑步), 摆动脚按预测落点
   迈出; 上下楼落点吸附到踏面中心、脚高等于踏面高, 步长正好一级
   踏面深。a237 对照结论
   用户拍板「把有用的做进游戏、没用就不改了」: 走路和上下楼梯
   默认启用 (暂停菜单开关保留作回退), 跑步/跳跃/上身继续 Mixamo
   原样不替——跑速下程序化步长到极限观感不如 Mixamo 跑。走→跑
   在 rigGroundState 滞回带 (3.2–3.9m/s) 内按 procBlendTarget
   平滑淡出 IK 权重, 与动作 crossFade 同步, 不硬切。纯逻辑可单测。 */
/*__procLocoPureStart*/
/* 楼梯速度上限 (A479 用户拍板「上楼梯也能跑」): 不再钳到步行
   .84, 放宽到 2.24m/s——一步跨两级 (2×.28m) × 4 步/秒, 落脚
   规划跟得上、每步仍踩踏面中心; 再快步频/步幅就假了, 这是
   保证落点准的上限, 不是只能走。平地跑仍 Mixamo 原样。 */
function procStairSpeedCap(){return 2.24}
function procStairStride(spd){return spd>1.35?2:1}   /* 跑楼梯一步两级, 走一级 */
/* IK 权重目标 (A478): 楼梯上恒 1 (速度已被钳到步行); 平地走
   (<=3.2, rigGroundState 退跑线) 全权, 跑 (>=3.9 进跑线) 归零
   交回 Mixamo, 中间 smoothstep 平滑过渡; 空中归零 (跳跃原样) */
function procBlendTarget(spd,air,stair){
  if(air)return 0;
  if(stair)return 1;
  if(spd<=3.2)return 1;
  if(spd>=3.9)return 0;
  var q=(3.9-spd)/.7;
  return q*q*(3-2*q);
}
function procStepLength(spd,stair){
  if(stair)return stair.tread*procStairStride(spd);
  return Math.min(1.35,.30+.22*Math.max(0,spd));
}
function procStairHeight(st,u){
  if(u<st.entry)return st.baseY+(st.side>0?0:st.fh);
  if(u>st.entry+st.run)return st.baseY+st.fh/2;
  var k=Math.max(0,Math.min(st.risers-2,Math.floor((u-st.entry)/st.tread)));
  return st.baseY+(st.side>0?(k+1)*st.riser:st.fh-(k+1)*st.riser);
}
function procStairK(st,u){
  if(u<st.entry||u>st.entry+st.run)return null;
  return Math.max(0,Math.min(st.risers-2,Math.floor((u-st.entry)/st.tread)));
}
function procFootInit(x,y,z,heading){
  var rx=-Math.cos(heading),rz=Math.sin(heading);
  function foot(side){return {side:side,x:x+rx*side*.11+Math.sin(heading)*side*-.18,
    y:y,z:z+rz*side*.11+Math.cos(heading)*side*-.18,
    swing:false,t:0,dur:.25,fx:0,fy:0,fz:0,tx:0,ty:0,tz:0,k:null,lift:.08}}
  return {feet:[foot(-1),foot(1)],steps:0,moveT:0,lastStepLen:0,
    lastLandErr:null,lastK:null,cadence:0};
}
function procFootUpdate(st,dt,body,vel,heading,stair){
  var fx=Math.sin(heading),fz=Math.cos(heading);
  var rx=-Math.cos(heading),rz=Math.sin(heading);
  var spd=Math.hypot(vel.x,vel.z);
  var stepLen=procStepLength(spd,stair);
  if(spd>.15){st.moveT+=dt; if(st.moveT>.5)st.cadence=st.steps/st.moveT}
  else if(st.moveT>0&&spd<.05){st.moveT=0;st.steps=0}
  function homeY(hx,hz){
    if(!stair)return body.y;
    var u=(hx-stair.ox)*stair.ux+(hz-stair.oz)*stair.uz;
    return procStairHeight(stair,u);
  }
  st.feet.forEach(function(f,i){
    if(!f.swing)return;
    f.t+=dt;
    var q=Math.min(1,f.t/f.dur), e=q*q*(3-2*q);
    f.x=f.fx+(f.tx-f.fx)*e; f.z=f.fz+(f.tz-f.fz)*e;
    f.y=f.fy+(f.ty-f.fy)*e+Math.sin(q*Math.PI)*f.lift;
    if(q>=1){f.swing=false;f.x=f.tx;f.y=f.ty;f.z=f.tz;
      st.steps++; st.lastK=f.k;
      if(stair&&f.k!=null){
        var u=(f.x-stair.ox)*stair.ux+(f.z-stair.oz)*stair.uz;
        st.lastLandErr=Math.abs(u-(stair.entry+(f.k+.5)*stair.tread));
      }else st.lastLandErr=null;
    }
  });
  var otherSwing=st.feet.some(function(f){return f.swing});
  for(var i=0;i<2;i++){
    var f=st.feet[i], o=st.feet[1-i];
    if(f.swing||otherSwing)continue;
    var relx=f.x-body.x, relz=f.z-body.z;
    var behind=-(relx*fx+relz*fz);
    var homeX=body.x+rx*f.side*.11+fx*.02, homeZ=body.z+rz*f.side*.11+fz*.02;
    var homeD=Math.hypot(f.x-homeX,f.z-homeZ);
    var want=false, idleStep=false;
    if(spd>.15&&behind>stepLen*.46)want=true;
    else if(spd<=.15&&homeD>.20){want=true;idleStep=true}
    if(!want)continue;
    var cadence=spd>.15?spd/stepLen:2;
    var dur=idleStep?.30:Math.max(.16,Math.min(.34,.78/cadence));
    var tx,tz,ty,k=null;
    if(idleStep){tx=homeX;tz=homeZ;ty=homeY(tx,tz);
      if(stair)k=procStairK(stair,(tx-stair.ox)*stair.ux+(tz-stair.oz)*stair.uz);
    }else{
      tx=body.x+vel.x*dur+fx*stepLen*.46+rx*f.side*.11;
      tz=body.z+vel.z*dur+fz*stepLen*.46+rz*f.side*.11;
      ty=body.y;
      if(stair){
        var u=(tx-stair.ox)*stair.ux+(tz-stair.oz)*stair.uz;
        var lz=(tx-stair.ox)*stair.lx+(tz-stair.oz)*stair.lz;
        var velU=vel.x*stair.ux+vel.z*stair.uz;
        k=procStairK(stair,u);
        var ok=o.swing?null:o.k;
        if(ok==null&&!o.swing)
          ok=procStairK(stair,(o.x-stair.ox)*stair.ux+(o.z-stair.oz)*stair.uz);
        if(ok!=null&&Math.abs(velU)>.04)
          k=Math.max(0,Math.min(stair.risers-2,
            ok+(velU>0?1:-1)*procStairStride(Math.abs(velU))));
        if(k!=null){
          u=stair.entry+(k+.5)*stair.tread;
          ty=procStairHeight(stair,u);
        }else ty=procStairHeight(stair,u);
        lz=Math.max(stair.lzMin,Math.min(stair.lzMax,lz));
        tx=stair.ox+stair.ux*u+stair.lx*lz;
        tz=stair.oz+stair.uz*u+stair.lz*lz;
      }
    }
    f.swing=true;f.t=0;f.dur=dur;
    f.fx=f.x;f.fy=f.y;f.fz=f.z;f.tx=tx;f.ty=ty;f.tz=tz;f.k=k;
    f.lift=stair?stair.riser*procStairStride(spd)+.055
      :Math.min(.16,.055+spd*.014);   /* 跨两级摆动脚抬高过中间踏步沿 */
    st.lastStepLen=Math.hypot(tx-o.x,tz-o.z);
    otherSwing=true;
  }
  return st;
}
/*__procLocoPureEnd*/
/* 衣服汗渍 (A407): 额头汗珠 (A404)、擦汗 (A394) 都有了,
   夏日正午/跑累的人腋下后背衣服却干干爽爽——真人这时候
   腋下后背早洇出一片深色。active=热天在外头或体力账过
   线, 汗渍慢慢洇开 (τ40, 不是一热就湿透), 凉快下来/歇
   过来慢慢干 (τ90)。返回新汗渍量 0..1 */
function sweatPatchStep(cur,active,dt){
  var t=active?1:0;
  var v=(cur||0)+(t-(cur||0))*(1-Math.exp(-dt/(t>(cur||0)?40:90)));
  return Math.abs(v-t)<.01?t:v;
}
/* 撑伞站着左手看手机 (A373): 待机动作撑伞时全停, 冷天左手
   揣兜跺脚 (A366)、镜片蒙雾左手擦 (A369) 都有了, 可不冷的
   雨天撑伞站着等人, 左手还是干晾着——真校园里这时候大半
   人左手摸出手机低头看。冷天不看 (揣兜优先), 走起来收。 */
function umbrellaPhoneWant(rain,cold,indoorPerson,umbAmt,speed,moveW,cooldown){
  return !!rain&&!cold&&!indoorPerson&&(umbAmt||0)>.6&&
    speed<=.35&&(moveW||0)<=.3&&cooldown<=0;
}
/* 猫抖水甩多少 (A374): 抖水 (A350/A370) 以前不管淋透还是
   背雪, 都甩固定六个一样大的湿点、毛湿量一律砍半——背雪
   进棚抖的是雪团, 化雪渗进毛里的湿 (A355) 还不算进抖水
   门槛, 猫毛潮着也不抖。返回 [湿点个数, 浓淡, 大小], 按
   实际要甩掉的湿+雪算; 都没过线不甩。 */
function catShakePatch(wetFur,snowAmt){
  var load=Math.max(wetFur||0,(snowAmt||0)*.85);
  if(load<=.42)return [0,0,0];
  var k=Math.min(1,(load-.42)/.58);
  return [4+Math.round(k*4),.4+.35*k,.45+.3*k];
}
/* 卫衣兜帽戴上 (A375): 穿卫衣没带伞的同学淋雨小跑、雪里走,
   背后堆着的兜帽从来不戴——真校园里这时候兜帽早扣头上了。
   没撑伞、头顶没遮蔽、正在下雨或下雪才戴; 进棚进楼、撑起
   伞就放下。夏日兜帽收起 (短袖) 时 hasHood 传假不戴 */
function hoodUpWant(hasHood,raining,snowy,exposed,umbAmt){
  return !!hasHood&&(raining||snowy)&&!!exposed&&(umbAmt||0)<.3;
}
/* 雪夜哈气 (A376): 走路哈气以前只认冬/冷季穿衣, 手动开雪夜
   版 (或高三雪天) 穿衣没跟上时, 雪里走的人嘴前干干净净——
   站着搓手那团认雪 (A372 待机), 走路这团不认。现在下雪
   本身就算冷空气; 进楼不冒, 主角第一人称不糊脸 */
function breathWant(clothKey,snowy,indoorPerson,playerHidden){
  return (clothKey==="winter"||clothKey==="cold"||!!snowy)&&
    !indoorPerson&&!playerHidden;
}
/* 兜帽顶雪盖 (A379): 兜帽扣上 (A375) 以后头顶雪盖还贴在
   头发上、帽顶光秃秃——雪该落在帽顶。返回 [抬高, 后移,
   放大倍率], 兜帽放下逐值回原位 */
function hoodSnowCapPose(hoodAmt){
  var h=Math.max(0,Math.min(1,hoodAmt||0)), e=h*h*(3-2*h);
  return [.038*e,-.034*e,1+.16*e];
}
/* 冷天哈气认运动量 (A380): 哈气周期以前写死 2.6 秒, 冷天
   奔跑赶路的人跟站着的人一个喘法。跑起来喘得快、团子大
   也浓; 站着/慢走同旧版。返回 [周期秒, 浓淡倍率, 大小倍率] */
function breathCycle(speed){
  var k=Math.max(0,Math.min(1,((speed||0)-1.2)/3.6));
  return [2.6-1.25*k,1+.55*k,1+.45*k];
}
/* 滴水落身后 (A381): 边走边滴 (A377) 以前水滴落在脚正中,
   人往前走、湿点却在脚下原地冒。走起来滴点落在身后一截
   (衣摆下沿的水被步子甩在后面), 站着同旧版落脚边 */
function dripTrailBack(speed){
  var sp=Math.max(0,Math.min(3,speed||0));
  return sp<.35?0:.14+.09*sp;
}
/* 猫抖完再跟 (A382): 跟随猫停稳抖水 (A378) 以前抖到一半
   你一走它立刻跟跑, 全身颤着追人。抖水没抖完先停在原地
   抖完再跟; 不在抖/没跟随同旧版。返回跟随移动倍率 */
function catFollowMoveMul(shakeT){
  return (shakeT>0&&shakeT<.7)?0:1;
}
/* 兜帽放下抖雪 (A383): 雪落帽顶 (A379) 以后, 进棚把兜帽
   放回背后那一下帽顶的雪凭空没了——真人放下兜帽, 帽顶的
   雪哗啦落在身后。兜帽量向下穿过 .55 且积雪够厚才落一摊,
   返回 [湿印浓淡, 大小], 没穿过/雪太薄不落 */
function hoodDownShakePatch(prevAmt,amt,snowAmt){
  if(!((prevAmt||0)>.55&&(amt||0)<=.55)||(snowAmt||0)<=.3)return [0,0];
  var k=Math.max(0,Math.min(1,((snowAmt||0)-.3)/.7));
  return [.45+.4*k,.5+.5*k];
}
/* 猫哈气 (A384): 人冷天一呼一团白雾 (A39/A376), 橘猫雪里
   坐着鼻子前干干净净。下雪本身算冷空气, 冬/冷季同理;
   窜逃翻肚皮时不冒 (头不在那儿), 睡着冒得慢由调用处认 */
function catBreathWant(snowy,clothKey,state){
  return (!!snowy||clothKey==="winter"||clothKey==="cold")&&
    state!=="flee"&&state!=="roll";
}
/* 围巾哈气结霜 (A385): 隆冬围围巾的人哈气全扑在围巾上,
   嘴下那一圈毛线该结一层白霜——以前围巾顶积雪 (A357)
   有了, 正面光秃秃。冷空气里慢慢结 (τ45), 进楼/围巾收起
   化得快些 (τ18)。返回新结霜量 */
function scarfFrostStep(cur,coldAir,scarfOn,dt){
  var t=(coldAir&&scarfOn)?1:0;
  var v=(cur||0)+(t-(cur||0))*(1-Math.exp(-dt/(t> (cur||0)?45:18)));
  return Math.abs(v-t)<.01?t:v;
}
/* 举伞手酸换握 (A386): 伞举久了右手一直一个姿势纹丝不动,
   真人举一阵就垂一下手、换个握法再举回去。撑满 22 秒以上、
   没在抖伞顶雪 (A365) 才换握, 冷却一阵不连换 */
function umbrellaRegripWant(holdT,umbAmt,cooldown,canopyShaking){
  return (holdT||0)>22&&(umbAmt||0)>.6&&(cooldown||0)<=0&&!canopyShaking;
}
/* 风吹到人身上 (A387-A389): 全校风场 (A36) 喂了树冠/国旗/
   落叶/雨斜/雪飘/晾衣, 唯独人身上没风——下雨风最劲 (基数
   1.0) 撑伞的人伞面纹丝不动, 隆冬围巾垂尾焊在胸前, 马尾
   跑起来也不摆。三个纯函数只算幅度 (弧度), 相位由调用处
   按各自 idlePhase 错开, 不全校同步晃。雾天风基数 .12,
   幅度归零同旧版; 室内/棚下调用处传遮蔽, 这里只认风速 */
function umbrellaWindWobble(wind,umbAmt){
  var w=Math.max(0,wind||0);
  return Math.min(.085,Math.max(0,(w-.18)*.09))*
    Math.max(0,Math.min(1,umbAmt||0));
}
/* 围巾垂尾飘 (A388): 返回 [抬起量, 横摆幅度]。风越大垂尾
   越往外飘起, 封顶不翻过肩; 微风只轻轻横摆 */
function scarfTailFlutter(wind){
  var w=Math.max(0,wind||0);
  return [Math.min(.30,Math.max(0,(w-.22)*.38)),
          Math.min(.16,Math.max(0,(w-.10)*.17))];
}
/* 马尾摆 (A389): 风加跑动带起的风。站着微风几乎不动,
   冲刺时自己带风马尾也摆; 封顶不甩过头 */
function ponytailWindSway(wind,speed){
  var eff=Math.max(0,wind||0)+Math.max(0,Math.min(7.4,speed||0))*.055;
  return Math.min(.22,Math.max(0,(eff-.16)*.24));
}
/* 书包跑动颠 (A390): 马尾围巾都动了, 背后书包却焊在背上——
   跑起来包身该跟着步子上下颠、左右晃, 肩带贴肩不动。
   返回 [俯仰幅度, 侧晃幅度] (弧度); 站着慢走几乎不动,
   冲刺封顶不甩过肩。相位由调用处认步频 u.phase */
function packBounceAmp(speed){
  var s=Math.max(0,Math.min(7.4,speed||0));
  var a=Math.min(.06,Math.max(0,(s-.9)*.013));
  return [a,a*.55];
}
/* 刘海风吹 (A391): 马尾摆了, 正面刘海还是一整块贴额头。
   风加跑动带起的风把刘海往上掀、左右偏; 兜帽扣上时
   刘海压在帽檐下不掀 (hoodAmt 认), 寸头中分没刘海由
   调用处认显隐。返回 [掀起量, 偏摆幅度] (弧度) */
function fringeWindLift(wind,speed,hoodAmt){
  var eff=Math.max(0,wind||0)+
    Math.max(0,Math.min(7.4,speed||0))*.05;
  var free=1-Math.max(0,Math.min(1,hoodAmt||0));
  return [Math.min(.16,Math.max(0,(eff-.20)*.20))*free,
          Math.min(.07,Math.max(0,(eff-.14)*.08))*free];
}
/* 衣摆飘 (A392): 围巾垂尾飘了, 上衣下摆还焊在腰上。
   风大或跑起来衣摆微微外张、左右轻摆; 隆冬羽绒下摆
   盖着它 (coatOn) 时不飘, 免得在羽绒里面乱动。
   返回 [外张量, 摆动幅度] */
function hemFlutter(wind,speed,coatOn){
  if(coatOn)return [0,0];
  var eff=Math.max(0,wind||0)+
    Math.max(0,Math.min(7.4,speed||0))*.045;
  return [Math.min(.05,Math.max(0,(eff-.25)*.06)),
          Math.min(.035,Math.max(0,(eff-.18)*.045))];
}
/* 跑累了扶膝喘气 (A393): 赶课跑、校队跑圈的人一停下来
   跟没事人一样站着刷手机, 真人得弯腰扶膝喘一阵。体力
   账: 快跑攒、站着散得快、慢走散得慢; 攒过线一停下就
   扶膝喘, 喘多久认攒了多少。撑伞时右手占着不扶膝 */
function exertionStep(cur,speed,dt){
  var c=Math.max(0,Math.min(1,cur||0)),s=speed||0,d=Math.max(0,dt||0);
  if(s>3)c+=(s-3)*d*.16;
  else if(s<.35)c-=d/9;
  else c-=d/22;
  return Math.max(0,Math.min(1,c));
}
function pantWant(exertion,speed,moveW,umbAmt){
  return (exertion||0)>.55&&(speed||0)<=.35&&(moveW||0)<=.3&&
    (umbAmt||0)<.3;
}
function pantDur(exertion){
  return 2.6+2.8*Math.max(0,Math.min(1,exertion||0));
}
/* 书包挂件摆 (A395): 包身跑起来颠了 (A390), 拉链上挂的
   小挂件还焊在包上。挂件是钟摆: 走起来前后荡、跑起来
   荡得大, 相位比包身慢一拍由调用处错开。返回
   [前后幅度, 左右幅度] (弧度), 站着归零垂着不动 */
function packCharmSwing(speed){
  var s=Math.max(0,Math.min(7.4,speed||0));
  var a=Math.min(.52,Math.max(0,(s-.4)*.11));
  return [a,a*.6];
}
/* 眼镜往下滑 (A396): 扶膝喘气 (A393) 头低着、热天擦汗
   (A394) 额头有汗, 戴眼镜的同学镜框还焊在鼻梁上纹丝
   不动——真人这时候眼镜早滑到鼻尖了。返回下滑量 0..1,
   调用处平滑后换算位移/倾角; 平时站着走着为 0 同旧版 */
function glassesSlip(exertion,pantAmt,sweatAmt){
  var run=Math.max(0,Math.min(1,((exertion||0)-.78)/.22))*.45;
  return Math.max(0,Math.min(1,Math.max(pantAmt||0,
    (sweatAmt||0)*.85,run)));
}
/* 卫衣抽绳荡 (A397): 书包挂件荡了 (A395), 胸前两根抽绳
   还焊在卫衣上。抽绳是短钟摆: 走起来前后荡、跑起来
   荡得大, 风里站着也轻轻飘。返回 [前后幅度, 左右幅度]
   (弧度), 室内没风由调用处传 0 */
function drawstringSwing(speed,wind){
  var s=Math.max(0,Math.min(7.4,speed||0));
  var w=Math.max(0,wind||0);
  var a=Math.min(.5,Math.max(0,(s-.35)*.1)+
    Math.min(.12,Math.max(0,(w-.2)*.1)));
  return [a,a*.55];
}
/* 淋透头发塌 (A398): 头发淋湿变深有了 (A343), 可发型
   还蓬着跟没淋一样——真淋透的头发贴头皮、刘海一绺绺
   垂下来。返回 [发盖高度倍率, 刘海下垂弧度]; 兜帽扣着
   (A375) 头发没淋, 不塌; 干着逐值同旧版 */
function wetHairFlatten(wetTop,hoodAmt){
  var w=Math.max(0,Math.min(1,((wetTop||0)-.25)/.75))*
    (1-Math.max(0,Math.min(1,hoodAmt||0)));
  return [1-.13*w,.17*w];
}
/* 鼻尖耳朵冻红 (A399): 哈气一团团 (A376)、围巾结霜 (A385)
   都有了, 冷天在外头站久走久的人鼻尖耳朵却一点不红——
   真人隆冬清晨进校门, 鼻尖耳朵早冻红了。冷空气里慢慢
   红 (τ55, 不是一出门就红), 进楼暖过来慢慢退 (τ25)。
   兜帽扣着耳朵遮住大半, 耳红由调用处按 hoodAmt 打折 */
function coldRedStep(cur,coldOut,dt){
  var t=coldOut?1:0;
  var v=(cur||0)+(t-(cur||0))*(1-Math.exp(-dt/(t>(cur||0)?55:25)));
  return Math.abs(v-t)<.01?t:v;
}
/* 跑累热天脸红 (A400): 扶膝喘气 (A393)、擦汗 (A394)、
   眼镜滑到鼻尖 (A396) 都有了, 脸却一点不红。返回脸红
   量 0..1: 喘气最红, 擦汗次之, 冲刺跑久了边跑边红,
   夏日正午站着也微微泛红; 平时为 0 同旧版 */
function flushAmt(exertion,pantAmt,sweatAmt,hot){
  var run=Math.max(0,Math.min(1,((exertion||0)-.6)/.4))*.7;
  return Math.max(0,Math.min(1,Math.max(pantAmt||0,
    (sweatAmt||0)*.8,run,hot?.35:0)));
}
/* 手冻红 (A403): 鼻尖耳朵冻红 (A399) 有了, 冷天露在外头
   的手却一点不红——隆冬清晨进校门, 没揣兜的手早冻红了。
   cover=手被护住的程度 (揣兜/抱臂/搓手 0..1), 护得越严
   红得越轻; 没冻红 (coldRed=0) 逐值同旧版 */
function handRedAmt(coldRed,cover){
  var c=Math.max(0,Math.min(1,coldRed||0));
  var v=Math.max(0,Math.min(1,cover||0));
  return c*(1-.7*v);
}
/* 额头汗珠 (A404): 跑累脸红 (A400)、擦汗 (A394) 都有了,
   额头却干干净净一颗汗珠没有。返回汗珠量 0..1: 扶膝喘
   最多, 擦汗次之, 冲刺久了边跑边冒, 夏日正午站着微微
   有; 平时为 0 同旧版 */
function sweatBeadAmt(exertion,pantAmt,sweatAmt,hot){
  var run=Math.max(0,Math.min(1,((exertion||0)-.68)/.32))*.75;
  return Math.max(0,Math.min(1,Math.max(pantAmt||0,
    (sweatAmt||0)*.85,run,hot?.3:0)));
}
/*__SHELTER_PURE_END__*/
/* ============ 照片纹理材质库 (2026-12-22 学 Kingway Zuel Online 实机方法) ============
   颜色取自用户真实校园照片 (教学楼院落/校门/门内广场) 的平均色, 砖缝/铺砖缝
   按真实尺寸重绘成干净无缝纹理, base64 嵌在下方 __TEX_B64 (旧版镜像拼贴把砖缝扭弯,
   立面斑驳; 重绘后砖皮整齐、微变化不糊)。统一材质库保证全校色调一致。
   scale = 一张纹理覆盖的真实米数; box()/flat() 按面尺寸算 repeat,
   砖缝/铺砖缝在任何楼上都是真实大小, 不随楼体拉伸。 */
/* 二进制资产 base64 文本化 (2026-12-23 用户选拆分推送): 单文件 5.1M
   超 GitHub 推送上限, 拆分版每个文件都要能单独推——照片纹理/GLB
   全部转 base64 嵌进 JS 文本, 运行时解码, 不再有 .jpg/.glb 二进制
   文件。rig-xbot 兜底 (2.8M) 直接去掉, 绑骨加载失败回程序化人物。
   原始二进制备份在开发侧, 改纹理/模型后重新生成下面几块。
   2026-12-24 id12/A243 模型压缩: GLB 经 gltfpack Meshopt 压缩
   (campus 建筑关量化+WebP 贴图, seat/rig 量化核误差<1mm),
   照片纹理转 WebP q85; 原模型备份在开发侧
   materials/model-backup-20261224-pre-id12, 配方见其 README。
   解码器 assets/js/meshopt_decoder.js (29KB), 加载器在 06a 接线。 */
function __b64buf(s){var bin=atob(s),u=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer}
var __TEX_B64={};
/* tex-asphalt.webp */
__TEX_B64["asphalt"]=[
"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"
].join("");
/* tex-block-grey.webp */
__TEX_B64["block-grey"]=[
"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"
].join("");
/* tex-brick-cream.webp */
__TEX_B64["brick-cream"]=[
"UklGRrYpAABXRUJQVlA4IKopAABQFgGdASoAAgACPlEoj0ajoqcmoFM5uOAKCWlrt79af5P9jz9/uV977WIj/pd/BVjlN/0dqu/UeDD/i+1Pye",
"/+Pq0/0fTlKcUdMmGuKme0PnfA37O9KT/n9512vzevVRcreYvPi81At2gT4H/DqR9Av3x/8ukwt//L0NfSv9bqgv9u7NYVZbv4XuKdazwlrjvU",
"E/5XeP/6L2jPxh643mu/v/XoABkIM704Fc66Wp7L4C584gWPieRridGY+3H2FNlLs5bpqzbGN+Xc/E5/1Xpm0Mh+L+IJTa972jYImfobyE0j8M",
"/SChSKR5wjaoJ+whTS3/yNgrh/ZXkq0O2Afq5EZBeXMUN2/g/FtIXJn70c5HypqlN0rpISOqOIrxKSrDwyxuB6UzxtLLyWtZQDqoaXyfBFan3o",
"683eL66K/0fVfXgV2TvTenEmpeaH25uS+qm3XZ+bQZYCFRvVsPwifi5QfSrGcm2QB45BZXhR3RaJoLI9UAlRdo7YyJaRqHM0WzRg8tiHU8FZJI",
"J8DD2qY+mdY/B3ysNWMCxOPSXlwfylPV+rCEEA2+LUpP5AhquYKlyIoPEB7u6IBTccPX+clVa7tVJsfNpcdhvj9qDU1Hce67HPUQhhZj9jeIRL",
"t9XKAiHtEHv5AgF9DIZgk/Vo6k+js0qoV3EZqZJS0fBff80muHPk8fJvt1StU110rmqB0S3KdiJ5yvm4lXy4Tl3Lv4gqwf5Q93wLDVC/bvTli7",
"xtj6uwCryRA+JGKL5pNMTtAyGWwI+aiBZdHT68B43i6W7jE9iPJvJ7rB4ar8la5aAh9p7wnUIYL/T2mvfR8bKMLJNhhI/Vl46e4vT0xYynjw8+",
"/8iLi9YbNngPwCbuuHkrS42sr3Xa0+9sSlEsfMXGerysSo7i3Jrc6XZGrwNDQ8rrKErezSTSQMLqgNVG5YRAy1SNsRy4mYLxHuTyEAP8Z+CCef",
"A4vIYQri1nsLkIaPNyRzyLhFWlZc0X3ARuMRY5Lfm1ICDP2pf+PRqcEXg8QtFK99X2Ws5JbY04KxqmweybWYKDKN6lwbETZZvsA2SgT5gigg9X",
"h/+Zx8nH+dffd6MtmbXKxO5EwVpbORconRBjlrFYw5czzZoKsR8HToo8rmQFxfD5b+SCIVFZ3RletLkdtDIX5ui+N2mtfdmDEqbZCJXTSmDE44",
"hAFwHWELr3z08X83ts0OYietL3ku+V+plZolQ0H/6DleoS+sMSUtzYrrCNJix+JMosK4ea+TLFtElKqdkWIasJ/yN3nD+gIExPMirLeWgDSWyD",
"KJ1AV6fzu6YfVfL4r6KEpxTcJwVJasDT/BvOxYEPR/6UWXmgUlnU9Tmu3e7HUMHeNjuhlMpgwY5F451q/kY7SxQWqcP9+onnkz2kkswRb5L848",
"6Bn/oYpOoREYODJQ3/z7075w7lwqJa/ILixdq+lPIWJvEY3w5ALtwmPm4mGUkktFY64sDFaWhav00DP8xkj82KKlZYt9Eved7QkB28vB/toBXK",
"XBG7+O4zVqPk49h7D4pu7VKzBnEHLhXP8I2WaEDN5SaQPnrj3lcIp74e8rIzHvbVztDT4mFxVpbIiBgG33fg+4MOQwslMS7NBXztSirdeUqwh5",
"3JnTl86QC18bEc4iyc9TUBrBZgi6bJ3ibITfCkjrZfs7Px5o6I0clMNfj2AYlqoWxLsrEBlBD1py7dIdRgOYhdMOAxA+/TRmj4SIH/NPSl2cYV",
"RvrDv106eYRSvpPcpLg5zW4AbURg3pUWpC43skwzSiqlSzsIx7H/tkjO6E8qLM1ZWns0EBuem4VEsR++bZC0pliBGkQuhFpZLbdj5L+evuEE0r",
"mtx2YA05sB20MeleLCtUUTQS7qVUkLIbTDjk9DybY8bXGuK7IhMBGTLAyhqgqt92HUgQH+1LVFmFLsdgZhg31n2Ui29w7E8T1sSNMEk0zjj9zt",
"2mW27/gFdO8Wqxy2KYHuTt5htBx4KZm+chO9bnggoTM7aKQPvhBPPj3d+mZEn6wgESBqH3C+QORGrOYx4Fxxg3ZlzaiZTgmWfhzeTnIMEgCsAH",
"OoWbSU1VIshxXdMhJkENKSrE3YyDj7iQiYitVTYlKKukQJppAVVGaYDC1exyc3WLW3NgL7Ea15o7l7n0LBuwdqJupRden525YutNoiOlh2zmO0",
"jP/fleFBhF2+0NwEoZDo9rOOLor1FwQINJCycdriC4G9mPWrE9AXdN72ZgS5OEio1Ukaum5T26Xzz/SunUJgQBoY91gDSFi1K4yqVk5kd95mxh",
"iYbBwh2Jdl9hzf0LA1ZpzVi2iLKAhI6hZBoY4yGFH9N69Iei6qz0vkjstosTNp1KyolNQIJcDtYpnfp/PI9gmHM7AONLJ+UnPju+1/LI/5mCEU",
"F2y2sOKQiMoMglV5I/jJ2HH/L2DJ1OB3s+vyTljVibDRM7eIsTNK5WfZt2MCcNudgg1jCHj36yY0qEx2Nf/md+9pdh2WBtH4c0MTcD2rVLbo/d",
"gGOa5n7n9jtn47GJtdnn2bGlib4VnJMz9ZINMm7PMz4Bmrsbst2mvDCfl8pWklJANBX7vgk4Q/N8uhf82Jz+bbUdlgpZGuotoUphb0bk9IKk6R",
"Bp1PXLXIBcF0lLz9u848jInmcnlRCBDmiy6wGYW+kRYw7ea29rmxCIV5u7AfXMhddjGG1n9rX+bzkdIK/KoShNSQWkTvb/+9RftSIaFjhVJVip",
"LIcCeurjQMZnb9RhUObPvn2ulVLPZKsE/34l8qVWR2Urb+VIkKxnEOeOnrAJ2d0A0ZnKaj2d+PHO2Fy4fntnJldnHf2IkI8KSkXXMF5FzGhFg/",
"8LQeecoUTPQsiOxSUNvBVrG36eO/6YsR7rr2hxqXl/OEVh5JKdR9V0KHU2C6AS+qn4z1FXzdhgXjFPy33Efd4qTH2OAUQJrcJ/iorO1tohe4a4",
"8RlHN5q3ICwvopcwRZ1A7+rLlXRsZCPZuy9wAA/v8+Vsm+b3P31tvfbddPOKkIkygV7m9cjynvTrspfci4MtNX4NLADA5BbrOzIbvKrRZbKU2s",
"PjOlAxmv0b2efaVEE8qr70IflUg3xSmhH/M0lkaVHgvVs5e7dTUzLTfd6Kt1fnrpkSl/NBMF+gQaPgJtrqI5pu7ZMtBVrb95TFJZFTIT6Ad1ow",
"15iLEpyqhjwhMd7nnRGNPgOwhZCNfX8Tn5fTJeE+EbGEcXt0/m1XxnTF2FgB3a7ftq7NF5jrOJObtDSncnTIANGdTONrBPhwdvEY7Z6Ztmzl7V",
"7dVAoGQ7rbQTcA4wD1dj4ZxmIaJ73RKpaHejXvz8L65tJSs+vne1KZlJT2cIvjMNvJOOgwRCDLAYf45iyQ8xfyJpSnErXplqxtM5aAB21l+XMx",
"x/2PvlXbB8vXJvnqmg/uZhd0aR2hdVECzcFtYflzbnMPK0CIbjNjFyBl/ovPzyI7ZZNsssGZadJX9nCaheA1YeHOL3fTPOzxBpNYqxdqwJJh37",
"wTo1L7Ikfny5W6e/7QMIecZ+9mPn9wtUjEedmF1yGOxHTeAp/mGs5qc+vrVerhsnO5FnBPcchaQVad+9ONM+7S5+q26/StzyFaERIJpb+/BzG0",
"j2RM1tFDnH1CHQiUcYeNTkMYX9XIQHJe9mpacp1eEv6RPDpNQmbn9jSJOZ4wig2vH6LqtKglNuv0c/p2yEE1Tbbp3wfEUssToJ06W9Th8XnoRd",
"WhiWrl2Z2sOHqU9kYxN/rpOksPelcCOBh9Sgu7EZpjxalbVCmjbonBnx9CZnl0TZNM9GU9nKNR/OfQ1+sOEmcVozkFGawIlsbhNZgZOEps7wfL",
"lPjXDLrrB9GPt1cM+5JaSDhHrDDKzpnzknLH7X9huGoPEWxuwc8HVjR2VYrv5vcOLxQK2AG06K2nSFC+zJLVg2YOKLLU7ryINV6sHp6h27gSMu",
"UqwjLujCdWT1pkJD9r8u2HJ5KF7bHnrbnMxZkR7cAwXTgNDUdpnDcPn1xnufE2cY0DHGyFvYS94zkexBy9shHjGBY6xuOdL7xuT198T9RSCYWQ",
"Ycw2Zt3iy8O7/pOxaNpgDsHYYQ1Ml/mljK370mBgftp3ZCIXleYOkh63664/FDtQTSRg8/dSd9plWtuxzOWFESeUcnvKC9NXvrzZBgnzz4yiSq",
"ALADVQJGR3SvJeDtoCIM8k45b8hAK7ThMzIs/HDDf6DBMMAtHOJXGeOsFgwBJ/BPMrsLopMvoASEUUQL7gEFXDUQulNIkJQwqwYujuC43Xp0oE",
"eQcYEAcCi5JJVuTuqhlFhvjzhZQMYvlRYG0iTV1/3cs1NJPpKaI0qWwnhtslsv2RUOF/IodoLSk7m/JvrjQx/mcNpufoxu2b1eKfvCiym+KWGW",
"+raWlZqC9Abtch48XrHO048tF7S6NIZSV1U/iAzmEO3iPkhiVeNMmWzjEJTkbUpw/jf546AcDuDosbhrFsbLb3iMQNXNCVbP2D4L9+Zg9y+D+T",
"M8w/K5dh3qkp55R9pzam/mJB0bco/sKEacaSzvezB2VjSStyV0LW8ffkL+chlTsT13MO9n2CLKglg12/Qt99mmGT/bYUbf4zLI49thGpV/bf37",
"qWlJIYdY6rM6MK+aqE7Aqpk3ikZij/ik7Oo/d6oHhVRQwchAnBpSQuB+fMfWoRwvM626tr9ZYhhjw/ko4yBgO0qN7zhXhF48l1UmtW1JsqQJIh",
"goKobd9F5zmy66MUjpce9/6IYBmLokCWHvQUFmtY8h3+IUV+LfiJ2NHqt46i9NvOu1oo8KhGqePa/USxeI4Y6oLSf0vlOP7QHJzY9vnVw4Ux4U",
"sXVVCVvY66lG/3U5VEc5KEG+EMiluaUtSFRMj8xnIkm0Kb1V+1Ei2eyEcA07Hb9R+DkSgKd4QzNXrcFKQ7jfHFHhzwexgkVMv1YkKeqGZEuezT",
"RbpWMTOln3V4vtLPZ96uLMzQuFpCc5c4IrQrUlUA5XqTsIeh8C08r78/w16R+NbowtVjFW26dLMnOhxFl3Or5BBM828q6vbHz/oE73Nymxixh2",
"DHEQ4Opqn43AC4bcO3/Q1+808Y8YRXcWHUbwmu3glcoN8hpg0LLgMdkruXjvnktv1Vp1virW6CpWF40H2YznoxnnKsytz/DXqcKLZOinUBkOFJ",
"XeMYroLL3gzY/Yu4OLhSbqzfkOqzEjEa0Gp3yCIX5zq4w+irhMPBqarM7vvftk7cQYo9zYCEXNne5xLOVAx2JGDVTnVQpsLZ4m3SE1yRsWa1Ey",
"W9WmzIcaS7wsWK8cP7OebafTcKkHLiImZtGWczJJW5IXNsN6zrL3iIh1wcyaq3JDo4r2pxbfqEFmgmVdxFYqJz9UgNZd9nlNmN8lRn0rM4x8vT",
"LgxglSAI9EaUua5A8KwRDqXjH/02wWZV2FEssRlMR1GgIIUON90KooDLcpGmSYK33BMTcI+uINR71jmE1HsdjuF/2GSU5SEa+vKqtQvGnv+ShH",
"/TVFxcVpMP4njXp1jNzJKyNiE34pIqRMmASSESE/nuSoW8F2/SILhObYSvEf0oRLpNisj7SuNr07/Ff/RR+hHpTFmoch9+VIDN1oQ8yJ51vveQ",
"UB/yLs94LcHL8CMibo75NnsMRs6CckHf0VdPP5hXsJx9sv7FazCxE0h58I7+HMUMDC6ws4iDWWVDfGIO/kJk/oMRkEHWAJ4eeMgsSa+plrzukc",
"aburq4/TPK05OZ4g7iyO9pM8D/4CpqS5bIPpLfwJzFao4J+eNE2+HUqbHEYA8BWqFOasuF6hVnTV3e/6hmdDiIAUnDXneBZZg4rVExWF4hfNav",
"ZvjMFKfOkHgnzhAnMGObP8vrGnQ22MCUrnbFaerYg0U0+41ijtAQT30BBmly9qCALW6pYwKTZ0kZ/ff+P/oTXu1vI0KBHZ1WAF+g8qRDgxTGNY",
"Z9M9H2rdvFYAaGu5ThzAwN54QLOqHvJGNbQP2oHriYVyBI5DmBdFN6ZWSDojYb/YzHeB8gNhBasCnnAyngVPlXPalHd31WYjQsdrbjFX2sRKmN",
"aHTwWGxibJpC3Sa1brFLZfXI4Ahw06nGipPHXbs7yllmEvriYwh+TUkX3yeH5EVHAec0Qmf4Aa9HFYa/cw27HV1MUtDzX3lzn17aPfuMUZBoH7",
"UAYitMuZbxMqZJbpeRO81lbTwFp6D4sQJiaxXyBON7IjW9EV0MFIoG/J1vIOU4elgnHjnwzwhlrXd6+Hv11DXq8dsYBE6qseWTGAKGpncStcZk",
"EPSd2FEAuJfNFDzE18HkGVhY/z6/BSkmoCiXwDeS7ZAuzEMWNSxRpquDtFfJ730HUU8Juf5wC2G2yZ72/Z1uH9ugjc8VHynvv/o1+MLAoMfjNq",
"yIsfjNhEZCSNTVn4QEuAQJV42koJDVQcGM6efnCU4wPX2txqLYSCYl3vlvA4nzLnyjO5DdG3Wh5Vu9OGGLhVYHlEKFolUquILOmBdztno3sRwF",
"xlutAWoMPF2x08Ra0C2wmW8J/7x38AComc5iwReujIzIRPLDD/xur2Wkwame4UIad7iXsU1pEm0Y7wIQ8pqRllsfUVNVgmuA7KA+obp8M2Q2BT",
"Ye4gZaTuJ6/teBCQkp48+naAP9roZD4hH+0ZnDXQcSx2WvMxELb1Ymef08AOVfOBxQW1wJVhk/aNu2P6axDmgJVCONeyc9qm844636zwUVItif",
"rH8le0N4ICYipllOBS/hh3uDizrhSqFfE2YCbp5ir/d0uAbLBHKbeJlCOhZqZnq9Q6fBE8J88AUpu4BKUR1ax91KX2VE8prmxX/IFjdCYMSPpV",
"VXmebN4jDQb0frKtWnXArt0SInWin7oCac7CRpp5KtRuc+Sd8lJC2dodaKcIBybsdRWS6dN6dcwhO/ljMmfDbci4vM0ufGJVq+6SGN3QqnBpg7",
"HSCIe069qwGQUru7WInAtP91JA9RRVLCymFnJkrnnI1NPfTdwxHuUoNYApZThu9i+iHTLk0yX8martqztLa/Nsc47x6yCHRlnlGEAZ2tPh3leH",
"JDfMsT2V3Yn48Yd7V37Ly8jtrmZarb+y0ilcVzWlQ3HcfQ0POHTnlVO2hmKymbgjGXmfPPmVhj4fcDPI/RIlcjM4+/hvy2QuedAGvAv4TLnJoa",
"pvo/TJXhgIVy8+xYHPDBef5xF8rq7aCVia9OHCitZ7htyzSfWbdjMb5PrfxNGiLhwuDR3PPSA7ntxinO2yNJiQaSp9pSlFU2owa1vAkkhk9QDM",
"58NIVzfeDOyP8+kB0CWQVNkL6HpWmINggyrYUyooLwFWSe1wv1xUhKYx7RloTJ5b2U3JkXXrJ9W4hZ0GWzvxmvrV7TcS9BBkiH9wC9A1us7jOS",
"HhECyNRTKhNs3rmochwYPs2F/LPVuhjKJe0vSvDHAYycko0y6K40K8DxKc/ndaFY8QTVFiBrVDvJ2XRi03adBhGSSlR6oSN6hTx6P3kDeprjBO",
"KLIqym+U5BMoCgLrpo6vrmrVkuvEAhw4UKRng74DhUtOzWwkhh90HBgT0plNAOe8znWHNyzxL+8xPfe41VcGRRYgT3CMxjQ3xjj8NgM/DMDeG2",
"oP77vU1otBkCVDarYCfN2wMN0XYAFNxFBxe9mPXPHrauoMgQ4sYW3JOEoSYXJWVJWWVZR30oj2JZ5hFXohNV6rdCNyKkYUZE8nhEFC7unQJWQG",
"YrwYuFqG4ue794I92LQ6M9oWVGnKIKF5ElSY3Lzfj8zIbL8IHo2hrBTNjR7Aqe7yRrfEyCQS7SBa0+3AA1NhZYKDtyH8Zn7zTYbNyFLsVfbh55",
"FmrfeEhR40wUmFSTj4wTbp+TxdadBNKLbWObOz5NpcyEJlZSQlpj0ZXlv1N6jIFPMRpaXy33Z/SeSpNVUpIPe4hEbD4l/8pXM5wOuY0fzuHni9",
"A7rzmdhZuO0eYD6d9hkgyTuY0A0buPFUkTcYt2ywwIJiBUlbEWc3iklfOZQ4VSFFvBo3JmfXdjsE5/BfUbOU1EMmpjA40ObhAmaUdATGYsEK2w",
"ckYDWyE/KIYf/+nW0DXYLo14mF2YwkZNShCJgEf+Rzemf8UCGPOgB1NpnGXmTl5YGzmoC9esZPXGU+g/fc7NunanwbIouIYKaMtrkRCVl5MhpO",
"zSAPijBxGf9n47HUwMcuLUZjjm1rZ5YAMGowxH/LHI9ru06gNQRTOjquYR96pYzLJAp/2di+ArsRaRNcvuinrSdBMzn5/8f7m+XmUTS0rdzg36",
"F2xWEXZZKlIutNl7C9lMdRVL67N/u3cXDgqZ2d8Rqqe8yoLTsgCfX9Z/PFlYIvWe9akJ1EbrRadnEvDVr2XZyRrz2uo/XNu0bmm2Z6Cc5H22rY",
"3rC3sG9rruMXHVUsFyR1m/yY+wrZgeziyHt+Mkrwdq7XLpoHTOpjTQYJ8DX8eJvrFxMj1SJMaO9uCiJppwZ2ZmUcfs2AcS6uQ51awLtv2omHta",
"zIgB8dXhS+AtmyGlIZ34NfspXsS7+UEZuFy9W1isahDaPP+iyEvNk++UaYJ4dG7iKkYcZhmxNlHeow2ahSRjEMX8rU+htopDL8D+ZwpwK4qb7U",
"ROEPb6ixL4po4c1oHZaMCohoNU+xinoEoYWnwnH6U+2ryGgscXvETEz9JCbbovwXpgyMOLHieA3CWGDl9EY7EXa0QXjzNCkC/7OSWjPq4rBtwn",
"iY+rft9Mv2dJNrLkRh+PCdIwAaJafS0ui8nuPz4trzE7YGGnKvUe0aT5NPXF0k1VCl8KOBe1KgXol6fNMrAVKCaiCllKAfarg1LYL2ejWU0SeB",
"T1RCeLwF8EJtfH9CvgDaaRgo3/tdxnDQW5F5yZskSfY/cAVYSg3o4rXbPM6Vf5seVC+Whhf1sesg7tdCy/NOgOlYqZQVSf1rmlLZxhF4vVjrrd",
"lS+Iy7WXANmhLUVulxOB6jGtnBqyKz9KiaMmldyMGmNUaxNMe+bNJID2lCsWaLmDnKx3ozEnQizJYGd4RO5EqFXEnQ+KLGn1AOwysubIOvT+is",
"GcKh60LgCuMUnIiRppEcW4EZ8Bwbsgmbv0ToXpOvTUCAI3Z45e1zWHwyDx1ODehe7B7EHATi5krUEmkEswWH7+tS3814JxoBIULkWc05+y7A7f",
"p93GHC+59i0Bzd6LDQjaJC/y4PytSUI1hsEcUIiPAoD8V6mn9271XoTeXlT6DVLo6k2wO0jTLYPGJkUZ1CpsQ5gT1N2Whgmhdk/Y3I69r8Tf4f",
"xDZIIyl9T5hAuDIse+uSZ0Htyh8TvAAI4aYwj+pIlYakGILR9WsWI2veepwcpc1uHugyK8oI7vM4HMLYOwtcfiWwq7f1L2xYQv69YmER1NO1cw",
"IipySUg9yHIKn/ihM5ONm1p06KoCkZWqq73TUTUkY8UBvLX7zpQ5y+RrBBskK97OKfb7+BGW/Dcfs6utCYrdI2jAjWHY6ltG1Zpc3kwFmUkjkf",
"s3/uBBJeGI1tbb9y6j0s4rceU0X69P3W3qazkMy70Klbmx/LfszMs2TyE3ExDT/tnM+Vsh9wqPrBcIM5xd/VZJSouGcXkP2brXnc1PgHzZ536v",
"6dVxb8BSPl1/N25ZEChL3s8EwP3bFyhjKagYYhNl3PkhGo23CSSYwwSesdT5tO7hxMIOeS+yQbDxyVhkUQjx/WIE0rg1ST/+LIaTypjxCKarD+",
"sI9eHTR07WXxh7DAD+urHmYdKFbe3koix7nAoqAylOCSzK4VvW3uenaMSfbjGnCEZE6KDoETrYxn/gzZLIQMBvzqRINX65c390lOM7RKTdqBRl",
"L8ztShhiMSLPoUCwM7in/AgQlt76rIbw1myv6XngwDQYoAFNtOcKxsRmHO5wFECu2DWi/0jD17h6pO985cLqHTjL6dc4BU/J6dWmc7TmBGmEhs",
"6Kcf5cXx/C1utJo8u8rl3FfA4iZTVXFlkcaMuCaQeIiux93b07CHqLCB0JclYD8Y4ZeYyY5nW4LP9zjSu9lHcvw9dBd1SOGaGCq6UV6wd6me37",
"zRTgZjyCEJkTjfl7KvYjZ+avcHCCLuoOKBf+vaXdQdw0SgNYHK9JjzW3cKsI2tjROdiuH8LyUX8BK+23YlEw+noy+AMVWFS8gH3++lOnt/vaH3",
"jUOgqH4nqXA3kXw6Ls+RqItwxYM6SkSaw3vBNWooti4aF2ar4nvRCE0ftbtdzmGdyFMMI1gJrFPkRsE/qY0cGxd1nKMK6R0eTeA5pUcHbTcJk4",
"yzrMcO6eJt2dn8sNh6fsAs/n1bHw2SDPbPB9KimR6vmKxDENdjHgsAkxiD42D1KgxsKy5LraqbSipn08uZE8X8l9AXOcv51JLmCM71t98Inhmu",
"4rppKLipLtlqJH1TelRkCQMuiPMroZV/VSlDfbT6kW2sN7azuL209F8INAKn1Dft6kjX3RwQob+70oGD5hvzcIZAplfUiLeLf8WWt0Lidh9V+d",
"VWkThM9btq5CmncQ9JxeOeSgJfRpa16VuBAGtdVbx2xFNz6uVMfQzQR8eKe2G/d5YS9oiDUWFCmZVCx7bswV1lFUWq+Q0x0X3MhQ5iuqRCwmvE",
"t0LbTwx0EiwnNm2eqScgzb8kjOSbV+B7l+npEWCAMVPHANaVEGX9jWrFQUSMkNhsVaZ7PZCPFMcitJlqk/2LDLbimQeeOwWXjSvjay9icXPU70",
"9oMcTVDxHkUyDu3bIaxbKteMEiiHkWafuc6tmgqL0e/Ji4NjwhLzcshPtHnHXXphwOTSRxh9VhbyY+nt0St0DUJ0/lliocdrai8y5UsW89uezf",
"2p4dzenr88F+n3Y0Uz9ZSWhzX1cI4YgtMerdgcudlCeey4IgoX2rgKKb/uTPPCqMHV/QQ1JSGyLvt5JTP+SbRjuejsEJZr0V0KjvmGBrVWzSUJ",
"sXBNTaUJp/y0fXoQtTG+aaoZmzeznKhaBXP76BqhCBNOFa4jWDWx7keftkXvD8ikq998Z50QcWnqfUoHitIMsLX11VvPCQpHKKwQdKfj4akAOQ",
"I9nt4j8GnCx6F7bfUVBAHw0xDNE0hb0aG5QFiKDbG0lYEI4sNHstcAhMxgk/lj4X7oqMh1LH2lFDOptTqpu+r1wdX7K/a7Zdk0tq0Oi8QKNY4w",
"7XHkR/UfVamDiMEsloRu8xKE/4YWjKkS1tLTnPTwqQUQG9QPlHG2C8IVQm4nq+A6ruji+hdb57SZ7e245J9+WzLFnFojLlqUrwoX+3Vb2fWFEi",
"CKDh06VqvsIC/Pa97+EsgpNFc3ijSzO97OAWcDzLEHdY4Xmzoa1jKREOMRRXEzh1JjN29kFX1uy46Ar5ZvTEEG+KwwpUBsZu+SANiPXcR7lVl7",
"HQ2SQJzsrvNCszjMM3zsT+Tz7UAbbUA0oaooZ1n5RijqtvWUh8WcSuBunL46rFWK8e46zFf1464z1CcNGcx++UEal6ajbKh4i+0XbuawM2p9HT",
"74tAZBEJIOr96U0dzhKQg9Nu4PhljlFI23GefxEGc3+upY06MHR6PPMjoL6+lwYa2MLWSgXn+fjHN02Cef2SCOVQPKg2gBGXbwHYy+nQ2Lcstv",
"3hcOp1WG/+ZfS3IJ+IXOhyR3W0rKgY4aSITrbwm+B0n0vHjAugOCn/0dpo8vPy1nYPPKYHfKRUbNYDnCpi75SVJ6h5tRcUzv9yNd+p7NzY5eci",
"1JeGDNm7gEPR9kTCBMVmY6jEBe2C7btSki2fqbcxDYXtK6Ao5WbjXwqMBjHWxffm9qlKxap8k0+sICJ470QI3zV4txShZKtE+pZ+lUmi4DC9M0",
"wFOEW3uf54nexHj3JA+LPlIqi8yNvnWluQNhxxXvpjhMUMFedZf0as98S0U7F6gIwlP48XZJWPra2aQ4UyXLhwOOtg2WjcGSqw/jh9opfJK1kW",
"LdhNIHeozB3ADrK10xHTP9Teh96HKY7oKHG/S6Mtl2CSiSja3vDwMX7QWhna29NJb2B092faa/PAfoovMBO7i5C8WKtqKaGPf775Mg61TyFH3l",
"Yg7EuD9RB2ng+SO/yPa2gCv+DbMu6ncPwzesY0bBc/i0gEIj46fXUIW/nFfI2UDmnjoNb8dM/9yl2zwPeTLrt+0mZ7K6XjhdwVFl76rx4NwevU",
"VL2ZBLOi6a1eVSargVC1tEc55M+VfG26IRXBMSXXePOzN67QX69jC3D0dxqGktyDRW3svNqAJl1B3gbv5fA5eRAt9o8C7nHF0PN8W2acstwCul",
"x5vkxifrnBEz7eatvER3+53Vf1w1PJowSK7q3Y34zzPr2wWruBwA86Ed/nZer+b4RSJnHyRl8L9Z1HJ1j5RJqRhAaL49TbhlCbSL8edtYT4WBL",
"CImznRD8dvOxutvXfQ5VLndeEkP9TtnXQAzvHYVD3jJ3k9qz1C8Rbv4mrEzcYJTUs5RBbc0hFmFMAVD7bIZ+XIsAU2wEEHrlca9UNAQU6IM3s+",
"3KlxpbrjzsNNVeFMPb7OpMzkY/1COmdntIZsS5pCwFruGW2buSNEtx6P6v4BdTiFjyjtKXvLh/AkDM/bSSSzk/7U4nq9In0eqawmIhTZCaj8S4",
"AOaJ+S51BbZzA22LIcB2p58XPwj4MWDb8wm55Z8KCdkvyCpnGE7yICaoEwsZ937Ph4ClGw34tMKdQilD0paWsyPCzj10Bl0h0X2wUB6SdgTPXc",
"aZdf6oswkVm+8kEo2F2nZjYcT4zgOOoJzpdVe1Mkje4UlKTrnCM+XxoSHif8nJn0RAPGTQ/eTp0nE4x84Tzi4/Pij8fFvvxJ5myz02VFUT/Zsg",
"49cGg9YOiz4B521FB+m4yeupHU51XHajHaQZ6QyVc1q5umVm/CGzUPxM/08XMHNwTXMlW4DyrJcaw/b8jKiPSMNCGpuOdhOyiKBTn+byegqsMZ",
"TKcsyeLdoD4YDN3rbn3VOxDgJnXb3j7w6sa6VLljs7SVeymg514EaUICshJvPZ6z+zgPTPywFBIBdnciGRfHr57B8sJUy4FznV6v5A6GBtnfhw",
"+cBy9Ltfl3BkhRUif/Lq2xCA4HNkwJU/QIYDeKuoocIjeM4AGYEgFyWf+XIAvdaNf0ycGbaXQU+JM3zOadnXkXw+9mLjJ2ch1ROkmiNF5hGI4M",
"s01Uol3IxSPHcs86fVDmoOzhmQGQKdu+TZpWHq+4AdaPUAIyppETGQDFaS/REpA8G94W51HF0KuJdubT5MXuxZRT1kfzfqhv27hgjF8wfQLvFs",
"cppDrcnCSJrNReWuknrpIEm685+qQNRKxL+BekdOoDplAEryAFhwzkVULkj0DXG5eHb1ltcBd72+jFQFpuilU96Yfj7k3RPVJn9duzQPpfZrmN",
"SnXhrL0bDRMyxEMqRFXXsspFI22n/zwVeNGHIuYNgWG2+Ot++iAeGYVaNUiITPCiNQTKyXsV0vZVSbLrLYm2rZUo4XnnlcRS19bSX5zRqmN+7B",
"wWbjKQzLCMxZFYGDLD2aOUljEH1Ne4grgNzedHHv46Am+4tYD/3OIF1Vc58rEdtpmwTgGPdQvSQYln3XKhFWy6HmobgMv2L2DT0NlFdYPG1Ygr",
"o3xKoGNAJXn6EqvKbO0fVvoX4T8lAu2ybKqjLdyz7MOWl3X6XDVdvI0pAMdLoyUY/ksnZc13Qgs2XYgTSB8min++vRux5zyqQiSkgNPaf1owcD",
"fGgmxJC0AMDLWjRGhX7C+Bkgm2ZV+Z0OnIfwf7VFr7r05YbtxyNyNiqFNT0M0Ilq2hKHNKPyQ9qEodhVy1ExJt9DtM3NQ9j6B9MdCNd/8/AfBj",
"msK371Y3+1AquQSeJgN56iB87HzwQr0LVm+ANIAXajDuQBMbEniDtPrnWCftMncm+HHybfYtWCdFb0tMIfgAo73mqeahT9JL9TaYx7cs+KnV0X",
"bFsw3u++TlzdtXxWr4lo/KN+kHM8gpLC7may8S343S9wplq9PAJtSz7HPI82PeeQBUMP53PCp1i+S14w1dLQYxE92aW3lgMeX4IwIZ4V1B0/EC",
"RXYG7A3YG7Cnhm5WyEya/DjBSJXV8o3yYeEIZpUyiTzWzCrlJ8+lM9/BYOvVJGXeUV7rU7AxUmLfZiKavY392J1G+aPt24wkTdN/v4Oz7pVFyD",
"GtMvTJgmlYXD4iwoBLbkGtsbUBmyZmgGRyebQzS3XVFjgscChr9d63IpKaz3/qNgkMArJwP121EHzwifh8sPcMYdgM2zZCJm8LehDtsTOtbCcc",
"PtasQSMgvbO1mWebehsi1nllkmRej7zgr1yfDMyYShMSgMoAkaVwvsAAAA"
].join("");
/* tex-brick-pink.webp */
__TEX_B64["brick-pink"]=[
"UklGRuQtAABXRUJQVlA4INgtAADQ8QCdASoAAgACPlEij0ajpCOjIPCaIIAKCWdrt7TZj37GP/X7JLo/3nFD//47aXiv28JPO88nv/Z6d5RkiB",
"km2SXD2X9T/5/F2OS/6Xdwdj9Ev0MM3emv5lOZn55OmXSrh1HS2D/S98/Bd9Hf9/+vs65cnq+FN/55q//57JP9L0afWb/C6X/9f/BYf/16Mvo3",
"/H4w/E3/5u8WKmaN+y7iv/13EeH8/+yndHG7zzowfM//3+vyACTMIREo4MyIH6whExWDJJ/7pMXkyRxEgSov+YnlYY1OamE82lJvof2gsdez/S",
"+fzZ15leUVOhwh9nBCFDXFhrIUPKSvbF2A8QgY36ZmDLgYrokAh8qxTKshv+IDVLG3FvQO6yY8rDp5BgObj2y3EyT+zDECgvqMUDSr6wKn0SfT",
"HsIK2SMvht25ADFNgmyiIaK7gWu7pDjH1uLm8zVn20fUP2tL/cFB6jlF3ShG/4kDxFXXRj16LqVZ3yPsjxc6H+2BinrB7jks8xPFIDvAaNo5bh",
"ARaTL9HI/jDXCSDlSQJT/QVCIe4BTIqUuNDfGQ2XKZeGW8GkdtsZBOaSG5GYU2Xug3tsCtIkLNcG+K+BVeBtRLd2Qrry7+LtN8QakgphKF9PfX",
"tHJIZMmNmNM3alP+W78Cy+etd+L9d8/u81arjerMXpgk+rALIGx/KeLAegrDzXYarUBQbP0ab2kK9qovEagQFy9xZ8LD2xpJiikFqhW6xwRD7t",
"i29JK/2PED1Oxi0AWryIJEO3MXxJEQykn46NPR+2SgvFjQUM01kBUP5NeCckAXXrsDU0elVDcKYJ3dGGAH9nSAE8Tl8fU4hPgQ3TNYpmU9cou/",
"TQvEINWmiWCwfKv5SJ717gZSL4dC1v50MnMaO8+4+9ZevwFH9Ym1x3SmPCa4Ttvi1eSmrPfbkpRanqDENYZqV+u/7kb3tNgDByirHe03kZKGBd",
"SmiE6kiGxwReoH8Q8favD4giSHgJRwJF7An2p6ouXOeVtF5/E0qsyCIYSTXBLFsk87YStvuXUQUCvl5uk5O4vhQGwT10OoczKxLL4MTcfZ28wH",
"9u4GmKq6AEwaWKiEGYg+2hdutWizOFKW3VJ3IdXnOTrXvqlqpKB/LU2PW5JrbWzRCkQNYS6GWHP6KnlEW5oZzfm/GN+c0kLWGvkJHOzicskYyg",
"DrkGNNp+DWx6+Hi0bdWX4G7nZ6VX49kyw0REgvX9JfUmXeRJPCQ3JArba6rwRyQcgudiL5odG/Tzyv+uRpXCROFeh+Igr6bAXQezfq8KxyH0C3",
"HRLG0Yrdr4pAJFVqWcAXqGC3Zz7Kx9IDac7e84LcBbfPtY34F3zl/uI/l77BToE/Pizf7RznZLNopTakU+SWv+YeHSHdqpY5IAy9V3aboTwuL7",
"CTHIjqhhGXxqvjwzYqpYYhSMMKeJZoj+izMH1HzaxoPEwji9G/dHq5revTld8ghEQ33gJkHsUwgHKYE/yMG9S2tvoW7wF0kKcru5prSaZfdes4",
"E53VwVNnimBeP/6UJV3kwlYbCltgLyknhGMKREAd19valQMaglgNvI297XLXfGf1RlHX1yUVPd6F1KvloREG2kdvlv4qQqKCB2bK3y5VVPBhXH",
"mxxCdN0cv3vBDRNoVEUTq3aoTKHxIHF5LdjBpJl9FzVVq3nl6B19y03r5SskENkLjgs9n6/XJyDXh5vd2gQ5R1z4fCyH4XiOUEWa2iQ5Wuh4HW",
"9swsREd7gdRlXeHThV9CMuTG/mIx1GSGcOW4LhYb/xGD5wzsFji71l2nWZeMMHWyu8PZ24oHPiBrM7HesY/bYoBHDtrgbe0IVYODSYwl70b1Pn",
"kEkfXP21Rd3mC9906+hQGPvPIuUA1z/qmP8GqrBNCgnb69Hgqq+lqO11oVvljurbHhLiffhi3bIakIm7Awa7wdE4/Hk3d3BUD0GEtX59fXGipy",
"KqEEgYTNfx5ESBjPbow9waAdr2k8ydIcfMi2Jc2Pjsf8GOXketKwOoYQ3oqI+oJScstJ9J++zjxP9r3GEOm2emFu4LrZtNxTjaHLqXljBsNUHT",
"rv8STS5tLoEEJBhCFJhjL06K+XHFMThDFqYmjfzuzSTZmncvQc/f2wOdMfkNlG5LClJg0Y9ITlkO/GQGKjC/YgW+suHL02WKVXKUASIOgT1Z7I",
"sb5nl3NNEIvIjgSTN3s4gJF2hKIxIpC+JhvbThzz7pLBpsx1qVg3TtTxskJUiXuBtr64Dt3He39YSG5klkBFP7nm02Likh0y4VXNY6TAeRcmgp",
"lB+gZc+FAjZofkSQSbZ4uz5GVXDWrVyvHlICEWaEvMV1Zn2dL/iZ2HAvSLb8vEe5VylVu3A6BUuOqGXhlFYsZuQ20d0D9PqsM/d6rrlFYHcxas",
"+u9O8MD4fsftN6pKRtLdG+JrclXuZKzSobhixBPP9tTwW/3eVYDfEJazOMJrErFVVW+LknJcJRc2/VC9L5O9ExkUCshOV5LozF5k4iAcYe2F3J",
"CHsxLanCtLRhBs+FD6MAXuemrMtjJY8r+yjOQ1pnS2yiih4wP6r6V6HbECb4YxolWs6thGc2pN6f3FuStQ+5fZAAD+6RecKDs3Pr1aNq46Z/8O",
"fez8nfpGKvn4JIDuBOnVX3TDEYDVeJA5vCNTOSEPFrUuCgk54DwIrzPkmHYBRRg2o35p/C7fUatYEVa0mo4ptcBaCvVPnL3X2qZgOs13ktXpoo",
"aw3lRScWT/wEX6/kK6JdqIwouZRC4YdSyXPnnqeH7F+fdGhL3a/P0UzHQmECzqmGRPjrYElIyVoYkzajCewNXtSATl+61RxZ0IZvoz6gKU9jpi",
"ol8tnHokwiIRTHsuURyMfzyKxll9G80dhJB6s+LkvIzrQC7qkkt6jqV13180Oo+Fzfb3svns3uFKPMZDrCeUcMftVsUKmmPsWNFGKbLTanRbQp",
"+nSpSIkJBX///SIzGrQgkmumGTF0xYHnVuecAe2fOE2qVng7FcumLyaj241dbcR+JCJzes2ipJaEzUJNaseE0/lYicigwQnKN/rT9BJ7cD0BrV",
"VyOtSqLQwGP1k4knUZzsg5kBitic+6D2PsyNksY0ZZxiOEBF1UxgzkNKN89bLT3elrvvCMCrjVRutM8g34Ex7mdh5UxmBp3Yl+UvqDFlSgUB83",
"KW7lIBJo0glo3QRZu11JeKH+TiAbR2KE5woO2eHcwrYPmLRiY+VJNRbba/FZXTDoNWqHvoxWYaeTdBtYXmQqrlBpna43w6TaOoOsmG4c2RL7JR",
"+NvW5HxjOCjtx1K0Dmk3gbpNjLwMscZDMOx8yxzNXZjPOH8K7mgv1YE/biNYrwns2cHAgGIfgUYQEJE3zegdgr/W8vm2CafqJstTB4VfUemM2e",
"ZWRjiutMJWJeNYqGhybkhTphK0u+T4Jc8dwyrrjLV36yC4Y+m7ums9u2AGPzWtV1Q+ucx2JCFNNx9NuUukZGSCBIRSM0DDLJZ+ltbvNKYx+MG+",
"qJJX55MobUr+MpGHhT2myPab2++aC4Oe2OQ3D1FC0Fqqd+2g/gc5ynnq5ArSP3LM4vU6HH/scZrboUTfwPFFuNGPfZ8heroB4zWSFMzr3gcb/y",
"WsH8dTl19Zuw023GtwcVK06h+NW1bIOgNd8bclQJVKbMa5qqYV/kD/XKSlfKbOZf9GsRIh+ICoN1PuXiFpCx3fTAyohCCuFJ1A/Iz4slVnfHlA",
"dyRwEKbkzG84VrONUfNvYSkaEf/fs3Lm6HC00c6J1IYhF/9k/5Rt/j04ptQQOkD8K4yF9wRkpPIoKy5S6Wn1mytrbInfdr8gbl3KvrqokrApfV",
"u1DnWsEIEicrY8j4sbLc12QoSDiXi8dDFVk0dAWlUSawd4g0ZV/aOudGfJMYJoqXDKi2jMikOMNEC0Ni81IfhblEoawtqNpJ4h/JybmI0p80R5",
"5oUhutNdB7nzLRPqzI0LzdOFuI1m6U77IGd3qO1MW4vJkygyQAJiKJMQaUr6c0XF+hU/VP8PKPvOQi4bG1LMbdcauk5PS5y0YW32fL1wcT2SOA",
"N0mQQvtXetJiZuwbqyG4tjbE8t9Ja6Qy7Wmqmk298nL9jVEgLxVED1LfiGLcicUgK/F35EAntV+2GY4bH4WpjNFPXCqCHu0p9aXxybJ465FSvb",
"G9qLqe77QsN7B9lbYsHeZdUn66uyBsgENySM0hbB64kfOcWH/VcQ3lC2LuQmLYnlCLhUrbl1sWEp1OMvVwZNJKaySyB2jKN/TbMGHA673OvpqL",
"77IgBO8fG8KCeteY4O8F6ZVnUqcOpKc1aIstbewWsWEJGD7+rARVjrA6QQqEbCLkNOd+5AtZabJiJnYmJWxCX2sXvuwY3hCV6XwBPZrBu6gXtd",
"zz1ehkeRrv0AGwTYBgngirDKEOLiQ2YZcciYMRqqrJBDzoM9xu5Zu9ZU+4u/GYIl91C72JdDi4EhJZ0J/duOH5GKedEVMI5zudOF1f/4JeZoKM",
"St7nPdxfm8DoS7iALBb4Fr2Bxb9QBZ3e7OtyTebqPlPJS3tm9CHl/TWgvKPVkK92WcMmZK1z1ZvjtMb5HQsnOPtEMDt0UxdgNWwAY8YJmgALnF",
"DM1TPUZ0qGapKimJboKlQTMNL6q8IFtCRkw9gHBxCiUtDbYXJqqTC/48nb0nAb3AZO8UnUG8WdXmA51O1tSmLKDAUWUfhoGF2Gf0TvHbyUYJq4",
"T+01MjmSBeaofgcQmwNoTbmab3nUIx947+BzvsPLke77Yr1mhjcWgl4fHOu9xwkKFdHvDNdpVhbEIeiHnlFQIJ9y7sQVwmDlUNNW7ZzyD4u58W",
"nrBEn9ICGOx2RBAmVs6Nd+rLJF2FJLo1wvSTmAn15/v43xDcroM3I1iz3Zc+dOIbWJc8MwjciNvAamMqU9sOqIPzZljJ9pCSPuVJJXPWJ0yB5b",
"u3pUHhM5pIGthXXr5tcPsD/OOq7JfwjmRFuPL4Gz0zHcPTguRzq5PJri4B5tCE8M82UO9CWv3JGsJKSLlzdo68vGlSQHE8+9WzWWSOE43xsm7Q",
"OiQrla8UhS6eRd2v/w5peSVzmYiwrIffxkQXEx79R2DbaTftH3BkFH+ioWZjlahHVX1qWfBPPLmEal0vwVk6/IANK8dymAOyDTNsUAB+rBUkob",
"gWkpJ2UIF1h6FNU4pxRBchv8qJsofHmfBEuULu4UG7xqbTL9bp6YGi9aQfslHEZw1UkrXCw1IYnUkhEod2ERBR6tLV4aBMh/pu8B8nFT54tLbm",
"nnRYgCxk0lucF8vj9WXk1ivzyn7hWTRsIvbIKajo56JlZZ50ixlVCe2bbVDBsjtZ5+XNKfHh4g4JW1OaB9N94vlDo7RubHTwSPux7m3KrDoLFV",
"7BtmmWy4SHFAMYWflOXSPsi88W/IAidy6NrUE2qfOuI5F3E0hYzUoPIJYxpTj3y4pRe5y+1yHLyom4Lr36SygnrLGRGU809nzNP3YIqJ1WSVPc",
"tMCUqou4q9GgM5abyPdcw8VpJukLzliXFbwn6j1Gv1p2Y4hpiG9hPqCIWu21qHj4pA6GaR/muB0IOLNPB+RK4ftYwgHcNFAa5jXUFJJePTEJXN",
"XRYyl0hZwNYO6SreUPKfmvT5up6mCfKuk2W5GPFQ73wiGP78CSlyuU5fO+xczhP2EtiDNQX79uH7degdxga2QrMs1iz7FBOymMHyBv7RNxLaYc",
"ADBFMLKJ/Ne061oOmUr54oAXXZbVEFdzH5FNXvWmBbhs/rFgtklYkbQslM75Djbwk2WLsRlSxRRK/v43IZEtTocO/VRVCiYhqcoWnBiExMGksG",
"hwS/h2Zl1eGlJXBp5d0/J0qsIFPS4dEj5+8HakzTCtpgsImyvDg+S2HKhOVh8NP0ZkaRxHsFpOU4mHONQul59k04R3ShGvYcOm++y+66bs0WY5",
"0GAZ4M70r8ZCQrD2D78xQq8yw/x3R0hNhev2VrpZTbsDUNeo7cgP8G34GB6WRKrOwlLB/71g7xC8KL3ER/PiGiG0d6biKAT1F92E1GMiXyUNd5",
"GT650F5hMnsgGtyNNkFuuz5RJ9+0qcQHzTo6cjaZJ69VDIbChA+oWoiXGjkgf5IwjCbGbpJYlaLoKIqoBrZt7pbEAkk4rzYRrDMyqB/uUKGEgf",
"uB6z42a6p8jjrWeQLN8xxtqnkpIRcYb0QKH1jsi6KSNpRTGnyWkEixERCfa7/NVgnsB8/zm8SgR710gH8UO0Gms8X0aC3QMZKa9UOxhWsAuPYF",
"Q/kRQkx2/BLs7VbuyvzrsieKpZah/OMCiwx6Dk/MUYVFpBmOyrS/SDv3A6ow280SP6CRrwgJQCiupdbTBEQ6VcH8zbCnMsQh2otCX0jWle9ApF",
"EC1zQvnwD12BvQ2JR7SRJtL5S8FVb+1ecB4ZZtmwshkn2nt8VkANLbEmO9zUA9YFxhXRMJEcQ9w1lW0JUTwZpllH/sTiOgUGfmKL/zebMWe/FF",
"Usyzy9kBWkJCoSLH6vWzbJoi596ECERWCQoLsITsWLNXn9mVkqpismb0Q0cb0dy/VFPyWne/O+zes+qJ+Msh+PKdwFJcCwdsSgR7wYaeDFF+QY",
"mfg9/VO+FcWgFrKuPM295921k7HTrXBvcF4EzmGS2BugxWpa7QFm5+R6dxF+d9Ftvs/4HFrFe510mcFHy3JIEWEBnTETalqtHBMAo99HZXquFg",
"8gN7tjq+mrV5rDb/r/GNQyvrunaPK7EfaiSb/SR2/YlNAX0e9CWJqh6kW7RWE/ySA1p7u4Skcf2AEV5gHiwXWOFLIsc+drkLno5K7DTZRqR/5R",
"dMKeJ9CvtSFVlB29JY9KCoGIo1Eih1hDes2K/YiPiLnSt4oqBWkR1BbX2TGcQe4zonmnUDlFimZgHA6ffCvPDHI2zy5KunrkNZF8pKXXS1xzbf",
"xNm8cr0xnRJUCytDZydJ1akwhY7ZQ7ZUYSB2I4i9CKnppXu3tcequkYrKbPkxO2dQcLTxtZkQPzbf6pwED2Sc2zmLMInX1fg/T7jMAJC/m/eSx",
"0ksFo2ecocQCTzY+lvOXMWoo234Tz1cQzTQHU4D7zKZLP8nFUOHl86ZKLBx8zHcRxumJOdhs0CpkBEQrBerz6L37cpkasLEaAgl54FHk06ATXd",
"12E5/kqXQaKf3iYHcKVTpDRkbxTP424oPfmyI60YpGVCQFOh5MYvnVCvSieHVIVTLzwRpX9/HL5b0ksigeyT2q0ALebqQZZupBp0N16DpcGqLg",
"ytZQEsuMl1xSakbtx3wGr4nq/uPz6rRhEykGg3H5NBy8S9ziURsY2MQVYJln2qejcsolTDQhk8g0TxYzcOJg4qcECCxIAzgShlcNzgmUBaphtM",
"U8J7GpcK2SanW3fcCCZfeuwX1O+grGNtWOLsaeI+RPrDJULI6RjYOycwu4F9sNd3IciCabJhFQMbBzrLll6BFt/58UVOi/SGt7eix6aTGzi3Pq",
"jl9ADddC9TfqbYbdlzan1GgtOVLSj3V53hmZGdSheCBt7pVDpHNyIiOMlvLQjM1orxym1m52VL1D4HGuyCx9xWUyyVblpDqxHodC0NimVA93xA",
"RjDflqKrfjJcFCo9w3CkINe4Il7kXbUGSh57Ao3DJIZRX2SydFvKz0eAgzhbOc0U3U5gvtU1M5gK5/OVUQvHBK2jcqpGS+sGB37T79nsyj84If",
"YafiTtiOnBpqwTc9SZR/wPS90xdof1olGiVSsiHdPmRNvWT+JiEuGlnjUGCu7zJ2fBWwTBisuMdEcbZ0YIOU8V2lDXalMb81IvsnU/wYI31Jfw",
"1dTLsm5BM1FwS5xDMMuFX40ba//CQtDEJLQMjnq4NK0PoIDoJ2TsdixbvoHpZj72+1ONqrglNIIws/wiNicPRPqc15Hkt8xBJKMxA1QJ0bsyyB",
"xJlRPpraE8kxdbWEGm/gDwhMaRYb0hs/k2U5jrZr5BeJilJZavJaHF74hdW9CetPUy6HvUoHrSZW3aNarv09MxbW8ZGC87IS/OwTZ6cGOhzi6R",
"PeOHmPeSnmvsS5VJshTjd+s+sKnoJT09OeKFqdxJE8khHa9kpvN9m5tb7i3rOogkWX9XUsLQNy0uQINB+ITgTgT0Kscp1sNS8BSY5AI/8xXs3x",
"58xKzUi9t7tyIOm1d/YUeuFXoPRNugDx3M7ppTh6NraUnT67I6dg9cpoY3K68OWCpgBHa2Or0QJ24dJPhvSN8ubH21MEf/1EfI1RCpjETBtsDr",
"UilwUIUa+YIk2vP1RXKtahzHYhNU4ajlZcZ+nPwH9QJFokN1otV8x5d+Vb/AvhX7r1KfI7l3eQunXCd6qskMT7VlUGORTBImIEgF9g8dItipA/",
"OXOINn7Q5qW993iDm204WqF5azBPB44yPSnmYoPCG2fQf/aBOTPM9iS+ijh4dXmt+oAiI+romDr+e4M4LX7CDaFdKGbWVIgjFdEkDfzpeDMe2q",
"1Iclb3irM1bUjBjQzlH4pN6UsGnEvWG58vac8mIUz6tSKWEhRZ5pVbRZsvTQncdMSjv6OJObl3Oyq8MmDaMxJuSVBUc4zdBkjqR1EIan+AplNc",
"b+VvSgyYufkG5gmViSoueLAUrrD7elNdWdMoY8OdU75EC3u9Fer2079RHav5o7XhbrMExUu5LG7HCDVnWS3lx86aIcnKHWzue5PDE0JTYpGGGw",
"MP6WCm962Tp3QTH9uz/WkBqjl7k0SCg+mVMvcfKOn1Mh7tRlcRZUJ0b6U6CZeLnNarzb3YdI9t2GxDuSwx5O3EUtntOB3TlzEGhNER/+et8vzi",
"eWRapzhoNOwSFLOOkTuVV16akbXc4BTA+5BJGKz90Wg0+KDymPVxnWjaq027LddDwvBps9DOkI2lQs0vtF0FpHwlQkXRXBGFE0CP1BitQX8qjW",
"la+Z732S5f6J2YICVwIJBucFalJ2WyJDt6EtR/H4fMnAyfgwNN54RjEiEoZip0+nXiv8P5Zn+fCFBSbFEvgkEDeQLTHgdWiy/oEdXwp1f1eeDY",
"9gyUUGtfC3vMi256CxWR4NiEQa0rmfSWTKcITELenPkTXl2p48XNc/w9Yf0UgWsrq90lyqf7cMgCCkrwRAdAzEBUirWkqw4kRUV9kjoKUqzjlg",
"DtEvrLRwJFtAUwVDQPspv36nVZ1zGYGa3zjyHeDkjmeJi5A+s7XGqWSEU/N9OCpKrCDmweR2jKeVEhsDmACjLD7pC1k0xkVB1CE1NpPdzdLAmV",
"8cBgRUf9J3RYujvNxo7BTW2IyPv78Ze4mEVgFFvnilDblkhUuSKMhjyc63a9ov43H+T8ueChrNYe0adkw6qQqmu1eLK1eSDETbSmxUghpk+O4Y",
"pzzbmQg4EIyCKyMDlTEshRwjd04LJO4OnEOm7HBq0uv3CI2YLL5fMtog+t6p4zsmvlNYG3x6fVWmLW/FLNco4qi1Au8KXRh24RrdWyCwyhS/g2",
"jN2cSiwZckqstUn0cDtxKqDubfOXrD6XxL6P163rJR3n7pRXzeMDYhvrBM4/nlYPNI2QQYGWUDuOFeA7yRto+8McUweyj6hEvlaKlP4xTrmeNY",
"DNMaXFk90HlvpBG9OxPNKDwVudwThd9sMRqO8MW4st0pGeuR+9RlgkqwPyVDlhLPSN5J2dUA/AZfFR1ybht6WhSmcAz0L5NnPdJyn9SIbuNe1Y",
"oxe0BPKYzGUUT8WXSRBN8zKzp05XI4mbjHmzGz893U2eF85QZn7rmp9AZQSK+mYAsW+8t8sYQoF59Xj+cFWzULBAvw++1Md3nB/YIVJryNJt+R",
"d37RIm3LgqcIdR2fnyrUuQIZJNBIFW1ema73ZQLVt5ZzBE+C4Umug7sWn8kr5sg9SRlf5lQjCph1CnHCS8dxqmlE6h8JAqmxdPKlHDn2tw0PhM",
"YIuPCO1heMrfAP57MY+puNMIXHABJQ6ebLzPfpOpFQxFqsJqGxdqnMHGlvALMuBBN8lx6qrwC+PHJpP7F7rKk+JNw0huA1BoiAtXju+ZJ8R0RN",
"g1pl0BEgGM+RV400oUcolpqBcyxXH8HvGHag4AgzeuqPQ3jxMoAMknO6W+8hr3+OhPGd2ECfF2xb58G7ZtmOQCWlK14vTL48m8zu7XPuV/1n9U",
"IgqJxmWpaHmObjFS2MD1/UtrR59ps7syzboM9pQZRsATbwNT8u1WuftlUva8R1T0u8d4kL4g73oEpgoC2cp8vcKQihki039bb5+Wok6W3YSngG",
"6lLseRS9qIarBV8ehKek4DW6pNgKV5LOgYnD6D+hi671uRuC7J59pztd6Bh9uyZaLZzSMnbfgzWA3+WNm6Au+ayIxkBc/sk53WnH4zYuoTbWVU",
"Qc1nPBVIQBG7mV9j4zr8sMwSq+0BGk2CPMJudEZZGC1Z6uKNqP2Z6DxSMY+SmCArNP6hBQuHbbPs7PbEgttxGrE4T84ac6yXOuLNeiR1mCqV3+",
"rjzz1avAto7idPPEciaFSgNBGgLXmWOzAGHqt8KexLqZN6dHTYv8lLnVFjHzgQbPvlO59QucHrSjTBZMPIUGVOS489n2K+IjiQy928/nEcC/uJ",
"Kce+W5Ck8zYCDYCDHq4NHxh4HWujB9iOSQZ6d4KtXgKOVfj79XNE8z46uz63E5MkswQjU1BydrXT11Oo2WVod1LNcemiA1xqrzEvzfkPcDD1W+",
"FUIK6Y/S7ZvsnqvLnV4mkzkf63knOwovnMQ/Z3/Sgy8iLB3Ja2eSxbK4NvjYj908wq0ZGI6cA2vUdk3VRRn9kWIKqzKo0QOModgUt+mi1PnE56",
"My/TdyGw9HxjsoM0BZ7hHKsnwFlIeYwB0WQQMGFvvb5+djQBIErw6vyJOfO7JZU4wofo6TbmqI6MkstgKciHsLqDfQJuIAp6gN61jrLVXv6ng5",
"vaPaopSTXUoWp0axjNLQy+jdvimXYA9VTO3nDNgsHCIBHJPNNK3UOp3Z9bbkSYKI+rgAYRWI1/9msHyCS+99Twm9Izkc1nydYABhzXA41acakX",
"PQtvUYZrt5WiwPjOIygv4WYs8m4DcZ0ml7mVTPgg1l9h/+BA60r4hVqap6b8ALJnuWgGyHit/yjaWtt4lDarzYvo9f3VqWWdiSeFvIpYZz01xA",
"8bAiU3SaJGqNr3idhWui8JcbQUMou1/s+lcaF0WGECEHdfneP4B5nREk4VqCz4dC1wZgMQyEAdHJHbAtAnSRaAxEYJF+S01zUIGUngOG9Wevd2",
"QwZ0OnAS+jSrmKQNub9IQRUUEF86Aj0imlVAS5qMHOEYNc6lTeC2wRa6TVPTvxHb4cZ/2UmNz+qn4EXesdFJh8RFBdpixPxpKfVnU5/q9823Av",
"gW6EN/kV7mb9eV3Y3ZH0GZV5PmRUD24wKZ/wf2tf6/LQlBl98BUzdeOBMvXfil5tKhVpy+hKC1JyqfNcKGKvnTJxI+iFPl9MfjPU8GIYaJ/Wei",
"W3zAGGL5wnLymF0zYViHfGNTaFR+Y0zzfzMoiwMMpsvaiubZNbqmSDCf0tX9idsB7d03/xfJVJe8Zq5pkjBFu5/B8mjGHRkmAxcXo8F/38uZdh",
"rrivQQY6D4yYUdh+pdNfQqdoz0c7sf+qPhhjRy+7caH/PvRzMubAIT0ceyl/ShTIDeau/9G3Hfvto/RztNBYKCYjMIUXXGNhOGO4fp+8hrZEvD",
"+nPylqCMYGp3iB3tiuaOcKxRsjL+RIS60HsYudme47+2kAnnUwaK7QiYDBflBzQqZJYZEMqi+fK5WXRIUsA9GMKr74G1MLqG4s4EGBry6mRVHo",
"5nTiLbjD+yGexy4cW88+5lZ78UkAkO/Ha2v+FpDClqVSHxnsWXzbMUJYdEcvxnK8WOKciq5WObJrIJgBGFkGodmDVbst1F9k4uWE1Fmt1/5h5I",
"uB0QvTrnyH02Ka98njHXTYNGOP6NEBJIzRYE57/BoSkM1s+kWKIUe4nYTnVWMDFoUsv+72k+fu/QF0h6/HS/nJ0XZkO46NpTM5luX1xSg35Mrb",
"Srml+mYYWrvD93Vr9GP9mi02RH4nnlh7tX0ouy3g9OVMPeBwQl14UUDol5Znc7AMVX81gJ+clZKZtqpQ7rIxIg/0as/60Y4Pf0X6Oe6bu3O4F2",
"PbeDbz3nQ4hu1kSvdls8B1f+RnEgyfZ5aKo6LSyiPYtDsmz54SJ1aXsYMR1TljvGOl/QDYVyl70KuAEGfZ0Af1Q63e0qyBO3IgukqFvn5H3kLm",
"C85NeCpAd12qr/xe5iyGsyADawe7ZgihW6116/KyvDl65nDxz5nUmL0n+FZtxV4gPEDAjWW0Z4TcVUqjFGA55joKyl/SJzO3GjIWVH1ZQUywsE",
"WrzN4zmdZPh3fbr7mtS4A6B2piZtZPS7Fe8lNwJBxluswS50DKdAW+UupzFtmFGgk34JKmccpguwuE5Fy9xvvdfcz1pYPUXOuk7KRrN3aXT3V6",
"qDd54MH+BoRHkNMdB8tt/aRqwrUStdeM1VOhqKntSmOjTivkZZZUFgDgGgZXq8K9/yD8cq/iLAUpca0V3LBPFt6vROm2vI0rg968Gw9IyySxwc",
"hOEIIgtvwPD6IBhAG3Mo3AoS4EMJAViM/94L4WxpZLCSJv608gL1QAItb/dYACQXnKowpuMcNGFCjjyIIQdpTXGFK/fdIwYjlRyn+iNtOa1qep",
"0Bvv+T3iI9Eg4VGQHOL7SSZyUOrZOa8WkywrleUwUF6d7LrDULj8rgMYYIrosyBACrkhhvNV0AhldxS/7DrQDuxIC45ynJAAPVzq9HZZSKQEmQ",
"rR1oIQZNLlxRNg7obJBE9aJMS+XTT6pRqUTQZ5flip5uUSg72eOtpyYionk3Jq6ONprwwopDg/xx81cjIlDgq37apaMVo4+GgaS/ihWYbEib+H",
"WluglyfGfv9mSi9IB939kJBfwmWYKMXPYiUt4MpoP8dL741Wenhk1jndzLdUEl5FSp7iGDbCAoajccHSDRmO/Ps2cf8pGj9uA8UwlBkuee5aEP",
"Os412FEntEzMSK9lT6OTFwN8EPSuxK+mnl1kgkZ1MyCmfaC6/sFcb1TytK0jybvDsUy9MAftg+iBDEKmQ+sWkXmowS6dDSSFMuI868AKWpFCLu",
"Lzy0ivxkYBON2LhCmVBWTchXift+foiIS19FDIIoOhF8ZWDIrM8E1+FXnXYmiKbmXFWEgIynmj6Ws5UHuIGML4JjqTpc8yzXhWtyABZdJkUq8d",
"XwhbIhOXpDxopPxSSfQRkFafHkZZ16c/DWFHTmyxANWhAVmBzHOdYn/o5MydGOjduqiNXVA2eAIl7kjMblSLp3hIyTH9JGjPDoNpFxrb/eb/9Y",
"iCPENIBHGHJmsdWVTrFR+gx0wHmHGIWnBUwImx6KRJZV9GQDejDo3RWFSGkJ8r7rLoVXRtzhBtWxGIwZ66QuLyUTmXoG90xHgG/QcgjNTILSFy",
"XHImauAHWD4TyrcIXuMHCdunhHRpJdUVMdSilz+Dw0C1E713r+ncOiNYgPrRETTxqWe/v/N2IrbWZFPVKFvw/4CEC001uskMsdZOsnWTD2Q5VG",
"jRXtN/6TmWsdTjMul/1vobJGCrDz4HOgX9VyK9n65vvsY9QRdSdurZpWscFNXsHCFH/vC5+NJ7DubWPS8rcHOl3Ng+Hw2aCjDSxIx958/MLmNK",
"C6S4h2DGZeHp4jhMvxHchSGdSTHf2eXGu9xPuuBwt+ygyz6MrErZzdpNkkc5Ea7VMChP+q7fOBh9h6ku3BqxwadabAj6ZsHQdyHR55p4iI+Acz",
"9kiBlFHcAAcPmnbDkfFqM8H+yG6HIPEoV9QpL/e31yCuFrjVXoGUAenlxqehqZgGsa0gL3UIa2R/ULXQhMpMXY1ttehzMrcFV/fUVgQXxoxcwX",
"R4zd/+q3PgPcgSor/NMkIQSsptM3XP4QVRbwpY1UNUS9g4n2JLGqyXYG5s/JyptbEsYwxS2FORkZDo7O1LXqQ6+toIBTyXD4AzCtwQDyO6+uFW",
"Nk/Eou2F1d9s+g1eJ4E3iECmdd3LhrTElCvipvIOKXu9VOPfLjeN92Lmb7s0L48Wz2T5RbygrWTHDbjFdBRVkJ2QuPtZV293AMcr3oOZ7fzStC",
"ORXcDzxC3QYFmFSITU4m/0o0P7eM0mvAtM8YL3ZHpkugV27I53d/WG4HQpgi/BoDgOnSGzWUfBUOiAEB5thZqggJ6XCX+yY+EkV0u0kAJ4G75t",
"xbXx01PeLzdNLY4BTJlWQILPrrU7cD7TLKNyxUZXjRskhV9xAx2NA5+qCwH2mPSZ04OaOtp9kMLUQsK2HAYrIi/qFquL5e/A3F3wEeJSvqNk/a",
"j+j246qD9kfHlhFGC45j9g7YKqR+6kzDUez6M1pQcjxDrOY0RDFARV0Kgp9QI/aQ02raa6KbyiBi2AcKrvVUuUORcuLdtZ1QkCTi3VMJBByXDX",
"5dgqHqav8V4rkzm3hLFUo3/P+Hykt2lsVY6YNZQ36uXPeuel2SncuwKPx9ce9tu2c/O8oej1KL4EfJ3uLS3L0gZcXmWN7tmt/927ycLVOhWOIZ",
"dc6YpND5VC4Ne94PuSrI36gVcsLPUB1fLJQD9LRH8LilnmXl2NNeKnRBzvU52bMcLlePgi8Qb4dtHI03bIHOih7MhUUb8xQClc/IA2+3kRUIar",
"YjSu6N096PZ2axsjDDOAvZyuzrpRzbWCBtJ4bY/oYXPRvhad7GxCR0TpDqxoXA0aioRmnzsD+slnNBlXi/yK5ZxfEpthSelWxCIOC/j9gN/JK/",
"QwVlei092MVN3isxmDMcKfj+dX+kbGpxj3irpuUNyddXLBVFFOx/ENPsA5y/91UrY5QQ7g6+lQT3GsLEmZUABEd+5VpT2xSRxH+c9KsqYRlsDE",
"/ODY49BLYIvh44W2dBg02WziP2BFuMthSLKdtHe33K8+NGcKfFMqDY7qX+4Sbz17CNimPqiS1ZFpLS/iKiMUg7Dk8y9Hv2HC4EhBgO92P/uUBe",
"YUxTd4FToBpS8YEUk92JSC6mQHC0Lv/Hlum12EcaND0PUiuwj4XGdb3YAqfO8ojVUAJRXz8x/xT4c0Ry8FU2Lp0mTmroFuVOfcyhvRxpogrOPY",
"8cHS6ncSeglw/iv1Ao8qutIbeonJR8Vysg2mt9olEOH0Jt1oOQ/K3BgYHIihBk9OOpM9ADbDn9MaL5ik0CgSb63REFPFQg7MkzsAQRQZ+jF+EA",
"+MU1R/Z/Cmm1HyeslKAAVAGWCVWMxwwqhToJfvEbww0UvEUL3pBcCOWJIaTGtObcSBaPiiLSu7dsmCmA1/vX0sPEhSw9/YgTAwikGhQ+63kp4L",
"lGLSEgYmVr6Q0F1EvxE5wLPchNkrTIwAY7HFMprUY/3h8k4TFnKyIfjq/kql0mdNv9kiYUL/e2fcc8y4L+mXX4bqmGbAWvVgwpedQn3c2HOn3i",
"D7VmohvqaSKxcvUwxYR1QeQcu1IbbtCMgsO44Sge1oI5iydq++UnUdaIoHqzHmX6zUXMyr8YVDvemr9V61A8HzxIa6tHII9mfrzjYlwwYMUzaL",
"Z6LlX3pnTxVXRivPAcbHL1nct3LILNKNBcI8r4lCRLmqFqJ3ZalvGMxWNj/1p4hbbLGtdw3aiUCEycIX6a0WJSpjlY5PINInBh5Wq5ZonhHrVm",
"baBa4DguwHzOViROTMikL3R47j8qCdnh/g6f9sfUTiIxKrYZWJhkAAA="
].join("");
/* tex-brick-red.webp */
__TEX_B64["brick-red"]=[
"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"
].join("");
/* tex-concrete.webp */
__TEX_B64["concrete"]=[
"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",
"2RyUAiMML/ljPIAAAA"
].join("");
/* tex-pave-plaza.webp */
__TEX_B64["pave-plaza"]=[
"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"
].join("");
/* tex-stone-gate.webp */
__TEX_B64["stone-gate"]=[
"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",
"A="
].join("");
var __photoTex={}, __photoMatCache={};
function photoTex(name){
  if(!__photoTex[name]){
    var t=new THREE.TextureLoader().load("data:image/webp;base64,"+__TEX_B64[name]);   /* id12/A243: 照片纹理 JPEG->WebP q85, 149KB->108KB */
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace;
    t.anisotropy=Math.min(IS_PHONE?2:IS_TOUCH?4:8,renderer.capabilities.getMaxAnisotropy()); __photoTex[name]=t;
  }
  return __photoTex[name];
}
function photoMat(name,scale,tint,rough){
  var k=name+"|"+scale+"|"+(tint||0xffffff)+"|"+(rough==null?.92:rough);
  if(__photoMatCache[k])return __photoMatCache[k];
  var m=__stdMat({map:photoTex(name),bumpMap:IS_PHONE?null:photoTex(name),bumpScale:.12,
    color:tint||0xffffff,roughness:rough==null?.92:rough,metalness:0});
  m.userData={texName:name,texScale:scale||3,tint:tint||0xffffff,rough:rough==null?.92:rough};
  __photoMatCache[k]=m; return m;
}
function photoMatRep(name,rx,ry,tint,rough){
  var t=photoTex(name).clone(); t.needsUpdate=true;
  t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace;
  t.anisotropy=Math.min(IS_PHONE?2:IS_TOUCH?4:8,renderer.capabilities.getMaxAnisotropy());
  t.repeat.set(rx,ry);
  return __stdMat({map:t,bumpMap:IS_PHONE?null:t,bumpScale:.12,color:tint||0xffffff,roughness:rough==null?.92:rough});
}
/* 盒子六面 UV 按真实米数缩放, 材质全校共享一份 (克隆纹理会重复上传, 手机会卡) */
var __boxPhotoGeoCache={};
function boxPhotoGeo(w,h,d,scale){
  var k=w.toFixed(2)+"|"+h.toFixed(2)+"|"+d.toFixed(2)+"|"+scale;
  if(__boxPhotoGeoCache[k])return __boxPhotoGeoCache[k];
  var geo=new THREE.BoxGeometry(w,h,d), uv=geo.attributes.uv;
  var faces=[[d,h],[d,h],[w,d],[w,d],[w,h],[w,h]];   /* px nx py ny pz nz */
  for(var f=0;f<6;f++)for(var i=0;i<4;i++){
    var vi=f*4+i;
    uv.setXY(vi,uv.getX(vi)*faces[f][0]/scale,uv.getY(vi)*faces[f][1]/scale);
  }
  __boxPhotoGeoCache[k]=geo; return geo;
}

/* ============ facades ============ */
/* ---- facades, redrawn from the aerial videos (2026-12-21) ----
   teach: 橙红砖 + 米白顶层/端墙 + 白腰线 + 开敞走廊白柱
   dorm:  红砖米白腰线 + 密集小窗 + 空调外机
   grey:  行政楼浅灰石材拼板   hall: 红砖高窗柱列   canteen: 大玻璃窗 */
var __facadeCache={};
function facadeDraw(width,floors,style){
  var isLong=width>=18;
  var step=style==="dorm"?3.6:style==="hall"?5.2:style==="grey"?3.9:4.3;
  var cols=Math.max(2,Math.round(width/step));
  return canvasTex(Math.min(1024,cols*72),floors*84+22,function(g,W,H){
    var cw=W/cols, fh=(H-16)/floors;
    function brick(x,y,w,h,base,line){
      g.fillStyle=base; g.fillRect(x,y,w,h);
      g.strokeStyle=line; g.lineWidth=1;
      for(var yy=y;yy<y+h;yy+=6){g.beginPath();g.moveTo(x,yy);g.lineTo(x+w,yy);g.stroke()}
      for(var y2=y,i=0;y2<y+h;y2+=12,i++)for(var x2=x+(i%2)*13;x2<x+w;x2+=26){
        g.beginPath();g.moveTo(x2,y2);g.lineTo(x2,Math.min(y2+6,y+h));g.stroke()}
    }
    function glass(x,y,w,h,seed){
      var gr=g.createLinearGradient(x,y,x+w,y+h);
      gr.addColorStop(0,"#6d87a0");gr.addColorStop(.42,"#40586c");gr.addColorStop(.55,"#7d97ac");gr.addColorStop(1,"#476176");
      g.fillStyle=gr; g.fillRect(x,y,w,h);
      if(seed%5===0){g.fillStyle="rgba(222,230,240,.8)";g.fillRect(x+2,y+2,w*.38,h-4)}
      if(seed%7===3){g.fillStyle="rgba(255,214,140,.55)";g.fillRect(x+2,y+2,w-4,h-4)}
      g.fillStyle="#ece5d2";
      g.fillRect(x+w/2-1.5,y,3,h); g.fillRect(x,y+h*.32,w,2.5);
    }
    function win(x,y,w,h,seed){
      g.fillStyle="#f2ecdc"; g.fillRect(x-3,y-3,w+6,h+6);
      glass(x,y,w,h,seed);
      g.fillStyle="rgba(70,58,44,.5)"; g.fillRect(x-4,y+h+3,w+8,3);
    }
    function ac(x,y,w){
      g.fillStyle="#ccd0d4"; g.fillRect(x,y,w,11);
      g.strokeStyle="#8f959c"; g.lineWidth=1; g.strokeRect(x+.5,y+.5,w-1,10);
      g.beginPath(); g.arc(x+w*.32,y+5.5,4,0,7); g.stroke();
      g.fillStyle="#9aa0a6"; g.fillRect(x+w*.62,y+2.5,w*.3,1.6); g.fillRect(x+w*.62,y+6.5,w*.3,1.6);
    }
    var f,c,top;
    if(style==="grey"){
      /* 行政楼正面照片: 米白小方砖贴面 + 深灰竖向条带 + 蓝灰玻璃窗整齐阵列 */
      g.fillStyle="#ddd8ca"; g.fillRect(0,0,W,H);
      for(var ty=0;ty<H;ty+=11)for(var tx=0;tx<W;tx+=11){
        if(((tx*7+ty*13)/11)%5<1){g.fillStyle="rgba(196,186,164,.55)";g.fillRect(tx,ty,11,11)}
        if(((tx*3+ty*5)/11)%7<1){g.fillStyle="rgba(238,232,216,.6)";g.fillRect(tx,ty,11,11)}
      }
      g.strokeStyle="rgba(150,140,120,.55)"; g.lineWidth=1;
      for(var gy=0;gy<=H;gy+=11){g.beginPath();g.moveTo(0,gy);g.lineTo(W,gy);g.stroke()}
      for(var gx=0;gx<=W;gx+=11){g.beginPath();g.moveTo(gx,0);g.lineTo(gx,H);g.stroke()}
      for(f=0;f<floors;f++){ top=8+f*fh;
        g.fillStyle="rgba(140,130,110,.65)"; g.fillRect(0,top+fh-3,W,3);   /* 层间分缝 */
        for(c=0;c<cols;c++){
          /* 深灰竖向条带 (百叶) */
          g.fillStyle="#5d636c"; g.fillRect(c*cw,top+2,cw*.1,fh-4);
          g.fillStyle="rgba(20,22,28,.65)";
          for(var lv=0;lv<fh-8;lv+=5)g.fillRect(c*cw+2,top+5+lv,cw*.1-4,1.8);
          var wx=c*cw+cw*.34, ww=cw*.46, wy=top+fh*.18, wh=fh*.56;
          g.fillStyle="#333a44"; g.fillRect(wx-3,wy-3,ww+6,wh+6);          /* 深框 */
          var bg=g.createLinearGradient(wx,wy,wx+ww,wy+wh);
          bg.addColorStop(0,"#8aa6c0");bg.addColorStop(.4,"#4a6a8c");bg.addColorStop(.56,"#7492ae");bg.addColorStop(1,"#33506e");
          g.fillStyle=bg; g.fillRect(wx,wy,ww,wh);                          /* 蓝灰玻璃 */
          if((f*7+c*3)%6===0){g.fillStyle="rgba(230,236,242,.75)";g.fillRect(wx+2,wy+2,ww*.4,wh-4)}
          g.fillStyle="#2c333c";
          g.fillRect(wx+ww/2-1.6,wy,3.2,wh); g.fillRect(wx,wy+wh*.3,ww,3);
          g.fillStyle="rgba(120,110,92,.7)"; g.fillRect(wx-4,wy+wh+3,ww+8,3);
        }
      }
      g.fillStyle="#4a4a4c"; g.fillRect(0,H-13,W,13);
    }else if(style==="teach"&&!isLong){
      /* 雪景照片端墙: 米黄顶层 + 红砖下层 + 大块深色玻璃窗 */
      brick(0,0,W,H,"#b06a5c","rgba(120,66,54,.32)");
      g.fillStyle="#7d7f82"; g.fillRect(0,H-fh-6,W,fh+6);
      g.fillStyle="#e9dfca"; g.fillRect(0,0,W,8+fh*1.12);              /* 米黄顶层 */
      g.strokeStyle="rgba(160,140,100,.5)"; g.lineWidth=1;
      for(var ey=0;ey<8+fh*1.12;ey+=11){g.beginPath();g.moveTo(0,ey);g.lineTo(W,ey);g.stroke()}
      for(var ex2=0;ex2<=W;ex2+=11){g.beginPath();g.moveTo(ex2,0);g.lineTo(ex2,8+fh*1.12);g.stroke()}
      g.fillStyle="#f2e9d2"; g.fillRect(0,8+fh*1.12,W,6);
      for(f=0;f<floors;f++){ top=8+f*fh;
        g.fillStyle="#f2e9d2"; g.fillRect(0,top+fh-5,W,5);
        [.07,.38,.69].forEach(function(fx,ci){
          var wx=W*fx, ww=W*.24, wy=top+fh*.14, wh=fh*.66;
          g.fillStyle="#2c2c30"; g.fillRect(wx-3,wy-3,ww+6,wh+6);
          var dg=g.createLinearGradient(wx,wy,wx+ww,wy+wh);
          dg.addColorStop(0,"#5d7488");dg.addColorStop(.5,"#354a5c");dg.addColorStop(1,"#42586a");
          g.fillStyle=dg; g.fillRect(wx,wy,ww,wh);                      /* 大块深色玻璃 */
          g.fillStyle="#22262c";
          g.fillRect(wx+ww/3-1.5,wy,3,wh); g.fillRect(wx+ww*2/3-1.5,wy,3,wh);
          g.fillRect(wx,wy+wh/2-1.5,ww,3);
        });
      }
      g.fillStyle="#3e3a36"; g.fillRect(0,H-11,W,11);
    }else if(style==="teach"){
      /* 照片: 白框架(柱+梁) + 暗走廊进深 + 深棕栏板; 红砖只在端头和窗间, 不是整面橙红 */
      g.fillStyle="#ece5d4"; g.fillRect(0,0,W,H);
      brick(0,0,cw*.62,H,"#a96556","rgba(110,62,50,.32)"); brick(W-cw*.62,0,cw*.62,H,"#a96556","rgba(110,62,50,.32)");
      g.fillStyle="#e6d9bc"; g.fillRect(0,0,W,10);                      /* 米黄檐下带 */
      for(f=0;f<floors;f++){ top=8+f*fh;
        /* 开敞走廊: 暗进深 + 教室门窗 + 白柱 + 深棕栏板 (顶层也一样, 雪夜照) */
        g.fillStyle=f===0?"#a99a7e":f===floors-1?"#6f6a62":"#776856"; g.fillRect(0,top+4,W,fh*.66); /* 顶层米黄墙/首层灰/中间暗走廊 */
        g.fillStyle="rgba(40,32,22,.55)"; g.fillRect(0,top+4,W,9);
        for(c=0;c<cols;c++){
          var x=c*cw;
          if(c%3===2){ g.fillStyle="#5a3a28"; g.fillRect(x+cw*.08,top+fh*.14,cw*.24,fh*.56);
            g.fillStyle="#2c3e58"; g.fillRect(x+cw*.12,top+fh*.18,cw*.16,fh*.2);
            win(x+cw*.42,top+fh*.14,cw*.5,fh*.44,f*7+c);
          }else win(x+cw*.14,top+fh*.14,cw*.72,fh*.46,f*7+c);
        }
        g.fillStyle="#9a6250"; g.fillRect(0,top+fh*.66,W,fh*.22);        /* 深棕栏板 (雪夜/金字照) */
        g.strokeStyle="rgba(40,26,18,.65)"; g.lineWidth=1.4;
        for(var bx=4;bx<W;bx+=9){g.beginPath();g.moveTo(bx,top+fh*.69);g.lineTo(bx,top+fh*.86);g.stroke()}
        g.fillStyle="rgba(240,225,190,.28)"; g.fillRect(0,top+fh*.66,W,3);
        g.fillStyle="#f6f0de"; g.fillRect(0,top+fh*.64,W,4);
        g.fillRect(0,top+fh-8,W,8);                                     /* 白梁腰线 */
        for(c=0;c<=cols;c++){ g.fillStyle="#f8f3e4"; g.fillRect(c*cw-4.5,top+2,9,fh-4);
          g.fillStyle="rgba(90,74,54,.35)"; g.fillRect(c*cw+2.5,top+2,2,fh-4); }  /* 白柱 */
      }
      g.fillStyle="#f6f0de"; g.fillRect(0,8+fh-5,W,10);               /* 顶层下粗白横带 (照片) */
      g.fillRect(0,8+fh*(floors-1)-5,W,10);                            /* 首层上粗白横带 */
      g.fillStyle="#4a4038"; g.fillRect(0,H-10,W,10);
    }else if(style==="dorm"){
      /* 航拍确证: 米白框架格 + 红砖窗间墙 + 每间凹阳台(深进深/玻璃门/栏杆/空调), 红砖端墙 */
      g.fillStyle="#e7ddc8"; g.fillRect(0,0,W,H);
      brick(0,0,Math.min(cw*.7,44),H,"#94513c","rgba(66,32,20,.35)");
      brick(W-Math.min(cw*.7,44),0,Math.min(cw*.7,44),H,"#94513c","rgba(66,32,20,.35)");
      for(f=0;f<floors;f++){ top=8+f*fh;
        for(c=0;c<cols;c++){
          var x0=c*cw;
          brick(x0+cw*.78,top+4,cw*.22,fh-8,"#9a5844","rgba(66,32,20,.3)"); /* 红砖窗间 */
          g.fillStyle="#5c5148"; g.fillRect(x0+cw*.08,top+fh*.08,cw*.66,fh*.8); /* 阳台暗进深 */
          g.fillStyle="rgba(28,22,16,.65)"; g.fillRect(x0+cw*.08,top+fh*.08,cw*.66,7);
          glass(x0+cw*.14,top+fh*.16,cw*.3,fh*.62,f*11+c*3);                  /* 玻璃阳台门 */
          glass(x0+cw*.48,top+fh*.16,cw*.2,fh*.42,f*7+c+2);                   /* 侧窗 */
          if((f*3+c)%4!==1)ac(x0+cw*.5,top+fh*.68,cw*.24);
          g.fillStyle="#3a4048"; g.fillRect(x0+cw*.08,top+fh*.6,cw*.66,3.4);  /* 阳台栏杆 */
          for(var rb=0;rb<7;rb++)g.fillRect(x0+cw*.1+rb*cw*.095,top+fh*.6,2,fh*.28);
          if((f+c)%6===2){g.fillStyle=["#c9c2b2","#5a6a7c","#8a4a42"][(f+c)%3];
            g.fillRect(x0+cw*.16,top+fh*.5,cw*.2,fh*.2)}                      /* 晾的便服 */
        }
        g.fillStyle="#f4ecd9"; g.fillRect(0,top+fh-8,W,8);                    /* 白梁带 */
        for(c=0;c<=cols;c++){g.fillStyle="#f4ecd9";g.fillRect(c*cw-4,top,8,fh);
          g.fillStyle="rgba(100,84,62,.35)";g.fillRect(c*cw+2,top,2,fh)}      /* 白柱 */
      }
      g.fillStyle="#443a32"; g.fillRect(0,H-12,W,12);
    }else if(style==="teachN"){
      /* 第六批照片确证: 粉红砖大面 + 米白顶层半 + 灰色一层基座 + 白腰线 + 深窗白窗台 */
      brick(0,0,W,H,"#b06a5c","rgba(120,66,54,.32)");
      g.fillStyle="#e9dfca"; g.fillRect(0,0,W,8+fh*1.12);              /* 米白顶层 */
      g.strokeStyle="rgba(165,148,120,.55)"; g.lineWidth=1;
      for(var ty=0;ty<8+fh*1.12;ty+=11){g.beginPath();g.moveTo(0,ty);g.lineTo(W,ty);g.stroke()}
      for(var tx2=0;tx2<=W;tx2+=22){g.beginPath();g.moveTo(tx2,0);g.lineTo(tx2,8+fh*1.12);g.stroke()}
      g.fillStyle="#f4ecd9"; g.fillRect(0,8+fh*1.12,W,7);
      g.fillStyle="#7d7f82"; g.fillRect(0,H-fh-6,W,fh+6);              /* 灰色一层基座 */
      g.strokeStyle="rgba(60,62,66,.6)";
      for(tx2=0;tx2<=W;tx2+=34){g.beginPath();g.moveTo(tx2,H-fh-6);g.lineTo(tx2,H);g.stroke()}
      for(f=0;f<floors;f++){ top=8+f*fh;
        for(c=0;c<cols;c++){
          g.fillStyle="#4a3a32"; g.fillRect(c*cw+2,top+3,cw*.13,fh-6);  /* 竖向百叶条 (院落照片左楼) */
          g.fillStyle="rgba(20,16,12,.7)";
          for(var lv2=0;lv2<fh-10;lv2+=5)g.fillRect(c*cw+4,top+6+lv2,cw*.13-4,1.8);
          var wx=c*cw+cw*.26, ww=cw*.56, wy=top+fh*.16, wh=fh*.58;
          g.fillStyle="#22332b"; g.fillRect(wx-3,wy-3,ww+6,wh+6);      /* 深绿框大窗 */
          glass(wx,wy,ww,wh,f*7+c+2);
          g.fillStyle="#22262c"; g.fillRect(wx+ww/2-1.5,wy,3,wh); g.fillRect(wx,wy+wh*.34,ww,3);
          g.fillStyle="#f4ecd9"; g.fillRect(wx-7,wy+wh+3,ww+14,9);     /* 白窗台带 */
        }
        g.fillStyle="rgba(244,236,217,.92)"; g.fillRect(0,top+fh-6,W,5); /* 白腰线 */
      }
    }else if(style==="hall"){
      /* 艺术馆/体育馆近景: 红棕砖 + 窄高白框窗 + 檐下米黄带深色高窗 + 深灰基座 */
      brick(0,0,W,H,"#8e5042","rgba(60,30,22,.4)");
      g.fillStyle="#d9c49a"; g.fillRect(0,0,W,H*.17);                    /* 檐下米黄带 */
      for(c=0;c<cols;c++){
        g.fillStyle="#222e3e"; g.fillRect(c*cw+cw*.1,H*.045,cw*.8,H*.085);
        g.fillStyle="rgba(140,170,200,.5)"; g.fillRect(c*cw+cw*.1,H*.045,cw*.8,4);
        g.fillStyle="#1a222e"; g.fillRect(c*cw+cw*.48,H*.045,3,H*.085);
      }
      g.fillStyle="#f0e8d8"; g.fillRect(0,H*.17,W,6);
      for(c=0;c<cols;c++){
        if(c%3===2){ /* 宽窗 */
          var hx=c*cw+cw*.13, hw2=cw*.74;
          g.fillStyle="#ece4d2"; g.fillRect(hx-4,H*.26,hw2+8,H*.56);
          glass(hx,H*.26+4,hw2,H*.56-8,c*3+1);
          g.fillStyle="#ece4d2";
          g.fillRect(hx,H*.53,hw2,5); g.fillRect(hx+hw2/3-1.5,H*.26,3,H*.56); g.fillRect(hx+hw2*2/3-1.5,H*.26,3,H*.56);
        }else{ /* 窄高白框窗, 上下两段 */
          var sx=c*cw+cw*.38, sw=cw*.24;
          g.fillStyle="#f2ecdc"; g.fillRect(sx-5,H*.23,sw+10,H*.62);
          glass(sx,H*.23+5,sw,H*.34,c*3+1);
          glass(sx,H*.62,sw,H*.2,c*5+2);
          g.fillStyle="#3a4048"; g.fillRect(sx-2,H*.5,sw+4,H*.05);      /* 开启扇 */
        }
      }
      g.fillStyle="#3c3f44"; g.fillRect(0,H-18,W,18);                    /* 深灰基座 */
    }else{ /* canteen */
      brick(0,0,W,H,"#a2563a","rgba(70,34,22,.32)");
      g.fillStyle="#f2e9d4"; g.fillRect(0,0,W,16);
      for(c=0;c<cols;c++)win(c*cw+cw*.14,26,cw*.72,fh*.58,c*3);
      g.fillStyle="#f2e9d4"; g.fillRect(0,8+fh-6,W,8);
      var gy=8+fh+6;
      g.fillStyle="#241c14"; g.fillRect(0,gy,W,H-gy-10);
      for(c=0;c<cols;c++){
        glass(c*cw+5,gy+5,cw-10,H-gy-24,c*5+2);                         /* 一层大玻璃 */
        g.fillStyle="rgba(255,206,130,.34)"; g.fillRect(c*cw+5,gy+5,cw-10,(H-gy-24)*.55);
        g.fillStyle="#e7dcc4"; g.fillRect(c*cw-4,gy,8,H-gy-10);
      }
      g.fillStyle="#4a4038"; g.fillRect(0,H-10,W,10);
    }
  });
}
/* roof skins: 深蓝灰瓦 / 亮蓝金属板 (UV: u along ridge, v = height, so courses stay level) */
var tileTex=canvasTex(256,256,function(g,W,H){
  g.fillStyle="#44505e"; g.fillRect(0,0,W,H);
  for(var r=0;r<8;r++){
    g.fillStyle=r%2?"#3e4a58":"#4a5663"; g.fillRect(0,r*32,W,32);
    for(var x=0;x<W;x+=21){
      g.fillStyle="rgba(16,24,40,.65)"; g.fillRect(x+((r%2)*10),r*32,2.4,32);
      g.fillStyle="rgba(150,175,205,.28)"; g.fillRect(x+((r%2)*10)+3,r*32,2,32);
    }
    g.fillStyle="rgba(10,16,30,.8)"; g.fillRect(0,r*32+29,W,3.4);
    g.fillStyle="rgba(170,195,225,.22)"; g.fillRect(0,r*32,W,2);
  }
});
tileTex.wrapS=tileTex.wrapT=THREE.RepeatWrapping;
var blueTex=canvasTex(256,256,function(g,W,H){
  g.fillStyle="#1b9bd2"; g.fillRect(0,0,W,H);
  for(var x=0;x<W;x+=26){
    var gr=g.createLinearGradient(x,0,x+26,0);
    gr.addColorStop(0,"#1484b8");gr.addColorStop(.5,"#35b2e2");gr.addColorStop(1,"#1484b8");
    g.fillStyle=gr; g.fillRect(x,0,26,H);
    g.fillStyle="rgba(210,232,255,.75)"; g.fillRect(x,0,2.6,H);
    g.fillStyle="rgba(14,40,74,.6)"; g.fillRect(x+3,0,2,H);
  }
  g.fillStyle="rgba(14,40,74,.35)";
  for(var y=0;y<H;y+=85)g.fillRect(0,y,W,2);
});
blueTex.wrapS=blueTex.wrapT=THREE.RepeatWrapping;
function gableRoof(w,d,h,color){
  var alongX=w>=d, hw=w/2+.7, hd=d/2+.7, g=new THREE.BufferGeometry(), p=[];
  function tri(a,b,c){p.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2])}
  function quad(a,b,c,dd){tri(a,b,c);tri(a,c,dd)}
  if(alongX){
    var r1=[-hw+2.2,h,0],r2=[hw-2.2,h,0];
    quad([-hw,0,hd],[hw,0,hd],r2,r1); quad([hw,0,-hd],[-hw,0,-hd],r1,r2);
    tri([-hw,0,-hd],[-hw,0,hd],r1); tri([hw,0,hd],[hw,0,-hd],r2);
  }else{
    var s1=[0,h,-hd+2.2],s2=[0,h,hd-2.2];
    quad([hw,0,-hd],[hw,0,hd],s2,s1); quad([-hw,0,hd],[-hw,0,-hd],s1,s2);
    tri([-hw,0,-hd],[hw,0,-hd],s1); tri([hw,0,hd],[-hw,0,hd],s2);
  }
  var uv=[];
  for(var i=0;i<p.length;i+=3)uv.push((alongX?p[i]:p[i+2])/2.4,p[i+1]/1.7);
  g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));
  g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));
  g.computeVertexNormals();
  var blue=(color===BLUE);
  var m=new THREE.Mesh(g,__stdMat({map:blue?blueTex:tileTex,
    color:blue?0xffffff:0xb9c6d4,
    roughness:blue?.38:.82,metalness:blue?.28:0,side:THREE.DoubleSide,flatShading:true}));
  m.castShadow=true; m.receiveShadow=true; return m;
}
/* red LED ticker, shared + scrolled in tick() */
window.__leds=[];
var ledTex=canvasTex(1024,72,function(g,W,H){
  g.fillStyle="#0a0505"; g.fillRect(0,0,W,H);
  g.fillStyle="#ff2a18"; g.font="700 43px 'PingFang SC','Microsoft YaHei',sans-serif";
  g.textBaseline="middle"; g.shadowColor="#ff2a18"; g.shadowBlur=7;
  g.fillText("新郑二中欢迎您！ ",8,H/2+2); /* 2019 融媒画面确证字样, 不编新口号 */
  g.shadowBlur=0; g.fillStyle="rgba(0,0,0,.42)";
  for(var x=0;x<W;x+=4)g.fillRect(x,0,1.4,H);
  for(var y=0;y<H;y+=4)g.fillRect(0,y,W,1.4);
});
ledTex.wrapS=THREE.RepeatWrapping; __leds.push(ledTex);
function ledPlane(w,h){
  var geo=new THREE.PlaneGeometry(w,h), uv=geo.attributes.uv;
  for(var i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*w/15);
  return new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:ledTex,toneMapped:false}));
}
/* ============ 树木: 真枝干骨架 + 叶簇卡片 (2026-12-21 返工) ============
   旧版是细直杆顶深绿团块 (棒棒糖), 近景一眼假. 现在按照片里的大乔木长:
   粗干带根盘和弯折, 1.6-2.8m 低处分叉 4-6 根主枝 (高低错开, 有横伸有上冲),
   主枝再分侧枝和细枝, 叶子只长在细枝末端和侧枝外段 —— 冠里有空档,
   下缘参差, 一侧密一侧疏. 8 个阔叶原型 / 4 个杨树 / 4 个造型松共享几何,
   每棵再独立转角 + 高宽分开缩放, 一排树没有两棵一个样. */
var __treeMats=null, __treeProtos={};
function __rng(seed){var a=(seed*2654435761)>>>0||1;
  return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);
    t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function __treeMaterials(){
  if(__treeMats)return __treeMats;
  /* 叶簇图集 2x2: 四种疏密/轮廓, 叶长约 8-12cm, 边缘碎, 中间留洞 */
  var leafTex=canvasTex(512,512,function(g){
    g.clearRect(0,0,512,512);
    var pal=["#22391f","#294626","#31522b","#3a6031","#466e38","#557c40","#688c4b","#7f9c58"];
    for(var cell=0;cell<4;cell++){
      var R=__rng(101+cell*37), ox=(cell%2)*256, oy=((cell/2)|0)*256;
      var dense=[1,.78,1.12,.62][cell], squish=[.86,1,.78,.95][cell];
      g.save(); g.beginPath(); g.rect(ox,oy,256,256); g.clip();
      g.strokeStyle="rgba(52,40,28,.9)";                       /* 枝条从簇心伸出去 */
      for(var t=0;t<9;t++){
        var a=R()*6.28, x=ox+128, y=oy+140;
        g.lineWidth=2.2; g.beginPath(); g.moveTo(x,y);
        for(var s2=0;s2<3;s2++){x+=Math.cos(a)*(26+R()*22); y+=Math.sin(a)*(22+R()*18)*squish-6;
          g.lineTo(x,y); a+=(R()-.5)*.9}
        g.stroke();
      }
      var clumps=[], n=Math.round(30*dense);
      for(var c=0;c<n;c++){                                     /* 小叶团, 不是均匀撒点 */
        var a2=R()*6.28, rr=Math.pow(R(),.62)*104;
        clumps.push({x:ox+128+Math.cos(a2)*rr*(0.9+R()*.25),
          y:oy+128+Math.sin(a2)*rr*squish, r:17+R()*20, l:R()});
      }
      clumps.sort(function(p,q){return p.l-q.l});
      clumps.forEach(function(cl){
        var m=Math.round((30+R()*22)*dense);
        for(var i=0;i<m;i++){
          var a3=R()*6.28, d=Math.pow(R(),.7)*cl.r;
          var x=cl.x+Math.cos(a3)*d, y=cl.y+Math.sin(a3)*d*.85;
          var light=Math.max(0,Math.min(1,cl.l*.72+(1-(y-oy)/256)*.34+(R()-.5)*.42));
          g.fillStyle=pal[Math.min(7,(light*8)|0)];
          var L=8+R()*8, Wd=L*(.34+R()*.16), rot=R()*6.28;
          g.save(); g.translate(x,y); g.rotate(rot);
          g.beginPath();                                        /* 尖叶形 */
          g.moveTo(-L/2,0);
          g.quadraticCurveTo(-L*.08,-Wd,L/2,0);
          g.quadraticCurveTo(-L*.08,Wd,-L/2,0);
          g.fill();
          g.strokeStyle="rgba(20,32,18,.45)"; g.lineWidth=.7;
          g.beginPath(); g.moveTo(-L/2,0); g.lineTo(L/2,0); g.stroke();
          g.restore();
        }
      });
      g.restore();
    }
  });
  /* 松针图集: 针束放射, 深绿 */
  var needleTex=canvasTex(512,512,function(g){
    g.clearRect(0,0,512,512);
    var pal=["#1c3320","#234026","#2b4d2c","#355a33","#42683b","#527648"];
    for(var cell=0;cell<4;cell++){
      var R=__rng(307+cell*53), ox=(cell%2)*256, oy=((cell/2)|0)*256;
      g.save(); g.beginPath(); g.rect(ox,oy,256,256); g.clip();
      for(var c=0;c<46;c++){
        var a=R()*6.28, rr=Math.pow(R(),.6)*100;
        var cx=ox+128+Math.cos(a)*rr*1.08, cy=oy+128+Math.sin(a)*rr*.72;
        g.strokeStyle="rgba(58,42,28,.85)"; g.lineWidth=1.6;
        g.beginPath(); g.moveTo(ox+128,oy+150); g.lineTo(cx,cy); g.stroke();
        for(var i=0;i<34;i++){                                  /* 一束松针 */
          var na=R()*6.28, nl=11+R()*15;
          g.strokeStyle=pal[Math.min(5,((R()*.75+(1-(cy-oy)/256)*.4)*6)|0)];
          g.lineWidth=1.5+R();
          g.beginPath(); g.moveTo(cx,cy);
          g.quadraticCurveTo(cx+Math.cos(na)*nl*.6,cy+Math.sin(na)*nl*.6-2,
            cx+Math.cos(na)*nl,cy+Math.sin(na)*nl*.8+3);
          g.stroke();
        }
      }
      g.restore();
    }
  });
  var barkTex=canvasTex(128,256,function(g,W,H){
    g.fillStyle="#6a5a49"; g.fillRect(0,0,W,H);
    var R=__rng(71);
    for(var i=0;i<230;i++){                                     /* 纵向树皮裂纹 */
      var x=R()*W, y=R()*H, l=18+R()*70;
      g.strokeStyle=["rgba(46,36,26,.75)","rgba(58,47,36,.8)","rgba(126,108,88,.7)","rgba(92,78,62,.8)"][i%4];
      g.lineWidth=1+R()*2.6; g.beginPath(); g.moveTo(x,y);
      g.quadraticCurveTo(x+(R()-.5)*7,y+l/2,x+(R()-.5)*5,y+l); g.stroke();
    }
    for(i=0;i<26;i++){g.fillStyle="rgba(112,118,96,.28)";
      g.beginPath(); g.ellipse(R()*W,R()*H,3+R()*7,2+R()*5,R()*3,0,7); g.fill()}
  });
  barkTex.wrapS=barkTex.wrapT=THREE.RepeatWrapping;
  function leafMat(tex){return __stdMat({map:tex,alphaTest:.35,
    side:THREE.DoubleSide,roughness:1,metalness:0,vertexColors:true})}
  __treeMats={
    leaf:leafMat(leafTex), needle:leafMat(needleTex),
    bark:__stdMat({map:barkTex,bumpMap:barkTex,bumpScale:.6,
      roughness:1,metalness:0,vertexColors:true})
  };
  return __treeMats;
}
/* 几何拼装器: 一棵树的枝干合一个网格, 叶簇合一个网格 */
function __geoBuf(){return {p:[],n:[],u:[],c:[],i:[],
  build:function(){
    var g=new THREE.BufferGeometry();
    g.setAttribute("position",new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute("normal",new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute("uv",new THREE.Float32BufferAttribute(this.u,2));
    g.setAttribute("color",new THREE.Float32BufferAttribute(this.c,3));
    g.setIndex(this.i); g.computeBoundingSphere(); return g;
  }}}
var __v1=null;
function __tube(B,a,b,r1,r2,sides,tint){
  var d=new THREE.Vector3().subVectors(b,a), len=d.length(); if(len<.01)return;
  d.divideScalar(len);
  var up=Math.abs(d.y)>.92?new THREE.Vector3(1,0,0):new THREE.Vector3(0,1,0);
  var e1=new THREE.Vector3().crossVectors(d,up).normalize();
  var e2=new THREE.Vector3().crossVectors(d,e1).normalize();
  var base=B.p.length/3;
  for(var s=0;s<=sides;s++){
    var a2=s/sides*6.2832, nx=e1.x*Math.cos(a2)+e2.x*Math.sin(a2),
        ny=e1.y*Math.cos(a2)+e2.y*Math.sin(a2), nz=e1.z*Math.cos(a2)+e2.z*Math.sin(a2);
    var wob=1+Math.sin(a2*3+a.y*2.1)*.09;                       /* 干不圆 */
    B.p.push(a.x+nx*r1*wob,a.y+ny*r1*wob,a.z+nz*r1*wob, b.x+nx*r2*wob,b.y+ny*r2*wob,b.z+nz*r2*wob);
    B.n.push(nx,ny,nz, nx,ny,nz);
    B.u.push(s/sides*2,a.y*.55, s/sides*2,(a.y+len)*.55);
    B.c.push(tint,tint,tint, tint*1.04,tint*1.04,tint*1.04);
  }
  for(s=0;s<sides;s++){var q=base+s*2; B.i.push(q,q+1,q+2, q+1,q+3,q+2)}
}
/* 叶簇卡: 中间折一道 (有体积, 不是一张纸), 法线朝天偏 (背面不死黑) */
function __card(B,ctr,w,h,yaw,pitch,roll,cell,tint){
  var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),
      cr=Math.cos(roll||0),sr=Math.sin(roll||0);
  var R=[cy*cr+sy*sp*sr, cp*sr, -sy*cr+cy*sp*sr];
  var U=[-cy*sr+sy*sp*cr, cp*cr, sy*sr+cy*sp*cr];
  var N=[sy*cp, -sp, cy*cp];
  var nrm=[N[0]*.45,N[1]*.45+.82,N[2]*.45], nl=Math.hypot(nrm[0],nrm[1],nrm[2])||1;
  var u0=(cell%2)*.5, v0=cell<2?.5:0, base=B.p.length/3;
  [-.5,0,.5].forEach(function(fx,ci){
    [-.5,.5].forEach(function(fy){
      var bulge=ci===1?.16*w:0;
      B.p.push(ctr.x+R[0]*fx*w+U[0]*fy*h+N[0]*bulge,
               ctr.y+R[1]*fx*w+U[1]*fy*h+N[1]*bulge,
               ctr.z+R[2]*fx*w+U[2]*fy*h+N[2]*bulge);
      B.n.push(nrm[0]/nl,nrm[1]/nl,nrm[2]/nl);
      B.u.push(u0+(fx+.5)*.5, v0+(fy+.5)*.5);
      var sh=tint*(fy>0?1.06:.8);                               /* 簇下半截压暗 */
      B.c.push(sh,sh,sh*.97);
    });
  });
  B.i.push(base,base+1,base+2, base+1,base+3,base+2,
           base+2,base+3,base+4, base+3,base+5,base+4);
}
function __cluster(B,R,p,size,opts){
  opts=opts||{};
  var cards=Math.min(LOWGPU?2:3,opts.cards||(R()<.42?3:2)), yaw=R()*6.28;
  var tint=(opts.tint||1)*(.78+R()*.42);
  for(var i=0;i<cards;i++){
    var w=size*(LOWGPU?1.22:1)*(.85+R()*.45);
    __card(B,new THREE.Vector3(p.x+(R()-.5)*.5,p.y+(R()-.5)*.42,p.z+(R()-.5)*.5),
      w,w*(opts.flat?.62:.78+R()*.3),
      yaw+i*(3.14/cards)+(R()-.5)*.7,
      (opts.pitch!=null?opts.pitch:(R()-.5)*.95)+(R()-.5)*.35,
      (R()-.5)*.8,(R()*4)|0,tint*(.9+R()*.2));
  }
}
/* 一根枝: 分段弯折生长, 末端回调 (长叶/再分叉) */
function __grow(B,R,from,dir,len,r0,r1,segs,bend,up){
  var p=from.clone(), d=dir.clone().normalize(), pts=[p.clone()];
  for(var s=0;s<segs;s++){
    var q=p.clone().addScaledVector(d,len/segs);
    if(!(LOWGPU&&r0<.02))__tube(B,p,q,r0+(r1-r0)*s/segs,r0+(r1-r0)*(s+1)/segs,r0>.09?7:r0>.02?5:4,.82+R()*.2);
    p=q; pts.push(p.clone());
    d.x+=(R()-.5)*bend; d.z+=(R()-.5)*bend; d.y+=(R()-.5)*bend*.6+(up||0);
    d.normalize();
  }
  return {end:p,dir:d,pts:pts};
}
function __broadProto(seed){
  var R=__rng(seed), B=__geoBuf(), F=__geoBuf(), tips=[];
  var H=6.6+R()*2.6, spread=2.5+R()*1.1, trunkH=1.7+R()*.9;
  var lean=(R()-.5)*.14, leanA=R()*6.28, twin=R()<.3;
  var fork=new THREE.Vector3(Math.cos(leanA)*lean*trunkH,trunkH,Math.sin(leanA)*lean*trunkH);
  __tube(B,new THREE.Vector3(0,-.15,0),new THREE.Vector3(0,.34,0),.4,.26,8,.78);  /* 根盘 */
  var mid=new THREE.Vector3(fork.x*.35+(R()-.5)*.14,trunkH*.55,fork.z*.35+(R()-.5)*.14);
  __tube(B,new THREE.Vector3(0,.3,0),mid,.25,.19,8,.86);
  __tube(B,mid,fork,.19,twin?.15:.125,7,.9);
  var starts=[{p:fork,r:.125}];
  if(twin){ /* 双干: 另一根斜着分出去 */
    var ta=R()*6.28, t2=__grow(B,R,fork,new THREE.Vector3(Math.cos(ta)*.55,.85,Math.sin(ta)*.55),
      1.5+R(),.13,.085,2,.16,.1);
    starts.push({p:t2.end,r:.085});
  }
  var limbs=4+((R()*3)|0), a0=R()*6.28;
  for(var li=0;li<limbs;li++){
    var st=starts[li%starts.length];
    /* 主枝不在一个点齐发: 沿干顶错开, 角度有横伸有上冲, 一根当主梢 */
    var az=a0+li/limbs*6.28+(R()-.5)*.85;
    var leader=li===0;
    var elev=leader?1.05+R()*.35:.28+R()*.85;
    var from=st.p.clone(); from.y-=(leader?0:R()*.55);
    from.x+=Math.cos(az)*.08; from.z+=Math.sin(az)*.08;
    var len=(leader?H-trunkH-1.5:(H-trunkH)*(.44+R()*.24))*(0.85+R()*.3);
    var limb=__grow(B,R,from,
      new THREE.Vector3(Math.cos(az)*Math.cos(elev)*spread/2.6,Math.sin(elev),Math.sin(az)*Math.cos(elev)*spread/2.6),
      len,leader?.115:.085+R()*.03,.032,3,.3,.16);
    var subs=2+((R()*2)|0);
    for(var si=0;si<subs;si++){
      var bp=limb.pts[si===0?3:(1+((R()*2)|0))].clone();
      var saz=az+(R()-.5)*1.7, sel=.15+R()*1.0;
      var sub=__grow(B,R,bp,
        new THREE.Vector3(Math.cos(saz)*Math.cos(sel),Math.sin(sel),Math.sin(saz)*Math.cos(sel)),
        0.9+R()*1.0,.034,.013,2,.42,.1);
      if(R()<.82)tips.push({p:sub.end,s:1.5+R()*.8});
      if(R()<.6)tips.push({p:sub.pts[1].clone().add(new THREE.Vector3((R()-.5)*.7,.25+R()*.4,(R()-.5)*.7)),s:1.2+R()*.7});
      var twigs=2+((R()*2)|0);
      for(var ti=0;ti<twigs;ti++){
        var taz=saz+(R()-.5)*2.0, tel=(R()-.18)*1.25;
        var tw=__grow(B,R,sub.end,
          new THREE.Vector3(Math.cos(taz)*Math.cos(tel),Math.sin(tel),Math.sin(taz)*Math.cos(tel)),
          .55+R()*.7,.013,.005,1,.3,.05);
        if(R()<.88)tips.push({p:tw.end,s:1.25+R()*.85});
      }
    }
    if(R()<.7)tips.push({p:limb.end.clone().add(new THREE.Vector3(0,.3,0)),s:1.5+R()*.7});
  }
  /* 冠心少量暗叶填进深, 但不堵死 —— 抬头能看见枝和天 */
  for(var ci=0;ci<7;ci++)
    __cluster(F,R,new THREE.Vector3(fork.x+(R()-.5)*2.2,trunkH+1.6+R()*(H-trunkH-2.2),fork.z+(R()-.5)*2.2),
      1.5+R()*.7,{cards:2,tint:.62});
  tips.forEach(function(t,ti2){
    if(LOWGPU&&ti2%5<3)return;
    var low=t.p.y<trunkH+1.5;
    __cluster(F,R,t.p,t.s*(low?.88:1),{tint:low?.82:1});
  });
  return {bark:B.build(),leaf:F.build(),tips:tips,h:H,kind:"leaf"};
}
function __poplarProto(seed){
  var R=__rng(seed), B=__geoBuf(), F=__geoBuf(), tips=[];
  var H=10.5+R()*3.4, lean=(R()-.5)*.05, la=R()*6.28;
  __tube(B,new THREE.Vector3(0,-.15,0),new THREE.Vector3(0,.4,0),.34,.22,8,.8);
  var p=new THREE.Vector3(0,.35,0), nodes=[];
  for(var s=0;s<6;s++){
    var q=new THREE.Vector3(Math.cos(la)*lean*(s+1)*1.6+(R()-.5)*.12,.35+(H-.35)*(s+1)/6,
      Math.sin(la)*lean*(s+1)*1.6+(R()-.5)*.12);
    __tube(B,p,q,.21-s*.03,.18-s*.03,7,.88); p=q; nodes.push(p.clone());
  }
  /* 杨树: 枝从 2.4m 起一层层斜上抱干, 下宽上尖, 中间有缺口 */
  for(var i=0;i<26;i++){
    var y=2.3+Math.pow(i/25,.92)*(H-2.9), f=(y-2.3)/(H-2.3);
    var az=i*2.4+R()*.9, reach=(1.75*(1-f*.72)+.3)*(.75+R()*.55);
    var from=new THREE.Vector3(Math.cos(la)*lean*y,y,Math.sin(la)*lean*y);
    var br=__grow(B,R,from,new THREE.Vector3(Math.cos(az)*.62,.95+R()*.4,Math.sin(az)*.62),
      reach*1.5,.045*(1-f*.5),.008,2,.26,.22);
    if(R()<.9)tips.push({p:br.end,s:1.35+R()*.7});
    if(R()<.72)tips.push({p:br.pts[1].clone().add(new THREE.Vector3((R()-.5)*.5,.3,(R()-.5)*.5)),s:1.15+R()*.6});
  }
  tips.push({p:new THREE.Vector3(p.x,H+.25,p.z),s:1.2});
  tips.forEach(function(t,ti2){if(LOWGPU&&ti2%5<3)return;__cluster(F,R,t.p,t.s,{cards:R()<.5?3:2,pitch:(R()-.5)*.5})});
  return {bark:B.build(),leaf:F.build(),tips:tips,h:H,kind:"leaf"};
}
function __pineProto(seed){
  var R=__rng(seed), B=__geoBuf(), F=__geoBuf(), tips=[];
  var H=4.4+R()*1.5, lean=.1+R()*.16, la=R()*6.28;
  __tube(B,new THREE.Vector3(0,-.12,0),new THREE.Vector3(0,.3,0),.3,.2,8,.72);
  var p=new THREE.Vector3(0,.26,0), nodes=[p.clone()];
  for(var s=0;s<4;s++){ /* 造型松的干是拧着上去的 */
    var q=new THREE.Vector3(Math.cos(la+s*1.15)*lean*(s+1)*.8,.26+(H-.26)*(s+1)/4,
      Math.sin(la+s*1.15)*lean*(s+1)*.8);
    __tube(B,p,q,.19-s*.04,.15-s*.04,7,.76); p=q; nodes.push(p.clone());
  }
  /* 云片: 横枝末端一层层扁垫, 大小高低都不对称 */
  var pads=5+((R()*3)|0);
  for(var i=0;i<pads;i++){
    var f=i/(pads-1), node=nodes[1+Math.min(3,(f*3.4)|0)];
    var az=la+i*2.25+(R()-.5)*.8, reach=(2.1-f*1.15)*(.8+R()*.5);
    var br=__grow(B,R,node.clone().add(new THREE.Vector3(0,-.15+R()*.4,0)),
      new THREE.Vector3(Math.cos(az),.12+R()*.3,Math.sin(az)),reach,.06,.014,2,.2,.3);
    var size=(2.3-f*.9)*(.85+R()*.4);
    tips.push({p:br.end,s:size});
    for(var c=0;c<3;c++)
      __cluster(F,R,br.end.clone().add(new THREE.Vector3((R()-.5)*size*.55,(R()-.5)*.22,(R()-.5)*size*.55)),
        size*(.72+R()*.3),{cards:2,flat:true,pitch:(c===0?-1.18:-.62)+R()*.4,tint:.95});
    if(R()<.7)__cluster(F,R,br.pts[1].clone().add(new THREE.Vector3(0,.22,0)),size*.6,
      {cards:2,flat:true,pitch:-.45+R()*.5,tint:.8});
  }
  __cluster(F,R,new THREE.Vector3(p.x,H+.28,p.z),1.35,{cards:3,flat:true,pitch:-.3});
  return {bark:B.build(),leaf:F.build(),tips:tips,h:H,kind:"needle"};
}
/* ============ 风场 (2026-12-23 继续做 A36) ============
   以前树冠焊死、国旗自顾自飘、落叶匀速斜落、雨雪直上直下, 各演各的。
   现在全校一个风: 强度按天气定基数 (晴微风/黄昏更静/雪夜有风/下雨最劲),
   三层正弦叠出阵风——一阵过来树冠整排压过去再弹回来, 不是每棵各晃各的:
   着色器里相位按世界坐标取, 阵风波前横扫校园。同一强度喂给国旗/云/
   落叶/雨斜/雪飘 (06b tick), 风向统一往东偏南。纯逻辑 windGust 可单测。 */
var __windU={value:0}, __windS={value:.3}, __windT=0;
window.__windNow=.3;
function windGust(t,w){
  var base=w==="rain"?1.0:w==="snow"?.62:w==="fog"?.12:w==="dusk"?.3:.38;   /* 雾天没风, 雾才聚得住 (A50) */
  var g=.72+.28*Math.sin(t*.37)+.18*Math.sin(t*.91+1.7)+.1*Math.sin(t*2.3+.6);
  return base*Math.max(.25,Math.min(1.3,g));
}
function updateWind(dt){
  __windT+=dt;
  var w=(typeof weather!=="undefined")?weather:"clear";
  var target=windGust(__windT,w);
  __windS.value+=(target-__windS.value)*Math.min(1,dt*1.6);   /* 切天气风慢慢起/落, 不跳变 */
  __windU.value=__windT;
  window.__windNow=__windS.value;
}
/* 树冠/积雪盖共用同一注入: 越高晃得越多, 干基不动; 雪盖跟着冠走不脱开 */
function windify(m){
  m.onBeforeCompile=function(sh){
    sh.uniforms.uWindT=__windU; sh.uniforms.uWindS=__windS;
    sh.vertexShader="uniform float uWindT;uniform float uWindS;\n"+
      sh.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n"+
      "vec4 wp4=modelMatrix*vec4(transformed,1.0);\n"+
      "float hgt=smoothstep(1.2,6.5,transformed.y);\n"+
      "float ph=wp4.x*0.11+wp4.z*0.07;\n"+
      "float sw=sin(uWindT*1.6+ph)*0.6+sin(uWindT*2.9+ph*1.7+transformed.y*0.8)*0.4;\n"+
      "transformed.x+=sw*0.085*uWindS*hgt;\n"+
      "transformed.z+=cos(uWindT*1.25+ph)*0.06*uWindS*hgt;\n"+
      "transformed.y+=sin(uWindT*2.2+ph+transformed.x)*0.02*uWindS*hgt;");
  };
  m.customProgramCacheKey=function(){return "windcrown"};
  return m;
}
/* seed 0..1 (位置哈希): 选原型 + 转角 + 高宽分开变, 同一排也不复制 */
function makeTree(kind,seed,bare){
  /* 重做 (学原作): 树是原语——锥干+分枝+几团低多边形树冠, 纯色平涂, 顶点色合并。
     旧版叶簇卡片远看是黑碎纸、近看透光, 同学说假; 干净的团冠+真阴影反而像。
     一棵树只剩干/冠/雪三个网格 (原作的批次预算), 行道树高7-8m 冠幅5m,
     杨树10m窄冠, 造型松云片; 雪夜冠上积雪。 */
  var R=__rng(1000+((seed*99991)|0)), g=new THREE.Group();
  g.userData.kind=kind;   /* 落叶积层分松树/落叶乔木 (A38) */
  var greens=kind==="pine"?[0x2f4d33,0x38583a,0x426344]:[0x3f6134,0x4a6e3a,0x577a41,0x64864a];
  window.__treeSnow=window.__treeSnow||[];
  var trunkGeos=[], crownGeos=[], snowGeos=[], blobSpecs=[], _c=new THREE.Color();
  function paint(geo,hex){
    _c.setHex(hex).multiplyScalar(.68); var n=geo.attributes.position.count, arr=new Float32Array(n*3);
    for(var i=0;i<n;i++){arr[i*3]=_c.r;arr[i*3+1]=_c.g;arr[i*3+2]=_c.b}
    geo.setAttribute("color",new THREE.Float32BufferAttribute(arr,3)); return geo;
  }
  function xform(geo,x,y,z,rx,ry,rz,sx,sy,sz){
    var m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0,ry||0,rz||0)),
      new THREE.Vector3(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz));
    geo.applyMatrix4(m); return geo;
  }
  function trunkSeg(x,y,z,r1,r2,h,rx,rz){
    trunkGeos.push(xform(new THREE.CylinderGeometry(r2,r1,h,7),x,y,z,rx,0,rz));
  }
  function blob(x,y,z,r,sy,mi){
    var rx=R()*3, ry=R()*3, rz=R()*3;
    blobSpecs.push({x:x,y:y,z:z,r:r,sy:sy||.86});
    /* 叶卡镂空 (A472): 团块只当暗色内芯 (缩到 .74), 外层叶卡壳
       alphaTest .35 镂空, 天空从枝叶缝透出; 内芯压暗衬进深,
       不再是整团实心绿球。雪盖仍按原冠面走。 */
    crownGeos.push(paint(xform(new THREE.IcosahedronGeometry(r*.74,1),x,y,z,rx,ry,rz,1,sy||.86,1),
      greens[mi%greens.length]));
    snowGeos.push(xform(new THREE.IcosahedronGeometry(r*.92,1),x,y+r*(sy||.86)*.42,z,rx,ry,rz,1,.34,1));
  }
  /* 干冠衔接 (2026-12-23 用户截图: 树干和树叶分离): 旧版分枝细短够不到冠底,
     隆冬收冠 (scale .6) 又把冠底抬高, 干顶与冠之间悬空。现分枝加长加粗伸进
     冠团、补中央主干直插冠心 (夏藏冠里、冬露枝), 收冠枢轴下移 (见 __styleTree),
     全校树都走 makeTree, 一处修全校。 */
  if(kind==="poplar"){
    trunkSeg(0,1.9,0,.2,.1,3.8,0,(R()-.5)*.06);
    trunkSeg(0,4.4,0,.09,.04,2.4,0,(R()-.5)*.05);          /* 主干直插冠心 */
    for(var pb=0;pb<3;pb++){ var pa=pb*2.1+R()*.8;
      trunkSeg(Math.cos(pa)*.45,4.0,Math.sin(pa)*.45,.06,.03,1.6,
        Math.sin(pa)*.7,-Math.cos(pa)*.7); }
    if(!bare){ blob(0,4.6,0,1.25,1.7,0); blob(.35,6.6,.15,1.1,1.8,1);
      blob(-.25,8.4,-.1,.92,1.9,2); blob(0,10.0,0,.62,1.8,3); }
  }else if(kind==="pine"){
    trunkSeg(0,1.1,0,.22,.13,2.2,0,.16);
    trunkSeg(.32,2.6,0,.12,.07,1.7,0,-.3);
    trunkSeg(.1,3.9,0,.07,.035,1.8,0,-.12);                /* 主干续进云片冠 */
    if(!bare){ blob(-.9,3.1,.3,1.5,.34,0); blob(1.0,3.7,-.3,1.35,.34,1);
      blob(-.3,4.5,-.5,1.2,.36,2); blob(.35,5.3,.2,1.0,.4,1); }
  }else{
    trunkSeg(0,1.35,0,.26,.15,2.7,0,(R()-.5)*.08);
    trunkSeg(0,3.6,0,.13,.06,2.2,(R()-.5)*.07,(R()-.5)*.07);   /* 中央主干插进冠心 */
    for(var b=0;b<4;b++){ var a=b*1.7+R()*.8;
      trunkSeg(Math.cos(a)*.85,3.45,Math.sin(a)*.85,.11,.045,2.7,
        Math.sin(a)*.58,-Math.cos(a)*.58); }
    if(!bare){
      blob(0,5.6,0,2.25,.88,1);
      for(var c=0;c<5;c++){ var a2=c*1.26+R()*.7, d=1.55+R()*.7;
        blob(Math.cos(a2)*d,4.5+R()*1.5,Math.sin(a2)*d,1.35+R()*.55,.85,c); }
      blob((R()-.5)*1.2,7.3,(R()-.5)*1.2,1.45,.82,3);
    }
  }
  var merge=THREE.BufferGeometryUtils.mergeGeometries;
  var trunk=new THREE.Mesh(merge(trunkGeos),mat(kind==="pine"?0x5a4636:0x6a5644,.95));
  trunk.castShadow=true; trunk.receiveShadow=true; g.add(trunk);
  var crownMat=windify(__stdMat({vertexColors:true,roughness:1,flatShading:true}));
  /* 叶卡壳 (A472): 现有叶簇/松针图集 (自绘), alphaTest .35 镂空透光;
     每簇 2 卡交叉, 簇数按档位降 (桌面4/手机3/低配2 每团), 卡面
     约团半径 .78 倍, 重叠层数压在约 3 层内防像素开销爆。阴影深度
     材质同贴图同 alphaTest, 地上是斑驳叶影不是方卡影。 */
  var leafMat2=null, leafMesh=null;
  if(blobSpecs.length){
    var _tm=__treeMaterials(), _tex=kind==="pine"?_tm.needle.map:_tm.leaf.map;
    var F=__geoBuf();
    var perBlob=LOWGPU?2:(IS_PHONE?3:4);
    if(kind==="pine")perBlob=LOWGPU?2:3;
    if(kind==="poplar"&&!LOWGPU&&!IS_PHONE)perBlob=5;
    blobSpecs.forEach(function(bs){
      for(var ci=0;ci<perBlob;ci++){
        var th=R()*6.283, ph=Math.acos(2*R()-1);
        if(kind==="pine")ph*=.55;   /* 松云片叶卡铺在垫面朝上 */
        var dx=Math.sin(ph)*Math.cos(th), dy=Math.cos(ph), dz=Math.sin(ph)*Math.sin(th);
        __cluster(F,R,new THREE.Vector3(bs.x+dx*bs.r*.9,bs.y+dy*bs.r*bs.sy*.9,bs.z+dz*bs.r*.9),
          Math.max(.85,bs.r*.78),{cards:2,flat:kind==="pine",
            pitch:kind==="pine"?-.75+R()*.5:undefined,tint:1.02});
      }
    });
    leafMat2=windify(__stdMat({map:_tex,alphaTest:.35,side:THREE.DoubleSide,
      vertexColors:true,roughness:1,metalness:0}));
    leafMesh=new THREE.Mesh(F.build(),leafMat2);
    leafMesh.castShadow=true; leafMesh.receiveShadow=true;
    window.__leafDepthMats=window.__leafDepthMats||{};
    var _dk=kind==="pine"?"needle":"leaf";
    if(!window.__leafDepthMats[_dk])
      window.__leafDepthMats[_dk]=new THREE.MeshDepthMaterial({
        depthPacking:THREE.RGBADepthPacking,map:_tex,alphaTest:.35});
    leafMesh.customDepthMaterial=window.__leafDepthMats[_dk];
    g.add(leafMesh);
    window.__foliageStats=window.__foliageStats||{trees:0,cards:0};
    window.__foliageStats.trees++;
    window.__foliageStats.cards+=blobSpecs.length*perBlob*2;
  }
  if(crownGeos.length){
    var crown=new THREE.Mesh(merge(crownGeos),crownMat);
    crown.castShadow=true; crown.receiveShadow=true; g.add(crown);
    var cap=new THREE.Mesh(merge(snowGeos),
      windify(__stdMat({color:0xeef1f6,roughness:.95,flatShading:true})));
    cap.visible=(typeof snow!=="undefined"&&snow); g.add(cap); __treeSnow.push(cap);
    g.userData.crown=crown;
    /* 四季树冠注册 (A37): 材质色乘顶点色换季, 冠团绕冠心缩放显疏密,
       雪盖同变换跟着冠走; 迟建的树 (窗外景) 立刻按当前季节上色 */
    var _se={mat:crownMat,mats:leafMat2?[crownMat,leafMat2]:[crownMat],
      crown:crown,leaf:leafMesh,cap:cap,kind:kind,
      cy:kind==="poplar"?5.4:kind==="pine"?4.0:4.6,   /* 收冠枢轴压到枝顶附近, 冠底不抬离干顶 (A55) */
      jr:.92+((seed*7919)%1)*.16, jg:.94+((seed*104729)%1)*.12};
    window.__seasonTrees=window.__seasonTrees||[];
    window.__seasonTrees.push(_se);
    if(window.__treeLookCur)__styleTree(_se,window.__treeLookCur);
  }
  g.rotation.y=R()*6.28;
  g.userData.crownMats=leafMat2?[crownMat,leafMat2]:[crownMat];
  g.userData.crownR=kind==="poplar"?1.7:kind==="pine"?2.4:3.9;   /* 按冠团最远点算, 淡出/净距都用真半径 */
  g.userData.crownY=kind==="poplar"?6.8:kind==="pine"?4.0:5.6;
  var _ts=kind==="broad"?.84:kind==="poplar"?.92:1;
  g.userData.hVar=(.9+R()*.22)*_ts; g.userData.wVar=(.88+R()*.28)*_ts;
  return g;
}
/* ============ 四季树冠 (2026-12-23 继续做 A37) ============
   以前只有飘落的叶子换颜色, 树冠本身一年四季夏绿: 深秋院落金黄一片
   飘, 头顶还是盛夏的绿; 雪夜海棠粉花照开、花坛红花照开, 十二月漫游
   也是满树绿。现在落叶乔木 (阔叶/杨树) 跟季节走——初秋泛黄、深秋
   金黄、初冬褐而疏、隆冬灰褐收冠露枝、初春嫩绿、海棠季开花、初夏
   回满绿; 松树常青只在冬天压暗一点。海棠花只在春天、花坛花冬天收,
   落叶量也随季节 (盛夏只有零星、深秋最密、冬天不飘)。
   高三按关键日季节 (SEASONS.tree), 漫游/菜单按新郑真实月份, 开雪
   强制冬景。切换渐变约两秒, 不跳变。纯逻辑 seasonTreeLook /
   treeLookForMonth / lerpTreeLook 可单测。
   A38 四季地面: 树冠换了季、草坪还是盛夏绿同样对不上——天然草坪/
   草丛/中央绿化带跟季节枯荣 (冬枯黄、深秋金黄、初春黄绿返青),
   绿篱常青只压暗, 落叶乔木下积一层落叶 (深秋最厚、海棠季花瓣、
   隆冬残叶, 雪天藏到雪下)。足球场人造草四季常绿, 不动。 */
/*__SEASON_TREE_PURE__*/
/* tint 是乘在夏绿顶点色上的倍数: 底色绿 G/R≈2.1, 秋冬要把 R 拉到
   2~4.6 倍才压得过绿 (探针截图实测 1.12 倍还是绿, 按目标色反算) */
/* grass/hedge 同样是乘在夏绿底色上的倍数 (草纹底 G/R≈1.37, 枯黄要
   R 反超 G); litter 是树下落叶积层浓度, litterRgb 积层色 (隆冬飘叶
   色是雪白不能拿来染积层, 单独给残叶褐) */
var __TREE_LOOKS={
  earlyAutumn:{tint:[2.6,1.45,.55],pine:[1,1,1],scale:.97,fall:.45,bloom:0,flowers:1,leaf:0xc8a44e,grass:[1.45,1.1,.6],hedge:[.96,.98,.88],litter:.55,litterC:0xb0823e},
  deepAutumn:{tint:[4.6,1.15,.35],pine:[1,1,1],scale:.9,fall:1,bloom:0,flowers:1,leaf:0xb5762e,grass:[1.9,1.15,.5],hedge:[.94,.95,.85],litter:1,litterC:0xa06a30},
  earlyWinter:{tint:[2.6,.72,.6],pine:[.88,.92,.88],scale:.76,fall:.5,bloom:0,flowers:0,leaf:0x8a6a3a,grass:[1.85,.95,.55],hedge:[.86,.9,.84],litter:.85,litterC:0x7d5a34},
  winter:{tint:[2.0,.68,1.4],pine:[.8,.86,.84],scale:.6,fall:0,bloom:0,flowers:0,leaf:0xdde6ee,grass:[1.7,.88,.62],hedge:[.82,.88,.8],litter:.45,litterC:0x6e5638},
  earlySpring:{tint:[1.55,1.7,1.15],pine:[.95,1,.95],scale:.8,fall:.1,bloom:0,flowers:0,leaf:0x9ab86a,grass:[1.25,1.05,.7],hedge:[.95,1.04,.9],litter:.25,litterC:0x77603c},
  bloom:{tint:[1.25,1.4,1.05],pine:[1,1,1],scale:.92,fall:.22,bloom:1,flowers:1,leaf:0xe8b7c8,grass:[.95,1.1,.95],hedge:[1,1.05,.95],litter:.18,litterC:0xd9a7b8},
  springRain:{tint:[1.0,1.18,.95],pine:[1,1,1],scale:.98,fall:.15,bloom:1,flowers:1,leaf:0x7aa85c,grass:[.92,1.08,.9],hedge:[1,1.04,.95],litter:.06,litterC:0x8a7a4e},
  earlySummer:{tint:[.97,1.06,.95],pine:[1,1,1],scale:1,fall:.08,bloom:0,flowers:1,leaf:0x5c9a4c,grass:[.95,1.05,.92],hedge:[1,1.02,.96],litter:0,litterC:0x8a7a4e},
  summer:{tint:[1,1,1],pine:[1,1,1],scale:1,fall:.06,bloom:0,flowers:1,leaf:0x4c8a44,grass:[1,1,1],hedge:[1,1,1],litter:0,litterC:0x8a7a4e}
};
function seasonTreeLook(key){
  var L=__TREE_LOOKS[key]||__TREE_LOOKS.summer;
  return {tint:L.tint.slice(),pine:L.pine.slice(),scale:L.scale,fall:L.fall,
    bloom:L.bloom,flowers:L.flowers,
    leafRgb:[((L.leaf>>16)&255)/255,((L.leaf>>8)&255)/255,(L.leaf&255)/255],
    grass:L.grass.slice(),hedge:L.hedge.slice(),litter:L.litter,
    litterRgb:[((L.litterC>>16)&255)/255,((L.litterC>>8)&255)/255,(L.litterC&255)/255]};
}
function treeLookForMonth(m){
  var key=m===9?"earlyAutumn":m===10?"deepAutumn":m===11?"earlyWinter":
    m===12||m===1?"winter":m===2?"earlySpring":m===3?"bloom":
    m===4?"springRain":m===5?"earlySummer":"summer";
  return seasonTreeLook(key);
}
function lerpTreeLook(a,b,t){
  function L(x,y){return x+(y-x)*t}
  function L3(x,y){return [L(x[0],y[0]),L(x[1],y[1]),L(x[2],y[2])]}
  return {tint:L3(a.tint,b.tint),pine:L3(a.pine,b.pine),scale:L(a.scale,b.scale),
    fall:L(a.fall,b.fall),bloom:L(a.bloom,b.bloom),flowers:L(a.flowers,b.flowers),
    leafRgb:L3(a.leafRgb,b.leafRgb),grass:L3(a.grass,b.grass),
    hedge:L3(a.hedge,b.hedge),litter:L(a.litter,b.litter),
    litterRgb:L3(a.litterRgb,b.litterRgb)};
}
/*__SEASON_TREE_PURE_END__*/
function __styleTree(e,look){
  var t=e.kind==="pine"?look.pine:look.tint;
  (e.mats||[e.mat]).forEach(function(m){m.color.setRGB(t[0]*e.jr,t[1]*e.jg,t[2])});
  var s=e.kind==="pine"?1:look.scale;      /* 松树常青不收冠 */
  [e.crown,e.leaf,e.cap].forEach(function(o){
    if(!o)return;
    o.scale.set(s,s,s); o.position.y=e.cy*(1-s);
    if(!o.matrixAutoUpdate){o.updateMatrix();   /* A152/A154 冻结后换季手动刷本地+世界矩阵 */
      if(o.parent)o.matrixWorld.multiplyMatrices(o.parent.matrixWorld,o.matrix)}
  });
}
function __applyTreeLook(look){
  (window.__seasonTrees||[]).forEach(function(e){__styleTree(e,look)});
  (window.__bloomMeshes||[]).forEach(function(m){m.visible=look.bloom>.5});
  (window.__flowerMeshes||[]).forEach(function(m){m.visible=look.flowers>.5});
  window.__leafFall=look.fall;
  if(typeof leafPts!=="undefined"&&leafPts){
    leafPts.material.opacity=.75*look.fall;
    leafPts.material.color.setRGB(look.leafRgb[0],look.leafRgb[1],look.leafRgb[2]);
  }
  __applyGroundLook(look);
}
/* 四季地面 (A38): 草面材质在 __grassMat/草丛/中央绿化带处登记
   {m,base}, 这里按季节倍数染; 绿篱记原色乘常青倍数 (雪天让位积雪白,
   不捕获白当原色); 落叶积层懒建——首次上色时全校树已种完, 按
   __treeCrowns 里落叶乔木 (松树不积) 一次实例化, 一份 draw。 */
function __applyGroundLook(look){
  (window.__grassMats||[]).forEach(function(e){
    e.m.color.setRGB(e.base[0]*look.grass[0],e.base[1]*look.grass[1],e.base[2]*look.grass[2]);
  });
  var snowOn=(typeof snow!=="undefined"&&snow);
  if(!snowOn)(window.__hedges||[]).forEach(function(h){
    if(!h.material||!h.material.color)return;
    if(!h.userData.__hedgeBase)
      h.userData.__hedgeBase=[h.material.color.r,h.material.color.g,h.material.color.b];
    var b=h.userData.__hedgeBase;
    h.material.color.setRGB(b[0]*look.hedge[0],b[1]*look.hedge[1],b[2]*look.hedge[2]);
  });
  if(!window.__litterMesh&&typeof __treeCrowns!=="undefined"&&__treeCrowns.length>20)
    __buildLitter();
  if(window.__litterMesh){
    var lm=window.__litterMesh;
    lm.visible=look.litter>.02&&!snowOn;
    lm.material.opacity=look.litter*.9;
    lm.material.color.setRGB(look.litterRgb[0],look.litterRgb[1],look.litterRgb[2]);
  }
}
function __buildLitter(){
  var spots=__treeCrowns.filter(function(t){return t.kind!=="pine"});
  if(!spots.length)return;
  var tex=canvasTex(256,256,function(g,W,H){
    g.clearRect(0,0,W,H);
    var sd=20261238; function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
    var cols=["#c9b088","#b89a6c","#a8875c","#d4be96","#9a7c52","#c2a878"];
    for(var i=0;i<2600;i++){ /* 一片片落叶: 中心密、边缘疏 */
      var a=R()*6.283, d=Math.pow(R(),.55)*118;
      var x=128+Math.cos(a)*d, y=128+Math.sin(a)*d*.92;
      g.save(); g.translate(x,y); g.rotate(R()*6.283);
      g.globalAlpha=.5+R()*.5; g.fillStyle=cols[(R()*cols.length)|0];
      g.beginPath(); g.ellipse(0,0,2.2+R()*3.4,1.2+R()*1.8,0,0,6.283); g.fill();
      g.restore();
    }
    g.globalAlpha=1; g.globalCompositeOperation="destination-in";
    var gr=g.createRadialGradient(128,128,30,128,128,126);
    gr.addColorStop(0,"rgba(0,0,0,1)"); gr.addColorStop(.72,"rgba(0,0,0,.85)");
    gr.addColorStop(1,"rgba(0,0,0,0)");
    g.fillStyle=gr; g.fillRect(0,0,W,H);
  });
  var geo=new THREE.CircleGeometry(1,20); geo.rotateX(-Math.PI/2);
  var m=__stdMat({map:tex,transparent:true,opacity:0,
    depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-1});
  var inst=new THREE.InstancedMesh(geo,m,spots.length);
  var m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),
      v=new THREE.Vector3(),sc=new THREE.Vector3(),col=new THREE.Color();
  spots.forEach(function(t,i){
    var h1=Math.abs(Math.sin(t.x*12.9898+t.z*78.233)*43758.5453)%1;
    var h2=Math.abs(Math.sin(t.x*26.651+t.z*11.135)*28001.8384)%1;
    var r=t.r*(.82+h1*.45);
    e.set(0,h2*6.283,0); q.setFromEuler(e);
    v.set(t.x,.092,t.z); sc.set(r,1,r*(.74+h2*.4));
    m4.compose(v,q,sc); inst.setMatrixAt(i,m4);
    var k=.78+h1*.4; col.setRGB(k,k*(.92+h2*.12),k*.88); inst.setColorAt(i,col);
  });
  inst.instanceMatrix.needsUpdate=true;
  if(inst.instanceColor)inst.instanceColor.needsUpdate=true;
  inst.receiveShadow=true; inst.renderOrder=2; inst.visible=false;
  __freeze(inst);
  scene.add(inst); window.__litterMesh=inst;
}
var __treeSeasonSettled=false;
function applyTreeSeason(look,instant){
  window.__treeLookTgt=look;
  if(instant||!window.__treeLookCur){
    window.__treeLookCur=lerpTreeLook(look,look,0);
    __applyTreeLook(window.__treeLookCur);
    __treeSeasonSettled=true;
  }else __treeSeasonSettled=false;
}
function updateTreeSeason(dt){
  /* 季节渐变结束就停算: 以前稳定后仍每帧遍历全校树冠/草坪/绿篱重刷颜色 */
  if(__treeSeasonSettled)return;
  var cur=window.__treeLookCur,tgt=window.__treeLookTgt;
  if(!cur||!tgt)return;
  var k=1-Math.exp(-dt*1.4);
  if(k<.001)return;
  var next=lerpTreeLook(cur,tgt,k);
  if(Math.abs(next.scale-tgt.scale)<.002&&Math.abs(next.tint[0]-tgt.tint[0])<.01){
    next=lerpTreeLook(tgt,tgt,0);
    __treeSeasonSettled=true;
  }
  window.__treeLookCur=next;
  __applyTreeLook(next);
}
var __treeCrowns=[];
function __placeTree(g,x,z,s,parent){
  g.position.set(x,0,z);
  g.scale.set((s||1)*g.userData.wVar,(s||1)*g.userData.hVar,(s||1)*g.userData.wVar*(0.92+((Math.abs(Math.sin(x*7.3+z*3.1))*37)%1)*.16));
  (parent||scene).add(g);
  __freezeTree(g);   /* A152: 树摆好不动, 冠换季缩放走 __styleTree 手动刷矩阵 */
  if(!parent&&g.userData.crown){
    __treeCrowns.push({m:g.userData.crownMats,crown:g.userData.crown,x:x,z:z,kind:g.userData.kind,
      r:Math.max(1.6,(g.userData.crownR||3)*g.scale.x*.9),
      cy:(g.userData.crownY||5.5)*g.scale.y,op:1});
  }
  return g;
}
/* 树冠遮挡淡出: 镜头和人之间 / 贴着镜头 / 人钻到树底下的那棵淡到能看路,
   走开自己长回来。树干碰撞照旧只有树干粗细, 不扩大。 */
var __treeFadeAcc=0;
function updateTreeFade(dt){
  if(typeof player==="undefined"||!player)return;
  /* A152: 全校树每帧遍历算淡出太费, 累计 .07s 算一轮、dt 放大
     淡入淡出速度不变 (镜头贴树时最多晚 70ms 开始淡, 看不出)。 */
  __treeFadeAcc+=dt;
  if(__treeFadeAcc<.07)return;
  dt=__treeFadeAcc; __treeFadeAcc=0;
  var C=camera.position, px=player.position.x, pz=player.position.z, py=player.position.y+1.5;
  var inMenu=(typeof mode!=="undefined"&&mode==="menu");
  var sx=px-C.x, sz=pz-C.z, seg2=sx*sx+sz*sz;
  for(var i=0;i<__treeCrowns.length;i++){
    var t=__treeCrowns[i], want=1;
    if(!inMenu){
      var dx=t.x-px, dz=t.z-pz;
      if(dx*dx+dz*dz<900){                       /* 30m 外的不用算 */
        var cx=t.x-C.x, cz=t.z-C.z, dCam=Math.hypot(cx,cz);
        if(dCam<t.r+2.2&&Math.abs(C.y-t.cy)<t.r+2.0)want=.10;          /* 树冠贴镜头 */
        else if(seg2>1){
          var u=(cx*sx+cz*sz)/seg2;
          if(u>.02&&u<.99){
            var ex=C.x+sx*u-t.x, ez=C.z+sz*u-t.z, ey=C.y+(py-C.y)*u;
            /* 不只正挡住人才淡: 树冠压到画面边缘也淡, 不然总有一片叶子糊在眼前 */
            if(Math.hypot(ex,ez)<t.r*1.35&&Math.abs(ey-t.cy)<t.r*1.25)want=.10;
          }
        }
        if(want===1&&Math.hypot(dx,dz)<t.r*.85&&player.position.y<t.cy)want=.34; /* 在树底下, 看得见路口和楼门 */
      }
    }
    if(t.op!==want){
      t.op+=Math.max(-dt*3.2,Math.min(dt*3.2,want-t.op));
      var faded=t.op<.995;
      (Array.isArray(t.m)?t.m:[t.m]).forEach(function(m){
        if(faded!==!!m.transparent){m.transparent=faded; m.depthWrite=!faded; m.needsUpdate=true;}
        m.opacity=faded?t.op:1;
      });
    }
  }
}
/* 室内遮挡淡出: 镜头和人之间的墙/隔断/家具自动变透明, 不再糊一面墙。
   材质是共享缓存的, 淡出前给该 mesh 换一份克隆材质, 恢复时换回原材质。 */
var __fadedIndoor=[], __indoorFadeT=0, __raycaster=null;
var __occList=null, __occAge=9;
/* 遮挡名单 (A160): 以前每 .08s 对 buildingG/interiorG 整树射线,
   InstancedMesh 的 raycast 会逐实例算矩阵——整栋楼几千个课桌椅
   实例每秒扫十二遍, 而命中过滤本来就把实例网格排除在淡出之外,
   纯白扫。现在先筛一份真遮挡物名单 (非实例、够大块、非透明:
   墙/楼板/栏板/门扇), 射线只查名单; 名单每 1.5s 重筛一次,
   换楼换房间自动跟上。淡出效果与旧版一致。 */
function __occluders(groups,dt){
  __occAge+=dt;
  if(__occList&&__occAge<1.5)return __occList;
  __occAge=0; __occList=[];
  groups.forEach(function(gr){gr.traverse(function(m){
    if(!m.isMesh||m.isInstancedMesh||Array.isArray(m.material))return;
    var mat0=m.userData.__origMat||m.material;
    if(!mat0||mat0.transparent)return;
    if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();
    if(m.geometry.boundingSphere.radius<.55)return;   /* 小物件/人物部件不挡镜头 */
    __occList.push(m);
  })});
  return __occList;
}
function __restoreIndoorFade(){
  __fadedIndoor.forEach(function(m){
    if(m.userData.__origMat){m.material=m.userData.__origMat; delete m.userData.__origMat;}
  });
  __fadedIndoor=[];
}
function updateIndoorFade(dt){
  if(typeof indoor==="undefined"||!indoor||typeof firstPerson!=="undefined"&&firstPerson){
    if(__fadedIndoor.length)__restoreIndoorFade();
    return;
  }
  __indoorFadeT-=dt; if(__indoorFadeT>0)return; __indoorFadeT=.08;
  if(!__raycaster){__raycaster=new THREE.Raycaster(); __raycaster.camera=camera}
  var head=new THREE.Vector3(player.position.x,player.position.y+1.45,player.position.z);
  var dir=head.clone().sub(camera.position), dist=dir.length();
  if(dist<.6){if(__fadedIndoor.length)__restoreIndoorFade();return}
  __raycaster.set(camera.position,dir.normalize());
  __raycaster.far=Math.max(.1,dist-.35);
  var groups=[];
  if(typeof interiorG!=="undefined"&&interiorG.visible)groups.push(interiorG);
  if(typeof buildingG!=="undefined"&&buildingG.visible)groups.push(buildingG);
  if(!groups.length)return;
  var hits=__raycaster.intersectObjects(__occluders(groups,.08),false), now=[];   /* .08=本函数节流间隔 */
  for(var i=0;i<hits.length;i++){
    var m=hits[i].object;
    if(!m.isMesh||m.isInstancedMesh||Array.isArray(m.material)||m.material.transparent||now.indexOf(m)>=0)continue;
    now.push(m);
  }
  __fadedIndoor.slice().forEach(function(m){
    if(now.indexOf(m)<0){
      if(m.userData.__origMat){m.material=m.userData.__origMat; delete m.userData.__origMat;}
      __fadedIndoor.splice(__fadedIndoor.indexOf(m),1);
    }
  });
  now.forEach(function(m){
    if(!m.userData.__origMat){
      m.userData.__origMat=m.material;
      var fm=m.material.clone(); fm.transparent=true; fm.opacity=.14; fm.depthWrite=false;
      m.material=fm;
      __fadedIndoor.push(m);
    }
  });
}
function __posSeed(x,z){return Math.abs(Math.sin(x*12.9898+z*78.233)*43758.5453)%1}
/* 行政楼前造型松 (大门照片: 拧干 + 云片, 不是绿伞) */
function pine(x,z,s,parent){
  var g=__placeTree(makeTree("pine",__posSeed(x,z)),x,z,(s||1)*1.08,parent);
  if(!parent)colliders.push({x1:x-.35,x2:x+.35,z1:z-.35,z2:z+.35});
  return g;
}
function nameSprite(text,scale,fg){
  var t=canvasTex(512,112,function(g,W,H){
    g.fillStyle="rgba(13,22,40,.88)"; __rr(g,56,18,W-112,66,10); g.fill();
    g.strokeStyle="rgba(232,192,122,.85)"; g.lineWidth=3; g.stroke();
    g.fillStyle=fg||"#f4efe4"; g.font="600 38px 'PingFang SC','Microsoft YaHei',sans-serif";
    g.textAlign="center"; g.textBaseline="middle"; g.fillText(text,W/2,53);
    g.fillStyle="rgba(232,192,122,.9)"; g.beginPath(); g.moveTo(W/2-9,84); g.lineTo(W/2+9,84); g.lineTo(W/2,104); g.fill();
  });
  var s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));
  var _sc=(scale||13)*.74; s.scale.set(_sc,_sc*112/512,1); return s;
}
var ROOF=0x35597c, BLUE=0x1b9bd2;
var stairGlassM=__stdMat({color:0x4d657c,roughness:.18,metalness:.3});
var __unusedStairTex=__stdMat({map:canvasTex(192,384,function(g,W,H){
  var gr=g.createLinearGradient(0,0,W,0);
  gr.addColorStop(0,"#1e2e47");gr.addColorStop(.5,"#4a6484");gr.addColorStop(1,"#22344e");
  g.fillStyle=gr; g.fillRect(0,0,W,H);
  g.fillStyle="#e7dcc4";
  for(var i=0;i<=6;i++)g.fillRect(0,i*H/6-3,W,7);
  for(var x=0;x<W;x+=24)g.fillRect(x,0,3,H);
}),roughness:.2,metalness:.3});
/* 屋檐一排小红旗 (one alpha strip per eave, not one mesh per flag) */
var flagStripTex=canvasTex(512,72,function(g,W,H){
  g.clearRect(0,0,W,H);
  for(var i=0;i<8;i++){
    var x=14+i*64;
    g.fillStyle="#c8ccd2"; g.fillRect(x,4,2.6,H-4);
    g.fillStyle=i%2?"#c0271c":"#d8341f";
    g.beginPath(); g.moveTo(x+3,6);
    g.quadraticCurveTo(x+26,0,x+48,9);
    g.quadraticCurveTo(x+27,17,x+48,27);
    g.quadraticCurveTo(x+25,31,x+3,30); g.closePath(); g.fill();
    g.fillStyle="#f2c94c"; g.beginPath(); g.arc(x+4,4,3.4,0,7); g.fill();
  }
});
flagStripTex.wrapS=THREE.RepeatWrapping;
function building(o){
  var h=o.h||o.floors*3.4, grp=new THREE.Group(); grp.position.set(o.x,0,o.z); scene.add(grp);
  var style=o.style||"teach";
  /* 楼体 = 分色带实体 (学原作: 纯色色板 + 几何, 不贴立面图)。
     旧版盒子贴着画满窗的立面图, 外面又叠一层立体窗, 两套窗错位重影——
     同学说"诡异/假"就是这个。现在墙就是墙, 窗门柱栏板全是后面的实体原语阵列。
     分色对照照片: 教学楼灰首层+粉红砖+米白顶层+粗白腰线; 行政米白;
     宿舍红砖+米白顶层; 蓝顶馆红棕砖; 食堂红砖白板带。 */
  var FH0=h/o.floors;
  /* 照片纹理分色带 (2026-12-22): 墙面不再是纯色, 是真实照片裁的砖/石/砖贴面,
     按米重复; 分色对照照片不变: 教学灰首层+粉红砖+米白顶层, 行政米白砖,
     宿舍/两馆/食堂红棕砖, 浴室米白。tint 只微调色温, 纹理本体全校共用。 */
  var PAL={
    teach:{base:photoMat("block-grey",1.9,0xbfc2c4),main:photoMat("brick-pink",1.35),top:photoMat("brick-cream",1.5)},
    dorm:{base:photoMat("block-grey",1.9,0xb4b0a8),main:photoMat("brick-red",1.35,0xe8d8d0),top:photoMat("brick-cream",1.5)},
    grey:{base:photoMat("block-grey",1.9,0xc4c6c2),main:photoMat("brick-cream",1.5,0xe2e6e8),top:photoMat("brick-cream",1.5,0xe2e6e8)},
    hall:{base:photoMat("block-grey",1.9,0x9ea0a2),main:photoMat("brick-red",1.35),top:photoMat("brick-red",1.35)},
    canteen:{base:photoMat("block-grey",1.9,0xb8b0a2),main:photoMat("brick-red",1.35,0xf0e2d8),top:photoMat("brick-red",1.35,0xf0e2d8)},
    bath:{base:photoMat("block-grey",1.9,0xb4b0a8),main:photoMat("brick-cream",1.5,0xece2cc),top:photoMat("brick-cream",1.5,0xece2cc)}
  }[style]||{base:photoMat("block-grey",1.9),main:photoMat("brick-pink",1.35),top:photoMat("brick-cream",1.5)};
  function band(y1,y2,c,proud){
    if(y2-y1<.02)return;
    var m=box(o.w+(proud||0),y2-y1,o.d+(proud||0),c,0,(y1+y2)/2,0,grp);
    m.castShadow=true; m.receiveShadow=true; return m;
  }
  if(style==="teach"){
    band(0,FH0,PAL.base); band(FH0,h-FH0,PAL.main); band(h-FH0,h,PAL.top);
    band(FH0-.16,FH0+.22,0xf3eee0,.34);            /* 首层上粗白腰线 (照片最认得出的一道) */
    band(h-FH0-.16,h-FH0+.22,0xf3eee0,.34);        /* 顶层下粗白腰线 */
  }else if(style==="dorm"){
    band(0,.95,PAL.base,.12); band(.95,h-FH0,PAL.main); band(h-FH0,h,PAL.top);
    band(h-FH0-.12,h-FH0+.14,0xf0e9d8,.26);
  }else if(style==="grey"){
    band(0,1.05,PAL.base,.14); band(1.05,h,PAL.main);
  }else if(style==="hall"){
    band(0,1.15,PAL.base,.16); band(1.15,h,PAL.main);
    band(h-1.5,h-1.18,0xe6d6b4,.3);                /* 檐下米黄带 */
  }else{
    band(0,.8,PAL.base,.12); band(.8,h,PAL.main);
  }
  if(o.flat){
    /* 深蓝灰檐口 / 白色挑檐 */
    box(o.w+(o.eave||1.8),.75,o.d+(o.eave||1.8),o.roofColor||ROOF,0,h+.32,0,grp);
    box(o.w-.6,.5,o.d-.6,photoMat("concrete",3.2,0xd8dcda),0,h+.85,0,grp);  /* 航拍确证: 平屋顶灰白混凝土 */
    if(style==="grey"){ /* 屋面分格缝 + 设备基座 */ 
      for(var sx=-o.w/2+4;sx<o.w/2-2;sx+=4.5)box(.12,.06,o.d-1.2,0x9aa0a4,sx,h+1.13,0,grp).castShadow=false;
      for(var sz=-o.d/2+4;sz<o.d/2-2;sz+=4.5)box(o.w-1.2,.06,.12,0x9aa0a4,0,h+1.13,sz,grp).castShadow=false;
    }
  }else{
    if(style==="teach"){ /* 照片: 粗白檐口/女儿墙压顶, 深灰浅坡瓦顶退在檐后 */
      box(o.w+1.0,.55,o.d+1.0,photoMat("brick-cream",1.5,0xf6efdc),0,h+.18,0,grp);
      box(o.w+1.35,.22,o.d+1.35,photoMat("concrete",2.6,0xf2ecdc),0,h+.52,0,grp);
      var r=gableRoof(o.w-1.8,o.d-1.8,o.roofH||1.8,o.roofColor||ROOF); r.position.y=h+.55; grp.add(r);
    }else{
      box(o.w+1.1,.5,o.d+1.1,0xe7dcc4,0,h+.12,0,grp);
      var r=gableRoof(o.w,o.d,o.roofH||3.2,o.roofColor||ROOF); r.position.y=h+.35; grp.add(r);
    }
    if(o.roofColor===BLUE){ /* 亮蓝金属屋顶中脊 */
      var rl=(o.w>=o.d?o.w:o.d)-3.4;
      var ridge=box(o.w>=o.d?rl:.55,.5,o.w>=o.d?.55:rl,
        __stdMat({color:0x0f6e9c,roughness:.4,metalness:.4}),0,h+.35+(o.roofH||3.2)+.1,0,grp);
      ridge.castShadow=false;
    }
    if(style==="teach"&&!o.noFlags){
      var alongX=o.w>=o.d, L=(alongX?o.w:o.d)-1;
      [-1,1].forEach(function(sd){
        var geo=new THREE.PlaneGeometry(L,.85), uv=geo.attributes.uv;
        for(var i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*L/11);
        var strip=new THREE.Mesh(geo,__stdMat({map:flagStripTex,transparent:true,
          alphaTest:.35,side:THREE.DoubleSide,roughness:.9}));
        if(alongX)strip.position.set(0,h+1.02,sd*(o.d/2+.45));
        else{strip.rotation.y=Math.PI/2; strip.position.set(sd*(o.w/2+.62),h+.95,0)}
        grp.add(strip);
      });
    }
  }
  if(style==="teach"&&o.w>30){ /* 山墙窄高竖窗: 白框通高玻璃条 (微信照片-1656 楼端) */
    [1,-1].forEach(function(sd){
      [-2.6,2.6].forEach(function(zo){
        box(.22,h-2.2,1.35,mat(0xf0ead8,.85),sd*(o.w/2+.06),(h-2.2)/2+1.0,zo,grp);
        box(.26,h-2.7,1.0,__stdMat({color:0x2c3e4c,roughness:.15,metalness:.3}),
          sd*(o.w/2+.1),(h-2.2)/2+1.0,zo,grp);
        for(var fl=1;fl<o.floors;fl++)
          box(.3,.16,1.06,mat(0xf0ead8,.85),sd*(o.w/2+.1),fl*3.7+.4,zo,grp).castShadow=false;
      });
    });
  }
  if(style==="dorm"){ /* 端部半圆玻璃楼梯间 */
    var glassM=stairGlassM;
    [-1,1].forEach(function(sd){
      var t=new THREE.Mesh(new THREE.CylinderGeometry(2.15,2.15,h-1.2,18),glassM);
      t.position.set(sd*o.w/2,(h-1.2)/2,0); t.castShadow=true; grp.add(t);
      var cap=new THREE.Mesh(new THREE.ConeGeometry(2.6,1.5,18),
        __stdMat({color:0x3e4c5e,roughness:.8,flatShading:true}));
      cap.position.set(sd*o.w/2,h-.45,0); cap.castShadow=true; grp.add(cap);
    });
  }
  /* Blender 全校重建: 核心体量/屋顶打标, GLB 加载后隐藏; 入口雨棚台阶与
     后加的金字/LED/四角塔等附加件不打标, 继续保留 */
  grp.children.forEach(function(c){c.userData.core=true});
  (window.__buildingGrps=window.__buildingGrps||[]).push(grp);
  /* entrance canopy + steps on the facing side */
  var dir=o.face||"s", ex=0,ez=0,ry=0;
  if(dir==="s"){ez=o.d/2} if(dir==="n"){ez=-o.d/2;ry=Math.PI}
  if(dir==="e"){ex=o.w/2;ry=Math.PI/2} if(dir==="w"){ex=-o.w/2;ry=-Math.PI/2}
  var ent=new THREE.Group(); ent.position.set(ex,0,ez); ent.rotation.y=ry; grp.add(ent);
  var wide=o.bigSteps?2.1:1;
  if(style!=="teach"){ /* 教学楼无雨棚门头: 敞开走廊直接进 (照片) */
  box(4.6*wide,3.4,.3,__stdMat({color:0x1c2a42,roughness:.25,metalness:.3}),0,1.7,.1,ent);
  box(6.4*wide,.35,2.6,style==="grey"?0x2e3d55:0xe6dcc8,0,3.8,1.2,ent);
  /* 入口雨棚遮蔽 (A300): 雨棚底下躲雨不再淋 */
  if(dir==="s")addShelter(o.x-3.2*wide,o.x+3.2*wide,o.z+o.d/2-.1,o.z+o.d/2+2.5,4.0);
  else if(dir==="n")addShelter(o.x-3.2*wide,o.x+3.2*wide,o.z-o.d/2-2.5,o.z-o.d/2+.1,4.0);
  else if(dir==="e")addShelter(o.x+o.w/2-.1,o.x+o.w/2+2.5,o.z-3.2*wide,o.z+3.2*wide,4.0);
  else addShelter(o.x-o.w/2-2.5,o.x-o.w/2+.1,o.z-3.2*wide,o.z+3.2*wide,4.0);
  [-2.8*wide,2.8*wide].forEach(function(cx){var c=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,3.7,8),mat(0xe6dcc8));c.position.set(cx,1.85,2.2);c.castShadow=true;ent.add(c)});
  box(6.6*wide,.26,3.4,0x8d8880,0,.13,2.0,ent);
  box(5.8*wide,.26,2.5,0x9a958c,0,.39,1.55,ent);
  box(5*wide,.26,1.7,0xa8a39a,0,.65,1.1,ent);
  /* 门口三级台阶是真台阶: 一级级走上去, 不再从台阶里穿过去 */
  [[6.6*wide,3.4,2.0,.26],[5.8*wide,2.5,1.55,.52],[5*wide,1.7,1.1,.78]].forEach(function(t){
    var cx=o.x, cz=o.z, w2=t[0], d2=t[1];
    if(dir==="s")cz=o.z+o.d/2+t[2]; else if(dir==="n")cz=o.z-o.d/2-t[2];
    else if(dir==="e"){cx=o.x+o.w/2+t[2]; w2=t[1]; d2=t[0]}
    else {cx=o.x-o.w/2-t[2]; w2=t[1]; d2=t[0]}
    colliders.push({x1:cx-w2/2,x2:cx+w2/2,z1:cz-d2/2,z2:cz+d2/2,h:t[3]});
  });
  }
  /* 墙脚接触阴影: 一圈渐隐暗带把楼体压回地面, 不再像摆在平面上的盒子 */
  (function(){
    if(!window.__aoTex)window.__aoTex=canvasTex(256,256,function(g,W,H){
      var gr=g.createRadialGradient(W/2,H/2,W*.18,W/2,H/2,W*.5);
      gr.addColorStop(0,"rgba(24,20,16,.85)");gr.addColorStop(.72,"rgba(24,20,16,.45)");
      gr.addColorStop(1,"rgba(24,20,16,0)");g.fillStyle=gr;g.fillRect(0,0,W,H);});
    var ao=new THREE.Mesh(new THREE.PlaneGeometry(o.w+7,o.d+7),
      new THREE.MeshBasicMaterial({map:window.__aoTex,transparent:true,opacity:.26,depthWrite:false}));
    ao.rotation.x=-Math.PI/2; ao.position.set(o.x,.085,o.z); ao.renderOrder=1; __freeze(ao); scene.add(ao);
  })();
  colliders.push({x1:o.x-o.w/2-.4,x2:o.x+o.w/2+.4,z1:o.z-o.d/2-.4,z2:o.z+o.d/2+.4});
  addShelter(o.x-o.w/2,o.x+o.w/2,o.z-o.d/2,o.z+o.d/2,h+.15);   /* 屋顶遮蔽 (A300): 顶高取檐口, 雪落檐口回收不穿楼 */
  mapRects.push({x:o.x,z:o.z,w:o.w,d:o.d,c:o.mapC||"#a05a42",name:o.name,h:h,style:style,floors:o.floors,face:o.face,flat:o.flat,plain:o.plain,roofH:o.roofH});
  if(o.name){var s=nameSprite(o.name,o.big?17:12.5); s.position.set(o.x,h+(o.flat?5.6:7.2),o.z); __freeze(s); scene.add(s); labelSprites.push(s)}
  grp.userData.ent=ent;
  __freezeTree(grp);   /* A152: 楼体静态; 后加的金字/LED 是新子件, 不受影响 */
  return grp;
}

