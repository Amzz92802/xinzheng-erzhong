/* 重生之我在新郑二中上高三 · 01b-ground-buildings.js
   地面道路/操场篮球场/建筑外观/石牌坊大门
   2026-12-23 继续拆分: index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
/* ============ ground, roads, courts ============ */
/* 草地重做 (2026-12-21 微信: 草地太假, 整片纯色平面): 一块贴图 = 4m x 4m 真草坪——
大斑驳 (深浅绿/泛黄/踩秃露土) 先打底, 再一根根画草叶 (弯的, 深浅粗细不一),
夹三叶草和枯叶点。色块和草叶都按九宫格回绕, 拼起来没有接缝、看不出重复格子。
凡是草面都走 __grassMat(宽,深), 按真实米数重复, 不再整片拉伸成纯色。 */
var __grassTex=canvasTex(512,512,function(g,W,H){
var seed=20261221; function R(){seed=(seed*16807)%2147483647;return seed/2147483647}
function wrap(fn){for(var a=-1;a<=1;a++)for(var b=-1;b<=1;b++)fn(a*W,b*H)}
g.fillStyle="#4c683a"; g.fillRect(0,0,W,H);
var patches=["#435e33","#557343","#3e5a30","#5f7d47","#4a6636","#677f45","#54683a"];
for(var i=0;i<80;i++)(function(){ /* 生长不匀的大斑驳 */
var x=R()*W,y=R()*H,r=26+R()*95,c=patches[(R()*patches.length)|0],a=.35+R()*.45;
wrap(function(ox,oy){var gr=g.createRadialGradient(x+ox,y+oy,2,x+ox,y+oy,r);
gr.addColorStop(0,c); gr.addColorStop(1,"rgba(76,104,58,0)");
g.globalAlpha=a; g.fillStyle=gr; g.beginPath(); g.arc(x+ox,y+oy,r,0,7); g.fill(); g.globalAlpha=1});
})();
for(i=0;i<26;i++)(function(){ /* 泛黄枯草窝 */
var x=R()*W,y=R()*H,r=12+R()*38;
wrap(function(ox,oy){var gr=g.createRadialGradient(x+ox,y+oy,1,x+ox,y+oy,r);
gr.addColorStop(0,"rgba(158,142,88,.75)"); gr.addColorStop(1,"rgba(158,142,88,0)");
g.fillStyle=gr; g.beginPath(); g.arc(x+ox,y+oy,r,0,7); g.fill()});
})();
for(i=0;i<14;i++)(function(){ /* 踩秃露土的小块 */
var x=R()*W,y=R()*H,r=5+R()*15;
wrap(function(ox,oy){var gr=g.createRadialGradient(x+ox,y+oy,1,x+ox,y+oy,r);
gr.addColorStop(0,"rgba(112,94,68,.9)"); gr.addColorStop(.7,"rgba(100,88,62,.55)");
gr.addColorStop(1,"rgba(100,88,62,0)");
g.fillStyle=gr; g.beginPath(); g.arc(x+ox,y+oy,r,0,7); g.fill()});
})();
var blades=["#38522a","#426030","#4e7038","#5a7f42","#678c4c","#74965a","#2f4824","#81995c"];
g.lineCap="round";
for(i=0;i<6500;i++){ /* 草叶: 一根根弯着画, 方向长短全乱 */
var x=R()*W,y=R()*H,a=R()*Math.PI*2,l=4+R()*9,bend=(R()-.5)*1.1;
g.strokeStyle=blades[(R()*blades.length)|0]; g.globalAlpha=.55+R()*.45;
g.lineWidth=.8+R()*1.3;
g.beginPath(); g.moveTo(x,y);
g.quadraticCurveTo(x+Math.cos(a)*l*.55,y+Math.sin(a)*l*.55,
x+Math.cos(a+bend)*l,y+Math.sin(a+bend)*l); g.stroke();
}
g.globalAlpha=1;
for(i=0;i<900;i++){ /* 枯黄草茎 */
var x2=R()*W,y2=R()*H,a2=R()*Math.PI*2,l2=3+R()*7;
g.strokeStyle=R()<.5?"rgba(176,158,102,.8)":"rgba(150,132,82,.8)"; g.lineWidth=.9;
g.beginPath(); g.moveTo(x2,y2); g.lineTo(x2+Math.cos(a2)*l2,y2+Math.sin(a2)*l2); g.stroke();
}
for(i=0;i<260;i++){ /* 三叶草 + 偶尔一朵小白花 */
var x3=R()*W,y3=R()*H;
g.fillStyle="#5d8148";
for(var k=0;k<3;k++){g.beginPath();
g.arc(x3+Math.cos(k*2.1)*2.4,y3+Math.sin(k*2.1)*2.4,2.2,0,7); g.fill()}
if(R()<.14){g.fillStyle="rgba(240,238,224,.95)"; g.beginPath(); g.arc(x3,y3,1.7,0,7); g.fill();
g.fillStyle="#d8b64a"; g.beginPath(); g.arc(x3,y3,.8,0,7); g.fill()}
}
for(i=0;i<500;i++){g.fillStyle=R()<.5?"rgba(60,50,36,.5)":"rgba(140,124,92,.45)"; /* 土粒枯叶渣 */
g.fillRect(R()*W,R()*H,1.6+R()*2.4,1.2+R()*1.8)}
});
__grassTex.wrapS=__grassTex.wrapT=THREE.RepeatWrapping;
function __grassMat(w,d,tint){
var t=__grassTex.clone(); t.needsUpdate=true;
t.wrapS=t.wrapT=THREE.RepeatWrapping;
t.repeat.set(Math.max(.6,w/4),Math.max(.6,d/4)); /* 一格 4 米, 草叶是真草叶大小 */
t.offset.set((Math.abs(Math.sin(w*12.9+d*7.7))%1),(Math.abs(Math.cos(w*5.3-d*11.1))%1));
var m=__stdMat({map:t,roughness:1,color:tint||0xffffff});
/* 四季地面登记 (A38): 记原色, 季节倍数乘上去; 迟建的草面立刻按当前季 */
window.__grassMats=window.__grassMats||[];
window.__grassMats.push({m:m,base:[m.color.r,m.color.g,m.color.b]});
if(window.__treeLookCur){var L=window.__treeLookCur.grass,b=window.__grassMats[window.__grassMats.length-1].base;
  m.color.setRGB(b[0]*L[0],b[1]*L[1],b[2]*L[2]);}
return m;
}
var grassMat=__grassMat(1300,1200);  /* 校外大地后面换土色, 这份主要给室内楼外地面克隆用 */
var ground=new THREE.Mesh(new THREE.PlaneGeometry(1300,1200),grassMat);
ground.rotation.x=-Math.PI/2; ground.receiveShadow=true; __freeze(ground); scene.add(ground);
var snowGround=new THREE.Mesh(new THREE.PlaneGeometry(1300,1200),__stdMat({color:0xe8edf4,roughness:.95}));
snowGround.rotation.x=-Math.PI/2; snowGround.position.y=.02; snowGround.receiveShadow=true; snowGround.visible=false; __freeze(snowGround); scene.add(snowGround);

function flat(w,d,material,x,z,y,ry){
  var geo=new THREE.PlaneGeometry(w,d);
  if(material&&material.userData&&material.userData.texName){
    var sc=material.userData.texScale, uv=geo.attributes.uv;
    for(var i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w/sc,uv.getY(i)*d/sc);
  }
  var m=new THREE.Mesh(geo,material);
  m.rotation.x=-Math.PI/2; if(ry)m.rotation.z=ry; m.position.set(x,y||.05,z); m.receiveShadow=true; __freeze(m); scene.add(m); return m;
}
var roadMat=photoMat("concrete",3.2,0xa8adb2,1);   /* 校内路: 混凝土路面, 纹理一格3.2m */
var paveMat=photoMat("pave-plaza",1.6,0xdccbb6,1);  /* 院落暖灰铺砖 (门内广场照片) */

var plazaMat=photoMat("pave-plaza",1.6,0xe8e6e2,.95); /* 行政楼前广场: 真实花岗岩铺砖 */
var concreteMat=photoMat("concrete",3.2,0xcaccc8,1);
var asphaltMat=photoMat("asphalt",3.4,0xbfc3c8,1);
/* ================= 总平面真实米制校准 (2026-12-21) =================
   依据: 官方总平面/环评 (占地98887.53㎡; 教学3栋5层 实验2栋5层 艺术中心2层
   行政9层局部7层 女宿2栋6层 男宿2栋6层 教师公寓6层 食堂3层; 风雨操场H=15.55m)
   + 用户卫星图量测 (操场外宽≈94m 定标, 教学楼≈64m 与室内数窗法互证, 误差约±8%)
   + 新建楼图纸只作尺度参照 (教学5层20.25m/宿舍4层14.8m), 新建楼本身不加入。
   校准前 -> 校准后: 校园 246x216m -> 284x336m (南北原压约1/3, 这轮拉开);
   教学楼 38-44x12-13m/17m高 -> 64x13.5m/18.5m (层高3.7, 与室内约64m一致), 楼间距32m 院落净宽18.5m;
   实验楼 28-36m -> 46x13m; 行政 9层31m -> 35.1m (层高3.9) 翼楼8层改7层27.3m;
   艺术馆 30x22 -> 46x34, 体育馆 30x22 -> 44x32 (总高约16m, 对齐H=15.55);
   宿舍 34-36m/20.4m -> 58x14.5m/19.8m (6层x3.3); 食堂 38x18 -> 46x28/13.2m
   (2026-12-22 用户看白模纠正: 食堂是正方体 -> 平面改 36x36m 正方形, 面积与46x28基本一致,
   东墙x=-63/北墙z=62不动向南长; 浴室北移7m北墙z=62与食堂北墙齐平;
   实验楼东侧相连成U型, 东翼13m深纵贯南北两栋);
   操场 74x102 -> 94x164 (8道, 分道约1.25m, 足球场68x103m); 篮球场56x34 (3块28x15级)。
   仍保留的压缩: 卫星量测本身±8%; 校园西南弧形边界与校外道路为近似;
   楼内仍是独立坐标的真实米制模板 (走廊+双楼梯), 进深未与室外逐墙对齐。 */
/* campus roads: east gate axis, ring, spurs (真实米制) */
flat(86,13,roadMat,95,8,.05);            /* gate -> plaza */
flat(9,326,roadMat,-18,0,.05);           /* 操场与教学楼之间的南北路 */
flat(172,8.5,roadMat,49,-44,.05);        /* 教学楼南横路 (止于操场东广场, 不穿跑道) */
flat(272,8.5,roadMat,-2,58,.05);         /* 宿舍北横路 */
flat(7.5,326,roadMat,127,0,.04);         /* 东侧南北路 */
flat(170,8,roadMat,52,-158,.05);         /* 北环路 (教学/实验楼北, 不压操场北弯道) */
flat(192,8,roadMat,34,160,.05);          /* 南环路 (止于西南弧形围墙内) */
flat(62,74,plazaMat,97,8,.07);           /* 行政楼前灰色铺装大广场 */
flat(26,20,plazaMat,122,8,.07);          /* gate inner court */
/* outside: Fengtai Rd (east), Xihuan Rd (SW arc approximated) */
var asphalt=asphaltMat;
flat(22,620,asphalt,155,0,.03);
for(var li=-300;li<310;li+=12)flat(.5,5,mat(0xe8e4d4,1),155,li,.06);
var arc=new THREE.Mesh(new THREE.RingGeometry(214,237,64,1,Math.PI*.82,Math.PI*.8),asphalt);
arc.rotation.x=-Math.PI/2; arc.position.set(40,.03,-20);   /* 西环路弧线贴西南围墙外 (卫星图) */ arc.receiveShadow=true; scene.add(arc);

/* ============ 操场 + 篮球场 (2026-12-21 按用户航拍正射帧逐项核对) ============
   航拍确证: 砖红跑道; 北端草皮+两条白色跳远沙坑, 南端整片砖红半圆;
   足球场深浅绿横条纹; 西侧露天青蓝座席看台(无顶棚)+中央肉粉色主席台;
   西南一排蓝色乒乓球台; 篮球场紧贴操场正南, 一排五块蓝边灰绿场。
   第五轮搜索的红背景板/看台棚/南小看台在航拍里都不存在, 已删除。 */
var trackTex=canvasTex(1280,2240,function(g,W,H){
g.scale(2,2); W=640; H=1120; /* 双倍分辨率画, 草叶和塑胶颗粒都看得清 */
g.clearRect(0,0,W,H);
  function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
  g.fillStyle="#b35a44"; rr(4,4,W-8,H-8,(W-8)/2); g.fill();          /* 砖红塑胶 */
  for(var n=0;n<2600;n++){g.fillStyle=n%2?"rgba(150,70,50,.35)":"rgba(200,120,95,.3)";
    g.fillRect((n*73)%W,(n*149)%H,3,3)}
  /* 内场: 北草皮半圆 / 南砖红半圆 (航拍就是这么分) */
  g.save(); rr(82,82,W-164,H-164,(W-164)/2); g.clip();
  g.fillStyle="#6d8a4e"; g.fillRect(0,0,W,H/2);
  g.fillStyle="#ac5540"; g.fillRect(0,H/2,W,H/2);
 (function(){ /* 北半圆天然草: 斑驳+草叶+枯黄, 不是一块绿 */
var sd=76123; function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
for(var i=0;i<120;i++){var x=R()*W,y=R()*H/2,r=10+R()*46;
var gr=g.createRadialGradient(x,y,1,x,y,r);
gr.addColorStop(0,["rgba(84,108,58,.8)","rgba(122,146,82,.75)","rgba(150,140,92,.55)","rgba(70,96,52,.8)"][(R()*4)|0]);
gr.addColorStop(1,"rgba(109,138,78,0)"); g.fillStyle=gr;
g.beginPath(); g.arc(x,y,r,0,7); g.fill()}
g.lineCap="round";
for(i=0;i<3500;i++){var bx=R()*W,by=R()*H/2,a=R()*6.28,l=2+R()*4.5;
g.strokeStyle=["#4a6536","#5a7a42","#6d8c50","#7f9c5e","#3e5a2e"][(R()*5)|0];
g.globalAlpha=.5+R()*.5; g.lineWidth=.8;
g.beginPath(); g.moveTo(bx,by); g.lineTo(bx+Math.cos(a)*l,by+Math.sin(a)*l); g.stroke()}
g.globalAlpha=1;
})();
g.restore();
  var fx=96,fy=196,fw=W-192,fh=H-392;
  for(var s2=0;s2<18;s2++){ /* 剪草条纹: 深浅交替, 每条里还有明暗过渡 */
var _sy=fy+fh*s2/18, _sh=fh/18+1;
var _gr=g.createLinearGradient(0,_sy,0,_sy+_sh);
if(s2%2){_gr.addColorStop(0,"#356b38");_gr.addColorStop(.5,"#3e7a40");_gr.addColorStop(1,"#356b38")}
else{_gr.addColorStop(0,"#4f8a44");_gr.addColorStop(.5,"#5b9a4c");_gr.addColorStop(1,"#4f8a44")}
g.fillStyle=_gr; g.fillRect(fx,_sy,fw,_sh);
}
(function(){ /* 人造草也不能是纯色: 草丝+橡胶颗粒+磨损 */
var sd=99431; function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
g.save(); g.beginPath(); g.rect(fx,fy,fw,fh); g.clip();
for(var i=0;i<90;i++){var x=fx+R()*fw,y=fy+R()*fh,r=8+R()*40; /* 深浅不匀 */
var gr=g.createRadialGradient(x,y,1,x,y,r);
gr.addColorStop(0,R()<.5?"rgba(40,84,42,.35)":"rgba(116,166,92,.30)");
gr.addColorStop(1,"rgba(80,130,70,0)"); g.fillStyle=gr;
g.beginPath(); g.arc(x,y,r,0,7); g.fill()}
[[W/2,H/2,52],[W/2,fy+40,44],[W/2,fy+fh-40,44],[W/2,fy+8,30],[W/2,fy+fh-8,30]].forEach(function(q){
var gr2=g.createRadialGradient(q[0],q[1],1,q[0],q[1],q[2]); /* 中圈/门前踩磨损 */
gr2.addColorStop(0,"rgba(146,138,96,.5)"); gr2.addColorStop(1,"rgba(146,138,96,0)");
g.fillStyle=gr2; g.beginPath(); g.arc(q[0],q[1],q[2],0,7); g.fill()});
g.lineCap="round";
for(i=0;i<9000;i++){var bx=fx+R()*fw,by=fy+R()*fh,a=R()*6.28,l=1.6+R()*3.2;
g.strokeStyle=["#2e5f30","#3a7238","#478544","#579650","#6aa860","#264f28"][(R()*6)|0];
g.globalAlpha=.45+R()*.55; g.lineWidth=.75;
g.beginPath(); g.moveTo(bx,by); g.lineTo(bx+Math.cos(a)*l,by+Math.sin(a)*l); g.stroke()}
g.globalAlpha=1;
for(i=0;i<2200;i++){g.fillStyle=R()<.6?"rgba(46,40,34,.55)":"rgba(196,184,150,.5)"; /* 黑胶粒+石英砂 */
g.fillRect(fx+R()*fw,fy+R()*fh,1.3,1.3)}
g.restore();
})();
  /* 北端两条跳远助跑道+沙坑 (白色长条) */
  [W/2-104,W/2+72].forEach(function(x){
    g.fillStyle="#a34c38"; g.fillRect(x,96,30,86);
    g.fillStyle="#e6ddc8"; g.fillRect(x-3,120,36,58);
    g.strokeStyle="rgba(120,105,80,.8)"; g.lineWidth=3; g.strokeRect(x-3,120,36,58);
  });
  for(var i=0;i<9;i++){g.strokeStyle="rgba(250,244,230,.92)";g.lineWidth=2.4;
    rr(8+i*9.5,8+i*9.5,W-16-i*19,H-16-i*19,(W-16-i*19)/2);g.stroke()}  /* 8 道分道线 */
  g.strokeStyle="rgba(255,255,255,.95)";g.lineWidth=4;g.strokeRect(fx,fy,fw,fh);
  g.beginPath();g.moveTo(fx,H/2);g.lineTo(fx+fw,H/2);g.stroke();
  g.beginPath();g.arc(W/2,H/2,62,0,Math.PI*2);g.stroke();
  g.fillStyle="#fff";g.beginPath();g.arc(W/2,H/2,5,0,7);g.fill();
  g.strokeRect(W/2-112,fy,224,92); g.strokeRect(W/2-112,fy+fh-92,224,92);
  g.strokeRect(W/2-50,fy,100,36); g.strokeRect(W/2-50,fy+fh-36,100,36);
  g.beginPath();g.arc(W/2,fy+70,58,.35,Math.PI-.35);g.stroke();
  g.beginPath();g.arc(W/2,fy+fh-70,58,Math.PI+.35,Math.PI*2-.35);g.stroke();
  /* 百米起跑线 + 道次号 (东直道南段) */
  g.fillStyle="rgba(255,255,255,.95)"; g.fillRect(W-84,H/2+150,78,5);
  g.font="700 26px Georgia";g.textAlign="center";
  for(i=0;i<8;i++){g.save();g.translate(W-76+i*9.5+4,H/2+182);g.rotate(-Math.PI/2);
    g.fillText(String(i+1),0,9);g.restore()}  /* 道次号朝东直道外侧读, 不再横躺镜像 */
});
window.__trackMat=__stdMat({map:trackTex,transparent:true,roughness:1,emissive:0xffffff,emissiveMap:trackTex,emissiveIntensity:0});
flat(94,164,__trackMat,-83,-80,.08);   /* 夜里高杆灯照亮球场: applySky 按 lamp 推 emissive */
mapRects.push({x:-83,z:-80,w:94,d:164,c:"#b35a44",name:"操场",oval:true});
/* 西看台: 露天青蓝座席四段 + 中央肉粉主席台 (航拍, 无顶棚无背景板) */
(function(){
  var grp=new THREE.Group(); grp.position.set(-133,0,-80); scene.add(grp);
  var conc=mat(0xb9b4a8,1), cyan=mat(0x1d9ec9,.6), cyan2=mat(0x35b4da,.6);
  [-46,-24,24,46].forEach(function(cz,bi){
    for(var i=0;i<8;i++){
      box(1.15,.62+i*.58,19,conc,-i*1.12,(.62+i*.58)/2,cz,grp);       /* 混凝土阶梯 */
      box(.62,.34,18.4,i%2?cyan:cyan2,-i*1.12+.1,.82+i*.58,cz,grp).castShadow=false; /* 青蓝座席排 */
      box(.1,.42,18.4,cyan,-i*1.12-.28,1.05+i*.58,cz,grp).castShadow=false;
      /* 露天座席雪盖 (A329): 雪夜屋顶绿篱都白了, 青蓝座席排
         和椅背顶以前光秃秃, 像雪单单绕开看台下 */
      addSnowSlab(-133-i*1.12+.1,.99+i*.58,-80+cz,.62,18.4);
      addSnowSlab(-133-i*1.12-.28,1.26+i*.58,-80+cz,.14,18.4);
    }
    box(.35,5.4,19.4,conc,-8.6,2.7,cz,grp);                           /* 后墙 */
    addSnowSlab(-141.6,5.4,-80+cz,.4,19.4);
    [-9.7,9.7].forEach(function(o){box(9.4,1.1,.35,conc,-4,.55,cz+o,grp);
      addSnowSlab(-137,1.1,-80+cz+o,9.4,.4)}); /* 侧挡墙 */
    var rail=box(.07,.07,19,mat(0xc8ccd2,.3),.75,1.25,cz,grp); rail.castShadow=false;
    for(var r2=0;r2<9;r2++)box(.05,1.1,.05,mat(0xb9bec6,.35),.75,.6,cz-8.8+r2*2.2,grp).castShadow=false;
  });
  /* 主席台: 肉粉色台身 + 正面宽台阶 + 低后墙 (航拍颜色, 不挂字不做红板) */
  var salmon=mat(0xc98a72,.9), salmonD=mat(0xb5765e,.9);
  box(8.6,2.6,17,salmon,-3.4,1.3,0,grp);
  box(9.2,.35,17.6,salmonD,-3.4,2.75,0,grp);
  box(.6,2.0,17,salmon,-7.6,3.7,0,grp);                               /* 低后墙 */
  box(.9,.28,17.4,salmonD,-7.6,4.82,0,grp);
  for(var st=0;st<6;st++)box(.85,.44,6.4,st%2?salmon:salmonD,1.4+st*.8,2.45-st*.43,0,grp); /* 正面台阶 */
  [-6.8,6.8].forEach(function(cz){                                     /* 两侧小台阶 */
    for(var s3=0;s3<5;s3++)box(.8,.5,2.6,salmon,.8+s3*.75,2.3-s3*.5,cz,grp);
  });
  box(1.0,.08,9.5,mat(0x6a4a34,.7),-4.6,3.72,0,grp);                  /* 主席桌 */
  box(.9,.74,9.3,mat(0x8e3a2c,.95),-4.6,3.3,0,grp);
  /* 主席台雪盖 (A329): 台面/桌面/低后墙顶/台阶 tread 同座席一把尺 */
  addSnowSlab(-136.4,2.93,-80,9.2,17.6);
  addSnowSlab(-137.6,3.76,-80,1.0,9.5);
  addSnowSlab(-140.6,4.96,-80,.95,17.4);
  for(var st3=0;st3<6;st3++)
    addSnowSlab(-133+1.4+st3*.8,2.67-st3*.43,-80,.85,6.4);
  [-6.8,6.8].forEach(function(cz){
    for(var s5=0;s5<5;s5++)
      addSnowSlab(-133+.8+s5*.75,2.55-s5*.5,-80+cz,.8,2.6)});
  for(var ch=0;ch<7;ch++)box(.52,.92,.52,mat(0x3c4658,.8),-5.7,3.4,-4.2+ch*1.4,grp);
  [-8.2,8.2].forEach(function(cz){                                     /* 台侧不锈钢栏杆 */
    box(8.4,.07,.07,mat(0xc8ccd2,.3),-3.4,3.95,cz,grp).castShadow=false;
    for(var rp=0;rp<8;rp++)box(.05,1.0,.05,mat(0xb9bec6,.35),-7.2+rp*1.1,3.45,cz,grp).castShadow=false;
  });
  /* 看台不是一堵墙 (同学反馈矮台阶绕路): 八级混凝土阶梯逐级走上去,
     主席台从正面宽台阶上, 后墙和台身侧面仍上不去 */
  [-46,-24,24,46].forEach(function(cz){
    for(var i=0;i<8;i++)
      colliders.push({x1:-133-i*1.12-.58,x2:-133-i*1.12+.58,z1:-80+cz-9.5,z2:-80+cz+9.5,h:.62+i*.58});
    colliders.push({x1:-141.9,x2:-141.3,z1:-80+cz-9.7,z2:-80+cz+9.7});   /* 后墙 */
    [-9.7,9.7].forEach(function(o){                                      /* 侧挡墙实体 (A280): 以前从看台侧面能穿墙进出 */
      colliders.push({x1:-141.7,x2:-132.3,z1:-80+cz+o-.18,z2:-80+cz+o+.18,h:1.1})});
    colliders.push({x1:-132.31,x2:-132.19,z1:-80+cz-9.5,z2:-80+cz+9.5,h:1.29}); /* 前栏杆: 挡腰不挡跳, 跳得过去上第一级 */
  });
  for(var st2=0;st2<6;st2++)
    colliders.push({x1:-133+1.4+st2*.8-.45,x2:-133+1.4+st2*.8+.45,z1:-83.2,z2:-76.8,h:2.67-st2*.43});
  colliders.push({x1:-141.0,x2:-131.8,z1:-88.8,z2:-71.2,h:2.93});        /* 主席台面, 只能踩台阶上 */
  [-6.8,6.8].forEach(function(cz){                                       /* 两侧小台阶实体 (A280): 以前只有正面台阶能踩, 侧面五级全穿身;
       每级向东延 .35 同正面台阶一把尺——顶级东边与台面盒边齐平时,
       胶囊被台面推住、脚下高度升不上去, 侧面登台会卡死在顶级前 */
    for(var s4=0;s4<5;s4++)
      colliders.push({x1:-133+.8+s4*.75-.4,x2:-133+.8+s4*.75+.75,
        z1:-80+cz-1.3,z2:-80+cz+1.3,h:2.55-s4*.5})});
  colliders.push({x1:-138.1,x2:-137.1,z1:-84.75,z2:-75.25,h:3.76});      /* 主席桌: 台上走动不再穿桌, 跳得上桌面 */
  colliders.push({x1:-138.96,x2:-138.44,z1:-84.46,z2:-75.54,h:3.86});    /* 主席椅一排同理 */
  var s=nameSprite("操场 · 西看台",12.5); s.position.set(-83,14,-80); scene.add(s); labelSprites.push(s);
  /* 西南一排蓝色乒乓球台 (航拍小蓝方块阵列) */
  for(var t2=0;t2<8;t2++){
    var tx=-141+(t2%2)*4.6, tz=-26+Math.floor(t2/2)*7;
    var tg=new THREE.Group(); tg.position.set(tx,0,tz); scene.add(tg);
    box(1.53,.07,2.74,mat(0x1e4a7a,.45),0,.76,0,tg);
    box(1.6,.03,2.8,mat(0xf0f0ea,.6),0,.72,0,tg);
    box(1.7,.16,.03,mat(0x2c3138,.7),0,.88,0,tg);                     /* 球网 */
    [[-.65,-1.2],[.65,-1.2],[-.65,1.2],[.65,1.2]].forEach(function(o){
      box(.07,.74,.07,mat(0x4a5058,.5),o[0],.37,o[1],tg)});
    colliders.push({x1:tx-.85,x2:tx+.85,z1:tz-1.45,z2:tz+1.45,h:.8});   /* 乒乓台跳得上去 */
    addSnowSlab(tx,.8,tz,1.53,2.74);   /* 台面雪盖, 球网从雪里戳出来 (A329) */
  }
})();
/* goals */
[-128.5,-31.5].forEach(function(gz,gi){
  var g2=new THREE.Group(); g2.position.set(-83,0,gz); g2.rotation.y=gi?Math.PI:0; scene.add(g2);
  var wm=mat(0xf2f2ee,.5);
  [-3.66,3.66].forEach(function(x){var c=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.44,8),wm);c.position.set(x,1.22,0);c.castShadow=true;g2.add(c)});
  var bar=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,7.44,8),wm); bar.rotation.z=Math.PI/2; bar.position.y=2.44; g2.add(bar);
  var net=new THREE.Mesh(new THREE.PlaneGeometry(7.3,2.3),__stdMat({color:0xffffff,
    transparent:true,opacity:.22,side:THREE.DoubleSide,roughness:.9}));
  net.position.set(0,1.15,-1.1); net.rotation.x=.18; g2.add(net);
  [-3.66,3.66].forEach(function(x){var d=box(.06,.06,1.5,wm,x,2.2,-.7,g2); d.rotation.x=.3});
  /* 球门实体 (A279): 两根门柱和后网以前全能穿身, 钻进球门
     能从网里直接走出去。门柱无 h 挡死, 球网带 h=网高,
     球滚进网里弹回来、跳起来也翻不过网顶 */
  [-3.66,3.66].forEach(function(x){
    colliders.push({x1:-83+x-.14,x2:-83+x+.14,z1:gz-.14,z2:gz+.14})});
  var netZ=gz+(gi?1.1:-1.1);
  colliders.push({x1:-86.65,x2:-79.35,z1:netZ-.09,z2:netZ+.09,h:2.3});
  /* 横梁实体 (A284): 梁在 2.44 米, 跳起来头顶 2.59 米正好穿梁;
     带底高登记, 地面钻球门不挡、跳起挡、球砸梁反弹。 */
  colliders.push({x1:-86.66,x2:-79.34,z1:gz-.09,z2:gz+.09,yb:2.38,h:2.5});
  addSnowSlab(-83,2.5,gz,7.44,.16);   /* 横梁雪盖 (A329) */
});
/* 篮球场: 紧贴操场正南一排五块 (航拍: 蓝边 + 灰绿场面 + 蓝色限制区) */
var courtTex=canvasTex(1400,500,function(g,W,H){
  g.fillStyle="#2a5d8f";g.fillRect(0,0,W,H);
  for(var k=0;k<5;k++){
    var x=16+k*278,y=16,w=252,h=H-32;
    g.fillStyle="#5d7d74";g.fillRect(x,y,w,h);                         /* 灰绿场面 */
    for(var n=0;n<500;n++){g.fillStyle=n%2?"rgba(70,100,90,.4)":"rgba(125,150,138,.35)";
      g.fillRect(x+(n*67)%w,y+(n*131)%h,4,3)}
    g.fillStyle="#2a5d8f";                                             /* 蓝色限制区 */
    g.fillRect(x+w*.35,y,w*.3,86); g.fillRect(x+w*.35,y+h-86,w*.3,86);
    g.beginPath();g.arc(x+w/2,y+86,38,0,Math.PI);g.fill();
    g.beginPath();g.arc(x+w/2,y+h-86,38,Math.PI,Math.PI*2);g.fill();
    g.strokeStyle="rgba(255,255,255,.95)";g.lineWidth=4;g.strokeRect(x,y,w,h);
    g.beginPath();g.moveTo(x,H/2);g.lineTo(x+w,H/2);g.stroke();
    g.beginPath();g.arc(x+w/2,H/2,40,0,Math.PI*2);g.stroke();
    g.strokeRect(x+w*.35,y,w*.3,86); g.strokeRect(x+w*.35,y+h-86,w*.3,86);
    g.beginPath();g.arc(x+w/2,y+14,104,.18,Math.PI-.18);g.stroke();   /* 三分线 */
    g.beginPath();g.arc(x+w/2,y+h-14,104,Math.PI+.18,Math.PI*2-.18);g.stroke();
  }
});
flat(92,33,__stdMat({map:courtTex,roughness:.95}),-83,21,.085);
mapRects.push({x:-83,z:21,w:92,d:33,c:"#2a5d8f",name:"篮球场"});
(function(){
  var s=nameSprite("篮球场",11); s.position.set(-83,10,21); scene.add(s); labelSprites.push(s);
  [-119.6,-101.3,-83,-64.7,-46.4].forEach(function(cx){[6.2,35.8].forEach(function(cz,idx){
    var g2=new THREE.Group(); g2.position.set(cx,0,cz); g2.rotation.y=idx?Math.PI:0; scene.add(g2);
    box(1.1,.5,1.6,mat(0x37424f,.6),0,.25,-.5,g2);                    /* 移动篮架底座 */
    /* 篮架底座实体 (A279): 十个底座以前全能穿身, 抢板站篮下
       脚直接踩进底座里; h=.5 同石球一把尺一步跨上去站着,
       球落上去也弹 */
    var baseZ=cz+(idx?.5:-.5);
    colliders.push({x1:cx-.55,x2:cx+.55,z1:baseZ-.8,z2:baseZ+.8,h:.5});
    addSnowSlab(cx,.5,baseZ,1.1,1.6);   /* 篮架底座雪盖 (A329) */
    /* 斜臂+篮板实体 (A285, A279 记的尾巴): 斜臂从底座斜升到
       3.65 米, 以前站底座边、跳起来都能从臂身里穿过去, 球滚
       过去也穿; 臂身整段挡 (同门柱一把尺)。篮板下沿 2.9 米,
       站底座上跳头顶过 3 米会穿板, 球砸板侧面也该弹, 带底高
       登记。横臂在 3.62 米跳够不着, 不登记。 */
    var armZ=cz+(idx?.2:-.2), boardZ=cz+(idx?-1.05:1.05);
    colliders.push({x1:cx-.14,x2:cx+.14,z1:armZ-.34,z2:armZ+.34});
    colliders.push({x1:cx-.93,x2:cx+.93,z1:boardZ-.09,z2:boardZ+.09,yb:2.9,h:4.0});
    addSnowSlab(cx,4.03,boardZ,1.86,.14);   /* 篮板顶梁雪盖 (A329) */
    var arm=box(.14,3.4,.14,mat(0x37424f,.45),0,1.95,-.2,g2); arm.rotation.x=.16;
    box(.12,.12,1.5,mat(0x37424f,.45),0,3.62,.35,g2);
    box(1.8,1.05,.07,__stdMat({color:0xdfe8ee,transparent:true,opacity:.82,roughness:.2}),0,3.45,1.05,g2);
    box(1.86,.08,.09,mat(0xf0f0ea,.5),0,3.99,1.05,g2); box(1.86,.08,.09,mat(0xf0f0ea,.5),0,2.91,1.05,g2);
    box(.59,.45,.04,mat(0xd86a2a,.5),0,3.28,1.1,g2);
    var rim=new THREE.Mesh(new THREE.TorusGeometry(.225,.02,6,18),mat(0xd86a2a,.45));
    rim.rotation.x=Math.PI/2; rim.position.set(0,3.05,1.38); g2.add(rim);
    /* 篮网绕筐摆动 (A40): 几何下移, 原点落在筐口, 进球时整网甩起来 */
    var netGeo=new THREE.CylinderGeometry(.22,.14,.4,10,3,true);
    netGeo.translate(0,-.2,0);
    var net2=new THREE.Mesh(netGeo,
      __stdMat({color:0xffffff,wireframe:true,transparent:true,opacity:.7}));
    net2.position.set(0,3.05,1.38); g2.add(net2);
    /* 十个篮筐登记 (A40): 投篮投离自己最近那个, 不再全往中间场飞 */
    window.__hoops=window.__hoops||[];
    window.__hoops.push({x:cx,z:cz+(idx?-1.38:1.38),net:net2});
  })});
})();


/* ============ buildings (aerial-video layout, north = -Z) ============ */
/* 行政楼: 中央主楼最高 + 两侧翼楼略低前伸, 凹字朝东正对校门 */
var mainB=building({x:50,z:8,w:18,d:30,floors:9,h:35.1,style:"grey",face:"e",name:"行政楼",big:true,flat:true,mapC:"#c9ccc9",bigSteps:1});
[-16,32].forEach(function(wz,i){
  var wing=building({x:54,z:wz,w:24,d:15,floors:7,h:27.3,style:"grey",face:i?"n":"s",flat:true,mapC:"#c9ccc9"});
  box(11,2.4,7,0xb9beba,-2,29.0,0,wing);                                /* 屋顶退台 (局部7层) */
  box(12,.55,8,ROOF,-2,30.4,0,wing);
  addShelter(54-2-6,54-2+6,wz-4,wz+4,30.7);                             /* 翼楼退台顶遮蔽 (A300) */
});
(function(){ /* 退台小屋顶 + 金字楼名 + 入口雨棚红 LED */
  box(10,3.2,16,0xb9beba,-1,37.3,0,mainB);
  box(11.4,.7,17.4,ROOF,-1,39.2,0,mainB);
  box(6,2.2,8,0xc4c8c4,-1,40.5,0,mainB);
  addShelter(50-1-5.7,50-1+5.7,8-8.7,8+8.7,39.6);                       /* 行政楼退台顶遮蔽 (A300) */
  addShelter(50-1-3.7,50-1+3.7,8-4.8,8+4.8,43.6);                       /* 行政楼小屋顶遮蔽 (A300) */
  var r=gableRoof(7.4,9.6,1.9,ROOF); r.position.set(-1,41.6,0); mainB.add(r);
  /* 航拍/正面照: 行政楼立面无大校名牌, 不加 */
  /* 大雨棚 + 红 LED 条 + 宽台阶, 在凹口正中 */
  /* 正面照片: 深棕雨棚 + 白柱门廊, 雨棚下红 LED */
  box(6.0,.45,15.5,0x3d2a20,11.6,5.6,0,mainB);
  addShelter(50+8.6,50+14.6,8-7.75,8+7.75,5.85);                        /* 行政楼大雨棚遮蔽 (A300) */
  box(.55,1.25,15.5,0x4a3226,14.45,5.05,0,mainB);                      /* 深棕檐面 */
  box(.4,.62,11,0x1a1d22,13.9,4.05,0,mainB);
  var led=ledPlane(10.6,.52); led.rotation.y=Math.PI/2; led.position.set(14.13,4.05,0); mainB.add(led);
  [-6.2,-2.1,2.1,6.2].forEach(function(cz){                             /* 白柱 */
    box(.85,5.4,.85,0xefe9da,13.8,2.7,cz,mainB);
    box(1.1,.35,1.1,0xd9d0ba,13.8,.18,cz,mainB);
    box(1.05,.3,1.05,0xd9d0ba,13.8,5.25,cz,mainB);
  });
  box(.3,4.4,10.5,__stdMat({color:0x1c2a3c,roughness:.18,metalness:.35}),9.15,2.2,0,mainB); /* 玻璃大门 */
  box(4.6,.3,12,0x8d8880,11.4,.15,0,mainB);
  box(3.4,.3,11,0x9a958c,10.8,.45,0,mainB);
  box(5.5,.12,3.2,0x8e2418,11.6,.68,0,mainB);                           /* 红毯 */
})();
/* 楼前长条绿化带 + 松树 (广场南北两条) */
[-11,27].forEach(function(gz){
  flat(54,6.5,__grassMat(54,6.5),97,gz,.09);
  box(54,.4,.5,0x9a958c,97,.2,gz-3.4); box(54,.4,.5,0x9a958c,97,.2,gz+3.4);
  for(var i=0;i<6;i++)pine(75+i*9.2,gz,i%2?1.05:.9);
  colliders.push({x1:70,x2:124,z1:gz-3.4,z2:gz+3.4,h:.18});   /* 绿化带就一个路缘高, 跨过去, 松树各自挡 */
});
/* NE teaching cluster: 橙红砖 + 开敞走廊 + 深蓝坡屋顶 + 屋檐小红旗 */
building({x:28,z:-136,w:64,d:13.5,floors:5,h:18.5,roofH:1.8,style:"teach",face:"s",name:"教学楼"});
building({x:28,z:-104,w:64,d:13.5,floors:5,h:18.5,roofH:1.8,style:"teach",face:"s",name:"教学楼 · 第二栋"});
building({x:94,z:-136,w:46,d:13,floors:5,h:18.5,roofH:1.8,style:"teach",face:"s",name:"实验楼",noFlags:1});
building({x:94,z:-104,w:46,d:13,floors:5,h:18.5,roofH:1.8,style:"teach",face:"s",name:"实验楼 · 南栋",noFlags:1,plain:1});
/* 实验楼东翼 (2026-12-22 用户纠正: 东侧相连, 整体U型): 与南北两栋同深13m,
   纵贯 z=-142.5..-97.5, 院落向西开口。building() 同步给碰撞+地图矩形,
   GLB 加载后核心体量隐藏、由 Blender 东翼替代。 */
building({x:110.5,z:-120,w:13,d:45,floors:5,h:18.5,roofH:1.8,style:"teach",face:"w",noFlags:1,plain:1});
window.__lideGrp=building({x:28,z:-72,w:64,d:13.5,floors:5,h:18.5,roofH:1.8,style:"teach",face:"s",name:"立德楼（高三）"});
/* 高三教学楼真实分布 (2026-12-21 用户提供), 每层西→东 */
var GAO3_FLOORS=[
 ["特快办公室","4班","3班","2班","1班","语文办公室"],
 ["空教室","8班","7班","6班","5班","数学办公室"],
 ["空教室","12班","11班","10班","9班","英语办公室"],
 ["空教室","16班","15班","14班","13班","物理办公室"],
 ["空教室","20班","19班","18班","17班","化学办公室"]];
/* 选自己的班 (2026-12-21 同学提议, 用户拍板先做高三): 只用上面确证的 1-20 班分布,
   高一高二分布未确证不编。那时候高三就是行政楼北边第一栋立德楼。
   2026-12-23 用户定: 主角默认通用高三学生, 不预设班级, 也不特意标12班。
   myClass=0 表示不选班、直接玩; 玩家主动选了 1-20 班, 才亮灯/挂金字牌。 */
var myClass=0;
var FLOOR_CN=["一","二","三","四","五"];
function classInfo(n){
  n=n||myClass;
  if(!n||n<1||n>20)return {n:0,fi:0,ui:0,x:28,floor:"",where:"立德楼（高三）"};
  var fi=Math.floor((n-1)/4), ui=GAO3_FLOORS[fi].indexOf(n+"班");
  return {n:n,fi:fi,ui:ui,x:3+ui*10,floor:FLOOR_CN[fi]+"楼",
    where:"立德楼"+FLOOR_CN[fi]+"楼 · 从西数第"+(ui+1)+"间"};
}
function isMyClass(roomName){return myClass>0&&roomName==="高三"+myClass+"班"}
(function(){ /* 南立面班牌: 一张透明贴图画完 30 间, 空教室暗窗, 自己班亮灯 (换班重画) */
  var drawFacade=function(c,W,H){
    c.clearRect(0,0,W,H);
    var uw=W/6, fh=H/5;
    GAO3_FLOORS.forEach(function(row,fi){
      var top=H-(fi+1)*fh;
      row.forEach(function(name,ui){
        var cx=ui*uw+uw/2, mine=(myClass>0&&name===myClass+"班"), empty=(name==="空教室"), office=name.indexOf("办公室")>=0;
        /* 班牌 */
        var label=/班$/.test(name)?"高三"+name:name;
        var pw=office?150:122, ph=38, px=cx-pw/2-78, py=top+fh*.16; /* 牌在门楣上, 不挡窗 */  /* 班牌在门楣上方, 栏板(1.1m)遮不住 */
        c.fillStyle="rgba(20,16,10,.55)"; __rr(c,px+3,py+4,pw,ph,6); c.fill();
        c.fillStyle=mine?"#8e2418":empty?"#3c4149":office?"#5a4632":"#1d3355";
        __rr(c,px,py,pw,ph,6); c.fill();
        c.strokeStyle=mine?"#f2c94c":"rgba(232,222,196,.85)"; c.lineWidth=mine?4:2.4; c.stroke();
        c.fillStyle=mine?"#ffe2a0":empty?"#aab2c0":"#f4efe0";
        c.font="700 "+(office?27:29)+"px 'PingFang SC','Microsoft YaHei',sans-serif";
        c.textAlign="center"; c.textBaseline="middle"; c.fillText(label,cx,py+ph/2+1);
      });
    });
  };
  var t=canvasTex(1520,680,drawFacade);
  var plane=new THREE.Mesh(new THREE.PlaneGeometry(60,18.5),
    __stdMat({map:t,transparent:true,roughness:.6,polygonOffset:true,polygonOffsetFactor:-2}));
  plane.position.set(28,9.25,-65.12); scene.add(plane);   /* 班牌贴走廊内墙面 */
  /* 金字牌+亮窗光晕只属于玩家选的班: 没选之前不挂场景、不进名牌列表 (LOD 会按距离重开 visible) */
  var s=nameSprite("我的班",9,"#f2c94c"); s.visible=false;
  var glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex0(),transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));
  glow.scale.set(10,5.5,1); glow.visible=false; scene.add(glow);
  window.__gao3Facade={tex:t,draw:drawFacade,sprite:s,glow:glow};
})();
function glowTex0(){ return canvasTex(128,128,function(g){
  var gr=g.createRadialGradient(64,64,2,64,64,62);
  gr.addColorStop(0,"rgba(255,220,160,1)");gr.addColorStop(1,"rgba(255,190,110,0)");
  g.fillStyle=gr;g.fillRect(0,0,128,128);}); }
/* 艺术馆 / 体育馆: 亮蓝金属双坡大屋顶带中脊 + 红砖高窗柱列 + 台阶入口 */
var soffitM=__stdMat({map:canvasTex(256,256,function(c,W,H){
  c.fillStyle="#3a3e45";c.fillRect(0,0,W,H); c.strokeStyle="rgba(16,18,22,.9)";c.lineWidth=3;
  for(var i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,H);c.stroke();c.beginPath();c.moveTo(0,i*64);c.lineTo(W,i*64);c.stroke()}
  c.fillStyle="rgba(200,205,212,.35)";
  for(i=0;i<4;i++)for(var j=0;j<4;j++){c.beginPath();c.arc(i*64+32,j*64+32,5,0,7);c.fill()}
}),roughness:.7});
soffitM.map.wrapS=soffitM.map.wrapT=THREE.RepeatWrapping; soffitM.map.repeat.set(6,4);
var balusterTex=canvasTex(256,64,function(c,W,H){
  c.clearRect(0,0,W,H); c.fillStyle="#cbb287";
  c.fillRect(0,0,W,9); c.fillRect(0,H-8,W,8);
  for(var x=4;x<W;x+=21){c.fillRect(x,6,7,H-12); c.fillRect(x-2,2,11,8)}
});
balusterTex.wrapS=THREE.RepeatWrapping;
function blueHall(x,z,name,W2,D2,roofH){
  /* 艺术中心2层 (环评) / 风雨操场H=15.55m (总平面官方标注, 指体育馆总高):
     体育馆檐口12m + 屋顶2.85m + 脊0.7m = 15.55m, 与官方数值严丝合缝;
     艺术馆总高无官方数值, 暂按同型蓝顶估算, 白模校准里标注未核实。 */
  var g=building({x:x,z:z,w:W2,d:D2,floors:2,h:12,style:"hall",face:"w",name:name,roofColor:BLUE,roofH:roofH||3.4,mapC:"#1b9bd2",bigSteps:1});
  /* 航拍: 亮青蓝低坡大顶 (总高≈15.55m 官方) + 约1.4m 挑檐, 不是深蓝陡顶大飞檐 */
  box(W2+2.8,.38,D2+2.8,soffitM,0,12.12,0,g);
  box(W2+3.1,.2,D2+3.1,0x8d9299,0,12.38,0,g);                           /* 银灰檐口边 */
  [[0,-D2/2-.35,W2+.6,0],[0,D2/2+.35,W2+.6,0],[-W2/2-.35,0,D2+.6,1],[W2/2+.35,0,D2+.6,1]].forEach(function(r){
    var geo=new THREE.PlaneGeometry(r[2],.95), uv=geo.attributes.uv;
    for(var i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*r[2]/3.2);
    var m=new THREE.Mesh(geo,__stdMat({map:balusterTex,transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.85}));
    m.position.set(r[0],11.45,r[1]); if(r[3])m.rotation.y=Math.PI/2; g.add(m);
  });
  /* 灰石入口门廊 + 入口雨棚 */
  box(4.2,.4,13.5,0x6a6d72,-W2/2-1.9,5.2,0,g);
  box(4.6,.22,14.1,0x333f52,-W2/2-1.9,5.5,0,g);                         /* 雨棚深色顶 */
  addShelter(x-W2/2-4.2,x-W2/2+.4,z-7.05,z+7.05,5.65);                  /* 两馆入口雨棚遮蔽 (A300) */
  [-5.8,5.8].forEach(function(cz){
    box(.95,5.2,.95,0x9a9c98,-W2/2-3.4,2.6,cz,g);
    box(1.25,.4,1.25,0x7a7c78,-W2/2-3.4,.2,cz,g);
  });
  box(.3,4.2,9.5,__stdMat({color:0x1a2636,roughness:.2,metalness:.3}),-W2/2-.15,2.1,0,g);
  { /* 墙角金色竖排三字 (艺术馆/体育馆照片都有) */
    var gt=canvasTex(140,512,function(c,W,H){
      c.clearRect(0,0,W,H);
      var gold=c.createLinearGradient(0,0,0,H);
      gold.addColorStop(0,"#ffe9a8");gold.addColorStop(.5,"#e0b44a");gold.addColorStop(1,"#c9931f");
      c.font="900 118px 'Kaiti SC','STKaiti','KaiTi','Songti SC','SimSun',serif";
      c.textAlign="center";c.textBaseline="middle";
      name.split("").forEach(function(ch,i){
        c.fillStyle="rgba(40,26,6,.8)"; c.fillText(ch,W/2+3,88+i*168+3);
        c.fillStyle=gold; c.fillText(ch,W/2,88+i*168);
      });
    });
    var gm=__stdMat({map:gt,transparent:true,roughness:.35,metalness:.45});
    var g1=new THREE.Mesh(new THREE.PlaneGeometry(1.7,6.2),gm);
    g1.rotation.y=-Math.PI/2; g1.position.set(-W2/2-.2,6.2,D2/2-1.8); g.add(g1);   /* 西南墙角, 贴墙 */
    var g2=new THREE.Mesh(new THREE.PlaneGeometry(1.7,6.2),gm);
    g2.position.set(-W2/2+1.8,6.2,D2/2+.2); g.add(g2);
  }
  if(name==="体育馆"){
    /* 转角玻璃幕墙 + 白色腰带 + 灰色基座 + 无障碍坡道扶手 */
    var glassC=__stdMat({map:canvasTex(256,384,function(c,W,H){
      var gr=c.createLinearGradient(0,0,W,H);
      gr.addColorStop(0,"#5a7a96");gr.addColorStop(.45,"#22384e");gr.addColorStop(1,"#33506a");
      c.fillStyle=gr;c.fillRect(0,0,W,H); c.fillStyle="#1c242e";
      for(var x=0;x<=W;x+=42)c.fillRect(x-2,0,4,H);
      for(var y=0;y<=H;y+=54)c.fillRect(0,y-2,W,4);
    }),roughness:.18,metalness:.35});
    box(6.4,9.6,6.4,glassC,-W2/2+1.6,4.8,D2/2-1.6,g);
    box(6.8,.7,6.8,0xf0ece2,-W2/2+1.6,5.1,D2/2-1.6,g);                    /* 白色腰带 */
    box(W2+.5,1.1,D2+.5,0x55585e,0,.55,0,g);                              /* 灰色基座 */
    var ramp=box(7.5,.22,1.7,0x9a9c98,-W2/2-3.5,.42,D2/2-3.5,g); ramp.rotation.z=.1;
    [D2/2-4.3,D2/2-2.7].forEach(function(rz){
      var rail=box(7.5,.07,.07,__stdMat({color:0xc8ccd2,roughness:.25,metalness:.8}),-W2/2-3.5,1.35,rz,g);
      rail.rotation.z=.1;
      for(var q=0;q<5;q++)box(.06,.95,.06,0xb9bec6,-W2/2-6.8+q*1.7,.85+q*.14,rz,g);
    });
  }
  var plate=new THREE.Mesh(new THREE.PlaneGeometry(7.5,1.5),__stdMat({map:canvasTex(512,104,function(c,W,H){
    c.fillStyle="#1e3a5c";c.fillRect(0,0,W,H);
    c.strokeStyle="rgba(240,217,168,.8)";c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
    c.fillStyle="#f0d9a8";c.font="900 62px 'Songti SC','SimSun',serif";
    c.textAlign="center";c.textBaseline="middle";c.fillText(name.split("").join(" "),W/2,H/2+3);
  }),roughness:.5}));
  plate.rotation.y=-Math.PI/2; plate.position.set(-W2/2-.15,8.4,0); g.add(plate);
  return g;
}
blueHall(98,-70,"艺术馆",46,34);
blueHall(98,78,"体育馆",44,32,2.85);   /* 总高 12+2.85+0.7=15.55m = 总平面 H 标注 */
/* 南部按用户卫星图逐屋顶核对 (2026-12-21 自查): 宿舍屋顶正好五栋, 与环评
   女2+男2+教师公寓1 一一对应, 没有第六栋。原"西栋"那个位置在卫星图上是真楼
   ——食堂东南的教师公寓 (用户确认方位); 错的是把教师公寓又在食堂东边重复放了一栋。
   排位: 北排 食堂|女生一栋|体育馆; 中排 教师公寓|女生二栋|男生一栋; 南排 硬化院|男生二栋。 */
building({x:26,z:82,w:56,d:14.5,floors:6,h:19.8,roofH:3.2,style:"dorm",face:"n",name:"女生宿舍"});
building({x:26,z:118,w:56,d:14.5,floors:6,h:19.8,roofH:3.2,style:"dorm",face:"n"});
building({x:92,z:118,w:50,d:14.5,floors:6,h:19.8,roofH:3.2,style:"dorm",face:"n",name:"男生宿舍"});
building({x:92,z:152,w:56,d:14.5,floors:6,h:19.8,roofH:3.2,style:"dorm",face:"n"});
building({x:-36,z:118,w:52,d:14.5,floors:6,h:19.8,roofH:3.2,style:"dorm",face:"n",name:"教师公寓"});
/* 食堂: 操场/篮球场正南; 白平顶 + 四角楼梯间小体量。
   2026-12-22 用户纠正: 食堂是正方体 -> 平面 36x36m 正方形 (原46x28, 面积基本不变),
   东墙 x=-63 (前场/入口不变)、北墙 z=62 不动, 向南长到 z=98。 */
var canteenB=building({x:-81,z:80,w:36,d:36,floors:3,h:13.2,style:"canteen",face:"e",name:"食堂",flat:true,roofColor:0xe9ebed,eave:2.2,mapC:"#e0d6c2",bigSteps:1});
[[-16,-16],[16,-16],[-16,16],[16,16]].forEach(function(o){   /* 卫星图四角米色小塔 */
  box(4.6,15.4,4.6,0xd9c9a8,o[0],7.7,o[1],canteenB);
  box(5.3,.5,5.3,0x35597c,o[0],15.65,o[1],canteenB);
  for(var f=0;f<3;f++)box(1.1,1.5,.18,__stdMat({color:0x2c3e52,roughness:.2,metalness:.3}),
    o[0],2.4+f*4.4,o[1]+(o[1]>0?2.38:-2.38),canteenB);
});
box(9,1.6,6,0xc9ced2,-6,14.6,0,canteenB);                     /* 屋顶排烟设备 */
[-9,-6,-3].forEach(function(x){var v=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,1.6,12),mat(0xb9bec6,.4));
  v.position.set(x,15.9,0); v.castShadow=true; canteenB.add(v)});

/* 浴室 (2026-12-21 用户微信标注卫星图确认): 食堂东北方向、教师公寓正北方, 三层——
一层教师浴室、二层男生、三层女生。外观没有确证照片, 按校园同期的米白墙+灰基座+
平屋顶中性做, 高窗磨砂玻璃 (浴室不该是大落地窗), 不编造招牌和细节。 */
/* 2026-12-22 用户纠正: 浴室再向北移, 北墙与食堂北墙齐平 (同为 z=62) */
building({x:-35,z:69,w:26,d:14,floors:3,h:10.2,style:"bath",face:"s",name:"浴室",flat:true,roofColor:0x51606e,eave:1.4,mapC:"#c9bda2"});

/* bike sheds (green canopies between dorms) */
[[26,100],[92,135],[-36,100],[28,48]] /* 末一处: 航拍行政楼南青绿车棚 */.forEach(function(p){
  var g=new THREE.Group(); g.position.set(p[0],0,p[1]); scene.add(g);
  var roof=box(30,.25,5.4,0x22706a,0,2.7,0,g); roof.rotation.x=.1;
  for(var i=-4;i<=4;i++){[-2.2,2.2].forEach(function(z){
    var c=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.7,6),mat(0x6a7076,.5));c.position.set(i*2.3,1.35,z);g.add(c)})}
  for(var b=0;b<14;b++){ /* bikes: two wheels + frame bar */
    var bx=-8.5+b*1.3, col=[0x22262c,0x2c4a72,0x7a2c20,0x3c5a3c][b%4];
    [-.55,.55].forEach(function(off){var w=new THREE.Mesh(new THREE.TorusGeometry(.34,.03,5,14),mat(0x1c1f24,.7));
      w.position.set(bx,.35,off); w.rotation.y=Math.PI/2; g.add(w)});
    var bar=box(.06,.06,1.05,col,bx,.78,0,g); bar.castShadow=false;
  }
  colliders.push({x1:p[0]-9.2,x2:p[0]+9.2,z1:p[1]-.75,z2:p[1]+.75});   /* 只挡自行车那一排, 车棚底下前后能走 */
  addShelter(p[0]-15,p[0]+15,p[1]-2.7,p[1]+2.7,2.9);                   /* 车棚顶遮蔽 (A300): 棚下躲雨不再淋 */
  for(var pi=-4;pi<=4;pi++)[-2.2,2.2].forEach(function(z){            /* 棚柱实体 (A280): 以前只挡车排, 18 根柱子全能穿身 */
    colliders.push({x1:p[0]+pi*2.3-.14,x2:p[0]+pi*2.3+.14,z1:p[1]+z-.14,z2:p[1]+z+.14})});
});

/* ============ east gate: 灰色石材牌坊大门 (按 2026-12-21 大门照片程序化建模) ============ */
(function(){
  var g=new THREE.Group(); g.position.set(136,0,8); scene.add(g);
  function granite(base,seam,rows,colsN){
    return canvasTex(256,256,function(c,W,H){
      c.fillStyle=base; c.fillRect(0,0,W,H);
      for(var i=0;i<5200;i++){
        c.fillStyle=["rgba(255,255,255,.32)","rgba(38,40,46,.34)","rgba(150,152,158,.4)","rgba(90,92,100,.36)"][i%4];
        c.fillRect(Math.random()*W,Math.random()*H,1.7,1.7);
      }
      c.strokeStyle=seam; c.lineWidth=2.4;
      for(var r=0;r<=rows;r++){c.beginPath();c.moveTo(0,r*H/rows);c.lineTo(W,r*H/rows);c.stroke()}
      for(var q=0;q<=colsN;q++){c.beginPath();c.moveTo(q*W/colsN,0);c.lineTo(q*W/colsN,H);c.stroke()}
    });
  }
  var stoneM=photoMat("stone-gate",2.6,0xd4d6d8,.62);
  var stoneDarkM=photoMat("stone-gate",2.6,0x8f9296,.7);
  var slabM=photoMat("stone-gate",2.6,0xbfc2c6,.6);
  /* 视频帧校准 (航拍大门.mp4 0-6s / 视频2 50-52s): 整块深方柱, 石基座, 柱面拼缝 */
  var lightStoneM=photoMat("stone-gate",2.6,0xe4e6e8,.58);
  [-9.5,9.5].forEach(function(z){
    box(6.6,.5,4.2,stoneDarkM,0,.25,z,g);                       /* 基座 */
    box(6.0,.6,3.7,stoneM,0,.78,z,g);
    box(5.2,5.5,2.7,stoneM,-.2,3.82,z,g);                       /* 整块方柱 (进深大) */
    box(5.6,.32,3.0,lightStoneM,-.2,6.72,z,g);                  /* 柱头线脚 */
    box(4.15,.18,2.85,stoneDarkM,-.2,1.22,z,g);
  });
  /* 檐下深色吊顶 (视频: 牌坊下是暗的平吊顶, 不是露天) */
  box(6.4,.22,17.5,mat(0x3a3d43,.9),-.2,6.32,0,g);
  /* 宽大横梁 + 金色大字 */
  box(4.6,1.9,22.5,stoneM,-.3,7.35,0,g);   /* 退进的横梁, 金字在梁面上 */
  var signTex=canvasTex(2048,244,function(c,W,H){
    c.fillStyle="#7e8187"; c.fillRect(0,0,W,H);
    for(var i=0;i<9000;i++){
      c.fillStyle=["rgba(255,255,255,.3)","rgba(38,40,46,.32)","rgba(155,157,163,.38)"][i%3];
      c.fillRect(Math.random()*W,Math.random()*H,2,2);
    }
    c.strokeStyle="rgba(52,54,60,.55)"; c.lineWidth=3;
    for(var q=0;q<=8;q++){c.beginPath();c.moveTo(q*W/8,0);c.lineTo(q*W/8,H);c.stroke()}
    c.strokeStyle="rgba(40,42,48,.8)"; c.lineWidth=5;
    c.beginPath();c.moveTo(0,4);c.lineTo(W,4);c.moveTo(0,H-4);c.lineTo(W,H-4);c.stroke();
    var word="河南省新郑市第二中学", cell=W/word.length;
    c.font="900 172px 'Kaiti SC','STKaiti','KaiTi','Songti SC','SimSun',serif";
    c.textAlign="center"; c.textBaseline="middle";
    var gold=c.createLinearGradient(0,26,0,H-26);
    gold.addColorStop(0,"#ffe9a8");gold.addColorStop(.38,"#e9bc4e");gold.addColorStop(.62,"#c9931f");gold.addColorStop(1,"#f4d67c");
    for(var k=0;k<word.length;k++){
      var x=cell*(k+.5);
      c.fillStyle="rgba(30,24,8,.85)"; c.fillText(word[k],x+4,H/2+7);   /* 立体字投影 */
      c.fillStyle=gold; c.fillText(word[k],x,H/2+2);
      c.strokeStyle="rgba(120,84,10,.65)"; c.lineWidth=1.6; c.strokeText(word[k],x,H/2+2);
    }
  });
  [2.04,-2.64].forEach(function(x,i){
    var s=new THREE.Mesh(new THREE.PlaneGeometry(21.6,1.82),
      __stdMat({map:signTex,roughness:.5,metalness:.12,emissive:0xffffff,emissiveMap:signTex,emissiveIntensity:.38}));
    s.rotation.y=i?-Math.PI/2:Math.PI/2; s.position.set(x,7.35,0); g.add(s);
  });
  /* 视频帧: 双层浅灰石挑檐 (竖向拼缝) + 退台深蓝灰瓦四坡顶 + 瓦脊 */
  box(7.4,.5,24.6,stoneDarkM,0,8.42,0,g);                       /* 檐下阴影带 */
  box(9.6,.92,28.8,lightStoneM,0,9.08,0,g);                     /* 主挑檐板 */
  addShelter(136-4.8,136+4.8,8-14.4,8+14.4,9.6);                /* 牌坊主顶遮蔽 (A300): 门洞底下不下雪 */
  box(10.0,.24,29.3,stoneM,0,9.66,0,g);                         /* 上层线脚 */
  box(8.2,.42,26.4,lightStoneM,-.3,9.98,0,g);                   /* 退台 */
  var gr=gableRoof(7.0,25.6,1.55,ROOF); gr.position.set(-.3,10.16,0); g.add(gr);
  box(.6,.36,19.5,0x2a4260,-.3,11.82,0,g);                      /* 蓝瓦正脊 */
  [-9.9,9.9].forEach(function(z){box(.7,.55,.7,0x2a4260,-.3,11.78,z,g)});  /* 脊端 */
  /* 柱上竖牌 (视频帧可读): 北柱白牌「中共新郑市第二中学总支部委员会」, 南柱金底竖字校名 */
  [[-9.5,"#eceae2","#22242a","中共新郑市第二中学总支部委员会"],
   [9.5,"#6e5210","#ffe9a8","河南省新郑市第二中学"]].forEach(function(p){
    var t=canvasTex(110,760,function(c,W,H){
      c.fillStyle=p[1]; c.fillRect(0,0,W,H);
      c.strokeStyle=p[2]; c.lineWidth=4; c.strokeRect(7,7,W-14,H-14);
      c.fillStyle=p[2]; c.textAlign="center"; c.textBaseline="middle";
      var w=p[3], step=Math.min(64,(H-56)/w.length);
      c.font="900 "+Math.round(step*.82)+"px 'Songti SC','SimSun',serif";
      for(var i=0;i<w.length;i++)c.fillText(w[i],W/2,40+step*(i+.5));
    });
    var pl=new THREE.Mesh(new THREE.PlaneGeometry(.8,4.4),__stdMat({map:t,roughness:.38}));
    pl.rotation.y=Math.PI/2; pl.position.set(2.44,3.9,p[0]); g.add(pl);
    box(.1,4.6,.98,stoneDarkM,2.36,3.9,p[0],g);
  });
  /* 两翼 (视频帧): 低翼开敞门洞, 梁下薄红 LED 条, 双层浅灰挑檐 + 深蓝灰瓦顶,
     端头整块石房 —— 北端警务室蓝牌 (帧里可读), 南端门卫房; 门洞里黑铁栅栏门半开 */
  var ironTex=canvasTex(256,160,function(c,W,H){
    c.clearRect(0,0,W,H); c.fillStyle="#171a1f";
    for(var x=3;x<W;x+=15){c.fillRect(x,10,4.4,H-10);
      c.beginPath();c.moveTo(x-2.4,12);c.lineTo(x+2.2,0);c.lineTo(x+6.8,12);c.closePath();c.fill()}
    c.fillRect(0,26,W,6); c.fillRect(0,H-30,W,6);
  });
  ironTex.wrapS=THREE.RepeatWrapping;
  window.__ironTex=ironTex;
  [-1,1].forEach(function(sd){
    var cz=sd*16.8;
    [12.4,20.6].forEach(function(pz){                            /* 翼柱 */
      box(4.6,.5,2.6,stoneDarkM,0,.25,sd*pz,g);
      box(4.2,4.5,1.9,stoneM,-.2,2.72,sd*pz,g);
      box(4.5,.26,2.2,lightStoneM,-.2,5.08,sd*pz,g);
    });
    box(4.4,.2,8.6,mat(0x33363d,.9),-.2,4.86,cz,g);             /* 门洞暗吊顶 */
    box(4.6,1.0,10.4,stoneM,-.3,5.55,cz,g);                     /* 翼梁 */
    var led=ledPlane(8.8,.62); led.rotation.y=Math.PI/2; led.position.set(2.06,5.42,cz); g.add(led);
    box(5.2,.14,9.2,mat(0x1c1e24,.6),-.3,5.02,cz,g);
    box(7.6,.78,12.6,lightStoneM,0,6.42,cz,g);                  /* 翼挑檐 */
    addShelter(136-3.95,136+3.95,8+cz-6.5,8+cz+6.5,7.0);        /* 牌坊翼顶遮蔽 (A300) */
    box(7.9,.2,13.0,stoneM,0,6.9,cz,g);
    var wr=gableRoof(5.6,11.4,1.15,ROOF); wr.position.set(-.3,6.98,cz); g.add(wr);
    box(.5,.3,7.6,0x2a4260,-.3,8.2,cz,g);
    /* 门洞黑铁栅栏门 (竖杆尖头, 留人行口) */
    [-1,1].forEach(function(q){
      var fgeo=new THREE.PlaneGeometry(3.1,2.15), fuv=fgeo.attributes.uv;
      for(var i=0;i<fuv.count;i++)fuv.setX(i,fuv.getX(i)*1.5);
      var fence=new THREE.Mesh(fgeo,__stdMat({map:ironTex,transparent:true,
        alphaTest:.3,side:THREE.DoubleSide,roughness:.45,metalness:.6}));
      fence.rotation.y=Math.PI/2; fence.position.set(-.6,1.12,cz+q*2.55); fence.castShadow=true; g.add(fence);
    });
    /* 端头石房: 冰裂纹石浮雕板 + 窗 + 自己的蓝瓦顶 */
    var ez=sd*24.6, eb=new THREE.Group(); eb.position.set(-.3,0,ez); g.add(eb);
    box(6.4,.5,6.6,stoneDarkM,0,.25,0,eb);
    box(5.8,4.1,6.0,stoneM,0,2.55,0,eb);
    var relief=new THREE.Mesh(new THREE.PlaneGeometry(3.9,1.9),
      __stdMat({map:canvasTex(420,210,function(c,W,H){
        c.fillStyle="#8f9298"; c.fillRect(0,0,W,H);
        c.strokeStyle="rgba(66,69,78,.85)"; c.lineWidth=2.4;
        for(var y=0;y<H+30;y+=21)for(var x=-30;x<W+30;x+=42){
          c.beginPath();
          c.moveTo(x+((y/21)%2)*21,y); c.lineTo(x+21+((y/21)%2)*21,y+21);
          c.lineTo(x+((y/21)%2)*21,y+42); c.stroke();
          c.beginPath(); c.moveTo(x+21+((y/21)%2)*21,y+21); c.lineTo(x+42+((y/21)%2)*21,y+21); c.stroke();
        }
        c.strokeStyle="rgba(50,53,62,.95)"; c.lineWidth=7; c.strokeRect(4,4,W-8,H-8);
      }),roughness:.7}));
    relief.rotation.y=Math.PI/2; relief.position.set(2.94,2.5,0); eb.add(relief);
    box(.16,1.5,1.15,__stdMat({color:0x22344e,roughness:.18,metalness:.3}),
      2.92,2.7,-sd*2.35,eb);                                    /* 朝门洞的窗 */
    box(7.4,.7,7.4,lightStoneM,0,4.95,0,eb);
    addShelter(135.7-3.85,135.7+3.85,8+ez-3.85,8+ez+3.85,5.5);  /* 牌坊端头石房顶遮蔽 (A300) */
    box(7.7,.18,7.7,stoneM,0,5.38,0,eb);
    var er=gableRoof(5.6,6.2,1.25,ROOF); er.position.y=5.44; eb.add(er);
    box(.5,.3,2.6,0x2a4260,0,6.76,0,eb);
    if(sd<0){ /* 北端警务室蓝牌 (航拍大门.mp4 4s 帧可读) */
      var bp=new THREE.Mesh(new THREE.PlaneGeometry(7.6,1.05),
        __stdMat({map:canvasTex(1400,200,function(c,W,H){
          c.fillStyle="#1746a0"; c.fillRect(0,0,W,H);
          c.fillStyle="#f2f5fa"; c.textAlign="center"; c.textBaseline="middle";
          c.font="700 62px 'PingFang SC','Microsoft YaHei',sans-serif";
          c.fillText("城 郊 派 出 所",300,52); c.fillText("周 庄 警 务 室",300,148);
          c.fillText("新郑市第二中学",1050,52); c.fillText("警 民 联 络 点",1050,148);
          c.beginPath(); c.arc(700,100,62,0,7); c.fillStyle="#c0271c"; c.fill();
          c.lineWidth=7; c.strokeStyle="#e8c07a"; c.stroke();
          c.fillStyle="#f2c94c"; c.font="900 54px 'Songti SC',serif"; c.fillText("警",700,104);
        }),roughness:.45}));
      bp.rotation.y=Math.PI/2; bp.position.set(3.85,5.0,0); eb.add(bp);
      box(.14,1.16,7.8,mat(0x12306e,.6),3.78,5.0,0,eb);
    }
  });
  /* 不锈钢伸缩门, 中间留出通道 */
  var scissorTex=canvasTex(512,144,function(c,W,H){
    c.clearRect(0,0,W,H);
    c.strokeStyle="#c3c9d1"; c.lineWidth=7; c.lineCap="round";
    for(var x=0;x<W;x+=64){
      c.beginPath();c.moveTo(x+6,H-14);c.lineTo(x+58,16);c.stroke();
      c.beginPath();c.moveTo(x+6,16);c.lineTo(x+58,H-14);c.stroke();
    }
    c.fillStyle="#aeb6c0";
    for(var x2=0;x2<=W;x2+=64)c.fillRect(x2-4,4,9,H-8);
    c.fillStyle="#d3d9e1"; c.fillRect(0,2,W,8); c.fillRect(0,H-12,W,7);
    c.fillStyle="#33373e";
    for(var x3=32;x3<W;x3+=64){c.beginPath();c.arc(x3,H-6,7,0,7);c.fill()}
  });
  scissorTex.wrapS=THREE.RepeatWrapping;
  var steel=__stdMat({color:0xb9c0c8,roughness:.28,metalness:.8});
  window.__gateSecs=[];
  [-1,1].forEach(function(sd){
    var grp=new THREE.Group(); grp.position.set(-.4,0,sd*8.0); g.add(grp);
    var geo=new THREE.PlaneGeometry(5.2,1.55), uv=geo.attributes.uv;
    for(var i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*1.6);
    var m=new THREE.Mesh(geo,__stdMat({map:scissorTex,transparent:true,
      alphaTest:.28,side:THREE.DoubleSide,roughness:.3,metalness:.7}));
    m.rotation.y=Math.PI/2; m.position.set(0,.85,-sd*2.6); m.castShadow=true; grp.add(m);
    box(.5,.12,5.2,steel,0,1.68,-sd*2.6,grp);
    box(.44,1.6,.3,steel,0,.85,-sd*5.1,grp);                 /* 门头立柱 */
    window.__gateSecs.push(grp);
  });
  [-8.1,8.1].forEach(function(z){                                        /* 机头 */
    box(1.0,1.75,.85,steel,-.4,.9,z,g);
    box(1.06,.3,.9,0x2c3a52,-.4,1.9,z,g);
  });
  box(.34,.07,17.5,0x3a3e45,-.4,.035,0,g);                              /* 地轨 */
  /* 门前广场 (航拍帧): 浅灰大方砖网格 + 深色分格线, 一直铺到字墙脚 */
  var foreTex=canvasTex(512,1024,function(c,W,H){
    c.fillStyle="#a9a8a2"; c.fillRect(0,0,W,H);
    for(var y=0;y<H;y+=32)for(var x=0;x<W;x+=32){
      c.fillStyle=((x+y)/32)%2?"#b2b1aa":"#a3a29c"; c.fillRect(x+1.5,y+1.5,29,29);
    }
    for(var i=0;i<6000;i++){c.fillStyle=i%2?"rgba(230,230,224,.16)":"rgba(70,70,66,.15)";
      c.fillRect((i*73)%W,(i*149)%H,2.4,2.4)}
    c.strokeStyle="rgba(74,74,72,.9)"; c.lineWidth=5;
    for(var gy=0;gy<=H;gy+=128){c.beginPath();c.moveTo(0,gy);c.lineTo(W,gy);c.stroke()}
    for(var gx=0;gx<=W;gx+=128){c.beginPath();c.moveTo(gx,0);c.lineTo(gx,H);c.stroke()}
  });
  box(6.1,.36,86,mat(0x8d8a82,.9),139.5,.18,8);                  /* 广场台地 (台阶下才是人行道) */
  flat(6.1,86,__stdMat({map:foreTex,roughness:.95}),139.5,8,.375);
  flat(3.4,86,__stdMat({map:foreTex,roughness:.95}),134.8,8,.088);
  /* 红白隔离栏, 中央留通道 */
  var stripeM=__stdMat({map:canvasTex(256,40,function(c,W,H){
    for(var i=0;i<6;i++){c.fillStyle=i%2?"#e8e8e4":"#b3271c";c.fillRect(i*W/6,0,W/6,H)}
  }),roughness:.55});
  var whiteM=mat(0xe4e6e2,.5);
  function barrierRun(x,z1,z2){
    var n=Math.max(1,Math.round((z2-z1)/2.5)), u=(z2-z1)/n;
    for(var i=0;i<n;i++){
      var z=z1+u*(i+.5);
      box(.13,.2,u-.08,stripeM,x,1.38,z);
      box(.1,.13,u-.08,stripeM,x,.58,z);
    }
    for(var j=0;j<=n;j++){
      var jz=z1+u*j;
      [-1,1].forEach(function(sd){
        var leg=box(.09,1.25,.09,whiteM,x+sd*.3,.88,jz);
        leg.rotation.z=sd*.52;
      });
      box(.09,1.05,.09,whiteM,x,.91,jz);
    }
    /* 隔离栏带顶高 (A294): 上横杆 1.48 米, 以前没 h 是堵到
       3.6 米的隐形墙, 球从栏上飞过去被空气弹回来。h 取 1.6:
       球心过 1.6 底正好擦横杆飞过去, 人跳起脚尖 .85 米够不着
       胶囊放行线 .94, 跳不过去照旧挡腰 (同看台前栏杆一把尺)。 */
    colliders.push({x1:x-.55,x2:x+.55,z1:z1,z2:z2,h:1.6});
  }
  barrierRun(139.6,-13,4.4); barrierRun(139.6,11.6,29);
  barrierRun(141.2,-4,4.4); barrierRun(141.2,11.6,20);
  /* 凤台路斑马线 (正对校门) */
  for(var zi=0;zi<11;zi++)flat(1.15,5.2,mat(0xe8e6dc,1),146.5+zi*1.85,8,.078);
  var polite=new THREE.Mesh(new THREE.PlaneGeometry(9,2.4),__stdMat({
    transparent:true,roughness:.95,map:canvasTex(720,190,function(c,W,H){
      c.clearRect(0,0,W,H); c.fillStyle="rgba(240,238,230,.92)";
      c.font="900 132px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.textAlign="center"; c.textBaseline="middle"; c.fillText("礼 让 行 人",W/2,H/2);
    })}));
  polite.rotation.x=-Math.PI/2; polite.rotation.z=Math.PI/2;
  polite.position.set(150.5,.082,17.5); scene.add(polite);
  colliders.push(
    {x1:132.4,x2:139.6,z1:-20.5,z2:-0.2},{x1:132.4,x2:139.6,z1:16.2,z2:36.5},
    {x1:135.1,x2:136.4,z1:-0.2,z2:4.6},{x1:135.1,x2:136.4,z1:11.4,z2:16.2});
  var s=nameSprite("东校门 · 凤台路",12.5); s.position.set(136,18.6,8); scene.add(s); labelSprites.push(s);
  /* 进门白色雕像 + 松树, 正对行政楼 */
  (function(){
    var st=new THREE.Group(); st.position.set(114,0,8); scene.add(st);
    box(4.6,.4,4.6,stoneDarkM,0,.2,0,st);
    box(3.4,.45,3.4,stoneM,0,.62,0,st);
    box(2.0,1.5,2.0,stoneM,0,1.6,0,st);
    box(2.4,.3,2.4,slabM,0,2.5,0,st);
    var marble=__stdMat({color:0xeae7de,roughness:.5});
    var marbleD=__stdMat({color:0xd6d1c4,roughness:.62});
    /* 长袍: 车削轮廓 (下摆外张/收腰/宽肩) + 竖向衣褶, 不再是两截圆柱 */
    var pts=[]; [[.62,0],[.58,.35],[.47,1.1],[.4,1.8],[.38,2.3],[.44,2.85],[.5,3.15],[.34,3.45],[.15,3.58]]
      .forEach(function(q){pts.push(new THREE.Vector2(q[0],q[1]))});
    var robe=new THREE.Mesh(new THREE.LatheGeometry(pts,26),marble);
    robe.position.y=2.65; robe.scale.set(.82,1,1.08); robe.castShadow=true; st.add(robe);
    for(var fi=0;fi<14;fi++){                                     /* 衣褶阴影条 */
      var a=fi/14*Math.PI*2, fold=box(.035,2.5,.06,marbleD,
        Math.cos(a)*.42,3.9,Math.sin(a)*.55,st);
      fold.rotation.y=-a; fold.rotation.z=Math.cos(a)*.09; fold.castShadow=false;
    }
    var collar=new THREE.Mesh(new THREE.TorusGeometry(.2,.055,8,18),marbleD);
    collar.position.y=6.12; collar.rotation.x=Math.PI/2.3; st.add(collar);
    [-1,1].forEach(function(sd){                                  /* 交领 */
      var lap=box(.05,.85,.16,marbleD,.34,5.75,sd*.13,st); lap.rotation.x=sd*.5; lap.rotation.z=-.18;
    });
    box(.52,.13,.78,marbleD,0,4.95,0,st);                         /* 腰带 */
    box(.07,.55,.2,marbleD,.36,4.62,0,st);                        /* 垂绦 */
    [-1,1].forEach(function(sd){                                  /* 宽袖: 锥形袖筒垂向胸前拱手 */
      var sl=new THREE.Mesh(new THREE.CylinderGeometry(.13,.3,1.15,12),marble);
      sl.position.set(.34,5.45,sd*.42); sl.rotation.z=-1.05; sl.rotation.y=sd*.5;
      sl.castShadow=true; st.add(sl);
      var cuff=new THREE.Mesh(new THREE.TorusGeometry(.29,.045,8,16),marbleD);
      cuff.position.set(.78,5.18,sd*.2); cuff.rotation.y=Math.PI/2; cuff.rotation.x=sd*.4; st.add(cuff);
    });
    var hands=new THREE.Mesh(new THREE.SphereGeometry(.16,12,9),marble);
    hands.position.set(.82,5.28,0); hands.scale.set(.8,.7,1.2); st.add(hands);
    var scroll=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.62,10),marbleD);
    scroll.position.set(.86,5.36,0); scroll.rotation.x=Math.PI/2; st.add(scroll); /* 手捧书卷 */
    var head=new THREE.Mesh(new THREE.SphereGeometry(.26,20,16),marble);
    head.position.set(.04,6.48,0); head.scale.set(.92,1.12,.88); head.castShadow=true; st.add(head);
    var bun=new THREE.Mesh(new THREE.SphereGeometry(.13,12,9),marbleD);
    bun.position.set(-.06,6.86,0); st.add(bun);                   /* 发髻 */
    var pin=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.42,6),marbleD);
    pin.position.set(-.06,6.88,0); pin.rotation.x=Math.PI/2; st.add(pin);
    var beard=new THREE.Mesh(new THREE.ConeGeometry(.17,.85,12),marble);
    beard.position.set(.24,5.95,0); beard.rotation.z=Math.PI-.22; beard.scale.z=.72; st.add(beard); /* 长须 */
    [-1,1].forEach(function(sd){                                  /* 眉 */
      var br=box(.04,.035,.13,marbleD,.27,6.58,sd*.1,st); br.rotation.x=sd*.25; br.castShadow=false;
    });
    box(.09,.14,.06,marble,.3,6.44,0,st);                         /* 鼻 */
    [-1,1].forEach(function(sd){box(.34,.09,.14,marbleD,.34,2.7,sd*.2,st)}); /* 履 */
    colliders.push({x1:111.7,x2:116.3,z1:5.7,z2:10.3,h:.4},{x1:112.3,x2:115.7,z1:6.3,z2:9.7,h:.85},
      {x1:112.9,x2:115.1,z1:6.9,z2:9.1});   /* 雕像台基两级能上, 像身挡 */
    pine(130,-4.5,1.25); pine(130,20.5,1.25); pine(120,-3.5,1.05); pine(120,19.5,1.05);
  })();
})();
/* 围墙围栏 (航拍帧校准): 灰石矮基座 + 黑色铁艺竖杆尖头栏 + 石柱墩压顶,
   不是旧版红砖墙细杆. 东侧沿凤台路, 大门两边让给黑石字墙. */
(function(){
  var baseM=__stdMat({color:0x8d8a82,roughness:.85});
  var capM=__stdMat({color:0xa8a49a,roughness:.8});
  var ironM=__stdMat({map:window.__ironTex,transparent:true,alphaTest:.3,
    side:THREE.DoubleSide,roughness:.45,metalness:.6});
  function run(x1,z1,x2,z2){
    var len=Math.hypot(x2-x1,z2-z1), a=Math.atan2(z2-z1,x2-x1);
    var g=new THREE.Group(); g.position.set((x1+x2)/2,0,(z1+z2)/2); g.rotation.y=-a; scene.add(g);
    box(len,.62,.5,baseM,0,.31,0,g);                             /* 石基座 */
    box(len,.12,.66,capM,0,.68,0,g);                             /* 压顶 */
    var geo=new THREE.PlaneGeometry(len,1.55), uv=geo.attributes.uv;
    for(var i=0;i<uv.count;i++)uv.setX(i,uv.getX(i)*len/2.4);
    var bars=new THREE.Mesh(geo,ironM); bars.position.y=1.52; bars.castShadow=true; g.add(bars);
    var n=Math.max(1,Math.round(len/9));
    for(var j=0;j<=n;j++){
      var px=-len/2+len*j/n;
      box(.72,2.35,.72,baseM,px,1.17,0,g);                       /* 石柱墩 */
      box(.92,.18,.92,capM,px,2.44,0,g);
      var ball=new THREE.Mesh(new THREE.SphereGeometry(.2,10,8),capM);
      ball.position.set(px,2.68,0); g.add(ball);
    }
  }
  run(136,-168,136,-42); run(136,58,136,168);                    /* 字墙段留空 */
  run(-148,-168,136,-168); run(-148,-168,-148,56);
  run(-148,56,-114,128); run(-114,128,-44,168); run(-44,168,136,168);
})();
