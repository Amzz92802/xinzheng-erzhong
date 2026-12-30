/* 重生之我在新郑二中上高三 · 04a-catalog-npc.js
   楼栋目录/NPC作息流动/好感/岳主任巡逻/事件弹层/选角色选班/存档码/留言箱/开放世界开关
   2026-12-23 拆多文件: 与 index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
"use strict";
/* ============ 全校楼栋目录: 每栋可进, 每层每间有门牌 ============ */
var CN=["一","二","三","四","五","六","七","八","九"];
function mkFloors(n,make){
  var out=[];
  for(var f=1;f<=n;f++){
    var rooms=make(f);
    out.push({n:CN[f-1]+"楼",rooms:[{n:CN[f-1]+"楼走廊",type:"corridor",doors:rooms}].concat(rooms)});
  }
  return out;
}
function classRooms(f,per,offices){
  var r=[];
  for(var i=1;i<=per;i++)r.push({n:f+"0"+i+"教室",type:"class"});
  if(offices)r.push({n:CN[f-1]+"楼教师办公室",type:"office"});
  return r;
}
function dormRooms(f,visit,teacher){
  var r=[];
  for(var i=1;i<=6;i++)r.push({n:f+"0"+i+(teacher?"室":"宿舍"),type:"dorm",visit:visit,teacher:teacher});
  r.push({n:CN[f-1]+"楼宿管室",type:"office"});
  return r;
}
var BUILDINGS=[
 {id:"lide",n:"立德楼（高三）",x:26,z:-59,note:"行政楼北边第一栋 · 五层真实分布。开敞走廊白柱深棕栏板，东西楼梯，西端连廊通另外两栋，厕所在连廊上。",
  roof:{x:28,z:-72,y:22.2,w:56,d:4.6,label:"立德楼屋脊"},
  floors:GAO3_FLOORS.map(function(row,fi){
    var rooms=row.map(function(nm){
      if(nm==="空教室")return {n:CN[fi]+"楼空教室",type:"empty"};
      if(nm.indexOf("办公室")>=0)return {n:nm,type:"office"};
      return {n:"高三"+nm,type:"class",mine:myClass>0&&nm===myClass+"班"};
    });
    return {n:CN[fi]+"楼",rooms:[{n:CN[fi]+"楼走廊",type:"corridor",doors:rooms}].concat(rooms)};
  })},
 {id:"teach2",n:"教学楼 · 第二栋",x:28,z:-92,note:"高二那年搬来过这栋。开敞走廊、白柱、栏板金字。",
  roof:{x:28,z:-104,y:22.2,w:56,d:4.6,label:"第二栋屋脊"},
  floors:mkFloors(5,function(f){return classRooms(f,5,true)})},
 {id:"teach3",n:"教学楼 · 北栋",x:28,z:-124,note:"教学楼群最北一栋，楼前方形树池和水泥院落。",
  roof:{x:28,z:-136,y:22.2,w:56,d:4.6,label:"北栋屋脊"},
  floors:mkFloors(5,function(f){return classRooms(f,5,true)})},
 {id:"labW",n:"实验楼 · 南栋",x:94,z:-92,note:"实验楼整体是U型：南北两栋东侧由东翼相连，院落向西开口。平时安静，考试才开——实验楼是考试的地方。",
  roof:{x:94,z:-104,y:22.2,w:40,d:4.6,label:"实验楼南栋屋脊"},
  floors:mkFloors(5,function(f){
    var r=[];
    for(var i=0;i<4;i++)r.push({n:f+"0"+(i+1)+" 考场",type:"lab"});
    r.push({n:CN[f-1]+"楼考务室",type:"office"}); return r;})},
 {id:"lab",n:"实验楼",x:94,z:-124,note:"艺术馆北边，U型东翼把南北两栋连成一体。平时没人、安安静静，只有考试时灯全亮。",
  roof:{x:94,z:-136,y:22.2,w:40,d:4.6,label:"实验楼屋脊"},
  floors:mkFloors(5,function(f){
    var r=[];
    for(var i=0;i<4;i++)r.push({n:f+"0"+(i+1)+" 考场",type:"lab"});
    r.push({n:CN[f-1]+"楼考务室",type:"office"});
    return r;
  })},
 {id:"admin",n:"行政楼",x:68,z:8,note:"米白方砖、深棕雨棚，正对校门。立面红字：新时代 新思想 · 新目标 新征程。",
  roof:{x:50,z:8,y:36.3,w:15,d:27,label:"行政楼楼顶"},
  floors:(function(){
    var out=[{n:"一楼",rooms:[{n:"行政楼大厅",type:"lobby"},{n:"一楼值班办公室",type:"office"},{n:"接待室",type:"office"},
      {n:"值班室",type:"office"},{n:"一楼走廊",type:"corridor",
        doors:[{n:"接待室",type:"office"},{n:"值班室",type:"office"}]}]}];
    var names=["行政办公室","教务办公室","会议室","资料室","档案室","年级办公室","接待会议室","办公室"];
    for(var f=2;f<=9;f++){
      var rooms=[];
      for(var i=0;i<4;i++)rooms.push({n:CN[f-1]+"楼"+names[(f+i*2)%names.length],type:"office"});
      out.push({n:CN[f-1]+"楼",rooms:[{n:CN[f-1]+"楼走廊",type:"corridor",doors:rooms}].concat(rooms)});
    }
    return out;
  })()},
 {id:"annexA",n:"行政楼西侧附楼",x:28,z:19,note:"行政楼西侧单层白平顶附楼，米白方砖和行政楼同材质，南边是停车场。官方14栋主体清单里没单列它、门上小牌也看不清，具体是干什么的还没确证，先不编名字。",
  floors:mkFloors(1,function(f){
    return [{n:"附楼一层",type:"office"},{n:"附楼房间",type:"office"}]})},
 {id:"art",n:"艺术馆",x:69,z:-70,note:"校门北边亮蓝大屋顶，墙角金色竖排三字。晚会和成人仪式都在这儿。",
  roof:{x:98,z:-70,y:15.9,w:40,d:5,label:"艺术馆蓝屋顶"},
  floors:[
   {n:"一楼",rooms:[{n:"剧场大厅",type:"art"},{n:"艺术教室（一）",type:"class"},{n:"艺术教室（二）",type:"class"},{n:"器材室",type:"storage"}]},
   {n:"二楼",rooms:[{n:"排练厅",type:"art"},{n:"艺术教室（三）",type:"class"},{n:"活动教室",type:"class"},{n:"教师办公室",type:"office"}]}]},
 {id:"gym",n:"体育馆",x:70,z:78,note:"行政楼东南，玻璃转角、无障碍坡道。男生宿舍就在它南边。",
  roof:{x:98,z:78,y:15.9,w:38,d:5,label:"体育馆蓝屋顶"},
  floors:[
   {n:"一楼",rooms:[{n:"室内篮球场",type:"gym"},{n:"器材室",type:"storage"}]},
   {n:"二楼",rooms:[{n:"体育教师办公室",type:"office"},{n:"器材室",type:"storage"}]}]},
 {id:"canteen",n:"食堂",x:-56,z:80,note:"西南角白屋顶，正方形平面，三层：一二层学生食堂，三层教师食堂。铃一响，全校往这儿冲。",
  roof:{x:-81,z:80,y:14.5,w:32,d:32,label:"食堂白屋顶"},
  floors:[
   {n:"一层",rooms:[{n:"学生食堂（一层）",type:"canteen"}]},  /* 用户确认: 校园没有超市 */
   {n:"二层",rooms:[{n:"学生食堂（二层）",type:"canteen"}]},
   {n:"三层",rooms:[{n:"教师食堂（三层）",type:"canteen"}]}]},
 {id:"boy1",n:"男生宿舍 · 一栋",x:92,z:104,note:"东南角体育馆南边。22:20 熄灯，卧谈会才刚刚开始。",
  roof:{x:92,z:118,y:23.2,w:44,d:4.6,label:"男生宿舍楼顶"},
  floors:mkFloors(6,function(f){return dormRooms(f,false,false)})},
 {id:"boy2",n:"男生宿舍 · 二栋",x:92,z:138,note:"绿色车棚南边一栋，南环路边。",
  roof:{x:92,z:152,y:23.2,w:50,d:4.4,label:"男生宿舍二栋楼顶"},
  floors:mkFloors(6,function(f){return dormRooms(f,false,false)})},
 {id:"girl1",n:"女生宿舍 · 一栋",x:26,z:68,note:"行政楼南边，和食堂体育馆一线。八人间上下铺，粉紫窗帘，玻璃阳台门。",
  roof:{x:26,z:82,y:23.2,w:50,d:4.6,label:"女生宿舍楼顶"},
  floors:mkFloors(6,function(f){return dormRooms(f,true,false)})},
 {id:"girl2",n:"女生宿舍 · 二栋",x:26,z:104,note:"车棚南边一栋。",
  roof:{x:26,z:118,y:23.2,w:50,d:4.4,label:"女生宿舍二栋楼顶"},
  floors:mkFloors(6,function(f){return dormRooms(f,true,false)})},
 {id:"teacher",n:"教师公寓",x:-36,z:104,note:"食堂东南。备课桌的灯常常亮到很晚。",
  roof:{x:-36,z:118,y:23.2,w:46,d:4.4,label:"教师公寓楼顶"},
  floors:mkFloors(6,function(f){return dormRooms(f,false,true)})},
 {id:"bath",n:"浴室",x:-35,z:80,note:"食堂东北边、北墙与食堂北墙齐平、教师公寓正北，三层：一层教师浴室，二层男生，三层女生。晚自习下课到熄灯前那二十分钟，这儿最热闹。",
floors:[
{n:"一层",rooms:[{n:"教师浴室（一层）",type:"bath",who:"teacher"}]},
{n:"二层",rooms:[{n:"男生浴室（二层）",type:"bath",who:"boy"}]},
{n:"三层",rooms:[{n:"女生浴室（三层）",type:"bath",who:"girl"}]}]},
{id:"guard",n:"保安亭",x:130.5,z:-3.5,note:"监控墙、登记本，和一整架暂存零食。亭子旁边的零食堆得跟个小山一样。",
  floors:[{n:"值班室",rooms:[{n:"保安亭值班室",type:"guard"}]}]}
];
/* 入口金圈 */
BUILDINGS.forEach(function(b){
  var ring=new THREE.Mesh(new THREE.TorusGeometry(1.35,.06,8,30),
    new THREE.MeshBasicMaterial({color:0xf2c94c,transparent:true,opacity:.75}));
  ring.rotation.x=Math.PI/2; ring.position.set(b.x,.14,b.z); scene.add(ring);
  b.ring=ring;
});
function buildStorage(room){
  var w=10,d=7.5,g=interiorG;
  roomShell(w,d,{plate:room.n,floor:"tile",low:0xb0b6ba});
  for(var s=0;s<3;s++){
    var x=-3.4+s*3.4;
    for(var lv=0;lv<4;lv++){
      box(2.9,.07,.7,mat(0x5a6a72,.5),x,.3+lv*.58,-d/2+1.0,g);
      for(var b=0;b<6;b++){
        if((b*3+lv+s)%8===0)continue;
        var ball=new THREE.Mesh(new THREE.SphereGeometry(.24,12,9),
          mat([0xc96a2e,0xe8e6dc,0x2b5f9e,0xe8a13a][(b+lv)%4],.65));
        ball.position.set(x-1.15+b*.46,.58+lv*.58,-d/2+1.0); g.add(ball);
      }
    }
    [-1.45,1.45].forEach(function(o){box(.08,2.3,.7,mat(0x4a5560,.5),x+o,1.15,-d/2+1.0,g)});
    col(x,-d/2+1.0,3.0,.8);   /* 球架实体 (A281): 器材仓库整间以前零碰撞 */
  }
  /* 垫子摞 + 跳绳羽毛球 + 画架 */
  for(var i=0;i<6;i++)box(2.2,.18,1.2,mat(i%2?0x2b5f9e:0x3c7a5c,.95),-3.6,.12+i*.19,2.2,g);
  for(i=0;i<5;i++){
    var e=new THREE.Group(); e.position.set(1.2+i*.9,0,2.6); e.rotation.y=-.3+i*.12; g.add(e);
    [-.3,.3].forEach(function(o){var l=box(.06,1.7,.06,mat(0x8a6a4a,.7),o,.85,0,e);l.rotation.z=o>0?.18:-.18});
    box(.75,.95,.05,mat(0xf0ead8,.9),0,1.05,.06,e);
    box(.6,.75,.03,mat([0x7d9ab4,0xc4a06a,0x8aa87a,0xc98a9a,0x9a8ac0][i],.9),0,1.05,.1,e);
  }
  box(1.4,.9,.8,mat(0x8a7a62,.9),4.2,.45,.6,g);
  col(-3.6,2.2,2.3,1.3,1.15); col(3.0,2.6,4.6,.7); col(4.2,.6,1.5,.9);
  /* 垫子摞跳得上去/画架排/纸箱实体 (A281) */
  toast(room.n,"球、垫子、画架都收在这儿，体育课和美术课的后勤仓库。");
  return {w:w,d:d,spawn:[-w/2+1.5,d/2-1.6]};
}
function clearInterior(){
  for(var i=interiorG.children.length-1;i>=0;i--){
    var c=interiorG.children[i];
    if(c===indoorLight||c===indoorAmb)continue;
    interiorG.remove(c);
    disposeObjectTree(c);   /* 新建材质/贴图真释放, 共享缓存不误伤 (A220) */
  }
  indoorActs=[]; indoorCols=[]; boardRedraw=null; window.__classClock=null;
}
function enterRoom(b,floor,room,jump){
  if(jump&&typeof __clearBodyForScene==="function")
    __clearBodyForScene();   /* A596 地图直达站直了进, 推门走进不传 jump */
  if(typeof cancelBall==="function")cancelBall();     /* 球/计时跑不跨场景 (A244/A245) */
  if(typeof cancelRace==="function")cancelRace();
  /* 直达房间先下车 (A565): enterBuildingWalk A552 早就留车在
     门外, 地图直达食堂/宿舍/办公室/我的班却走 enterRoom,
     骑着车点传送, 车被 rideUpdate 拽进室内坐标跟着进屋。
     屋里推门进房时车本来就不在身上, 这里是空转。 */
  var _leftBike=typeof leaveBike==="function"&&leaveBike();
  clearInterior();
  if(typeof buildingG!=="undefined")buildingG.visible=false;   /* 房间与整栋楼室内互斥, 防叠场 */
  /* 室内锚点=楼栋真实坐标 (A225): 旧版自己班/食堂/实验楼写的是
     旧布局坐标 (离作息点 27/64/27 米), effPos 拿它算作息距离——
     坐在自己教室里上课、食堂里吃饭、考场里考试全算没赶上,
     地图红点也落在几十米外。统一用楼栋坐标, 不再特例。 */
  indoor={b:b,mode:"room",floor:floor,room:room,
    anchor:{x:b.x,z:b.z}};
  onRoof=null; pose=null;
  if(typeof stopFlightState==="function")stopFlightState();   /* A144: 按钮文字/人物显隐一起同步 */
  lightOn=true; windowOpen=false;
  indoorLight.intensity=60; indoorAmb.intensity=26;
  interiorG.visible=true;
  var built;
  if(room.type==="class")built=buildClassroom(room,false);
  else if(room.type==="empty")built=buildClassroom(room,true);
  else if(room.type==="office")built=buildOffice(room);
  else if(room.type==="lab")built=buildLab(room);
  else if(room.type==="dorm")built=buildDorm(room);
  else if(room.type==="corridor")built=buildCorridor(room);
  else if(room.type==="canteen")built=buildCanteen(room);
  else if(room.type==="storage")built=buildStorage(room);
  else if(room.type==="wc")built=buildWC(room);
 else if(room.type==="bath")built=buildBath(room);
  else built=buildHall(room);
  indoor.w=built.w; indoor.d=built.d;
  var _which=window.__enterDoor||null; window.__enterDoor=null;
  if(built.spawns){   /* 教室: 前门进落在东头前门里, 后门进落在西头后门里 */
    var _sp=built.spawns[_which]||built.spawns.front;
    player.position.set(IN.x+_sp[0],0,IN.z+_sp[1]);
    /* 镜头往屋子中间退, 不挤进门边墙角 (旧版前门镜头挤东南角, 正对倒计时牌挡满屏) */
    player.rotation.y=Math.PI; yaw=(_which==="back")?.55:-.55; pitch=.14;
  }else if(built.entry){
    player.position.set(IN.x+built.entry[0],built.entry[2]||0,IN.z+built.entry[1]);
    yaw=built.entryYaw!=null?built.entryYaw:-.55;
    player.rotation.y=Math.PI+yaw; pitch=.14;
  }else{
    player.position.set(IN.x+(-built.w/2+2.1),0,IN.z+built.d/2-1.5);
    player.rotation.y=Math.PI-.5; yaw=-.55; pitch=.14;
  }
  camDist=room.type==="gym"||room.type==="art"||room.type==="canteen"?8.5:built.spawns?3.6:4.8;
  camera.position.set(   /* 进门第一帧镜头在屋内, 且在 yaw 方向上, 不从墙角飘进来 */
    Math.max(IN.x-indoor.w/2+.5,Math.min(IN.x+indoor.w/2-.5,player.position.x+Math.sin(yaw)*3.2)),2.4,
    Math.max(IN.z-indoor.d/2+.5,Math.min(IN.z+indoor.d/2-.5,player.position.z+Math.cos(yaw)*3.2)));
  $("mapOverlay").classList.add("hidden");   /* A568 死面板 dirOverlay 已删 */
  $("btnExitIndoor").classList.remove("hidden");
  syncPausedAfterClose(); clearLandingMotion();   /* A207: 动量一并清, 不只竖直速度 */
  $("place").textContent=b.n+" · "+floor.n+" · "+room.n;
  chime([523,659]);
  if(_leftBike)toast("车留在外面了","骑着车直达房间，车停在刚才的地方了，出去还能骑。");
}
function exitIndoor(){
  if(typeof cancelBall==="function")cancelBall();     /* 室内投的球出楼不结算 (A244) */
  if(typeof cancelRace==="function")cancelRace();
  if(indoor&&indoor.mode==="building"){exitBuildingWalk();return}
  if(onRoof){var rb=onRoof; onRoof=null; clearLandingMotion();   /* A207 */
    player.position.set(rb.x,0,rb.z); $("btnExitIndoor").classList.add("hidden"); return}
  if(!indoor)return;
  clearLandingMotion();   /* A207: 出楼落地不带旧动量 */
  var b=indoor.b; indoor=null; pose=null; bState=null;
  interiorG.visible=false; buildingG.visible=false; clearInterior(); clearBuilding();
  player.position.set(b.x,0,b.z); player.rotation.y=0; yaw=0; pitch=.27; camDist=9.5;
  camera.position.set(b.x,5,b.z+10);
  $("btnExitIndoor").classList.add("hidden");
}
function goRoof(b,jump){
  if(jump&&typeof __clearBodyForScene==="function")
    __clearBodyForScene();   /* A596 地图直达楼顶站直了到, 走楼梯上去不传 */
  if(typeof cancelBall==="function")cancelBall();
  if(typeof cancelRace==="function")cancelRace();
  /* 直达楼顶先下车 (A565): 同 enterRoom, 地图点行政楼顶/
     立德楼屋脊时骑着车, 车旧版跟着上楼顶。走楼梯上顶时
     车不在身上, 空转。 */
  var _leftBike=typeof leaveBike==="function"&&leaveBike();
  indoor=null; interiorG.visible=false; clearInterior();
  onRoof=b; pose=null;
  if(typeof stopFlightState==="function")stopFlightState();   /* A144: 无人机上楼顶也要把人物露回来 */
  player.position.set(b.roof.x-b.roof.w/4,b.roof.y,b.roof.z);
  yaw=2.4; pitch=.3; camDist=12;
  camera.position.set(b.roof.x-14,b.roof.y+6,b.roof.z+12);
  $("mapOverlay").classList.add("hidden");   /* A568 死面板 dirOverlay 已删 */
  $("btnExitIndoor").classList.remove("hidden");
  syncPausedAfterClose(); clearLandingMotion();   /* A207 */
  toast(b.roof.label,"爬梯上来，整个新校区都在脚下：蓝顶、红跑道、凤台路。互动下楼。"+
    (_leftBike?"车留在楼下了，回去还能骑。":""));
  chime([659,880,1108]);
}


/* ============ NPC 按真实作息全校流动 + 老师 + 夜巡 + 跑操方阵 ============ */
var NODES={boy:[92,102],girl:[26,66],lide:[26,-57],canteen:[-54,80],track:[-42,-80],
  lab:[94,-92],gate:[124,8],tdorm:[-36,102],a:[124.5,104],b:[124.5,58],c:[108,14]   /* 绕开广场雕像台基 */,d:[124.5,-44],
  e:[-18,58],f:[-18,8],g:[-18,-44],h:[-14,100],i:[-45,58],j:[-55,64],k:[-30,-44],l:[66,-44],
  m:[66,-92],n:[-34,-62],o:[60.5,58],p:[6,143],q:[-58,104],s:[108,36],w:[-8,66]};
var EDGES=[["boy","a"],["a","b"],["b","s"],["s","c"],["c","d"],["d","l"],["l","m"],["m","lab"],["gate","c"],
  ["girl","w"],["w","h"],["h","e"],["e","f"],["f","g"],["g","lide"],["lide","l"],["g","l"],["g","k"],
  ["k","n"],["n","track"],["k","j"],["j","i"],["j","canteen"],["i","e"],["e","o"],["o","b"],
  ["tdorm","h"],["tdorm","q"],["q","j"],["h","p"],["girl","e"],["o","girl"]];
function routeBetween(a,b){
  if(a===b)return [];
  var dist={},prev={},seen={}; dist[a]=0;
  for(var it=0;it<60;it++){
    var u=null,best=1e9;
    Object.keys(dist).forEach(function(k){if(!seen[k]&&dist[k]<best){best=dist[k];u=k}});
    if(!u||u===b)break; seen[u]=1;
    EDGES.forEach(function(e){
      var v=e[0]===u?e[1]:e[1]===u?e[0]:null; if(!v)return;
      var w=best+Math.hypot(NODES[u][0]-NODES[v][0],NODES[u][1]-NODES[v][1]);
      if(dist[v]==null||w<dist[v]){dist[v]=w;prev[v]=u}
    });
  }
  var path=[],cur=b,guard=0;
  while(cur&&cur!==a&&guard++<30){path.unshift(NODES[cur]);cur=prev[cur]}
  return path;
}
/* 补学生人潮 + 老师 */
(function(){
  var extra=["同学G","同学H","同学I","同学J","同学K","同学L","同学M","同学N"];
  extra.forEach(function(nm,i){
    var route=npcRoutes[(i*3+1)%npcRoutes.length];
    var g=person(npcLooks[(i*5+2)%npcLooks.length]);
    g.position.set(route[i%route.length][0]+2,0,route[i%route.length][1]-2);
    var tag=nameSprite(nm,1.45,"#e8e2d2"); tag.position.y=2.0; g.add(tag);
    npcs.push({g:g,tag:tag,present:true,route:route,idx:(i+2)%route.length,speed:1.8+Math.random()*.8,wait:0,name:nm});
  });
  [["班主任",0],["语文老师",1],["数学老师",2],["英语老师",1]].forEach(function(q,i){
    var g=person(teacherLooks[q[1]]);
    g.position.set(14+i*6,0,-54);
    var tag=nameSprite(q[0],1.5,"#f0d9a8"); tag.position.y=2.0; g.add(tag);
    npcs.push({g:g,tag:tag,present:true,route:npcRoutes[7],idx:i%5,speed:1.6,wait:0,name:q[0],teacher:true});
  });
  npcs.forEach(function(n,i){
    n.home=n.teacher?"tdorm":(i%5===1||i%5===3)?"girl":"boy";
    n.hub=n.home; n.path=[]; n.off=[((i*37)%7-3)*.55,((i*53)%7-3)*.55]   /* 偏移收小: 不被挤进路边楼墙 */; n.inside=false;
  });
})();
var __npcPhase="";
function phaseFor(teacher){
  var t=timeMin;
  if(teacher){
    if(t<365)return ["tdorm",1]; if(t<720)return ["lide",1]; if(t<760)return ["canteen",1];
    if(t<815)return ["tdorm",1]; if(t<1060)return ["lide",1];   /* 实验楼只有考试时才去, 平时不排日常相位 (A480) */
    if(t<1060)return ["lide",1]; if(t<1090)return ["canteen",1]; if(t<1320)return ["lide",1];
    return ["tdorm",1];
  }
  if(t<352)return ["home",1]; if(t<430)return ["lide",1]; if(t<452)return ["canteen",1];
  if(t<558)return ["lide",1]; if(t<582)return ["track",0]; if(t<720)return ["lide",1];
  if(t<745)return ["canteen",1]; if(t<788)return ["lide",1]; if(t<815)return ["nap",1];
  if(t<1060)return ["lide",1];   /* 同上: 实验楼不进日常作息 (A480) */
  if(t<1085)return ["canteen",1]; if(t<1320)return ["lide",1]; return ["home",1];
}
function assignNPCPhases(force){
  var key=phaseFor(false)[0]+"|"+phaseFor(true)[0];
  if(!force&&key===__npcPhase)return;
  __npcPhase=key;
  npcs.forEach(function(n,i){
    /* 大事件集合的人不被作息相位改派 (A488): 停电/火警期间
       相位一变, 旧版会把集合点的人改成进楼 present=false,
       操场点名点到一半人没了。事件结束释放时清 __npcPhase,
       下一帧按当时作息重新派。 */
    if(window.__evHold&&window.__evHold[i])return;
    var ph=phaseFor(n.teacher), dest=ph[0];
    if(dest==="home")dest=n.home;
    if(dest==="nap")dest=i%2?n.home:"lide";
    if(force){
      var start=NODES[n.hub]||NODES[n.home];
      n.g.position.set(start[0]+n.off[0]*2,0,start[1]+n.off[1]*2);
      n.present=true; n.g.visible=true;
    }
    if(dest!==n.hub||force){
      n.path=routeBetween(n.hub,dest); n.hub=dest; n.inside=!!ph[1];
      /* present=人在不在场(进楼=false), g.visible=要不要画(距离剔除, A150);
         以前高三模式两者共用 visible, 远处同学没法剔除。 */
      if(n.path.length){n.present=true;n.g.visible=true}
      else if(n.inside&&mode==="gao"){n.present=false;n.g.visible=false}
    }
  });
}
/* ---- 活校园反应: 同学不再穿人而过 ----
   互相避让(0.9m 分离)、给玩家让出 0.95m、玩家冲过来时侧身躲开并抬手、
   走近 7m 内转头看玩家。只动 NPC 的位置/头/手臂, 不改路线与作息;
   高三模式时间快进时 NPC 速度过高则整套跳过, 不耽误赶课。
   室内/屋顶/飞行/菜单不触发。证据档位: 通用生活常识, 非校园事实。 */
var _pv={x:0,z:0,px:null,pz:null};
function _playerVel(dt){
  var p=player.position;
  if(_pv.px!=null&&dt>0){
    var vx=(p.x-_pv.px)/dt, vz=(p.z-_pv.pz)/dt;
    if(Math.hypot(vx,vz)>14){vx=0;vz=0}              /* 传送/进门挪位不算冲刺 */
    var k=1-Math.exp(-dt*7);
    _pv.x+=(vx-_pv.x)*k; _pv.z+=(vz-_pv.z)*k;
  }
  _pv.px=p.x; _pv.pz=p.z;
}
var __reactOthers=null;
/* 被挤/躲闪挪了位置后钳回墙外 (A237): 以前退让和侧身躲只改
   坐标不查碰撞, 把同学顶到墙边能一路推进墙里、树干里、围栏
   外。现在挪完过一遍胶囊推出 (同玩家 collide 的室外层, 矮台阶
   路缘照旧能跨) + 围栏/伸缩门钳制, 人退到墙面就停。 */
function npcClampWalls(gp,lowBlock,cat){
  /* lowBlock (A298): 同学不会跳, 绿篱/花箱这类矮台面也挡
     (npcCapsulePushOut); 玩家被车推沿用旧跨步尺不传。
     cat (A299): 猫传 {y,hopClear} 走猫尺 (catCapsulePushOut,
     路缘跨、低台面跃、牌底下过), 围栏/伸缩门照旧钳。 */
  if(typeof colliderCandidates==="function"&&typeof capsulePushOut==="function"){
    var cols=colliderCandidates(gp.x-1.2,gp.z-1.2,gp.x+1.2,gp.z+1.2);
    var push=(lowBlock&&typeof npcCapsulePushOut==="function")?
      npcCapsulePushOut:capsulePushOut;
    for(var pass=0;pass<2;pass++)
      for(var i=0;i<cols.length;i++){
        if(cat&&typeof catCapsulePushOut==="function")
          catCapsulePushOut(cols[i],gp,cat.y,cat.hopClear);
        else push(cols[i],gp);
      }
  }
  if(typeof fenceHit==="function"){
    var fh=fenceHit(gp.x,gp.z);
    if(fh&&fh.d<.4){
      var side=((gp.x-fh.px)*fh.nx+(gp.z-fh.pz)*fh.nz)>=0?1:-1;
      gp.x=fh.px+fh.nx*side*.4; gp.z=fh.pz+fh.nz*side*.4;
    }
  }
  if(typeof gateOpen!=="undefined"&&
     typeof gateSectionCovers==="function"&&
     gateSectionCovers(gateOpen,gp.z)&&gp.x>135.05&&gp.x<136.15)
    gp.x=gp.x<135.6?135.05:136.15;   /* 伸缩门扇实际盖住的段, 人挤不过去 (A242) */
}
/* 走路线一步 (A298): 朝目标走, 可见时先转向避让路边实体
   (路灯杆/垃圾桶/绿篱/花箱, npcAvoidSteer) 再钳墙兜底;
   远处不可见的人照旧直线走路线不白算 (125 米外剔除, 没人
   看见穿杆), 凑近显形时钳墙当帧把人推出实体。侧移速度
   封顶 6 米/秒: 高三快进赶课不横移瞬移。朝向仍由调用方
   朝目标转, 避让是侧步绕开不拧身。 */
var _steerOut={x:0,z:0};
function npcWalkStep(g,dx,dz,sp,dt){
  var d=Math.hypot(dx,dz);
  if(d<1e-6||!(sp>0))return;
  var ux=dx/d, uz=dz/d, vx=ux*sp, vz=uz*sp, p=g.position;
  if(g.visible&&typeof colliderCandidates==="function"&&
     typeof npcAvoidSteer==="function"){
    var cols=colliderCandidates(p.x-1.7,p.z-1.7,p.x+1.7,p.z+1.7);
    npcAvoidSteer(p.x,p.z,ux,uz,cols,_steerOut);
    var lat=Math.min(sp,6)*.95;
    vx+=_steerOut.x*lat; vz+=_steerOut.z*lat;
  }
  p.x+=vx*dt; p.z+=vz*dt;
  if(g.visible)npcClampWalls(p,true);
}
function npcReact(g,dt,sp,noArms){
  if(mode==="menu"||paused||indoor||onRoof||flying||!g.visible||sp>9)return;
  var u=g.userData, st=u._react||(u._react={look:0,dodge:0,side:1,cool:0});
  st.cool-=dt;
  var gp=g.position, _sx=gp.x, _sz=gp.z;
  /* 与其他同学/巡逻的人分离, 不重叠穿模。名单缓存 (A150): 以前每个
     同学每帧 map 一份新数组, 24 人就是每帧几百次分配喂 GC。 */
  var _friendN=(typeof friends!=="undefined"&&friends)?friends.length:0;
  var _sweepN=(typeof __sweeper!=="undefined"&&__sweeper)?1:0;
  /* 夜巡/保洁也进互相分离名单 (A238): 以前名单只有同学+林小满+
     岳主任+同学角色, 夜巡老师自己会躲人、别人却不躲他, 保洁大爷
     更不在名单里; 同学走路能从他俩身上穿过去。保洁大爷是清晨/
     傍晚才建出来的, 名单长度带上他, 建出来那一帧自动重建。 */
  var _checkN=(typeof __checkTeachers!=="undefined"&&__checkTeachers)?__checkTeachers.length:0;
  if(!__reactOthers||__reactOthers.length!==npcs.length+3+_sweepN+_friendN+_checkN){
    __reactOthers=npcs.map(function(n){return n.g});
    if(typeof xiaoman!=="undefined")__reactOthers.push(xiaoman);
    if(typeof yue!=="undefined")__reactOthers.push(yue);
    if(typeof patrol!=="undefined")__reactOthers.push(patrol);
    /* 查寝老师也是实体 (A490): 以前不在分离名单, 同学和玩家
       能从敲门站着的老师身上穿过去。 */
    if(_checkN)for(var _chi=0;_chi<__checkTeachers.length;_chi++)
      __reactOthers.push(__checkTeachers[_chi].g);
    if(_sweepN)__reactOthers.push(__sweeper.g);
    if(_friendN)for(var _fi=0;_fi<friends.length;_fi++)__reactOthers.push(friends[_fi].g);
  }
  var others=__reactOthers;
  for(var i=0;i<others.length;i++){
    var o=others[i]; if(o===g||!o.visible)continue;
    var ox=gp.x-o.position.x, oz=gp.z-o.position.z;
    if(Math.abs(ox)>.9||Math.abs(oz)>.9)continue;
    var od=Math.hypot(ox,oz);
    if(od>.001&&od<.9){
      var push=(.9-od)*Math.min(1,dt*5);
      gp.x+=ox/od*push; gp.z+=oz/od*push;
    }
  }
  var dx=player.position.x-gp.x, dz=player.position.z-gp.z, d=Math.hypot(dx,dz);
  /* 转头看玩家: 只转头不转身, 余光范围外不硬扭脖子 */
  var wantLook=0;
  if(d<7&&d>.01){
    var rel=((Math.atan2(dx,dz)-g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
    if(Math.abs(rel)<1.85)wantLook=Math.max(-.85,Math.min(.85,rel))*(1-Math.max(0,d-4.5)/2.5);
  }
  st.look+=(wantLook-st.look)*(1-Math.exp(-dt*6));
  if(u.head)u.head.rotation.y+=(st.look-u.head.rotation.y)*Math.min(1,dt*9);
  if(d<.01){npcClampWalls(gp,true); return}
  var ux=dx/d, uz=dz/d;                              /* NPC -> 玩家 */
  var closing=-(_pv.x*ux+_pv.z*uz);                  /* 玩家朝 NPC 冲的速度 */
  var pSpeed=Math.hypot(_pv.x,_pv.z);
  var _sameLevel=player.position.y<=1.1;             /* 玩家站看台/台地上, 不隔空挤人 (跳跃弧线内照常) */
  if(_sameLevel&&st.cool<=0&&d<3.6&&closing>3.2){    /* 冲过来了: 侧身让开 */
    st.dodge=.55; st.cool=1.6;
    st.side=(_pv.x*uz-_pv.z*ux)>=0?-1:1;             /* 往离玩家冲刺线更远的那侧躲 */
  }
  if(st.dodge>0){
    st.dodge-=dt;
    var amt=Math.min(1,st.dodge*2.4);
    if(pSpeed>.5){
      gp.x+=(-_pv.z/pSpeed)*st.side*2.7*amt*dt;
      gp.z+=(_pv.x/pSpeed)*st.side*2.7*amt*dt;
    }
    if(u.torso)u.torso.rotation.z+=st.side*.16*amt;  /* 侧身 */
    if(!noArms){                                      /* 抬手护一下, 不是投降 */
      u.armL.rotation.z+=(-.75-u.armL.rotation.z)*amt*.8;
      u.armR.rotation.z+=(.75-u.armR.rotation.z)*amt*.8;
      u.elbowL.rotation.x+=(-1.15-u.elbowL.rotation.x)*amt*.8;
      u.elbowR.rotation.x+=(-1.15-u.elbowR.rotation.x)*amt*.8;
    }
  }
  if(_sameLevel&&d<.95){                             /* 让出一步: 被挤到就退开, 0.5 米硬底线不穿人 (A237) */
    var back=npcSepPush(d,closing,dt);
    gp.x-=ux*back; gp.z-=uz*back;
  }
  /* 这一帧被挤/躲闪挪过位置且在玩家附近: 钳回墙外, 不进墙不穿围栏。
     远处同学互相分离挪的小步不查 (路线本身离墙, 省每帧查询)。 */
  if(d<4&&Math.hypot(gp.x-_sx,gp.z-_sz)>.002)npcClampWalls(gp,true);
  if(_sameLevel){                                    /* 退无可退 (背靠墙): 把玩家顶回 0.42 米外 */
    var _dx2=player.position.x-gp.x, _dz2=player.position.z-gp.z,
        _d2=Math.hypot(_dx2,_dz2), _push=npcCorneredPush(_d2);
    if(_push>0&&_d2>.01){
      player.position.x+=_dx2/_d2*_push;
      player.position.z+=_dz2/_d2*_push;
    }
  }
}
var __npcFrame=0;
function updateNPCs(dt){
  __npcFrame++;
  if(typeof npcEmotionTick==="function")npcEmotionTick(dt);
  if(typeof territoryHangTick==="function")territoryHangTick(dt);
  _playerVel(dt);
  if(mode==="gao")assignNPCPhases(false);
  /* 每帧闭包清零 (A174): 以前 24 名同学每人每帧建一个 anim 闭包、
     焦点位置每人重算一遍。改 for 循环+焦点只算一次+动画内联,
     路线/作息/动画 LOD 判定逐项不变。 */
  var _focus=(mode==="menu")?camera.position:player.position;
  for(var ni=0;ni<npcs.length;ni++){
    var n=npcs[ni];
    if(paused&&mode!=="menu")continue;   /* 暂停真冻结, 不再后台演待机动作 */
    /* 动画 LOD: 不可见的人只走路线不算关节; 远处隔帧动画、dt 放大,
       步态速度不变。近处同学照旧每帧, 避让和待机动作不受影响。
       手机 (A148) 46m 外隔帧、90m 外四帧算一次, 关节计算大头先砍。 */
    var _dist=Math.hypot(n.g.position.x-_focus.x,n.g.position.z-_focus.z);
    var _div=_dist>(IS_PHONE?55:1e9)?4:(_dist>(IS_PHONE?30:82)?2:1);   /* A731 手机动画降频线收近: 30m 外隔帧、55m 外四帧一算 */
    var _animDt=dt*_div;
    /* 大事件集合原地待命 (A488): 以前集合的人还沿漫游路线/
       高三作息往外走, 操场点名点着点着人就散了, updateNightEvent
       还叠一遍待机动画。现在集合期间只站着动一动、躲人让路,
       路线和作息都冻住, 结束恢复原位再接着走。 */
    var _held=!!(window.__evHold&&window.__evHold[ni]);
    /* 深夜校园没人 (A485/A488): 漫游和高三同一把尺。以前只藏
       漫游分支, 高三熄灯后回寝路上的人还亮着; 分区 LOD 又不认
       深夜, 每半秒把近处同学重新挂出一帧闪一下 (06a 同步改)。
       高三路线照走回宿舍, 只是不画不算动画, 省手机。 */
    var _deep=mode!=="menu"&&deepNightEmpty(timeMin);
    if(_held){
      /* 宿舍冒烟: 出事那栋进教室趴桌后室外藏起 (A491/A495),
         人还在事件名单里, 作息相位不改派, 事件结束统一释放。 */
      if(window.__evHidden&&window.__evHidden[ni]){
        n.present=false; n.g.visible=false; continue;
      }
      n.present=true;
      if(n._nightHidden){n._nightHidden=false;n.g.visible=true}
      if(n.g.visible&&!(_div>1&&((__npcFrame+ni)%_div))){
        animatePerson(n.g,0,_animDt); npcReact(n.g,_animDt,0);
      }
      continue;
    }
    if(_deep){
      if(!n._nightHidden){n._nightHidden=true;n.g.visible=false}
      if(mode!=="gao")continue;
    }else if(n._nightHidden){
      n._nightHidden=false;n.g.visible=true;
    }
    var _skipAnim=n.present===false||!n.g.visible||(_div>1&&((__npcFrame+ni)%_div));
    /* A262 受击倒地/踉跄期间站住挨打,不边倒边沿路线走 */
    if(n.__hit){ if(n.g.visible&&!_skipAnim){animatePerson(n.g,0,_animDt);npcReact(n.g,_animDt,0)} continue; }
    /* 同行同学只归 updateCompanion 驱动 (A553): 旧版作息/路线
       和跟随两套一起推, 人在玩家和课表之间来回扯, 高三时
       还会自己走进楼 present=false 又被跟随拽回身边。 */
    if(typeof __companion!=="undefined"&&ni===__companion)continue;
    /* 情侣/对象陪走只归 updateCouples 驱动 (A563): 同同行
       一把尺, 作息路线不跟陪走抢人; 时间戳过期自动交回。 */
    if(n.__driveUntil&&performance.now()<n.__driveUntil)continue;
    /* A730 领地聚集: 聚到自己地盘站着聊, 到点散开回作息/路线 */
    if(n.__hang){
      if(performance.now()/1000>=n.__hang.until||
         (mode==="gao"&&typeof isClassTime==="function"&&isClassTime())){
        n.__hang=null;
      }else{
        var _hdx=n.__hang.x-n.g.position.x,_hdz=n.__hang.z-n.g.position.z;
        var _hd=Math.hypot(_hdx,_hdz);
        if(_hd>1.2){
          npcWalkStep(n.g,_hdx,_hdz,2.1,dt);
          var _ht=Math.atan2(_hdx,_hdz),
              _hdf=((_ht-n.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
          n.g.rotation.y+=_hdf*Math.min(1,dt*7);
          if(!_skipAnim){animatePerson(n.g,2.1,_animDt);
            npcReact(n.g,_animDt,2.1)}
        }else{
          var _fdf=((n.__hang.face-n.g.rotation.y+Math.PI*3)%
            (Math.PI*2))-Math.PI;
          n.g.rotation.y+=_fdf*Math.min(1,dt*5);
          if(!_skipAnim){animatePerson(n.g,0,_animDt);
            npcReact(n.g,_animDt,0);
            /* 聊天手势: 情绪高时比划更欢 */
            var _u=n.g.userData;
            if(_u.armR)_u.armR.rotation.x+=
              Math.sin(performance.now()/420+ni)*.22*
              (n.emo==="happy"?1.6:.8);
          }
        }
        continue;
      }
    }
    /* A727 对照恶霸鲁尼: 麻烦值≥2 老师真追过来抓, 不是只
       警告等你走近。20 米内同层老师快步追 (麻烦越大追越快,
       步行甩不掉、跑起来能拉开, 进楼躲藏照旧消值); 抓到
       判定/道歉/被抓后果仍走 updateTrouble 那一套。 */
    if(n.teacher&&n.g.visible&&n.present!==false&&
       typeof __trouble!=="undefined"&&__trouble.v>=2&&
       __trouble.cool<=0&&mode!=="menu"&&
       !(typeof indoor!=="undefined"&&indoor)&&
       !(typeof onRoof!=="undefined"&&onRoof)&&
       Math.abs(n.g.position.y-player.position.y)<2.2){
      var _cdx=player.position.x-n.g.position.x,
          _cdz=player.position.z-n.g.position.z,
          _cd=Math.hypot(_cdx,_cdz);
      if(_cd>1.1&&_cd<20){
        var _csp=3.4+__trouble.v*.3;
        npcWalkStep(n.g,_cdx,_cdz,_csp,dt);
        var _ct=Math.atan2(_cdx,_cdz),
            _cdf=((_ct-n.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
        n.g.rotation.y+=_cdf*Math.min(1,dt*9);
        if(!_skipAnim){animatePerson(n.g,_csp,_animDt);
          npcReact(n.g,_animDt,_csp)}
        continue;
      }
    }
    if(mode==="gao"){
      if(!n.path||!n.path.length){
        if(n.hub==="track"&&n.present!==false){          /* 操场上绕圈跑操 */
          n.path=[[-83,-150],[-120,-80],[-83,-10],[-46,-80]];
        }else{
          if(!_skipAnim){animatePerson(n.g,0,_animDt);npcReact(n.g,_animDt,0)}
          continue;
        }
      }
      var t=n.path[0], tx=t[0]+n.off[0], tz=t[1]+n.off[1];
      var dx=tx-n.g.position.x, dz=tz-n.g.position.z, d=Math.hypot(dx,dz);
      var sp=Math.min(30,(n.teacher?2.6:3.4)+speeds[speedIdx]*2.4)*(timePaused?0:1);
      if(d<1.6){ n.path.shift();
        if(!n.path.length&&n.inside){n.present=false;n.g.visible=false}   /* 进楼了 */
        continue;
      }
      npcWalkStep(n.g,dx,dz,sp,dt);   /* 绕路边实体 (A298) */
      if(typeof puddleStepFx==="function")puddleStepFx(n.g,Math.min(sp,6),dt);   /* 踩水洼起涟漪 (A310) */
      var target=Math.atan2(dx,dz), diff=((target-n.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
      n.g.rotation.y+=diff*Math.min(1,dt*8);
      snowStepNPC(n,sp,dt);                    /* 雪天赶课路上也留脚印 */
      wetStepNPC(n.g,sp,dt);                   /* 鞋底带水进楼 (A336) */
      if(!_skipAnim){var _asp=Math.min(9,sp);
        animatePerson(n.g,_asp,_animDt);npcReact(n.g,_animDt,_asp)}
      continue;
    }
    /* visible 由分区LOD按距离管 (125m外剔除), 这里不再每帧强开 */
    var tt=n.route[n.idx], ddx=tt[0]-n.g.position.x, ddz=tt[1]-n.g.position.z, dd=Math.hypot(ddx,ddz);
    /* 下雨: 撑伞的照常走, 没带伞的小跑躲雨、也不在雨里久站;
       躲进连廊/雨棚/车棚底下恢复正常步速和停留 (A306) */
    var _rain=(typeof weather!=="undefined"&&weather==="rain");
    var _under=_rain&&typeof shelters!=="undefined"&&
      groundUnderShelter(n.g.position.y,
        shelterTopAt(n.g.position.x,n.g.position.z,shelters));
    var _spd=n.speed*rainWalkMul(_rain,n.g.userData.hasUmb,_under);
    if(n.wait>0){n.wait-=dt*rainWaitMul(_rain,n.g.userData.hasUmb,_under);
      if(!_skipAnim){animatePerson(n.g,0,_animDt);npcReact(n.g,_animDt,0)}
      continue}
    if(dd<1.4){n.idx=(n.idx+1)%n.route.length;
      if(Math.random()<.45)n.wait=2.5+Math.random()*4;   /* 漫游多停一会儿: 待机动作演得完, 校园有人气 */
      continue}
    npcWalkStep(n.g,ddx,ddz,_spd,dt);   /* 绕路边实体 (A298) */
    if(typeof puddleStepFx==="function")puddleStepFx(n.g,_spd,dt);   /* 踩水洼起涟漪 (A310) */
    var tg=Math.atan2(ddx,ddz), df=((tg-n.g.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
    n.g.rotation.y+=df*Math.min(1,dt*7);
    snowStepNPC(n,_spd,dt);                    /* 雪天漫游也留脚印 */
    wetStepNPC(n.g,_spd,dt);                   /* 鞋底带水进棚 (A336) */
    if(!_skipAnim){animatePerson(n.g,_spd,_animDt);npcReact(n.g,_animDt,_spd)}
  }
}
/* ============ A730 NPC 领地与情绪 (对照恶霸鲁尼派系地盘+情绪) ============
   五圈子各有地盘: 学霸连廊背书角/立德楼院落, 体育生篮球场,
   艺术生艺术馆前, 班干部行政广场, 普通同学食堂前。课间/漫游
   时圈子成员会聚到自己地盘站着聊天; 玩家进地盘, 关系好主动
   打招呼, 关系差在自己地盘会迎上来警告, 在对家地盘冷淡绕开。
   情绪状态机: 挨打->生气/害怕, 被夸/聊好->高兴, 麻烦值高->
   警惕, 关系差->冷淡; 情绪影响姿势、移动和对话选项。河南
   高三不做围殴: 警告只动嘴, 不围攻。 */
/*__emoPureStart*/
var TERRITORY={
 "学霸":{x:-2,z:-62,r:24,n:"连廊背书角",spots:[[-6,-64],[2,-58],[10,-64],[18,-58]]},
 "体育生":{x:-83,z:16,r:26,n:"篮球场",spots:[[-88,12],[-80,12],[-84,20],[-76,18]]},
 "艺术生":{x:78,z:-68,r:20,n:"艺术馆前",spots:[[76,-72],[80,-66],[74,-64],[82,-72]]},
 "班干部":{x:84,z:8,r:20,n:"行政广场",spots:[[80,4],[86,10],[82,14],[88,2]]},
 "普通同学":{x:-54,z:74,r:22,n:"食堂前",spots:[[-58,72],[-50,72],[-54,78],[-48,78]]}};
var TERR_RIVAL={"学霸":"体育生","体育生":"学霸","艺术生":"班干部",
  "班干部":"艺术生","普通同学":null};
function territoryAt(x,z){
  var best=null,bd=1e9;
  Object.keys(TERRITORY).forEach(function(k){
    var t=TERRITORY[k],d=Math.hypot(x-t.x,z-t.z);
    if(d<t.r&&d<bd){bd=d;best=k}
  });
  return best;
}
/* 情绪判定纯函数: favor 圈子好感, zone 玩家所在领地与本人关系,
   hitAgo 最近挨打秒数内, trouble 麻烦值, praisedAgo 最近被夸 */
function npcEmotion(favor,inOwn,inRival,hitAgo,trouble,praisedAgo){
  if(hitAgo!=null&&hitAgo<25)return favor<35?"angry":"scared";
  if(trouble>=3)return "wary";
  if(praisedAgo!=null&&praisedAgo<40)return "happy";
  if(inOwn&&favor<35)return "guard";
  if(inRival&&favor<40)return "cold";
  if(favor>=70)return "happy";
  if(favor<30)return "cold";
  return "calm";
}
var EMO_LABEL={happy:"心情不错",calm:"平常",cold:"冷淡",guard:"护地盘",
  angry:"正生气",scared:"有点怕你",wary:"警惕地看着你"};
function emoLine(emo,name){
  if(emo==="happy")return "「哎，你来了！」"+name+"冲你招手。";
  if(emo==="guard")return name+"迎上来：「这片是我们圈子的地盘。没事别在这儿晃。」";
  if(emo==="angry")return name+"瞪着你：「刚才那一下，我记着呢。」";
  if(emo==="scared")return name+"往后退了半步，不敢跟你对视。";
  if(emo==="wary")return name+"压低声音：「老师正找你呢，别往我这边凑。」";
  if(emo==="cold")return name+"看了你一眼，扭头跟别人说话去了。";
  return "";
}
/*__emoPureEnd*/
window.__territoryAt=territoryAt;
window.__npcEmotion=npcEmotion;
var __emoTick=0,__greetCd={};
function npcEmotionTick(dt){
  __emoTick-=dt; if(__emoTick>0)return;
  __emoTick=1.0;   /* A731 情绪判定 0.6s→1s, 招呼延迟看不出 */
  if(typeof mode==="undefined"||mode==="menu"||paused)return;
  if(typeof indoor!=="undefined"&&indoor)return;
  var now=performance.now()/1000;
  var pZone=territoryAt(player.position.x,player.position.z);
  var favor=window.__circles||{};
  var trouble=(typeof __trouble!=="undefined")?__trouble.v:0;
  npcs.forEach(function(n){
    if(n.teacher||!n.circle||n.present===false||!n.g.visible)return;
    var d=Math.hypot(n.g.position.x-player.position.x,
      n.g.position.z-player.position.z);
    var hitAgo=n.__hitAt?now-n.__hitAt:null;
    var praisedAgo=n.__praisedAt?now-n.__praisedAt:null;
    n.emo=npcEmotion(favor[n.circle]!=null?favor[n.circle]:50,
      pZone===n.circle,pZone===TERR_RIVAL[n.circle],
      hitAgo,trouble,praisedAgo);
    if(d>11||d<.8)return;
    var key=n.name+"|"+n.emo;
    if((n.emo==="happy"||n.emo==="guard"||n.emo==="wary")&&
       (!__greetCd[key]||now-__greetCd[key]>75)){
      __greetCd[key]=now;
      if(typeof landmarkCaption==="function")
        landmarkCaption("",emoLine(n.emo,n.name));
      if(n.emo==="happy"&&n.g.userData.armR)
        n.g.userData.armR.rotation.x=-2.4;   /* 招手, 下一帧动画接管 */
    }
    /* 护地盘: 关系差时在自己地盘迎上来两步 (只动嘴不围殴) */
    if(n.emo==="guard"&&d>2.2&&d<8&&!n.__hang){
      var dx=player.position.x-n.g.position.x,
          dz=player.position.z-n.g.position.z;
      npcWalkStep(n.g,dx,dz,1.5,.6);
      n.g.rotation.y=Math.atan2(dx,dz);
    }
    /* 冷淡/害怕: 绕开走 */
    if((n.emo==="cold"||n.emo==="scared")&&d<4.5&&!n.__hang){
      var ax=n.g.position.x-player.position.x,
          az=n.g.position.z-player.position.z;
      npcWalkStep(n.g,ax,az,1.7,.6);
    }
  });
}
/* 领地聚集: 漫游全天/高三课间, 每圈 2 人聚到地盘站着聊 */
var __hangTick=0;
function territoryHangTick(dt){
  __hangTick-=dt; if(__hangTick>0)return;
  __hangTick=6;   /* A731 领地聚集判定 4s→6s */
  if(typeof mode==="undefined"||mode==="menu"||paused)return;
  if(typeof indoor!=="undefined"&&indoor)return;
  var free=mode!=="gao"||
    (typeof isClassTime==="function"&&!isClassTime()&&
     timeMin>380&&timeMin<1320);
  if(!free)return;
  var now=performance.now()/1000;
  Object.keys(TERRITORY).forEach(function(circle){
    var members=npcs.filter(function(n,ni){
      return n.circle===circle&&!n.teacher&&n.present!==false&&
        !n.__hit&&!(window.__evHold&&window.__evHold[ni]);
    });   /* A731 filter 内 indexOf 是 O(n²), 用下标 */
    members.slice(0,2).forEach(function(n,i){
      if(n.__hang&&now<n.__hang.until)return;
      if(n.__hangCd&&now<n.__hangCd)return;
      var spot=TERRITORY[circle].spots[i%TERRITORY[circle].spots.length];
      /* 太远不横穿校园赶场: 90 米内才聚, 免得课间全校大迁徙 */
      if(Math.hypot(n.g.position.x-spot[0],n.g.position.z-spot[1])>90)
        return;
      n.__hang={x:spot[0],z:spot[1],until:now+50+Math.random()*40,
        face:Math.atan2(TERRITORY[circle].x-spot[0],
          TERRITORY[circle].z-spot[1])};
      n.__hangCd=now+150+Math.random()*90;
    });
  });
}
/* NPC 对话 (原创台词) */
var NPC_LINES={
 teacher:["「走廊里别跑——哦，是你啊。卷子改完了吗？」","「这周周测在实验楼，提前把草稿纸备好。」",
   "「困就课间趴一会儿，上课别趴。听见没？」","「6:20 到班，一分钟都别迟。」"],
 student:["「食堂今天鸡腿限量，下课铃一响就得冲。」","「你数学最后一道做出来没？借我看看过程。」",
   "「保安亭那零食小山又高了，山顶好像是我的薯片。」","「午休就二十五分钟，我趴桌都能做个梦。」",
   "「海棠花开了，立德楼前边那棵最好看。」","「特快办公室请假最快，红章一盖就走。」",
   "「实验楼平时一个人没有，考试那天灯全亮。」","「熄灯后宿管的手电可准了，别在走廊晃。」",
   "「大课间跑操我们班旗举得最高。」","「走读生今天运气好，兜里两包辣条都没被摸出来。」",
   "「刚才班里一说话，老师头都不回就一句『继续继续』，全班立刻静音。」",
   "「课间别去连廊男厕所晃，岳主任一天查八趟，比铃还准时。」"],
 director:["「全校哪儿我不管？大门、食堂、宿舍、连廊厕所——你说个我没去过的地方。」",
   "「课间十分钟，男厕所最热闹。我一天查八趟，比上课还准时。」",
   "「跑什么？没说你。……你跑什么？」",
   "「你们班主任找不着的人，来问我。我这本子比点名册还全。」",
   "「连廊就这么宽，厕所就那两个门。跟我玩捉迷藏，你们还嫩点。」",
   "「继续说啊咋不说了 不是可能说吗」——他站在班门口，屋里瞬间没声了啊。",
   "「有个学生该有的样子没有。嫩一群啊，听话啊，别给我找事儿啊。」",
   "「你记啊：高三了，心收一收啊。卷子不会自己写完啊。」"]};
/* ---- 好感度 (同学提议的恋爱功能): 虚构NPC林小满, 清水向 ----
   不是任何真实学生。立德楼前/海棠树下/食堂路上能碰见她: 聊天、送零食、
   借笔记、放学同路慢慢攒好感, 陌生→眼熟→朋友→心动, 台词随阶段变。 */
var crush={pts:0,talks:0,seen:{}};
function crushStage(){return crush.pts>=70?3:crush.pts>=40?2:crush.pts>=15?1:0}
function crushAdd(n,msg){
  /* 好感跟熟悉度同一把锁 (A211): 旧版 crushAdd 不查 lifeStamp,
     站在她面前反复点「递一包零食」一口气刷满 100,「慢慢攒」
     成了空话, 朋友加成和成就也跟着白拿。现在同一天(漫游同一
     时段)只认真聊一次, 之后再聊只说话不涨好感; 说话计数也
     挪到真选了聊法才记, 打开就走不算认真说过话。 */
  var r=relFor("林小满"), stamp=lifeStamp();
  if(window.__dailyMark)window.__dailyMark("talk");   /* A551 选了聊法才记 */
  if(stampSeen(r.last,stamp)){   /* A562 双戳, 切模式不重刷 */
    toast("林小满 · 好感 "+crush.pts,mode==="gao"?
      "今天已经认真聊过了。好感慢慢攒，明天再来找她。":
      "刚认真聊过，过一会儿再来。好感慢慢攒，不是一次聊满的。");
    return false;
  }
  r.last=stampMark(r.last,stamp); crush.talks++; recordLifeTalk("林小满");
  var before=crushStage(); crush.pts=Math.min(100,crush.pts+n);
  if(typeof checkAch==="function")setTimeout(checkAch,900);
  r.pts=Math.max(r.pts,crush.pts);
  stats.mood=Math.min(100,stats.mood+4); renderStats();
  if(crushStage()>before){
    var ev=["","她冲你点点头：「又是你啊。{C}班的，对吧？」——眼熟了。",
      "她把笔记推过来：「我整理的错题，你拿去看。别弄丢，弄丢了请我喝奶茶。」——朋友了。",
      "晚自习下课，她在立德楼前站了一会儿，看见你才走：「……顺路，一起吧。」——心动了。"][crushStage()];
    ev=myClass?ev.replace("{C}",myClass).replace("{F}",classInfo().floor):ev.replace("{C}班的，对吧？","立德楼那边的，对吧？");
    delayedToast("林小满 · 好感 "+crush.pts,ev,600);   /* 不盖主菜单、回菜单攒着补播 (A186/A189/A196), 好感已记账 */
  }else if(msg)toast("林小满 · 好感 "+crush.pts,msg);
}
var CRUSH_LINES=[
 ["「嗯？你找我有事吗？」她抱着卷子，礼貌地停下脚步。","「{C}班的？你们班在立德楼{F}吧。」"],
 ["「又是你。数学最后一道你做出来没？我卡了两节晚自习。」","「海棠开了你看见没？立德楼前边那棵，我每天绕过去看一眼。」","「岳主任刚从连廊过去，你现在去厕所正好撞上。」"],
 ["「你来了正好，帮我看看这道题——我请你吃食堂的鸡腿。」","「我妈说高三别想别的。……我就是随便一说，你别多想。」","「周测在实验楼，你坐我斜后边。别踢我椅子啊。」"],
 ["「今天晚自习下课……你走哪条路？」她问得很随意，耳朵有点红。","「毕业照那天，你站我旁边行不行？就、就是个子正好。」","「考完试，我们去大门口拍张照吧。三年了，还没拍过。」"]];
function talkCrush(){
  var st=crushStage(), ls=CRUSH_LINES[st];
  var canGain=canGainRel("林小满");
  var talkedSub=mode==="gao"?"今天已经聊过 · 明天再涨":"刚聊过 · 过一会儿再涨";
  var line=ls[Math.floor(Math.random()*ls.length)];
  line=myClass?line.replace("{C}",myClass).replace("{F}",classInfo().floor):line.replace("{C}班的？你们班在立德楼{F}吧。","立德楼那边的？高三的吧。");
  var stageN=["陌生","眼熟","朋友","心动"][st];
  var opts=[
    {label:"聊聊最近的卷子",sub:canGain?"好感 +3":talkedSub,fn:function(){crushAdd(3,"聊着聊着就到教学楼了。她说下次把错题本带给你看。")}},
    {label:"递一包零食",sub:canGain?"兜里藏的 · 好感 +6":talkedSub,fn:function(){
      crushAdd(6,st<1?"她愣了一下：「……谢谢。保安没摸出来？」":"「你怎么知道我喜欢这个！」她拆开先递给你一块。")}},
    {label:"借笔记",sub:canGain?"好感 +4":talkedSub,fn:function(){
      crushAdd(4,"笔记字迹工工整整，最后一页夹着一张海棠花瓣做的书签。") }}];
  if(timeMin>=1020||st>=2)opts.push({label:"放学同路走一段",sub:canGain?"好感 +8":talkedSub,fn:function(){
    crushAdd(8,"路灯把两个人的影子拉得很长。谁都没说话，又好像说了很多。快到宿舍时岳主任的手电扫过来，你俩同时加快脚步，然后一起笑出声。")}});
  opts.push({label:"先走了，卷子还没写完",sub:"",fn:function(){}});
  showEvent("林小满 · "+stageN+"（好感 "+crush.pts+"）",
    line+"<br><br><span style='color:#93a0ba'>高三的校园里，有些路一个人走是赶时间，两个人走就成了散步。</span>",opts);
}
function talkNPC(n){
  if(n.crush){talkCrush();return}
  var r=relFor(n.name), stage=relStage(r.pts), canGain=canGainRel(n.name);
  function choice(label,fx,pts,msg,helped){
    return {label:label,
      /* 状态加成跟熟悉度同一把锁 (A211): 旧版熟悉度一天只涨一次,
         选项的学力/人缘/心情却每次照涨——站在一个同学面前反复
         点「聊聊最近的卷子」就能把学力刷满, 科目短板也跟着涨,
         考试分全靠刷对话。副标题还写着「今天已经聊过」, 加成
         却照给, 话和账对不上。现在同一天(漫游同一时段)只认真
         聊一次: 加成、帮忙计数、说话计数都只在那一次记, 打开
         就走也不算认真说过话; 之后再聊只说话, 不涨数值。 */
      sub:canGain?fxText(fx)+" · 熟悉度 +"+pts:
        (mode==="gao"?"今天已经认真聊过 · 明天再涨":"刚认真聊过 · 过一会儿再涨"),
      fn:function(){
        /* A551 真选了聊法才算认真说一次话 (每日任务链/第一小时) */
        if(window.__dailyMark)window.__dailyMark("talk");
        if(canGainRel(n.name)){
          applyFx(fx);
          if(helped)ensureLife().helped++;
          recordLifeTalk(n.name);
        }
        addRel(n.name,pts,msg);
        renderStats();
      }};
  }
  if(n.route&&n.cls){
    var fl=["「你也重生回来了？走，去立德楼看看咱班窗户还亮不亮。」",
      "「别去连廊男厕所，岳主任刚过去。真的，我亲眼看见的。」",
      "「食堂鸡腿还是那个味儿。下课一起冲，你跑快点占座。」",
      "「大门口取东西那个架子，我的红袋子还在那儿呢。」",
      "「三年了，这校园闭着眼都能走。……就是实验楼考试才去。」"];
    showEvent(n.name+" · 高三"+n.cls+"班 · "+stage,
      fl[Math.floor(Math.random()*fl.length)]+
      "<br><br><span style='color:#93a0ba'>同学用角色码请进来的，TA 本人不在对面实时操作。熟悉度 "+r.pts+"。</span>",
      [choice("一起逛两步",{mood:5,social:3},8,"绕着立德楼走了一圈，聊的全是这一世才懂的事。"),
       choice("约着下课冲食堂",{mood:4,social:4,hunger:3},8,"说好了：铃一响，你占座，TA 排队。"),
       choice("聊聊最近的卷子",{study:1,mood:3,social:2},6,"互相把错题讲了一遍，两个人都通了。"),
       {label:"回头见",sub:"",fn:function(){}}]);
    return;
  }
  var lines=n.director?NPC_LINES.director:n.teacher?NPC_LINES.teacher:NPC_LINES.student;
  var line=lines[Math.floor(Math.random()*lines.length)];
  if(r.pts>=45&&!n.director)line="「又是你。最近状态看着不错。」"+line;
  else if(r.pts>=10&&!n.director)line="「哎，是你啊。」"+line;
  /* A725 同学认新造型: 穿买来的衣服/解锁的发型/戴帽子时,
     头一回认真聊先夸一句 (一天一次, 不刷) */
  if(!n.director&&!n.teacher&&typeof outfitIdx!=="undefined"&&
     typeof smallGain==="function"){
    var _lookTx=(typeof custom!=="undefined"&&custom.cap)?
      "「这帽子可以啊，哪儿买的？」":
      (typeof custom!=="undefined"&&
       ["long","twintail","braid","sweep","crop","curly",
        "wolf","quiff","bob","halfup"].indexOf(custom.hair)>=0)?
      "「换发型了？校门外那家剪的吧，挺精神。」":
      outfitIdx>=4?"「这身新衣服不错，校门外逛的吧？」":null;
    if(_lookTx&&smallGain("looktalk"))line=_lookTx+line;
  }
  var opts;
  if(n.director){
    opts=[
      choice("主动打招呼：「主任好」",{mood:2,social:2},7,"他点点头，本子都没翻：「嗯，脚步快点，铃要响了。」"),
      choice("请教怎么才能不迟到",{sleep:3,mood:2},7,"「提前五分钟出寝室，比什么闹钟都管用。」他说得像一条校规。"),
      choice("说说班里最近状态",{social:3,mood:2},6,"他听完在本子上记了两笔：「行，我心里有数了。」")];
  }else if(n.teacher){
    opts=[
      choice("请教一道卡住的题",{study:2,fatigue:2,mood:2},8,"老师把过程一步步写给你看，卡了三天的那一步通了。"),
      choice("聊聊最近的状态",{mood:5,sleep:2},7,"「别光熬夜，效率比时长重要。」这句话今天听进去了一点。"),
      choice("汇报错题订正完了",{study:1,social:2,mood:3},6,"老师翻了翻错题本：「这才像高三的样子。」")];
  }else{
    opts=[
      choice("聊聊最近的卷子",{study:1,mood:3,social:2},7,"两个人把最难那道题拆开讲，讲着讲着都会了。"),
      choice("约着去操场走一圈",{mood:5,social:3,fatigue:2},8,"红跑道上走了一圈，话比步子还多。"),
      choice("帮 TA 个小忙",{social:4,mood:3},9,"搬卷子、借红笔、占座位——小事最攒人缘。",true)];
  }
  opts.push({label:"赶时间，先走了",sub:"",fn:function(){}});
  showEvent(n.name+" · "+stage+"（熟悉度 "+r.pts+"）",
    line+"<br><br><span style='color:#93a0ba'>"+fmt(timeMin)+" · "+
    (n.director?"岳主任夹着本子，脚步没停，眼睛已经扫到下一个路口了":
     mode==="gao"?"大家都按作息赶着走，认真聊一次才攒熟悉度":"黄昏的校园，谁也不急")+"</span>",
    opts);
}
/* ---- 岳主任全校巡逻 (用户梗: 啥都管) ----
   一圈走遍: 大门保安亭 → 立德楼前 → 两段西侧连廊男厕所 (停最久, 重点查) →
   操场 → 食堂 → 女生宿舍 → 男生宿舍, 夹着记名本。玩家在旁边时会听见他查岗。
   进连廊男厕所还能撞上他逮抽烟的现场 (buildWC), 教学楼走廊里他也巡楼。 */
/* 特殊人物距离剔除 (A150): 远处不画不算关节, 路线照走, 凑近回来。
   带 8m 迟滞, 临界距离不闪。菜单里照旧不出现。 */
/* 远人整组摘出场景 (A156): visible=false 的人每人约 60 个部件,
   updateMatrixWorld 照样逐个遍历重乘、渲染器照样逐个判剔除——
   24 名同学大半在远处时, 这是手机每帧白烧的一大块。摘出场景后
   遍历和绘制都跳过整组; 路线/位置/present 判定不依赖父级, 凑近
   再挂回来 (8m 迟滞防临界反复挂摘)。visible 语义不变。 */
function __setPersonAttached(g,want){
  g.visible=!!want;
  if(want){if(!g.parent)scene.add(g)}
  /* 从任意父级摘 (A159): 同学开机先收进室外组, 远处剔除要能把人
     从组里也摘掉, 不然室外时 24 人约 1400 个部件照样逐帧遍历 */
  else if(g.parent)g.parent.remove(g);
}
function personNear(g){
  if(mode==="menu")return false;
  var lim=(IS_PHONE?82:125)+(g.visible?8:0);
  return Math.hypot(g.position.x-player.position.x,g.position.z-player.position.z)<lim;
}
var xiaoman, xmIdx=0, xmWait=0;
(function(){
  xiaoman=person({detail:1,h:1.66,kind:"hoodie",jacket:0xe8d8e2,pants:0x4a5a72,pony:true,packC:0xc96a8a,hair:0x241c18,face:1});
  xiaoman.position.set(20,0,-52);
  var tag=nameSprite("林小满",1.3,"#ffd9e2"); tag.position.y=1.98; xiaoman.add(tag);
  xiaoman.visible=false;
})();
var XM_ROUTE=[[20,-52,6],[44,-52,4],[66,-44,0],[66,8,0],[40,20,5],[8,48,0],[-30,58,0],[-45,72,6],[-18,58,0],[8,20,0],[8,-36,0]];
function updateXiaoman(dt){
  /* 深夜校园没人 (A487): 林小满也是学生, 熄灯后回宿舍,
     以前只有普通同学清空、她还整夜在校园里逛。路线冻结,
     天亮接着走; 主菜单背景不受影响。 */
  var _deep=mode!=="menu"&&deepNightEmpty(timeMin);
  __setPersonAttached(xiaoman,!_deep&&personNear(xiaoman));
  if(mode==="menu"||paused||_deep)return;
  if(xmWait>0){xmWait-=dt; if(xiaoman.visible){animatePerson(xiaoman,0,dt); npcReact(xiaoman,dt,0)} return}
  var pt=XM_ROUTE[xmIdx], dx=pt[0]-xiaoman.position.x, dz=pt[1]-xiaoman.position.z, d=Math.hypot(dx,dz);
  if(d<1.3){xmIdx=(xmIdx+1)%XM_ROUTE.length; if(pt[2])xmWait=pt[2]; return}
  var sp=2.2;
  npcWalkStep(xiaoman,dx,dz,sp,dt);   /* 不再正穿路灯杆 (28,-52) (A298) */
  if(typeof puddleStepFx==="function")puddleStepFx(xiaoman,sp,dt);   /* 踩水洼起涟漪 (A310) */
  wetStepNPC(xiaoman,sp,dt);                   /* 鞋底带水 (A336) */
  var tg=Math.atan2(dx,dz), df=((tg-xiaoman.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
  xiaoman.rotation.y+=df*Math.min(1,dt*7);
  if(xiaoman.visible){animatePerson(xiaoman,sp,dt); npcReact(xiaoman,dt,sp)}
}
var yue, yueIdx=0, yueWait=0, yueCool=0, yueFace=0;
(function(){
  yue=yueProps(person(YUE_LOOK)); yue.userData.noIdle=1;   /* 查岗扫视, 不玩手机伸懒腰 */
  yue.position.set(118,0,2);
  var tag=nameSprite("岳主任",1.55,"#ffe2a0"); tag.position.y=2.02; yue.add(tag);
  yue.visible=false;
})();
/* [x,z,停留秒,查岗点,停下朝向]  连廊厕所在西边, 站院落东头面朝西盯男厕门 */
var YUE_ROUTE=[
 [124,4,5,"gate",Math.PI/2],[120,-20,0],[120,-44,0],[66,-44,0],
 [28,-56,4,"lide",Math.PI],[66,-44,0],[66,-88,0],[5.5,-88,8,"wc",-Math.PI/2],
 [66,-88,0],[66,-120,0],[5.5,-120,8,"wc",-Math.PI/2],[66,-120,0],
 [66,-150,0],[-18,-150,0],[-30,-80,3,"track",-Math.PI/2],[-30,-20,0],[-30,40,0],
 [-52,58,0],[-54,80,5,"canteen",-Math.PI/2],[-52,58,0],[-40,58,0],[-18,58,0],
 [26,66,4,"dorm",0],[57,66,0],[57,100,0],[86,102,5,"dorm",0],
 [120,100,0],[120,36,0],[124,12,0]];
var YUE_SPOTS={
 gate:["「兜里鼓鼓囊囊的，掏出来看看。……辣条啊。行，保安亭那小山又添一包。」",
       "「走读生进门先摸兜，今天我亲自站这儿，运气就别指望了。」"],
 lide:["「立德楼的，铃都响了，走廊里晃的那几个是哪个班的？」",
       "「高三了啊，脚步快一点，卷子不等人。」"],
 wc:["「连廊男厕所，课间我一天查八趟。你们跑得过铃，跑不过我。」",
     "「门别关严实——我数三下，里头的自己出来。」",
     "「闻见味儿没有？我这鼻子，比监控好使。」"],
 track:["「跑操掉队的我都记着呢。……开玩笑的，赶紧跟上。」"],
 canteen:["「排队排队！鸡腿跑不了，你们再挤，我可站窗口边上了。」",
          "「吃完把碗放回收处啊，我在这儿看着呢啊。」"],
 dorm:["「熄灯前我再来一趟。走廊里晃的，自己先想好理由。」",
       "「寝室卫生明天查，被子叠成豆腐块的加分，叠成馒头的……也行吧。」"]};
function updateYue(dt){
  updateXiaoman(dt);
  /* 深夜只剩值班岗 (A487): 岳主任查完寝也回去休息,
     夜里校园归夜巡老师和查寝老师, 他不再整夜巡逻。 */
  var _deep=mode!=="menu"&&deepNightEmpty(timeMin);
  __setPersonAttached(yue,!_deep&&personNear(yue));
  if(mode==="menu"||paused||_deep)return;
  var _photo=document.body.classList.contains("photo");
  if(!_photo)yueCool-=dt;   /* A626 取景不烧查岗冷却 */
  if(yueWait>0){                                    /* 停下查岗: 左右扫视 */
    yueWait-=dt; if(yue.visible){animatePerson(yue,0,dt); npcReact(yue,dt,0)}
    yue.rotation.y=yueFace+Math.sin(elapsed*.9)*.38;
    return;
  }
  var pt=YUE_ROUTE[yueIdx], dx=pt[0]-yue.position.x, dz=pt[1]-yue.position.z, d=Math.hypot(dx,dz);
  if(d<1.4){
    yueIdx=(yueIdx+1)%YUE_ROUTE.length;
    if(pt[2]){
      yueWait=pt[2]; yueFace=pt[4]!=null?pt[4]:yue.rotation.y;
      if(pt[3]&&yueCool<=0&&!_photo&&!indoor&&!onRoof&&groundActOk(player.position.y)&&   /* 天上听不见查岗 (A233); A626 取景时查岗话不进提示队列 */
         Math.hypot(player.position.x-yue.position.x,player.position.z-yue.position.z)<17){
        var ls=YUE_SPOTS[pt[3]];
        toast("岳主任 · 查岗",ls[Math.floor(Math.random()*ls.length)]);
        yueCool=35;
      }
    }
    return;
  }
  var sp=mode==="gao"?Math.min(14,3+speeds[speedIdx]*1.2):2.9;   /* 步子比谁都快 */
  npcWalkStep(yue,dx,dz,sp,dt);   /* 绕路边实体 (A298) */
  if(typeof puddleStepFx==="function")puddleStepFx(yue,Math.min(sp,6),dt);   /* 踩水洼起涟漪 (A310) */
  wetStepNPC(yue,Math.min(sp,6),dt);           /* 鞋底带水 (A336) */
  var tg=Math.atan2(dx,dz), df=((tg-yue.rotation.y+Math.PI*3)%(Math.PI*2))-Math.PI;
  yue.rotation.y+=df*Math.min(1,dt*7);
  if(yue.visible){animatePerson(yue,Math.min(6,sp),dt); npcReact(yue,dt,sp)}
}
/* 夜巡手电 */
var patrol, patrolSpot, patrolCone, patrolIdx=0, patrolCool=0;
(function(){
  patrol=person({detail:1,kind:"jacket",jacket:0x24365a,inner:0x9ec0d8,pants:0x1d2636,pack:false});
  patrol.userData.noIdle=1; patrol.userData.noUmb=1;   /* 手里有手电, 不做待机动作也不撑伞 */
  patrol.position.set(57,0,80);
  var tag=nameSprite("夜巡老师",1.5,"#f0d9a8"); tag.position.y=2.0; patrol.add(tag);
  box(.23,.09,.25,mat(0x1d2636,.7),0,1.75,0,patrol);
  patrol.userData.armR.rotation.x=-1.2;
  box(.06,.06,.22,mat(0x22262c,.4),.21,1.18,.6,patrol);          /* 手电 */
  patrolSpot=new THREE.SpotLight(0xffe8b8,0,26,.42,.55,1.2);
  patrolSpot.visible=false;   /* A155: 以前强度 0 也常驻场景, 全校标准材质着色器整天多算一盏聚光灯; 跟人一起显隐 (bLight 同例) */
  scene.add(patrolSpot); scene.add(patrolSpot.target);
  patrolCone=new THREE.Mesh(new THREE.ConeGeometry(3.4,12,20,1,true),
    new THREE.MeshBasicMaterial({color:0xffe2a0,transparent:true,opacity:.13,
      side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  scene.add(patrolCone);
  patrol.visible=false; patrolCone.visible=false;
})();
var PATROL_ROUTE=[[57,88],[90,102],[120,104],[120,140],[80,138],[57,124],[24,88],[-18,86],[-18,132],[30,152],[57,122]];
function updatePatrol(dt){
  var night=timeMin>=1305||timeMin<320;
  /* 远处连手电聚光灯一起收 (A150): 聚光灯在着色器里全屏算, 人不在附近
     还亮着纯烧手机。路线和逮人判定照走。 */
  __setPersonAttached(patrol,night&&personNear(patrol)); patrolCone.visible=patrol.visible;
  patrolSpot.visible=patrol.visible;
  patrolSpot.intensity=patrol.visible?180:0;
  if(!night||mode==="menu"||paused)return;
  var t=PATROL_ROUTE[patrolIdx], dx=t[0]-patrol.position.x, dz=t[1]-patrol.position.z, d=Math.hypot(dx,dz);
  if(d<1.6)patrolIdx=(patrolIdx+1)%PATROL_ROUTE.length;
  else{
    var sp=mode==="gao"?Math.min(16,3+speeds[speedIdx]*1.4):2.6;
    npcWalkStep(patrol,dx,dz,sp,dt);   /* 绕路边实体 (A298) */
    if(typeof puddleStepFx==="function")puddleStepFx(patrol,Math.min(sp,6),dt);   /* 踩水洼起涟漪 (A310) */
    wetStepNPC(patrol,Math.min(sp,6),dt);      /* 鞋底带水 (A336) */
    patrol.rotation.y=Math.atan2(dx,dz);
    if(patrol.visible){animatePerson(patrol,Math.min(6,sp),dt); npcReact(patrol,dt,sp,true)}   /* 手电手不抬 */
    patrol.userData.armR.rotation.x=-1.2;
  }
  var fx=Math.sin(patrol.rotation.y+Math.sin(elapsed*.8)*.5),
      fz=Math.cos(patrol.rotation.y+Math.sin(elapsed*.8)*.5);
  patrolSpot.position.set(patrol.position.x,1.6,patrol.position.z);
  patrolSpot.target.position.set(patrol.position.x+fx*13,.2,patrol.position.z+fz*13);
  patrolCone.position.set(patrol.position.x+fx*6,1.0,patrol.position.z+fz*6);
  patrolCone.rotation.set(0,0,0);
  patrolCone.rotateY(Math.atan2(fx,fz));
  patrolCone.rotateX(-Math.PI/2+.12);
  /* 22:20 后在宿舍外被手电照到 */
  var _photo=document.body.classList.contains("photo");
  if(!_photo)patrolCool-=dt;   /* A626 取景不烧夜巡冷却, 退出来不立刻再逮 */
  /* A609 现场没处理完不逮: 打架/被盯/计时跑时面板一弹世界
     就冻住, 心情还先扣; 先等, 处理完还在光柱里照常逮 */
  if(mode==="gao"&&timeMin>=1340&&!indoor&&!onRoof&&groundActOk(player.position.y)&&patrolCool<=0&&!dayOver&&!nightAutoHeld(_photo,__evSceneBusy())){   /* 手电逮不着天上的人 (A233); A626 取景时不逮不扣心情 */
    var pd=Math.hypot(player.position.x-patrol.position.x,player.position.z-patrol.position.z);
    if(pd<13){
      patrolCool=25; stats.mood=Math.max(0,stats.mood-9); renderStats(); chime([392,330]);
      showEvent("手电光扫过来了","「哪个班的？！熄灯了还在外头晃！」<br><br>光柱定在你身上，跑是来不及了。",
        [{label:"老实报班级，赶紧回寝",sub:"心情 -9",fn:function(){
            toast("记名了","夜巡老师在本子上写了两笔：「"+(myClass?"高三"+myClass+"班":"高三的")+"，明天早读见。」");}},
         {label:"说去接热水了",sub:"一半机会蒙混",fn:function(){
            if(Math.random()<.5){stats.mood=Math.min(100,stats.mood+5);
              toast("蒙混过关","「暖壶呢？……行了行了，赶紧回去。」");}
            else toast("没蒙过去","「空着手接热水？名字写上。」");
            renderStats();}}]);
    }
  }
}
/* ============ 老师查寝 + 深夜大事件 (A484-A486) ============
   用户 2026-12-24 拍板: 添加老师查寝; 深夜校园没人, 但随机
   触发大事件 (停电/着火)。查寝: 21:55-23:05 男老师查男生
   宿舍两栋、女老师查女生宿舍两栋 (通用 NPC, 不用真名真脸;
   男女分开查是常理推定, 学校具体安排未确证留白), 沿楼前
   逐栋停、敲门探头记人数; 玩家在宿舍里能听见敲门, 熄灯后
   在外头撞见被提醒回宿舍 (文案中性, 不编处分制度)。
   大事件: 深夜每晚低概率 roll 一次 (火警 6%/停电 12%),
   触发->提示->NPC 反应->恢复完整流程, 不烧建筑; 暂停菜单
   有测试入口方便核对。证据档位: 通用生活常识。 */
/*__nightPureStart*/
function dormCheckWindow(t){return t>=1315&&t<1385}
function deepNightEmpty(t){return t>=1340||t<350}
/* 概率按真实量级 (A491): 用户三年只碰到过一次晚上去教室
   睡觉, 原因原话「好像是女寝有烟」(未完全确证, 那次是女寝,
   游戏里男女寝都可能, 见 smokeDormPick)。停电/宿舍冒烟这类
   故障合计每晚约 0.2% (各约 0.1%), 火警约 0.05%,
   基本一局高三碰上一两次; 旧版 12%/6% 是天天出事, 已废。 */
function nightEventRoll(r){
  return r<.0005?"fire":(r<.0015?"smoke":(r<.0025?"power":null));
}
/* 冒烟男女寝都可能 (A495, 用户纠正「男女寝不应该都会出现突发
   情况吗」「另一边又没出事 点什么名」): 随机抽四栋宿舍里一栋
   冒烟, 只出事那栋疏散去立德楼教室趴桌睡; 另一边没出事照常
   睡觉, 不集合不点名, 顶多被动静吵醒探头看看。概率总量不变
   (冒烟仍约 0.1%/晚, 四栋分摊)。用户那次是女寝, 只记知识库。 */
function smokeDormPick(r){
  var i=Math.min(3,Math.max(0,Math.floor(r*4)));
  return ["girl1","girl2","boy1","boy2"][i];
}
/* 随机事件池扩开 (A496, 用户「随机事件不一定非得就这两种事」):
   现实高中真会发生的都进池子——停水/水管漏水/流感/校门口临时
   检查/查寝违禁品小风波, 暴雨积水只夏天、大雪扫雪只冬天。
   没有热水故障: 寝室没有热水 (用户纠正), 洗澡去浴室、宿舍
   洗漱是凉水, 故障类只写停水/漏水。总量仍三年碰上几次:
   深夜池约 0.25%/晚 + 白天池约 0.2%/天 + 查寝风波约 0.05%/晚,
   合计约 0.5%/天, 三年约四次; 21 天冷却共用。 */
function randomDayPool(seasonG){
  var pool=["water","leak","flu","gatecheck"];
  if(seasonG==="summer")pool.push("storm");
  if(seasonG==="winter")pool.push("snowday");
  return pool;
}
function dayEventRoll(r,seasonG){
  if(r>=.002)return null;
  var pool=randomDayPool(seasonG);
  return pool[Math.min(pool.length-1,Math.floor(r/.002*pool.length))];
}
function contrabandRoll(r){return r<.0005?"contraband":null}
function smokeDormInfo(id){
  return {
    girl1:{side:"girl",label:"女生宿舍一栋",who:"女生",x:26,z:76.5,
      peek:[[14,72],[38,72]]},
    girl2:{side:"girl",label:"女生宿舍二栋",who:"女生",x:26,z:112.5,
      peek:[[14,72],[38,72]]},
    boy1:{side:"boy",label:"男生宿舍一栋",who:"男生",x:92,z:112.5,
      peek:[[80,108],[104,108]]},
    boy2:{side:"boy",label:"男生宿舍二栋",who:"男生",x:92,z:146.5,
      peek:[[80,108],[104,108]]}
  }[id]||null;
}
/* 事件后冷却 (A491): 同一晚不重复由 __evRolledKey 管, 这里管
   连续几晚不连着来——随机事件发生后 21 晚内不再 roll。
   序号: 高三用倒计时推的学年天数+复读年, 漫游用日期天数。 */
function nightEventCooldown(last,cur){
  return last!=null&&cur!=null&&cur-last>=0&&cur-last<21;
}
/* 查寝老师路线停点认楼栋 (A490): 每位老师路线前三个停点是
   第一栋、后三个停点是第二栋, 中间两个是两栋之间走动。
   玩家在宿舍里听见敲门, 要等对应老师真走到这栋楼前停下,
   不是一进宿舍就凭空敲, 更不是每 100 秒敲一遍。 */
function dormCheckStopBuilding(teacher,idx){
  if(idx>=0&&idx<=2)return teacher?"girl1":"boy1";
  if(idx>=4&&idx<=6)return teacher?"girl2":"boy2";
  return null;
}
/* 一晚的标识 (A489): 漫游凌晨算前一晚, 23:59 roll 的事件
   延迟到 00:01 还是同一晚; 高三认关键日+复读年。 */
function nightKeyFor(mode,day,repeat,today,yesterday,timeMin){
  if(mode==="gao")return "g"+day+"-"+repeat;
  return "r"+(timeMin<350?yesterday:today);
}
/* 随机大事件延迟触发复核 (A489): 以前 setTimeout 到点无条件
   触发——拖时间到白天、回菜单再进、暂停/拍照/白模/结算面板
   后面都会突然停电火警。现在到点先复核: 同一晚、还在游戏里、
   还是深夜才触发; 暂停/拍照/白模先等一会儿, 其余直接取消
   (这一晚已经 roll 过, 不重 roll)。
   自然事件认现场 (A608): 手动测试触发 A601 早拦在现场外,
   可自然排队到点只认暂停/拍照/白模——老师正盯着追、跟同学
   打到一半、计时跑表走着, 事件照样发生, 集合的人被挪去
   疏散点 (对手可能就在里面, 血条还挂着人没了), 暴雨大雪
   说换就换。现在现场没处理完同暂停一档先等 (sceneBusy,
   取数走 __sceneGateNow 同一把尺), 处理完还在窗口内照常
   发生, 等满次数取消同暂停旧规矩, 不无限期挂着。 */
function nightEventPendingAction(s){
  if(!s.sameKey||!s.modeOk||!s.deepNight||s.dayOver)return "cancel";
  if(s.paused||s.held||s.sceneBusy)return "wait";
  return "fire";
}
/* 白天大事件延迟触发复核 (A565): 深夜池 A489 早就认同一晚,
   白天池却只认菜单/暂停——roll 中停水后 20-90 秒内回菜单开
   新局、切漫游、拖钟到深夜、开赏景, 事件照样在新局/深夜/
   赏景里突然发生, 集合的人凭空出现。现在与深夜同一把尺:
   同一天、还在游戏、没开赏景、还在白天/查寝时段才触发;
   暂停/拍照/白模先等, 其余取消 (今天已经 roll 过)。
   现场没处理完同样先等 (A608, 同深夜池 sceneBusy)。 */
function dayEventPendingAction(s){
  if(!s.sameKey||!s.modeOk||s.scenic||s.dayOver||!s.inWindow)
    return "cancel";
  if(s.paused||s.held||s.sceneBusy)return "wait";
  return "fire";
}
/* 暴雨/大雪事件的天气恢复 (A565): 事件中途回菜单/开赏景/
   开新局旧版不清天气, 雨雪带进下一局; 自然结束又无条件恢复
   事件前天气, 玩家事件中途手动换的天气被盖掉。现在只在当前
   天气还是事件自己设的那档时才恢复, 手动换过就尊重手动。 */
function eventWeatherRestore(prev,current,setByEvent){
  if(!prev||current!==setByEvent)return null;
  return prev==="snow"?"clear":prev;
}
/* 查寝敲门认现场 (A609): 自然随机事件 A608 已经先等现场
   处理完, 可夜里两个自己弹面板的没人管——熄灯后在外头
   跟同学打到一半/被老师盯着追, 夜巡手电一照面板就弹出来
   把世界冻住, 心情 -9 先扣、对手和追人的老师全按停;
   在宿舍里正动手, 查寝老师敲门面板同样冻住现场, 每栋
   每晚一次的标记还当场消耗掉。现在夜巡逮人现场没处理完
   先不弹不扣账 (巡逻照常走, 处理完还在光柱里照常逮,
   走远了就是真躲过去了); 查寝敲门先在门口等, 最多约
   20 秒, 处理完照常敲、标记那时才消耗, 等太久老师去
   下一栋, 今晚这栋的敲门不算用掉。判定取数走
   __evSceneBusy 同一把尺 (麻烦值/打架/计时跑)。 */
function dormKnockAction(sceneBusy,holdSec,photoOn){
  /* A626 拍照取景同档: HUD 整层藏起, 敲门面板排队、每晚
     一次的标记却当场消耗, 退出拍照才弹「查寝」早过点了。
     取景时老师在门口等着不烧等待账 (同 A582 趣闻冻计时),
     退出来还在门口照常敲; 等太久去下一栋只认现场那档。 */
  if(photoOn)return "hold";
  if(!sceneBusy)return "fire";
  return (holdSec||0)<20?"hold":"giveup";
}
/* 夜里自动触发认拍照 (A626): 夜巡逮人/查寝提醒/岳主任
   查岗旧版只认现场 (A609), 拍照取景时照样触发——手电
   扫到心情 -9 先扣、面板进队列, 退出拍照才弹出来早过
   点了; 三处冷却还在取景里照烧, 退出来立刻再逮再提醒。
   与摸兜 A206/趣闻 A582 同一把尺: 取景时先等不结账,
   巡逻查岗照常走, 退出来还在跟前照常触发。 */
function nightAutoHeld(photoOn,sceneBusy){
  return !!photoOn||!!sceneBusy;
}
/*__nightPureEnd*/
var __checkTeachers=[];
(function(){
  var defs=[
    {look:0,tag:"查寝老师",route:[[78,96],[92,96],[106,96],[92,112],[78,130],[92,130],[106,130],[92,112]]},
    {look:1,tag:"查寝老师",route:[[12,60],[26,60],[40,60],[26,78],[12,96],[26,96],[40,96],[26,78]]}];
  defs.forEach(function(d){
    var g=person(teacherLooks[d.look]);
    g.userData.noIdle=1; g.userData.noUmb=1;
    g.position.set(d.route[0][0],0,d.route[0][1]);
    var tag=nameSprite(d.tag,1.5,"#f0d9a8"); tag.position.y=2.0; g.add(tag);
    box(.24,.32,.04,mat(0x8a6a4a,.7),-.24,1.05,.18,g);   /* 记名本 */
    g.visible=false; scene.add(g);
    __checkTeachers.push({g:g,route:d.route,idx:0,wait:0,knock:0,cool:0});
  });
})();
var __checkAnnounced=false,__checkKnockKeys={};
function updateDormCheck(dt){
  var active=(mode==="roam"||mode==="gao")&&!paused&&
    (dormCheckWindow(timeMin)||!!window.__evPatrol);
  if(!active){
    __checkTeachers.forEach(function(c){if(c.g.visible)__setPersonAttached(c.g,false)});
    if(!dormCheckWindow(timeMin))__checkAnnounced=false;
    return;
  }
  var _photo=document.body.classList.contains("photo");
  if(!__checkAnnounced&&!_photo&&dormCheckWindow(timeMin)){   /* A626 取景时不报查寝来了, 标记不消耗, 退出来还在窗口照常报 */
    __checkAnnounced=true;
    if(Math.hypot(player.position.x-60,player.position.z-100)<95)
      toast("查寝老师来了","22:00 下晚自习，查寝老师往宿舍楼去了——男寝女寝各一位，逐栋敲门记人数。");
  }
  __checkTeachers.forEach(function(c,ci){
    __setPersonAttached(c.g,personNear(c.g)||
      Math.hypot(c.g.position.x-player.position.x,c.g.position.z-player.position.z)<130);
    var t=c.route[c.idx],dx=t[0]-c.g.position.x,dz=t[1]-c.g.position.z,d=Math.hypot(dx,dz);
    if(d>26){c.g.position.set(t[0],0,t[1]);d=0}   /* 窗口刚开/事件巡查: 直接到岗 */
    if(c.wait>0){
      c.wait-=dt; c.knock+=dt;
      c.g.rotation.y=0;   /* 面朝宿舍楼敲门探头 */
      c.g.userData.armR.rotation.x=-1.5+Math.sin(c.knock*7)*.35;
      c.g.userData.head.rotation.x=.18+Math.sin(c.knock*2.2)*.08;
      if(c.g.visible){animatePerson(c.g,0,dt);npcReact(c.g,dt,0,true)}
      c.g.userData.armR.rotation.x=-1.5+Math.sin(c.knock*7)*.35;
      if(c.wait<=0)c.idx=(c.idx+1)%c.route.length;
    }else if(d<1.2){
      c.wait=3.2; c.knock=0;
    }else{
      var sp=mode==="gao"?Math.min(9,2.2+speeds[speedIdx]*1.2):2.2;
      npcWalkStep(c.g,dx,dz,sp,dt);
      c.g.rotation.y=Math.atan2(dx,dz);
      if(c.g.visible){animatePerson(c.g,Math.min(6,sp),dt);npcReact(c.g,dt,sp,true)}
    }
    /* 玩家在宿舍里: 对应老师真走到这栋楼前停下敲门才触发,
       每栋每晚一次 (A490)。以前一进宿舍就敲、每 100 秒一遍,
       老师还在另一栋楼也敲到你门口。 */
    if(c.wait>0&&dormCheckWindow(timeMin)&&indoor&&indoor.b&&
       dormCheckStopBuilding(ci,c.idx)===indoor.b.id){
      var _night=__nightEventKey(),_kk=_night+"|"+indoor.b.id;
      /* A609 现场没处理完先在门口等 (最多约 20 秒): 不弹面板
         冻住打架/追捕, 每晚一次的标记也不提前消耗; 处理完
         照常敲, 等太久老师去下一栋、标记留着今晚还能敲 */
      var _knockAct=__checkKnockKeys[_kk]?"done":
        dormKnockAction(__evSceneBusy(),c.knockHold||0,_photo);
      if(_knockAct==="hold"){
        if(!_photo)c.knockHold=(c.knockHold||0)+dt;   /* A626 取景等待不烧 20 秒账 */
        c.wait=Math.max(c.wait,.6);
      }else if(_knockAct==="fire"){
        c.knockHold=0;
        /* 每栋每晚一次要记集合: 只记最后一个键, 换栋再回来
           第一栋会重复敲。顺手清掉往夜的键不攒垃圾。 */
        Object.keys(__checkKnockKeys).forEach(function(k){
          if(k.indexOf(_night+"|")!==0)delete __checkKnockKeys[k]});
        __checkKnockKeys[_kk]=1;
        showEvent("咚咚咚——查寝","走廊里脚步声停在你宿舍门口，敲了三下：「查寝——人都齐了没？」<br><br>手电光从门缝底下扫过去。",
          [{label:"应一声：齐了齐了",sub:"正常流程",fn:function(){
              toast("查寝老师","「行，早点睡。」脚步声往下一间去了，本子上划了一笔。");}},
           {label:"装睡不出声",sub:"",fn:function(){
              toast("查寝老师","门外停了两秒：「……睡得还挺快。」脚步声走远了。卧谈会可以开始了。");}}]);
      }
    }else c.knockHold=0;   /* A609 不在这栋敲门就清等待账, 下一栋重新等 */
    /* 熄灯后在外头撞见查寝老师: 中性提醒, 不编处分。
       楼顶/天上不隔空提醒 (同夜巡 A233 一把尺)。 */
    if(!_photo)c.cool-=dt;   /* A626 取景不烧提醒冷却 */
    if(!_photo&&dormCheckWindow(timeMin)&&timeMin>=1340&&!indoor&&!onRoof&&groundActOk(player.position.y)&&c.cool<=0&&
       Math.hypot(player.position.x-c.g.position.x,player.position.z-c.g.position.z)<7){
      c.cool=70;
      toast("查寝老师","「熄灯了，怎么还在外头？赶紧回宿舍，查到你那间没人不好交代。」");
      chime([392,330]);
    }
  });
}
/* ---- 深夜大事件: 停电 / 宿舍冒烟去教室趴桌 / 火警 ---- */
var __nightEv=null,__evRolledKey="",__nightEvTimer=null,__nightEvPending=null;
var __lastNightEvOrdinal=null;   /* A491 随机事件冷却, 手动测试不计 */
function __nightEventKey(){
  var now=new Date(), prev=new Date(now.getTime()-86400000);
  return nightKeyFor(mode,campaign?campaign.day:0,campaign?campaign.repeat:0,
    now.toDateString(),prev.toDateString(),timeMin);
}
function __nightOrdinal(){
  if(mode==="gao"){
    var left=(typeof campaignDay==="function")?campaignDay().left:280;
    return (campaign?(campaign.repeat||0):0)*365+(280-left);
  }
  var d=new Date(); if(timeMin<350)d.setDate(d.getDate()-1);
  return Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000);
}
/* A608 自然事件现场判定一处取数: 与快进/手动触发同一把尺
   (__sceneGateNow 在 02c1), 麻烦值/打架/计时跑没处理完,
   排队的自然事件先等, 不把集合的人从现场挪走。 */
function __evSceneBusy(){
  return typeof __sceneGateNow==="function"&&!!__sceneGateNow();
}
function __clearPendingNightEvent(){
  if(__nightEvTimer){clearTimeout(__nightEvTimer);__nightEvTimer=null}
  __nightEvPending=null;
}
function __scheduleNightEvent(kind,key,delay){
  __clearPendingNightEvent();
  var pending={kind:kind,key:key,tries:0};
  __nightEvPending=pending;
  __nightEvTimer=setTimeout(function __firePending(){
    if(__nightEvPending!==pending)return;
    __nightEvTimer=null;
    var action=nightEventPendingAction({
      sameKey:pending.key===__nightEventKey(),
      modeOk:mode==="roam"||mode==="gao",
      deepNight:deepNightEmpty(timeMin),
      dayOver:!!dayOver,paused:!!paused,sceneBusy:__evSceneBusy(),
      /* A633 自然事件认切后台: 旧版 held 只认拍照/白模,
         排队到点切去微信, 停电火警照样在后台发生, 人
         被挪去疏散点、天气说换就换。现在同暂停一档先
         等, 等满约 28 秒取消同旧规矩, 不在后台偷偷开始。 */
      held:document.hidden||
        document.body.classList.contains("photo")||
        (typeof massing!=="undefined"&&!!massing)});
    if(action==="wait"&&++pending.tries<=40){
      /* 暂停/拍照/白模/现场没处理完先等, 最多约 28 秒; 还没
         回来就取消, 不在面板后面偷偷开始, 也不无限期挂着
         串到下一晚。 */
      __nightEvTimer=setTimeout(__firePending,700);
      return;
    }
    __nightEvPending=null;
    if(action==="fire")triggerNightEvent(pending.kind,false);
  },delay);
}
window.__powerF=1; window.__evHold=null; window.__evHidden=null;
window.__evPatrol=false; window.__smokeClassroom=false;
var __fireFx=null;
function __evHoldNpcs(list,spots){
  window.__evHold={}; window.__evHidden={};
  list.forEach(function(ni,i){
    var n=npcs[ni]; if(!n)return;
    n._evPrev={x:n.g.position.x,z:n.g.position.z,ry:n.g.rotation.y,vis:n.g.visible,present:n.present};
    n.g.position.set(spots[i%spots.length][0],0,spots[i%spots.length][1]);
    n.g.rotation.y=Math.random()*6.28; n.present=true;
    __setPersonAttached(n.g,true);
    window.__evHold[ni]=1;
  });
}
function __evReleaseNpcs(){
  if(!window.__evHold)return;
  Object.keys(window.__evHold).forEach(function(k){
    var n=npcs[k]; if(!n||!n._evPrev)return;
    n.g.position.set(n._evPrev.x,0,n._evPrev.z); n.g.rotation.y=n._evPrev.ry;
    n.present=n._evPrev.present; __setPersonAttached(n.g,false);
    delete n._evPrev;
  });
  window.__evHold=null; window.__evHidden=null;
  __npcPhase="";   /* 集合期间作息相位没改派他们, 释放后按当时作息重派 (A488) */
}
function __ensureSmokeFx(x,z,withFire){
  if(!__fireFx){
    __fireFx=new THREE.Group();
    for(var s=0;s<9;s++){
      var sm=new THREE.Mesh(new THREE.SphereGeometry(.5+s*.16,9,7),
        __stdMat({color:0x3a3a40,transparent:true,opacity:.42,roughness:1,depthWrite:false}));
      sm.position.set(Math.sin(s*2.1)*.5,1+s*.85,Math.cos(s*1.7)*.5);
      sm.userData.ph=s; __fireFx.add(sm);
    }
    var glow=new THREE.Mesh(new THREE.SphereGeometry(.85,12,9),
      new THREE.MeshBasicMaterial({color:0xff7a26,transparent:true,opacity:.85}));
    glow.position.y=.55; glow.userData.glow=1; __fireFx.add(glow);
    var fl=new THREE.PointLight(0xff8a3a,60,26,1.6); fl.position.y=1.2;
    fl.userData.glow=1; __fireFx.add(fl);
    scene.add(__fireFx);
  }
  __fireFx.position.set(x,0,z);
  __fireFx.children.forEach(function(m){
    if(m.userData.glow)m.visible=!!withFire;   /* 冒烟只是有烟, 没有明火 */
  });
  __fireFx.visible=true;
}
function triggerNightEvent(kind,manual){
  __clearPendingNightEvent();   /* 手动触发后随机那件不再排队补发 */
  __clearPendingDayEvents();    /* A565 白天池排队的同样不再补发 */
  /* 赏景模式说关随机事件就真关 (A565): 旧版 roll 认赏景,
     手动测试入口不认, 赏景里触发集合的人被藏着还照常走流程 */
  if(__nightEv||mode==="menu"||dayOver||
     (typeof __scenic!=="undefined"&&__scenic))return false;
  __nightEv={kind:kind,t:0,phase:0,manual:!!manual};
  window.__evPatrol=true;
  if(!manual)__lastNightEvOrdinal=__nightOrdinal();   /* A491 冷却起算 */
  if(kind==="power"){
    window.__powerF=0;
    toast("停电了","啪——全校的灯一起灭了。宿舍楼里一阵骚动，查寝老师打着手电往楼里赶。",true);
    chime([330,262]);
    var spots=[]; for(var i=0;i<6;i++)spots.push([84+i*3.2,94+(i%2)*3]);
    __evHoldNpcs([12,13,14,15,16,17],spots);
  }else if(kind==="smoke"){
    /* 宿舍有烟 (A491/A495): 用户三年只碰到过一次, 原话「好像
       是女寝有烟」「直接去教室趴桌子上睡了 哪有时间拿被子」。
       游戏里男女寝都可能: 随机抽一栋, 只出事那栋疏散到立德楼
       直接进教室趴桌睡, 不抱被子不打地铺不挪桌椅; 另一边没
       出事照常睡觉不集合不点名, 顶多两个人被吵醒探头看看;
       老师巡查。 */
    var dorm=smokeDormInfo(smokeDormPick(Math.random()));
    __nightEv.dorm=dorm;
    toast(dorm.label+"有烟",dorm.label+"里有烟味，烟雾报警响了——老师组织"+dorm.who+"先疏散出来，往立德楼教室走。另一边没出事，照常睡觉。",true);
    chime([880,659,880]);
    var spots3=[];
    for(var a=0;a<8;a++)spots3.push([10+a*4.2,-50.5+(a%2)*2.2]);   /* 立德楼南侧 */
    spots3.push(dorm.peek[0],dorm.peek[1]);   /* 另一边探头看的两个人 */
    __evHoldNpcs([1,3,6,8,11,13,16,18,0,2],spots3);
    __ensureSmokeFx(dorm.x,dorm.z,false);   /* 出事那栋楼边, 只有烟没有火 */
  }else if(kind==="water"||kind==="leak"||kind==="flu"||kind==="gatecheck"||
           kind==="contraband"||kind==="storm"||kind==="snowday"){
    /* 白天/傍晚随机事件 (A496): 每种有始有终, 集合的人原地
       待命、结束释放; 暴雨/大雪真换天气, 结束恢复原天气。 */
    var defs={
      water:{t:"宿舍停水了",tx:"宿舍楼停水了——洗漱的凉水也没了（寝室本来就没热水，洗澡去浴室）。楼下排起队接水，暖壶保温杯全拎出来了，维修的人在查管子。",
        spots:function(){var a=[];for(var i=0;i<6;i++)a.push([84+i*3.2,108.5+(i%2)*2.4]);return a},
        mid:"水还没来，队伍短了一截。有人拎着两暖壶往楼上爬，边爬边喊让一让。",
        end:"来水了！楼里一阵欢呼，水龙头哗哗响，排队的人散了。"},
      leak:{t:"水管漏水",tx:"教学楼走廊水管漏了，地上积了一片水，维修师傅蹲在那儿拆管子。大家贴着墙边绕过去，鞋底踩得啪啪响。",
        spots:function(){var a=[];for(var i=0;i<5;i++)a.push([16+i*4.4,-50.5+(i%2)*2.2]);return a},
        mid:"漏水点找到了，阀门关了，积水慢慢往地漏里退。",
        end:"管子修好了，地面拖干了，走廊恢复原样。"},
      flu:{t:"流感高发",tx:"这阵子流感厉害，班里请假的人多了几个。老师让把窗户都打开通风，课间有人拿消毒水擦桌子，咳嗽声此起彼伏。",
        spots:function(){var a=[];for(var i=0;i<4;i++)a.push([18+i*4.6,-50.5+(i%2)*2.2]);return a},
        mid:"通风消毒做完了，教室里一股消毒水味儿，窗户还开着。",
        end:"这一波流感过去了，请假的同学陆续回来上课。"},
      gatecheck:{t:"校门口临时检查",tx:"校门口临时检查，进校的人排起队，保安大叔一个个看。零食小山边上又添了几包新战利品。",
        spots:function(){var a=[];for(var i=0;i<6;i++)a.push([124-(i%2)*2.2,2+i*2.6]);return a},
        mid:"队伍慢慢往前挪，检查得仔细，迟到的人急得直看表。",
        end:"检查结束了，校门口恢复畅通，零食小山又高了一点。"},
      contraband:{t:"查寝小风波",tx:"查寝时在一间宿舍查到了违禁品，走廊里一阵骚动，查寝老师夹着本子站在门口，围观的人被赶回各自宿舍。",
        spots:function(){var a=[];for(var i=0;i<4;i++)a.push([86+i*3.4,108.5+(i%2)*2.4]);return a},
        mid:"风波慢慢平息了，老师把东西收走，挨间提醒早点睡。",
        end:"熄灯了，走廊安静下来，今晚查寝加查一轮。"},
      storm:{t:"暴雨积水",tx:"雨下得跟泼一样，操场和东路水洼连成片，低洼处积水没过鞋面。大家躲在连廊底下，晚自习提前回寝的通知也来了。",
        spots:function(){var a=[];for(var i=0;i<6;i++)a.push([12+i*4.4,-50.5+(i%2)*2.2]);return a},
        mid:"雨势小了一点，积水慢慢退，水洼还亮着路灯的影子。",
        end:"雨停了，积水退下去，地面还湿着，鞋底一路吱吱响。"},
      snowday:{t:"大雪扫雪",tx:"雪下大了，屋顶树冠全白了。早读推迟，先扫雪——各班拿着扫帚铁锹在院落和主路上忙活，雪堆在路边成小山。",
        spots:function(){var a=[];for(var i=0;i<6;i++)a.push([14+i*4.4,-50.5+(i%2)*2.2]);return a},
        mid:"主路扫开一条道，雪还在下，扫帚声沙沙的。",
        end:"路扫通了，早读照常，鞋底带着雪进教室化了一地水。"}
    };
    var def=defs[kind]; __nightEv.def=def;
    toast(def.t,def.tx,true);
    chime([659,880]);
    if(kind==="storm"){__nightEv.prevWeather=weather;
      if(typeof setWeather==="function")setWeather("rain",true);
      if(typeof __wet!=="undefined")__wet=1;}
    if(kind==="snowday"){__nightEv.prevWeather=weather;
      if(typeof setWeather==="function")setWeather("snow",true);}
    if(kind==="leak"&&typeof __wet!=="undefined")__wet=Math.max(__wet,.8);
    __evHoldNpcs([0,1,2,3,4,5],def.spots());
  }else{
    toast("火警！","男生宿舍楼下配电箱冒烟起火，警报响了——老师组织往操场疏散集合，别回头拿东西！",true);
    chime([880,880,880]);
    var spots2=[]; for(var j=0;j<12;j++)spots2.push([-95+(j%4)*7,-95+Math.floor(j/4)*8]);
    __evHoldNpcs([0,1,2,3,4,5,6,7,8,9,10,11],spots2);
    __ensureSmokeFx(92,94,true);
  }
  return true;
}
window.__triggerNightEvent=function(kind){return triggerNightEvent(kind,true)};
/* 回主菜单清掉进行中的大事件 (A487): 以前停电时回菜单,
   __powerF 还压着 0, 下一局白天路灯窗灯也跟着灭。 */
window.__clearNightEvent=function(){
  __clearPendingNightEvent();
  __clearPendingDayEvents();   /* A565 白天池排队的一并清, 不串局 */
  /* 暴雨/大雪中途退出恢复天气 (A565): 旧版只在自然结束时
     恢复, 回菜单/开赏景/开新局雨雪带进下一局。玩家中途手动
     换过天气就不盖 (eventWeatherRestore 同一把尺)。 */
  if(__nightEv&&__nightEv.prevWeather&&typeof setWeather==="function"){
    var _rw=eventWeatherRestore(__nightEv.prevWeather,weather,
      __nightEv.kind==="storm"?"rain":"snow");
    if(_rw)setWeather(_rw,true);
  }
  __nightEv=null; window.__powerF=1; window.__evPatrol=false;
  window.__smokeClassroom=false;
  __evReleaseNpcs();
  if(__fireFx)__fireFx.visible=false;
};
var __dayEvRolledKey="",__contraRolledKey="";
function __seasonGNow(){
  var se=(typeof currentSeason==="function")?currentSeason():null;
  if(se)return se.g;
  return ["winter","winter","spring","spring","spring","summer",
    "summer","summer","autumn","autumn","autumn","winter"][new Date().getMonth()];
}
/* 白天池排队认发起局 (A565): 旧版裸 setTimeout 只认菜单/
   暂停, roll 中后回菜单开新局、切模式、拖钟到深夜、开赏景,
   20-90 秒后事件照样在新局发生; 暂停重试还每轮重掷 20-90
   秒, 最多挂一小时。现在与深夜池同一套: 记发起那天的键,
   到点 dayEventPendingAction 复核, 等待重试只等 700ms,
   回菜单/开赏景/手动触发一并清掉排队。 */
var __dayEvPendings=[];
function __clearPendingDayEvents(){
  __dayEvPendings.forEach(function(p){clearTimeout(p.timer)});
  __dayEvPendings=[];
}
function __scheduleDayEvent(kind,key){
  var pending={kind:kind,key:key,tries:0,timer:null};
  __dayEvPendings.push(pending);
  pending.timer=setTimeout(function __fireDayPending(){
    if(__dayEvPendings.indexOf(pending)<0)return;
    var action=dayEventPendingAction({
      sameKey:pending.key===__nightEventKey(),
      modeOk:mode==="roam"||mode==="gao",
      scenic:typeof __scenic!=="undefined"&&!!__scenic,
      dayOver:!!dayOver,
      inWindow:pending.kind==="contraband"?dormCheckWindow(timeMin):
        (timeMin>=420&&timeMin<1385),
      paused:!!paused,sceneBusy:__evSceneBusy(),
      held:document.hidden||   /* A633 同深夜池, 白天池切后台也先等 */
        document.body.classList.contains("photo")||
        (typeof massing!=="undefined"&&!!massing)});
    if(action==="wait"&&++pending.tries<=40){
      pending.timer=setTimeout(__fireDayPending,700);
      return;
    }
    __dayEvPendings.splice(__dayEvPendings.indexOf(pending),1);
    if(action==="fire"&&!__nightEv&&triggerNightEvent(pending.kind,false))
      __lastNightEvOrdinal=__nightOrdinal();
  },20000+Math.random()*70000);
}
function updateNightEvent(dt){
  /* 白天随机事件 (A496): 每天 7:00 后 roll 一次, 约 0.2%/天,
     季节匹配; 查寝违禁品只在查寝时段 roll, 约 0.05%/晚。
     与深夜池共用 21 天冷却, 总量三年碰上几次。 */
  if(!__nightEv&&!(typeof __scenic!=="undefined"&&__scenic)&&(mode==="roam"||mode==="gao")&&!paused&&!dayOver){
    var _dk=__nightEventKey();
    if(timeMin>=420&&timeMin<1315&&_dk!==__dayEvRolledKey){
      __dayEvRolledKey=_dk;
      if(!nightEventCooldown(__lastNightEvOrdinal,__nightOrdinal())){
        var _k=dayEventRoll(Math.random(),__seasonGNow());
        if(_k)__scheduleDayEvent(_k,_dk);
      }
    }
    if(dormCheckWindow(timeMin)&&_dk!==__contraRolledKey){
      __contraRolledKey=_dk;
      if(!nightEventCooldown(__lastNightEvOrdinal,__nightOrdinal())){
        var _c=contrabandRoll(Math.random());
        if(_c)__scheduleDayEvent(_c,_dk);
      }
    }
  }
  /* 每晚深夜 roll 一次, 概率低不天天发生 */
  if(!__nightEv&&!__nightEvPending&&(mode==="roam"||mode==="gao")&&
     !paused&&!dayOver&&deepNightEmpty(timeMin)){
    var key=__nightEventKey();
    if(key!==__evRolledKey){
      __evRolledKey=key;
      /* A491 冷却期内整晚不 roll, 不连着几晚出事 */
      if(!nightEventCooldown(__lastNightEvOrdinal,__nightOrdinal())){
        var kind=nightEventRoll(Math.random());
        if(kind)__scheduleNightEvent(kind,key,4000+Math.random()*20000);
      }
    }
  }
  if(!__nightEv||paused)return;   /* A487 暂停面板后事件不偷偷走完, 测试触发关面板才开始 */
  var ev=__nightEv; ev.t+=dt;
  if(ev.kind==="power"){
    /* A721 来电认减动效: 同 02c1 起辉一把尺, 每帧现读;
       包络纯函数 powerRestoreFactor 在 02c1 dusk 纯块 */
    var _calmPow=(typeof __reducedMotion!=="undefined"&&__reducedMotion&&
      __reducedMotion.matches);
    if(ev.t>42&&ev.phase===0){ev.phase=1;toast("来电了",_calmPow?
      "灯慢慢亮起来了。楼下的人陆续回宿舍，查寝继续。":
      "灯闪了两下，亮了。楼下的人陆续回宿舍，查寝继续。");chime([523,659])}
    if(ev.phase===1)window.__powerF=powerRestoreFactor(ev.t-42,_calmPow);
    if(ev.t>46){window.__powerF=1;__evReleaseNpcs();window.__evPatrol=false;__nightEv=null}
  }else if(ev.kind==="smoke"){
    if(__fireFx&&__fireFx.visible){
      __fireFx.children.forEach(function(m){
        if(m.userData.ph!=null){
          m.position.y=1+((elapsed*.55+m.userData.ph*.85)%7.5);
          m.material.opacity=.42*(1-(m.position.y-1)/8);
        }
      });
    }
    if(ev.t>12&&ev.phase===0){ev.phase=1;
      window.__smokeClassroom=ev.dorm?ev.dorm.side:"girl";
      [1,3,6,8,11,13,16,18,0,2].forEach(function(ni){
        if(window.__evHidden)window.__evHidden[ni]=1;   /* 进教室趴桌/探头的回去睡了 */
      });
      toast("去教室趴桌睡",(ev.dorm?ev.dorm.who:"学生")+"直接进教室趴在桌子上睡了——哪有时间拿被子。老师在走廊和教室里巡查，烟味慢慢散了。另一边被动静吵醒探头看了看，没事，回去接着睡。进教室能看见趴着睡的。");}
    if(ev.t>62&&ev.phase===1){ev.phase=2;
      if(__fireFx)__fireFx.visible=false;
      toast("天亮了就恢复",(ev.dorm?ev.dorm.label:"宿舍")+"的烟散干净了，"+(ev.dorm?ev.dorm.who:"学生")+"在教室趴了一夜，第二天照常上课——这种事，三年也就碰上这么一次。");
      chime([523,659,784])}
    if(ev.t>68){
      window.__smokeClassroom=false;
      __evReleaseNpcs(); window.__evPatrol=false; __nightEv=null;
    }
  }else if(ev.def){
    if(ev.t>26&&ev.phase===0){ev.phase=1;toast(ev.def.t,ev.def.mid)}
    if(ev.t>52&&ev.phase===1){ev.phase=2;toast(ev.def.t,ev.def.end);chime([523,659,784])}
    if(ev.t>58){
      if(ev.prevWeather&&typeof setWeather==="function"){
        /* A565 玩家事件中途手动换过天气, 结束不盖回去 */
        var _rw2=eventWeatherRestore(ev.prevWeather,weather,
          ev.kind==="storm"?"rain":"snow");
        if(_rw2)setWeather(_rw2,true);
      }
      __evReleaseNpcs(); window.__evPatrol=false; __nightEv=null;
    }
  }else{
    if(__fireFx&&__fireFx.visible){
      __fireFx.children.forEach(function(m){
        if(m.userData.glow){var s=1+Math.sin(elapsed*11)*.22;m.scale.set(s,s*.8,s)}
        else if(m.userData.ph!=null){
          m.position.y=1+((elapsed*.55+m.userData.ph*.85)%7.5);
          m.material.opacity=.42*(1-(m.position.y-1)/8);
        }
      });
    }
    if(ev.t>8&&ev.phase===0){ev.phase=1;
      toast("操场集合","各班在操场列队点名，老师拿着名单一排排数。烟还在往上冒，消防车的声音由远及近。")}
    if(ev.t>52&&ev.phase===1){ev.phase=2;
      toast("火警解除","配电箱的火扑灭了，确认没有蔓延。老师组织大家有序回宿舍，今晚查寝加查一轮。");
      chime([523,659,784])}
    if(ev.t>58){
      if(__fireFx)__fireFx.visible=false;
      __evReleaseNpcs(); window.__evPatrol=false; __nightEv=null;
    }
  }
  /* 集合/楼下的人由 updateNPCs 原地待命动画 (A488), 这里不再
     叠第二遍, 以前待机动作是双倍速的。 */
}

/* ============ 整队人群实体 (A239) ============
   跑操方阵 96 人 + 跟跑教师/班旗、球场 3v3 六人以前是实例化
   整队, 没接单人碰撞, 玩家能从人身上穿过去 (A238 记的漏网)。
   现在两套整队每帧把当帧位置登记成身体圈 (对象复用不分配),
   玩家移动完在 tick 里统一推出 0.5 米硬底线 (同 npcReact 的
   尺, 不留一帧穿身); 方阵学生/教师见人在前方先侧身让缝
   (crowdDodgeTarget, 偏移平滑进出、过后回队), 3v3 的人被挤
   到软退让。室内/屋顶/飞行/穿墙/菜单/暂停/坐姿不触发, 站
   看台台地 (y>1.1) 不隔空推。证据档位: 通用生活常识。 */
var __crowdRun=[],__crowdPick=[];
function __crowdSet(list,i,x,z,r,hx,hz,jumpY){
  var b=list[i]||(list[i]={x:0,z:0,r:.5,hx:0,hz:1,jumpY:0});
  b.x=x; b.z=z; b.r=r; b.hx=hx; b.hz=hz; b.jumpY=jumpY||0;
}
/* 整队眼里的「人」名单 (A240): 同学+林小满+岳主任+夜巡+保洁+
   同学角色, 跟 npcReact 互相分离同一份构成, 长度变了自动重建。
   方阵让缝、3v3 退让、同学硬推出都查这份。 */
var __crowdPeopleCache=null;
function __crowdPeople(){
  var _f=(typeof friends!=="undefined"&&friends)?friends.length:0;
  var _s=(typeof __sweeper!=="undefined"&&__sweeper)?1:0;
  var _c=(typeof __checkTeachers!=="undefined"&&__checkTeachers)?__checkTeachers.length:0;
  if(!__crowdPeopleCache||__crowdPeopleCache.length!==npcs.length+3+_s+_f+_c){
    __crowdPeopleCache=npcs.map(function(n){return n.g});
    if(typeof xiaoman!=="undefined")__crowdPeopleCache.push(xiaoman);
    if(typeof yue!=="undefined")__crowdPeopleCache.push(yue);
    if(typeof patrol!=="undefined")__crowdPeopleCache.push(patrol);
    if(_c)for(var _ci=0;_ci<__checkTeachers.length;_ci++)
      __crowdPeopleCache.push(__checkTeachers[_ci].g);
    if(_s)__crowdPeopleCache.push(__sweeper.g);
    if(_f)for(var i=0;i<friends.length;i++)__crowdPeopleCache.push(friends[i].g);
  }
  return __crowdPeopleCache;
}
function __crowdPushPos(p){               /* 两遍推出全部身体圈, 返回挤没挤到 */
  var pushed=false;
  for(var pass=0;pass<2;pass++)          /* 夹在两列之间两遍收稳 */
    for(var li=0;li<2;li++){
      var list=li?__crowdPick:__crowdRun;
      for(var i=0;i<list.length;i++){
        var b=list[i],out=crowdPushOut(p.x,p.z,b.x,b.z,b.r,b.hx,b.hz);
        if(out){p.x=out[0]; p.z=out[1]; pushed=true}
      }
    }
  return pushed;
}
function crowdPushPlayer(){
  if(mode==="menu"||paused||indoor||onRoof||flying||noclip||
     (typeof pose!=="undefined"&&pose)||
     (typeof massing!=="undefined"&&massing))return;   /* 白模校准时不推人 */
  var p=player.position;
  if(p.y>1.1)return;
  if(__crowdPushPos(p))npcClampWalls(p); /* 被人群挤到墙边/围栏边不进墙 (同 A237) */
}
/* 同学被整队挤到同样硬推出 (A240): 以前只有玩家接身体圈,
   同学站跑道上四个班穿身而过、走过球场跟运球人穿身。tick 里
   整队位置更新完统一推 (不在 npcReact 里推: 那时身体圈还是
   上一帧的, 且远处同学隔帧动画会漏推)。玩家飞/穿墙/坐姿是
   玩家自己的状态, 同学照常不许穿队; 室内/菜单/暂停/白模时
   整队停算、身体圈已撤, 这里自然空转。 */
function crowdPushNPCs(){
  if(mode==="menu"||paused||indoor||
     (typeof massing!=="undefined"&&massing))return;
  if(!__crowdRun.length&&!__crowdPick.length)return;
  var people=__crowdPeople();
  for(var i=0;i<people.length;i++){
    var g=people[i];
    if(!g.visible||g.position.y>1.1)continue;
    if(__crowdPushPos(g.position))npcClampWalls(g.position,true);
  }
}
/* 大课间跑操方阵: 四个班沿跑道真跑 (班旗领队 + 橙马甲教师跟跑)
   跑道几何与 01b 贴图同源: 操场中心 (-83,-80), 外沿半宽 46.4m/半长 81.4m,
   方阵跑中圈道 R=40.5, 直道半长 L=35 (81.4-46.4), 逆时针。
   96 名学生六个部件各一份 InstancedMesh (6 draw), 步伐同班同步带微小个体差。 */
/* __runPathStart */
var RUN_CX=-83, RUN_CZ=-80, RUN_R=40.5, RUN_L=35;
var RUN_P=4*RUN_L+2*Math.PI*RUN_R;
function runPathPoint(s){
  s=((s%RUN_P)+RUN_P)%RUN_P;
  var straight=2*RUN_L, bend=Math.PI*RUN_R;
  if(s<straight) return {x:RUN_CX+RUN_R, z:RUN_CZ+RUN_L-s, hx:0, hz:-1};            /* 东直道向北 */
  s-=straight;
  if(s<bend){ var a=s/RUN_R; return {x:RUN_CX+RUN_R*Math.cos(a), z:RUN_CZ-RUN_L-RUN_R*Math.sin(a),
    hx:-Math.sin(a), hz:-Math.cos(a)}; }                                            /* 北弯道 */
  s-=bend;
  if(s<straight) return {x:RUN_CX-RUN_R, z:RUN_CZ-RUN_L+s, hx:0, hz:1};             /* 西直道向南 */
  s-=straight;
  var a2=Math.PI+s/RUN_R;
  return {x:RUN_CX+RUN_R*Math.cos(a2), z:RUN_CZ+RUN_L-RUN_R*Math.sin(a2),
    hx:-Math.sin(a2), hz:-Math.cos(a2)};                                            /* 南弯道 */
}
/* __runPathEnd */
var runGroup=new THREE.Group(); scene.add(runGroup);
var runParts=null, runFlags=[], runTeachers=[], runDist=0;
(function(){
  var NAMES=["高三5班","高三6班","高三7班","高三8班"];
  var COLS=6, ROWS=4, N=NAMES.length*COLS*ROWS;
  function inst(geo,count,shadow){
    var m=new THREE.InstancedMesh(geo,__stdMat({roughness:.92}),count);
    m.frustumCulled=false; m.castShadow=!!shadow; runGroup.add(m); return m;
  }
  var legGeo=new THREE.BoxGeometry(.15,.88,.17); legGeo.translate(0,-.44,0);
  var armGeo=new THREE.BoxGeometry(.11,.62,.13); armGeo.translate(0,-.31,0);
  runParts={
    torso:inst(new THREE.BoxGeometry(.37,.58,.21),N,true),
    head:inst(new THREE.SphereGeometry(.104,9,7),N,true),
    hair:inst(new THREE.SphereGeometry(.109,9,6,0,Math.PI*2,0,Math.PI*.55),N,false),
    legL:inst(legGeo,N,true), legR:inst(legGeo,N,true),
    armL:inst(armGeo,N,false), armR:inst(armGeo,N,false),
    scarf:inst(new THREE.TorusGeometry(.085,.028,7,14),N,false)   /* 冬日围巾 (A39) */
  };
  var tops=[0xf2f0ea,0x2c3138,0x9ec0d8,0xd8d2c4,0x35424e,0x7a3a30,0x4a5a72];
  var legs=[0x1d2026,0x4a5a72,0x2c3138,0x5a5148];
  var skins=[0xe8bd96,0xdfae82,0xf0c8a4];
  var hairs=[0x1e1a18,0x2c2118,0x141210,0x3a2a1c];
  var col=new THREE.Color(), idx=0;
  NAMES.forEach(function(nm,ci){
    for(var r=0;r<ROWS;r++)for(var q=0;q<COLS;q++,idx++){
      var top=tops[(r*3+q+ci*2)%tops.length];
      runParts.torso.setColorAt(idx,col.setHex(top));
      runParts.armL.setColorAt(idx,col.setHex(top));
      runParts.armR.setColorAt(idx,col.setHex(top));
      runParts.legL.setColorAt(idx,col.setHex(legs[(r+q+ci)%legs.length]));
      runParts.legR.setColorAt(idx,col.setHex(legs[(r+q+ci)%legs.length]));
      runParts.head.setColorAt(idx,col.setHex(skins[(r+q)%skins.length]));
      runParts.hair.setColorAt(idx,col.setHex(hairs[(r*2+q+ci)%hairs.length]));
      runParts.scarf.setColorAt(idx,col.setHex(
        [0xa03424,0xd8c9a8,0x35486e,0x8a5a6e,0x3c5a3c,0xc96a2e][(r+q*2+ci)%6]));
    }
    var fg=new THREE.Group(); runGroup.add(fg);
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,3.4,7),mat(0xc9ced4,.4));
    pole.position.y=1.7; fg.add(pole);
    var flagM=new THREE.Mesh(new THREE.PlaneGeometry(2.2,1.35,10,4),__stdMat({
      side:THREE.DoubleSide,roughness:.9,map:canvasTex(440,270,function(c,W,H){
        c.fillStyle="#b81f14";c.fillRect(0,0,W,H);
        c.strokeStyle="#f2c94c";c.lineWidth=6;c.strokeRect(10,10,W-20,H-20);
        c.fillStyle="#ffe2a0";c.font="900 76px 'Songti SC',serif";c.textAlign="center";c.textBaseline="middle";
        c.fillText(nm,W/2,H/2+2);
      })}));
    flagM.position.set(1.12,2.65,0); fg.add(flagM);
    runFlags.push({g:fg,mesh:flagM,base:flagM.geometry.attributes.position.array.slice()});
    var t=person({kind:"tee",jacket:0xe87e1e,print:0xf2c94c,pants:0x22262c,pack:false});  /* 橙马甲 */
    runGroup.add(t); runTeachers.push(t);
  });
  Object.keys(runParts).forEach(function(k){
    if(runParts[k].instanceColor)runParts[k].instanceColor.needsUpdate=true;
  });
  runGroup.visible=false;
})();
var __runDummy=new THREE.Object3D();
var __runDodge=new Float32Array(96),__runTeachDodge=[0,0,0,0];   /* 侧身让缝偏移 (A239) */
function __runDodgeStep(cur,baseX,baseZ,hx,hz,rx,rz,edge,dt){
  var tgt=null;
  if(!indoor&&!flying&&player.position.y<=1.1){
    var ex=player.position.x-baseX,ez=player.position.z-baseZ;
    if(ex<=4&&ex>=-4&&ez<=4&&ez>=-4)
      tgt=crowdDodgePick(tgt,ex*hx+ez*hz,ex*rx+ez*rz,edge);
  }
  /* 同学站跑道上同样让缝 (A240), 不只认玩家 */
  var people=__crowdPeople();
  for(var i=0;i<people.length;i++){
    var g=people[i];
    if(!g.visible||g.position.y>1.1)continue;
    var gx=g.position.x-baseX,gz=g.position.z-baseZ;
    if(gx>4||gx<-4||gz>4||gz<-4)continue;
    tgt=crowdDodgePick(tgt,gx*hx+gz*hz,gx*rx+gz*rz,edge);
  }
  return cur+((tgt==null?0:tgt)-cur)*Math.min(1,dt*(tgt==null?2.6:7));
}
/*__runGroupPureStart*/
/* 跑操方阵认模式时钟 (A617): 时间流速/暂停是高三作息的
   时钟 (状态面板 spPause/spPlus, startGao 每局重置), 漫游
   的钟跟新郑现实时间或手动时间走 (06b 主循环), 根本不认
   speedIdx/timePaused——唯独方阵速度公式没认模式: 高三里
   按了时间暂停 (或极速) 回菜单进漫游, 上午 9:12–9:48
   方阵冻在跑道上迈不开步 (或 14 米/秒狂奔), 漫游存档还
   把 spd/tp 原样存下读回, 冻得更久。漫游方阵只认正常档,
   高三照旧认流速与暂停。 */
function runGroupSpeed(mode,timePaused,speedVal,normalVal){
  if(mode!=="gao")return Math.min(14,3.1+normalVal*2.4);
  return timePaused?0:Math.min(14,3.1+speedVal*2.4);
}
/*__runGroupPureEnd*/
function updateRunGroup(dt){
  if(typeof ambientActorFrozen==="function"&&
     ambientActorFrozen(mode,paused))return;   /* A587 暂停方阵不推进、身体圈不挪 */
  var show=(mode==="gao"||mode==="roam")&&timeMin>=552&&timeMin<588&&
    !(typeof weather!=="undefined"&&weather==="rain")&&
    !(typeof snow!=="undefined"&&snow);   /* 雨雪大课间不跑操 (雾天照常, A50) */
  runGroup.visible=show;
  if(!show){__crowdRun.length=0; return}   /* 方阵不在场, 身体圈一并撤 (A239) */
  __crowdRun.length=104;                   /* 96 学生 + 4 班旗 + 4 教师 */
  var spd=runGroupSpeed(mode,timePaused,speeds[speedIdx],speeds[1]);
  runDist+=spd*dt;
  var COLS=6, ROWS=4, idx=0, d=__runDummy;
  for(var ci=0;ci<4;ci++){
    var s0=runDist+ci*30;                       /* 四个班沿跑道错开 30m */
    for(var r=0;r<ROWS;r++)for(var q=0;q<COLS;q++,idx++){
      var back=r*1.5, side=(q-(COLS-1)/2)*1.25;
      var pt=runPathPoint(s0-back);
      var rx=-pt.hz, rz=pt.hx;                  /* 右手边方向 */
      var px=pt.x+rx*side, pz=pt.z+rz*side;
      /* 见人侧身让缝 + 登记身体圈 (A239): 正对着往队边让, 过后回队 */
      __runDodge[idx]=__runDodgeStep(__runDodge[idx],px,pz,pt.hx,pt.hz,rx,rz,q<3?-1:1,dt);
      px+=rx*__runDodge[idx]; pz+=rz*__runDodge[idx];
      __crowdSet(__crowdRun,idx,px,pz,.5,pt.hx,pt.hz);
      var phase=(runDist-back)*Math.PI*2/2.4+((r*7+q*3+ci)%5)*.05;  /* 同班齐步, 个体微差 */
      var sw=Math.sin(phase), bob=Math.abs(Math.cos(phase))*.055;
      var yaw=Math.atan2(pt.hx,pt.hz);
      function put(mesh,ox,oy,oz,rx2,sc){
        d.position.set(px+rx*ox,oy+bob,pz+rz*ox);
        d.rotation.set(rx2||0,yaw,0,"YXZ");
        if(sc)d.scale.set(sc[0],sc[1],sc[2]); else d.scale.set(1,1,1);
        d.updateMatrix(); mesh.setMatrixAt(idx,d.matrix);
      }
      /* 四季穿衣 (A39): 隆冬方阵衣身加厚+约半数围巾, 冷季略厚, 夏日照旧 */
      var _ck=window.__clothSeason||"mild";
      var _bulk=_ck==="winter"?[1.16,1.02,1.30]:_ck==="cold"?[1.08,1,1.15]:[1,1,1];
      var _armBulk=_ck==="winter"?[1.32,1,1.32]:_ck==="cold"?[1.16,1,1.16]:[1,1,1];
      put(runParts.torso,0,1.18,0,.10,_bulk);
      put(runParts.head,0,1.62,0,.06,[.8,1.1,.93]);
      put(runParts.hair,0,1.63,0,.06,[.82,1.06,.96]);
      put(runParts.scarf,0,1.50,0,1.35,
        ((_ck==="winter"||_ck==="cold")&&idx%2===0)?[1,.8,1]:[.001,.001,.001]);
      put(runParts.legL,-.10,.90,0,sw*.78);
      put(runParts.legR,.10,.90,0,-sw*.78);
      put(runParts.armL,-.25,1.43,0,-sw*.95,_armBulk);
      put(runParts.armR,.25,1.43,0,sw*.95,_armBulk);
    }
    /* 班旗在队前 2.4m, 旗面迎风抖 */
    var fp=runPathPoint(s0+2.4), fl=runFlags[ci];
    fl.g.position.set(fp.x-fp.hz*2.2,0,fp.z+fp.hx*2.2);
    __crowdSet(__crowdRun,96+ci*2,fl.g.position.x,fl.g.position.z,.34,fp.hx,fp.hz);   /* 旗杆也挡人 (A239) */
    fl.g.rotation.y=Math.atan2(fp.hx,fp.hz)-Math.PI/2;
    var pos=fl.mesh.geometry.attributes.position;
    for(var vi=0;vi<pos.count;vi++){
      var vx=fl.base[vi*3];
      pos.setZ(vi,Math.sin(elapsed*7+vx*2.6+ci)*.13*((vx+1.1)/2.2));
    }
    pos.needsUpdate=true;
    /* 教师在方阵右侧跟跑 (见人同样侧身让, 往外侧让不挤进方阵, A239) */
    var tp=runPathPoint(s0-2.2), t=runTeachers[ci];
    var _tx=tp.x-tp.hz*4.9, _tz=tp.z+tp.hx*4.9;
    __runTeachDodge[ci]=__runDodgeStep(__runTeachDodge[ci],_tx,_tz,tp.hx,tp.hz,-tp.hz,tp.hx,1,dt);
    t.position.set(_tx-tp.hz*__runTeachDodge[ci],0,_tz+tp.hx*__runTeachDodge[ci]);
    __crowdSet(__crowdRun,96+ci*2+1,t.position.x,t.position.z,.5,tp.hx,tp.hz);
    t.rotation.y=Math.atan2(tp.hx,tp.hz);
    animatePerson(t,spd,dt);
  }
  Object.keys(runParts).forEach(function(k){runParts[k].instanceMatrix.needsUpdate=true});
}
/* 实验楼考试开灯 */
var labLights;
(function(){
  labLights=new THREE.Mesh(new THREE.PlaneGeometry(30,15.5),new THREE.MeshBasicMaterial({
    transparent:true,depthWrite:false,map:canvasTex(1024,380,function(c,W,H){
      c.clearRect(0,0,W,H);
      for(var f=0;f<4;f++)for(var q=0;q<10;q++){
        var x=36+q*100,y=26+f*92;
        var gr=c.createLinearGradient(0,y,0,y+62);
        gr.addColorStop(0,"rgba(255,230,170,.97)");gr.addColorStop(1,"rgba(255,190,100,.92)");
        c.fillStyle=gr;c.fillRect(x,y,74,62);
        c.fillStyle="rgba(120,80,36,.85)";
        c.fillRect(x+35,y,4,62);c.fillRect(x,y+29,74,4);
        c.fillStyle="rgba(90,62,38,.6)";
        for(var s=0;s<3;s++){c.beginPath();c.arc(x+16+s*22,y+48,7,0,7);c.fill()}
      }
    })}));
  labLights.position.set(88,8.4,-129.3);   /* 只贴北栋南面院落段, 东翼西墙x=104以东不贴 */ labLights.visible=false; scene.add(labLights);
})();


/* ============ 活校园: 篮球场半场 3v3 (2026-12-23 A44) ============
   球场以前只有玩家一个人投篮, 同学从不在场上打。现在午饭间
   (12:20-13:05) 和晚饭间 (17:40-18:10)——高三真实能打球的
   两个空档——中间场北半场有一局半场 3v3: 持球人运球探步、
   传球、突破、跳投, 防守人压低重心张开手臂贴着防, 投丢了
   一群人挤到篮下抢板, 进球换发。拍球声/打铁声/刷网声按距离
   出, 人走近了才听得见。雨雪天收场 (跟鸽群同一条规矩)。
   六个人部件全实例化 (身/头/发/双腿/双臂/围巾 8 份 + 球),
   只多 9 个 draw。四季穿衣跟跑操方阵同一套 (隆冬加厚+围巾,
   夏日短裤露腿)。证据档位: 通用生活常识 (饭间打球), 非校园
   事实, 不编地理——场地取既有中间场北半场与登记篮筐 (01b)。 */
/*__PICKUP_PURE__*/
function pickupActive(mode,tMin,wx,snowy){ /* 午饭间+晚饭间才开打, 上课/晚自习没人 */
  if(mode!=="gao"&&mode!=="roam")return 0;
  if(wx==="rain"||wx==="fog"||snowy)return 0;   /* 雾里看不见篮筐, 不打了 (A50) */
  return ((tMin>=740&&tMin<785)||(tMin>=1060&&tMin<1090))?1:0;
}
function pickupDecision(r){ /* 持球人下一步: 传球找空位 / 直接投 / 突破一步再说 */
  return r<.38?"pass":r<.78?"shoot":"drive";
}
function shotMakeProb(dist){ /* 越近越准: 篮下六成八, 三分线外三成上下 */
  return Math.max(.28,Math.min(.68,.68-Math.max(0,dist)*.045));
}
function arcPoint(x0,y0,z0,x1,y1,z1,apex,u){ /* 二次贝塞尔弧线, 与玩家投篮同一条公式 */
  var v=1-u;
  return [x0+(x1-x0)*u, v*v*y0+2*v*u*apex+u*u*y1, z0+(z1-z0)*u];
}
function defendSpot(mx,mz,hx,hz,k){ /* 防守站位: 盯的人与篮筐之间, k 越大越贴筐 */
  return [mx+(hx-mx)*k, mz+(hz-mz)*k];
}
function clampCourt(x,z){ /* 北半场边界: 中间场 x -90.2..-75.8, z 5.6..20.6 */
  return [Math.max(-90.2,Math.min(-75.8,x)), Math.max(5.6,Math.min(20.6,z))];
}
/* 传球砸到站路线上的人 (A258): 传球弧线最高才到胸口
   (贝塞尔控制点 1.9、实际峰值约 1.4 米), 以前玩家/同学
   站在传球路线中间, 球直接从身上穿过去到接球人手里。
   现在球心进身体 .38 米就被挡下: 沿法向反弹衰减、带一点
   上抛, 落进抢板流程谁近谁捡。球在头顶上方 (y>1.78)
   不挡。返回 [vx,vy,vz,推出后x,推出后z], 没挡住返回 null。 */
function passDeflect(bx,by,bz,px,pz,vx,vz,feetY){
  /* 头高跟脚走 (A270): 跳起来/站台上的人胸口更高, 球从
     脚底下过也不挡; feetY 不传就是地面 */
  var fy=feetY||0;
  if(by>fy+1.78||by<fy)return null;
  var dx=bx-px,dz=bz-pz,d2=dx*dx+dz*dz;
  if(d2>=.38*.38)return null;
  var d=Math.sqrt(d2),nx,nz;
  if(d>.001){nx=dx/d;nz=dz/d}
  else{var sp=Math.hypot(vx,vz)||1;nx=-vx/sp;nz=-vz/sp}
  var vn=vx*nx+vz*nz,rx=vx,rz=vz;
  if(vn<0){rx-=1.55*vn*nx;rz-=1.55*vn*nz}   /* 同 ballPersonBounce 反弹尺 */
  return [rx*.38+nx*.7,1.15,rz*.38+nz*.7,px+nx*.38,pz+nz*.38];
}
/* 运球护球换手 (A263, A260 记的尾巴): 球以前固定在持
   球人右侧 .44 米运, 外人贴到那一侧站住, 球一上一下从
   他腿上/身上穿过去 (整队 .5 米硬底线只认持球人中心,
   球偏出 .49 米正好够到人)。现在外人贴到运球侧 1.15 米
   内, 持球人把球换到另一侧运 (胳膊跟着换), 人贴另一侧
   再换回来; 没人贴不乱换手。fx/fz 持球人朝向, 运球侧
   法向 (fz,-fx) 与球偏移同源。people 是外人 [{x,z}]。 */
function dribbleTarget(cur,hx,hz,fx,fz,people){
  var rx=fz,rz=-fx,best=cur,bd=1.15*1.15;
  for(var i=0;i<(people||[]).length;i++){
    var q=people[i]; if(!q)continue;
    var dx=q.x-hx,dz=q.z-hz,d2=dx*dx+dz*dz;
    if(d2>=bd)continue;
    var side=dx*rx+dz*rz;                  /* 正=贴在右侧 */
    if(side>.18&&cur>0){best=-1;bd=d2}
    else if(side<-.18&&cur<0){best=1;bd=d2}
  }
  return best;
}
function dribbleSideStep(side,target,dt){  /* 换手平滑, 不瞬移 */
  var d=target-side,step=dt*7;
  side+=d>step?step:d<-step?-step:d;
  return side>1?1:side<-1?-1:side;
}
/*__PICKUP_PURE_END__*/
var __PICK_HOOP={x:-83,z:7.58,y:3.05};
var __pickParts=null,__pickKeys=null,__pickMats=[],__pickBall=null,__pickPlayers=[],
    __pick={opacity:0,poss:0,handler:0,phase:"reset",t:0,decideT:3,
      probeT:0,score:[0,0],toasted:false,season:"",windowKey:"",
      ballMode:"held",bx:-83,by:1,bz:15.5,bt:0,bT:1,
      fx:0,fy:0,fz:0,tx2:0,ty2:0,tz2:0,apex:3.6,make:false,
      vx:0,vy:0,vz:0,dribPh:0,lastBounce:0,
      dribSide:1,dribTarget:1,afterMake:false};
(function(){
  var N=6;
  function inst(geo,shadow){
    var m=__stdMat({roughness:.92,transparent:true,opacity:0});
    __pickMats.push(m);
    var im=new THREE.InstancedMesh(geo,m,N);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.frustumCulled=false; im.castShadow=!!shadow; im.visible=false;
    scene.add(im); return im;
  }
  var legGeo=new THREE.BoxGeometry(.15,.88,.17); legGeo.translate(0,-.44,0);
  var armGeo=new THREE.BoxGeometry(.11,.62,.13); armGeo.translate(0,-.31,0);
  __pickParts={
    torso:inst(new THREE.BoxGeometry(.37,.58,.21),true),
    head:inst(new THREE.SphereGeometry(.104,9,7),true),
    hair:inst(new THREE.SphereGeometry(.109,9,6,0,Math.PI*2,0,Math.PI*.55),false),
    legL:inst(legGeo,true), legR:inst(legGeo,true),
    armL:inst(armGeo,false), armR:inst(armGeo,false),
    scarf:inst(new THREE.TorusGeometry(.085,.028,7,14),false)
  };
  /* 两队靠上衣深浅分 (没有校服, 各穿各的): 0队浅色, 1队深色 */
  var tops=[[0xf2f0ea,0xd8d2c4,0x9ec0d8],[0x2c3138,0x35424e,0x5a2e28]];
  var skins=[0xe8bd96,0xdfae82,0xf0c8a4,0xe8bd96,0xdfae82,0xf0c8a4];
  var hairs=[0x1e1a18,0x2c2118,0x141210,0x3a2a1c,0x1e1a18,0x2c2118];
  var col=new THREE.Color();
  for(var i=0;i<N;i++){
    var team=i<3?0:1, top=tops[team][i%3];
    __pickParts.torso.setColorAt(i,col.setHex(top));
    __pickParts.armL.setColorAt(i,col.setHex(top));
    __pickParts.armR.setColorAt(i,col.setHex(top));
    __pickParts.head.setColorAt(i,col.setHex(skins[i]));
    __pickParts.hair.setColorAt(i,col.setHex(hairs[i]));
    __pickParts.scarf.setColorAt(i,col.setHex(
      [0xa03424,0xd8c9a8,0x35486e,0x8a5a6e,0x3c5a3c,0xc96a2e][i]));
    __pickPlayers.push({team:team,x:-83+(i%3-1)*5,z:13+(team?2.5:0),
      hd:Math.PI,phase:i*1.7,spd:0,jump:0,jumpT:9,crouch:0,armUp:0,
      hgt:.95+((i*37)%10)/90,skin:skins[i]});
  }
  __pickKeys=Object.keys(__pickParts);   /* 部件表固定, 键缓存不再每帧 Object.keys (A155) */
  __pickKeys.forEach(function(k){
    if(__pickParts[k].instanceColor)__pickParts[k].instanceColor.needsUpdate=true;
  });
  __pickBall=new THREE.Mesh(new THREE.SphereGeometry(.12,18,14),
    __stdMat({transparent:true,opacity:0,roughness:.65,
      map:canvasTex(256,128,function(c,W,H){
        c.fillStyle="#c96a2e";c.fillRect(0,0,W,H);
        c.strokeStyle="#3a2416";c.lineWidth=4;
        c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();
        for(var j=0;j<4;j++){c.beginPath();c.moveTo(j*64,0);c.lineTo(j*64,H);c.stroke()}
        c.beginPath();c.ellipse(64,H/2,30,60,0,0,7);c.stroke();
        c.beginPath();c.ellipse(192,H/2,30,60,0,0,7);c.stroke();
      })}));
  __pickBall.castShadow=true; __pickBall.visible=false; scene.add(__pickBall);
  __pickMats.push(__pickBall.material);
})();
function __pickSeasonLegs(key){ /* 夏日短裤露腿, 冷季长裤; 只在换季时刷一次颜色 */
  var col=new THREE.Color(), pants=[0x1d2026,0x4a5a72,0x2c3138,0x5a5148,0x35424e,0x22262c];
  __pickPlayers.forEach(function(p,i){
    var c=key==="summer"?p.skin:pants[i];
    __pickParts.legL.setColorAt(i,col.setHex(c));
    __pickParts.legR.setColorAt(i,col.setHex(c));
  });
  if(__pickParts.legL.instanceColor)__pickParts.legL.instanceColor.needsUpdate=true;
  if(__pickParts.legR.instanceColor)__pickParts.legR.instanceColor.needsUpdate=true;
}
function __pickSound(kind,vol){ /* 拍球闷响 / 刷网沙声, 没解锁声音不硬开 */
  if(typeof AC==="undefined"||!AC||AC.state!=="running"||vol<=.002)return;
  try{
    var t=AC.currentTime;
    if(kind==="drib"){
      var o=AC.createOscillator(),g=AC.createGain();
      o.type="sine";
      o.frequency.setValueAtTime(105,t);
      o.frequency.exponentialRampToValueAtTime(58,t+.09);
      g.gain.setValueAtTime(vol,t);
      g.gain.exponentialRampToValueAtTime(.0001,t+.11);
      o.connect(g).connect(audioOut()); o.start(t); o.stop(t+.13);
    }else{ /* swish */
      var len=Math.floor(AC.sampleRate*.22), buf=AC.createBuffer(1,len,AC.sampleRate),
          d=buf.getChannelData(0);
      for(var i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
      var src=AC.createBufferSource(); src.buffer=buf;
      var f=AC.createBiquadFilter(); f.type="bandpass"; f.frequency.value=1900; f.Q.value=.7;
      var g2=AC.createGain(); g2.gain.value=vol;
      src.connect(f).connect(g2).connect(audioOut()); src.start();
    }
  }catch(e){}
}
var __pickDummy=new THREE.Object3D();
var __pickBallTmp={x:0,y:0,z:0};   /* A257 抢板球撞人复用, 不每帧分配 */
function updatePickup(dt){
  if(!__pickParts)return;
  if(typeof ambientActorFrozen==="function"&&
     ambientActorFrozen(typeof mode!=="undefined"?mode:"menu",
       typeof paused!=="undefined"&&paused))return;   /* A587 暂停 3v3 不偷打完 */
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var on=pickupActive(typeof mode!=="undefined"?mode:"menu",
    typeof timeMin!=="undefined"?timeMin:0,wx,
    (typeof snow!=="undefined"&&snow));
  __pick.opacity+=((on?1:0)-__pick.opacity)*Math.min(1,dt*1.3);
  var vis=__pick.opacity>.02;
  __pickMats.forEach(function(m){m.opacity=__pick.opacity});
  __pickKeys.forEach(function(k){__pickParts[k].visible=vis});
  __pickBall.visible=vis;
  if(!vis){__crowdPick.length=0; return}   /* 收场淡完身体圈一并撤 (A239) */
  var H=__PICK_HOOP, P=__pick, ps=__pickPlayers;
  var season=window.__clothSeason||"mild";
  if(season!==P.season){P.season=season;__pickSeasonLegs(season)}
  /* 新的一局 (午饭间/晚饭间各开一次): 比分清零, 站位重置 */
  var wk=on?(timeMin<900?"lunch":"dinner"):"";
  if(wk&&wk!==P.windowKey){
    P.windowKey=wk; P.score=[0,0]; P.poss=0; P.handler=0; P.afterMake=false;
    P.phase="reset"; P.t=0; P.ballMode="held";
    ps.forEach(function(p,i){p.x=-83+(i%3-1)*5;p.z=13+(p.team?2.5:0);p.jumpT=9});
  }
  if(!wk)P.windowKey="";
  var px=(typeof player!=="undefined")?player.position.x:999,
      pz=(typeof player!=="undefined")?player.position.z:999;
  var dPlayer=Math.hypot(px+83,pz-13);
  var volNear=Math.max(0,1-dPlayer/34);
  if(on&&!P.toasted&&dPlayer<30&&typeof mode!=="undefined"&&mode!=="menu"){
    P.toasted=true;
    if(typeof toast==="function")
      toast("半场 3v3 打上了","午饭间和晚饭间，中间场北半场总有一局：运球、传球、突破、跳投，投丢了抢板，进球换发。站场边看一会儿，拍球声都听得见。");
  }
  function mates(){return ps.filter(function(p,i){return p.team===P.poss&&i!==P.handler})}
  function defenders(){return ps.filter(function(p){return p.team!==P.poss})}
  /* 进球球砸篮下人弹开后 (A262): 球谁捡到都行, 但球权
     还是防守队的——捡球的是进攻队也把球交给离球最近的
     防守队员回弧顶换发, 不白送一次进攻。 */
  function reboundHandler(grabber){
    if(!P.afterMake)return grabber;
    var nd=null,ndd=1e9;
    ps.forEach(function(p){
      if(p.team===P.poss)return;
      var d=Math.hypot(p.x-P.bx,p.z-P.bz);
      if(d<ndd){ndd=d;nd=p}
    });
    return nd||grabber;
  }
  function moveTo(p,tx,tz,maxSpd){
    var c=clampCourt(tx,tz); tx=c[0]; tz=c[1];
    var dx=tx-p.x,dz=tz-p.z,dd=Math.hypot(dx,dz);
    var want=Math.min(maxSpd,dd*2.2);
    p.spd+=(want-p.spd)*Math.min(1,dt*7);
    if(dd>.05){
      var step=Math.min(dd,p.spd*dt);
      p.x+=dx/dd*step; p.z+=dz/dd*step;
      var wantHd=Math.atan2(dx,dz);
      var dh=((wantHd-p.hd+Math.PI*3)%(Math.PI*2))-Math.PI;
      p.hd+=Math.max(-dt*6,Math.min(dt*6,dh));
    }
    p.phase+=p.spd*dt*2.35;
    return dd;
  }
  function faceHoop(p){
    var wantHd=Math.atan2(H.x-p.x,H.z-p.z);
    var dh=((wantHd-p.hd+Math.PI*3)%(Math.PI*2))-Math.PI;
    p.hd+=Math.max(-dt*6,Math.min(dt*6,dh));
  }
  var handler=ps[P.handler];
  /* 无球站位: 进攻两翼拉开, 防守贴在人和筐之间 */
  var spots=[[-89.2,11.8],[-76.8,11.8]];
  var ms=mates(), ds=defenders();
  function offBall(){
    ms.forEach(function(p,i){
      var s=spots[i%2];
      var jx=Math.sin(elapsed*.5+i*2.4)*.7, jz=Math.cos(elapsed*.4+i*1.9)*.5;
      moveTo(p,s[0]+jx,s[1]+jz,2.6); faceHoop(p);
      p.crouch+=((.06)-p.crouch)*Math.min(1,dt*6);
    });
    var men=[handler].concat(ms);
    ds.forEach(function(p,i){
      var man=men[i%3];
      var s=defendSpot(man.x,man.z,H.x,H.z,i===0?.16:.24);
      moveTo(p,s[0],s[1],3.4);
      var wantHd=Math.atan2(man.x-p.x,man.z-p.z);
      var dh=((wantHd-p.hd+Math.PI*3)%(Math.PI*2))-Math.PI;
      p.hd+=Math.max(-dt*7,Math.min(dt*7,dh));
      p.crouch+=((.15)-p.crouch)*Math.min(1,dt*6);
    });
    handler.crouch+=((.08)-handler.crouch)*Math.min(1,dt*6);
  }
  P.t+=dt;
  if(P.phase==="reset"){ /* 进球换发/抢板后: 持球人运到弧顶, 其余落位 */
    P.ballMode="held";
    var dd=moveTo(handler,-83,15.6,3.2); faceHoop(handler);
    offBall();
    if(dd<.6||P.t>2.6){P.phase="dribble";P.t=0;P.decideT=2.4+Math.random()*2.4;P.probeT=0}
  }else if(P.phase==="dribble"){
    P.ballMode="held";
    P.probeT-=dt;
    if(P.probeT<=0){ /* 探步: 弧顶左右晃, 偶尔压一步向里 */
      P.probeT=1.1+Math.random()*1.3;
      P.probeX=-83+(Math.random()*7-3.5);
      P.probeZ=13.2+Math.random()*2.6;
    }
    moveTo(handler,P.probeX||-83,P.probeZ||15,2.5); faceHoop(handler);
    offBall();
    P.decideT-=dt;
    if(P.decideT<=0){
      var distH=Math.hypot(handler.x-H.x,handler.z-H.z);
      var dec=pickupDecision(Math.random());
      if(distH<3.6&&dec==="drive")dec="shoot";
      if(dec==="pass"){
        var recv=ms[Math.floor(Math.random()*ms.length)];
        P.phase="pass"; P.t=0; P.ballMode="fly";
        P.fx=P.bx; P.fy=P.by; P.fz=P.bz;
        P.tx2=recv.x; P.ty2=1.25; P.tz2=recv.z; P.apex=1.9;
        P.bT=.42; P.recv=ps.indexOf(recv);
      }else if(dec==="drive"){
        P.phase="drive"; P.t=0;
      }else{
        P.phase="shoot"; P.t=0; handler.jumpT=0;
        P.make=Math.random()<shotMakeProb(distH);
      }
    }
  }else if(P.phase==="drive"){ /* 突破: 压低重心往篮下冲, 到近处出手或分球 */
    P.ballMode="held";
    var side=handler.x<-83?1:-1;
    moveTo(handler,H.x+side*1.1,H.z+2.1,4.6); faceHoop(handler);
    handler.crouch+=((.2)-handler.crouch)*Math.min(1,dt*8);
    offBall();
    var distD=Math.hypot(handler.x-H.x,handler.z-H.z);
    if(distD<2.6||P.t>1.6){
      if(Math.random()<.3){ /* 突分 */
        var recv2=ms[Math.floor(Math.random()*ms.length)];
        P.phase="pass"; P.t=0; P.ballMode="fly";
        P.fx=P.bx; P.fy=P.by; P.fz=P.bz;
        P.tx2=recv2.x; P.ty2=1.25; P.tz2=recv2.z; P.apex=1.9;
        P.bT=.4; P.recv=ps.indexOf(recv2);
      }else{
        P.phase="shoot"; P.t=0; handler.jumpT=0;
        P.make=Math.random()<shotMakeProb(distD);
      }
    }
  }else if(P.phase==="pass"){
    offBall();
    var rp=ps[P.recv];
    moveTo(rp,P.tx2,P.tz2,2.2); faceHoop(rp);
    moveTo(handler,handler.x,handler.z,1); faceHoop(handler);
    if(P.t>=P.bT){
      P.handler=P.recv; P.phase="dribble"; P.t=0;
      P.decideT=1.8+Math.random()*2.6; P.probeT=0; P.ballMode="held";
    }
  }else if(P.phase==="shoot"){
    offBall();
    moveTo(handler,handler.x,handler.z,.6); faceHoop(handler);
    if(P.t>=.26&&P.ballMode==="held"){ /* 起跳到最高点出手 */
      P.ballMode="fly"; P.bt=0;
      var distS=Math.hypot(handler.x-H.x,handler.z-H.z);
      P.fx=handler.x; P.fy=1.95; P.fz=handler.z;
      if(P.make){P.tx2=H.x;P.ty2=H.y;P.tz2=H.z}
      else{ /* 砸筐边: 落点偏出筐口 */
        var a=Math.random()*Math.PI*2;
        P.tx2=H.x+Math.cos(a)*.26; P.ty2=H.y+.02; P.tz2=H.z+Math.sin(a)*.26;
      }
      P.apex=Math.max(3.6,H.y+distS*.16);
      P.bT=Math.max(.75,Math.min(1.25,.68+distS*.05));
    }
    if(P.ballMode==="fly"&&P.bt>=P.bT){
      if(P.make){
        P.score[P.poss]++;
        P.ballMode="drop"; P.bt=0;
        __pickSound("swish",.10*volNear);
        var hoop=(window.__hoops||[]).filter(function(h){
          return Math.abs(h.x-H.x)<.1&&Math.abs(h.z-H.z)<.1})[0];
        if(hoop&&hoop.net){hoop.net.userData.swayT=0;
          hoop.net.userData.swayDx=0; hoop.net.userData.swayDz=1}
      }else{
        P.ballMode="phys";
        P.vx=(P.tx2-H.x)*3.2+(Math.random()-.5)*1.4;
        P.vz=(P.tz2-H.z)*3.2+1.1; P.vy=1.6;
        if(typeof ballClang==="function"&&volNear>.25)ballClang();
        P.phase="rebound"; P.t=0;
        ps.forEach(function(p){ /* 篮下的人起跳抢板 */
          if(Math.hypot(p.x-H.x,p.z-H.z)<4.6)p.jumpT=0;
        });
      }
    }
    if(P.ballMode==="drop"&&P.bt>.45){ /* 进球换发: 防守队拿球回弧顶 */
      var nd=ds[0],ndd=1e9;
      ds.forEach(function(p){var d=Math.hypot(p.x-H.x,p.z-H.z);
        if(d<ndd){ndd=d;nd=p}});
      P.poss=nd.team; P.handler=ps.indexOf(nd);
      P.phase="reset"; P.t=0; P.ballMode="held";
    }
  }else if(P.phase==="rebound"){
    /* 球弹开, 近处三个人扑过去, 先到先得 */
    var sorted=ps.slice().sort(function(a,b){
      return Math.hypot(a.x-P.bx,a.z-P.bz)-Math.hypot(b.x-P.bx,b.z-P.bz)});
    sorted.forEach(function(p,i){
      if(i<3)moveTo(p,P.bx,P.bz,4.2);
      else{var s=spots[i%2];moveTo(p,s[0],s[1]+2.5,2.4);faceHoop(p)}
      p.crouch+=((.08)-p.crouch)*Math.min(1,dt*6);
    });
    var grabber=sorted[0];
    if(P.by<1.35&&Math.hypot(grabber.x-P.bx,grabber.z-P.bz)<.85){
      var _rh=reboundHandler(grabber);
      P.poss=_rh.team; P.handler=ps.indexOf(_rh); P.afterMake=false;
      P.phase="reset"; P.t=0; P.ballMode="held";
    }else if(P.t>3.2){ /* 球滚远了, 最近的人捡回来 */
      var _rh2=reboundHandler(grabber);
      P.poss=_rh2.team; P.handler=ps.indexOf(_rh2); P.afterMake=false;
      P.phase="reset"; P.t=0; P.ballMode="held";
    }
  }
  /* 球的位置 */
  if(P.ballMode==="held"){
    P.dribPh+=dt*5.4;
    var bounce=Math.abs(Math.sin(P.dribPh));
    var bIdx=Math.floor(P.dribPh/Math.PI);
    if(bIdx!==P.lastBounce){P.lastBounce=bIdx;
      __pickSound("drib",.14*volNear); P._dribBounce=true}
    var fx2=Math.sin(handler.hd),fz2=Math.cos(handler.hd);
    var rx2=fz2,rz2=-fx2;
    /* 外人贴运球侧就换手护球 (A263): 球换到另一侧运,
       换手途中从身前交叉过去 (前 bulge), 不穿持球人。 */
    var _outs=[];
    if(!indoor&&!flying&&player.position.y<=1.1)_outs.push(player.position);
    if(typeof __crowdPeople==="function"){
      var _cp2=__crowdPeople();
      for(var _oj=0;_oj<_cp2.length;_oj++){
        var _og=_cp2[_oj];
        if(_og.visible&&_og.position.y<=1.1&&
           Math.abs(_og.position.x-handler.x)<1.4&&
           Math.abs(_og.position.z-handler.z)<1.4)_outs.push(_og.position);
      }
    }
    P.dribTarget=dribbleTarget(P.dribTarget,handler.x,handler.z,fx2,fz2,_outs);
    P.dribSide=dribbleSideStep(P.dribSide,P.dribTarget,dt);
    var _cross=1-Math.abs(P.dribSide);
    P.bx=handler.x+rx2*.44*P.dribSide+fx2*(.22+.3*_cross);
    P.bz=handler.z+rz2*.44*P.dribSide+fz2*(.22+.3*_cross);
    P.by=.12+.72*bounce;
    /* 雨后球场还没干, 运球拍进水洼溅一圈 (A311): 3v3 雨天
       不开打, 只有雨停地面湿着时才有这一幕 */
    if(P._dribBounce){P._dribBounce=false;
      var _dw=(typeof groundWetAt==="function")?groundWetAt(P.bx,P.bz,0):null;
      if(_dw==="puddle"){
        if(typeof spawnRipple==="function")
          spawnRipple(P.bx,.1,P.bz,.34,1.15);
        if(typeof stepSound==="function")
          stepSound("puddle",.45*volNear,0);
      }
      /* 运球带水 (A342): 拍进水洼球面全湿, 运到干地面每拍
         落一个湿印、一个比一个淡; 以前只有拍进洼那一下溅圈,
         球一离开洼就像擦干了 */
      if(typeof ballWetStep==="function"&&typeof wetPrints!=="undefined"){
        var _bw3=ballWetStep(P._ballWet||0,_dw||"court"); P._ballWet=_bw3[0];
        if(_bw3[1]>0)
          wetPrints.add(P.bx,P.bz,handler.hd,0,1.7,0,_bw3[1],.85);
      }}
  }else if(P.ballMode==="fly"){
    P.bt+=dt;
    var u=Math.min(1,P.bt/P.bT);
    var pt=arcPoint(P.fx,P.fy,P.fz,P.tx2,P.ty2,P.tz2,P.apex,u);
    P.bx=pt[0]; P.by=pt[1]; P.bz=pt[2];
    /* 传球被站路线中间的外人挡下 (A258): 只认玩家+同学,
       六名球员的站位是打法的一部分不挡; 刚出手 (u<.08)
       球还在持球人手边、快到手 (u>.97) 是接球人的球,
       这两头不挡。挡下就转物理段进抢板, 谁近谁捡。 */
    if(P.phase==="pass"&&u>.08&&u<.97){
      var _pvx=(P.tx2-P.fx)/P.bT,_pvz=(P.tz2-P.fz)/P.bT,_hit=null;
      if(!indoor&&!flying&&player.position.y<=1.1)
        _hit=passDeflect(P.bx,P.by,P.bz,
          player.position.x,player.position.z,_pvx,_pvz,
          player.position.y);
      if(!_hit&&typeof __crowdPeople==="function"){
        var _pp=__crowdPeople();
        for(var _pj=0;_pj<_pp.length&&!_hit;_pj++){
          var _pg=_pp[_pj];
          if(!_pg.visible||_pg.position.y>1.1)continue;
          if(Math.abs(_pg.position.x-P.bx)>.6||
             Math.abs(_pg.position.z-P.bz)>.6)continue;
          _hit=passDeflect(P.bx,P.by,P.bz,
            _pg.position.x,_pg.position.z,_pvx,_pvz,_pg.position.y);
        }
      }
      if(_hit){
        P.vx=_hit[0]; P.vy=_hit[1]; P.vz=_hit[2];
        P.bx=_hit[3]; P.bz=_hit[4];
        P.ballMode="phys"; P.phase="rebound"; P.t=0;
        __pickSound("drib",.12*volNear);
      }
    }
  }else if(P.ballMode==="drop"){
    P.bt+=dt;
    var du=Math.min(1,P.bt/.45);
    P.bx=H.x; P.bz=H.z+.06*du; P.by=H.y-(H.y-.4)*du*du;
    /* 进球球砸篮下的人弹开 (A262): 以前穿网段整段穿人,
       防守队员/站篮下的玩家被球从头顶穿到脚边。弹开转
       抢板流程, 球权仍归防守队 (afterMake)。 */
    if(P.by<2.45&&typeof dropDeflect==="function"){   /* 跳起头 2.34 (A270) */
      var _dPeople=ps.slice();
      if(!indoor&&!flying&&player.position.y<=1.1)
        _dPeople.push(player.position);
      if(typeof __crowdPeople==="function"){
        var _dp=__crowdPeople();
        for(var _dj=0;_dj<_dp.length;_dj++){
          var _dg=_dp[_dj];
          if(_dg.visible&&_dg.position.y<=1.1&&
             Math.abs(_dg.position.x-P.bx)<2&&
             Math.abs(_dg.position.z-P.bz)<2)_dPeople.push(_dg.position);
        }
      }
      var _dd2=dropDeflect(P.bx,P.by,P.bz,_dPeople,0,1);
      if(_dd2){
        P.vx=_dd2[0]; P.vz=_dd2[1]; P.vy=-.5;
        P.ballMode="phys"; P.phase="rebound"; P.t=0; P.afterMake=true;
        __pickSound("drib",.1*volNear);
      }
    }
  }else if(P.ballMode==="phys"){
    P.vy-=13.5*dt;
    P.bx+=P.vx*dt; P.by+=P.vy*dt; P.bz+=P.vz*dt;
    if(P.by<=.12){
      P.by=.12;
      if(Math.abs(P.vy)>1.1){
        __pickSound("drib",Math.min(.16,.05+Math.abs(P.vy)*.02)*volNear);
        /* 抢板球砸进水洼 (A311), 同运球一把尺 */
        if(typeof groundWetAt==="function"&&
           groundWetAt(P.bx,P.bz,0)==="puddle"){
          if(typeof spawnRipple==="function")
            spawnRipple(P.bx,.1,P.bz,.4,1.2);
          if(typeof stepSound==="function")
            stepSound("puddle",.55*volNear,0);
        }
        P.vy=-P.vy*.62; P.vx*=.78; P.vz*=.78;
      }else{P.vy=0;var fr=Math.exp(-dt*1.7);P.vx*=fr;P.vz*=fr}
    }
    var cc=clampCourt(P.bx,P.bz); P.bx=cc[0]; P.bz=cc[1];
    /* 抢板球撞人反弹 (A257): 以前物理段只有重力弹跳+钳
       球场, 砸筐弹开的球从站场里的玩家/同学/六名球员
       腿上穿过去。复用玩家投篮同一把尺 ballPersonBounce
       (.36 米圆、整个人含跳起头高 A270), 抢板人 .85 米就把球捡走,
       撞腿只发生在没捡到的球上。 */
    if(typeof ballPersonBounce==="function"){
      __pickBallTmp.x=P.bx; __pickBallTmp.y=P.by; __pickBallTmp.z=P.bz;
      var _bPeople=ps.slice();
      if(!indoor&&!flying&&player.position.y<=1.1)
        _bPeople.push(player.position);
      if(typeof __crowdPeople==="function"){
        var _bp2=__crowdPeople();
        for(var _bj=0;_bj<_bp2.length;_bj++){
          var _bg=_bp2[_bj];
          if(_bg.visible&&_bg.position.y<=1.1&&
             Math.abs(_bg.position.x-P.bx)<2&&
             Math.abs(_bg.position.z-P.bz)<2)_bPeople.push(_bg.position);
        }
      }
      if(ballPersonBounce(__pickBallTmp,P,_bPeople)){
        P.bx=__pickBallTmp.x; P.bz=__pickBallTmp.z;
        var cc2=clampCourt(P.bx,P.bz); P.bx=cc2[0]; P.bz=cc2[1];
        if(Math.hypot(P.vx,P.vz)>.8)__pickSound("drib",.1*volNear);
      }
    }
  }
  __pickBall.position.set(P.bx,P.by,P.bz);
  __pickBall.rotation.x+=dt*3;
  /* 整队实体 (A239): 六个人被玩家挤到软退让 (同 npcReact 的
     0.95 米舒适圈, 步速封顶不瞬移, 退让不退出半场), 再登记
     身体圈由 tick 在玩家移动完硬推出。收场淡出中 (on=0) 人
     已经是影子, 撤圈不推人。 */
  if(on){
    __crowdPick.length=6;
    var _pNear=!paused&&!indoor&&!flying&&player.position.y<=1.1;
    var _people=__crowdPeople();   /* 同学走过球场同样退让 (A240), 不只认玩家 */
    for(var _ci=0;_ci<ps.length;_ci++){
      var _cp=ps[_ci];
      if(_pNear){
        var _cdx=_cp.x-px,_cdz=_cp.z-pz,_cd=Math.hypot(_cdx,_cdz);
        if(_cd>.01&&_cd<.95){
          var _back=Math.min(npcSepPush(_cd,0,dt),dt*2.4);
          _cp.x+=_cdx/_cd*_back; _cp.z+=_cdz/_cd*_back;
          var _cc2=clampCourt(_cp.x,_cp.z); _cp.x=_cc2[0]; _cp.z=_cc2[1];
        }
      }
      for(var _pi=0;_pi<_people.length;_pi++){
        var _g=_people[_pi];
        if(!_g.visible||_g.position.y>1.1)continue;
        var _gdx=_cp.x-_g.position.x,_gdz=_cp.z-_g.position.z;
        if(_gdx>.95||_gdx<-.95||_gdz>.95||_gdz<-.95)continue;
        var _gd=Math.hypot(_gdx,_gdz);
        if(_gd>.01&&_gd<.95){
          var _gback=Math.min(npcSepPush(_gd,0,dt),dt*2.4);
          _cp.x+=_gdx/_gd*_gback; _cp.z+=_gdz/_gd*_gback;
          var _cc3=clampCourt(_cp.x,_cp.z); _cp.x=_cc3[0]; _cp.z=_cc3[1];
        }
      }
      __crowdSet(__crowdPick,_ci,_cp.x,_cp.z,.5,Math.sin(_cp.hd),
        Math.cos(_cp.hd),_cp.jumpY||0);   /* 抢板跳高进身体圈 (A270) */
    }
  }else __crowdPick.length=0;
  /* 写实例矩阵 (照跑操方阵: 部件偏移 + 步态摆动) */
  var d=__pickDummy;
  var bulk=season==="winter"?[1.16,1.02,1.30]:season==="cold"?[1.08,1,1.15]:[1,1,1];
  var armBulk=season==="winter"?[1.32,1,1.32]:season==="cold"?[1.16,1,1.16]:[1,1,1];
  ps.forEach(function(p,i){
    if(p.jumpT<.62)p.jumpT+=dt;
    var jumpY=p.jumpT<.62?Math.sin(p.jumpT/.62*Math.PI)*.42:0;
    p.jumpY=jumpY;   /* 球认人头高用 (A270), 差一帧无妨 */
    var sw=Math.sin(p.phase)*Math.min(1,p.spd/2.6);
    var bob=Math.abs(Math.cos(p.phase))*.045*Math.min(1,p.spd/2.6);
    var baseY=bob+jumpY-p.crouch*.55;
    var rx3=Math.cos(p.hd),rz3=-Math.sin(p.hd); /* 右手边方向 */
    var isHandler=i===P.handler&&(P.phase==="dribble"||P.phase==="drive"||P.phase==="reset");
    var shooting=i===P.handler&&P.phase==="shoot"&&P.t<.7;
    var defending=p.team!==P.poss;
    function put(mesh,ox,oy,rx4,rz4,sc){
      d.position.set(p.x+rx3*ox,oy+baseY,p.z+rz3*ox);
      d.rotation.set(rx4||0,p.hd,rz4||0,"YXZ");
      if(sc)d.scale.set(sc[0]*p.hgt,sc[1]*p.hgt,sc[2]*p.hgt);
      else d.scale.set(p.hgt,p.hgt,p.hgt);
      d.updateMatrix(); mesh.setMatrixAt(i,d.matrix);
    }
    put(__pickParts.torso,0,1.18,.12+p.crouch*.5,0,bulk);
    put(__pickParts.head,0,1.62,.05,0,[.8,1.1,.93]);
    put(__pickParts.hair,0,1.63,.05,0,[.82,1.06,.96]);
    put(__pickParts.scarf,0,1.50,1.35,0,
      ((season==="winter"||season==="cold")&&i%2===0)?[1,.8,1]:[.001,.001,.001]);
    var legSw=defending&&p.spd<1.6?sw*.3:sw*.72;
    put(__pickParts.legL,-.10,.90-p.crouch*.4,legSw,defending?.14:0);
    put(__pickParts.legR,.10,.90-p.crouch*.4,-legSw,defending?-.14:0);
    /* 手臂: 持球右手拍球 / 投篮双手上举 / 防守张开 / 其余跑动摆臂 */
    var armLx=-sw*.8,armRx=sw*.8,armLz=.08,armRz=-.08;
    if(isHandler){   /* 运球臂跟护球换手走 (A263): 球在哪侧哪只手拍 */
      var _dw=(P.dribSide+1)/2,_drib=-.55+Math.sin(P.dribPh)*.5;
      armRx=_drib*_dw+(-.3)*(1-_dw); armRz=-.35*_dw+.08*(1-_dw);
      armLx=_drib*(1-_dw)+(-.3)*_dw; armLz=.35*(1-_dw)+.08*_dw;
    }
    else if(shooting){armRx=2.9;armLx=2.55;armRz=-.15;armLz=.15}
    else if(defending){armLz=1.05;armRz=-1.05;armLx=-.25;armRx=-.25}
    else if(P.phase==="rebound"&&jumpY>.05){armRx=2.8;armLx=2.8}
    put(__pickParts.armL,-.25,1.43-p.crouch*.45,armLx,armLz,armBulk);
    put(__pickParts.armR,.25,1.43-p.crouch*.45,armRx,armRz,armBulk);
  });
  __pickKeys.forEach(function(k){
    __pickParts[k].instanceMatrix.needsUpdate=true;
  });
}
