/* 重生之我在新郑二中上高三 · 03c-rooms-classroom.js
   室内房间模板公共件 + 教室
   2026-12-23 继续拆分: index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
/* ============ 全校室内: 可复用房间模板, 按需生成 (一次只建一间, 手机流畅) ============ */
var IN={x:0,z:430}, indoor=null, onRoof=null, indoorActs=[], indoorCols=[];
var interiorG=new THREE.Group(); interiorG.position.set(IN.x,0,IN.z); interiorG.visible=false; scene.add(interiorG);
var indoorLight=new THREE.PointLight(0xfff0d8,60,34,1.7); indoorLight.position.set(0,3.2,0); interiorG.add(indoorLight);
var indoorAmb=new THREE.PointLight(0xdfe8f4,26,30,1.6); indoorAmb.position.set(0,2.6,4); interiorG.add(indoorAmb);
var lightOn=true, windowOpen=false, boardState={}, boardRedraw=null;
var __inTex={};
function inTex(key,w,h,fn,rx,ry){
  if(__inTex[key])return __inTex[key];
  var t=canvasTex(w,h,fn);
  if(rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry||rx)}
  __inTex[key]=t; return t;
}
function floorMat(kind,wM,dM){
  var t=inTex("floor-"+kind,256,256,function(c,W,H){
    if(kind==="gym"){                                   /* 木地板 */
      c.fillStyle="#c49a62";c.fillRect(0,0,W,H);
      for(var y=0;y<H;y+=22){c.fillStyle=(y/22)%2?"#cbA26a":"#bd925a";c.fillRect(0,y,W,20);
        c.fillStyle="rgba(120,82,40,.65)";c.fillRect(0,y+20,W,2);
        c.fillRect(((y*37)%200),y,2,20)}
      for(var i=0;i<500;i++){c.fillStyle="rgba(150,106,58,.35)";c.fillRect((i*67)%W,(i*131)%H,16,1.6)}
      return;
    }
    var base=kind==="dorm"?"#cfd2d0":kind==="canteen"?"#c8cbc6":"#d8d2c2";
    c.fillStyle=base;c.fillRect(0,0,W,H);
    for(var y2=0;y2<4;y2++)for(var x=0;x<4;x++){
      c.fillStyle=(x+y2)%2?"rgba(255,255,250,.35)":"rgba(170,168,158,.28)";
      c.fillRect(x*64,y2*64,64,64);
      if(kind==="dorm"){c.fillStyle="rgba(255,255,255,.5)";
        c.beginPath();c.moveTo(x*64+8,y2*64+56);c.lineTo(x*64+34,y2*64+8);c.lineTo(x*64+48,y2*64+8);c.lineTo(x*64+22,y2*64+56);c.fill()}
    }
    c.strokeStyle="rgba(128,126,118,.85)";c.lineWidth=2.4;
    for(var q=0;q<=4;q++){c.beginPath();c.moveTo(q*64,0);c.lineTo(q*64,H);c.stroke();
      c.beginPath();c.moveTo(0,q*64);c.lineTo(W,q*64);c.stroke()}
    for(var s=0;s<700;s++){c.fillStyle=s%2?"rgba(150,148,140,.35)":"rgba(240,240,234,.4)";
      c.fillRect((s*73)%W,(s*149)%H,2.2,2.2)}
  },7,5);
  if(wM){ /* 按米数定重复: 画布 4x4 块 600 地砖 = 2.4m, 不再一格一米半 */
    t=t.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping;
    t.repeat.set(Math.max(.4,wM/2.4),Math.max(.4,(dM||wM)/2.4));
  }
  return __stdMat({map:t,roughness:kind==="dorm"?.22:kind==="gym"?.38:.5,
    metalness:kind==="dorm"?.08:0});
}
function viewTex(){
  return inTex("winview",512,320,function(c,W,H){       /* 窗外: 开敞走廊白柱+米黄栏板+红旗 */
    var sky=c.createLinearGradient(0,0,0,H*.55);
    sky.addColorStop(0,"#7fa8d4");sky.addColorStop(1,"#d6e2ec");
    c.fillStyle=sky;c.fillRect(0,0,W,H);
    c.fillStyle="#96523c";c.fillRect(0,H*.3,W,H*.7);     /* 对面红砖楼 */
    c.fillStyle="#e3d3ae";c.fillRect(0,H*.3,W,H*.12);
    c.fillStyle="#2e3d55";c.beginPath();c.moveTo(-10,H*.3);c.lineTo(W*.5,H*.14);c.lineTo(W+10,H*.3);c.fill();
    for(var i=0;i<9;i++){c.fillStyle="#c0271c";          /* 屋檐小红旗 */
      c.beginPath();c.moveTo(30+i*58,H*.13);c.lineTo(56+i*58,H*.16);c.lineTo(30+i*58,H*.2);c.fill();
      c.fillStyle="#d8dce0";c.fillRect(28+i*58,H*.1,2.4,26)}
    for(var f=0;f<2;f++){
      var y=H*.44+f*H*.27;
      c.fillStyle="#33291f";c.fillRect(0,y,W,H*.16);
      c.fillStyle="#22344e";
      for(var q=0;q<8;q++)c.fillRect(22+q*64,y+8,40,H*.11);
      c.fillStyle="#e3d5b8";c.fillRect(0,y+H*.16,W,H*.07);
      c.fillStyle="#f8f3e4";
      for(q=0;q<=8;q++)c.fillRect(q*64-5,y-4,11,H*.27);
    }
    c.fillStyle="#5d7a44";c.fillRect(0,H*.94,W,H*.06);
  });
}
function plateMesh(text,red){
  return new THREE.Mesh(new THREE.PlaneGeometry(1.7,.42),
    __stdMat({roughness:.45,map:canvasTex(440,110,function(c,W,H){
      c.fillStyle=red===false?"#24365a":"#9e1f14";c.fillRect(0,0,W,H);
      c.strokeStyle="#e8c07a";c.lineWidth=5;c.strokeRect(7,7,W-14,H-14);
      c.fillStyle="#f6d98c";c.font="900 "+(text.length>7?40:52)+"px 'Songti SC','SimSun',serif";
      c.textAlign="center";c.textBaseline="middle";c.fillText(text,W/2,H/2+2);
    })}));
}
function act(x,z,r,label,fn,kind){indoorActs.push({x:IN.x+x,z:IN.z+z,r:r||2.2,label:label,fn:fn,kind:kind||""})}
/* 结算类互动 (A602): 结账/领心情/开面板办事的打标 settle,
   现场没处理完 interact() 中央闸门不放行; 推门/回走廊/
   按灯/看牌子走普通 act 照常。 */
function actS(x,z,r,label,fn){act(x,z,r,label,fn,"settle")}
/* col(x,z,w,d[,h]): 不带 h 是挡死的家具; 带 h 是能踩上去的真实表面
   (报告厅阶梯台/座椅/舞台), 地面高度和跨步规则与室外台阶同一套。
   2026-12-22 用户实测: 旧版室内地面恒为 0, 报告厅阶梯座席直接穿模走不上去。 */
function col(x,z,w,d,h,yb){var c={x1:IN.x+x-w/2,x2:IN.x+x+w/2,z1:IN.z+z-d/2,z2:IN.z+z+d/2};
  if(h!=null)c.h=h; if(yb!=null)c.yb=yb;   /* yb 悬空件底高 (A283), 如体育馆篮板 */
  indoorCols.push(c)}
function sitPose(g){var u=g.userData;u.hips.position.y=.52;
  u.legL.rotation.x=-1.35;u.legR.rotation.x=-1.35;
  if(u.kneeL){u.kneeL.rotation.x=1.32;u.kneeR.rotation.x=1.32;
    u.elbowL.rotation.x=-.55;u.elbowR.rotation.x=-.55}
  u.armL.rotation.x=-.55;u.armR.rotation.x=-.55;u.hips.rotation.x=.08}
function inPerson(look,x,z,ry,tag){
  var g=person(look); interiorG.add(g); g.position.set(x,0,z); g.rotation.y=ry||0;
  g.userData.indoorPerson=true;   /* 室内人不哈气/不搓手 (A39) */
  col(x,z,.44,.44);   /* 室内站着坐着的人也是实体 (A238): 以前只有家具
    有碰撞, 教室老师、食堂排队、走廊站着聊天的同学、厕所里岳主任
    都能直接穿过去; .44 米见方约一个肩宽, 胶囊推出停在身前 .46 米 */
  if(tag){var t=nameSprite(tag,1.2,"#e8e2d2");t.position.y=1.97;g.add(t)}
  return g;
}
var teacherLooks=[
 {kind:"jacket",jacket:0x33424e,inner:0xf0ece6,pants:0x2c2c30,pack:false},
 {kind:"jacket",jacket:0x7a4a52,inner:0xf2e8e0,pants:0x3a3438,pack:false,pony:true},
 {kind:"tee",jacket:0x4a5a72,print:0x33424e,pants:0x22262c,pack:false},
 {kind:"jacket",jacket:0x5a5044,inner:0xd8e0ea,pants:0x2c2c30,pack:false}];
/* 岳主任 (2026-12-21 用户梗: 啥都管, 全校巡逻, 重点查西侧连廊男厕所逮抽烟):
   深藏青夹克 + 夹着记名本, 室外巡逻/教学楼巡楼/男厕逮人共用同一身打扮 */
var YUE_LOOK={detail:1,kind:"jacket",jacket:0x1a1a1e,inner:0xe8e2d2,pants:0x1d2026,pack:false};
function yueProps(g){
  var nb=box(.24,.34,.04,mat(0x5a3c28,.65),.29,.98,.1,g); nb.rotation.z=.12;  /* 记名本 */
  box(.21,.31,.02,mat(0xf4efe0,.9),.29,.98,.13,g).rotation.z=.12;
  box(.03,.03,.13,mat(0xc9ced4,.3),-.25,.95,.12,g);                            /* 手里转着的钥匙串 */
  return g;
}

function cnFlagTex(){
  return inTex("cnflag",190,128,function(c,W,H){
    c.fillStyle="#c0271c";c.fillRect(0,0,W,H);c.fillStyle="#f2c94c";
    function star(x,y,r){c.beginPath();for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.42:r;
      i?c.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):c.moveTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}c.closePath();c.fill()}
    star(38,36,20); [[76,16],[90,34],[90,58],[76,76]].forEach(function(q){star(q[0],q[1],8)});
  });
}

var __tubeMats=[], __winPane=null;
function classBoardTex(){
  return inTex("classboard",512,300,function(c,W,H){
    c.fillStyle="#a03424";c.fillRect(0,0,W,H);
    c.fillStyle="#f6e3b0";c.font="900 40px 'Songti SC',serif";c.textAlign="center";
    c.fillText("班 级 风 采",W/2,50);
    var cols=["#7d9ab4","#c4a06a","#8aa87a","#c98a9a","#9a8ac0","#6aa8a0"];
    for(var i=0;i<6;i++){var x=22+(i%3)*162,y=74+Math.floor(i/3)*112;
      c.fillStyle="#f4efe0";c.fillRect(x,y,146,100);
      c.fillStyle=cols[i];c.fillRect(x+8,y+8,130,58);
      c.fillStyle="#6a6258";for(var l=0;l<2;l++)c.fillRect(x+14,y+76+l*12,110-l*30,6);}
  });
}
function railGoldTex(){
  return inTex("railgold",1400,110,function(c,W,H){
    c.clearRect(0,0,W,H);
    var gr=c.createLinearGradient(0,10,0,H-10);
    gr.addColorStop(0,"#ffe9a8");gr.addColorStop(.55,"#dfb44a");gr.addColorStop(1,"#b8861c");
    c.fillStyle=gr;c.font="900 72px 'Kaiti SC','KaiTi','Songti SC',serif";
    c.textAlign="center";c.textBaseline="middle";
    c.fillText("求 真        立 德        进 取        笃 行",W/2,H/2+2);
  });
}
function roomShell(w,d,opt){
  opt=opt||{};
  var g=interiorG, H=opt.h||3.7;
  var fl=new THREE.Mesh(new THREE.PlaneGeometry(w+3,d+3),floorMat(opt.floor||"tile"));
  fl.rotation.x=-Math.PI/2; fl.receiveShadow=true; g.add(fl);
  var wallM=mat(opt.wall||0xefe9da,.96), lowM=mat(opt.low||0xb9c4b2,.95);
  /* 四面墙, 南墙留真实门洞 (步行进出, 不瞬移)。opt.doors 可给多扇门
     (2026-12-21 用户确认: 教室有前后两个门, 都能推开进出走廊) */
  var doorXs=(opt.doors||[-w/2+1.5]).slice().sort(function(a,b){return a-b});
  var doorX0=doorXs[0];
  function wallSeg(x,z,ww,dd){
    if(ww<=.02||dd<=.02)return;
    box(ww,H,dd,wallM,x,H/2,z,g).castShadow=false;
    box(ww==.24?.3:ww,1.05,dd==.24?.3:dd,lowM,x,.52,z,g).castShadow=false;
    box(ww==.24?.34:ww,.09,dd==.24?.34:dd,mat(0x6d7268,.8),x,1.08,z,g).castShadow=false;
  }
  /* 真窗洞 (2026-12-22 用户确认: 教室南北两面都有窗, 能看见走廊和校园):
     opt.winN / opt.winS 给窗洞中心与宽, 墙体在窗洞处真实开洞——
     窗台下墙 + 窗上过梁 + 窗间墙垛, 玻璃透明, 不是假窗贴图。 */
  var SILL=opt.sill!=null?opt.sill:1.18, WTOP=opt.wtop!=null?opt.wtop:3.12;
  /* 默认窗也真开洞 (旧版南墙贴 viewTex 假窗图): 先算窗位, 墙体按洞口分段,
     窗外建走廊+院落+对面楼实体, 隔着玻璃看得见真景深 */
  var _defWins=null;
  if(opt.windows!==false&&!opt.winS){
    var _nw=Math.max(2,Math.round(w/4.2)); _defWins=[];
    for(var _wi=0;_wi<_nw;_wi++){
      var _wx=_nw===1?1:-w/2+3.6+_wi*((w-5.4)/Math.max(1,_nw-1));
      _defWins.push({x:_wx,w:2.5,y1:1.18,y2:3.02});
    }
    opt.winS=_defWins;
  }
  function wallWithOpenings(zSide,openings){
    var ops=(openings||[]).slice().sort(function(a,b){return a.x-b.x});
    var edges=[-w/2];
    ops.forEach(function(o){edges.push(o.x-o.w/2);edges.push(o.x+o.w/2)});
    edges.push(w/2);
    for(var e=0;e<edges.length;e+=2)
      wallSeg((edges[e]+edges[e+1])/2,zSide,edges[e+1]-edges[e],.24);
    ops.forEach(function(o){
      if(o.door){ /* 门洞: 只补过梁, 门扇在下面单独做 */
        box(o.w+.26,H-2.45,.24,wallM,o.x,2.45+(H-2.45)/2,zSide,g).castShadow=false;
        return;
      }
      var _y1=o.y1!=null?o.y1:SILL, _y2=o.y2!=null?o.y2:WTOP;
      if(_y1>.03)box(o.w,_y1,.24,wallM,o.x,_y1/2,zSide,g).castShadow=false;    /* 窗台下墙 */
      if(_y1>1.0){box(o.w,1.05,.3,lowM,o.x,.52,zSide,g).castShadow=false;
        box(o.w,.09,.34,mat(0x6d7268,.8),o.x,1.08,zSide,g).castShadow=false;}
      if(H-_y2>.03)box(o.w,H-_y2,.24,wallM,o.x,(H+_y2)/2,zSide,g).castShadow=false;  /* 窗上过梁 */
    });
  }
  wallWithOpenings(-d/2,opt.winN);
  wallSeg(-w/2,0,.24,d); wallSeg(w/2,0,.24,d);
  var _southOps=doorXs.map(function(dx){return {x:dx,w:1.24,door:true}})
    .concat(opt.winS||[]);
  wallWithOpenings(d/2,_southOps);
  doorXs.forEach(function(dx){
    box(1.5,H-2.45,.24,wallM,dx,2.45+(H-2.45)/2,d/2,g).castShadow=false;  /* 门洞过梁 */
  });
  /* 门外/窗外南侧实景 (旧版门外只有一小段地面+矮墙, 再往外是虚空):
     开敞走廊楼板/白柱/深棕栏板 + 院落地面 + 对面教学楼实体立面 + 行道树。
     教室自带整段走廊 (noDoorStub) 跳过。楼层越高院落地面越低, 不悬空。 */
  if(!opt.noDoorStub){
    var _fi=(typeof indoor!=="undefined"&&indoor&&indoor.b)?Math.max(0,indoor.b.floors.indexOf(indoor.floor)):0;
    var _gy=-_fi*3.7, _zw=d/2, _big=H>=5;
    if(!_big){
      box(w+4,.16,3.4,mat(0xd8d2c2,.9),0,-.08,_zw+1.7,g).castShadow=false;      /* 走廊楼板 */
      box(w+4,.18,3.6,mat(0xf0ece0,.95),0,H+.1,_zw+1.7,g).castShadow=false;    /* 走廊顶板 */
      box(w+4,1.08,.17,mat(0x6e4a3a,.9),0,.54,_zw+3.3,g).castShadow=false;     /* 深棕栏板 */
      box(w+4,.1,.32,mat(0xf6f0de,.88),0,1.13,_zw+3.3,g).castShadow=false;
      for(var _cx=-w/2-1.6;_cx<=w/2+1.7;_cx+=4.2)
        box(.44,H,.44,mat(0xf6f0de,.88),_cx,H/2,_zw+3.3,g).castShadow=false;   /* 白柱落地 */
    }
    var _oz=_zw+(_big?17:11.5);
    box(w+30,.1,_oz-_zw+16,mat(0x9aa488,1),0,_gy-.05,(_zw+_oz)/2+4,g).castShadow=false;  /* 院落地面 */
    box(w+30,.06,5,mat(0xcac2b0,.95),0,_gy+.01,_oz-4.5,g).castShadow=false;    /* 对面楼前硬化 */
    /* 对面楼: 红砖主体+米黄顶层+白柱栏板+教室门窗 (实体, 不是贴图) */
    var _oh=Math.max(11,H+4.5);
    box(w+22,_oh-3.7,3,mat(0xa97a64,.95),0,_gy+(_oh-3.7)/2,_oz+1.5,g).castShadow=false;
    box(w+22,3.7,3,mat(0xe6dcc2,.92),0,_gy+_oh-1.85,_oz+1.5,g).castShadow=false;
    for(var _f=0;_f<Math.floor(_oh/3.7);_f++){
      var _Y=_gy+_f*3.7;
      if(_Y+3.7>H+3.4&&_f>2)break;
      box(w+22,.22,2.4,mat(0xf4eedd,.9),0,_Y+3.55,_oz-1.1,g).castShadow=false;
      if(_f>0){box(w+22,1.08,.17,mat(0x6e4a3a,.9),0,_Y+.54,_oz-2.2,g).castShadow=false;
        box(w+22,.1,.3,mat(0xf6f0de,.88),0,_Y+1.13,_oz-2.2,g).castShadow=false;}
      for(var _bx=-w/2-8;_bx<w/2+8;_bx+=8.4){
        box(3.4,1.9,.14,mat(0x2e3a36,.55),_bx+.6,_Y+1.95,_oz-.08,g).castShadow=false;
        box(3.2,1.72,.1,__stdMat({color:0x54707f,roughness:.15,metalness:.25}),
          _bx+.6,_Y+1.95,_oz-.14,g).castShadow=false;
        [-2.6,3.35].forEach(function(_o){
          box(1.05,2.3,.12,mat(0x3d2c22,.6),_bx+_o,_Y+1.15,_oz-.1,g).castShadow=false;});
      }
      for(var _px=-w/2-10;_px<=w/2+10;_px+=4.2)
        box(.42,3.7,.42,mat(0xf4eedd,.9),_px,_Y+1.85,_oz-2.2,g).castShadow=false;
    }
    for(var _tx=-w/2-6;_tx<=w/2+6;_tx+=7.5){
      box(.22,2.6,.22,mat(0x5a4632,.95),_tx,_gy+1.3,_oz-5.6,g).castShadow=false;
      var _tc=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,1),
        __stdMat({color:0x3f6a38,roughness:1,flatShading:true}));
      _tc.position.set(_tx,_gy+3.6,_oz-5.6); g.add(_tc);
      box(2.2,.4,2.2,mat(0x8d8880,1),_tx,_gy+.2,_oz-5.6,g).castShadow=false;
    }
    if(_big&&opt.winN&&opt.winN.length){   /* 北高窗外同样是院落/树/对面楼, 不是虚空 */
      var _nz=-d/2-17;
      box(w+30,.1,30,mat(0x9aa488,1),0,_gy-.05,-d/2-13,g).castShadow=false;
      box(w+22,13,3,mat(0xa97a64,.95),0,_gy+4.8,_nz-1.5,g).castShadow=false;
      box(w+22,3.7,3,mat(0xe6dcc2,.92),0,_gy+13.1,_nz-1.5,g).castShadow=false;
      for(var _nf=0;_nf<4;_nf++)for(var _nbx=-w/2-8;_nbx<w/2+8;_nbx+=8.4){
        box(3.2,1.72,.1,__stdMat({color:0x54707f,roughness:.15,metalness:.25}),
          _nbx+.6,_gy+_nf*3.7+1.95,_nz+.14,g).castShadow=false;
        box(1.05,2.3,.12,mat(0x3d2c22,.6),_nbx-2.6,_gy+_nf*3.7+1.15,_nz+.1,g).castShadow=false;
      }
      for(var _ntx=-w/2-6;_ntx<=w/2+6;_ntx+=7.5){
        box(.22,2.6,.22,mat(0x5a4632,.95),_ntx,_gy+1.3,-d/2-8,g).castShadow=false;
        var _ntc=new THREE.Mesh(new THREE.IcosahedronGeometry(1.55,1),
          __stdMat({color:0x3f6a38,roughness:1,flatShading:true}));
        _ntc.position.set(_ntx,_gy+3.6,-d/2-8); g.add(_ntc);
      }
    }
  }
  /* 梁 + 吊挂日光灯管 */
  __tubeMats=[];
  var tubeM=__stdMat({color:0xffffff,emissive:0xfff4dc,emissiveIntensity:lightOn?2.2:.05});
  __tubeMats.push(tubeM);
  box(w+.6,.18,d+.6,mat(0xf0ece0,.97),0,H+.42,0,g).castShadow=false;   /* 天花板 */
  for(var bx=-w/2+1.6;bx<w/2;bx+=3.6)box(.3,.34,d,mat(0xe6e0d0,.95),bx,H+.12,0,g).castShadow=false;
  var rows=opt.big?3:2;
  for(var r=0;r<rows;r++)for(var lx=-w/2+2.6;lx<w/2-1;lx+=4.4){
    var lz=rows===1?0:-d/4+r*(d/(rows+1))+(rows===3?-d/12:d/8);
    [-.8,.8].forEach(function(o){box(.035,.85,.035,0x8d9299,lx+o,H+.02,lz,g).castShadow=false});   /* 吊杆上端进顶棚 */
    box(2.3,.09,.34,mat(0xd8dce0,.5),lx,H-.42,lz,g).castShadow=false;
    [-.09,.09].forEach(function(o){
      var tube=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,2.1,8),tubeM);
      tube.rotation.z=Math.PI/2; tube.position.set(lx,H-.52,lz+o); g.add(tube);
    });
  }
  /* 门 (南墙, 可多扇) + 红底金字门牌 */
  var doorX=doorX0;
  window.__roomDoors=[];
  doorXs.forEach(function(dx,di){
    box(1.42,.14,.34,mat(0x4a3426,.8),dx,2.48,d/2,g);
    [-.68,.68].forEach(function(o){box(.13,2.5,.34,mat(0x4a3426,.8),dx+o,1.25,d/2,g)});
    var leaf=new THREE.Group(); leaf.position.set(dx-.6,0,d/2); g.add(leaf);
    var _lm=mat(0x3d2c22,.55);   /* 深棕门 (确证), 分段拼出真小窗洞 */
    box(1.18,1.34,.08,_lm,.6,.67,0,leaf);
    box(1.18,.26,.08,_lm,.6,2.25,0,leaf);
    box(.17,.78,.08,_lm,.085,1.73,0,leaf);
    box(.17,.78,.08,_lm,1.115,1.73,0,leaf);
    box(.84,.78,.03,__stdMat({color:0xaecad8,transparent:true,opacity:.25,
      roughness:.1,metalness:.2,side:THREE.DoubleSide}),.6,1.73,0,leaf).castShadow=false;
    box(.05,.78,.06,mat(0x2a2018,.6),.6,1.73,0,leaf).castShadow=false;
    box(.94,.1,.1,mat(0x4a3426,.8),.6,1.28,0,leaf);
    var knob=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),
      __stdMat({color:0xc9ced4,roughness:.25,metalness:.8}));
    knob.position.set(1.06,1.05,-.12); leaf.add(knob);
    var which=opt.doorWhich?opt.doorWhich[di]:null;
    window.__roomDoors.push({g:leaf,x:dx,z:d/2,open:0,which:which});
    var dnm=opt.doorNames?opt.doorNames[di]:null;
    act(dx,d/2-1.1,1.7,"往门外走 · 回走廊"+(dnm?"（"+dnm+"）":""),function(){
      toast("推门","门已经开了，往前走就回走廊。")});
  });
  window.__roomDoor=window.__roomDoors[0];
  if(opt.plate){
    var pm=plateMesh(opt.plate,opt.redPlate);
    var pp=opt.platePos||[doorX,Math.min(2.86,H-.3)];
    box(1.78,.5,.05,mat(0x4a3426,.7),pp[0],pp[1],d/2-.11,g).castShadow=false;
    pm.position.set(pp[0],pp[1],d/2-.15); pm.rotation.y=Math.PI; g.add(pm);
  }
  /* 灯开关 (贴在门边墙上) */
  var switchX=opt.switchX!=null?opt.switchX:doorX-.88;
  box(.16,.26,.06,mat(0xf4f4f0,.5),switchX,1.35,d/2-.16,g);
  act(switchX,d/2-1.1,1.3,"按灯开关",function(){
    lightOn=!lightOn;
    indoorLight.intensity=lightOn?60:3; indoorAmb.intensity=lightOn?26:9;
    __tubeMats.forEach(function(m){m.emissiveIntensity=lightOn?2.2:.05});
    toast(lightOn?"灯亮了":"灯灭了",lightOn?"日光灯管嗡了一声，整间屋子亮堂起来。":"只剩窗户那点光，安静得能听见走廊的脚步。");
  });
  /* 窗: 南墙一排, 窗外是开敞走廊与对面红砖楼 */
  __winPane=null;
  if(opt.windows!==false){
    var n=Math.max(2,Math.round(w/4.2)), frameM=mat(0x1e3a32,.45);   /* 深绿框大窗 (教室照) */
    for(var i=0;i<n;i++){
      var x=-w/2+3.6+i*((w-5.4)/Math.max(1,n-1||1));
      if(n===1)x=1;
      var win=new THREE.Mesh(new THREE.PlaneGeometry(2.5,1.85),
        __stdMat({color:0xbdd4e2,transparent:true,opacity:.16,
          roughness:.08,metalness:.2,side:THREE.DoubleSide}));
      win.position.set(x,2.1,d/2-.14); win.rotation.y=Math.PI; g.add(win);
      box(2.7,.12,.14,frameM,x,3.08,d/2-.14,g); box(2.7,.12,.2,frameM,x,1.12,d/2-.16,g);
      [-1.3,0,1.3].forEach(function(o){box(.1,1.95,.12,frameM,x+o,2.1,d/2-.15,g)});
      box(2.6,.08,.12,frameM,x,2.62,d/2-.15,g);
      /* 蓝灰窗帘束在两侧 */
      [-1.42,1.42].forEach(function(o){
        var cu=box(.34,2.1,.1,mat(0x5a7290,.95),x+o,2.12,d/2-.3,g); cu.rotation.z=o>0?.06:-.06;
      });
      if(i===0){
        __winPane=new THREE.Group(); __winPane.position.set(x-1.25,2.1,d/2-.22); g.add(__winPane);
        var pane=new THREE.Mesh(new THREE.PlaneGeometry(1.22,1.8),
          __stdMat({color:0xbdd4e8,transparent:true,opacity:.28,
            roughness:.1,metalness:.3,side:THREE.DoubleSide}));
        pane.position.x=.61; __winPane.add(pane);
        box(1.26,.07,.06,frameM,.61,.92,0,__winPane); box(1.26,.07,.06,frameM,.61,-.92,0,__winPane);
        actS(x,d/2-1.2,1.9,"开 / 关窗户",function(){
          windowOpen=!windowOpen;
          if(__winPane)__winPane.rotation.y=windowOpen?-.95:0;
          var _wg=windowOpen&&smallGain("window@"+(opt.plate||""));
          if(_wg)stats.mood=Math.min(100,stats.mood+2);
          toast(windowOpen?"窗户推开了":"窗户关上了",
            (windowOpen?"走廊的风灌进来，窗帘鼓起来，楼下有人在喊人。":"风声一下子远了。")+
            (windowOpen&&!_wg?smallNote():""));
        });
      }
    }
  }
  return {H:H,doorX:doorX};
}
function bookStack(g,x,y,z,n,seed){
  var cols=[0xa03424,0x2c4a72,0x3c6b4c,0xe8a13a,0xf0ead8,0x5a3c6e,0x33424e];
  for(var i=0;i<(n||4);i++){
    var b=box(.34,.055,.25,mat(cols[((seed||0)+i)%7],.85),x+((i*37)%7-3)*.012,y+.03+i*.057,z,g);
    b.rotation.y=((i*53)%20-10)*.02; b.castShadow=false;
  }
}
function deskChair(g,x,z,seed,stacked,ry){
  if(ry){var _dg=new THREE.Group(); _dg.position.set(x,0,z); _dg.rotation.y=ry; g.add(_dg);
    deskChair(_dg,0,0,seed,stacked); return;}
  var topM=mat(0xdec294,.55), bodyM=mat(0xb4ac9c,.6);       /* 浅木桌面+米白金属桌体蓝边 (教室高清照) */
  if(stacked){ /* 空教室: 桌椅摞起来 */
    box(.72,.06,.5,topM,x,.78,z,g); box(.66,.5,.44,bodyM,x,.48,z,g);
    var t2=box(.72,.06,.5,topM,x,1.28,z,g); t2.rotation.y=.16;
    box(.66,.42,.44,bodyM,x,1.02,z,g);
    var ch=box(.44,.06,.42,bodyM,x,1.62,z+.05,g); ch.rotation.x=.5; ch.rotation.y=-.2;
    return;
  }
  var yellowDesk=true;  /* 第六批: 全班黄桌面蓝包边灰桌体 */
  box(.78,.06,.56,mat(0x2456a8,.45),x,.735,z,g);  /* 蓝包边 */
  box(.74,.05,.52,yellowDesk?mat(0xe3c268,.5):topM,x,.775,z,g);
  box(.68,.3,.44,bodyM,x,.56,z+.02,g);                        /* 桌斗 */
  box(.62,.2,.4,mat(0xe8e0cc,.9),x,.5,z+.06,g).castShadow=false; /* 桌斗里塞满的卷子 */
  [-.33,.33].forEach(function(o){
    box(.06,.72,.06,bodyM,x+o,.36,z-.2,g); box(.06,.72,.06,bodyM,x+o,.36,z+.22,g);
    box(.07,.06,.58,bodyM,x+o,.04,z+.01,g);                   /* 雪橇脚 */
    box(.09,.08,.12,mat(0x22262c,.7),x+o,.04,z+.3,g).castShadow=false;
  });
  /* 蓝色升降凳: 蓝塑料条凳面 + 灰柱 + 蓝脚 (教室照) */
  for(var sl=0;sl<5;sl++)box(.085,.05,.4,mat(0x3a7bd5,.45),x-.19+sl*.095,.5,z+.62,g);
  box(.09,.42,.09,mat(0xcac4b4,.5),x,.27,z+.62,g);
  box(.07,.06,.52,mat(0xcac4b4,.5),x,.05,z+.62,g);
  [-.24,.24].forEach(function(o){box(.13,.09,.15,mat(0x3a7bd5,.5),x,.05,z+.62+o,g)});
  if(seed%3!==1)bookStack(g,x-.18,.8,z-.06,4+seed%6,seed);
  if(seed%2===0){ /* 高三的卷子山: 白纸堆 + 立式书立 */
    box(.36,.16+ (seed%4)*.05,.28,mat(0xf2eee2,.95),x+.14,.88+(seed%4)*.025,z-.12,g).castShadow=false;
    for(var bk=0;bk<4;bk++)box(.045,.3,.22,mat([0xa03424,0x2c4a72,0x3c6b4c,0xe8a13a][(seed+bk)%4],.85),
      x+.3+bk*.055,.95,z+.14,g).castShadow=false;
  }
  if(seed%4===0){ /* 摊开的卷子 + 笔 */
    var pp=box(.4,.012,.3,mat(0xf6f2e6,.9),x+.1,.8,z+.04,g); pp.rotation.y=.18; pp.castShadow=false;
    box(.16,.02,.025,mat(0x22262c,.5),x+.18,.82,z+.1,g).castShadow=false;
  }
  if(seed%5===2){ /* 水杯 */
    var cup=new THREE.Mesh(new THREE.CylinderGeometry(.055,.05,.2,10),
      mat([0x2c4a72,0xc96a8a,0xe8e2d2,0x3c6b4c][seed%4],.4));
    cup.position.set(x+.3,.89,z-.16); g.add(cup);
  }
}
function cabinetRow(g,x,z,n,ry,low){
  var grp=new THREE.Group(); grp.position.set(x,0,z); grp.rotation.y=ry||0; g.add(grp);
  /* 教室窗下矮柜 (高清照+视频确证): 白色柜体, 每扇门一圈红框, 两层小门+姓名贴, 高0.95在窗台下;
     改前三层门挤在矮柜上+红棕厚顶, 不像。高柜 (办公室/宿舍) 灰白四层 */
  var rows=low?2:4;
  var m=__stdMat({map:inTex(low?"cabinetLow":"cabinetHi",256,256,function(c,W,H){
    c.fillStyle=low?"#c8402f":"#d8d4ca";c.fillRect(0,0,W,H);        /* 红框底, 门扇留缝透红边 */
    var rh=H/rows;
    for(var y=0;y<rows;y++)for(var q=0;q<2;q++){
      c.fillStyle=(y+q)%2?"#f6f4ee":"#efede6";c.fillRect(q*128+6,y*rh+6,116,rh-12);
      c.strokeStyle=low?"rgba(168,44,32,.95)":"rgba(120,116,104,.8)";c.lineWidth=low?5:3;
      c.strokeRect(q*128+6,y*rh+6,116,rh-12);
      c.fillStyle="#3c424a";c.fillRect(q*128+(q?14:106),y*rh+rh/2-9,6,18);  /* 拉手靠中缝 */
      c.fillStyle="rgba(250,248,240,.95)";c.fillRect(q*128+44,y*rh+13,40,15); /* 姓名贴 */
      c.strokeStyle="rgba(150,150,144,.7)";c.lineWidth=1.5;c.strokeRect(q*128+44,y*rh+13,40,15);
      c.fillStyle="rgba(100,104,110,.55)";
      for(var v=0;v<2;v++)c.fillRect(q*128+20,y*rh+rh-24+v*7,44,3);  /* 透气孔 */
    }
  }),roughness:.42,metalness:.25});
  for(var i=0;i<n;i++){
    var ch=low?.95:1.9;
    var b=new THREE.Mesh(new THREE.BoxGeometry(1.15,ch,low?.40:.42),
      [mat(0xe3ded2,.6),mat(0xe3ded2,.6),mat(low?0xf0ece2:0xd8d2c4,.6),mat(0xd8d2c4,.6),m,mat(0xc9c2b2,.6)]);
    b.position.set(-(n-1)*.6+i*1.2,ch/2,0); b.castShadow=true; grp.add(b);
    if(low)box(1.17,.028,.42,mat(0xb03328,.5),-(n-1)*.6+i*1.2,ch+.014,0,grp);  /* 柜顶一道红边 */
  }
  return grp;
}
function officeDesk(g,x,z,ry,seed){
  var grp=new THREE.Group(); grp.position.set(x,0,z); grp.rotation.y=ry||0; g.add(grp);
  box(1.7,.08,.85,mat(0x8a6a4a,.6),0,.76,0,grp);
  box(.55,.72,.78,mat(0x6d543c,.7),-.52,.37,0,grp); box(.08,.72,.78,mat(0x6d543c,.7),.78,.37,0,grp);
  [-.52].forEach(function(o){for(var i=0;i<3;i++)box(.44,.04,.05,mat(0xc9ced4,.4),o,.24+i*.22,.41,grp)});
  /* 显示器 + 键盘 */
  box(.62,.4,.05,mat(0x1c2026,.4),-.2,1.12,-.18,grp);
  var scr=new THREE.Mesh(new THREE.PlaneGeometry(.56,.34),
    new THREE.MeshBasicMaterial({map:inTex("screen",256,160,function(c,W,H){
      c.fillStyle="#dfe8f0";c.fillRect(0,0,W,H);c.fillStyle="#2c4a72";c.fillRect(0,0,W,26);
      c.fillStyle="#f4efe4";c.font="600 17px sans-serif";c.fillText("成绩分析表",12,19);
      for(var r=0;r<7;r++)for(var q=0;q<5;q++){
        c.fillStyle=r===0?"#b9c9da":(r+q)%2?"#ffffff":"#e8eef4";
        c.fillRect(10+q*48,36+r*17,45,14);}
    })}));
  scr.position.set(-.2,1.12,-.15); grp.add(scr);
  box(.08,.24,.08,mat(0x2c2c30,.5),-.2,.9,-.18,grp);
  box(.5,.03,.18,mat(0x2c2c30,.6),-.2,.82,.14,grp);
  bookStack(grp,.55,.8,-.1,5,seed||1);
  var mug=new THREE.Mesh(new THREE.CylinderGeometry(.06,.055,.13,10),mat(0xa03424,.4));
  mug.position.set(.28,.87,.2); grp.add(mug);
  /* 办公椅 */
  box(.55,.09,.52,mat(0x2c3138,.85),0,.5,.78,grp);
  box(.55,.72,.09,mat(0x2c3138,.85),0,.95,1.04,grp);
  var post=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.45,8),mat(0x8d9299,.35));
  post.position.set(0,.26,.78); grp.add(post);
  return grp;
}
function bunk(g,x,z,ry,seed,visit){
  var grp=new THREE.Group(); grp.position.set(x,0,z); grp.rotation.y=ry||0; g.add(grp);
  var steel=__stdMat({color:0x767c84,roughness:.35,metalness:.65});   /* 灰金属床架 (照片) */
  [[-.48,-1.02],[.48,-1.02],[-.48,1.02],[.48,1.02]].forEach(function(q){
    var p=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,1.95,8),steel);
    p.position.set(q[0],.98,q[1]); p.castShadow=true; grp.add(p);
  });
  var quilts=[0xe8a8b8,0x9ec0d8,0xb8d0a8,0xe8d8a8,0xc8b8e0];
  [.45,1.5].forEach(function(y,lv){
    box(1.0,.07,2.1,steel,0,y,0,grp);
    for(var sl2=0;sl2<7;sl2++)box(.94,.045,.24,mat(sl2%2?0xc8a878:0xb99a6c,.85),0,y+.06,-.92+sl2*.31,grp); /* 木床板 */
    if((seed+lv)%4!==3)box(.94,.12,2.02,mat(0xe6e0d2,.95),0,y+.14,0,grp);      /* 褥子, 有一两张露床板 */
    var q=box(.9,.12,1.25,mat(quilts[(seed+lv)%5],.98),0,y+.2,.3,grp);        /* 被子 */
    q.rotation.y=(seed%3-1)*.04;
    box(.58,.13,.36,mat(0xf4f0e6,.98),0,y+.2,-.78,grp);                       /* 枕头 */
    box(.04,.05,2.1,steel,.5,y+.42,0,grp); box(.04,.05,2.1,steel,.5,y+.22,0,grp); /* 护栏横杆 */
  });
  for(var i=0;i<4;i++){box(.5,.045,.045,steel,0,.35+i*.4,1.08,grp);           /* 爬梯+踏板 (照片) */
    box(.44,.035,.17,mat(0x9aa0a8,.4),0,.37+i*.4,1.12,grp)}
  [-1.02,1.02].forEach(function(z){                                            /* 床头床尾栏杆 */
    box(1.0,.05,.05,steel,0,1.92,z,grp); box(1.0,.05,.05,steel,0,.98,z,grp);
    for(var v=0;v<5;v++){box(.04,.42,.04,steel,-.4+v*.2,1.72,z,grp);
      box(.04,.5,.04,steel,-.4+v*.2,.72,z,grp)}
  });
  if(!visit&&seed%2===0){ /* 粉色床帘 (确证画面) */
    var cur=new THREE.Mesh(new THREE.PlaneGeometry(2.0,1.0),
      __stdMat({color:0xe8b8c4,roughness:1,side:THREE.DoubleSide,
        transparent:true,opacity:.94}));
    cur.rotation.y=Math.PI/2; cur.position.set(.52,1.02,-.1); grp.add(cur);
    box(.04,.04,2.1,steel,.52,1.55,0,grp);
  }
  /* 床下鞋 + 脸盆 */
  [-.2,.05].forEach(function(o,i){box(.12,.09,.3,mat(i?0xf0ece0:0x2c3138,.8),o,.05,1.25,grp)});
  var basin=new THREE.Mesh(new THREE.CylinderGeometry(.24,.17,.13,14),mat(0x5a8ab0,.5));
  basin.position.set(.3,.07,1.3); grp.add(basin);
  return grp;
}


/*__indoorAwakePureStart*/
/* 室内的人认时间 (A482): 旧版教室/体育馆/办公室/走廊/宿舍
   里的人只认模式不认钟点——漫游跟随现实时间凌晨三点进教室,
   老师还指着黑板讲课、三个同学坐着听; 体育馆六个人站着;
   高三回寝洗漱时段教室走廊还满是人; 上课时间小猴子还坐在
   宿舍上铺。作息 6:20 到班、22:20 熄灯, 室内有人只在
   5:50-22:32 (早到晚走各留一截), 深夜空屋子。保安亭和
   行政楼值班老师是值班岗, 不受此限。 */
function indoorAwake(t){return t>=350&&t<1352}
/*__indoorAwakePureEnd*/
function isClassTime(){
  return mode==="gao"&&schedule.some(function(s){
    return timeMin>=s.t&&timeMin<s.e&&/节|早读|周测/.test(s.n)});
}
/*__boardSigPureStart*/
/* 黑板重绘签名 (A222): 板面内容只随倒计时天数/本节科目/角落
   粉笔字变, 旧版却跟挂钟一起每游戏分钟整板重画+整图上传
   (1024×240), 时间极速档在教室里每 .17 秒来一次, 手机白烧。
   签名没变就不重画; 挂钟 192px 照旧每分钟走字。 */
function boardSig(empty,left,subj,note,mine){
  return (empty?"E":"C")+"|"+(mine?left:"")+"|"+(subj||"")+"|"+(note||"");
}
/*__boardSigPureEnd*/
function buildClassroom(room,empty){
  /* 2026-12-21 用户确认朝向 (所有教室统一): 前黑板在东墙, 后黑板 (金榜题名) 在西墙,
     座位面朝东; 南墙是走廊侧, 东头前门、西头后门, 两扇都能推开进出走廊。
     坐标: +x 东, +z 南 (走廊在南)。
     教室尺寸为推算、非官方: 官方无单间尺寸; 环评教学楼总14369.55㎡/3栋/5层
     =单层约958㎡, 每层6间+走廊楼梯反推开间, 与照片数窗8.4-9.6m交叉验证,
     取开间 (东西) 9.6m x 进深 (南北) 10.2m。 */
  var w=9.6,d=10.2,g=interiorG;
  /* A726 精细度样板教室: 只立德楼高三1班 + 自己的班 (用户看行
     再全校铺), 杂物层见课桌椅后; 教室无窗帘是照片确证, 不加 */
  var fineClass=!empty&&indoor.b.id==="lide"&&
    (room.n==="高三1班"||isMyClass(room.n));
  /* 窗按用户真实教室照片 (photos6 教室全景 + wechat-1911 窗下柜全景):
     南墙走廊侧前后门之间两扇大窗; 北墙两组大窗 (西组宽四扇/东组三扇,
     中间墙垛挂白板), 窗下整排储物柜; 黑色窗框, 上大下小两排玻璃, 无窗帘。
     窗洞真实开在墙上, 玻璃透明, 窗外是实体走廊/院落/对面教学楼。 */
  roomShell(w,d,{plate:room.n,floor:"tile",big:true,windows:false,
    doors:[-3.9,3.9],doorWhich:["back","front"],doorNames:["后门","前门"],
    platePos:[3.9,2.86],switchX:3.18,sill:.95,wtop:2.98,noDoorStub:true,
    winS:[{x:-1.55,w:1.9},{x:1.55,w:1.9}],
    winN:[{x:-2.4,w:3.2},{x:1.9,w:2.2}]});
  /* 前黑板 (东墙) + 上方圆挂钟 + 国旗 (确证) */
  box(.12,1.75,7.0,mat(0x8a6a4a,.6),w/2-.2,2.0,0,g);
  var key=indoor.b.id+"|"+room.n;
  var boardCv=document.createElement("canvas"); boardCv.width=1024; boardCv.height=240;
  var boardTx=new THREE.CanvasTexture(boardCv); boardTx.colorSpace=THREE.SRGBColorSpace;
  var __boardSig=null;
  boardRedraw=function(){
    var _left=(typeof campaign!=="undefined"&&campaign)?campaignDay().left:280;
    var _cur=(typeof schedule!=="undefined")?schedule.filter(function(s){
      return timeMin>=s.t&&timeMin<s.e})[0]:null;
    var _sig=boardSig(empty,_left,_cur&&_cur.subj,boardState[key],
      isMyClass(room.n));
    if(_sig===__boardSig)return;   /* 内容没变不重画 (A222) */
    __boardSig=_sig;
    var c=boardCv.getContext("2d"),W=1024,H=240;
    c.fillStyle="#24473a";c.fillRect(0,0,W,H);
    for(var i=0;i<260;i++){c.fillStyle="rgba(220,235,225,.07)";
      c.beginPath();c.ellipse((i*97)%W,(i*61)%H,34,7,(i%5)*.4,0,7);c.fill()}
    /* 三拼: 左绿板 + 中间大屏 + 右绿板 (教室高清照) */
    c.fillStyle="#10141a";c.fillRect(300,6,424,H-12);
    var sg=c.createLinearGradient(300,0,724,H);
    sg.addColorStop(0,"rgba(120,150,190,.28)");sg.addColorStop(.45,"rgba(30,40,58,.05)");
    sg.addColorStop(1,"rgba(90,120,160,.16)");
    c.fillStyle=sg;c.fillRect(312,16,400,H-32);
    c.fillStyle="rgba(200,220,240,.5)";c.font="600 20px sans-serif";c.textAlign="center";
    c.fillText("新郑二中",512,H-30); c.textAlign="left";
    c.strokeStyle="#8a8d92";c.lineWidth=5;
    [296,728].forEach(function(xx){c.beginPath();c.moveTo(xx,0);c.lineTo(xx,H);c.stroke()});
    c.fillStyle="rgba(246,250,246,.94)";
    c.font="600 30px 'Kaiti SC','KaiTi','Songti SC',serif";
    if(empty){c.fillStyle="rgba(230,240,232,.55)";c.font="600 25px 'Kaiti SC','KaiTi',serif";
      c.fillText("（上一届擦剩",36,100);c.fillText("　的半行字）",36,146);}
    else{
      /* 左板随真实进度走: 倒计时天数跟关键日, 科目跟当前作息节次 */
      c.fillText(isMyClass(room.n)?"距高考 "+_left+" 天":"今日课程",36,54);
      c.font="500 25px 'Kaiti SC','KaiTi','Songti SC',serif";
      c.fillText(_cur&&_cur.subj?("本节 "+_cur.subj):"错题先自己",36,108);
      c.fillText(_cur&&_cur.subj?"笔记记过程":"改一遍",36,148);
      c.fillText("早读 6:20",36,202);
      c.fillStyle="rgba(255,224,150,.95)";c.font="700 28px 'Kaiti SC','KaiTi',serif";
      c.fillText("值日",762,54);
      c.fillStyle="rgba(246,250,246,.9)";c.font="500 24px 'Kaiti SC','KaiTi',serif";
      c.fillText("黑板 · 地面",762,102); c.fillText("走廊 · 倒垃圾",762,144);
      c.strokeStyle="rgba(240,246,240,.6)";c.lineWidth=2.5;
      c.beginPath();c.ellipse(930,196,52,30,-.2,0,7);c.stroke();
    }
    if(fineClass){   /* A726 样板: 粉笔书写痕迹 (通用笔画/下划线/擦痕, 不编具体内容) */
      c.strokeStyle="rgba(240,246,240,.5)";c.lineWidth=2;
      for(var _cl=0;_cl<5;_cl++){
        var _cy=96+_cl*26,_cx=40+(_cl%2)*18;
        c.beginPath();c.moveTo(_cx,_cy);
        for(var _cs=0;_cs<7;_cs++)
          c.lineTo(_cx+22+_cs*30,_cy+((_cs*37+_cl*13)%9)-4);
        c.stroke();
      }
      c.strokeStyle="rgba(255,226,150,.65)";c.lineWidth=3;
      c.beginPath();c.moveTo(44,178);c.lineTo(210,178);c.stroke();
      for(var _ce=0;_ce<8;_ce++){c.fillStyle="rgba(220,235,225,.16)";
        c.beginPath();c.ellipse(760+(_ce*53)%220,150+(_ce*29)%70,42,9,(_ce%4)*.3,0,7);c.fill()}
    }
    if(boardState[key]){
      c.fillStyle="#ffe2a0";c.font="900 34px 'Kaiti SC','KaiTi','Songti SC',serif";
      c.textAlign="right";c.fillText(boardState[key],W-30,H-24);c.textAlign="left";
    }
    boardTx.needsUpdate=true;
  };
  boardRedraw();
  var board=new THREE.Mesh(new THREE.PlaneGeometry(6.8,1.62),
    __stdMat({map:boardTx,roughness:.85}));
  board.rotation.y=-Math.PI/2; board.position.set(w/2-.28,2.0,0); g.add(board);
  box(.22,.09,7.0,mat(0x6d543c,.7),w/2-.3,1.08,0,g);              /* 粉笔槽 */
  [-2.4,-2.1,1.7].forEach(function(z,i){box(.035,.035,.16,mat(i?0xf4f4f0:0xffe2a0,.9),w/2-.3,1.15,z,g)});
  /* 中间大屏已并入三拼黑板 (照片) */
  /* 圆挂钟 */
  var clock=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.07,28),mat(0xf4f4f0,.4));
  clock.rotation.z=Math.PI/2; clock.position.set(w/2-.22,3.28,2.5); g.add(clock);
  /* 挂钟走字: 独立画布, 游戏每过一分钟重画 (旧版进教室那一刻定格, 分针还少一笔) */
  var _clkCv=document.createElement("canvas"); _clkCv.width=_clkCv.height=192;
  var _clkTx=new THREE.CanvasTexture(_clkCv); _clkTx.colorSpace=THREE.SRGBColorSpace;
  window.__classClock=function(){
    var c=_clkCv.getContext("2d");
    c.clearRect(0,0,192,192);
    c.fillStyle="#fbfaf4";c.beginPath();c.arc(96,96,94,0,7);c.fill();
    c.strokeStyle="#2c2c30";c.lineWidth=5;c.beginPath();c.arc(96,96,91,0,7);c.stroke();
    c.fillStyle="#2c2c30";c.font="700 26px Georgia";c.textAlign="center";c.textBaseline="middle";
    for(var i=1;i<=12;i++){var a=i*Math.PI/6;c.fillText(i,96+Math.sin(a)*72,96-Math.cos(a)*72)}
    var h=((timeMin%720)/720)*Math.PI*2, m=((timeMin%60)/60)*Math.PI*2;
    c.strokeStyle="#1c1c20";c.lineCap="round";
    c.lineWidth=8;c.beginPath();c.moveTo(96,96);c.lineTo(96+Math.sin(h)*44,96-Math.cos(h)*44);c.stroke();
    c.lineWidth=5;c.beginPath();c.moveTo(96,96);c.lineTo(96+Math.sin(m)*68,96-Math.cos(m)*68);c.stroke();
    c.fillStyle="#c0271c";c.beginPath();c.arc(96,96,6,0,7);c.fill();
    _clkTx.needsUpdate=true;
  };
  window.__classClock(); window.__clkMin=Math.floor(timeMin);
  var face=new THREE.Mesh(new THREE.CircleGeometry(.3,28),
    new THREE.MeshBasicMaterial({map:_clkTx}));
  face.rotation.y=-Math.PI/2; face.position.set(w/2-.27,3.28,2.5); g.add(face);
  /* 北墙西头班级风采 + 黑板正上方国旗 */
  var pub=new THREE.Mesh(new THREE.PlaneGeometry(1.6,1.17),__stdMat({
    map:inTex("classboard",512,300,function(c,W,H){
      c.fillStyle="#a03424";c.fillRect(0,0,W,H);
      c.fillStyle="#f6e3b0";c.font="900 40px 'Songti SC',serif";c.textAlign="center";
      c.fillText("班 级 风 采",W/2,50);
      var cols=["#7d9ab4","#c4a06a","#8aa87a","#c98a9a","#9a8ac0","#6aa8a0"];
      for(var i=0;i<6;i++){var x=22+(i%3)*162,y=74+Math.floor(i/3)*112;
        c.fillStyle="#f4efe0";c.fillRect(x,y,146,100);
        c.fillStyle=cols[i];c.fillRect(x+8,y+8,130,58);
        c.fillStyle="#6a6258";for(var l=0;l<2;l++)c.fillRect(x+14,y+76+l*12,110-l*30,6);}
    }),roughness:.8}));
  pub.position.set(3.95,2.2,-d/2+.15); g.add(pub);   /* 北墙东头墙垛 (窗组东边) */
  box(1.7,1.27,.05,mat(0x6a4a34,.7),3.95,2.2,-d/2+.11,g).castShadow=false;
  var flagC=new THREE.Mesh(new THREE.PlaneGeometry(.95,.64),__stdMat({
    map:cnFlagTex(),roughness:.9}));
  flagC.rotation.y=-Math.PI/2; flagC.position.set(w/2-.16,3.3,0); g.add(flagC);   /* 国旗在黑板正上方 (照片) */
  /* 2026-12-21 用户新照片细节: 高考倒计时牌 / 「2026考完就去看世界」海报 / 「非本班勿入」 */
  if(!empty&&(indoor.b.id==="lide")){
    var _cdLeft=(typeof campaign!=="undefined"&&campaign)?campaignDay().left:280;
    var cd=new THREE.Mesh(new THREE.PlaneGeometry(.94,.72),__stdMat({
      map:canvasTex(360,252,function(c,W,H){
        c.fillStyle="#f6f1e2";c.fillRect(0,0,W,H);
        c.strokeStyle="#9e1f14";c.lineWidth=10;c.strokeRect(6,6,W-12,H-12);
        c.fillStyle="#9e1f14";c.textAlign="center";
        c.font="900 40px 'Songti SC',serif";c.fillText("距高考还有",W/2,58);
        c.fillStyle="#1c1c20";c.font="900 "+(_cdLeft>=100?104:124)+"px Georgia,serif";c.fillText(String(_cdLeft),W/2-22,168);
        c.fillStyle="#9e1f14";c.font="900 44px 'Songti SC',serif";c.fillText("天",W/2+108,168);
        c.fillStyle="#5a554c";c.font="600 24px sans-serif";c.fillText("一天一页, 撕一张少一张",W/2,222);
      }),roughness:.85}));
    /* 贴东墙南角黑板边上, 下沿离地 1.9m 在头顶上方: 前门进出不碰头、不挡镜头 */
    cd.rotation.y=-Math.PI/2; cd.position.set(w/2-.13,2.26,4.28); g.add(cd);
    box(.05,.82,1.04,mat(0x6a4a34,.7),w/2-.09,2.26,4.28,g).castShadow=false;
    act(w/2-1.6,4.3,2.0,"看高考倒计时牌",function(){
      toast("距高考还有 "+(campaign?campaignDay().left:280)+" 天","值日生每天早读前撕一页。撕到两位数那天，全班都没说话。")});
  }
  if(!empty&&isMyClass(room.n)){
    var poster=new THREE.Mesh(new THREE.PlaneGeometry(1.0,1.5),__stdMat({
      map:inTex("worldposter",380,514,function(c,W,H){
        var gr=c.createLinearGradient(0,0,0,H);
        gr.addColorStop(0,"#1d3a5c");gr.addColorStop(.55,"#c96a4a");gr.addColorStop(1,"#2c2436");
        c.fillStyle=gr;c.fillRect(0,0,W,H);
        c.fillStyle="rgba(255,226,160,.95)";c.beginPath();c.arc(W/2,300,58,0,7);c.fill();
        c.fillStyle="#23202e";
        c.beginPath();c.moveTo(0,H);c.lineTo(90,330);c.lineTo(180,410);c.lineTo(270,320);c.lineTo(W,400);c.lineTo(W,H);c.closePath();c.fill();
        c.fillStyle="#f7ecd4";c.textAlign="center";
        c.font="900 62px Georgia,serif";c.fillText("2026",W/2,92);
        c.font="900 54px 'Songti SC','SimSun',serif";
        c.fillText("考完就去",W/2,168);c.fillText("看世界",W/2,238);
      }),roughness:.85}));
    poster.position.set(-w/2+.15,2.0,-4.35); poster.rotation.y=Math.PI/2; g.add(poster);   /* 贴西墙北角 */
    var nosign=new THREE.Mesh(new THREE.PlaneGeometry(.82,.36),__stdMat({
      map:inTex("notourclass",380,168,function(c,W,H){
        c.fillStyle="#f6f1e2";c.fillRect(0,0,W,H);
        c.strokeStyle="#9e1f14";c.lineWidth=8;c.strokeRect(5,5,W-10,H-10);
        c.fillStyle="#9e1f14";c.textAlign="center";
        c.font="900 66px 'Songti SC','SimSun',serif";c.fillText("非本班勿入",W/2,108);
      }),roughness:.85}));
    /* 「非本班勿入」贴在前门门扇上, 门开它跟着门走, 不悬空 */
    var _fd=(window.__roomDoors||[]).filter(function(q){return q.which==="front"})[0];
    nosign.position.set(.6,1.02,-.06); nosign.rotation.y=Math.PI;
    if(_fd)_fd.g.add(nosign); else {nosign.position.set(4.8,1.6,d/2-.16); g.add(nosign)}
    actS(-w/2+1.6,-4.3,2.0,"看海报 · 2026考完就去看世界",function(){
      var _g=smallGain("poster@"+room.n);
      if(_g)stats.mood=Math.min(100,stats.mood+3);
      toast("2026 考完就去看世界","贴了一整年，边角都卷了。每次做不出来题就抬头看一眼。"+(_g?"":smallNote()));
      renderStats()});
    actS(-1.3,.8,2.0,"和同桌小声说话",function(){
      /* 认现在 (A560): 熄灯后教室没人 (A482), 待在屋里跨过
         熄灯还能和同桌说话、岳主任还来班门口, 现场对不上。 */
      if(!indoorAwake(timeMin)){toast("教室空了","熄灯了，同桌回寝了。黑板上的字在月光里发白，明天早读见。");return}
      /* 岳主任原话梗 (用户确认): 班里一说话他就出现, 每次说法随机、意思不变 */
      var ls=["「继续说啊咋不说了 不是可能说吗」",
        "「说啊，接着说啊。我站门口听半天了，咋我一进来没声了啊？」",
        "「不是可能说吗？继续啊，让全班都听听你说啥啊。」",
        "「有个学生该有的样子没有。嫩一群啊，上课说话还挺热闹啊？」"];
      showEvent("岳主任在班门口",ls[Math.floor(Math.random()*ls.length)]+
        "<br><br>全班瞬间静音，只有翻卷子的声音。他吵完，语气又慢下来：「高三了啊，心收一收啊。听话啊。」",
        [{label:"低头写题",sub:"疲劳 +2",fn:function(){stats.fatigue=Math.min(100,stats.fatigue+2);renderStats()}},
         {label:"等他走远再说",sub:smallSub("deskmate@"+room.n,"心情 +3"),fn:function(){
            if(smallGain("deskmate@"+room.n))stats.mood=Math.min(100,stats.mood+3);
            renderStats();
            toast("脚步声远了","同桌憋着笑把纸条推过来：刚才说到哪儿了？")}}]);
    });
  }
  /* 北墙两组窗之间墙垛挂白板 (窗下柜全景照: 白板在两组窗正中间) */
  box(1.45,1.25,.06,mat(0x9aa2ac,.5),0,2.05,-d/2+.13,g).castShadow=false;
  box(1.34,1.13,.03,mat(0xf6f8f6,.35),0,2.05,-d/2+.17,g).castShadow=false;
  /* 红色通知贴纸: 东墙黑板南边墙面 (照片里在前门/黑板转角一带) */
  for(var rn=0;rn<5;rn++)box(.03,.36,.24,mat(rn%2?0xc0271c:0xf0e6da,.85),w/2-.14,2.55-Math.floor(rn/3)*.48,-4.72+(rn%3)*.3,g).castShadow=false;
  /* ---- 后墙整面绿黑板 (第五批照片): 左班级日报信息栏 + 金榜题名/签名涂鸦 ----
     真人姓名不入游戏: 签名只做粉笔连笔涂鸦和通用祝福 */
  (function(){
    var mine=isMyClass(room.n);
    box(.12,1.95,7.0,mat(0x6d543c,.65),-w/2+.18,2.02,0,g);   /* 后黑板整面在西墙 */
    var bb=new THREE.Mesh(new THREE.PlaneGeometry(6.8,1.78),__stdMat({
      map:canvasTex(1600,260,function(c,W2,H2){
        c.fillStyle="#21473a";c.fillRect(0,0,W2,H2);
        for(var i=0;i<340;i++){c.fillStyle="rgba(220,235,225,.06)";
          c.beginPath();c.ellipse((i*131)%W2,(i*61)%H2,40,7,(i%5)*.4,0,7);c.fill()}
        /* 左: 班级日报信息栏 (印刷字) */
        c.fillStyle="rgba(246,250,246,.95)";c.textAlign="left";
        c.font="900 34px 'Songti SC','SimSun',serif";
        c.fillText("班 级 日 报 信 息",18,42);
        c.font="600 25px 'Songti SC','SimSun',serif";
        ["日  期：____月____日","本班实有人数：______","本日出勤人数：______",
         "本日请假人数：______","请假学生名单："].forEach(function(t,i){
          c.fillText(t,20,86+i*36)});
        c.strokeStyle="rgba(240,246,240,.55)";c.lineWidth=2;
        c.beginPath();c.moveTo(330,10);c.lineTo(330,H2-10);c.stroke();
        if(empty){
          c.fillStyle="rgba(230,240,232,.4)";c.font="600 30px 'Kaiti SC','KaiTi',serif";
          c.fillText("（擦得只剩粉笔灰印子）",560,140); return;
        }
        if(mine){
          /* 金榜题名大字, 黄白粉笔 */
          c.textAlign="center";
          c.font="900 168px 'Kaiti SC','STKaiti','KaiTi','Songti SC',serif";
          "金榜题名".split("").forEach(function(ch,i){
            var x=520+i*230;
            c.fillStyle="rgba(240,220,150,.35)";c.fillText(ch,x+4,196);
            c.fillStyle=i%2?"rgba(246,248,240,.96)":"rgba(245,222,150,.97)";
            c.fillText(ch,x,192);
          });
          c.font="900 40px 'Kaiti SC','KaiTi',serif";c.fillStyle="rgba(246,248,240,.95)";
          c.fillText(["","一","二","三","四","五","六","七","八","九","十","十一","十二","十三","十四","十五","十六","十七","十八","十九","二十"][myClass]+"班",1470,58); c.fillText("全体上岸",1470,112);
          c.font="700 30px 'Kaiti SC','KaiTi',serif";
          c.fillStyle="rgba(255,190,190,.92)";c.fillText("高考加油!",430,52);
          c.fillStyle="rgba(190,225,255,.9)";c.fillText("必胜!",392,238);
          c.fillStyle="rgba(255,230,160,.92)";c.fillText("前程似锦",1320,238);
          /* 签名墙: 连笔粉笔涂鸦 (无真名), 彩色粉笔 */
          var cols=["rgba(246,248,240,.9)","rgba(255,200,200,.88)","rgba(255,232,170,.9)",
                    "rgba(190,225,255,.88)","rgba(200,245,205,.85)"];
          var seed=7; function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
          for(var q=0;q<86;q++){
            var x=360+rnd()*1180, y=22+rnd()*218;
            if(y>70&&y<200&&x>430&&x<1330&&rnd()<.55)y=rnd()<.5?26+rnd()*36:208+rnd()*36;
            c.strokeStyle=cols[q%5];c.lineWidth=2.4;c.lineCap="round";
            var n=2+Math.floor(rnd()*2);
            for(var ch2=0;ch2<n;ch2++){
              var cx=x+ch2*26, cy=y;
              c.beginPath();
              for(var st=0;st<5;st++){
                var px=cx-9+rnd()*18, py=cy-10+rnd()*20;
                st?c.lineTo(px,py):c.moveTo(px,py);
              }
              c.stroke();
              c.beginPath();c.moveTo(cx-10,cy-4+rnd()*8);c.lineTo(cx+10,cy-6+rnd()*8);c.stroke();
            }
            if(q%11===0){c.beginPath();c.arc(x+70,y,7,0,7);c.stroke()}
          }
        }else{
          c.textAlign="center";
          c.font="900 92px 'Kaiti SC','STKaiti','KaiTi',serif";
          c.fillStyle="rgba(245,222,150,.95)";c.fillText("金 榜 题 名",820,140);
          c.font="700 34px 'Kaiti SC','KaiTi',serif";c.fillStyle="rgba(246,248,240,.9)";
          c.fillText("错题不过夜 · 早读 6:20 · 值日看表",820,216);
          c.fillStyle="rgba(255,200,200,.9)";c.fillText("高考加油",1400,70);
        }
      }),roughness:.88}));
    bb.rotation.y=Math.PI/2; bb.position.set(-w/2+.27,2.02,0); g.add(bb);
    box(.2,.08,7.0,mat(0x6d543c,.7),-w/2+.3,1.0,0,g);          /* 粉笔槽 */
    [-2.2,.8,2.6].forEach(function(z,i){box(.035,.035,.17,mat(i?0xf4f4f0:0xffe2a0,.9),-w/2+.3,1.07,z,g)});
    /* 蓝簸箕 + 扫帚靠后墙南角 (照片) */
    var dp=new THREE.Group(); dp.position.set(-w/2+.7,0,4.4); dp.rotation.y=Math.PI/2+.3; g.add(dp);
    box(.42,.07,.46,mat(0x2b6fd0,.45),0,.05,0,dp);
    box(.42,.2,.06,mat(0x2b6fd0,.45),0,.14,-.22,dp);
    [-.2,.2].forEach(function(o){box(.05,.16,.46,mat(0x2b6fd0,.45),o,.12,0,dp)});
    var hd=box(.05,1.05,.05,mat(0xd8d2c4,.6),0,.62,-.3,dp); hd.rotation.x=.18;
    box(.16,.09,.07,mat(0x2b6fd0,.5),0,1.16,-.4,dp);
    var brm=box(.045,1.35,.045,mat(0x8a6a4a,.8),.55,.68,-.15,dp); brm.rotation.z=.16;
    box(.3,.3,.07,mat(0xc4a06a,.95),.66,.14,-.15,dp);
    col(-w/2+.55,4.55,.45,.5);   /* 簸箕扫帚实体 (A282): 以前能从扫帚杆上穿过去;
       贴西墙小盒, 后门 (-3.9) 直线进出只被胶囊轻轻推开 .1 米不堵门 */
    actS(-w/2+1.6,0,2.6,mine?"看后黑板 · 金榜题名":"看后黑板",function(){
      var _g=smallGain("backboard@"+room.n);
      if(_g)stats.mood=Math.min(100,stats.mood+4);
      toast(mine?"金榜题名":"后黑板",(mine?
        "整面绿黑板写满了全班的签名，中间四个大字。左边班级日报信息栏的日期，还停在最后那天。":
        "班级日报信息栏、值日表，还有粉笔写的大字。")+(_g?"":smallNote()));
      renderStats();
    });
  })();
  /* 真窗 (按用户教室照片): 黑色窗框, 上大下小两排, 无窗帘, 玻璃透明。
     南墙两扇在前后门之间, 窗外开敞走廊; 北墙两组 (西四扇/东三扇),
     窗外院落与对面教学楼。窗外全是实体几何, 不是贴图假窗。 */
  (function(){
    var frameM=mat(0x14181c,.4);
    var glassM=__stdMat({color:0xcfe0ea,transparent:true,
      opacity:.13,roughness:.08,metalness:.25,side:THREE.DoubleSide,depthWrite:false});
    function classWin(x,side,ww,cols){
      var z=side*d/2, sill=.95, top=2.98, midY=1.62;   /* 下排矮窗 + 上排大窗 (照片) */
      var glass=new THREE.Mesh(new THREE.PlaneGeometry(ww,top-sill),glassM);
      glass.position.set(x,(sill+top)/2,z); g.add(glass);
      box(ww+.16,.1,.3,frameM,x,top+.02,z,g).castShadow=false;
      box(ww+.2,.09,.38,mat(0xd8d2c4,.7),x,sill-.03,z,g).castShadow=false;  /* 窗台板 */
      box(ww,.08,.16,frameM,x,midY,z,g).castShadow=false;                  /* 横框 */
      for(var i=0;i<=cols;i++)
        box(.09,top-sill,.16,frameM,x-ww/2+ww*i/cols,(sill+top)/2,z,g).castShadow=false;
    }
    classWin(-1.55,1,1.9,2); classWin(1.55,1,1.9,2);        /* 南: 走廊侧两扇 */
    classWin(-2.4,-1,3.2,4); classWin(1.9,-1,2.2,3);     /* 北: 西组四扇/东组三扇 */
    /* ---- 窗外实体景: 南走廊 + 院落 + 对面楼; 北院落 + 对面楼 ---- */
    var GY=-8;   /* 通用教室样板按三楼高度看下去的院落地面 */
    function oppositeBuilding(zc,flip){
      var bg=new THREE.Group(); bg.position.set(0,0,zc); g.add(bg);
      box(56,18.5,12,photoMat("brick-pink",1.35),0,GY+9.25,0,bg).castShadow=false;  /* 粉红砖主体 */
      box(56,3.7,12,photoMat("brick-cream",1.5),0,GY+16.65,0,bg).castShadow=false;  /* 米白顶层 */
      box(56,3.7,12,photoMat("block-grey",1.9,0xbfc2c4),0,GY+1.85,0,bg).castShadow=false; /* 灰首层 */
      var rf=box(57,.6,13,mat(0x35597c,.85),0,GY+18.8,0,bg); rf.castShadow=false;
      for(var f=0;f<5;f++){
        var fy=GY+f*3.7;
        box(56,1.1,.25,mat(f===0?0x8d979f:0x8a5a44,.9),0,fy+.55,flip*6.4,bg).castShadow=false; /* 栏板: 一楼灰/上层深棕红 (照片) */
        for(var cx=-26;cx<=26;cx+=4.33)
          box(.42,3.7,.42,mat(0xf2eee2,.9),cx,fy+1.85,flip*6.4,bg).castShadow=false; /* 白柱 */
        for(var wx=-24;wx<=24;wx+=4.8)
          box(2.6,1.9,.15,mat(0x24313e,.3),wx,fy+2.1,flip*6.05,bg).castShadow=false; /* 教室窗 */
      }
      return bg;
    }
    /* 南: 开敞走廊 (地面/顶棚/白柱/栏板) + 院落 + 对面教学楼 */
    box(30,.18,3.0,mat(0xcac2b0,.9),0,-.09,d/2+1.5,g).castShadow=false;       /* 走廊地面 */
    box(30,.25,3.2,mat(0xe8e2d2,.95),0,3.82,d/2+1.6,g).castShadow=false;      /* 走廊顶棚 */
    box(30,1.08,.22,mat(0x8a5a44,.9),0,.54,d/2+2.95,g).castShadow=false;      /* 深棕红栏板 (照片) */
    box(30,.12,.3,mat(0xf2eee2,.9),0,1.14,d/2+2.95,g).castShadow=false;
    for(var px=-13;px<=13;px+=4.33)
      box(.45,3.7,.45,mat(0xf2eee2,.9),px,1.85,d/2+2.95,g).castShadow=false;  /* 走廊白柱 */
    box(90,.1,34,mat(0x9a958c,1),0,GY-.05,d/2+20,g).castShadow=false;         /* 南院落地面 */
    box(90,.12,10,mat(0x4c6b3c,1),0,GY+.02,d/2+13,g).castShadow=false;        /* 绿化带 */
    oppositeBuilding(d/2+38,-1);
    /* 北: 院落 + 树 + 对面教学楼 (照片里窗外就是对面楼的走廊和金字栏板) */
    box(90,.1,34,mat(0x9a958c,1),0,GY-.05,-d/2-20,g).castShadow=false;
    box(90,.12,9,mat(0x4c6b3c,1),0,GY+.02,-d/2-12,g).castShadow=false;
    oppositeBuilding(-d/2-34,1);
    [-14,-6,4,12].forEach(function(tx,i){
      var tz=(i%2?1:-1)*(d/2+11+(i%3)*2);
      var tr=new THREE.Mesh(new THREE.CylinderGeometry(.16,.22,4.6,7),mat(0x5a4632,1));
      tr.position.set(tx,GY+2.3,tz); g.add(tr);
      var crown=new THREE.Mesh(new THREE.IcosahedronGeometry(2.1,1),
        __stdMat({color:0x46683c,roughness:1,flatShading:true}));
      crown.position.set(tx,GY+5.6,tz); g.add(crown);
    });
    actS(0,d/2-1.2,1.9,"趴走廊窗边看看",function(){
      var _g=smallGain("winS@"+room.n);
      if(_g)stats.mood=Math.min(100,stats.mood+2);
      toast("走廊窗","窗外就是开敞走廊和栏板，对面楼的走廊也看得清。岳主任的脚步声先从这儿传进来。"+(_g?"":smallNote()));
      renderStats()});
    actS(-2.4,-d/2+1.3,1.9,"看北窗外",function(){
      var _g=smallGain("winN@"+room.n);
      if(_g)stats.mood=Math.min(100,stats.mood+2);
      toast("北窗","院落、对面教学楼的开敞走廊，还有栏板上的金字。雪天从这儿看出去最好看。"+(_g?"":smallNote()));
      renderStats()});
  })();
  /* 黑板两侧黑音箱 (东墙, 挂在黑板两头上方) + 课程表 (南墙前门边墙垛) */
  [-3.72,3.72].forEach(function(z){
    box(.3,.66,.4,mat(0x17191d,.6),w/2-.3,3.02,z,g);
    [3.18,2.84].forEach(function(y,i){
      var cone=new THREE.Mesh(new THREE.CylinderGeometry(i?.14:.09,i?.17:.11,.06,16),mat(0x2c3138,.7));
      cone.rotation.z=Math.PI/2; cone.position.set(w/2-.48,y,z); g.add(cone);
    });
  });
  /* 课程表跟真实作息同一张表: 早读+15节语数英综合轮换 (选科未知不编物化生),
     当前节次红框标出, 进教室时按当时时间画 */
  var _lessons=schedule.filter(function(q){return q.subj||/早读/.test(q.n)});
  var wb=new THREE.Mesh(new THREE.PlaneGeometry(.8,1.08),__stdMat({
    map:canvasTex(340,440,function(c,W,H){
      c.fillStyle="#f6f8f6";c.fillRect(0,0,W,H);
      c.strokeStyle="#9aa2ac";c.lineWidth=6;c.strokeRect(4,4,W-8,H-8);
      c.fillStyle="#24365a";c.font="900 34px 'Songti SC',serif";c.textAlign="center";
      c.fillText("课 程 表",W/2,52);
      c.font="600 17px sans-serif";c.fillStyle="#6a7686";
      c.fillText("6:20 早读 · 一天15节 · 22:20 熄灯",W/2,80);
      _lessons.forEach(function(q,i){
        var col=i%4,row=Math.floor(i/4),x=18+col*78,y=94+row*82;
        var now=timeMin>=q.t&&timeMin<q.e;
        c.fillStyle=now?"#f6d9d2":(i%2?"#e8eef4":"#ffffff");
        c.fillRect(x,y,72,74);
        c.strokeStyle=now?"#c0271c":"rgba(120,130,145,.6)";c.lineWidth=now?4:1.5;
        c.strokeRect(x,y,72,74);
        c.fillStyle=now?"#9e1f14":"#33424e";c.font="900 26px 'Songti SC',serif";
        c.fillText(q.subj||"早读",x+36,y+34);
        c.font="600 16px Georgia,serif";c.fillStyle="#6a7686";
        c.fillText(fmt(q.t),x+36,y+60);
      });
    }),roughness:.35}));
  wb.position.set(2.9,2.05,d/2-.15); wb.rotation.y=Math.PI; g.add(wb);   /* 贴南墙, 前门边上 */
  /* 讲台 (东头, 前黑板底下) */
  box(1.5,.18,3.4,mat(0xb9a888,.8),w/2-.95,.09,0,g);
  box(.8,.95,1.8,mat(0x7a5c40,.65),w/2-1.0,.66,0,g);
  bookStack(g,w/2-1.05,1.14,-.55,4,3);
  box(.36,.06,.5,mat(0xf0ead8,.9),w/2-1.0,1.17,.45,g);
  col(w/2-1.0,0,1.0,2.0);
  /* 东北角: 白色立式空调 + 桶装水饮水机 (确证) */
  var acU=box(.62,1.95,.42,mat(0xf2f2ee,.35),4.15,.98,-d/2+.45,g);
  box(.5,.7,.05,mat(0xc9ced4,.5),4.15,1.55,-d/2+.69,g);
  for(var av=0;av<6;av++)box(.46,.035,.03,mat(0x8d9299,.6),4.15,1.28+av*.11,-d/2+.72,g);
  box(.3,.12,.04,new THREE.MeshBasicMaterial({color:0x1d3a4c}),4.15,1.02,-d/2+.68,g);
  box(.4,1.0,.4,mat(0xe8eaec,.4),3.55,.5,-d/2+.42,g);
  var bottle=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.46,14),
    __stdMat({color:0x7ab0d8,transparent:true,opacity:.72,roughness:.15}));
  bottle.position.set(3.55,1.26,-d/2+.42); g.add(bottle);
  box(.07,.1,.06,mat(0xc0271c,.5),3.44,.82,-d/2+.65,g);
  box(.07,.1,.06,mat(0x2c6aa0,.5),3.66,.82,-d/2+.65,g);
  col(3.9,-d/2+.45,1.4,.7);
  var spare=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.46,14),
    __stdMat({color:0x7ab0d8,transparent:true,opacity:.55,roughness:.15}));
  spare.position.set(3.02,.24,-d/2+.42); g.add(spare);   /* 备桶/空桶 (A499) */
  if(!empty&&indoorAwake(timeMin)&&!isClassTime()){
    var wp=inPerson(npcLooks[room.n.length%npcLooks.length],3.3,-d/2+1.25,Math.PI);
    wp.userData.armR.rotation.x=-.85;   /* 课间接水 */
  }
  actS(3.55,-d/2+1.4,1.7,"接一杯水",function(){
    var _g=smallGain("water@"+room.n);
    if(_g)stats.mood=Math.min(100,stats.mood+3);
    chime([880]); renderStats();
    toast("饮水机","咕咚咕咚。课间接水的人排成队，这桶又快见底了。"+(_g?"":smallNote()))});
  /* 窗下整排白色红边储物柜 + 柜顶盆栽 (教室高清照) */
  cabinetRow(g,-.4,-d/2+.35,6,0,true); col(-.4,-d/2+.35,7.4,.7);   /* 北墙窗下整排白储物柜 */
  for(var pp2=0;pp2<6;pp2++){
    var px2=-3.4+pp2*1.2, pz2=-d/2+.38;
    var pot2=new THREE.Mesh(new THREE.CylinderGeometry(.13,.1,.17,10),
      mat([0xa85a3c,0xe8e2d2,0x7a9a7a][pp2%3],.8));
    pot2.position.set(px2,1.07,pz2); g.add(pot2);
    for(var lf=0;lf<5;lf++){
      var leaf2=new THREE.Mesh(new THREE.IcosahedronGeometry(.13,0),
        __stdMat({color:0x3a6036,roughness:1,flatShading:true}));
      leaf2.position.set(px2+((lf*37)%10-5)*.035,1.27+lf*.05,pz2+((lf*53)%10-5)*.03);
      g.add(leaf2);
    }
  }
  /* 课桌椅: 六排五列, 全部面朝东边前黑板 (椅子在桌西边) */
  var seed=0, seats=[];
  [-3.6,-1.8,0,1.8,3.6].forEach(function(z,ci){
    for(var r=0;r<6;r++){
      var x=2.85-r*1.32;
      if(empty&&((ci+r)%3===0))continue;
      deskChair(g,x,z,seed++,empty,-Math.PI/2);
      col(x-.14,z,.84,.8);   /* 课桌椅实体 (A281): 房间版教室以前整套
        课桌椅没登记碰撞, 能从桌子中间趟过去 (走进式教室早有)。
        盒宽 .84 盖桌面+凳面大部, 行间留 .48 胶囊净空起身能滑出,
        列间过道 1.0 米照常走; 坐姿传送进凳位, 起身走 poseExitSpot */
      if(!empty)seats.push([x,z]);
    }
  });
  if(fineClass){
    /* A726 精细样板杂物层: 书包挂椅背/放脚边、水杯、笔袋、卷子、
       墙面通用纸张 (只有红头条+灰线, 不编文字)、粉笔槽粉笔灰+
       板擦、窗台杂物、门口地面磨痕。全部收进两份实例化网格
       (盒子+圆柱, instanceColor 上色), 整间教室只多 2 个 draw;
       位置按座位种子固定, 每次进同一间摆法一致。 */
    var _fb=[], _fc=[];
    function fb(x,y,z,sx,sy,sz,col,ry,rz){
      _fb.push([x,y,z,sx,sy,sz,col,ry||0,rz||0])}
    var packCols=[0x2c3138,0xa03424,0x2c4a72,0x3c6b4c,0xc96a8a,0xe8a13a,0x5a3c6e];
    seats.forEach(function(st,si){
      var x=st[0],z=st[1],sd=si*7+3;
      if(sd%5<2){   /* 书包挂椅背西侧 */
        var pc=packCols[sd%7];
        fb(x-.82,.56,z+(sd%3-1)*.08,.2,.44,.34,pc);
        fb(x-.94,.5,z+(sd%3-1)*.08,.06,.27,.24,pc);
        fb(x-.82,.81,z+(sd%3-1)*.08,.05,.07,.17,0x22262c);
      }else if(sd%5===2){   /* 书包放脚边地上 */
        var pc2=packCols[(sd+3)%7];
        fb(x-.3,.23,z+.52,.34,.46,.22,pc2,(sd%4)*.3);
        fb(x-.3,.2,z+.65,.24,.3,.05,pc2,(sd%4)*.3);
      }
      if(sd%3===0)_fc.push([x+.22,.9,z-.3,packCols[(sd+1)%7]]);  /* 水杯 */
      if(sd%3===1)fb(x+.18,.83,z+.26,.2,.06,.09,packCols[(sd+2)%7],.3); /* 笔袋 */
      if(sd%4===1)fb(x-.05,.815,z+.18,.3,.025,.22,0xf2eee2,-.22);       /* 散卷子 */
      if(sd%6===3)fb(x+.26,.82,z+.05,.05,.03,.05,0xf4f4f0);             /* 橡皮 */
    });
    /* 墙面通用纸张: 南墙窗间墙垛+北墙墙垛, 红头条+灰线不编字 */
    [[-.2,d/2-.14,Math.PI],[.35,d/2-.14,Math.PI],
     [-4.35,-d/2+.14,0],[4.35,-d/2+.14,0]].forEach(function(pp,pi){
      fb(pp[0],2.05,pp[1],.42,.58,.015,0xf6f2e6,pp[2],pi%2?.03:-.03);
      fb(pp[0],2.28,pp[1]+(pp[2]?-.012:.012),.42,.09,.017,0xa03424,pp[2],pi%2?.03:-.03);
      for(var ln=0;ln<4;ln++)
        fb(pp[0],2.08-ln*.11,pp[1]+(pp[2]?-.012:.012),.32,.025,.017,0x9aa2ac,pp[2],pi%2?.03:-.03);
    });
    /* 粉笔槽: 粉笔灰带+板擦+粉笔头 */
    fb(w/2-.3,1.135,0,.16,.012,6.6,0xdfe6da);
    fb(w/2-.3,1.17,-1.4,.09,.05,.3,0x6d543c);
    fb(w/2-.3,1.2,-1.4,.07,.03,.26,0x3c4a42);
    [-.6,.9,2.2].forEach(function(cz){fb(w/2-.3,1.15,cz,.03,.03,.11,0xf4f4f0)});
    /* 讲台: 红笔+卷子+水杯 */
    fb(w/2-1.0,1.21,.18,.18,.025,.03,0xc0271c,.4);
    fb(w/2-.95,1.16,-.05,.34,.04,.26,0xf2eee2,-.15);
    _fc.push([w/2-1.15,1.24,.62,0x2c4a72]);
    /* 南窗台杂物 + 饮水机边水杯摞/水渍 */
    fb(-1.9,1.0,d/2-.1,.36,.09,.26,0xf2eee2,.12);
    _fc.push([1.95,1.02,d/2-.08,0xc96a8a]);
    _fc.push([3.28,.62,-d/2+.66,0xe8e2d2]);
    fb(3.55,.012,-d/2+.78,.5,.012,.34,0x8a949c);
    /* 前后门口地面磨痕 */
    [3.9,-3.9].forEach(function(dx){
      fb(dx,.008,d/2-.7,1.3,.01,1.1,0xb9b2a2);
      fb(dx+.2,.012,d/2-.5,.7,.01,.5,0xa8a294);
    });
    var _unit=new THREE.BoxGeometry(1,1,1);
    var _im=new THREE.InstancedMesh(_unit,
      __stdMat({color:0xffffff,roughness:.85}),_fb.length);
    var _M=new THREE.Matrix4(),_Q=new THREE.Quaternion(),
        _E=new THREE.Euler(),_V=new THREE.Vector3(),_S=new THREE.Vector3();
    _fb.forEach(function(a,i){
      _E.set(0,a[7],a[8]); _Q.setFromEuler(_E);
      _M.compose(_V.set(a[0],a[1],a[2]),_Q,_S.set(a[3],a[4],a[5]));
      _im.setMatrixAt(i,_M); _im.setColorAt(i,new THREE.Color(a[6]));
    });
    _im.instanceMatrix.needsUpdate=true;
    if(_im.instanceColor)_im.instanceColor.needsUpdate=true;
    _im.castShadow=false; _im.receiveShadow=true; g.add(_im);
    var _cm=new THREE.InstancedMesh(
      new THREE.CylinderGeometry(.052,.047,.19,10),
      __stdMat({color:0xffffff,roughness:.4}),_fc.length);
    _fc.forEach(function(a,i){
      _M.compose(_V.set(a[0],a[1],a[2]),
        _Q.identity(),_S.set(1,1,1));
      _cm.setMatrixAt(i,_M); _cm.setColorAt(i,new THREE.Color(a[3]));
    });
    _cm.instanceMatrix.needsUpdate=true;
    if(_cm.instanceColor)_cm.instanceColor.needsUpdate=true;
    _cm.castShadow=false; g.add(_cm);
    window.__fineClassCount=_fb.length+_fc.length;
  }
  if(empty){
    box(.7,.9,1.6,mat(0x8a7a62,.9),-4.25,.45,-4.2,g);            /* 旧纸箱靠西墙 */
    box(.6,.7,1.2,mat(0x9a8a6e,.9),-4.25,1.25,-4.2,g);
    col(-4.25,-4.2,.85,1.75);   /* 旧纸箱实体 (A281) */
    var broom=box(.05,1.5,.05,mat(0x8a6a4a,.8),-4.55,.75,3.2,g); broom.rotation.z=.24;
    toast(room.n,"桌椅摞着，黑板上还有上一届擦剩的半行字。安静得能听见自己的脚步。");
  }else{
    /* 同学与老师 (上课时满座感, 课间三三两两) */
    /* 宿舍冒烟那一夜 (A491/A495): 出事那栋的学生直接进教室
       趴桌睡, 不抱被子不打地铺不挪桌椅, 老师巡查; 男女寝都
       可能, 趴桌的长相认出事那边。深夜平时教室没人 (A482),
       只有事件进行到进教室阶段才有人趴着。 */
    var smokeNight=!!window.__smokeClassroom;
    var smokeLooks=window.__smokeClassroom==="boy"?
      [0,2,3,5,7,8,9,11]:[1,4,6,10,1,4,6,10];
    var n=smokeNight?8:(!indoorAwake(timeMin)?0:(isClassTime()?11:(mode==="gao"?5:3)));
    for(var i=0;i<n;i++){
      var st=seats[(i*7+3)%seats.length];
      var p=inPerson(npcLooks[smokeNight?smokeLooks[i]:i%npcLooks.length],
        st[0]-.62,st[1],Math.PI/2);   /* 坐椅子上朝东看黑板 */
      sitPose(p);
      if(smokeNight){   /* 趴桌睡姿, 跟玩家趴桌同一套 (04b applyPose) */
        p.userData.hips.rotation.x=.82; p.userData.hips.position.y=.56;
        p.userData.armL.rotation.x=-1.25; p.userData.armR.rotation.x=-1.25;
        p.userData.head.rotation.x=.4;
      }
      else if(i%4===2)p.userData.hips.rotation.x=.55;               /* 低头写题 */
    }
    if(smokeNight){
      var pt=inPerson(teacherLooks[1],-.4,4.35,-Math.PI/2,"巡查老师");
      pt.userData.armR.rotation.x=-.35;
    }
    if(indoorAwake(timeMin)&&!isClassTime()&&mode==="gao"&&!empty){
      /* 课间: 后排窗边三三两两站着说话, 不再全员坐着发呆 */
      [[-3.9,-3.4,.7],[-3.3,-2.8,-2.2],[-4.0,2.9,1.2],[-3.4,3.5,-1.9],[1.2,-4.35,.4]]
        .forEach(function(q,qi){
          var sp2=inPerson(npcLooks[(qi*3+2)%npcLooks.length],q[0],q[1],q[2]);
          sp2.userData.armR.rotation.x=-.5-(qi%3)*.25;
          if(qi%2)sp2.userData.head.rotation.y=.35;
        });
    }
    if(!smokeNight&&indoorAwake(timeMin)&&(isClassTime()||mode!=="gao")){ /* A482 深夜老师不在讲台 */
      var tc=inPerson(teacherLooks[room.n.length%4],w/2-1.75,.9,-Math.PI/2+.25,
        isMyClass(room.n)?"班主任":"任课老师");               /* 站讲台边面朝全班 (西) */
      tc.userData.armR.rotation.x=-1.15;                       /* 指着黑板 */
      actS(w/2-2.4,.9,2.2,"和老师说话",function(){
        /* 认现在 (A560): 老师是上课时建进讲台的, 下课/熄灯后
           待在教室里还能搭话领心情, 跟深夜老师不在讲台
           (A482) 对不上。高三模式课间老师回办公室了。 */
        if(!indoorAwake(timeMin)){toast("讲台空着","熄灯了，老师回去了。粉笔还搁在讲台边上，明天早读见。");return}
        if(mode==="gao"&&!isClassTime()){toast("老师不在","下课了，老师回办公室批卷子去了。有问题去办公室找，或者上课再问。");return}
        /* 用户梗 (2026-12-21): 这位老师口头禅「继续继续」, 班里一说话他就说继续。
           第一次搭话必撞上这一幕, 之后和讲题台词随机轮换 */
        if(!window.__jixuSeen||Math.random()<.45){
          window.__jixuSeen=1;
          showEvent("「继续，继续。」",
            "后排有人小声说话，越说越起劲。老师粉笔一停，头都没回：<br><br>「继续，继续。」<br><br>"+
            "全班瞬间静音。老师这才慢慢转过来，粉笔还举在半空：「说啊，刚才不是挺热闹吗？继续。」<br><br>"+
            "没人敢接话。老师点点头，转身接着往下写——好像什么都没发生过。",
            [{label:"低头装记笔记",sub:"笔在纸上划拉，其实一个字没写",fn:function(){
                toast("躲过一劫","同桌在草稿纸角上写了四个字推过来：继续继续。")}},
             {label:"憋笑憋到肩膀抖",sub:smallSub("teacher@"+room.n,"心情 +5 · 有风险"),fn:function(){
                if(smallGain("teacher@"+room.n))stats.mood=Math.min(100,stats.mood+5);
                toast("被点名了","老师看了你一眼：「你也继续？」你立刻不抖了。")}}]);
          return;
        }
        showEvent("老师","「这道题去年考过，今年换个问法还得会。别光抄答案，把过程写给我看。」<br><br>粉笔灰落在袖口上，老师拍了拍手。",
          [{label:"点头记下",sub:smallSub("teacher@"+room.n,"心情 +3"),fn:function(){
             if(smallGain("teacher@"+room.n))stats.mood=Math.min(100,stats.mood+3)}},
           {label:"问一道错题",sub:smallSub("teacher@"+room.n,"疲劳 +2 · 心里踏实了"),fn:function(){
             stats.fatigue=Math.min(100,stats.fatigue+2);
             if(smallGain("teacher@"+room.n))stats.mood=Math.min(100,stats.mood+5);
             toast("问明白了","卡了三天的那一步，原来就差一条辅助线。")}}]);
      });
    }
  }
  /* 互动: 黑板涂鸦 / 自己的座位趴桌 */
  actS(w/2-1.9,-1.2,2.4,"在黑板角落写一句",function(){
    paused=true; $("boardInput").value=boardState[key]||"";
    $("boardOverlay").classList.remove("hidden");
    window.__boardKey=key;
  });
  var mySeat=isMyClass(room.n)?[-.96,0]:[.46,1.6];
  actS(mySeat[0]-.7,mySeat[1],1.9,isMyClass(room.n)?"回自己座位 · 趴一会儿":"坐下趴一会儿",function(){
    if(mode==="gao"&&isClassTime()&&!empty){
      showEvent("上课趴桌","眼皮沉得像挂了铅。书立起来挡着脸，趴五分钟——老师的脚步声在过道里来来回回。",
        [/* A727 对照恶霸鲁尼上课: 坐在自己座位上认真上这节
            课, 课程小游戏从教室里进, 不只靠暂停菜单 */
         {label:"认真上这节课 · 课程小游戏",sub:"坐在座位上听讲答题，过关涨课程等级",fn:function(){
            setPose("sit",IN.x+mySeat[0]-.62,IN.z+mySeat[1],Math.PI/2);
            if(window.__openMini)window.__openMini();
          }},
         {label:"趴五分钟",sub:smallSub("nap@"+room.n,"睡眠 +11 · 可能被发现"),fn:function(){
            setPose("nap",IN.x+mySeat[0]-.62,IN.z+mySeat[1],Math.PI/2);
            if(smallGain("nap@"+room.n)){
              stats.sleep=Math.min(100,stats.sleep+11);
              stats.fatigue=Math.max(0,stats.fatigue-6);}
            if(Math.random()<.34){stats.mood=Math.max(0,stats.mood-7);
              toast("被敲桌子了","「困就站后面清醒清醒。」全班憋着笑，你耳朵发烫。");}
            else toast("睡了个整觉","五分钟像五十分钟。醒来时黑板已经换了一面。");
          }},
         {label:"撑住听课",sub:smallSub("nap@"+room.n,"疲劳 +4 · 这节没落下"),fn:function(){
            setPose("sit",IN.x+mySeat[0]-.62,IN.z+mySeat[1],Math.PI/2);
            stats.fatigue=Math.min(100,stats.fatigue+4);
            if(smallGain("nap@"+room.n))stats.mood=Math.min(100,stats.mood+3);
            toast("撑住了","下课铃响的时候，你把最后一道也记完了。")}}]);
    }else{
      setPose("nap",IN.x+mySeat[0]-.62,IN.z+mySeat[1],Math.PI/2);
      var _g=smallGain("nap@"+room.n);
      if(_g)stats.sleep=Math.min(100,stats.sleep+8);
      toast("趴在桌上","桌面凉凉的。挪动摇杆就能起来。"+(_g?"":smallNote()));
    }
    renderStats();
  });
  /* 偷吃同学乐事薯片 (同学提议, 用户确认): 同桌桌上一袋可见的乐事, 课间可偷吃。
     A213: eaten 以前只记在这间教室的闭包里, 出门再进来袋子就满血复活,
     换间教室又是新的一袋。现在偷吃与「忍住」共用 chips 一把锁 (同一天
     只算一份), chipsSteal 记着今天已经捏过/分过——当前教室与重进教室袋子都瘪着;
     同一次没走开时第二口照旧算 (总共两口, 第二口必被抓)。 */
  if(!empty)(function(){
    var bx=(isMyClass(room.n)?-.96:.46)+.1, bz=(isMyClass(room.n)?1.6:0)+.15,
        eaten=smallDone("chipsSteal")?2:0, chipsGain=false;   /* 同桌桌上 */
    var bagTex=canvasTex(200,260,function(c,W,H){
      c.fillStyle="#1d7a3a"; c.fillRect(0,0,W,H);
      c.fillStyle="#16602d"; for(var i=0;i<W;i+=8)c.fillRect(i,0,3,18),c.fillRect(i,H-18,3,18);
      c.fillStyle="#f6c90e"; c.beginPath(); c.arc(W/2,86,52,0,7); c.fill();
      c.fillStyle="#d9232e"; c.beginPath();
      c.moveTo(28,86); c.quadraticCurveTo(W/2,58,W-28,86);
      c.quadraticCurveTo(W/2,112,28,86); c.fill();
      c.fillStyle="#fff"; c.font="900 40px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.textAlign="center"; c.textBaseline="middle"; c.fillText("乐事",W/2,88);
      c.font="700 25px 'PingFang SC','Microsoft YaHei',sans-serif";
      c.fillText("黄瓜味",W/2,168);
      c.fillStyle="#e8d9a8";
      [[52,214],[100,226],[148,212]].forEach(function(q){
        c.beginPath(); c.ellipse(q[0],q[1],27,15,.4,0,7); c.fill();});
    });
    var bagM=__stdMat({map:bagTex,roughness:.35,metalness:.15});
    var sideM=mat(0x1d7a3a,.4);
    var bag=new THREE.Mesh(new THREE.BoxGeometry(.23,.3,.075),
      [sideM,sideM,sideM,sideM,bagM,bagM]);
    bag.position.set(bx,.93,bz); bag.rotation.set(-.32,.5,.08);
    if(eaten>=2){bag.scale.y=.72; bag.rotation.z+=.44}   /* 今天捏过了, 袋子瘪着 */
    bag.castShadow=true; g.add(bag);
    actS(bx-.5,bz,1.7,"偷吃同学的乐事薯片",function(){
      if(mode==="gao"&&isClassTime()){
        toast("上课呢","袋子一响全班都得回头。等下课铃——它就躺在同桌书堆边上，跑不了。");
        return;
      }
      if(eaten>=2){ toast("袋子空了","就剩个底儿和一手黄瓜味。同桌回来一看就知道是谁。"+smallNote()); return; }
      showEvent("乐事 · 黄瓜味",
        "同桌去接水了。那袋乐事开着口躺在书堆边上，黄瓜味一阵一阵往外冒——"+
        "保安亭摸兜都没摸走的漏网之鱼。<br><br>就捏两片。两片应该看不出来……吧？",
        [{label:"捏两片，速战速决",
          sub:eaten===1&&chipsGain?"再捏两片 · 饥饿 -9 · 这次多半被抓":
              smallSub("chips","饥饿 -9 · 可能被抓现行"),
          fn:function(){
            if(eaten===0){
              chipsGain=smallGain("chips");
              if(chipsGain)smallGain("chipsSteal");
            }
            eaten++; bag.scale.y=eaten>1?.72:.88; bag.rotation.z+=.22;
            if(!chipsGain){
              eaten=2; bag.scale.y=.72; bag.rotation.z=.52; smallGain("chipsSteal");
              toast("同桌把袋子收走了","「今天这袋已经分过了。」他把瘪袋子塞回书堆——想吃，明天再说。"+smallNote());
              renderStats(); return;
            }
            stats.hunger=Math.max(0,stats.hunger-9);
            if(eaten>1||Math.random()<.42){
              stats.mood=Math.max(0,stats.mood-6);
              toast("被抓现行","「嫩吃我薯片！」同桌端着水杯站在过道里。你嘴里还脆着，只能把自己那包辣条赔给他。心情 -6。");
            }else{
              stats.mood=Math.min(100,stats.mood+4);
              toast("神不知鬼不觉","咔哧。黄瓜味，幸福感拉满。袋口原样捏回去，深藏功与名。");
            }
            renderStats();
          }},
         {label:"忍住，等他回来分",sub:smallSub("chips","心情 +2 · 讲义气"),fn:function(){
            var _g=smallGain("chips");
            if(_g){
              stats.mood=Math.min(100,stats.mood+2);
              stats.hunger=Math.max(0,stats.hunger-5);}
            /* 分过/捏过袋子就瘪着, 当前教室和重进教室看到的一致 */
            smallGain("chipsSteal"); eaten=2; bag.scale.y=.72; bag.rotation.z=.52;
            toast("讲义气",_g?"同桌回来把袋子往你这边一推：「吃吧，嫩眼都直了。」":
              "同桌把瘪袋子往书堆里塞了塞：「今天这袋已经分过了，明天再说。」"+smallNote());
            renderStats();
          }}]);
    });
  })();
  /* 落点在门内侧空地, 不是墙面: 旧版 x=±4.8 正好是东/西墙, 人一进来半截嵌墙里
     (2026-12-22 用户截图)。前门 x=3.9 东头过道; 后门落南边过道, 避开末排课桌。 */
  return {w:w,d:d,spawn:[3.85,3.55],
    spawns:{front:[3.85,3.55],back:[-3.85,4.35]}};   /* 从哪扇门进就落在哪扇门里 */
}

