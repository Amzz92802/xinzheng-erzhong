/* 重生之我在新郑二中上高三 · 01a-core-facades.js
   核心/横屏/渲染/材质/立面/地面道路/操场/建筑外观/校门/树木路灯/远景/活校园
   2026-12-23 拆多文件: 与 index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
"use strict";
var $=function(id){return document.getElementById(id)};
/* 版本号单源 (A124): 主菜单页脚 + 留言附带, 同学报问题能对上是哪一版; 与 index.html 的 ?v= 同步 bump */
var GAME_VERSION="2026.12.24 · a161";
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
  if(c.h!=null&&p.y>=c.h-.66)return;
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
   原始二进制备份在开发侧, 改纹理/模型后重新生成下面几块。 */
function __b64buf(s){var bin=atob(s),u=new Uint8Array(bin.length);
  for(var i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer}
var __TEX_B64={};
/* tex-asphalt.jpg */
__TEX_B64["asphalt"]=[
"/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBUODAsLDBkSEw8VHhsgHx4bHR0hJTApISMtJB0dKjkqLTEzNjY2ICg7Pz",
"o0PjA1NjP/2wBDAQkJCQwLDBgODhgzIh0iMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzMzP/wgARCAIA",
"AgADASIAAhEBAxEB/8QAFwABAQEBAAAAAAAAAAAAAAAAAAECBf/EABQBAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhADEAAAAeOsEsICAoCaCU",
"WBQAlQssEsFgWAolCUEUllLAUEogAAFCEEsFlKCwBCkAJQAAAWUAWCwLAiwAENQAACwsCgAqUIALAssAIQUKCoM2CpRZQCKJNQJSXNNJQgoLAl",
"BLAAAABFAFgWUFIAQUBSFIUgBCxTFBZQUsBZSSwSwFJVEogFlECwEouaCwLCWUlACoKACLCpQAABAALCAAqUUKlIsIQWUoAIsAIBZRLQACUIUl",
"gUAEUSwqUAAEBCpRZRKJFJQFJUKABLAUllFgQC5E1AoWUAEKgoJQSgQALAsCglEsIBYNJQCWAoFIoZsFQsQtQAJRKCUAsoQFQXNBRYLAAlgoIo",
"AIACUAAqUECUWC2CxCwJQFIogAChKIUiiAuaBClBRLBKJYKAlEoyogKlFgLAADNlFzS2AQoBQUiwiiUKCLCLAAoiiFAAFgEFAACAAigCgTWQQW",
"CW0yolQUCwKFlEAsFkNAICUiiALCpSxBYLAWCpSFEAlAEoKFCLCASw01BLBAUJQUEAAgAJSoKUhSAlQssLAEAKlCUWCwEolgoKBZSKJKJnVLUA",
"ICVDSCoAJZQCKMgtzS2AAQpAACKIogLApSAgFBYKQtQAARRQlgsCxSAAgFgoCwk1CUALAEKBYCiKIsCwlogBSAAEKlLAssFAAAlFgUJYEABYKl",
"ACwhSAShAA0gsogKlEoSiWUgKlIsEsFAUigQqCgFABAQFJQAllJZRZRNQysBAUgKACoFlJYAFCFEsCwsAUAAkoSi2AsAAEsCgBLBLC3NLc0qBL",
"AAACwKzQUEACUWUAShKBBYKABLAsKABEKlFgoJQQJLCpS3Ghc0oJQiiNDKiUAEUgACwtlBSSwgCUqUoJNQi0iwTWRNZLAUKBKJNQk0M0AKBZQB",
"QijNQoAFglCWUllFgqCwGbBZS2CpSUJZSAEACCgsCgASiWwlCAELYLQAiwLBQhozUABABYBABQtzSpQgFIBLAsACiKECoKCwACBLCgoKgAIKoI",
"KgECwAShAAWDVgWABKAEUgFlFBLCEKgoLAKIsAFzSgSwGTTOipQAQIKgtlBSSwiwmoLc6BAlJYNVABFJqCpS5oysIolUiwALAsALLAQudQUKBK",
"ICUFlEoAsQSwKJQsCWUJTcBLBLACgWUhSVTKiASiAAAJSWUlCpQAACUFlEUhCpRFJUCiAShKNEKQEKACpSWCkKBAgAJoJNQigBYBQACywAtgQI",
"sAKUgICpSFJQQLFABSTQgCABc0sQqUloFIAgLAlFgpCgJQg1EKCSwoLZSWBLBZQUAyoJQUSgQAkogAAFBZSWUsAgsCVSKJQFIACLBYAFgtlEQA",
"FFkNJRKIoiwSi5oAiwSwShZQAUiwsBYJqUigUllEogAJQiwUEoWBLBKJQpCgoBCwJYKQqUS0zQk1CUFQKIQoBSAqwKACUQLJSUCCkKgsgoEoAV",
"CgAJRAAAoFCNZEsEoLCpQCKAAABDUBYEACpRLBLAAUllJQWCgAiiS0iwWUgGoLYAJLACygCWUIKgqCgsBUEolgFAJNQiwlCyiLCgFKlJUEolCK",
"IUgFCpRFJLACpQCWAsJQqUUE1ABLCAAWULCKIsCiVAABZQAAAACAWUAsUyCwBQsIACWUWUagWCyiSjKwAoCUShKAAEsAFCUP/EABoQAAICAwAA",
"AAAAAAAAAAAAAEGAEZAhMXD/2gAIAQEAAQUCRYL5jiG1TNqQc0MVEKULk//EABQRAQAAAAAAAAAAAAAAAAAAAKD/2gAIAQMBAT8BAB//xAAUEQ",
"EAAAAAAAAAAAAAAAAAAACg/9oACAECAQE/AQAf/8QAFBABAAAAAAAAAAAAAAAAAAAAwP/aAAgBAQAGPwIAB//EACgQAAAGAgIDAAMAAwEBAAAA",
"AAABEBEgQSExMGFRcYGRobFAwfDR8f/aAAgBAQABPyHS64TKnWp+geoPDETwnqLHhNTdPqeQ0TDuWNikx5DA0+Rr/aupEH/alhhl82L0rwJ3Qo",
"6BcViw8/4uPs+rFpskoUCxDSe0fUNGjn7Gh8Q02TI8SNsqa4dCyNRtMNwlrCfsZBnmZnrHDuJrYPoOCN6MUly1wXhHh0lQtKQk9TJwyGLPaMHo",
"FpPnGLOh5Q+FxiODRvMqRobBrcCBAuDyYpKTp1cOn1dD7C0tOpvMptHQckx5R2FAl3/6HUwe8aFQ9j5wb2SegWhQPSvNxQbC/IUPE7FOPktG1z",
"MGGTfqJEujUhSGKi8P6CxtTIFDXHjgIEMDC/HDkcqjsfYP7Diktb4SvgKBYHoOKTtWBY4do+GQ4FpspcCKVDYIGmwy6TQNmxpMK+GgWgQ0DBIe",
"mylBux1BpFniL3AnbNfYbtfY9LoOHwMrgbuPxg9DFS8pQbMNpiPhGDDFAtaDCpbFZNC0DjQzEywLkesDBlmRjdAtYKB646lv/Y0liww+A9gkwS",
"Z8o4PS1C1pSZ0fCeUIjQ7+E0exYo0cOthsI8MBw+/8B8MGHvAoaQyFAw62muDZGjsXkXK06ck6k6WrfAWwTkYuel6hTgyGfYIkYF6TEsR2QsOt",
"pomeG09RLUm/A+JSurEMOm4ul2ho4qRj8p7DBuJl2Y0GRokMWjr3wakXY0b+R7DmWk9I5zP9Q3BmH1WQnTRI2BYZNjLpoHuDqeoWO447iYOOhr",
"SmPAvCetw/YrhuRik1uFDszheVuDs62NMMlc2wDDdoaHg2FR+B3duDQ1P3wupkxIflxQyj0lw0DyUPiHluM4EWQS048QNPoP1E+IpPiO13wNcK",
"gcGlUKT7IvxFg0qW8rt1NHwpYUyfuF7n2nnKZ8IyHrguetcPjCHG1cWvtH4idG74GR4HEiIGpOP4n2GxS7WospjMSIzxP4M//JZ6XRwrKuZl+u",
"J42DPpN1C3HoOKwjgjb2uiVwflx6Fg136D6FJexaFoFsHcHfNioepPmLJ6FQLMTlU8uvwUOw1hkx5h6kXYpMMhMRMMihv4HkWuF8ZNDYE4pd6T",
"y+UwuGS4WhQtpFpf3ylLC6GzX0KDZiSlknGl0MuhZT8jaZhuJ9aF8Bd8OweQ8CymAzkCjkyS0YecAtnDHgEQb9LZuljSaXPKaGDyD2mx7S+LpO",
"5n+E7HpGYNjB8NCwYeWI2li9r7BYgZn9DjBnEpGHQuG5mlAjwjMSUjOpkuwX7XSVDe4sYIHmRcDMRJcCPC4Fw8pUiPpPJqeNtJ3yctxsWPiGb5",
"gxtFkPUaJOw+AZyIKShcaUsA1PM6R8sv1450n0fzivY0CNPCH6SmaD/mBexa9i0JfwHsx0jpkky6mlgiGfgt0aJxLxkOCZ82LhlHXRcNCnMHiH",
"yGxUsuMp2QMaVg4cfQyZg/C+D4yTQ/o0PYPII10pqehsXDANTFK7WK5dujedxPApgQI09DESG6wjrhDgYYaV8jwY/owHOlbwjBvAtSIFEvKHtb",
"FcFBgZRdMj1H6Oh8mY8T0QrK0DJWWkLECFSuJaiR5h+A6mQcmON8nrhLAYaDXD0jw2cGFJ4TRsD9OMUh6xwOroTMnTumySl0bltNytL4Ox+Bhh",
"S7253FJ+0sbsVBweokmyjQLUDakMFlKg+YuCNdxoH+BoftTMEukw7OCwmU3tGbcTJwcHZC3/6MXB8EpsRRzY3HCWhbMnTcLXCbH1HwNJehnwnp",
"GNofEw+Y/F8j9JqGxpHxiFpQsdi1aJYJmHnivQJXwjDRYD+Rk2zxlkP5RriSkCxtDK1dekYGSO5vqNAt4DI2UyND8wuJwxC4VAsm2AZageDGwd",
"/2GoOakhQeoGreFaVAyOBl8R0tLWhpPqkD/aMCV0yHYYT+oflGaGyS0pPwpH7/AMAsUtYR0wRKRKEQMNncCPwhbFPPWhSGPSWP3w7h0NTrSWNk",
"DzF2h0NB89zpPqMCJwfUdpSeBoWrrtTTfkGzB1aPcibxIiNPS2NbG9SPPlHYuo6H7QxUqjh+LWCNCG1pMjSO063Bs54nBbmy6qBC10pFjMLS9m",
"NrYLtC7IPlhauwddkjo6ENC1yjxdKH1DG1cGHXyKhsvC2hyyGFNQwxI6mrPDpKXYLTNK03fBfQyyH8HrcBn54O00NKS6Um8B+O0z4TQqdJmwZ5",
"wlDK0Qzxu6MtMHck/wCyhLQMzMX0rAkpceGGuYtO0LjS0CleR9jYuDdsC0nyF9K+dRKHqHpWcVMtJ/EaGhskKNr2Dj7FwsN4h2GUhWJF54K7Ty",
"KhQbl3L2GBZsHlaS4HlNFgxvEOl0rg+wftDT7I1yCI1uNytCFJlokmBoux+0uLw0noOmVYUHFKe0IPk0ZWBQIVCoWp6B7FOnwfEtDzKwUtL/2U",
"tdmlIRGzpUD0v0PwUGV6Ss8j/YVCkyD4y7IUyaD5Y1pw6mxsD0PYJS2KQ8h3i2OOl9TtNDXqBjMqH/ElcHbDZzPUjwNYlQ+LWl/sDGHDNDEHFg",
"x5Fq0SJxl4lw98FJUd7TaHobqBftGDC3h0npNcLL6DZXQdtpSnsbHsal3lfg6GhsobxGhqo7RsIwIh2O1wNJouVn5Wi5s3AaUmkeG4v+It3MmM",
"Xn9jFBv1JmFLslwmX3Bk0KTQLQ9FDU7yjyf8RoYsYbED0KBZQ8s+lqfwHvGEtNxySHghkHGoHk8rrQ0Kj6nkxYxCofxKT0KXtHGRcK0HbtGTQ+",
"D/2gAMAwEAAgADAAAAENFGPAGDLJAJAEJLMIIEIEIMPDFILFKFDNNOLPKKPMIHHJHHHFOEEOICCAEEKLJBAIGIAPNCHELIMNFNAECGAPKMGJLE",
"GCBFGIKMFKNBIPHPKGDPHNIKJEKBANGOKELPNHHGAGDLLBAIAPPELCKOLJBGFCOFFJMKPGJBNPOAOKCHFNMIIMKAPFJNNNMCNOHDPKEOAFIBJC",
"CHDLGHJKEFHAAAIAAMOCBCBKFAHAIFMAGOFOIPEBFMBGLOOENPDBBKPKDLHNMGMOLDNNKEMPBELBPBAPOMEEFLJOPNJFPGCMLELKIPPKHBEKAO",
"FOAFMJFKFNDHIPOHADPPLFOBJFABOAAJCMPPHKMGGJKILHLICAKPCJPMAOKLADDIGHKLFNNAGIKFGHMIANIMIPHLAJOMFBIFODDLONFJPLOLIK",
"PDKPFBKCMGPBAPCMEKPCNNNOMBDHOJBBPJCKKKEJDMHKPDAEPIKDIFCOAEELMNIEMCGFIPCFLCDEDPAKOLEECBLCJBAPLDGJAKCPAADAKPMMIA",
"GLONEGHCOHAMMBBFHMFMMOKBDAFIILENKLCAAFGFIBCIKIBKDAHADGAAHFJJBJFAKJOLPIFOICADOFFJJMOFLEAIJPHOPNCMDDPNNFHOPBJKMD",
"HKPLFJAAJEMGDOIJCPNADDAAFALCACLLLGADGPLOMHNBPFJFJFFLICNEBHMIBCCNHALMKPIPPGHPBICLCEBBLKGAAGJEGMFJBLABCLLMGPLIPN",
"AJONJFNAGNDCPOCEMGGPGMMDMKFCMGHDJGNFICDFKHHGDAIEAJGGEDAODAFJIOGHHKFIIBAMDFJKBLMPGENMOHHMFMCDGNHIKNCKEHBINIFOFA",
"OFEEAINBCELEMNMPCGPFMNKDCKPNCHPHHNBIKGEMEPNHHFCANABMHGAHNCEFIMINLBHEONCENJOFEECLOFLMAJFCEMNBLEPMIAIFGMOBNAOMOD",
"IPFOGJMCEKPKEDFMJCOOPPIDJPAFEGFOAKOODJLAOJBFCPFHKAEKIP/EABQRAQAAAAAAAAAAAAAAAAAAAKD/2gAIAQMBAT8QAB//xAAUEQEAAA",
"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"
].join("");
/* tex-block-grey.jpg */
__TEX_B64["block-grey"]=[
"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",
"AAAAARExEiEwQQIQIiBAUP/aAAgBAQABBQL+o+o+4/jz/BGoRCIRCIRBCIRCIRCIRCIQ1pV9R9R/Ef153f8AhVdnSrt5/wABV2dKu3nnbz/Aq7",
"OlX+7z/Aq7OvO3nfz/AAKuzrzt5DNmzZs2bNmLMWYsxZizFmLMWYGJgYGBiYmJiYGBgYGJgYEMhkMhkMhkM2bNmzZs2bNkMhkMhkM2QzZs2bNm",
"zZs3wYq7OlXZ0q7OlXZ0q7OlXZ152dednSrs6VdnXnbzzsxV2dKuzpV2dKu3irs6VdnSrs6Vf3JJJJJJJJkZGRkZGRkZGRkZGRkZGRkZayMjIy",
"MjIyMjIyMjIyMjLUkkkkmRJkSSSSSSSSSSSSSSSSednSrs67sVdnSrs6VdnS7sVdnXnZ0q7OlXbxV2dKuzpV2dKu6rs687OlXbzzs6VdnSrt4q",
"7OvOzpV2dcIRijFGKMUYoxRijFGKMUYoxRijFEKIIIIIIIIIIRCIRiQjFEGKjFGKMUYoxRijFGKMUYoxRijFGKH8VEGJijFGKIRijFcV387+Ku",
"zpV3VdnXnbxV2ded1XZ0u7pV2dKu/nZ152Yq7OlXdV2Yu7pV2def3HyI+RDI+RHyIZHyIZs2fo/Rs2bNmzZslmzZs2bNmzZs2bNmzZs2bNmzZL",
"JZLJZLJZLJZLJZLJZLJZLNmzZs2bNmzYq7OlXZ15387eKuzpV2dedvFXdV2dKuzrzs687eKuzpV2dedvPO3irs6VdnXdi7+SolEolEolEolEol",
"EolEolEolRKJRKJRKJRKJJRKJRKJRKJRKiUSiUSiUSSiUSiUSiSUSiUSoklEkolEolEolEolEoklEkoggghfWvrz+I5+JaI+oI+oI+o/mDz+9f",
"UfUfUHnd152dKu3nnfzs687OlXZ0q7ed3XnZ0q7OlXbxd3XnbxV2dednXnZ152dKuzFXbxcIZDIZDIZDIZDMWYshmLMWYshkMhkMhkMhkMhkMh",
"kM2bIZDIZs2QyGQyGQyGQyGQyGQyGQyGQzZDNkMhmzZshkMhkMhkMhmxV2dKuzrzs67sVdnSrs6VdnS7+KuzpV2dKu3nnbxV2dKuzFXZ1528Vd",
"nSrs6VdnSrt5lrIyMjIyMjIyMjIyMjIyMiSSSSTIkkkkkyMiSSSSSSSSSSTIkkkkkkkkkkkkkkkkkkkkkkng6VdnSrs6VdnXnbxV2dKuzpV2de",
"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",
"cJNiNqSVTFkuaE10ZJcx7iMo2k/wCwgLbwf//Z"
].join("");
/* tex-brick-cream.jpg */
__TEX_B64["brick-cream"]=[
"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",
"OdNuY6OY6TmOs5jpMDq5Dq5jq406uQ6TEJcjTNNM0oIsJqDSCpDTKXTI3MjbMNsqSQ0yTUgrI0yNa56OrFNMytsw2wNSBck0yNMjTI0yLcWNMq",
"0kKkNM01cWXrMqqQ0kNXI1JDSoAce/EgIABQiw6VTKgAAUxrOyKsihKIomOnOUogCgUk1k6KslAUiiKMKliiKMrTLQnPqOU7DjO+Tjd053dOc6",
"jLQk0MzWQolCWiUEsK1TDQznoOboOboOV1o5t1eboM2kyoTWSgAiiLTKjTFXTI0xg7OMOziTo5U6uQ6uQ6sDbA3hDcyNMjbGxQiw1cisjTMNsj",
"TNJrNUiKg05K6uQ64kTo503eY6TFNMDbA6pJdJDXLfKiSzSQ0zTTNKg6INTNKyKkNMjXXh1jVyNMjUyNMiyQ3cl0g1JI1JDckOdzbKg0yNINSC",
"657LIsqD/8QAIhAAAwACAgIDAQEBAAAAAAAAAAEREiEwQSBAECIxAlAy/9oACAEBAAEFAuLvi74euCfHfF36nfF3w9dcPfF3xfY+x9j7H2Kys2",
"VlZsyMjIyMjJlZWZMrKysrKysrNmzZs2bNmzZsrKysrKysrKysrKysrKysrNmzZs2VlZWVlZX5d+p3xd+o+Pv1O+Lvi64X5bNm/jZCEIT4hCEI",
"QhCEIQhCE+IyMhv4hCEMTExMTEaIQhCeSVIYmJiYmJiYmJj6y41+cL4/54mVFRUVFRUVFRUVFRUVFRUVFRUVFRUVWoqKioqKioqKioqKioqKio",
"qKioqG0VFRUVFRUVFRUVH8tGSKjJFRUVFRUVFXt98XfhPF/nXhETwfH36nfF3w9L84X5bNmzZs2bNmzZs2bNmzZs2bNmzZ9j7E/on9H2uzZs2b",
"KysrKys2bNlZsrNmzZs2VlZWVlZkzJmTMmZMbZWVlZWV8b41xddcPfF36j41xP8AOuHvi749/OxUhCEIQhCE89mzZs2QhCEMTExMTE7N+WzZsh",
"CEIYmJiYmJCEIQnkvVX7xd+o/KoqKioqE0VFRUVFRUVGSKioqKioqKioqKioqE1aioqKioqKioqKi7qKioqKioqKioqKpUVFRUVFRUVFQ2ioqK",
"ioqJxf1xr/ARPmefXC+Nf4H88XVZkZMyKZFZWVlY6zZs2bNmzZs2bNlZWVlZWVlZWVmzZs2bNmzZs2bNmzZs2bNmzZs2KorKysrMmVlZWVlft9",
"+/37/fF36nfjCEIQhCEIQxIYmJiYmJiYmJiYGBgYGBiYmJiYkIQhCEIQxIYmJiYmJiQhiQX8mJiYmJiYmJCGPH3xLif5xd8S46ioqKioqKioqK",
"iq1FRUVFRUVFRUVCaKioqKioqKioqG1KioqKioqKioqKiq1FRUVFRUVFRUVCaKioqMkVFRUVFRVP8X+fCfE8OuLvwn+N/PF1xd+OzZs2bNmzZs",
"2bNmzZs2bNmzZs2bNmzZs2bNmzZs2bNmxVFZWVlZWVlZWVmz7H2Nn2PsbNmzZs2VlZkysyfH3xd+p3xd+o+Pv1O+LvihCEJ8QhCEIQhCGJiYmJ",
"iYmJiYmJDExMTExMTExMTEm4QhCG/jZv4hCEIYmJiYmJCGJCGPl3xL84e+Lvi64X5VFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRkioqKioqMkVFRU",
"VFRUVFVqKioqKioqKioqKioqKioqKioqKioqKjJFRVx98Xfqd+EIQhCHfjOfvi79Tvi74tmzZs2bNmzZs2VlZWVlZWVlZWVmzZs2bNmzZs+xs2",
"bNmzZs2bNmzZWVlZWVlZWVlZWbuzZs2bKysrKyvy79Tv1OuuF8ffD1xd8XfqPyxMTExMTAwMDAwH/MIQhCE8IJUxMTExMTExMSE+IQhCEJ8T4h",
"CEIQhCEIYmJiYmJgYGBgYcf9cf88T/ADrh74lx1FRUVFRUVGSMkVH9NFRUVFRUVFRUVFR/LRUVGSKioqKioqKioqKioqKioqKioqtRUVFRUVFR",
"UVFQmioqKioqKjJFRUVeS8J4zk7J8zxh35zl7nzPNcT/ADi74u/U78dmzZs2KlZWVlZkZGRkZMyKysrKysrNmzZs2VlZWVlZWbNmzZs2bNmys2",
"bNmzZs+x9j7H2NmzZs2bKysrKyvjfGuLpfnC/3i79R8f8APGvzhf7xd8UIQhPifE+IQhCEIQhCeWzfxv52bNmzZs38bNkJ8T534QhCEJyd++uP",
"rhflUVFRUVFVqKioqKioqKioqKioqKioqKioqKilRSoqKiopSoqE0VFRUVFRUVFRUVFRUVFRUVFRUVFRUVFRUVFXhPN8ffqd8S+J8wnh11wv/L",
"/njrKysrKysrKysrHTZs2bNmzZs2bNmzZs2bPsfY+xs+xs2fY2bNmzZ9j7E/o2fY2fY2VmzZsrE2ZMyMmZMyKysyZWV+g/zrh74l+8PXF37/fE",
"uLri78YQhCEJ8Qhv52bN+SIQhCEIQnnDfhvyhCEIJGJiYmJiYmJiYmPG+NcT/PVXF1UVFRUVFRUVFRUNoqKioqKioqKioqE0VFRUVFRUVFRUVS",
"oqKioqKioqKioqKioqKioqKioqKhNGSKioqKioqKioqJ4v94uuHv4nB3yTgfG/+vU74u+HpfnC/wB8aysrKys2fY+xs+xs2bNmzZWVlZWVlZWV",
"lZWVlZWVlZWVlZWVmzZs2bNmzZs2bNlZWVlZWVmTKysyZWVlZWVlfG+Pvi69Tv1Hx98PXXC/3i74oQhCGzZs2b8t/EIQhCEIQhiYmJiYmJiQxI",
"QxMTExMTExMTEhv538TyhCEJ5P99TviX7w9cXfjUVFRUVFVqKiopSoqKUpUUqKioqKioqKi7qKioqKioqKioqE1aioqKioqKioqKpUVFKilRUU",
"qKilRSoqKj//xAAUEQEAAAAAAAAAAAAAAAAAAACg/9oACAEDAQE/AQAf/8QAFBEBAAAAAAAAAAAAAAAAAAAAoP/aAAgBAgEBPwEAH//EABwQAQ",
"EBAAMBAQEAAAAAAAAAADEAARAwQCBQIf/aAAgBAQAGPwLqzr3y5175c698ude9ZERERERERERERERERERERERERERERERERERERERERER9b5c6",
"9/A3y51762ZmZmZ2dmZmdmZmZmdnZmZmdmZmZmZ2ZmZmZmZmZmZ2dmdmdnZ2d82+XOvfA97b9PDPL8M8M/Lw9DMzw8Przr3y5+Xvlz6IiIiIiI",
"iIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiOvOvfLnXvlzr3y5171szMzM7MzOzszs7MzMzMzMzs7M7Ozs7Ozs7MzMzMzMzszOzs7Ozs7OzM7M",
"z9b5c/Azr3lmeXvZmfCzM8vDNngz8vfLnXv4G9ZERERERERERERERERERERERERERERERERERERERERER9b5c/Azr39XPp2Z2dmZnZmZ2Z2dnZ",
"2dmdmdnZ2dnZ2dnZ2dnZmZmZ2dmdmdnZ2Z2dnZnZnZ2dnZ2dnZ2dnZ3rzr3y5173P28PTv9mZmZmZ5ZmfrJnhnh4eNmZmZmZ/H3y5+Xvlz6IiI",
"iIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiOvOvfLnXvlzr3y5171szMzM7OzMzMzOzOzs7Ozs7Oztn92dnZ2dnZ2dnZ2dmZmZmZmZnZmZ",
"2ZnZmdnZ2dnfrfLnXvlzxvwzPDMzNk8MzMzzv0z8Mzw8szZM92fgZ175c698ude9ZERERERERERERERERERERERERERERERERERERERHBER9b5",
"c698ude+XOvfW7Ozs7Ozs7Ozs7MzMzszMzM7Ozs7Ozs7Ozs7MzMzMzMzs7Ozs7OzM7OzOzs7Ozs7Ozs7O9ede+XOvetmZmZmZs69mZnhmZnqbO",
"Hh+9mZmZmZn63y5175c698ude+XPoiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiI68698ude+XOvfLnXvW7MzOzMzMzMzMzMzMzMzMz",
"MzMzMzMzMzOzMzMzMzszMzMz+Nvlzqfh/Fft+H4Znszr38DfLn4Gde9ZERERERERERERERERERERERERERERERERERERERERER9b5c698ude+X",
"OvfLn0zMzs7MzOzMzMzMzM7OzM7OzMzMzMzMzMzMzMzs7MzOzs7M7OzOzsz15175c6963h+3tZnlnh+Hlmec6m2ZmZmZmfrfLnXvlzr3y5175c",
"+iIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIjrzr3y5175c698ude9bM7M7MzMzMzMzMzMzOzMzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Oz",
"MzMzMzMzM7Przr33M+bOHl5eG3hmZnhnufj//EACkQAAICAQMEAgMAAwEBAAAAAAABEVFhITHwMHGR8RBBIEDRobHB4YH/2gAIAQEAAT8hSULQ",
"hUiFRCpEYRCIVEKiFRCwKNhEKkQqRCpEKiFSIVIhUiFSIVIhUhJbCIVEKkQqRCpEKkQqIVIhUiFSGlLQSULREKkQqRCpEKkQqRCpEKkQpEKhpb",
"BCpEKkQqIVIhUQqIVIhUQqRCoSWwiFRCohUiFSIVEKkQqRCohUhpQxbdJdOXSHuFs6T6YukPZkQ/oj2HZ8kU+SKPJ9H+xwMn2HAzgZMk/pkl7E",
"vYl7EvYl7HAzlZys4WcrNRv7ZOBnAzgZws1v7J95PuJ95PvHp/oTX/2T7yfcT7yfean9HAzgZwM4GNjT+mTkZyM5Gcj+JwM4mcDOBnCze39sk+",
"4n3E+4n3D9g4GcDOBnAzgf5PpD2Fsv3wezFsulvXTfSnsLZfv09mLZ0vp+XdItItIdzuHfO8d75kaiNR3DuHc+J3juErErHcJWEznUT+Ld8753",
"yHcyfgpXGobyHEzJXJXJXJXO58LuHcO4QRqJWO4Ssdw7hDsQ7kO5DsQ7jGerQncl8S7ozd/8Nk4IFt0H8PddPd0j2ZsdLd027pNj7Ci3MxmRmM",
"y+JmMxmMg5FqZDIZkZjIZDIZDIviLeEZjMZjMjN8TMviYg4nqKJamIZkZkZl8yZvmTQamYzGb4mT4mYzIzIzGq1MiMyMAxviYhmMQzIcT0EKkQ",
"qIVEKiFQkpZCpEKiFgjBGCEQqIVIhDWj0EtNiEQqIVEKiFSIVEKiF8JIIVIhUiFSIVEKiFSIVIhUQqRCpELYRCpEKkQqIVIhSIVEIhUiFSEUtE",
"JKGhCpEKkQqXghUjAiFIhUiFSIVIVToRCpEKiFRCpEKl+S3dJ7MWy6S29NdIe42O3S3/k5SdrycpOUnKTe9Hk7Xk7Xk5ycpPr/ANHKTlJ2vJyk",
"7XkiOzycpOUnKTlJr/8ARFHkj2GB5MDyJQOGmSfeT7yfeT7xv3nCzhZws42cDJk/+ifcT7ziZPvPIyT7ifccpOcjcf6Elf2cLONnGzjZws4WcL",
"OFnAxiKZOBnEzA8nAzkYtl0t3Tbuke7sLZ0n+qD2Fsu3S3dNv6Tc7C2dJ/qg9mQ7HcNbmtzuEk6yVyRSuSud/4kynf4zeJJTG4h2NbEOxrYUr7",
"E2k2HdO6bkpkykU7kyn+UkkmnJTIdjuEO5DsQ7GtzWx3TumzcSgp3J3JlP5kt3zJOMKep3/id4753vy39I9n2Pr9VPf0nsLZdLd+TIZDMZDMj7",
"xGYzGIYhiGZGYwDMOLczGQyGYzGRGYzIzGYgNTMjEMQxDEMyMyMyMxmQ0nqZDMZjMZjMZjMZjQ3FE0GIYhiGQzIxDMviYhK1IzIzGYzGYSQtEQ",
"qIVIhUiFSIVIhUiFSIVIhUIvotyEQqIVEIhEIhEIhUQItdCFRCpEKiFRCohUiFRCpEKkNKHohJQQqIVEKiMEIhUQqIRCohSiEQqIVEIhEIhUQq",
"IVEIVfREKRCpEKkQpeCFSIVIhUiFSIVIaUPRC2dv34ewtl0vtdPd0j3Ci/ol7HAyXuT9yQ5WcrOVnIxoKZOUna8na8na8nY8khPuJ9hIT7BNJt",
"8ycjORnIzgfwOBnAxv2Ha8na8naOEnKSdWjyT7ifYTR5J9xMsMk0E+wn2E+wn2E+47Xk7Xk7Xn4mk/6ORnIzlZys1P6ONnGzjZxscP8Af5LfpH",
"sxbL9U+30nsxbL9UW/SPZi2XS+nT+3SezFsu36AnYd/wCZO8afsd74neJ2JSlL4Hf/ACSEHc+B3BTb6Qkkttnpkl9pHeO+dw7x3vmTvfA3rV+E",
"27v4Ybv/AAu+SN/V+W22l8Sn8WcEyW36pv6Tc7C2Xb9U393SezFBuZjN8TMZjMZjMjMaAZl8TMjMjMZkZkZkZkZiVoGIYhiGIYhiGIYhiEhqhR",
"LX8ZJMxmMxmMx9x8TEMxiGIZjEMxiGZEjUYhiGIYBiGMYhiGIOZqiCFRCpEEKkJasjCIVIhUaUQqRCohUQqRCpDWj0ElC0IVEKiFSIVIhUiFRC",
"ohUjSkNaohUQqRCohEKiFSIVELBGCFQi+iIVIhUiFRCl4IVIhSIVIhUQqQ0paISULsQqIwiFRCohUQsEKiFRCoSW0iFSIVIhUiFSIUvyW76T2Y",
"tuk91+qPcLZdJflcpOUnKTlJ2vJ9/+jlJyk5Sdrz8Xa8nKTlJyk5SLkzteTlJPuJ9xNBPsJo8nKThJ9BPsOUk+4mryTR5OEna8na8na8na8jSf",
"9fE5WcrORmt/Zxs42cbONkuv7EqPJFHkiryRR5Io8na0ydrydrydrycpFBp/TJys5GcLOVnCxbLpPpi6Q9hbL98nsLZdLd0y6Q9mLZfvk9mSsS",
"uSuSuSuQ5eslckUilclYlY7hK5KxKJmKSRSv0Ulshnr+x08stklpSUtCdiVyVyViW8iLSHci0i0cxvJQtZIpXJXJ3+F3Tu/C7o4ta9enlsl0h7",
"M2Ok/wBUnsxbOlu/JmMxmMxmFI9TIjMjMZkZjMZviZhwbiiWpiGIYhmRiGIYBifEcmoxDMvgYxiGIYhiGYzH3BmMxmMhmRiGIZjMOB6oUS0bGA",
"YhmRiGZGZGIYhiDm1GIYhkRmRmQohELiIVIhUiFRCohUiFRBCohbCIVIhUiFSIVIhUiFRCpEKkQqRCpeCFIhUQiFRCpEKiFSIVIhUiFSGlD0Qk",
"oWhCpeCFSIVIhUQqIVEKiFRpRC2EQqRCpEKkQqRCl4IUiFIhSIUiFIaW0iEQsEKiMEKiGCFSIVEKiFD0Fsv3wezFsv1Z9KezOUna8nKTteTlJP",
"sJ9hPsJo8khMk/9jkZyM5GcjORnAzhZwM4GcTN7/6J9hPuJ9xPsJlH+xyk5ScpOx5Hp2eRaf6OUnKSfccpJl/RPuJ95PuJ9xuT+mTlZys5GcrO",
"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",
"FNqWexueCRFtiTKbE2J//Z"
].join("");
/* tex-brick-pink.jpg */
__TEX_B64["brick-pink"]=[
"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",
"WOFH/0nsk6ck6ck6ck6cllOSynJZTkspyWU5HjdZ7t5XSHi7rNd5LpYmf+G3HjuH7zfmSfy8iSfE+Z8oeL/H3xsdw8dwM13kx8/T6T2PH0++Zd",
"WS6sl1JdSXVidgknUlkk6lpPnMlyS6kltTc3LSXVlpI2Jv8Au3y2FpLqyXVk6kupOpLJ8W1Fj+N/MsknxLhk6sl1JdWSyXV/rJdvG6zXeS6zu8",
"36lVEqo9keyJVRFiUo+G6N0bo3RHojVEaoh1RHolVEqolVEqoloSqiVUSqiVUSqhKM0bo+FtUbot0LdDdFuh8N0NNxgSqiVUSqiVUNoxRGqN0b",
"o3QvaJ9E6onVE6onVE6o3ROqJ1ROqJsdpujdEao3RGqu1nd0u3jdPFdvBXSxu1nd0/leK7eCulienJOnJOnJOnJOnJZH+kLrLOss6yynJt42O4",
"m3PjuJ3E7iT2TbknTk25O4+NuSzrO4ncTuJ3Hz3E7idxO4ncSdOSfE9k7iQqckKnJCpyQqckKcOSynJZTkspyWU5LKcllOSynJZTkspyWU5LId",
"nJKpyWU5LKckqnJOnP6WC6zu1ndvK6zM7rN+p8SbPwsHiSfMkkkk/ufws7izy8F+p8T4Q8X++4E9gnsGTPvz8fSfMkv9ZPxLqS/Eks38S9SRsC",
"XVkurJdWS6ksnUnVkurJepLnHxOvm2pub+JJ1JxtJJJZJOrJJZLqSzcc2WkupLqS6kupLqS6sl1JdWS6sl1M7rJ3eBXSxV3W7yXWZ8Ph8Ph8Ie",
"h8I9Hw3R8IehD0IehGqIdUQ9CNUQ6ojVEehyi1E6onVE6onVE6olVEqolVEqolVEaojVEOqIehGqI9G6N0fDdGWKPhujdHwj0RqiNURqjdG6Gt",
"URqiNURqiNUSqiVUTqiVUSqhNVfrJXSu8rvJfyrP8A8DJ3byuldrP9WU5NuTuJZ1ncTuJ3E7iPtpZ1mX+k9knsk9knsncSeydxJ7J3EnsmRJ3E",
"7iTpyTpybcncTbk25LOsxYcnryevJ68nryevJ6cnST05PTkTmbMNTbknTknTklU5NuSdOSdOSdOSdOTbksjDkspyWdZ3Es6zuPnuJ3E7jd5O7y",
"V0sR4u6zXeS6zM/wBT5kyfmf3JkvxP6WI8Xiffh3Dx3A7gffnj74wu7yRPnuHifxNpbU3JZaSTZ4km4knUl1JJZLqSSSSLPzJOvmdSSSSXBv5t",
"NydfxI3qTqSydSXUnUk3JZuLBkkupafSdf0sFdvG6Wf8zxulg/1KqJVRKqJVRKqMsUfD4bo+FtUbonVE6onVHw3RGqIdURqiNUOyhujdG6N0J4",
"2o9kTqidUTqidUTqidUex7InVEIxIVRCqPZHsidT2R7E6onUnVGeKN0bm6N0RqjdG6N0boydqI1RuiPRGqN1dvB3eS6WI8XdLO7yV0rvJ3eT8T",
"+lih43Swd3krrM9OSdOSeyenJOnJOnJ6cnpyenJ6cnoT2SdCdCdORPTkzw5J05J05J05NuRxTkhU5LKckKnJZTkSVtnJDrIU5IdZCnIkqcmhya",
"HJCnJocnSSyw5OkmlyaD+mg/pDrIVOTQ5IU5IU5IdZoP6aD+kaP6aT+ns+kLrIXWQ6yFOSHWQjP6QushdZC6yF1kLr/TwV0rvN4yuafy5XbwXi",
"ex4++O4edjMeP+ee4fruBm/Mkkkk+Ml5nzPiSSbSSfM+JJJJMridfMkk+WLSXUl1JJdSXUlkupLqTqzJE6m5ublpv4nxv4nxPi385M387lpOvm",
"XUkyRvdZ3Tu2Sus7vK7yV38Ph8N0bo+FtUfD4fB2rFEqolVEtCVUS0I1RuiNUbo3RkrUbo3RujdG6N0bo3RuibcUSqk6o9idUeyPnj4fD4fCHV",
"Eaoh6EOqI1RD0JVRD0IdUSqj4fD4W6G6N0T6PZHsj2R7frJXbxusndrBdK7xLvJXed0sHdrBdLG7xP1n/pPZJ05O4m3JOnJPZJ7JPZJ7Irf+nc",
"TuJHZIXWWHSSHWQo/pDrIa/T2fTQ5IU5OkkKckKY6kNfpCnJocmhyQ6yycOSynJZTkspyWU5J05PTknTknsk9kVv8A07idxLOs7ibcncTuJtz5",
"7idxJJ7JPZMVH/6QqckKnJCo/pFHJCpyZ/ysldLEzus13ldZ+e4HcD747gdw85vM+ZJ/GS/c+UZ/j7+mxJJLCSSSSfLy/UncPKxJdSXUl1ZLqS",
"6ibgl18zr+JJMyXOJuTqSy0lkupOpLJE8f3JJaSSsJdSdSXUklk6kupLqS6sTd21ol1JdWS6sl1Jdf0sF1ndrO7yfy4n6jVEaojVEaojVCaSxR",
"OqIVJVSFSdSdUexOpOqJ1NzdG6N0boyxRujdG5uhe0T6J1RujdG6J1ROqJ1ROpOqHbmjdG6N0bojVEaoh1RDqiVUQ6rxuj4fD4fDdE6o3RPodq",
"alEqolVEqolVEqoeN0sGTcwZK6RndZrul28XdLB3eSusx43Wb+aycOSFTkhU5IVOSynJChWcllOSynJZTkspyWU5LKcllOSynJZTkhThyOKcll",
"OSynJtybcm3JZTkspyWU5NuSy2zkspyWU5LKcllOTbkspyWU5LOsspyWU5IVlnJCpyWU5LKcllORWZcncTbk7iWU5LOs7iT2SdOTbk7iT2SynJ",
"OnJZ1llOSynJtyT2SeyTpyT+ngrpYjxulg7vJXWY8brJ/ruHnuHh4Lz3Dz3A++Poh4vz9PvjuBJ98LBk+/z9/OS/PcPzmZ/mfzm/TbnMnVkupL",
"qS6kupLqS6sl1ZLqyXDJdWS6kurLakupLqyXUl1JdSdWTYiWS6ksnUt8S6k6+JcjmcS2pLqS6ltfEupbUtLakrbfxv5tNyfGXi0t/Nvl43WTu1",
"gu3jdZrvK7jVEaojVEaojVEoxRKqPZEqolVEWO1EqolVHsj2RKcUSqj2RDqiVUeyIsVqN0bo3RuiNUbo3RujdCxxRnijdG6I1RuiNUbo3RujdC",
"cTaidUeyPYnVE6o+ePhuvEnwWx8PhPonU3J1RJPr9ZK6WN3k7t4K6zHdZrvJXed1k7t4L+XJ/qHWQ6yF1kOshTkhdZZ1kKnJC6yOyQushdZC6y",
"F1kLrIXWQqEKnJC6yF1kLrIXWQushdZCpyQushU5IdZCnJDrNDkh1llOTbkspyWU5LKcllOSynJZTkspyWU5LIdnJZTkspyWU5LKcllOT05J05",
"J7J6ck6ciw/07ibcncTuJtyQqckLrIVOSF1kKf8Abut3S7zuliu1grubSSSfErxZ4nzP4n8STYSTc53HcPCwfjuHj78/HcPKwE+JLCSfEkmZJJ",
"LqTqSLBXtpv4klk+NzJ+bfG5OviTc3HlaSS9S2pLJZLqW1JdSXUnXxub+J1J1J1J1LaltTN5m4WCu87rJ3byuljd5v1GqN0RqjdG6JsyJ9G6Ph",
"8F7R8Ph8N0bo3RuiPR8IdUOzNG6J1RuidUTY7Ubo+G6J1RuidUTqidUTqidUP2jdG6N0bo3RGqI1RGqI1QvaI1RGqI1RGqI1REZo3RujdG6F7R",
"OpOqJJ1ROqu1nd5bpYjxfibjMTdPK7zulnd5bpYjxus128FdLEnTk6tJ05J05J05MsOTbknTknTknTk9OSeyenJ6ck6cmLDk7idxO4ncTuI0ni",
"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",
"R4ZK5wJqbPDE9K4KbOvBKW+GNCTZsxa0eGSlvhk8YMlbYMUrp5EqbPDJjTBjq/gzw8MTUqjutGSfIXLncciqfk0pZIPkGORuvPJK0vJLdk5Hkl",
"u8kt2SdzyJlq8kvdkvVvIm4VeRoaruyTVklu8ktqyNvdkTe6CdzXkk+Qnc8klSXkY1U243J5R3Je7yVi7yS5VWS9xt7vJLm7yTKjeSXeXkl7vI",
"yaltz9Acn9CS1ZJNWSW7JVu8kt3kl6N5J3MjtJV5Ky6vJLdmyXu8kvdklzd5Jad3koXeSW/qStPqS93k1J055Jf6FS7J+gakvLP0OtiaQiwvp3",
"6NdYQ4k00NeimVG5cKGjEK/SgllHI1NSnwIkmCTQ12LioqCZNCS2VofuRCoXrBEyO9erRAhWd0assa0LmozXpsKw9zT+jvQnUlGloKSQf6knxM",
"m/iY2vobM/JYoWhOj3Ie+DIbXyENv+DIevqCTbceoS39RL9Cc/IfQYnlV9Q3ufdFJdyfZZ9hnP6yCJq9z8Fjk+cg/wBCpX1R8tS1GV/Qrv6hwf",
"ylWqeoJNFWnuPRPrEmv9DVX1CbbmfUQ6v3BAidKrMn2WfZZ9hkn+ogzcPkSR/JkfmyPyZFP5MoanEypuuDF+Bn0JkI/gyE2PDHBKaldSfoyES8",
"TIJ/wY/wMg0QquSNfSZDj1IZ5XZkfkyX7jipFiw7wirIjo7kFUewbEHubkXNzQV+mw7N0R7dfclmvRKqqhlInehJcdBTCUwXOxHt0ef+KOD7Ys",
"xdhORk+GIvG/cakg2NY6T0hmlhJTuO/CO0idKepVjPAzwbUPQt7OiJhybEKfBp7dKUJjo3o2LL/j+DoMmEISmNK9bM8CQqDXBMCsRVSe2Eyck1",
"qU5NbwdySiRPc/p4bn3GqWRrsXNCC5YTPBY7kHLlPcRV9O4S2XqH2kR/QUlcOvKBs0eRGz1EbHkQmrIUKUoeWKNnllP0yi09RKv7hCbUp5ZKTd",
"HS0sTSYeRK29RDZ5EzqyGjS2cimnqErVeoTVo9WSouyEmTcOlqiipDyIUOjyGlonkJJ6PIhJyk6cso3Z5ZTZ5FJs8hpL9CjVPIbSSpdbiC/wBC",
"G3qyU4o8saKyeRKaai/I5WRR+Q+pi7VkTQlkNI4lR7iG1LyFzZHcyErpZFiWjkRV/QjdyOHqDWv1BJGSpW4+lhOz3yWn+xUn3SCcr1Ok9J7QaG",
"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",
"4JUJ1wf/2Q=="
].join("");
/* tex-brick-red.jpg */
__TEX_B64["brick-red"]=[
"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",
"PwGlbHArLP8A/8QAHRABAQEBAQEBAQEBAAAAAAAAMQABMEAQICEyof/aAAgBAQAGPwLlvPPLvPPLvPPLvPObMzMzMzMzMzMzM2f2ZmZycmcmZm",
"ZmZmZt/szMzMzMzMzMzMzP6zy7zzy7zzy7zzy7+iIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIjnvPPLvPPLvPPLvPOzNn9+vxn4zzb",
"fjMzM/Wzy7zzy7zzy7+mZyZs/szk5M5OTM5MzMzMzM2/2ZnJmZmZmZmZmZmZmZmZmZmZmZ57zzy7zzy7zzy7zzmRERERERERERERERERERERER",
"EREREREREREREREW/yIiI/WeXeeeXeeeXeRZ5d4MzP1+b/AH6/ts/LP1/D8fjP3ZmZmZmZs+v1ntvPPLvPObMzOTMzNv8AZmZmZmZmZmZmZmZm",
"ZmZmZt/szM5MzOTNn9mZmZmZn9Z5d555d555d555d/REREREREREREREWfyIiIiIiIiIiIiIiIiIiIiIiIiIiIjnvPPLvPPLvPPLvPOj9bPj3f",
"xv1mfj8fmf34/pmf0/H7sz9f1nl3nnl39MzM2f2ZmZnJmZmZmZmZm3+zMzMzOTNn9mZmZmZmZmZmZmbf7MzM89555d555d555d55zIiIiIiIiI",
"iIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiP1nl3nnl3nniPuxyzy7zfzs8s8TM288n4/X49d555d55zZmZmZmZmZmZmZmZmZmZmZmZmZmZmZmZm",
"ZmZmZmZyZmZ/WeXeeeXeeeXeeeXf0REREREW/yIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiI57zzy7zzy7zzy7zzgcM+s+HeDPzPAz+N+sz+s",
"8u888u/pmZmz+zMzMzMzMzMzMzMzMzMzOTMzMzMzMzMzMzMzMzOTM5z3nnl3nnl3nnl3nnMiIiz+RERERERERERERFv8iIiIiIiz+RERERERER",
"ERERERERH6zy7zzy7zzy7zz6eLf0/t+7P4fj8Zs+PZ+M/N55+GZntvPPLvPObkzOTMzOTb/ZmZmZm/1MzMzMzMzMzMzMzMzMzMzMzZ/ZmZmZmZ",
"/WeXeeeXeeeXeecs57+iIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiIiLP5ERERERHPeeeXeeeXeeeXeeeDPr4GbeecHgzP3eeeXeeeXf0zMzM5O",
"Tk5OTM5MzMzMzMzMzMzMzMzMzMzMzMzMzMzM2/2ZmZ57zzy7zzy7zzy7zzmREREREREREREREREREREREREf8AbP5EREREREREREREREREfrPL",
"vPPLvPPLvPPLv6//xAApEAACAwABBAEEAgMBAQAAAAAAARFRkSExYfDxcTBAQaGx0SCBweEQ/9oACAEBAAE/IW3PVkuyXbJdsl2yXbJdsl2yXb",
"JdsTfUZLtku2S7ZLtku2StkrZKyXbJdsd1HpLtku2S7ZLt6Stku3pK2S7ZK2M4cvqNuXy+pLtkrZLtku2S7ZLtku2S7JdsZ9Ql2yXbJdku2S7J",
"WyVkrZLtkuxn1GS7ZLtku2S7eku2S7ZLtku2S7Ym56sfV/SX2pOh8nU+ftQ/pC6PkhT0YQrh8GEdhCphw/DGQqYzimMhUxnFMZxLhyQq4QqYR2",
"4yFTGQp6MZCX44cVxnFcZxXGQq4yDXDx2ZCrjIVxkK4yFcYp9r5PMj4zzJka4xCa44xpNnHCFcZ8J8JCuDRLlOSFXGQq4yFTCFXGKEuHnsz4cO",
"K4ziuM4phCpjOF+OHFcZ8OHFcZ8OMbgUcOKYzimM4rjPhwhQ3HGfBjPhw4rjOK4xdjPsB0DqfP0v1Pp9Px+l0Pk6n2r6PpF0fJ1Pn6X6H0+n6T",
"ofJ1Pn/Kf8P0/+/wCUya/keBkPcle54GyDincn2E+1k+0n2MUk3+Hdk+xnjLJ9rJ9jE1P9iVP9zxlnhLPGWeMsaRK3c8ZZ4SzxlnjLJSm3cn2E",
"+xk+1kr2Ympj+Q3L+zPC2Q92Q9mSvdjRx/2yfazxlnjLPGRSTf4d2eMs8JZ4Szwli/L+TOTn+TPCWeEs8JZ4SNIlbuzxlnjLPGWeMsTSm/dnhL",
"PGWeMs8ZYpP+51P7UP6R0Pk6nz9+Auq+Rpy4eEOnhDp4R2eEOnhDp4c08OaeEOnhDp4I+g+lEOnhDp4Q6eEOnhDp4Q6eHNPCHTwh08OaeDnoPD",
"mnhzTwh08OaeEOnhDp4Q6eEOnhDp4I4cPBHLh4Q6eEOnhDp4Q6eEOnhDp4Q6eEOnhzTwRxwfSiHTwh08IdPCHTw5p4Q6eHNPCHTwh08OaeCPoP",
"CHTwh08IdPCHTwh08IdPDmnhDp4Q6eHQ4eHcencekrencadxp1C07j07j07jSVvSbNJdtJW9JW0mzRnDl9bGcuX1JW9JWyVvSVvSVvSVslbJWy",
"ViX1npK3p3GncadxpKxK2kradx6St6dwS6j/ACS7ekrZLt6S7eku2S7eku3pLtkreibhyxtL5fWyVvSVvSXb0l29JdvSVslb0l29JdvR3HJ9LJ",
"dvSVvSVvSVslb+wPQ+TqfP3/ro+R9Xz9Lp/wAnw4fGeRM+PD48GjXBx2PjPMjzJnx4xdX/AEPImQrjPhxkf/JkE1xxjSb6MZCpjPhIVcIVMZ0d",
"HPYhVw+EhXCFSFBDnsz48Z8eM8yZ8eMXOI4yCfTjIVxkK4yFXGQq4zoKHHZnFMZxTGcVxnFcFDlw47HFcOK4ziuHFcYolcMY4npxkKuM4rjIVc",
"ZCrjOmYHwnwHx4QrgiSfDnsQqYQqYQqYR2EKg+r+kvtQLo+TqfP3710D6vpL6Y/pC6Pk6vz9L+H9rdD5Ie5D3ZD2Ie7Ie50H+Xcn2Er2JXsSvY",
"lexPsZ4SeEs8JFJ/2Hyf/R4SeEnhLPCWSuF/JnhJ4ST7GeEs6G/x7kPZkPdkr3J9rIexLP8AuzxlnjLPGWeMsain+Xc8JZ4yzxlnjLJg1+fdnj",
"LPGWeMs8ZYuSX8mODf/bJ9rPGWeMsn2sjH9mQ9mQ9iHsQ92JsqO5PsJXsyV7MlezJ6v5f5P+Y/H0V0D6vtZ/SF0fJ1Pn6X6v8AlDp4Q6eEOnhD",
"p4Q6eDnoPDmnhzTwh08IdPDmnhzTwh08IdPDmngujh9aHMuH1o5p4R2eEdnhHZ4Q6eHNPCHTw5p4c08FPQeEOnhDp4Q6eEOnhDp4c08IdPCHTw",
"h08IdsGn0HhDp4c08IdPCHTwh08IdPCHTw5p4Q6eCThw+tCOXD60Q6eEOnhDp4Q6eEOnhDp4Q6eEOnhDp4L+B4Q6eEOnhDp4Q6eEOngyXL07j0",
"7jTuNO40lbTuPTuPTuNO49HRyErZK2SsSt6Stku3p3HpK3pK3p3GjOq+lkrekrencekrencaStpK3p3HpK2jIcskOX1slb0lbTuPTuDuPTuNO4",
"0lb0lb0TfXencHcad5p3GncadxpK2ncadxp3GjbrP8ncencekradx6dx6dwdxpK3pK3oyHL0fV9L9X7U9D5Op8/SX8f03+v6S6Pkay3HGRr+z4",
"8Z8eMj/5Mceq4yFcZCuMhXGQrjIFw89mQq4ziuM4rjIVcYkm+nB8unGQrjIUxkKYQpjGk0lDjsfHjPj/AGfHjPhxnTMeOxCuMhVxkKmMhVxiST",
"XHGNKW44Qq4yFXGQq4yFXDpmPJCpCuEK4yFMYkghyfHh8ZGn7PMmfAQX44yFcZD/yZCuMhXGNJpI8dmQrjIVxkKuMhVxnS3HjsfD+yFcIVxnw4",
"xJSuOP8Ay/V+kuj5H1ffwuj5H1fP0v0Pp/o/S6HyPq+fv66HydT5+l+j/l1f2PCWeMs8JZ4SxtNdndnjJ4yzxlnhLEounc8ZZ4yzwk8JZw/9sn",
"2k+1k+wn2Mle7G0lZ3ZD3ZD3ZD2ZD2ZGGvy7sn2sn2sn2sn2ibNL+bHBtfyPCWeMs8JPCWQhL8e7J9rJXsyV7Mn2Ckn/0T7WeFkPdkPdkJ/uS3",
"/tnjJ4yzxlnjLHBK/cn2sn2sn2k+1iRTfuT7WT7WSvcn2i5L/tj6v6S+mfqfS6HydT5+kvtQLqh9XDwh08IdPDmnh/p4c08OaeEOnhDp4c08Ev",
"wPDmnhDp4c08IdPCHTwh08IdPDmnhDp4R2eE44PCHTwh08IdPCHTwh08IdPCHTwh08IdPBJw4fWiUuH1o5p4Q6eEOnhDp4Q6eEOnhDp4c08IdP",
"BJ9B4Q6eEOnhHZ4c08OaeEOnhzTw5p4c08IdPBH0HhDp4Q6eEOnhDp4Q6eEOnhDp4Q6eEOngjhw8JWyVtJWyXb0lYZ1HpK3pK2ncencekrekre",
"krekrekrejIcvrYyXL6krencencencencencadx6dx6dx6M6z07j07j07jTuNO407j0lbTuPTuNO49Gddp3HpK2ncencencencencencadxpAc",
"tJDl9bJW9O49JW9JW9O40lbJW0lb0lb0Z1GStp3GncekrZ3G/YBdHyPq+fpL6f8Ay/pdH5Op8/S/R/yhVxnFcZxXGcVxkKuMclwcdmQq4yFXGQ",
"q4yFXGdDceOzIX/kyFXGQq4yFXGKJTjjHDb44yFXGQq4yFXGQq4zpTjz2ZCuMhVxkK4yFXGKII89mQrjIVxkK4yFcZzfTjPjxka4yP/kz48ZCu",
"MaUEOOxCuMjXGQrjIVxn58f2QrhCuMhXGQrjEia44NKW44yFcZCuMhVxkK4z4MIVxkKuMhVxkK4xQkkeezIVcZCrhCrjIVcIP8cH1fS/T+m/pa",
"6Pk6nz9+R0PkfV8/al/q+kuj5Op8/fk9Ab9rPGWT7WT7WT7WOCP8+7J9rJ9rJ9rJ9rIJP8flk+1k+1k+1k+1i5R/Mal/c8JZ4yeEs8ZZLJL8O5",
"4SzxlnjLPCWLg6dyfazxlnjLPGWSn/tkpuf5Mn2sn2Mn2Mlex0H+fc8ZZ4SzwlnhJPK3c8JZ4yzwlnjLFy/sNo/7sn2sn2slexPtZBrp47k+1k",
"+1k+1k+1i4Ondk+1k+xk06yfayC/8Ab+wHQ+R9Xz9Jfa0uj5Op8/YCHTwh08IdPCHTwh08EfQfSiHTwh08IdPCHTwh08IdPCHTwh08IdPBHDh9",
"aEcuH1oh08IdPCHTwh08IdPDmnhDthDp4Q6eCT6Twh2wh08IdPCHTwh08IdPCHTwh08IdPCHTwdTwh08IdPCHTwh08IdPDmnhDp4Q6eEOngk4c",
"PrQ05cPrRDp4Q6eEOnhDp4Q6eEOnhzTwh08OaeCPpPCHTwh08OaeEOnhDp4NpfL0lb0l29JdvSXb0l20l29JdvSVvSXb0TfUeku2krenceku3p",
"K3pK2S7ekrekrekrejb6jJW9JdvSVvSVslbJdvSXbJdvSXb0TcOX1GcuX1slb0lbJW9JWyVvSVvTuNJW0l20dHJ6S7eku3pK2St6S7eku3pLt6",
"Stku3pLtjvqPpZNmncencHcencZ3BK3p3BK3omlcvR9X0l9Mf0hdB1Pn6XT9qi6PkaUvhjIVcIVMZHbjIVP2fB+yFQhVI7cIVP2KIfDnsQqYQr",
"+yFD4MZ8OMhXGQqYyFTGQq4yFTBw0uPHYhVxkKuMhUxkKuMtHjsfDjOK4z4cZxXGKE1xxjhtuOMhVxkKuMhVxkKuMa8OPPZkKuMhVxkKuMhVxk",
"CfHnszimM+HGcVxnFcZw304cdI4zimM4pjOK4ziuMckuOEKuMhVxkKuMhVwUp/F2ZHZhCr+yFXGQq4xJJ9OP7ALo+TqfP0l9rDofJ1Pn78jofJ",
"1Pn6X6X0/wCT9Lo/J1Pn/L8/SLRP+7IezIezIV0hXWRcf9EPdkr2ZD3ZD2ZKhvw7shTSPuyHuzwtiX2ZCf7s8LZ4Wzwtk06yIH+Xc8JZ4Szwln",
"hLJXK/LuR7TwlnjJ4SxJmv+mPk/wDtnjLPGWeMs8ZZKhL8O7PGTzlnnLPGWJQb/HuzwlnhLPGWeMs4c/yHy/uzwk8JZ4Szxljgk/5njLPGWT7W",
"eMsTSV+fdk+1k+1k+1njLFJ/3Y+r+kv4/tfqXyPq+l+h9P8AQ+l0Bpy+HhzTwh08IdPCHTwh08IdPCHTwh08IdPBJ9N9KIdPCHTwh08IdPCHTw",
"h08IdPCHTwh08IdPCPxPD/AE8I7PCHTw5p4c08OaeEOnhzTw5p4dDh4NOXD60Q6eEOnhDp4Q6eEOnhzTw5p4Q6eEOngp6Dwh08IdPCHTwh08Id",
"PCHTwh08IdPDmnhDp4S6D6UQ6eEOnhDp4c08IdPCHTwh08IdsIdPBJyuHhLtkrZK2St6S7ejOoyXb0lbJW0lbSVvSXb0l29Jdsl29E3K5fUbcu",
"WStkrekrZK3pLv9ku2S7ZLt6S7ZL6z0l29JW9JW9JW9JW9JW9JW9JdtJdtJW9JdRku3pK3pLt6St6S7ekrZLtku2S7eibhy+tjJcvrZ3GS7eku",
"3pK3pNmncadx6St6St6Juo9JW9O49O40lbSVt/y6PpF0fI+r5+1n9KXR8nU+fpL/ACoVMOK4ziuM+DGcUxjbLh47M4rjOK4ziuM4rjFKeGMjsx",
"nw4yO39kK4Qk1wGk2+GEKmMhUwhUxkKmM+DGQqEKmEKmMhVxnElDD4cIUxkK4z4MZ1dGMhVxnFcZC/8mQq4yFXGPgUOOzPhxnFcZxXGcVxkKG4",
"cdmcVxnFcZxXGcVxnErjg+T44yKcIVcZFOM4rjOmYc9mfBh8H7PgxnwEKGocnx4R/wDBnx4fBjPMh9Xz9L9T7ULo+R9X0v0ftZdV8j6v6X6n03",
"9IXR8nU+fvzLoHLn+TPCWeMs8ZZ4yyBWd2eFsn2sn2s8LYlU8ee5H3ZCusjXWR9mJHD+bHy/sce5PtZK9mSvZjacL8O7JXszwlnhLJXsdR+Hch",
"7s8LZPsZ2Os8DZLf+2T7WeMsn2sn2scGfn3ZPtZ4yyfayfazqX7sn2sn2sn2sn2sXJf9MaR/2Z4yzxlnjJ4yyEKndkr2J9hPsJXsck3+Hch7EP",
"Yh7EPYh7f5fq/S6HydT5+kvpz+k9D5Op8/SX+RDp4Q6eEOnhDp4Q6eCvoPpRDp4Q6eEOnhDp4Q6eEOnhDp4Q6eEOnhKHD60NcuHhDp4R2eEOnh",
"Dp4Q6eEOnh/p4Q6eEdnhz0nhDp4Q6eEOv0Q6eEOnhDp4Q6eEOnhDp4Q6eDT6T6UQ6eEOnhDthDp4Q6eEqeEOnhDp4Q6eCOHD60NOXD60Q6eHNP",
"DmnhHZ4f6eHNPCOzwh08IdPBT0HhDp4Q6eEOnhDp4Q6eDbly62dx6dx6St6dx6dxncencadx6St6Jus/x+SVtJW9O49O49O40lb0lbTuPTuNO4",
"0l9Zku3pK2ku3pK3pK2St6S7ZK3pK3om5XL6jJcvrZK3pK3pK3pK3pK2krencadxpK3o7jk+lkrZLt6S7eku2S7ZK2St6StkrZLt6O6jJW9JW9",
"O49JW0lbSVtO407j0lb0TcOWPq+fpL+L7WXR8nU+fpfqfazofI5N/xEa4fDhD3EK4z4uezIVxkK4yF/wCTIVcYkoI89mfDjIVxkK4yFcZGuMjM",
"RxkK4yFXGQpjIVcZ0FHjscUxnw4z4cPgxkJp8MZxXGcUw4pjOK4xclxwaTb44yFcZCuMhXGQrjPx489mQq4yKcZCrjIVcYoJ8eezOK4z4cZ8OH",
"FMZxMRxkKn7OK4QqYyFTGQqYOGuDjsQrjIUxkK4yFTGRhuPHYhVxkKuMhUxkKuMSRzHH9gOh8nU+ftT+j9LofJ1Pn6S+1j0PkfX8/S/RX0/wCX",
"9L9g6nz9Jf5LaNr+bJVdZK9mSvdkPZjRwv5k+1k+0n2sn2MUk6d2eMnhJ4SzwlifsZ4yzwlnhLPGWeMsRYv3Z4yzxlnjLPGWSuV+fcn2Mn2s8Z",
"ZPtYuSX82No2v5sn2sn2sle7J9rGjS4cd2T7WeMsn2s8ZYpJv8e7PGTxlnjLJ9rJT/ANshP9mQ9mT7GQ92Q92dR+Xc8JZ4ST7DwkldP5HlLPCW",
"eEs8JYl7GPq+fpdH2o9D5H1fP0v0ftZdHyNOXDwh08IdPCHTwh08IdPCHTwh08IdPCHTwn0Xg5p4R2eEOnhDp4Q6eEOv0Q6eEOnh/p4f6eCPoP",
"CHTwh08IdPCHTwh08IdPCHTwh08IdPBJw4fWhHLh9aIdPCHTwh08IdPCHTwh08IdPCHTwh08EfQeEOnhDp4Q6eEOnhDp4Q6eEOnhDp4Q6eEOnh",
"H4nhzX6I7PCHTwh08IdPCHTw5p4R2eEdnglyuHhK3pLt6dx6St6St6M+oyXb07j07jSVvTuM7j07j07j0lb0Zx5fWxtLl9SXb07jO4ybPSVslb",
"0l2yXbSXYTfUZNnpK3pK3pLt6S7ZK3pLtkrekrekrejb6j0lb0lbJdvSXb0l29JWyXb0l20l2xNyuX1G3Ll9bJW9JW9JdvSXb0lbSVtJW0lb0l",
"b0Z9RkrekrZLtku2TZ79gOh8j6vn7UP6Quj5Op8/S/Q/yfYwhQ+DGfBjIUENLhweZM8yPMv/AJvMmfDjPiPMmfHjEia44NJt8cIVcZCuMhVwhV",
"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"
].join("");
/* tex-concrete.jpg */
__TEX_B64["concrete"]=[
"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",
"NeV0VuF95HTTad5n86bc50025zpptznTTbwKcZ002532FbzU5OvLt025zorfE5nWm3OdNNuHTi6dNNvl5itznTTTkfN15dNNuLR8DpptznRW5z",
"pptznTTTN7dNNuc6abc50VO+brmdFbjV89+jpptzutNuHPH0qZ32Fb4pmOitznRW4kcTorScfr2024XXG6abW4WDE8joqHWY6abc500253Stzn",
"RW5zpptznTTbnOmm3O6Vuc6K3DiON0VvP1zOmm3z3lOif5lEolHwUM+EolEolEoklEokklEkolEo+EolEolEolEolDajS/zKJRKJRKJXiSUSiU",
"SiUSiUSiUSiUSiSUSSiUSiSUSSiVCRCNqIRCIRtRCIRCNqNqNqI0kIhEIhEIhEIhG1G1G1EI2o2o2o2o2oaULStu1EIhEI2ohG1G1G1G1G1G1G",
"1EIhEIhEI2ohEIhG1EIhEI2ohEI2oaUabc5mm31pkuitznTTbnOit5e8B0025k/B0Vvt3jumm32dMd0024nXCxW4nXC6KmW/P86bcrry6K3OdN",
"Nud0rc50025PXo6K3z156xnRW5zoqZzppt9O8l0Vuc6abe8qPLoqHeY6KnJ3guitznRfVg98jppt4ph8XXA6K3O6VM50VuSnD9HTTbnOipid8L",
"orc50S/ON17uit5ujrldFbnOit5FXBdFbnOitznTTb56E/RYrFbnOmmmAuZ0Vuc6aaZzpptznarc50VM50VM50Vuc6abc50VvfH1guitznTTbn",
"dabeCPuK6K3A68/OJ0VM9W5zoreSjwXTTbnOmm3O6T/MkolEnxkkolEkkkokkklEolEkkkolEkolHwlEkobUK2USiSfMolEo+E+J8SiSUSSiUS",
"iSSSUSiUfCSUNqP/xAAUEQEAAAAAAAAAAAAAAAAAAACg/9oACAEDAQE/AQAf/8QAFBEBAAAAAAAAAAAAAAAAAAAAoP/aAAgBAgEBPwEAH//EAC",
"IQAAMAAgEFAQEBAQAAAAAAAAABMUBQEBEgITBxQVFhkf/aAAgBAQAGPwIiIiIhEREIiERCIiIiIhCIiIiIhEQhEQiIiIfhC8ERERERCIiIiIhE",
"REREREIREREREREREREREREREFjX0sWX47V2+ctZPXvWexaBaBaBZ7FoF2deuWxaBYPT3MWgWgWexaBaBZ7F80C0Cz31FoFoFnsWgWgWgXt84a",
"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",
"4iNFfrTC7qeHU//Z"
].join("");
/* tex-pave-plaza.jpg */
__TEX_B64["pave-plaza"]=[
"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",
"RZHzE5HzOwfMA9mILAxCBLP3icInI+YCGTt3E5HzAOvzGjh2CJw+YDUE5EdxY7j5zsHzGG/wAow857iXBk6Aicj5jTBhOROwROR8x8hAMXF2Yb",
"ZHzGOR8xhNheYnI+YQC5HzGCA2n/2gAMAwEAAgADAAAAEBBJIJIFAPNGOPIIIKJOGHKABAMPBFKMHLMHGILJADPKFPCKAHGFJDLDJLDPCCLCEB",
"BEJJLFLBKAPCKHCMCADINBEKNLEACLEKEDFLKJKODCEBFDFLNLCNJAMACNNENPLPAMOLMFAEBNDCOHINPPDOIFFMBJKMIDEJLEAEKNDFNIFEAE",
"CFKIAFMLLHCKFFBGBEEJJCFCDBGLONCNFANHNBKDLOHPDMBDOMOMIGLCAMFHJBGOBBOPGNJNNHGPGLBCFFEEEKBNJIAOBGDPBAIEPHGKPOOLMB",
"PLLMELOFFHFLMMDAENCGHFMDDDNKMKLKFDJCIMCPOHELHHIKAFKOOGHMLIIDHFMEEDCDBHINCLMKHAMKHAMCKOEMCABLANCFMBJFKHLPOBNFIF",
"HPIOJAPBANFBJDECFNBCAEIPDGKDEPAODINKILBDBBPLMINHBGFCLNNEPALMMJBPKFMBKOFNCDCKDFIBGABJGKPKFKIMILCIPOHCPHHNCOINKH",
"FONIONMOOIDJLNIBCEMNEDJLCFMMDFELHNJICPOEINPJJJAGOKPMKLNOCOHEOMMLAKACNEFMHAAPHFJNDHJJDLBHFOHLJMGABPKJLDJAKBBICJ",
"DLFNCIINCPDOCDFLAMLCHABOMKFEMPOHDMPEPAPIICDLPJMNGEDCDCBLEEMKGGNNIKKLMAEHBOPAFDKNKKMIPONOLKOEGCOFIPGDKIIPNCCIDB",
"LDMJCCPANHILABEOEKJONELPNLMJCBNJKFNGBMDKEODAAMFHEJACCBHAIGBIENGFPAOAPEFKCJOJOGJNJPJAOHBMDGAJFEOEENMMLGDEJBBALK",
"IOAPCPPJNKPOMIFDMDILPDGNHMJBHLCDGNLFBGGLNDFACJNBGNKFHAIGPPJLOPJEHJPBHPPHPEANPPEGLCOANLFPHFNAEDCHOGFHCBOIPHBEHP",
"MKNJHFBFDJGKJEILHDJJEJLNMDMOFDFLIOIPBFFEJCEEBDGBMFMLPDBEBLDCJNCEOAPBBEBMGOJAHNNP/EABQRAQAAAAAAAAAAAAAAAAAAAKD/",
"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"
].join("");
/* tex-stone-gate.jpg */
__TEX_B64["stone-gate"]=[
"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",
"REREYoaUSUiIiIiIiIiIiIiIiIiIhpRJSIiIiIiIiLQ+LzufF53Pi87nz587nxc3Pi87nxedz4vO58XNz4vO58XNz4vO58XNz4vO58Xnc+Lzuf",
"Fzc+LzufFzc+fPNz4vO58Xnc+LzufPnz+8kVGSKioqKhtRNSoqKioqKioqKioqKioqG1E1jUVFRUVFRUVFRUVFRUVDaialRUVFRUVFRUVFRUVF",
"RUNqJqVFRUVFRUVCSkRERGKMURERiiIiIiIxRihpRJTFGKMUYoiMURERijFERiiIiGlElMUYoiMURERERERERGKMUYoaUSWOKMUYoxRiiIiMUY",
"oxRijFGKMUNKLzufF53Pnz53Pnz53Pnz53Pi87nxedz58+dz5883Pi87nz587nz587nxedz4vO58Xnc+fPnc+Lm58+fO58Xnc+fPnc+LzufPnz",
"ufF53Pnz53PialRkjJFRUVFRUVFRUVGSKhtRNY5IqKioqKioqKioqKioyQ2omsckVFRUVFRUVFRUVFRUVDaiaxyRkioqKioqKioqMkVFRUNqRE",
"REYoiMURDSiSkRERERERERERERERERENKJKRERijFERiiIiMUYoxRijFGKGlElIjFERERERiiIxREREREYoaUSUiIiIiIjFGK0Pi5ufPnzufF5",
"3Pi87nxc3Pnz53Pi87nxedz4ubnz587nz587nxc3Pi5ufF53Pi87nxc3Pi5ufF53Pnz53Pi5ufFzc+LzufF53Pi8/uoqKjJFRkjJD+lE1KioqK",
"ioqKioqKioqKiobUTWOSKioyRkioqKioqKjJGSMkNqJrGoyRUZIqKioqMkZIqKioqG1E1KioqKioqKhJSIiIiIiIiIiIiIiIiIiGlElIiIiIiI",
"iIiIiIiIiIiIiiSkRERERERERERERERERENKJKREREREREREREREREREQ0oubnxc3Pi87nxc3Pi5ufF53Pi5ufFzc+Lm58XNz4vO58XNz4ubnz",
"587nxc3Pi5ufFzc+Lm58Xnc+Lm58XNz4ubnxedz4vO58TUqKioqKioqKioqKioqKiqJqVFRUVFRUVFRUVFRUVFQ2ompUVFRUVFRUVFRUVFRUVD",
"aialRUVFRUVFRUVFRUVFRUNqRERERGKIiIaUSWOKMUYoxRijFGKMUYoiMUYoxRih/KnyljijFGKMUYoxRijFGKMUYoxRijFD+VPlLHFGKMUYox",
"RiiIxRijFGKMUREQ0okpERERERERFofPnzufPnzufPnzufFzc+fPnc/Pz53Pnz53Pi5ufPnzufPnzufn587nxc3Pnz53Pnz53Pi87nxc3Pnz53",
"Pnz53Pi87nxc3Pnz53Pnz53Pnz53Pi5+6jJFRUVGSKhtRfSxyRkjJGSKioyRkjJGSMkZIyRkhtRNY5IyRkjJGSKioqMkZIyRkjJGSG1E1jUZIy",
"RkioyRkjJFRkioyRkiobUT/lRUVFRUVFR//EABQRAQAAAAAAAAAAAAAAAAAAAKD/2gAIAQMBAT8BAB//xAAUEQEAAAAAAAAAAAAAAAAAAACg/9",
"oACAECAQE/AQAf/8QAHBABAQEBAQEBAQEAAAAAAAAAADEBMEAhECBQ/9oACAEBAAY/As+JiIiImImIiJiIxERERERERERnxMTETETExMTExMRM",
"TG/GfERERERERERGd9Z4M76zvrO+s8Gd9Z31nfWd9Z31nfWd9Z4M76zwZ31ngzvrPBnfWd9Z31ngz6qqqqqqqqqqqr+X8qqqqqr+Z9VVVVVVVV",
"VW/WKqqqqqqv5fyomImJiYiM+YmImJiYmJiIiYmImIiIiIiIiIiIjPiYiYmJiYmImJiYmJiYjPiIiIicNZ31ngzvrO+s76zwZ31nfWd9Z4M76z",
"vrO++HO+s8Gd9Z31nfWd9Z31ngzvrOFVVVVVn1VVVVVVVVVb9Z/FVf2/t/jPqqqqqqqqqqrFVVVVZ8RMRMTExMTExExMTExMZ8RExMRERERERG",
"fExMRExMTETExMTERvxnxExERERMTERMRGd9Z31nfWeDO+s76zvrO+s76zwZ31ngzvrO+s76zvrO+s76zvrO+s76zwZ31nfWfVVVVVVVVVVWfl",
"VVVVVVX8v5n1VVVVVVVVVViqqqqqqqqqqImIiYmJjERERERERERGfEREREREREREREREREREREZ8RERETjngzwZ4M8Gd9Z4M8GeDPBnfWeDO+s",
"8GeDPBngzwZ4M8Gd9Z4M76zwZwqqqqq/t/L+X8v5V/Kv5n1VVV/KqqqqqsVV/av5fyqq/mfVVVVVZ8REREREREREZ8TERETETExETERGfERERE",
"RERERGfERERMTERERERnfWd9Z31ngzvrO+s76zvrO+s76zwZ31nfWd9Z4M8Gd9Z31nfWd9Z4M76zvrO+sVVVVVVVVVVZ9VVVVVVVVVVZ9VVVVV",
"VVVVfzPqqqqqqqqqqqJiYiYmIiIiIiIiIiIiM+JiIiJiYiJiYiJiM+IiYiIiImJiImIiIiIicNZ4M76zwZ31ngzwZ4M8GeDO+s774NZ4M76zwZ",
"31ngzvrPBnfWeDO+s8GcKqqqq374c+qqqqqqqqqrfrPqqqqq/lVVVVVV/L+X8iIiIiIiIiIn5ERERERERERERERERERERGfET8iIiIiIiIzwZ4",
"M76zwZ4M8Gd9Z4M8GeDPBngzwZ4M8GeDPBngzwZ/gZ31ngzxVfyqq/lVVX8z6qqv5VVVVV/L+1VVfyqqqq/mflX8v5f4qr+xERERGfETExExMT",
"ExMRExMTG/GfETExMTExMTETExMTExvzGfExMRMRMRERMTERvxiIiIicNZ31nfWd9Z4M76zvrO+s8Gd9Z31nfWd9Z31nfWd9Z31nfWd9Z4M8Gd",
"9Z31ngzhVVfyqrPqqqqqqqqqq36z6qqqqqqqqqt+s+qqqqqqqqqq/l/qv/xAAiEAACAQMFAQEBAQAAAAAAAAAAYaEwMZEBESFx8VEQQSD/2gAI",
"AQEAAT8htxb4eIL4E8C2BLAng8YWweYJYEsCWDzhLBu/C3w5VppYUFsCgoKYFMCmBTAoLYFMCgsKG6cLG6Nlvh4x4wng8YXweMeMeMeMeMeMJ4",
"PGPELOW+FtLCmBbApgWFhTAoKC2BQWFMCgsbrwsQK8YiV7vRDrxiJXjECvGI1e70Qq8QiV4BArwCJXhECvGIleEQK8YjV7nRCrxCJXudECvGI1",
"e50Qq8YiV73RArxiNXhEKvGIle70W0sJCQkICwsLCQkJCAgJCBuvCxtvCwoKDtBQdoKCgoKCgoKCgobrzoWwsLCQtkSyJCQlkSEsiWRISEhYsp",
"b6X1pYUFBQUFBAUFBQUFB2goM0N04WFMHmC2DzjzDzBPBo9XG3wXD4eILYPEPMPGPGPMEsCeBbB5x4wlg8Y3Phb4bTwsIYFMCgpgUwKYFMC2Bb",
"ApgUwKYEMCGDXccLFuLfDzhbB4x4x4x4x4wng848Q8Y8Y8Y8Q3vhb4W0t8FsCmBQUwLYFBQ3/wBwiBXjEavc6IFeMRK8YiV4xGr3OiFXjESvGI",
"leMRK93ohV4xErxiNXjFvqvc6IdeMRK9/ogV4xGr6wEKvGI1eMRK8IjV7nRFrxiBQWFBQWFBQUN04WLYWEBYUFhYSEhYWEBYWFhIspYvrSw7Qd",
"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"
].join("");
var __photoTex={}, __photoMatCache={};
function photoTex(name){
  if(!__photoTex[name]){
    var t=new THREE.TextureLoader().load("data:image/jpeg;base64,"+__TEX_B64[name]);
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
function facade(width,floors,style){
  style=style||"teach"; if(style==="brick")style="teach"; if(style==="cream")style="hall";
  var ck=width+"|"+floors+"|"+style;
  if(__facadeCache[ck])return __facadeCache[ck];
  var __t=facadeDraw(width,floors,style);
  (function(){var c=__t.image,g=c.getContext("2d"),W=c.width,H=c.height;
    var gr=g.createLinearGradient(0,H*.78,0,H);
    gr.addColorStop(0,"rgba(30,26,20,0)");gr.addColorStop(1,"rgba(30,26,20,.42)");
    g.fillStyle=gr;g.fillRect(0,H*.78,W,H*.22);
    gr=g.createLinearGradient(0,0,0,H*.1);
    gr.addColorStop(0,"rgba(30,30,36,.30)");gr.addColorStop(1,"rgba(30,30,36,0)");
    g.fillStyle=gr;g.fillRect(0,0,W,H*.1);
    [0,W].forEach(function(x){var e=g.createLinearGradient(x,0,x+(x?-26:26),0);
      e.addColorStop(0,"rgba(34,30,24,.34)");e.addColorStop(1,"rgba(34,30,24,0)");
      g.fillStyle=e;g.fillRect(x?W-26:0,0,26,H)});
    __t.needsUpdate=true;})();
  __facadeCache[ck]=__t; return __t;
}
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
  function leafMat(tex){return __stdMat({map:tex,alphaTest:.38,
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
function __treeProto(kind,idx){
  var k=kind+idx;
  if(!__treeProtos[k])
    __treeProtos[k]=kind==="poplar"?__poplarProto(900+idx*131):
      kind==="pine"?__pineProto(500+idx*97):__broadProto(100+idx*173);
  return __treeProtos[k];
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
  var trunkGeos=[], crownGeos=[], snowGeos=[], _c=new THREE.Color();
  function paint(geo,hex){
    _c.setHex(hex); var n=geo.attributes.position.count, arr=new Float32Array(n*3);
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
    crownGeos.push(paint(xform(new THREE.IcosahedronGeometry(r,1),x,y,z,rx,ry,rz,1,sy||.86,1),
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
  if(crownGeos.length){
    var crown=new THREE.Mesh(merge(crownGeos),crownMat);
    crown.castShadow=true; crown.receiveShadow=true; g.add(crown);
    var cap=new THREE.Mesh(merge(snowGeos),
      windify(__stdMat({color:0xeef1f6,roughness:.95,flatShading:true})));
    cap.visible=(typeof snow!=="undefined"&&snow); g.add(cap); __treeSnow.push(cap);
    g.userData.crown=crown;
    /* 四季树冠注册 (A37): 材质色乘顶点色换季, 冠团绕冠心缩放显疏密,
       雪盖同变换跟着冠走; 迟建的树 (窗外景) 立刻按当前季节上色 */
    var _se={mat:crownMat,crown:crown,cap:cap,kind:kind,
      cy:kind==="poplar"?5.4:kind==="pine"?4.0:4.6,   /* 收冠枢轴压到枝顶附近, 冠底不抬离干顶 (A55) */
      jr:.92+((seed*7919)%1)*.16, jg:.94+((seed*104729)%1)*.12};
    window.__seasonTrees=window.__seasonTrees||[];
    window.__seasonTrees.push(_se);
    if(window.__treeLookCur)__styleTree(_se,window.__treeLookCur);
  }
  g.rotation.y=R()*6.28;
  g.userData.crownMats=[crownMat];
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
  e.mat.color.setRGB(t[0]*e.jr,t[1]*e.jg,t[2]);
  var s=e.kind==="pine"?1:look.scale;      /* 松树常青不收冠 */
  e.crown.scale.set(s,s,s); e.crown.position.y=e.cy*(1-s);
  e.cap.scale.set(s,s,s); e.cap.position.y=e.cy*(1-s);
  if(!e.crown.matrixAutoUpdate){e.crown.updateMatrix();   /* A152/A154 冻结后换季手动刷本地+世界矩阵 */
    if(e.crown.parent)e.crown.matrixWorld.multiplyMatrices(e.crown.parent.matrixWorld,e.crown.matrix)}
  if(!e.cap.matrixAutoUpdate){e.cap.updateMatrix();
    if(e.cap.parent)e.cap.matrixWorld.multiplyMatrices(e.cap.parent.matrixWorld,e.cap.matrix)}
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
  mapRects.push({x:o.x,z:o.z,w:o.w,d:o.d,c:o.mapC||"#a05a42",name:o.name,h:h,style:style,floors:o.floors,face:o.face,flat:o.flat,plain:o.plain,roofH:o.roofH});
  if(o.name){var s=nameSprite(o.name,o.big?17:12.5); s.position.set(o.x,h+(o.flat?5.6:7.2),o.z); __freeze(s); scene.add(s); labelSprites.push(s)}
  grp.userData.ent=ent;
  __freezeTree(grp);   /* A152: 楼体静态; 后加的金字/LED 是新子件, 不受影响 */
  return grp;
}

