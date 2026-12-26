/* 重生之我在新郑二中上高三 · 05a-walkin-rooms.js
   步行进入/门后真房间带/导航网格 navmesh/校准
   2026-12-23 拆多文件: 与 index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
"use strict";
/* ============ 真实步行进入: 推门 → 走廊 → 楼梯逐层 → 推门进房间 ============
   正常模式禁止按钮/点门瞬移; 门洞遮挡时按需加载, 玩家步行连续通过。
   地图传送只在自由模式保留。 */
var buildingG=new THREE.Group(); buildingG.position.set(IN.x,0,IN.z); buildingG.visible=false; scene.add(buildingG);
/*__roomBandPureStart*/
/* 房间带按层剔除 (A160): 门后房间带 (走廊北墙以北) 的课桌/人物/
   黑板/隔墙以前整栋楼每层都画, 人在三楼, 一楼教室的桌椅隔着两层
   楼板也逐实例送 GPU。房间内景只可能从本层走廊窗/门看见, 爬楼梯
   在两层之间时上下两层都可能瞥见, 所以只画玩家高度所在的层带
   (正好在层面上只画一层, 爬梯中画相邻两层)。房间楼板例外: 它
   同时是上一层的天花, 多留一层。走廊/栏板/柱子不分带照旧全画
   (院落里抬头看得见整面走廊, 不能藏)。 */
function roomBandOf(y,floorH){return Math.max(0,Math.floor(y/floorH))}
function roomBandVisible(band,playerY,floorH,isSlab){
  var lo=Math.floor(playerY/floorH), hi=Math.ceil(playerY/floorH);
  return band>=lo&&band<=hi+(isSlab?1:0);
}
/*__roomBandPureEnd*/
var bState=null, bWalkers=[], bFans=[], fanIm=null, fanDiscIm=null;
var fanSpin={ang:0,spd:0};
/* 吊扇转速按季节: 夏日全速、春秋慢转、冬天停 (与扇风/蝉鸣同一套季节判定) */
function fanTargetSpeed(seasonG){return seasonG==="summer"?14:seasonG==="winter"?0:5}
function buildFanMeshes(g){
  fanIm=null; fanDiscIm=null;
  if(!bFans.length)return;
  var bladeGeo=new THREE.BoxGeometry(1.15,.03,.24);
  bladeGeo.translate(.68,0,0); bladeGeo.rotateX(.32);   /* 扇叶带倾角 */
  fanIm=new THREE.InstancedMesh(bladeGeo,mat(0xd8dce0,.5),bFans.length*3);
  fanIm.castShadow=false; fanIm.frustumCulled=false; g.add(fanIm);
  var discGeo=new THREE.CircleGeometry(1.3,24); discGeo.rotateX(-Math.PI/2);
  fanDiscIm=new THREE.InstancedMesh(discGeo,new THREE.MeshBasicMaterial({
    color:0xe8ecef,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide}),bFans.length);
  fanDiscIm.frustumCulled=false; g.add(fanDiscIm);
  var m=new THREE.Matrix4();
  bFans.forEach(function(f,i){m.makeTranslation(f.x,f.y,f.z);fanDiscIm.setMatrixAt(i,m)});
  fanDiscIm.instanceMatrix.needsUpdate=true;
  updateFans(0,true);
}
function updateFans(dt,force){
  if(!fanIm||!bFans.length)return;
  var se=(typeof currentSeason==="function")?currentSeason():null;
  var seasonG=se?se.g:["winter","winter","spring","spring","spring","summer",
    "summer","summer","autumn","autumn","autumn","winter"][new Date().getMonth()];
  var target=fanTargetSpeed(seasonG);
  fanSpin.spd+=(target-fanSpin.spd)*Math.min(1,dt*.8);   /* 开关机有惯性, 不是瞬间到速 */
  if(!force&&fanSpin.spd<.02&&target===0)return;          /* 冬天停稳了就不逐帧写矩阵 */
  fanSpin.ang=(fanSpin.ang+fanSpin.spd*dt)%(Math.PI*2);
  var m=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(),
      v=new THREE.Vector3(), s=new THREE.Vector3(1,1,1);
  bFans.forEach(function(f,i){
    for(var k=0;k<3;k++){
      e.set(0,fanSpin.ang+f.seed+k*Math.PI*2/3,0); q.setFromEuler(e);
      v.set(f.x,f.y,f.z); m.compose(v,q,s);
      fanIm.setMatrixAt(i*3+k,m);
    }
  });
  fanIm.instanceMatrix.needsUpdate=true;
  if(fanDiscIm)fanDiscIm.material.opacity=Math.min(.15,fanSpin.spd/14*.15);
}
var bLight=new THREE.PointLight(0xfff0d8,0,36,1.6); scene.add(bLight);
var FLOOR_H=3.7;
function clearBuilding(){
  for(var i=buildingG.children.length-1;i>=0;i--){
    var c=buildingG.children[i]; buildingG.remove(c);
    disposeObjectTree(c);   /* 同 clearInterior (A220): 扇叶实例/走廊人物一并释放 */
  }
  bWalkers=[]; bFans=[]; fanIm=null; fanDiscIm=null;
}
function buildingRooms(b,fl){
  var r=fl.rooms.filter(function(x){return x.type!=="corridor"});
  if(b.id!=="guard"&&b.id!=="bath"&&!TEACH_LINKS[b.id])r=r.concat([{n:"卫生间",type:"wc"}]);   /* 教学楼厕所在西侧连廊 */
  return r;
}

/* 医务室仅存疑搜索画面, 无新校区标志, 已删; 一楼按值班办公室中性处理 */
function buildWC(room){
  var w=8.5,d=6,g=interiorG;
  roomShell(w,d,{plate:room.n,floor:"dorm",low:0xbfd2d8,wall:0xe8f0f2,windows:false});
  /* 墙面瓷砖 */
  var tiles=new THREE.Mesh(new THREE.PlaneGeometry(w,2.2),__stdMat({
    map:inTex("wctile",256,256,function(c,W,H){
      c.fillStyle="#dfe9ec";c.fillRect(0,0,W,H);
      c.strokeStyle="rgba(130,150,160,.8)";c.lineWidth=2.4;
      for(var i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,H);c.stroke();
        c.beginPath();c.moveTo(0,i*64);c.lineTo(W,i*64);c.stroke()}
      c.fillStyle="rgba(255,255,255,.45)";
      for(var q=0;q<16;q++)c.fillRect((q%4)*64+8,Math.floor(q/4)*64+8,20,48);
    },6,2),roughness:.18}));
  tiles.position.set(0,1.1,-d/2+.16); g.add(tiles);
  /* 白瓷砖台阶地面 (寝室厕所照: 蹲位区抬高一级) */
  box(w-.6,.18,2.3,mat(0xe4e8e6,.25),0,.09,-d/2+1.25,g);
  col(0,-d/2+1.25,w-.6,2.3,.18);   /* 蹲位台阶可踩 (A281): 厕所整间以前零碰撞 */
  box(w-.6,.07,.3,mat(0xc9d2d2,.3),0,.035,-d/2+2.55,g);
  for(var i=0;i<5;i++){                                   /* 蓝色隔断门一排 */
    var x=-3.2+i*1.55;
    box(.07,1.95,1.7,mat(0x2c5a8a,.45),x-.72,1.2,-d/2+1.0,g);
    if(i===4)box(.07,1.95,1.7,mat(0x2c5a8a,.45),x+.72,1.2,-d/2+1.0,g);
    box(.09,.09,.09,mat(0xc9ced4,.3),x-.72,2.22,-d/2+1.82,g);
    var door=box(1.3,1.8,.06,mat(0x35689e,.42),x+(i%2?.3:0),1.14,-d/2+1.86,g);
    if(i%2)door.rotation.y=.6;
    box(.2,.05,.05,mat(0xc9ced4,.3),x+.48,1.2,-d/2+1.92,g).castShadow=false;
    box(.5,.1,.62,mat(0xf4f6f6,.2),x,.22,-d/2+.7,g);      /* 白瓷蹲便 */
    box(.44,.5,.16,mat(0xe8eeee,.3),x,.85,-d/2+.28,g);    /* 水箱 */
    box(.05,.5,.05,mat(0xc9ced4,.3),x,.45,-d/2+.34,g);
    col(x-.72,-d/2+1.0,.16,1.7);   /* 隔断板实体 (A281) */
    if(i===4)col(x+.72,-d/2+1.0,.16,1.7);
    if(!(i%2))col(x,-d/2+1.86,1.35,.18);   /* 关着的隔断门挡人 (A281) */
    else col(x+.45,-d/2+1.86,.8,.7);   /* 半开门扇本身也挡人 (A282): 斜着的门扇
       用偏东的盒子近似, 西侧留 .77 米缝照常侧身进隔间, 不再从门扇上穿过去 */
  }
  if(room.gender==="f"){ /* 女厕: 侧墙也是蓝隔断间, 没有小便池 */
    for(var fs=0;fs<3;fs++){
      var fz=-1.2+fs*1.55;
      box(1.6,1.95,.07,mat(0x2c5a8a,.45),w/2-.85,1.2,fz-.72,g);
      var fd=box(.06,1.8,1.3,mat(0x35689e,.42),w/2-1.62,1.14,fz+(fs%2?.25:0),g);
      if(fs%2)fd.rotation.y=.55;
      box(.62,.1,.5,mat(0xf4f6f6,.2),w/2-.55,.22,fz,g);
      box(.16,.5,.44,mat(0xe8eeee,.3),w/2-.2,.85,fz,g);
      col(w/2-.85,fz-.72,1.6,.16);   /* 女厕侧隔断实体 (A281) */
      if(!(fs%2))col(w/2-1.62,fz,.18,1.35);
      else col(w/2-1.62,fz+.45,.7,.8);   /* 女厕半开门扇实体 (A282), 南侧留缝进 */
    }
  }
  /* 白色小便池一排 (男厕侧墙) */
  for(var u=0;room.gender!=="f"&&u<4;u++){
    var uz=-.6+u*1.05;
    var ur=new THREE.Mesh(new THREE.CylinderGeometry(.24,.15,.72,12,1,false,0,Math.PI),
      mat(0xf6f8f8,.18));
    ur.rotation.y=Math.PI/2; ur.position.set(w/2-.32,.72,uz); g.add(ur);
    box(.12,.3,.5,mat(0xe8eeee,.3),w/2-.18,1.18,uz,g);
    box(.05,.3,.05,mat(0xc9ced4,.25),w/2-.24,1.42,uz,g);
  }
  if(room.gender!=="f")col(w/2-.35,.98,.55,3.75);   /* 小便池一排实体 (A281) */
  box(3.6,.88,.66,mat(0xdde2e4,.3),1.8,.44,d/2-.6,g);     /* 洗手台 */
  col(1.8,d/2-.6,3.7,.75);   /* 洗手台实体 (A281) */
  for(var t=0;t<4;t++){
    var bx=.5+t*.9;
    var basin=new THREE.Mesh(new THREE.CylinderGeometry(.26,.2,.14,16),mat(0xf8fafa,.2));
    basin.position.set(bx,.92,d/2-.6); g.add(basin);
    box(.06,.34,.06,mat(0xc9ced4,.22),bx,1.08,d/2-.86,g);
    box(.06,.06,.3,mat(0xc9ced4,.22),bx,1.24,d/2-.72,g);
  }
  var mirror=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.0),
    __stdMat({color:0xbdd0de,roughness:.06,metalness:.7}));
  mirror.position.set(1.8,1.95,d/2-.16); mirror.rotation.y=Math.PI; g.add(mirror);
  actS(1.8,d/2-1.6,2.0,"洗把脸",function(){ /* A604 洗脸领睡眠心情认现场 */
    var _g=smallGain("wash@"+room.n);
    if(_g){stats.sleep=Math.min(100,stats.sleep+5);
      stats.mood=Math.min(100,stats.mood+3);}
    renderStats();
    toast("凉水洗脸","课间十分钟的清醒秘籍。镜子里的人黑眼圈有点重。"+(_g?"":smallNote()))});
  /* ---- 岳主任厕所逮抽烟 (用户梗: 啥都管, 最好来个厕所逮抽烟的) ----
     只在西侧连廊男厕所 (左手那间), 第一次进来必撞上, 之后随机; 三幕台词轮换,
     轻松搞笑不说教, 同学一律不具名。玩家是真来洗手的那个。 */
  if(room.gender==="m"&&room.n.indexOf("连廊")>=0&&indoorAwake(timeMin)&&(!window.__yueWcSeen||Math.random()<.6)){ /* A482 深夜岳主任不在厕所逮人, 首撞不消耗 */
    window.__yueWcSeen=1;
    var yd=yueProps(inPerson(YUE_LOOK,-.1,.35,2.02,"岳主任"));
    yd.userData.armR.rotation.x=-1.25;                       /* 指着隔断前头那两个 */
    [[1.9,-.75,.2,2],[2.85,-.95,-.15,11]].forEach(function(q){
      var st2=inPerson(npcLooks[q[3]],q[0],q[1],q[2],null);
      st2.userData.head.rotation.x=.48;                      /* 头低得快埋进领子里 */
      st2.userData.hips.rotation.x=.1;
    });
    for(var sq=0;sq<8;sq++){                                 /* 窗边还没散完的烟 */
      var sm=new THREE.Mesh(new THREE.SphereGeometry(.11+sq*.025,9,7),
        __stdMat({color:0xb8bcc2,transparent:true,opacity:.3,roughness:1,depthWrite:false}));
      sm.position.set(2.35+Math.sin(sq*1.7)*.3,2.05+sq*.12,-1.05+Math.cos(sq*2.3)*.14);
      sm.scale.y=.62; g.add(sm);
    }
    toast("推门就撞上","岳主任正在男厕所逮人。凑近点「互动」，听听他怎么说。");
    var scenes=[
      "两个同学贴着隔断站得笔直，头低得快埋进领子里。岳主任夹着本子，不急不慢：<br><br>"+
      "「跑啊，怎么不跑了？连廊就这么宽，你们往哪跑？」<br><br>"+
      "「主任，我就进来洗个手……」<br>岳主任回头看了一眼洗手台：「水龙头都没开，你干洗啊？」",
      "「我从三楼走廊那头就闻见了。」岳主任把本子翻开，笔都准备好了。<br><br>"+
      "「主任，那是食堂的味儿……」<br>「食堂在西南角，风往北刮，还专门刮进男厕所？这风挺懂事。」<br><br>"+
      "两个同学不说话了。隔断上头那缕烟，还没散完。",
      "岳主任其实五分钟前就到了，一直站在连廊柱子后头。<br><br>"+
      "「课间十分钟，我等你们九分钟。」他看看表，「还挺准时，铃一响就集合。学习有这劲头，啊？」<br><br>"+
      "本子翻开，名字一个一个往上记，字写得工工整整。"];
    var sceneTx=scenes[Math.floor(Math.random()*scenes.length)];
    actS(.2,.2,3.4,"岳主任逮人现场 · 凑近听",function(){ /* A604 开面板领心情认现场 */
      showEvent("岳主任逮人现场",sceneTx,
        [{label:"贴墙溜过去洗手",sub:smallSub("yuewc","水开到最大，证明清白 · 心情 +4"),fn:function(){
            if(smallGain("yuewc"))stats.mood=Math.min(100,stats.mood+4);
            toast("真洗手的","岳主任回头扫你一眼：「这个是真洗手的。洗完赶紧回班。」")}},
         {label:"站门口看热闹",sub:smallSub("yuewc","这种场面，课间限定"),fn:function(){
            if(smallGain("yuewc"))stats.mood=Math.min(100,stats.mood+2);
            toast("被清场了","「你也别看戏了——回班！下节什么课？」你溜得比铃还快。")}}]);
    });
  }
  return {w:w,d:d,spawn:[-w/2+1.5,d/2-1.6]};
}
/* 浴室内里 (用户只确认了位置和楼层, 内部没照片): 按学校浴室的中性结构做——
进门更衣区 (储物柜+长凳), 里头淋浴区 (瓷砖墙+隔断+一排花洒+地漏), 高窗磨砂玻璃。
不编造招牌标语和收费方式; 屋里永远没人, 是没到洗澡点儿的样子。 */
function buildBath(room){
var w=17,d=9.5,g=interiorG;
roomShell(w,d,{plate:room.n,floor:"dorm",low:0xb9cdd2,wall:0xe6edef,windows:false,h:3.4});
var tileM=__stdMat({map:inTex("bathtile",256,256,function(c,W,H){
c.fillStyle="#d7e4e6";c.fillRect(0,0,W,H);
c.strokeStyle="rgba(122,144,152,.85)";c.lineWidth=2.4;
for(var i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,H);c.stroke();
c.beginPath();c.moveTo(0,i*64);c.lineTo(W,i*64);c.stroke()}
c.fillStyle="rgba(255,255,255,.4)";
for(var q=0;q<16;q++)c.fillRect((q%4)*64+7,Math.floor(q/4)*64+7,18,50);
c.fillStyle="rgba(140,160,166,.35)"; /* 水渍 */
for(q=0;q<40;q++)c.fillRect((q*61)%W,(q*37)%H,3,14+(q%5)*7);
},8,2),roughness:.16});
[[0,-d/2+.16,0],[0,d/2-.16,Math.PI]].forEach(function(q){
var t=new THREE.Mesh(new THREE.PlaneGeometry(w,2.4),tileM);
t.position.set(q[0],1.2,q[1]); t.rotation.y=q[2]; g.add(t)});
/* 地面: 防滑地砖 + 排水沟 + 地漏 */
var fl=new THREE.Mesh(new THREE.PlaneGeometry(w-.4,d-.4),__stdMat({
map:inTex("bathfloor",256,256,function(c,W,H){
c.fillStyle="#9fb2b4";c.fillRect(0,0,W,H);
c.strokeStyle="rgba(96,112,116,.9)";c.lineWidth=3;
for(var i=0;i<=2;i++){c.beginPath();c.moveTo(i*128,0);c.lineTo(i*128,H);c.stroke();
c.beginPath();c.moveTo(0,i*128);c.lineTo(W,i*128);c.stroke()}
for(var q=0;q<1600;q++){c.fillStyle=q%2?"rgba(130,148,150,.7)":"rgba(178,194,196,.6)";
c.fillRect((q*73)%W,(q*149)%H,2.4,2.4)}
},7,4),roughness:.32}));
fl.rotation.x=-Math.PI/2; fl.position.y=.012; fl.receiveShadow=true; g.add(fl);
box(w-2,.03,.22,mat(0x5c6a6e,.4),0,.02,-d/2+2.1,g).castShadow=false; /* 排水沟 */
for(var i=0;i<6;i++){var dr=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.025,14),mat(0x8a949a,.3));
dr.position.set(-6.5+i*2.6,.03,-d/2+1.1); g.add(dr)}
/* 高窗: 磨砂玻璃透光不透人 (北墙一排) */
for(i=0;i<5;i++){
var wx=-6.4+i*3.2;
box(1.7,1.05,.1,mat(0x2e3a36,.5),wx,2.75,-d/2+.14,g).castShadow=false;
var gl=new THREE.Mesh(new THREE.PlaneGeometry(1.52,.88),__stdMat({
color:0xdcebe8,roughness:.6,emissive:0xcfe0da,emissiveIntensity:.55}));
gl.position.set(wx,2.75,-d/2+.2); g.add(gl);
box(.07,.9,.06,mat(0x2e3a36,.5),wx,2.75,-d/2+.22,g).castShadow=false;
}
/* ---- 淋浴区 (北半边): 隔断 + 花洒 + 混水阀 + 置物台 ---- */
var partM=mat(0xc7d3d6,.35), steel=__stdMat({color:0xc9ced4,roughness:.22,metalness:.8});
box(w-1.2,.07,.07,steel,0,2.42,-d/2+.34,g).castShadow=false; /* 通长热水管 */
box(w-1.2,.055,.055,steel,0,2.24,-d/2+.3,g).castShadow=false;
for(i=0;i<9;i++){
var x=-7.2+i*1.8;
if(i<9)box(.06,2.0,1.7,partM,x-.88,1.15,-d/2+1.05,g); /* 隔断板 */
if(i===8)box(.06,2.0,1.7,partM,x+.88,1.15,-d/2+1.05,g);
box(.05,.85,.05,steel,x,2.0,-d/2+.32,g).castShadow=false; /* 立管 */
var arm=box(.05,.05,.5,steel,x,2.34,-d/2+.55,g); arm.castShadow=false;
var head=new THREE.Mesh(new THREE.CylinderGeometry(.045,.14,.11,14),steel);
head.position.set(x,2.28,-d/2+.78); g.add(head); /* 花洒头 */
box(.2,.13,.12,steel,x,1.18,-d/2+.3,g); /* 混水阀 */
var knob=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.06,12),mat(0x2c3138,.4));
knob.rotation.x=Math.PI/2; knob.position.set(x,1.18,-d/2+.42); g.add(knob);
box(.07,.05,.07,mat(0xb03a2c,.5),x-.13,1.3,-d/2+.3,g).castShadow=false; /* 红蓝标 */
box(.07,.05,.07,mat(0x2b5f9e,.5),x+.13,1.3,-d/2+.3,g).castShadow=false;
box(.62,.05,.24,mat(0xdde6e8,.3),x+.5,1.02,-d/2+.32,g); /* 放洗发水的台 */
if(i%3!==2){ /* 落下的洗发水瓶 */
var bot=new THREE.Mesh(new THREE.CylinderGeometry(.045,.05,.2,10),
mat([0x2b5f9e,0xe8e2d2,0x3c7a52,0xc96a8a][i%4],.4));
bot.position.set(x+.42+(i%2)*.14,1.15,-d/2+.32); g.add(bot);
box(.05,.06,.05,mat(0x22262c,.5),bot.position.x,1.28,-d/2+.32,g).castShadow=false;
}
col(x-.88,-d/2+1.05,.14,1.7);
if(i===8)col(x+.88,-d/2+1.05,.14,1.7);   /* 最东头那块隔断以前漏登记 (A282) */
}
/* ---- 更衣区 (南半边): 两排储物柜 + 长凳 + 拖鞋 ---- */
function lockerRow(cx,cz,ry,n){
var grp=new THREE.Group(); grp.position.set(cx,0,cz); grp.rotation.y=ry; g.add(grp);
box(n*.42+.1,1.86,.42,mat(0x7d8a92,.45),0,.96,0,grp);
box(n*.42+.16,.07,.48,mat(0x5c686f,.5),0,1.93,0,grp);
for(var q=0;q<n;q++)for(var lv=0;lv<2;lv++){
var lx=-n*.21+q*.42+.21, ly=.5+lv*.92;
box(.38,.86,.04,mat((q+lv)%7===3?0x93a2a9:0x87959d,.42),lx,ly,.22,grp).castShadow=false;
for(var s2=0;s2<3;s2++)box(.2,.025,.02,mat(0x4c565d,.6),lx,ly+.3-s2*.07,.25,grp).castShadow=false; /* 百叶 */
box(.05,.13,.05,steel,lx+.13,ly-.05,.26,grp).castShadow=false; /* 锁扣 */
if((q*3+lv)%5===1)box(.07,.09,.04,mat(0xc9a24a,.35),lx+.13,ly-.17,.27,grp).castShadow=false; /* 小挂锁 */
box(.13,.07,.02,mat(0xe8e6dc,.6),lx,ly+.4,.25,grp).castShadow=false; /* 号牌 */
}
col(cx,cz,n*.42+.3,.72);
return grp;
}
lockerRow(2.6,d/2-.55,Math.PI,16); /* 南墙一排 (避开门) */
lockerRow(-1.5,1.6,0,12); /* 中间一排, 隔出更衣道 */
[[1.2,3.1],[-2.2,3.1],[4.6,3.1]].forEach(function(q){ /* 长凳 */
box(2.4,.09,.38,mat(0xb08a5e,.7),q[0],.46,q[1],g);
[-1.05,0,1.05].forEach(function(o){box(.07,.44,.34,mat(0x5a6068,.5),q[0]+o,.22,q[1],g)});
col(q[0],q[1],2.4,.44);
});
for(i=0;i<7;i++){ /* 凳子底下的拖鞋 */
var sx=-3.4+i*1.35+(i%2)*.3, sc=[0x2b5f9e,0x22262c,0x3c7a52,0xc96a8a,0xe8e2d2][i%5];
[-.09,.09].forEach(function(o){
var sl=box(.11,.035,.29,mat(sc,.8),sx+o,.03,3.55+(i%3)*.12,g); sl.rotation.y=(i%3-1)*.3;
box(.11,.05,.07,mat(sc,.8),sx+o,.07,3.47+(i%3)*.12,g).castShadow=false;});
}
/* 墙上: 大镜子 + 洗手台靠南墙东端 (旧版整套悬在屋子中间, 镜子背后是空气) */
box(2.6,.85,.6,mat(0xdde2e4,.3),w/2-1.6,.43,d/2-.55,g);
for(i=0;i<3;i++){
var bs=new THREE.Mesh(new THREE.CylinderGeometry(.24,.18,.13,16),mat(0xf8fafa,.2));
bs.position.set(w/2-2.4+i*.8,.9,d/2-.55); g.add(bs);
box(.06,.3,.06,steel,w/2-2.4+i*.8,1.05,d/2-.8,g).castShadow=false;
}
var mir=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.0),__stdMat({
color:0xbdd0de,roughness:.08,metalness:.65}));
mir.position.set(w/2-1.6,1.9,d/2-.18); mir.rotation.y=Math.PI; g.add(mir);
box(2.62,1.12,.05,mat(0x8a949a,.4),w/2-1.6,1.9,d/2-.14,g).castShadow=false;
col(w/2-1.6,d/2-.55,2.7,.8);
/* 暖气片 (A282): 旧位置 -7.6 起正堵在南墙出口门 (-7) 前头, 人是穿过
   暖气片出门的; 挪到门与储物柜之间并登记实体 */
for(i=0;i<12;i++)box(.09,.62,.13,mat(0xe2e4e0,.4),-5.55+i*.17,.45,d/2-.32,g).castShadow=false;
col(-4.62,d/2-.32,2.05,.3);
/* 顶上排气扇 + 没散尽的水汽 */
[-4.5,0,4.5].forEach(function(x){
var fan=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.09,18),mat(0xd8dce0,.5));
fan.position.set(x,3.32,-1.5); g.add(fan);
box(.06,.42,.06,mat(0x9aa2a8,.5),x,3.55,-1.5,g).castShadow=false;   /* 吊杆连顶棚 */
for(var q=0;q<5;q++){var bl=box(.58,.02,.09,mat(0x9aa2a8,.5),x,3.27,-1.5,g);
bl.rotation.y=q*Math.PI/5; bl.castShadow=false}
});
for(i=0;i<10;i++){
var st=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:.10,
depthWrite:false,color:0xe8f2f2}));
st.scale.set(3.4,1.6,1); st.position.set(-7+i*1.55,2.5+(i%3)*.22,-d/2+1.6+(i%2)*.8); g.add(st);
}
var who=room.who||"boy";
act(0,-d/2+2.6,3.2,"拧一下花洒试试水温",function(){
chime([880,1174]);
toast("水是热的","先放十秒凉水，然后烫得直躲。洗发水的味儿混着水汽，整层楼都是这个味儿。")});
actS(1.2,2.4,2.6,"坐在长凳上歇会儿",function(){ /* A604 长凳领心情认现场 */
var _g=smallGain("bath@"+room.n);
if(_g)stats.mood=Math.min(100,stats.mood+4);
renderStats();
toast("更衣凳",(who==="teacher"?"老师这层安静得多，柜子上的锁都锁得规规矩矩。":
"拖鞋踢得满地都是，柜门上贴着号牌。洗个澡回宿舍，卧谈会能多聊半小时。")+(_g?"":smallNote()))});
toast(room.n,who==="teacher"?"一层是教师浴室。没到点儿，屋里空着，只有水汽的味儿。":
who==="boy"?"二层男生浴室。晚自习下课到熄灯前那二十分钟，这儿排队排到楼梯口。":
"三层女生浴室。没到点儿，空无一人，花洒还在一滴一滴往下滴水。");
return {w:w,d:d};
}
/* ============ 门后真房间带 (2026-12-22 用户截图: 教室门口看室内穿模) ============
   旧版走廊北墙门洞后只有一块发光面, 门一开就看见北边行道树和对面楼,
   室内根本没建。现在每层每间房都在门后真建: 教室课桌黑板北窗、宿舍上下铺、
   办公室工位、考场、厕所隔断, 走廊窗也是真洞口+玻璃, 步行连续进出不换场景。
   全部走 geoBatch 实例化 (一栋楼几千个盒子只占几十个 draw call, 手机不卡)。
   食堂/两馆/浴室/大厅保留富交互房间, 但门后先建同类型真内景, 开门看进去
   是桌椅/座席/球场, 不再透到楼外。 */
var CONT_ROOM={class:1,empty:1,office:1,dorm:1,lab:1,wc:1,storage:1};
function roomLayout(b,fl){
  var W=bState.W, rooms=buildingRooms(b,fl);
  var spacing=rooms.length>1?(W-6.8)/(rooms.length-1):W;
  return rooms.map(function(rm,i){
    var cx=rooms.length===1?0:-W/2+3.4+i*spacing;
    var x1=i===0?-W/2:cx-spacing/2, x2=i===rooms.length-1?W/2:cx+spacing/2, bw=x2-x1;
    var doors;
    if(rm.type==="class"||rm.type==="empty"){
      var off=Math.max(1.35,Math.min(2.35,spacing/2-1.02));
      doors=[{x:cx-off,which:"back"},{x:cx+off,which:"front"}];
    }else doors=[{x:cx,which:null}];
    var wins=[];
    if(doors.length===2){
      wins=[{x:cx,w:Math.max(1.5,Math.min(3.3,(doors[1].x-doors[0].x)-1.9)),y1:.95,y2:2.85}];
    }else if(bw>8){
      /* 宽房间窗按开间中心排, 避开门洞且不出隔墙 (首末间 cx 不在开间中心) */
      var bx=(x1+x2)/2, ww2=bw>13?2.8:2.4;
      var offs=bw>13?[-.36,-.12,.12,.36]:[-.25,.25];
      offs.forEach(function(o){
        var wx=bx+o*bw;
        if(wx-ww2/2<x1+.2||wx+ww2/2>x2-.2)return;
        if(Math.abs(wx-doors[0].x)<ww2/2+.85)return;
        wins.push({x:wx,w:ww2,y1:.95,y2:2.9});
      });
      if(!wins.length)wins.push({x:bx+(doors[0].x<bx?bw/4:-bw/4),w:2.2,y1:.95,y2:2.85});
    }else if(bw>5.2){
      var sd=i%2?1:-1;
      wins=[{x:cx+sd*(bw/4+.35),w:Math.min(1.8,bw/2-1.6),y1:.95,y2:2.7}];
    }else if(bw>3.6){
      var ww=Math.max(.7,bw/2-1.05);
      wins=[{x:cx-(.8+ww/2),w:ww,y1:1.0,y2:2.55}];
    }
    if(rm.type==="wc"||rm.type==="bath")
      wins=wins.map(function(w){return {x:w.x,w:Math.min(w.w,1.35),y1:1.85,y2:2.65,frost:1}});
    return {room:rm,cx:cx,x1:x1,x2:x2,doors:doors,wins:wins};
  });
}
function roomAt(lx,lz,lv){
  if(!bState||lz>=-bState.D/2-.02)return null;
  var lay=bState.roomsByFloor[lv]||[];
  for(var i=0;i<lay.length;i++)if(lx>=lay[i].x1&&lx<lay[i].x2)return lay[i];
  return null;
}
/*__roomTopPureStart*/
/* 走进式楼家具顶高 (A296): 室外与单间室内早有 h/yb 一把尺
   (capsulePushOut: 脚离顶 .66 米内让进、头够不着悬空件下沿
   从底下过), 走进式楼的 roomCollide 却只有一道 1.15 米闸门——
   课桌 .78/垃圾桶 .86/桶装水 .6 跳到最高点也过不去、站不上去,
   地面高度 buildingSurfaceY 只认楼板楼梯, 人就算窜到桌面上方
   也沉回地板再被推出。现在家具带相对本层地面的真顶高 h、
   墙上薄牌带底高 yb, 判定与室外同一把尺。 */
function roomColBlocks(c,feetRel){
  if(c.yb!=null&&feetRel+1.74<=c.yb)return false;
  if(c.h!=null&&feetRel>=c.h-.66)return false;
  return true;
}
function roomTopRel(cols,x,z,curRel){
  var best=null;
  for(var i=0;i<cols.length;i++){var c=cols[i];
    if(c.h!=null&&c.yb==null&&c.h<=curRel+.72&&
       x>c.x1&&x<c.x2&&z>c.z1&&z<c.z2&&(best==null||c.h>best))best=c.h;}
  return best;
}
/* 家具所在层按脚下取整不按四舍五入: 宿舍层高 3.3, 站储物柜
   (.92) 上再跳 (.85) 脚高相对本层 1.77, round 会把层号进到
   上一层, 拿上一层家具推半空中的人。 */
function buildingColLevel(y,fh,n){
  return Math.max(0,Math.min(n-1,Math.floor(y/fh+.001)));
}
/* 从家具上走空 (A296): 楼里地面跟随原本按楼梯斜面速率滑降,
   从课桌 (.78) 边走出去会贴着桌边滑到地板; 高差过 .72 米同
   室外看台/舞台一把尺改真掉落。楼梯面连续变化不触发。 */
function buildingStepFall(dy){return dy<-.72}
/*__roomTopPureEnd*/
function roomCollide(lx,lz,lv,y){
  var D=bState.D, RD=bState.roomDepth, _cols=null;
  var colLv=y==null?lv:buildingColLevel(y,FLOOR_H,bState.b.floors.length);
  if(lz<-D/2-.02){
    var bay=roomAt(lx,lz,lv);
    if(bay)lx=Math.max(bay.x1+.3,Math.min(bay.x2-.3,lx));
    lz=Math.max(lz,-D/2-RD+.34);
    _cols=bState.roomCols[colLv]||[];
  }else if(bState.corrCols){
    /* 走廊道具实体 (A292): 每层走廊的饮水机/分类垃圾桶/消火栓箱
       以前只有模型——北墙钳制只把中心挡在墙前 .26 米, 饮水机
       机身却伸到墙前 .62 米, 贴北墙走整个人从机身里趟过去;
       垃圾桶没空垛时靠南栏板放, 中心线正落在桶身上。现在同
       房间家具一把尺胶囊推出, 贴边滑过去, 门洞照常进出
       (wallSpot 本就避开门洞落位)。 */
    _cols=bState.corrCols[colLv]||[];
  }
  if(_cols){
    /* 闸门抬到 2.2 米 (A296): 旧 1.15 米闸门在站上课桌再跳时
       整组家具失效, 人能从隔断/站着的老师上半身穿过去; 现在
       带顶高的家具由 roomColBlocks 放行, 无顶高的高件挡到脚
       高 2.2 米为止。 */
    if(y==null||y<colLv*FLOOR_H+2.2){
      /* 家具胶囊横向推出 (A234, 同 01a capsulePushOut): 贴课桌边
         滑过去、桌角圆滑不卡; 课桌间过道 .5 米 > 直径 .48 照常过。
         两遍迭代收稳凹角。带顶高/底高的按 roomColBlocks 放行
         (A296): 跳上课桌垃圾桶、贴墙薄牌挡肩。 */
      var _feetRel=y==null?0:y-colLv*FLOOR_H;
      for(var _pass=0;_pass<2;_pass++)
      for(var _ci=0;_ci<_cols.length;_ci++){
        var c=_cols[_ci];
        if(!roomColBlocks(c,_feetRel))continue;
        var qx=lx<c.x1?c.x1:(lx>c.x2?c.x2:lx);
        var qz=lz<c.z1?c.z1:(lz>c.z2?c.z2:lz);
        var dx=lx-qx,dz=lz-qz,d2=dx*dx+dz*dz;
        if(d2>=CAPSULE_R*CAPSULE_R)continue;
        if(d2>1e-9){var d=Math.sqrt(d2);
          lx=qx+dx/d*CAPSULE_R; lz=qz+dz/d*CAPSULE_R; continue}
        var dl=lx-c.x1,dr=c.x2-lx,dn=lz-c.z1,ds=c.z2-lz,
            m=Math.min(dl,dr,dn,ds);
        if(m===dl)lx=c.x1-CAPSULE_R;else if(m===dr)lx=c.x2+CAPSULE_R;
        else if(m===dn)lz=c.z1-CAPSULE_R;else lz=c.z2+CAPSULE_R;
      }
    }
  }
  return [lx,lz];
}
function buildDoorRooms(b,RB,heads){
  var g=buildingG, W=bState.W, D=bState.D, RD=bState.roomDepth, FH=FLOOR_H;
  var zS=-D/2, zN=zS-RD, zC=(zS+zN)/2;
  var wallM=mat(0xf1ebdc,.96), lowM=mat(0xb7c0b2,.55), frameM=mat(0x2e3a36,.5),
      whiteM=mat(0xf4efe0,.85), deskTop=mat(0xdec294,.55), deskBody=mat(0xb4ac9c,.6),
      chairM=mat(0x5a6068,.5), boardM=mat(0x274d3d,.6), screenM=mat(0xdfe8e2,.35),
      cabM=mat(0xe8e4da,.6), redM=mat(0xc8402f,.6), steelM=mat(0x9aa0a8,.4),
      brickM=mat(0xa97a64,.95), creamM=mat(0xe6dcc2,.92), hairM=mat(0x241c18,.85),
      lightM=__stdMat({color:0xffffff,emissive:0xfff4dc,emissiveIntensity:1.5,roughness:.4}),
      glassM=__stdMat({color:0xbdd4e2,transparent:true,opacity:.16,roughness:.08,metalness:.2,side:THREE.DoubleSide}),
      frostM=__stdMat({color:0xdcebe8,transparent:true,opacity:.72,emissive:0xcfe0da,emissiveIntensity:.35,roughness:.6,side:THREE.DoubleSide});
  var shirts=[0xf0ece2,0x33424e,0x7a4a52,0xe8e2d2,0x2c2c30,0xc8b490,0x4a5a72,0x8a94a0,0x5a6a52,0xb08a6a]
    .map(function(c){return mat(c,.92)});
  var books=[0x33424e,0x7a3a30,0x2e5a44,0xc8b490,0x8a5a8a,0xd8d4ca].map(function(c){return mat(c,.85)});
  var blankets=[0xd8c8dc,0xa8c4d8,0xe8d4da,0xb8d0b8,0xf0e0c0].map(function(c){return mat(c,.95)});
  function rnd(n){var x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
  /* h 是相对本层地面的真顶高 (A296): 带 h 的家具跳得上去站,
     不带的是隔断/柜子/人这类挡死的。导航网格只看平面范围,
     带不带 h 路线照旧绕开家具。 */
  function colA(fi,x1,x2,zz1,zz2,h){var c={x1:x1,x2:x2,z1:zz1,z2:zz2};
    if(h!=null)c.h=h; bState.roomCols[fi].push(c)}
  function figure(x,Y,z,seed,shirt){
    /* 坐着的学生: 躯干+头+头发+大腿小腿, 面朝东 (黑板方向) */
    RB.box(shirt||shirts[Math.floor(rnd(seed)*shirts.length)],.27,.54,.41,x,Y+.79,z);
    heads.push([x,Y+1.24,z]);
    RB.box(hairM,.25,.13,.25,x-.015,Y+1.36,z);
    [-.11,.11].forEach(function(o){
      RB.box(mat(0x2c2c30,.9),.42,.13,.15,x+.2,Y+.5,z+o);
      RB.box(mat(0x2c2c30,.9),.13,.46,.14,x+.4,Y+.25,z+o);
      RB.box(whiteM,.2,.07,.11,x+.45,Y+.035,z+o);
    });
    RB.box(shirt||shirts[Math.floor(rnd(seed+9)*shirts.length)],.34,.1,.11,x+.14,Y+.72,z-.27,0,0);
    RB.box(shirt||shirts[Math.floor(rnd(seed+9)*shirts.length)],.34,.1,.11,x+.14,Y+.72,z+.27,0,0);
  }
  function standing(x,Y,z,seed,fi){
    var sm=shirts[Math.floor(rnd(seed)*shirts.length)];
    [-.1,.1].forEach(function(o){RB.box(mat(0x2c2c30,.9),.15,.82,.16,x,Y+.41,z+o)});
    RB.box(sm,.3,.62,.44,x,Y+1.13,z);
    heads.push([x,Y+1.62,z]); RB.box(hairM,.26,.14,.26,x-.02,Y+1.74,z);
    [-.28,.28].forEach(function(o){RB.box(sm,.11,.58,.12,x,Y+1.08,z+o)});
    if(fi!=null)colA(fi,x-.22,x+.22,z-.22,z+.22);   /* 站着的老师也是实体 (A238), 坐着的已被课桌碰撞盖住 */
  }
  function deskSet(fi,dx,Y,dz,seed,occ){
    RB.box(deskTop,.46,.05,.66,dx,Y+.74,dz);
    RB.box(deskBody,.4,.6,.56,dx,Y+.4,dz);
    RB.box(mat(0x3a5a8a,.6),.42,.04,.58,dx,Y+.68,dz);
    var chx=dx-.52;
    RB.box(chairM,.42,.05,.42,chx,Y+.46,dz);
    RB.box(chairM,.05,.52,.42,chx-.21,Y+.74,dz);
    [[-.17,-.17],[.17,-.17],[-.17,.17],[.17,.17]].forEach(function(o){
      RB.box(steelM,.04,.46,.04,chx+o[0],Y+.23,dz+o[1])});
    if(rnd(seed+3)<.72)RB.box(books[Math.floor(rnd(seed+4)*books.length)],.3,.07,.24,dx-.02,Y+.8,dz+(rnd(seed+5)-.5)*.24);
    if(rnd(seed+6)<.4)RB.box(whiteM,.26,.015,.36,dx+.05,Y+.775,dz);
    if(rnd(seed+7)<.3)RB.box(books[Math.floor(rnd(seed+8)*books.length)],.16,.42,.34,chx-.3,Y+.62,dz);
    if(occ)figure(chx,Y,dz,seed);
    /* 桌椅拆开登记 (A296): 桌面 .78 跳得上去站, 椅背 1.0 加
       坐着的人挡死; 合成一只盒子要么站桌面浮在椅背高、要么
       跳桌面被椅子那半截空气墙挡住。 */
    colA(fi,dx-.26,dx+.26,dz-.35,dz+.35,.78);
    colA(fi,dx-.8,dx-.26,dz-.24,dz+.24);
  }
  function blackboard(fi,x2,Y,seed){
    RB.box(boardM,.06,1.38,4.7,x2-.15,Y+1.98,zC+.25);
    RB.box(screenM,.04,1.16,2.05,x2-.19,Y+1.98,zC+.25);
    RB.box(steelM,.14,.05,4.7,x2-.2,Y+1.26,zC+.25);
    RB.box(redM,.04,.34,.52,x2-.16,Y+2.92,zC+.25);
    RB.tube(whiteM,.17,x2-.22,Y+3.02,zC+2.15,x2-.13,Y+3.02,zC+2.15);
    RB.box(mat(0x8a6a4a,.7),.62,.78,1.5,x2-.72,Y+.39,zC+.25);
    RB.box(deskTop,.72,.05,1.62,x2-.72,Y+.8,zC+.25);
    colA(fi,x2-1.1,x2-.1,zC-.65,zC+1.15,.83);   /* 讲台桌顶高 (A296) */
  }
  b.floors.forEach(function(fl,fi){
    var Y=fi*FH, layout=bState.roomsByFloor[fi];
    layout.forEach(function(lay,ri){
      var rm=lay.room, cx=lay.cx, x1=lay.x1, x2=lay.x2, bw=x2-x1, seed=fi*97+ri*13+7;
      slabMesh(g,bw,RD,cx,Y,zC).userData.__slabBand=fi;   /* A160 按层剔除 (兼上一层天花) */
      /* 隔墙 (只画西侧+最后一间东侧, 相邻共用不重叠) */
      RB.box(wallM,.18,FH,RD,x1,Y+FH/2,zC);
      RB.box(lowM,.04,1.15,RD,x1+.12,Y+.575,zC);
      RB.box(lowM,.04,1.15,RD,x1-.12,Y+.575,zC);
      if(ri===layout.length-1){
        RB.box(wallM,.18,FH,RD,x2,Y+FH/2,zC);
        RB.box(lowM,.04,1.15,RD,x2-.12,Y+.575,zC);
      }
      /* 南墙室内侧墙裙 (门窗洞口让开) */
      var ops=lay.doors.map(function(d){return [d.x-.7,d.x+.7]})
        .concat(lay.wins.map(function(w){return [w.x-w.w/2,w.x+w.w/2]}))
        .sort(function(a,b2){return a[0]-b2[0]});
      var cur=x1;
      ops.forEach(function(o){
        if(o[0]>cur+.05)RB.box(lowM,o[0]-cur,1.15,.04,(cur+o[0])/2,Y+.575,zS-.15);
        cur=Math.max(cur,o[1]);
      });
      if(x2>cur+.05)RB.box(lowM,x2-cur,1.15,.04,(cur+x2)/2,Y+.575,zS-.15);
      /* 北墙真窗洞: 窗外是院落行道树/对面楼, 玻璃透明 */
      var nwins;
      if(rm.type==="wc"||rm.type==="bath")
        nwins=[{x:cx,w:1.3,y1:1.85,y2:2.65,frost:1}];
      else if(bw>8){var _bx=(x1+x2)/2;
        nwins=(bw>13?[-.36,-.12,.12,.36]:[-.25,.25]).map(function(o){
          return {x:_bx+o*bw,w:bw>13?2.8:2.6,y1:.95,y2:2.9}});}
      else if(bw>5.6)nwins=[-bw/4,bw/4].map(function(o){return {x:(x1+x2)/2+o,w:2.3,y1:.95,y2:2.9}});
      else nwins=[{x:(x1+x2)/2,w:Math.min(2.0,bw-1.4),y1:.95,y2:2.8}];
      wallWithHoles(bw,FH,nwins.map(function(w){return [w.x-w.w/2-x1,w.x+w.w/2-x1,w.y1,w.y2]}),
        function(uC,yC,uL,yL){
          RB.box(wallM,uL,yL,.26,x1+uC,Y+yC,zN);
          RB.box(fi===b.floors.length-1?creamM:brickM,uL,yL,.1,x1+uC,Y+yC,zN-.18);
        });
      nwins.forEach(function(w){
        var wh=w.y2-w.y1, wy=Y+(w.y1+w.y2)/2;
        var gl=new THREE.Mesh(new THREE.PlaneGeometry(w.w,wh),w.frost?frostM:glassM);
        gl.position.set(w.x,wy,zN); g.add(gl);
        RB.box(frameM,w.w+.14,.1,.3,w.x,Y+w.y2+.03,zN);
        RB.box(whiteM,w.w+.3,.07,.42,w.x,Y+w.y1-.04,zN+.04);
        [-w.w/2-.03,w.w/2+.03].forEach(function(o){RB.box(frameM,.09,wh,.3,w.x+o,wy,zN)});
        var bays=Math.max(2,Math.round(w.w/.85));
        for(var q=1;q<bays;q++)RB.box(frameM,.06,wh,.08,w.x-w.w/2+w.w*q/bays,wy,zN);
        RB.box(frameM,w.w,.06,.08,w.x,Y+w.y1+wh*.68,zN);
        if(rm.type==="class"||rm.type==="lab"){
          [-w.w/2+.14,w.w/2-.14].forEach(function(o){
            RB.box(mat(0x7a94a8,.95),.26,wh+.15,.06,w.x+o,wy,zN+.22)});
        }
      });
      /* 吊灯 + 风扇 */
      var nl=Math.max(1,Math.round(bw/4.5));
      for(var li=0;li<nl;li++){
        var lx2=x1+bw*(li+.5)/nl;
        [-1.6,1.6].forEach(function(o){
          if(RD<6&&o>0)return;
          RB.box(steelM,.03,.4,.03,lx2-.6,Y+FH-.2,zC+o);
          RB.box(steelM,.03,.4,.03,lx2+.6,Y+FH-.2,zC+o);
          RB.box(lightM,1.5,.06,.3,lx2,Y+FH-.44,zC+o);
        });
      }
      if(rm.type==="class"||rm.type==="lab"||rm.type==="office"){
        RB.tube(steelM,.035,cx,Y+FH,zC,cx,Y+FH-.62,zC);
        RB.tube(steelM,.11,cx,Y+FH-.56,zC,cx,Y+FH-.72,zC);   /* 电机罩 */
        bFans.push({x:cx,y:Y+FH-.66,z:zC,seed:seed});          /* 扇叶实例化转动, 见 buildFanMeshes */
      }
      /* ---- 按房型摆家具 ---- */
      if(rm.type==="class"||rm.type==="lab"||rm.type==="empty"){
        blackboard(fi,x2,Y,seed);
        RB.box(boardM,.06,1.25,3.6,x1+.15,Y+1.95,zC+.2);
        RB.box(mat(0x6a4a34,.8),.05,.5,1.1,x1+.16,Y+2.95,zC+.2);
        if(rm.type==="empty"){
          for(var st=0;st<4;st++){
            var sx=x1+1.1+st*1.25;
            for(var lv2=0;lv2<3;lv2++)
              RB.box(deskTop,.62,.06,.5,sx,Y+.5+lv2*.34,zN+1.0,(rnd(seed+st*3+lv2)-.5)*.14);
            RB.box(deskBody,.5,.5,.44,sx,Y+.25,zN+1.0);
            colA(fi,sx-.4,sx+.4,zN+.65,zN+1.35,1.21);   /* 叠起的课桌顶 (A296) */
          }
          RB.tube(mat(0x8a6a4a,.8),.025,x2-.5,Y,zS-.6,x2-.72,Y+1.45,zS-.42);
          RB.box(mat(0xc8b490,.95),.3,.34,.08,x2-.5,Y+.17,zS-.58);
          colA(fi,x2-.7,x2-.3,zS-.8,zS-.4,.34);   /* 墙角扫帚簸箕实体 (A296, 同 A282) */
        }else{
          var occP=rm.mine?.86:rm.type==="lab"?.42:.55;
          var ci=0;
          for(var dx=x1+1.2;dx<x2-1.8;dx+=1.14,ci++){
            var rj=0;
            for(var dz=zS-1.6;dz>zN+1.05;dz-=1.2,rj++)
              deskSet(fi,dx,Y,dz,seed+ci*17+rj*5,rnd(seed+ci*31+rj*7)<occP);
          }
          if(rm.mine||rnd(seed+21)<.5)standing(x2-1.55,Y,zC+.25,seed+23,fi);
          /* 窗下整排储物柜 (红框白门) + 柜顶盆栽 */
          RB.box(cabM,bw-1.6,.92,.42,cx,Y+.46,zN+.38);
          for(var cv=x1+.9;cv<x2-.8;cv+=.78)RB.box(redM,.05,.8,.03,cv,Y+.46,zN+.6);
          RB.box(redM,bw-1.6,.05,.03,cx,Y+.46,zN+.6);
          colA(fi,x1+.7,x2-.7,zN+.12,zN+.64,.92);   /* 窗下储物柜顶 (A296) */
          var potX=cx+bw/4;
          RB.tube(mat(0xa85a3c,.85),.13,potX,Y+.92,zN+.38,potX,Y+1.12,zN+.38);
          RB.box(mat(0x3f6a38,1),.42,.4,.42,potX,Y+1.32,zN+.38,0,.6);
          /* 教室饮水机 (A499, 2026-12-25 用户确认每间教室有桶装水
             饮水机): 东南角中性位置 (具体角落待确认, 不编品牌),
             机身+蓝桶+红蓝龙头+旁边备桶/空桶, 课间有人接水 */
          if(rm.type==="class"){
            var dwx=x2-.55,dwz=zS-.55;
            RB.box(mat(0xe8eaec,.4),.4,1.0,.4,dwx,Y+.5,dwz);
            RB.tube(__stdMat({color:0x7ab0d8,transparent:true,opacity:.72,roughness:.15}),
              .17,dwx,Y+1.02,dwz,dwx,Y+1.48,dwz);
            RB.box(mat(0xc0271c,.5),.07,.1,.06,dwx-.11,Y+.82,dwz+.22);
            RB.box(mat(0x2c6aa0,.5),.07,.1,.06,dwx+.11,Y+.82,dwz+.22);
            RB.tube(__stdMat({color:0x7ab0d8,transparent:true,opacity:.55,roughness:.15}),
              .17,dwx-.52,Y,dwz+.1,dwx-.52,Y+.46,dwz+.1);   /* 备桶/空桶 */
            colA(fi,dwx-.85,dwx+.25,dwz-.25,dwz+.3,1.5);
            var _brk=!schedule.some(function(s2){
              return timeMin>=s2.t&&timeMin<s2.e&&/节|早读/.test(s2.n)})&&
              timeMin>=350&&timeMin<1340;
            if(_brk&&rnd(seed+41)<.75)standing(dwx-.75,Y,dwz+.55,seed+43,fi);
          }
          /* 课程表贴前门内侧墙垛 */
          var sched=new THREE.Mesh(new THREE.PlaneGeometry(.52,.72),
            __stdMat({roughness:.7,map:inTex("sched",200,280,function(c,W2,H2){
              c.fillStyle="#f6f2e6";c.fillRect(0,0,W2,H2);
              c.fillStyle="#c0271c";c.font="900 34px 'PingFang SC',sans-serif";
              c.textAlign="center";c.fillText("课程表",W2/2,42);
              c.strokeStyle="#9aa0a8";c.lineWidth=2;
              for(var r2=0;r2<7;r2++){c.strokeRect(16,58+r2*30,W2-32,30);
                c.fillStyle="#5a6068";c.fillRect(28,70+r2*30,60+(r2*37)%70,7)}
            })}));
          sched.position.set(x2-.55,Y+1.95,zS-.16); sched.rotation.y=Math.PI; g.add(sched);
        }
      }else if(rm.type==="office"){
        for(var od=0;od<4;od++){
          var ox=cx+(od%2?1.55:-1.55), oz=zC+(od<2?-1.5:1.5);
          RB.box(deskTop,1.5,.06,.75,ox,Y+.74,oz);
          RB.box(deskBody,1.34,.62,.62,ox,Y+.39,oz);
          RB.box(mat(0x22262c,.4),.56,.36,.04,ox-.2,Y+1.02,oz+(od<2?.18:-.18));
          RB.box(mat(0x8fb4cc,.3),.5,.3,.02,ox-.2,Y+1.02,oz+(od<2?.15:-.15));
          RB.box(books[od%books.length],.34,.16,.26,ox+.45,Y+.85,oz);
          var ocz=oz+(od<2?-.72:.72);
          RB.box(chairM,.46,.06,.46,ox,Y+.47,ocz);
          RB.box(chairM,.46,.55,.06,ox,Y+.78,ocz+(od<2?-.24:.24));
          if(rnd(seed+od*3)<.65){
            RB.box(shirts[Math.floor(rnd(seed+od)*shirts.length)],.42,.54,.28,ox,Y+.79,ocz);
            heads.push([ox,Y+1.24,ocz]);
            RB.box(hairM,.25,.13,.25,ox,Y+1.36,ocz+(od<2?-.02:.02));
          }
          /* 工位拆开 (A296): 桌面 .77 能站, 显示器和椅子/坐着的人挡死 */
          colA(fi,ox-.8,ox+.8,oz-.38,oz+.38,.77);
          colA(fi,ox-.5,ox+.1,oz+(od<2?.12:-.24),oz+(od<2?.24:-.12));
          colA(fi,ox-.28,ox+.28,Math.min(ocz,ocz+(od<2?-.24:.24))-.15,Math.max(ocz,ocz+(od<2?-.24:.24))+.15);
        }
        RB.box(mat(0x8a94a0,.5),bw-1.8,1.9,.42,cx,Y+.95,zN+.36);
        for(var cv2=x1+1.0;cv2<x2-.9;cv2+=.92)RB.box(steelM,.04,1.7,.03,cv2,Y+.95,zN+.58);
        colA(fi,x1+.8,x2-.8,zN+.1,zN+.62);
        RB.box(mat(0x7a5a44,.8),.4,2.0,RD-2.4,x1+.34,Y+1.0,zC);
        for(var sh=0;sh<4;sh++)for(var bk=0;bk<9;bk++)
          RB.box(books[Math.floor(rnd(seed+sh*9+bk)*books.length)],.3,.34,.09,
            x1+.36,Y+.42+sh*.46,zC-RD/2+1.6+bk*((RD-3.2)/8));
        colA(fi,x1+.1,x1+.6,zC-RD/2+1.1,zC+RD/2-1.1);
      }else if(rm.type==="dorm"){
        var bedAt=function(bx,bz,sd2){
          [[-.44,-.95],[.44,-.95],[-.44,.95],[.44,.95]].forEach(function(o){
            RB.box(steelM,.06,1.85,.06,bx+o[0],Y+.93,bz+o[1])});
          [.42,1.42].forEach(function(by,lv3){
            RB.box(steelM,.95,.07,2.0,bx,Y+by,bz);
            RB.box(whiteM,.88,.13,1.92,bx,Y+by+.1,bz);
            RB.box(blankets[Math.floor(rnd(sd2+lv3)*blankets.length)],.9,.09,1.3,bx,Y+by+.18,bz+.26);
            RB.box(whiteM,.55,.11,.34,bx,Y+by+.18,bz-.72);
            RB.box(steelM,.05,.34,1.9,bx+(bx<cx?.47:-.47),Y+by+.32,bz);
          });
          for(var rg=0;rg<4;rg++)RB.box(steelM,.5,.04,.05,bx,Y+.3+rg*.34,bz+1.02);
          colA(fi,bx-.52,bx+.52,bz-1.02,bz+1.02,1.6);   /* 上铺床面 (A296): 地面跳够不着, 不许穿床 */
        };
        bedAt(x1+.66,zN+1.35,seed+1); bedAt(x2-.66,zN+1.35,seed+5);
        bedAt(x1+.66,zS-1.75,seed+9);
        RB.box(deskTop,1.7,.06,.7,cx,Y+.74,zN+.62);
        RB.box(deskBody,1.5,.62,.56,cx,Y+.39,zN+.62);
        [-.45,.45].forEach(function(o){
          RB.box(chairM,.42,.05,.42,cx+o,Y+.46,zN+1.32);
          RB.box(chairM,.42,.5,.05,cx+o,Y+.74,zN+1.54);
        });
        if(rnd(seed+31)<.5){
          RB.box(shirts[Math.floor(rnd(seed+32)*shirts.length)],.42,.54,.28,cx-.45,Y+.79,zN+1.32);
          heads.push([cx-.45,Y+1.24,zN+1.32]);
          RB.box(hairM,.25,.13,.25,cx-.45,Y+1.36,zN+1.34);
        }
        colA(fi,cx-.9,cx+.9,zN+.25,zN+1.0,.77);   /* 宿舍书桌顶 (A296), 椅子另登记挡死 */
        colA(fi,cx-.75,cx+.75,zN+1.05,zN+1.6);
        RB.box(mat(0x9aa4ae,.55),1.15,2.05,.55,x2-.72,Y+1.03,zS-.55);
        RB.box(steelM,.04,1.8,.03,x2-.72,Y+1.03,zS-.26);
        colA(fi,x2-1.35,x2-.1,zS-.88,zS-.22);
        RB.box(mat(0xc86a8a,.9),.5,.8,.06,x1+.66,Y+1.15,zS-2.82);
      }else if(rm.type==="wc"){
        RB.box(mat(0xdfe9ec,.25),bw,2.1,.05,cx,Y+1.05,zN+.16);
        for(var ws=0;ws<4;ws++){
          var wx2=x1+.85+ws*((bw-1.7)/3);
          RB.box(mat(0x2c5a8a,.45),.06,1.95,1.55,wx2-.62,Y+1.12,zN+.95);
          if(ws===3)RB.box(mat(0x2c5a8a,.45),.06,1.95,1.55,wx2+.62,Y+1.12,zN+.95);
          RB.box(mat(0x35689e,.42),1.16,1.78,.05,wx2+(ws%2?.28:0),Y+1.08,zN+1.72);
          RB.box(whiteM,.5,.1,.62,wx2,Y+.2,zN+.68);
          RB.box(whiteM,.44,.5,.16,wx2,Y+.82,zN+.3);
          colA(fi,wx2-.66,wx2+.66,zN+.15,zN+1.78);
        }
        RB.box(mat(0xdde2e4,.3),2.6,.86,.6,x2-1.7,Y+.43,zS-.55);
        for(var bs=0;bs<3;bs++)RB.tube(whiteM,.24,x2-2.55+bs*.85,Y+.84,zS-.55,x2-2.55+bs*.85,Y+.94,zS-.55);
        RB.box(mat(0xbdd0de,.15),2.5,1.0,.04,x2-1.7,Y+1.9,zS-.17);
        colA(fi,x2-3.05,x2-.35,zS-.9,zS-.2,.86);   /* 洗手台面 (A296) */
      }else if(rm.type==="storage"){
        [-1,1].forEach(function(sd3){
          var shx=sd3<0?x1+.55:x2-.55;
          for(var lv4=0;lv4<4;lv4++){
            RB.box(steelM,.75,.06,RD-2.2,shx,Y+.32+lv4*.56,zC);
            for(var cr=0;cr<6;cr++){
              if(rnd(seed+lv4*6+cr+sd3)<.22)continue;
              RB.box(books[Math.floor(rnd(seed+cr*3+lv4)*books.length)],.52,.4,.52,
                shx,Y+.56+lv4*.56,zC-RD/2+1.7+cr*((RD-3.4)/5));
            }
          }
          colA(fi,shx-.42,shx+.42,zC-RD/2+1.0,zC+RD/2-1.0);
        });
        for(var mt=0;mt<4;mt++)RB.box(mat([0x3a6a8a,0x8a4a52,0x4a7a52,0xc8b490][mt],.9),
          1.7,.16,1.0,cx,Y+.1+mt*.17,zN+1.2);
        colA(fi,cx-.9,cx+.9,zN+.65,zN+1.75,.69);   /* 垫子摞顶 (A296) */
      }else if(rm.type==="canteen"){
        RB.box(steelM,bw*.72,1.06,.85,cx,Y+.53,zN+1.15);
        RB.box(glassM,bw*.72,.62,.05,cx,Y+1.42,zN+1.5);
        for(var mb=0;mb<5;mb++)RB.box(redM,1.5,.72,.05,cx-bw*.3+mb*bw*.15,Y+2.5,zN+.2);
        colA(fi,cx-bw*.37,cx+bw*.37,zN+.65,zN+1.65);
        for(var tx=x1+2.2;tx<x2-1.8;tx+=2.6)for(var tz=zS-1.9;tz>zN+2.6;tz-=2.1){
          RB.box(whiteM,1.9,.06,.95,tx,Y+.74,tz);
          RB.box(steelM,1.6,.62,.7,tx,Y+.38,tz);
          [-.72,.72].forEach(function(o){RB.box(mat(0x8a6a4a,.7),1.9,.06,.32,tx,Y+.46,tz+o)});
          var _occT=rnd(seed+tx*3+tz)<.4;
          if(_occT){
            RB.box(shirts[Math.floor(rnd(seed+tx+tz)*shirts.length)],.42,.52,.28,tx-.4,Y+.78,tz-.72);
            heads.push([tx-.4,Y+1.22,tz-.72]);
            RB.box(hairM,.25,.13,.25,tx-.4,Y+1.34,tz-.7);
          }
          /* 餐桌长凳拆开 (A296): 凳面 .49 踩上去再上桌面 .77;
             北凳坐着人时那条凳挡死, 不许站到人身上 */
          colA(fi,tx-1.0,tx+1.0,tz-.5,tz+.5,.77);
          if(_occT)colA(fi,tx-1.0,tx+1.0,tz-1.0,tz-.5);
          else colA(fi,tx-1.0,tx+1.0,tz-1.0,tz-.5,.49);
          colA(fi,tx-1.0,tx+1.0,tz+.5,tz+1.0,.49);
        }
      }else if(rm.type==="art"){
        RB.box(mat(0x6a4a34,.7),2.6,.55,RD-2.2,x2-1.5,Y+.28,zC);
        RB.box(mat(0x7a2430,.9),.14,2.9,RD-2.2,x2-.35,Y+1.95,zC);
        colA(fi,x2-2.9,x2-.55,zC-RD/2+1.0,zC+RD/2-1.0,.56);   /* 舞台面 (A296) */
        colA(fi,x2-.55,x2-.1,zC-RD/2+1.0,zC+RD/2-1.0);   /* 幕布挡死 */
        for(var sx2=x1+1.6;sx2<x2-3.4;sx2+=1.05)for(var sz2=zS-1.5;sz2>zN+1.1;sz2-=.92){
          RB.box(redM,.52,.1,.52,sx2,Y+.48,sz2);
          RB.box(redM,.1,.62,.52,sx2-.28,Y+.82,sz2);
          RB.box(mat(0x3a2c28,.7),.4,.44,.4,sx2,Y+.22,sz2);
        }
        colA(fi,x1+1.2,x2-3.2,zN+.8,zS-1.1);
      }else if(rm.type==="gym"){
        var court=new THREE.Mesh(new THREE.PlaneGeometry(bw-1.2,RD-1.2),
          mat(0x4a7a5e,.6));
        court.rotation.x=-Math.PI/2; court.position.set(cx,Y+.015,zC);
        court.receiveShadow=true; g.add(court);
        RB.box(whiteM,bw-1.6,.02,.09,cx,Y+.03,zC);
        RB.tube(whiteM,.05,cx,Y+.03,zC,cx,Y+.05,zC);
        RB.box(steelM,.14,3.4,.14,x2-1.1,Y+1.7,zC);
        RB.box(whiteM,.06,1.05,1.8,x2-1.35,Y+3.25,zC);
        RB.tube(redM,.24,x2-1.75,Y+3.02,zC,x2-1.75,Y+3.08,zC);
        colA(fi,x2-1.35,x2-.85,zC-.25,zC+.25);
        for(var bl=0;bl<5;bl++)RB.box(books[bl%books.length],.46,.46,.46,x1+.8,Y+.24,zS-1.2-bl*.85,0,bl*.4);
        colA(fi,x1+.55,x1+1.05,zC-4.85,zC-.95,.47);   /* 墙边球堆实体 (A296) */
      }else if(rm.type==="bath"){
        /* 更衣柜只占西段: 门在房间正中 (cx), 柜排东端离门洞留 1.6m,
           不然柜子整排堵在门后, 玩家推门就撞柜、导航网格也断
           (2026-12-23 全校逐栋自检: 浴室房间不通) */
        RB.box(mat(0x7d8a92,.45),bw*.4,1.86,.45,cx-bw*.28,Y+.96,zS-.6);
        for(var lk=0;lk<bw*.4/.45;lk++)RB.box(mat(0x87959d,.42),.4,.82,.04,
          cx-bw*.28-bw*.2+.24+lk*.45,Y+.55+(lk%2)*.9,zS-.85);   /* 柜门朝房间, 不贴墙 */
        colA(fi,cx-bw*.48,cx-bw*.08,zS-.9,zS-.3);
        for(var sh2=0;sh2<8;sh2++){
          var shx2=x1+1.4+sh2*((bw-2.8)/7);
          RB.box(mat(0xc7d3d6,.35),.06,2.0,1.6,shx2-.8,Y+1.15,zN+.95);
          RB.tube(steelM,.035,shx2,Y+2.35,zN+.35,shx2,Y+2.35,zN+.85);
          RB.tube(steelM,.13,shx2,Y+2.22,zN+.85,shx2,Y+2.34,zN+.85);
          colA(fi,shx2-.85,shx2+.85,zN+.1,zN+1.8);
        }
        RB.box(mat(0xdde2e4,.3),2.8,.86,.6,x2-1.8,Y+.43,zS-.55);
        RB.box(mat(0xbdd0de,.15),2.6,1.0,.04,x2-1.8,Y+1.9,zS-.17);
        colA(fi,x2-3.25,x2-.35,zS-.9,zS-.2,.86);   /* 浴室洗手台此前漏登记实体 (A296) */
      }else{ /* lobby 等 */
        RB.box(mat(0x6a4a34,.6),3.6,1.06,.85,cx,Y+.53,zC+.6);
        RB.box(deskTop,3.8,.06,1.0,cx,Y+1.09,zC+.6);
        RB.box(redM,4.6,1.5,.08,cx,Y+2.35,zN+.2);
        colA(fi,cx-1.95,cx+1.95,zC+.05,zC+1.15,1.12);   /* 前台台面 (A296) */
        [-3.4,3.4].forEach(function(o){
          RB.box(mat(0x4a5a6a,.9),2.2,.5,.85,cx+o,Y+.42,zS-1.3);
          RB.box(mat(0x4a5a6a,.9),2.2,.75,.22,cx+o,Y+.85,zS-.95);
          /* 沙发拆开 (A296): 座面 .67 能站, 靠背挡死; 盆栽此前无实体 */
          colA(fi,cx+o-1.15,cx+o+1.15,zS-1.8,zS-1.06,.67);
          colA(fi,cx+o-1.15,cx+o+1.15,zS-1.06,zS-.8);
          colA(fi,cx+o*1.45-.35,cx+o*1.45+.35,zS-1.55,zS-.85);
          RB.tube(mat(0xa85a3c,.85),.3,cx+o*1.45,Y,zS-1.2,cx+o*1.45,Y+.55,zS-1.2);
          RB.box(mat(0x3f6a38,1),.85,.95,.85,cx+o*1.45,Y+1.1,zS-1.2,0,.5);
        });
      }
    });
  });
}
function buildBuildingInterior(b){
  clearBuilding();
  var g=buildingG;
  /* 真实米制 (官方文件 + 数窗法): 教学楼 5层 层高3.7 (环评/总平面 3栋5层教学楼, 用户确认新建楼不用管、不加入),
     教室段46m + 东西楼梯间/西小厅 ≈ 64m (手册估算 58-64m); 宿舍6层层高3.3,
     行政9层3.9 食堂3层4.2 两馆4.5。走廊净宽 4.4m 含柱, 楼梯间与走廊同深。 */
  var _teach=!!TEACH_LINKS[b.id], _lab=b.id==="lab"||b.id==="labW";
 FLOOR_H=_teach||_lab?3.7:b.id==="admin"?3.9:b.id==="canteen"?4.2:
(b.id==="art"||b.id==="gym")?4.5:b.id==="annexA"?3.6:b.id==="bath"?3.4:3.3;
  var S=stairSpec(FLOOR_H);
  var W=_teach?46:_lab?40:b.id==="admin"?36:b.id==="canteen"?30:b.id==="art"?34:
    b.id==="gym"?30:b.id==="annexA"?22:b.id==="bath"?20:b.id==="teacher"?34:36;
  var D=4.4, stairW=S.len;
  var entranceX=-W/2+6.3;
  var RD=_teach||_lab?8.8:(b.id==="art"||b.id==="gym")?10.5:b.id==="canteen"?11:
    b.id==="bath"?8.5:(b.id==="admin"||b.id==="annexA")?7.8:7.6;
  bState={b:b,W:W,D:D,stairW:stairW,stair:S,entranceX:entranceX,doors:[],stairs:[],
    roomDepth:RD,roomsByFloor:[],roomCols:b.floors.map(function(){return []}),
    corrCols:b.floors.map(function(){return []}),   /* 走廊道具实体 (A292) */
    flights:b.floors.length-1+(b.roof?1:0),
    xMin:(_teach?-W/2-4.6:-W/2)-S.len, xMax:W/2+S.len};
  var wallM=mat(0xf1ebdc,.96), lowM=mat(0xb7c0b2,.55), colM=mat(0xf6f0de,.88);
  /* 房间带 (走廊北墙 z=-D/2 以北) 按层分带 (A160), 走廊与北墙
     本身不分带; 显隐在 checkThresholds 按玩家高度切 */
  var RB=geoBatch(g,function(x,y,z){
    return z<-D/2-.1?roomBandOf(y,FLOOR_H):null}), __heads=[];
  buildInteriorContext(b);   /* 楼外院落/对面楼/行道树: 开敞走廊看得见风景 */
  b.floors.forEach(function(fl,fi){
    var Y=fi*FLOOR_H;
    /* 房间布局 (门/窗/隔墙共用一张表): 教室前后门东前西后 (用户确认),
       走廊窗在两扇门之间, 窗后就是真教室 */
    var layout=roomLayout(b,fl);
    bState.roomsByFloor[fi]=layout;
    var doors=[];
    layout.forEach(function(lay){
      var pair=lay.doors.length===2?{back:lay.doors[0].x,front:lay.doors[1].x}:null;
      lay.doors.forEach(function(d){
        doors.push({room:lay.room,x:d.x,fi:fi,open:0,which:d.which,pair:pair,lay:lay});
      });
    });
    doors.sort(function(a,b2){return a.x-b2.x});
    bState.doors.push(doors);
    /* 北墙已被门洞/窗占掉的区间: 之后所有牌子/白板/消火栓只许落在真墙垛上, 不悬空不挡门窗 */
    var wallUsed=doors.map(function(dr){return [dr.x-.78,dr.x+.78]});
    layout.forEach(function(lay){lay.wins.forEach(function(w){
      wallUsed.push([w.x-w.w/2-.16,w.x+w.w/2+.16])})});
    function wallSpot(width,preferEast){
      var segs=[], cur=-W/2;
      wallUsed.slice().sort(function(a,b2){return a[0]-b2[0]}).forEach(function(u){
        if(u[0]>cur)segs.push([cur,u[0]]); cur=Math.max(cur,u[1]);});
      if(cur<W/2)segs.push([cur,W/2]);
      var fit=segs.filter(function(q){return q[1]-q[0]>=width+.12});
      if(!fit.length)return null;
      var seg=preferEast?fit[fit.length-1]:fit[0];
      var cx=preferEast?seg[1]-width/2-.06:seg[0]+width/2+.06;
      if(seg[1]-seg[0]<width+1.2)cx=(seg[0]+seg[1])/2;   /* 窄垛居中挂 */
      wallUsed.push([cx-width/2-.06,cx+width/2+.06]);
      return cx;
    }
    /* 走廊楼板只到楼梯口 (洞口由楼梯间自己收), 600 地砖真实尺度 */
    slabMesh(g,W,D,0,Y,0);
    box(W,.2,.34,mat(0xd8cfb8,.9),0,Y-.12,D/2+.14,g);              /* 板边檐口 */
    box(W,.46,.32,mat(0xeae2cf,.92),0,Y+FLOOR_H-.45,D/2,g).castShadow=false;  /* 走廊边梁 */
    /* 北墙: 门洞+窗洞全是真洞口 (wallWithHoles 分段), 窗上玻璃透明,
       走廊里隔着窗看见的是真课桌黑板, 不再是贴图假窗 */
    var _ops=[];
    doors.forEach(function(dr){_ops.push([dr.x-.66+W/2,dr.x+.66+W/2,0,2.5])});
    layout.forEach(function(lay){lay.wins.forEach(function(w){
      _ops.push([w.x-w.w/2+W/2,w.x+w.w/2+W/2,w.y1,w.y2])})});
    wallWithHoles(W,FLOOR_H,_ops,function(uC,yC,uL,yL){
      RB.box(wallM,uL,yL,.26,uC-W/2,Y+yC,-D/2);
      if(yC-yL/2<1.15)RB.box(lowM,uL,Math.min(yL,1.15-(yC-yL/2)),.3,
        uC-W/2,Y+(yC-yL/2)+Math.min(yL,1.15-(yC-yL/2))/2,-D/2);
    });
    layout.forEach(function(lay,ri2){lay.wins.forEach(function(w){
      var wh=w.y2-w.y1, wy=Y+(w.y1+w.y2)/2, frameM2=mat(0x2e3a36,.5);
      var gl=new THREE.Mesh(new THREE.PlaneGeometry(w.w,wh),
        __stdMat({color:w.frost?0xdcebe8:0xbdd4e2,transparent:true,
          opacity:w.frost?.72:.16,roughness:.08,metalness:.2,side:THREE.DoubleSide,
          emissive:w.frost?0xcfe0da:0x000000,emissiveIntensity:w.frost?.35:0}));
      gl.position.set(w.x,wy,-D/2); g.add(gl);
      RB.box(frameM2,w.w+.14,.1,.32,w.x,Y+w.y2+.03,-D/2);
      RB.box(mat(0xe8e0cc,.8),w.w+.3,.07,.44,w.x,Y+w.y1-.04,-D/2+.05);
      [-w.w/2-.03,w.w/2+.03].forEach(function(o){RB.box(frameM2,.09,wh,.32,w.x+o,wy,-D/2)});
      var bays2=Math.max(2,Math.round(w.w/.92));
      for(var q2=1;q2<bays2;q2++)RB.box(frameM2,.065,wh,.08,w.x-w.w/2+w.w*q2/bays2,wy,-D/2);
      RB.box(frameM2,w.w,.065,.08,w.x,Y+w.y1+wh*.72,-D/2);
      if((fi+ri2)%2===0&&lay.room.type==="class"){
        var pot=new THREE.Mesh(new THREE.CylinderGeometry(.13,.1,.2,10),mat(0xa85a3c,.85));
        pot.position.set(w.x+w.w/2-.35,Y+w.y1+.08,-D/2+.26); g.add(pot);
        var lv=new THREE.Mesh(new THREE.IcosahedronGeometry(.24,1),
          __stdMat({color:0x3f6a38,roughness:1,flatShading:true}));
        lv.position.set(w.x+w.w/2-.35,Y+w.y1+.34,-D/2+.26); g.add(lv);
      }
    })});
    doors.forEach(function(dr){
      box(1.6,FLOOR_H-2.5,.26,wallM,dr.x,Y+2.5+(FLOOR_H-2.5)/2,-D/2,g).castShadow=false;
      box(1.5,.14,.4,mat(0x4a3426,.8),dr.x,Y+2.52,-D/2,g);
      [-.72,.72].forEach(function(o){box(.13,2.55,.4,mat(0x4a3426,.8),dr.x+o,Y+1.27,-D/2,g)});
      /* 门后是真房间 (buildDoorRooms), 不再放发光假面 */
      var leaf=new THREE.Group(); leaf.position.set(dr.x-.64,Y,-D/2); g.add(leaf);
      var leafM=mat(dr.room.type==="empty"?0x3a322c:0x3d2c22,.55);
      /* 门扇分段拼, 小窗是真洞口+玻璃 (整块门板贴玻璃还是假) */
      box(1.26,1.42,.08,leafM,.64,.71,0,leaf);
      box(1.26,.24,.08,leafM,.64,2.3,0,leaf);
      box(.2,.76,.08,leafM,.11,1.8,0,leaf);
      box(.2,.76,.08,leafM,1.17,1.8,0,leaf);
      box(1.1,.06,.1,mat(0x222a33,.5),.64,1.28,0,leaf);
      box(.34,.2,.1,mat(0xe8e6dc,.6),1.0,2.14,.02,leaf).castShadow=false;  /* 门上小贴牌 */
      /* 门上小窗是真玻璃: 关着门也能看见里面课桌, 不是一块发光黄板 */
      box(.86,.76,.03,__stdMat({
        color:0xaecad8,transparent:true,opacity:.25,roughness:.1,metalness:.2,
        side:THREE.DoubleSide}),.64,1.8,0,leaf).castShadow=false;
      box(.05,.76,.06,mat(0x2a2018,.6),.64,1.8,0,leaf).castShadow=false;
      box(.86,.05,.06,mat(0x2a2018,.6),.64,1.8,0,leaf).castShadow=false;
      box(.3,.5,.03,mat(0xb9bec6,.35),1.08,1.05,-.06,leaf).castShadow=false;  /* 内侧推板 */
      var knob=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),
        __stdMat({color:0xc9ced4,roughness:.25,metalness:.8}));
      knob.position.set(1.14,1.05,.13); leaf.add(knob);
      dr.leaf=leaf;
      if(dr.which!=="back"){   /* 班牌/门牌挂前门门楣上方, 贴在过梁墙面上 */
        var pm=plateMesh(dr.room.n); pm.position.set(dr.x,Y+2.92,-D/2+.15); g.add(pm);
        box(1.78,.5,.05,mat(0x4a3426,.7),dr.x,Y+2.92,-D/2+.11,g).castShadow=false;
      }
      if(dr.room.mine&&dr.which!=="back"){
        var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:.8,
          depthWrite:false,blending:THREE.AdditiveBlending}));
        sp.scale.set(3.2,3.2,1); sp.position.set(dr.x,Y+2.2,-D/2+.7); g.add(sp);
      }
    });
    /* 走廊窗已是真洞口 (见上方北墙), 旧贴图假窗删除 */
    /* 南侧开敞走廊: 4.2m 柱距白柱 (柱础/柱头) + 1.1m 深棕栏板 + 金字, 无玻璃看院落 */
    var railM2=mat(0x6e4a3a,.9);
    for(var cx=-W/2;cx<=W/2+.01;cx+=4.2){
      var px=Math.min(W/2,cx), colW=TEACH_LINKS[b.id]?.52:.42;   /* 教学楼白粗柱 (照片) */
      box(colW,FLOOR_H,colW,colM,px,Y+FLOOR_H/2,D/2,g);
      box(.56,.14,.56,mat(0xe0d4b8,.88),px,Y+FLOOR_H-.78,D/2,g).castShadow=false;
      box(.3,.4,D-.4,mat(0xeae2cf,.92),px,Y+FLOOR_H-.42,0,g).castShadow=false;  /* 横梁 */
    }
    var _open=!!TEACH_LINKS[b.id], _gap=_open?2.3:1.15;   /* 教学楼敞开走廊式入口, 没有门 */
    if(fi===0){
      var s1=(entranceX-_gap)-(-W/2), s2=W/2-(entranceX+_gap);
      var groundRail=_open?mat(0x8d979f,.8):railM2;   /* 一楼灰色栏板 (照片), 上层深棕 */
      box(s1,1.1,.17,groundRail,-W/2+s1/2,Y+.55,D/2,g);
      box(s2,1.1,.17,groundRail,entranceX+_gap+s2/2,Y+.55,D/2,g);
      box(s1,.09,.3,colM,-W/2+s1/2,Y+1.14,D/2,g);
      box(s2,.09,.3,colM,entranceX+_gap+s2/2,Y+1.14,D/2,g);
      /* 入口: 教学楼=4.6m敞开门洞+梁+楼名牌+台阶, 直接步行进出; 其他楼照旧双开门 */
      box(_gap*2,FLOOR_H-3.05,.24,wallM,entranceX,3.05+(FLOOR_H-3.05)/2,D/2,g).castShadow=false;
      if(!_open)box(3.0,.11,1.35,mat(0x333f52,.55),entranceX,2.88,D/2+.62,g);
      box(_gap*2+.3,.18,.42,colM,entranceX,3.02,D/2,g);
      var epm=plateMesh(b.n,false); epm.scale.set(_open?1.7:1.3,1.05,1);
      epm.position.set(entranceX,Math.min(3.32,FLOOR_H-.24),D/2+.14); g.add(epm);   /* 贴入口过梁墙面 */
      bState.entryLeaves=[];
      (_open?[]:[-1,1]).forEach(function(sd){
        var leaf=new THREE.Group(); leaf.position.set(entranceX+sd*1.08,0,D/2); g.add(leaf);
        box(1.04,2.62,.08,__stdMat({color:0x39505e,roughness:.12,
          metalness:.3,transparent:true,opacity:.82}),-sd*.52,1.31,0,leaf);
        box(1.04,.14,.11,mat(0x22262c,.5),-sd*.52,2.56,0,leaf);
        box(1.04,.3,.11,mat(0x22262c,.5),-sd*.52,.15,0,leaf);
        box(.09,2.62,.12,mat(0x22262c,.5),-sd*1.0,1.31,0,leaf);
        box(.05,.72,.05,mat(0xc9ced4,.28),-sd*.88,1.15,.13,leaf);
        bState.entryLeaves.push({g:leaf,sd:sd});
      });
      for(var st=0;st<3;st++)box(_open?5.6:3.8,.15,.4,mat(0x9a958c,.9),entranceX,-.04-st*.13,D/2+.45+st*.36,g);
    }else{
      box(W,1.1,.17,railM2,0,Y+.55,D/2,g);
      box(W,.09,.3,colM,0,Y+1.14,D/2,g);
      box(W,.13,.2,mat(0x4c362c,.9),0,Y+.07,D/2,g).castShadow=false;
      if(typeof snow!=="undefined"&&snow)box(W,.09,.32,mat(0xe9edf2,.95),0,Y+1.23,D/2,g);
    }
    var _gw=fi===0?W/2-(entranceX+_gap)-1:W*.8;
    var gold=new THREE.Mesh(new THREE.PlaneGeometry(_gw,.6),__stdMat({transparent:true,
      map:railGoldTex(),roughness:.45,metalness:.3}));
    gold.position.set(fi===0?entranceX+_gap+.5+_gw/2:0,Y+.56,D/2+.11);
    if(!(fi===0&&_open))g.add(gold);   /* 金字只在上层红栏板, 一楼灰栏板没有 */
    /* 走廊内侧确证 (走廊标语牌.jpg + 2026-12-22 雪夜视频):
       白瓷砖栏板内侧(大砖缝) + 黑色电缆桥架吊杆 + 逐柱标语牌 +
       低位绿色安全出口灯(小人+箭头+防护网) + 柱上小插座 + 梁下灯带 */
    var _tileM=TEACH_LINKS[b.id]?__stdMat({roughness:.32,
      map:inTex("corrTile",256,256,function(c,W2,H2){
        c.fillStyle="#eef0ec";c.fillRect(0,0,W2,H2);
        for(var ty=0;ty<2;ty++)for(var tx=0;tx<2;tx++){
          c.fillStyle=(tx+ty)%2?"#e9ebe6":"#f2f3ef";c.fillRect(tx*128+2,ty*128+2,124,124);}
        c.strokeStyle="rgba(150,152,146,.8)";c.lineWidth=3;
        for(var ti2=0;ti2<=2;ti2++){c.beginPath();c.moveTo(ti2*128,0);c.lineTo(ti2*128,H2);c.stroke();
          c.beginPath();c.moveTo(0,ti2*128);c.lineTo(W2,ti2*128);c.stroke();}
        c.fillStyle="rgba(170,168,158,.16)";
        for(var ts=0;ts<26;ts++)c.fillRect((ts*67)%W2,214+(ts*29)%38,26,5); /* 底部蹭痕 */
      },Math.max(2,Math.round(W/2.4)),1)}):mat(0xf2f0ea,.9);
    if(fi===0){ var _a=(entranceX-_gap)+W/2, _b=W/2-(entranceX+_gap);
      if(_a>.1)box(_a,1.06,.05,_tileM,-W/2+_a/2,Y+.55,D/2-.12,g).castShadow=false;
      box(_b,1.06,.05,_tileM,entranceX+_gap+_b/2,Y+.55,D/2-.12,g).castShadow=false;
    }else box(W,1.06,.05,_tileM,0,Y+.55,D/2-.12,g).castShadow=false;
    box(W,.09,.34,mat(0x2a2d32,.6),0,Y+FLOOR_H-.34,D/2-.85,g).castShadow=false;  /* 电缆桥架 */
    box(W,.05,.2,mat(0x1c1f24,.6),0,Y+FLOOR_H-.44,D/2-.85,g).castShadow=false;
    for(var hx=-W/2+2;hx<W/2;hx+=4.2){
      box(.05,.3,.05,mat(0x2a2d32,.6),hx,Y+FLOOR_H-.16,D/2-.85,g).castShadow=false;
      box(.018,.62,.018,mat(0x3a3d42,.6),hx+1.1,Y+FLOOR_H-.34,D/2-.62,g).castShadow=false; /* 桥架旁垂杆 */
      box(.018,.5,.018,mat(0x3a3d42,.6),hx+2.3,Y+FLOOR_H-.4,D/2-.62,g).castShadow=false;
    }
    if(TEACH_LINKS[b.id]){ /* 梁下通长灯带 (黄昏照: 梁内侧一线白光) */
      box(W,.05,.07,__stdMat({color:0xffffff,
        emissive:0xfff2da,emissiveIntensity:1.5}),0,Y+FLOOR_H-.7,D/2-.3,g).castShadow=false;
      box(W,.09,.12,mat(0xd8dce0,.5),0,Y+FLOOR_H-.64,D/2-.3,g).castShadow=false;
    }
    var _colXs=[];
    for(var _cx=-W/2;_cx<=W/2+.01;_cx+=4.2)_colXs.push(Math.min(W/2,_cx));
    /* 两块确证柱牌交替挂满每根柱: 自成羽翼/不仰云梯 (黄昏照) 与
       放下紧张与畏惧/带上信心和细致 (雪夜视频一楼); 红字绿波底 */
    function pillarSignTex(key,colA,colB){
      return inTex(key,220,420,function(c,W2,H2){
        c.fillStyle="#f7f5ee";c.fillRect(0,0,W2,H2);
        c.strokeStyle="#9aa39c";c.lineWidth=4;c.strokeRect(4,4,W2-8,H2-8);
        var gr=c.createLinearGradient(0,H2-120,0,H2);
        gr.addColorStop(0,"#e8e4c8");gr.addColorStop(.55,"#7fae8e");gr.addColorStop(1,"#1e5c46");
        c.fillStyle=gr;c.beginPath();c.moveTo(4,H2-64);
        c.quadraticCurveTo(W2*.45,H2-118,W2-4,H2-52);c.lineTo(W2-4,H2-4);c.lineTo(4,H2-4);
        c.closePath();c.fill();
        c.fillStyle="#b3271c";c.textAlign="center";c.textBaseline="middle";
        var fs=colA.length>4?37:44, step=colA.length>4?46:58;
        c.font="900 "+fs+"px 'Kaiti SC','KaiTi','Songti SC',serif";
        colA.split("").forEach(function(ch,i){c.fillText(ch,150,52+i*step)});
        colB.split("").forEach(function(ch,i){c.fillText(ch,70,52+i*step)});
      });
    }
    var _signTexes=TEACH_LINKS[b.id]?[
      pillarSignTex("pillarsign","自成羽翼","不仰云梯"),
      pillarSignTex("pillarsign2","放下紧张与畏惧","带上信心和细致")]:null;
    var _exitTex=inTex("corrExit",300,110,function(c,W2,H2){
      c.fillStyle="#06281a";c.fillRect(0,0,W2,H2);
      c.fillStyle="#19e07a";c.strokeStyle="#19e07a";c.lineCap="round";
      c.beginPath();c.arc(96,26,11,0,7);c.fill();                    /* 逃生小人 */
      c.lineWidth=11;c.beginPath();
      c.moveTo(92,42);c.lineTo(78,68);c.lineTo(58,92);                /* 躯干+后腿 */
      c.moveTo(78,68);c.lineTo(104,78);c.lineTo(112,100);            /* 前腿 */
      c.moveTo(90,48);c.lineTo(64,60);c.moveTo(90,48);c.lineTo(116,56); /* 双臂 */
      c.stroke();
      c.lineWidth=13;c.beginPath();c.moveTo(168,55);c.lineTo(252,55);c.stroke(); /* 箭头 */
      c.beginPath();c.moveTo(238,28);c.lineTo(276,55);c.lineTo(238,82);c.closePath();c.fill();
      c.font="700 26px 'PingFang SC','Microsoft YaHei',sans-serif";c.textAlign="left";
      c.fillText("安全出口",14,100);
      c.strokeStyle="rgba(10,12,14,.85)";c.lineWidth=2;              /* 防护网 */
      for(var gx=6;gx<W2;gx+=18){c.beginPath();c.moveTo(gx,0);c.lineTo(gx,H2);c.stroke()}
      for(var gy=6;gy<H2;gy+=18){c.beginPath();c.moveTo(0,gy);c.lineTo(W2,gy);c.stroke()}
    });
    _colXs.forEach(function(sx2,ci){
      if(_signTexes&&Math.abs(sx2-entranceX)>_gap+.5){
        var sp=new THREE.Mesh(new THREE.PlaneGeometry(.44,1.16),
          __stdMat({map:_signTexes[(ci+fi)%2],roughness:.65}));
        box(.47,1.22,.035,mat(0xb9beb8,.5),sx2,Y+2.04,D/2-.27,g).castShadow=false; /* 银框背板贴柱面 */
        sp.position.set(sx2,Y+2.04,D/2-.295); sp.rotation.y=Math.PI; g.add(sp);
        box(.11,.11,.03,mat(0xe6e2d4,.6),sx2,Y+1.28,D/2-.27,g).castShadow=false;   /* 牌下小插座 */
        box(.05,.05,.035,mat(0x4a4d52,.6),sx2,Y+1.28,D/2-.285,g).castShadow=false;
      }
      if(ci%3===1&&!(fi===0&&Math.abs(sx2+1.5-entranceX)<_gap+.6)){
        var ex2=new THREE.Mesh(new THREE.PlaneGeometry(.46,.17),
          __stdMat({map:_exitTex,emissive:0xffffff,
            emissiveMap:_exitTex,emissiveIntensity:.85,roughness:.4}));
        box(.5,.21,.05,mat(0x2c3036,.55),sx2+1.5,Y+.34,D/2-.15,g).castShadow=false;
        ex2.position.set(sx2+1.5,Y+.34,D/2-.185); ex2.rotation.y=Math.PI; g.add(ex2);
      }
    });
    /* 立德楼一楼走廊 (2026-12-22 雪夜视频): 栏板内侧两行红横幅 +
       栏杆下成排蓝桶装水 + 雪天栏板顶/地面飘雪脚印; 入口跨留空不挡门 */
    if(b.id==="lide"&&fi===0){
      var _segs=[[entranceX+_gap+.4,W/2-.5]];
      var _lines=["贵在坚持、难在坚持、成在坚持，高考冲刺",
                  "用汗水浇灌希望，用拼搏铸就梦想"];
      _segs.forEach(function(seg){
        var _len=seg[1]-seg[0], _cx=(seg[0]+seg[1])/2;
        _lines.forEach(function(txt,li){
          var _tex=inTex("corrBanner"+li,2048,128,function(c,W2,H2){
            var gr=c.createLinearGradient(0,0,0,H2);
            gr.addColorStop(0,"#c22418");gr.addColorStop(.5,"#a81a10");gr.addColorStop(1,"#8e140c");
            c.fillStyle=gr;c.fillRect(0,0,W2,H2);
            c.fillStyle="rgba(0,0,0,.18)";
            for(var fx2=0;fx2<W2;fx2+=128)c.fillRect(fx2,0,26,H2);   /* 布褶阴影 */
            c.fillStyle="#ffd94e";c.textAlign="center";c.textBaseline="middle";
            c.font="900 76px 'Songti SC','STSong','SimSun',serif";
            c.shadowColor="rgba(0,0,0,.45)";c.shadowOffsetY=3;
            c.fillText(txt,W2/2,H2/2+4);
          });
          var _geo=new THREE.PlaneGeometry(_len,.44,32,1), _pos=_geo.attributes.position;
          for(var vi=0;vi<_pos.count;vi++){
            var vx=_pos.getX(vi);
            _pos.setY(vi,_pos.getY(vi)-Math.sin((vx/_len+.5)*Math.PI)*.045); /* 布面中垂 */
            _pos.setZ(vi,Math.sin((vx/_len+.5)*Math.PI*6)*.012);             /* 轻褶 */
          }
          _geo.computeVertexNormals();
          var _bm=new THREE.Mesh(_geo,__stdMat({map:_tex,roughness:.88}));
          _bm.position.set(_cx,Y+.86-li*.47,D/2-.2); _bm.rotation.y=Math.PI; g.add(_bm);
          [-1,1].forEach(function(sd){  /* 两端系绳到柱/栏板顶 */
            box(.025,.34,.025,mat(0xd8d2c2,.9),_cx+sd*(_len/2-.08),Y+1.16-li*.47,D/2-.18,g).castShadow=false;
          });
        });
        if(typeof snow!=="undefined"&&snow){
          box(_len,.09,.34,mat(0xf2f4f8,1),_cx,Y+1.23,D/2,g).castShadow=false; /* 栏板顶积雪 */
          var _snowFloor=new THREE.Mesh(new THREE.PlaneGeometry(_len,1.15),
            __stdMat({transparent:true,roughness:.95,
              map:inTex("corrSnowFloor",1024,128,function(c,W2,H2){
                c.clearRect(0,0,W2,H2);
                c.fillStyle="rgba(238,242,248,.96)";c.fillRect(0,0,W2,H2*.72);
                var gr=c.createLinearGradient(0,H2*.55,0,H2);
                gr.addColorStop(0,"rgba(238,242,248,.9)");gr.addColorStop(1,"rgba(238,242,248,0)");
                c.fillStyle=gr;c.fillRect(0,H2*.55,W2,H2*.45);
                c.fillStyle="rgba(176,164,140,.55)";               /* 踩化露出的地砖 */
                for(var fp=0;fp<46;fp++){
                  var fx3=(fp*97)%W2, fy3=14+(fp*53)%(H2-34);
                  c.beginPath();c.ellipse(fx3,fy3,17,7,(fp%5)*.6,0,7);c.fill();
                }
              })}));
          _snowFloor.rotation.x=-Math.PI/2; _snowFloor.rotation.z=Math.PI;
          _snowFloor.position.set(_cx,Y+.015,D/2-.72); _snowFloor.receiveShadow=true; g.add(_snowFloor);
        }
      });
      /* 桶装水一排靠栏板 (视频: 蓝桶成对, 雪天桶顶积雪) */
      var _barrelM=__stdMat({color:0x5a7f96,roughness:.32,
        transparent:true,opacity:.94});
      [-10.5,-6.2,-1.8,2.6,7.1,11.6,16.2,20.4].forEach(function(bx,bi){
        [0,.44].forEach(function(off,oi){
          if(oi&&bi%3===2)return;                       /* 不是每处都成对, 有疏有密 */
          var bg=new THREE.Group(); bg.position.set(bx+off,Y,D/2-.62-(oi?.1:0)); g.add(bg);
          /* 桶装水逐只登记实体带顶高 (A297): 旧版靠 teachCollide
             一条 lz 钳制线整段挡人, 跳起来也过不去、站不上去,
             钳制线还比桶身宽一截。改同走廊道具一把尺胶囊推出。 */
          bState.corrCols[fi].push({x1:bx+off-.19,x2:bx+off+.19,
            z1:D/2-.62-(oi?.1:0)-.19,z2:D/2-.62-(oi?.1:0)+.19,h:.6});
          var body=new THREE.Mesh(new THREE.CylinderGeometry(.165,.18,.44,14),_barrelM);
          body.position.y=.23; body.castShadow=true; bg.add(body);
          var rib=new THREE.Mesh(new THREE.TorusGeometry(.172,.014,6,20),_barrelM);
          rib.rotation.x=Math.PI/2; rib.position.y=.3; bg.add(rib);
          var neck=new THREE.Mesh(new THREE.CylinderGeometry(.05,.105,.13,12),_barrelM);
          neck.position.y=.51; bg.add(neck);
          var cap2=new THREE.Mesh(new THREE.CylinderGeometry(.052,.052,.045,10),
            mat(bi%2?0xb3271c:0x2c5a8a,.5));
          cap2.position.y=.59; bg.add(cap2);
          if(typeof snow!=="undefined"&&snow){
            var scap=new THREE.Mesh(new THREE.CylinderGeometry(.15,.185,.07,14),mat(0xf2f4f8,1));
            scap.position.y=.48; bg.add(scap);
          }
        });
      });
    }
    /* 走廊吊灯 (吊杆+灯盘+灯管) + 班级风采 + 饮水机 + 分类垃圾桶 */
    for(var lx=-W/2+2.1;lx<W/2;lx+=4.2){
      [-.7,.7].forEach(function(o){
        box(.025,.34,.025,mat(0x8a8e94,.5),lx+o,Y+FLOOR_H-.38,0,g).castShadow=false;});
      box(1.7,.07,.3,mat(0xd8dce0,.45),lx,Y+FLOOR_H-.58,0,g).castShadow=false;
      [-.08,.08].forEach(function(o){
        var tube=new THREE.Mesh(new THREE.CylinderGeometry(.032,.032,1.56,8),
          __stdMat({color:0xffffff,emissive:0xfff4dc,emissiveIntensity:1.7}));
        tube.rotation.z=Math.PI/2; tube.position.set(lx,Y+FLOOR_H-.66,o); g.add(tube);
      });
    }
    var _boardX=wallSpot(2.1,false), _wbXs=TEACH_LINKS[b.id]?
      [wallSpot(1.38,false),wallSpot(1.38,true)].filter(function(q){return q!=null}):[],
      _fhX=wallSpot(1.35,true), _fountX=wallSpot(.55,true), _trashX=wallSpot(1.1,false);
    if(_boardX!=null){
      var board=new THREE.Mesh(new THREE.PlaneGeometry(2.0,1.17),__stdMat({
        map:classBoardTex(),roughness:.8}));
      board.position.set(_boardX,Y+2.02,-D/2+.17); g.add(board);
      box(2.1,1.27,.06,mat(0x6a4a34,.7),_boardX,Y+2.02,-D/2+.12,g).castShadow=false;
      /* 班级风采薄牌带底高登记 (A297, A292 记的未做): 牌面下沿
         1.43 米、伸出墙面 .15 米, 北墙钳制只挡中心到墙前 .26 米,
         贴墙走肩膀正好擦进牌面。现在牌前中心退到 .39 米滑过去。 */
      bState.corrCols[fi].push({x1:_boardX-1.05,x2:_boardX+1.05,
        z1:-D/2-.3,z2:-D/2+.15,yb:1.43});
    }
    if(_fountX!=null){
      /* 盒子北边伸进墙里 (A292): 只登记机身时贴北墙走中心在盒内
         离北面最近, 胶囊把人往北推出盒子、正好推进北墙里;
         伸进墙后最近面变南面/西面, 贴墙走被机身挡住、绕南边过。 */
      bState.corrCols[fi].push({x1:_fountX-.2,x2:_fountX+.2,z1:-D/2-.3,z2:-D/2+.62});   /* 饮水机实体 (A292) */
      box(.4,1.0,.4,mat(0xe8eaec,.35),_fountX,Y+.5,-D/2+.42,g);
      box(.3,.22,.06,mat(0x33424e,.4),_fountX,Y+.78,-D/2+.64,g).castShadow=false;
      var bt=new THREE.Mesh(new THREE.CylinderGeometry(.16,.16,.44,12),
        __stdMat({color:0x7ab0d8,transparent:true,opacity:.72,roughness:.15}));
      bt.position.set(_fountX,Y+1.24,-D/2+.42); g.add(bt);
    }
    /* 分类垃圾桶: 北墙没空垛就靠南栏板放 (柱边), 总之有墙靠、不挡门 */
    var _trashZ=_trashX!=null?-D/2+.45:D/2-.48;
    if(_trashX==null)_trashX=_colXs[Math.min(2,_colXs.length-1)]+1.1;
    /* 靠墙那侧同样伸进墙/栏板里, 免得胶囊把人推进墙 (A292) */
    bState.corrCols[fi].push({x1:_trashX-.51,x2:_trashX+.51,
      z1:_trashZ<0?-D/2-.3:_trashZ-.21,z2:_trashZ<0?_trashZ+.21:D/2+.3,h:.86});   /* 分类垃圾桶实体带盖高 (A292/A296) */
    [[0x1e6a44,-.28],[0x33424e,.28]].forEach(function(q){
      box(.46,.78,.38,mat(q[0],.6),_trashX+q[1],Y+.39,_trashZ,g);
      box(.5,.08,.42,mat(0x2c3036,.6),_trashX+q[1],Y+.82,_trashZ,g);
    });
    if(TEACH_LINKS[b.id]){ /* 走廊白板 (视频-1716); 用户更正: 走廊一般不摆课桌, 视频里是特殊情况, 不常设 */
      _wbXs.forEach(function(bx2,bi){
        var wb=new THREE.Mesh(new THREE.PlaneGeometry(1.3,1.0),__stdMat({
          map:inTex("corrwhite",360,252,function(c,W2,H2){
            c.fillStyle="#f4f6f4";c.fillRect(0,0,W2,H2);
            c.strokeStyle="#9aa0a8";c.lineWidth=8;c.strokeRect(4,4,W2-8,H2-8);
            c.strokeStyle="rgba(60,80,120,.55)";c.lineWidth=3;
            for(var r=0;r<5;r++){c.beginPath();
              for(var x=30;x<W2-50-((r*53)%90);x+=14)
                c.lineTo(x,48+r*40+Math.sin(x*.3+r)*4);
              c.stroke()}
            c.fillStyle="#c0271c";c.font="700 30px 'PingFang SC',sans-serif";
            c.fillText("今日任务",28,36);
          }),roughness:.35}));
        wb.position.set(bx2,Y+1.95,-D/2+.17); g.add(wb);   /* 钉在两间教室之间的墙垛上 */
        box(1.38,1.08,.05,mat(0x8a8e94,.5),bx2,Y+1.95,-D/2+.12,g).castShadow=false;
        bState.corrCols[fi].push({x1:bx2-.69,x2:bx2+.69,
          z1:-D/2-.3,z2:-D/2+.15,yb:1.45});   /* 白板薄牌同班级风采一把尺 (A297) */
      });
    }
    /* 消火栓箱 (走廊照: 黄红标识 + 灭火器下层) */
    var fh=new THREE.Mesh(new THREE.PlaneGeometry(1.25,2.35),__stdMat({
      map:inTex("firebox",300,564,function(c,W2,H2){
        c.fillStyle="#9aa0a8";c.fillRect(0,0,W2,H2);
        c.fillStyle="#f2c914";c.fillRect(12,12,W2-24,300);
        c.fillStyle="#c0271c";c.fillRect(24,44,128,58);c.fillRect(160,44,W2-184,58);
        c.fillStyle="#ffffff";c.textAlign="center";
        c.font="900 40px sans-serif";c.fillText("消火栓",88,88);
        c.font="900 30px sans-serif";c.fillText("火警 119",W2/2+62,86);
        c.fillStyle="#f6f2e6";c.fillRect(24,116,W2-48,150);
        c.fillStyle="#c0271c";c.font="700 24px sans-serif";
        c.fillText("消防安全四个能力",W2/2,148);
        c.fillStyle="#5a6068";
        for(var l=0;l<5;l++)c.fillRect(44,172+l*18,W2-88-(l%3)*36,8);
        c.fillStyle="#c0271c";c.fillRect(12,282,W2-24,30);
        c.fillStyle="#d87a1e";c.fillRect(12,326,W2-24,58);
        c.fillStyle="#ffffff";c.font="900 42px sans-serif";c.fillText("灭火器",W2/2,370);
        c.fillStyle="#f2c914";c.fillRect(12,392,W2-24,158);
        c.fillStyle="#22242a";
        [60,140,220].forEach(function(x,i){
          c.fillStyle="#c0271c";c.fillRect(x-14,440,28,66);
          c.fillStyle="#22242a";c.fillRect(x-4,420,8,22);
          c.beginPath();c.moveTo(x+4,424);c.lineTo(x+34,404+i*8);c.lineTo(x+38,414+i*8);c.lineTo(x+6,434);c.fill();
        });
      }),roughness:.5}));
    if(_fhX!=null){
      bState.corrCols[fi].push({x1:_fhX-.675,x2:_fhX+.675,z1:-D/2-.3,z2:-D/2+.15});   /* 消火栓箱实体 (A292) */
      fh.position.set(_fhX,Y+1.42,-D/2+.17); g.add(fh);
      box(1.35,2.45,.1,mat(0x8d9299,.45),_fhX,Y+1.42,-D/2+.1,g).castShadow=false;
    }
  });
  /* 每栋多层楼两部楼梯 (用户 2026-12-21): 东端 + 西端, 同一套真实双跑模板,
     教学楼西楼梯在连廊小厅西边; 其余楼型两端落位为按疏散常规估算, 官方文件无详图。 */
  bState.stairs.push(buildStairwell({x0:W/2,dir:1,label:"东楼梯"}));
  if(!TEACH_LINKS[b.id]&&b.floors.length>1)
    bState.stairs.push(buildStairwell({x0:-W/2,dir:-1,label:"西楼梯"}));
  /* 门后真房间带: 每层每间真建 (课桌黑板北窗/上下铺/工位), 批量实例化 */
  buildDoorRooms(b,RB,__heads);
  RB.flush();
  buildFanMeshes(g);
  if(__heads.length){
    /* 人头也按层分带 (A160): 以前整栋楼坐着的学生头一个实例网格
       全画, 现在跟房间带同进退 */
    var _headByBand={};
    __heads.forEach(function(hp){
      var hb=roomBandOf(hp[1],FLOOR_H);
      (_headByBand[hb]||(_headByBand[hb]=[])).push(hp)});
    Object.keys(_headByBand).forEach(function(hb){
      var list=_headByBand[hb];
      var headIm=new THREE.InstancedMesh(new THREE.SphereGeometry(.115,12,10),
        mat(0xe0b490,.75),list.length);
      var _hm=new THREE.Matrix4();
      list.forEach(function(hp,hi){_hm.makeTranslation(hp[0],hp[1],hp[2]);headIm.setMatrixAt(hi,_hm)});
      headIm.instanceMatrix.needsUpdate=true; headIm.castShadow=false;
      headIm.userData.__band=+hb; g.add(headIm);
    });
  }
  /* 顶板盖住走廊+房间带 (旧版只盖走廊, 顶层教室直接见天) + 女儿墙压顶 */
  var topY=b.floors.length*FLOOR_H;
  slabMesh(g,W,D+RD+.4,0,topY+.22,-RD/2);
  box(W,.5,.3,mat(0xdcc49c,.9),0,topY+.45,D/2+.1,g);
  box(W,.5,.3,mat(0xdcc49c,.9),0,topY+.45,-D/2-RD-.1,g);
  /* 走廊里的人: 散步 + 上下楼梯 */
  if(TEACH_LINKS[b.id])buildTeachWest(b);   /* 西楼梯+连廊+男女厕 */
  var nW=mode==="gao"?5:3;
  for(var wi=0;wi<nW;wi++){
    var isYue=wi===0&&!!TEACH_LINKS[b.id];          /* 教学楼走廊: 岳主任巡楼, 直奔西头连廊 */
    var p=isYue?yueProps(person(YUE_LOOK)):
      person(wi===0?teacherLooks[0]:npcLooks[(wi*3+1)%npcLooks.length]);
    if(isYue){var yt=nameSprite("岳主任",1.35,"#ffe2a0"); yt.position.y=2.0; p.add(yt)}
    p.userData.indoorPerson=true;   /* 走廊里不哈气 (A39) */
    g.add(p);
    var lv=isYue?Math.min(2,b.floors.length-1):wi%b.floors.length;
    p.position.set(-W/2+4+wi*4,lv*FLOOR_H,(wi%2)?.95:-.95);
    bWalkers.push({g:p,t:wi*7.3,speed:isYue?2.3:1.5+wi*.22,lv:lv,dir:wi%2?1:-1,stair:wi<2&&b.floors.length>1,yue:!!isYue});
  }
  buildNavPilot();   /* 导航网格: 全校可进楼栋共用同一套生成器 */
  /* 收集按层分带的对象 (A160), checkThresholds 按玩家高度切显隐 */
  bState.__roomBands=[]; bState.__bandKey=null;
  g.children.forEach(function(c){
    if(c.userData.__band!=null)bState.__roomBands.push({o:c,band:c.userData.__band,slab:false});
    else if(c.userData.__slabBand!=null)bState.__roomBands.push({o:c,band:c.userData.__slabBand,slab:true});
  });
  return bState;
}
function buildingSurfaceY(x,z,curY){
  var st=bState, cands=[];
  if(st.teach&&Math.abs(z)>st.D/2+.05&&Math.abs(x-st.teach.bridgeX)<3.6){
    st.b.floors.forEach(function(f,i){cands.push(i*FLOOR_H)});
  }else{
    var inStair=false;
    (st.stairs||[]).forEach(function(q){ if(stairCandidates(q,x,z,cands))inStair=true; });
    if(!inStair){
      st.b.floors.forEach(function(f,i){cands.push(i*FLOOR_H)});
      /* 家具顶面也是落点 (A296): 跳上课桌/储物柜/垃圾桶/桶装水
         站得住, 不再沉回地板被胶囊推出。只查脚下这一层
         (buildingColLevel 取整, 站柜上跳不串到上一层家具)。 */
      var _lv=buildingColLevel(curY,FLOOR_H,st.b.floors.length);
      var _top=roomTopRel(st.roomCols[_lv]||[],x,z,curY-_lv*FLOOR_H);
      var _top2=roomTopRel(st.corrCols[_lv]||[],x,z,curY-_lv*FLOOR_H);
      if(_top2!=null&&(_top==null||_top2>_top))_top=_top2;
      if(_top!=null)cands.push(_lv*FLOOR_H+_top);
    }
  }
  if(!cands.length)return curY;
  /* 连续性选面: 只在脚下合理高差内选最近的面 (上一步台阶/下一级踏步),
     不许因为横穿梯井或跳跃就被吸到另一跑/另一层的面上 (穿模根源之一);
     真的传送落点由 enter/back 函数直接写 y, 不靠这里猜。 */
  var near=cands.filter(function(c){return c-curY<.62&&curY-c<1.05});
  var pool=near.length?near:cands;
  return pool.reduce(function(a,c){return Math.abs(c-curY)<Math.abs(a-curY)?c:a},pool[0]);
}
function currentLevel(){
  if(!bState)return 0;
  return Math.max(0,Math.min(bState.b.floors.length-1,Math.round(player.position.y/FLOOR_H)));
}
