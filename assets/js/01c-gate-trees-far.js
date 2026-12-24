/* 重生之我在新郑二中上高三 · 01c-gate-trees-far.js
   大门金字墙/树木路灯/地面照片精修/航拍远景/鸟群落叶
   2026-12-23 继续拆分: index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
/* ============ 大门两边黑石金字墙 (用户纠正 + 视频帧) ============
   北墙帧里全可读: 校训 求真无憾/和谐安康, 学风 勤学善思/笃行勇创,
   教风 博学勤耕/善待乐奉, 校风 诚实做人/踏实做事/严谨求知/协作创新, 回纹金边, 墙后竹丛.
   南墙视频没拍清字, 做同式黑石金字校史墙 (只写确证年份, 不编口号). */
(function(){
  function meander(c,W,H){
    c.strokeStyle="#c9a45c"; c.lineWidth=4;
    function band(y){
      for(var x=18;x<W-30;x+=42){
        c.beginPath();
        c.moveTo(x,y+26); c.lineTo(x,y); c.lineTo(x+34,y); c.lineTo(x+34,y+20);
        c.lineTo(x+10,y+20); c.lineTo(x+10,y+8); c.lineTo(x+24,y+8); c.stroke();
      }
    }
    band(16); band(H-44);
    c.lineWidth=3; c.strokeRect(14,12,W-28,H-24);
  }
  function blackStone(c,W,H){
    c.fillStyle="#1d1e22"; c.fillRect(0,0,W,H);
    for(var i=0;i<2600;i++){c.fillStyle=i%3?"rgba(88,94,106,.35)":"rgba(170,178,192,.22)";
      c.fillRect((i*67)%W,(i*131)%H,2.2,2.2)}
    c.strokeStyle="rgba(90,96,108,.5)"; c.lineWidth=2;
    for(var x=0;x<W;x+=256){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
  }
  var northTex=canvasTex(2048,340,function(c,W,H){
    blackStone(c,W,H); meander(c,W,H);
    c.textAlign="center"; c.textBaseline="middle";
    var secs=[
      {t:"校训",cols:["求真无憾","和谐安康"]},
      {t:"学风",cols:["勤学善思","笃行勇创"]},
      {t:"教风",cols:["博学勤耕","善待乐奉"]},
      {t:"校风",cols:["诚实做人","踏实做事","严谨求知","协作创新"]}];
    var x=90;
    secs.forEach(function(sec){
      var w=sec.cols.length>2?560:400;
      sec.cols.forEach(function(col,ci){                          /* 小字竖列, 右起 */
        var cx=x+w-150-ci*74;
        c.font="700 52px 'Kaiti SC','KaiTi','Songti SC',serif"; c.fillStyle="#e3c478";
        for(var i=0;i<4;i++)c.fillText(col[i],cx,72+i*64+(i>1?14:0));
      });
      c.font="900 118px 'Kaiti SC','KaiTi','Songti SC',serif"; c.fillStyle="#eec96e";
      c.shadowColor="rgba(0,0,0,.7)"; c.shadowOffsetY=3;
      c.fillText(sec.t[0],x+w-52,102); c.fillText(sec.t[1],x+w-52,242);
      c.shadowOffsetY=0;
      x+=w+36;
    });
  });
  var southTex=canvasTex(2048,340,function(c,W,H){
    blackStone(c,W,H); meander(c,W,H);
    c.textAlign="center"; c.textBaseline="middle";
    c.font="900 118px 'Kaiti SC','KaiTi','Songti SC',serif"; c.fillStyle="#eec96e";
    c.fillText("校",1960,102); c.fillText("史",1960,242);
    var cols=["一九零九年甲种蚕桑学堂","一九二五年建校","一九七九年全部办高中","二零一九年乔迁新校区"];
    c.font="700 46px 'Kaiti SC','KaiTi','Songti SC',serif"; c.fillStyle="#e3c478";
    cols.forEach(function(col,ci){
      var cx=1760-ci*330;
      for(var i=0;i<col.length;i++)
        c.fillText(col[i],cx-((i/6)|0)*74,66+(i%6)*44);
    });
  });
  var stoneCap=__stdMat({color:0x9a978e,roughness:.8});
  function wordWall(x1,z1,x2,z2,tex){
    var len=Math.hypot(x2-x1,z2-z1), a=Math.atan2(z2-z1,x2-x1);
    var g=new THREE.Group(); g.position.set((x1+x2)/2,0,(z1+z2)/2); g.rotation.y=-a; scene.add(g);
    box(len,.42,1.0,mat(0x6d6a62,.9),0,.21,0,g);                 /* 基座 */
    box(len,2.5,.55,mat(0x3a3c42,.8),0,1.62,0,g);                /* 墙身 */
    var face=new THREE.Mesh(new THREE.PlaneGeometry(len-.4,2.3),
      __stdMat({map:tex,roughness:.32,metalness:.08}));
    face.position.set(0,1.62,.3); g.add(face);
    box(len+.3,.22,.95,stoneCap,0,2.98,0,g);                     /* 石压顶 */
    [-len/2,len/2].forEach(function(px){
      box(.85,3.2,.95,mat(0x8d8a82,.85),px,1.6,0,g);
      box(1.05,.2,1.15,stoneCap,px,3.3,0,g);
    });
    /* 墙后竹丛 + 灌木 (视频帧: 黑墙上头一排竹子) */
    var R=__rng(Math.abs(z1*7+z2)|0);
    for(var i=0;i<len*2.2;i++){
      var bx=-len/2+R()*len, bh=3.4+R()*1.8;
      var culm=new THREE.Mesh(new THREE.CylinderGeometry(.022,.032,bh,5),mat(0x4a6a3c,.9));
      culm.position.set(bx,bh/2,-.75-R()*.9); culm.rotation.z=(R()-.5)*.14; g.add(culm);
    }
    for(i=0;i<Math.round(len/1.6);i++){
      var m=new THREE.Mesh(new THREE.IcosahedronGeometry(.95+R()*.5,1),
        __stdMat({color:[0x33542e,0x40643a,0x2a4a28][i%3],roughness:1,flatShading:true}));
      m.position.set(-len/2+1+i*1.6,3.5+R()*.9,-1.15-R()*.5);
      m.scale.set(1.25,.85,.7); m.castShadow=true; g.add(m);
      if(window.__hedges)__hedges.push(m);
    }
    /* 斜字墙实体 (A286): 以前整段斜墙登记一整块轴对齐大盒子,
       墙是斜的、盒子是正的, 盒子盖住的直角三角形全是看不见
       的墙——出大门往南北沿广场走, 字墙明明斜着让开了三角地,
       人却在空地上被挡住 (宣传栏 A279 同类)。改沿墙轴线每
       0.9 米排一只小盒贴住墙身 (基座深 1.0, 半宽 .55 盖住),
       三角地照常走, 贴墙仍挡人挡球。 */
    var _wn=Math.max(1,Math.round(len/.9));
    for(var _wi=0;_wi<=_wn;_wi++){
      var _wx=x1+(x2-x1)*_wi/_wn, _wz=z1+(z2-z1)*_wi/_wn;
      colliders.push({x1:_wx-.55,x2:_wx+.55,z1:_wz-.55,z2:_wz+.55});
    }
    return g;
  }
  /* 斜墙: 从翼房往路边斜出去 (航拍帧的梯形广场边) */
  wordWall(137.5,-19.5,143,-41,northTex);
  wordWall(143,57,137.5,35.5,southTex);
  /* 广场东边白矮墙花坛 + 中央宽台阶 (航拍/夜景帧: 白墙压绿篱, 台阶下人行道) */
  var whiteM=__stdMat({color:0xe6e2d8,roughness:.85});
  [[-40,-1],[17,56]].forEach(function(seg){
    var len=seg[1]-seg[0], cz=(seg[0]+seg[1])/2;
    box(.7,.92,len,whiteM,143.7,.46,cz);
    box(1.0,.14,len,mat(0xd4d0c4,.85),143.7,.99,cz);
    for(var i=0;i<Math.round(len/3.4);i++){
      var m=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,1),
        __stdMat({color:i%2?0x33542e:0x40643a,roughness:1,flatShading:true}));
      m.position.set(142.9,1.05,seg[0]+1.8+i*3.4); m.scale.set(.8,.62,1.5);
      m.castShadow=true; scene.add(m);
      if(window.__hedges)__hedges.push(m);
    }
    colliders.push({x1:143.2,x2:144.2,z1:seg[0],z2:seg[1],h:1.06});   /* 白矮墙跳得上去 */
  });
  for(var si=0;si<5;si++){                                        /* 五级宽石台阶 */
    var hgt=.36-si*.075;
    box(.46,hgt,17,mat(0x9a978f,.8),142.75+si*.42,hgt/2,8);
    box(.08,.05,17,mat(0x5f5c56,.85),143.0+si*.42,hgt+.01,8).castShadow=false;
  }
  [-1.2,17.2].forEach(function(z){                                /* 台阶两侧石砌花坛 */
    box(3.4,.8,2.2,mat(0x8d8a82,.85),142.6,.4,z);
    colliders.push({x1:140.9,x2:144.3,z1:z-1.1,z2:z+1.1,h:.8});   /* 花坛实体, 跳得上去 (A279) */
    for(var i=0;i<4;i++){
      var m=new THREE.Mesh(new THREE.IcosahedronGeometry(.66,1),
        __stdMat({color:[0x2f5230,0x5c6e34,0x7a3a30][i%3],roughness:1,flatShading:true}));
      m.position.set(141.6+i*.75,1.05,z); m.scale.y=.7; m.castShadow=true; scene.add(m);
    }
  });
})();
/* flag plaza */
var flag;
(function(){
  var g=new THREE.Group(); g.position.set(92,0,8); scene.add(g);
  var starM=new THREE.Mesh(new THREE.PlaneGeometry(13,13),__stdMat({transparent:true,roughness:.9,
    map:canvasTex(384,384,function(c,W,H){
      c.clearRect(0,0,W,H);
      c.fillStyle="#8d8880"; c.beginPath(); c.arc(192,192,186,0,7); c.fill();
      c.fillStyle="#a39c8e"; c.beginPath(); c.arc(192,192,168,0,7); c.fill();
      c.strokeStyle="rgba(90,80,64,.7)"; c.lineWidth=3;
      [140,104,68].forEach(function(rr){c.beginPath();c.arc(192,192,rr,0,7);c.stroke()});
      c.fillStyle="#a03424"; c.beginPath();
      for(var i=0;i<10;i++){var a=-Math.PI/2+i*Math.PI/5, rr2=i%2?62:150;
        var px=192+Math.cos(a)*rr2, py=192+Math.sin(a)*rr2;
        i?c.lineTo(px,py):c.moveTo(px,py)}
      c.closePath(); c.fill();
      c.strokeStyle="#e8c07a"; c.lineWidth=5; c.stroke();
    })}));
  starM.rotation.x=-Math.PI/2; starM.position.y=.11; starM.receiveShadow=true; g.add(starM);
  var base=new THREE.Mesh(new THREE.CylinderGeometry(3.2,3.8,.7,24),mat(0xb9b2a2)); base.position.y=.35; base.receiveShadow=true; g.add(base);
  var pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,19,10),__stdMat({color:0xc8ccd2,roughness:.25,metalness:.8}));
  pole.position.y=9.8; pole.castShadow=true; g.add(pole);
  var ball=new THREE.Mesh(new THREE.SphereGeometry(.32,14,10),__stdMat({color:0xf2c94c,roughness:.25,metalness:.8}));
  ball.position.y=19.6; g.add(ball);
  flag=new THREE.Mesh(new THREE.PlaneGeometry(4.6,3.0,18,8),__stdMat({side:THREE.DoubleSide,roughness:.85,
    map:canvasTex(920,600,function(c,W,H){   /* 五星红旗: 大星 + 四小星各有一角指向大星 */
      c.fillStyle="#c0271c"; c.fillRect(0,0,W,H);
      function star(cx,cy,r,rot){ c.beginPath();
        for(var i=0;i<10;i++){ var a=rot-Math.PI/2+i*Math.PI/5, rr=i%2?r*.382:r;
          var px=cx+Math.cos(a)*rr, py=cy+Math.sin(a)*rr; i?c.lineTo(px,py):c.moveTo(px,py); }
        c.closePath(); c.fill(); }
      c.fillStyle="#f7d117";
      var bx=W*5/30, by=H*5/20;                 /* 标准 30x20 网格: 大星心(5,5) r=3 */
      star(bx,by,H*3/20,0);
      [[10,2],[12,4],[12,7],[10,9]].forEach(function(q){   /* 小星心 r=1 */
        var sx=W*q[0]/30, sy=H*q[1]/20;
        star(sx,sy,H/20,Math.atan2(by-sy,bx-sx)+Math.PI/2);
      });
    })}));
  flag.position.set(2.4,17.6,0); flag.castShadow=true; g.add(flag);
  colliders.push({x1:87.5,x2:96.5,z1:3.5,z2:12.5,h:.28},{x1:88.4,x2:95.6,z1:4.4,z2:11.6,h:.56},
    {x1:89.3,x2:94.7,z1:5.3,z2:10.7,h:.85},{x1:91.7,x2:92.3,z1:7.7,z2:8.3});   /* 旗台三级走上去, 旗杆挡 */
  /* flower beds */
  [[72,-20],[72,36],[112,-20],[112,36]].forEach(function(p){
    box(13,.55,5,0x8d8574,p[0],.27,p[1]);
    box(12.2,.5,4.2,0x3d5c33,p[0],.62,p[1]);
    for(var i=0;i<46;i++){
      var f=new THREE.Mesh(new THREE.SphereGeometry(.17,6,5),mat([0xc03a2c,0xe8a13a,0xe6dcc8,0xc96a8a][i%4],.8));
      f.position.set(p[0]-5.6+Math.random()*11.2,.95,p[1]-1.8+Math.random()*3.6); scene.add(f);
      window.__flowerMeshes=window.__flowerMeshes||[]; window.__flowerMeshes.push(f);
      if(window.__treeLookCur)f.visible=window.__treeLookCur.flowers>.5;   /* 花坛花冬天收 (A37) */
    }
    colliders.push({x1:p[0]-6.5,x2:p[0]+6.5,z1:p[1]-2.5,z2:p[1]+2.5,h:.87});   /* 花坛跳上去 */
    addSnowSlab(p[0],.87,p[1],12.2,4.2);   /* 花坛绿面雪盖, 花冬天已收 (A329) */
  });
  /* notice board */
  var nb=new THREE.Group(); nb.position.set(72,0,-24); nb.rotation.y=.5; scene.add(nb);
  [-2.4,2.4].forEach(function(x){box(.14,2.4,.14,0x4a5058,x,1.2,0,nb)});
  var board=new THREE.Mesh(new THREE.BoxGeometry(6,2.2,.14),__stdMat({map:canvasTex(640,240,function(c,W,H){
    c.fillStyle="#7a1f16";c.fillRect(0,0,W,H); c.fillStyle="#f0d9a8";
    c.font="900 52px 'Songti SC','SimSun',serif";c.textAlign="center";c.fillText("宣 传 栏",W/2,66);
    for(var i=0;i<8;i++){c.fillStyle="#e8dfca";c.fillRect(30+i*76,100,58,104);
      c.fillStyle="#9db4cc";c.fillRect(36+i*76,108,46,58);c.fillStyle="#5a4a3a";c.fillRect(40+i*76,178,38,7);c.fillRect(44+i*76,192,30,6)}
  }),roughness:.7}));
  board.position.y=2.5; board.castShadow=true; nb.add(board);
  var br=gableRoof(6.8,1.4,.7,ROOF); br.position.y=3.7; nb.add(br);
  /* 宣传栏小坡顶雪盖 (A329): 两坡同坡度贴, 坐标按 nb 转 .5 弧度
     把本地坡面中心 (0,4.05,±.7) 转到世界 */
  addSnowSlab(72.34,4.05,-23.39,7.2,1.55,.5,.4636);
  addSnowSlab(71.66,4.05,-24.61,7.2,1.55,.5,-.4636);
  /* 宣传栏实体 (A279): 牌面下沿 1.4 米、两根立柱到地, 以前
     整块宣传栏能穿身。牌子转了 .5 弧度, 沿牌面轴线排五只
     小盒贴住牌面, 不拿大 AABB 把四角空气也堵上 */
  for(var _nbI=-2;_nbI<=2;_nbI++){
    var _nbx=72+_nbI*1.2*Math.cos(.5), _nbz=-24-_nbI*1.2*Math.sin(.5);
    colliders.push({x1:_nbx-.5,x2:_nbx+.5,z1:_nbz-.5,z2:_nbz+.5});
  }
})();

/* ============ trees, hedges, lamps ============ */
var lampGlows=[], lampBulbs=[];
/* 树冠离墙净距 (2026-12-23 用户截图: 树冠穿进高三7班教室):
   旧版只查树干点位, 阔叶冠实际半径约3.6m×缩放, 院落大树冠幅贴到窗前、
   从走廊看像长在教室里。现在按冠幅算: 冠缘离任何建筑外墙至少2.2m,
   太近就缩冠, 树干贴墙(<2.6m)直接不种。海棠同理走 __treeFit。 */
function __treeFit(x,z,s,crownLocal,margin){
  if(typeof mapRects==="undefined")return s;
  var best=1e9;
  for(var i=0;i<mapRects.length;i++){var r=mapRects[i]; if(!r.h)continue;
    var dx=Math.max(0,Math.abs(x-r.x)-r.w/2), dz=Math.max(0,Math.abs(z-r.z)-r.d/2);
    var d=Math.hypot(dx,dz); if(d<best)best=d;
  }
  if(best<2.6)return 0;
  var allowed=(best-(margin==null?2.2:margin))/crownLocal;
  return Math.min(s,allowed);
}
function tree(x,z,s,poplar){
  s=__treeFit(x,z,s||1,poplar?1.7:3.6);
  if(s<.34)return;
  __placeTree(makeTree(poplar?"poplar":"broad",__posSeed(x,z)),x,z,s);
  colliders.push({x1:x-.38,x2:x+.38,z1:z-.38,z2:z+.38});
}
(function(){
  var i;
  for(i=0;i<8;i++){tree(72+i*7.5,-1.5,1.05);tree(72+i*7.5,17.5,1.05)}          /* gate axis */
  for(i=0;i<20;i++){ if(Math.abs(-152+i*16+44)>8&&Math.abs(-152+i*16-58)>8)tree(-24.5,-152+i*16,1);
                     if(Math.abs(-144+i*16+44)>8&&Math.abs(-144+i*16-58)>8&&-144+i*16<150)tree(-11.5,-144+i*16,.95) }  /* spine */
  for(i=0;i<9;i++)tree(-24+i*18,-37.5,1,true);   /* 只在教学楼南路段, 不进操场 */
  for(i=0;i<13;i++)tree(-110+i*19,65,.95);
  for(i=0;i<10;i++)tree(132,-150+i*14,1.1,true);
  for(i=0;i<9;i++)tree(132,42+i*14,1,true);
  [[36,-56],[58,-56],[36,48],[64,44],[-40,-8],[-44,14],[-118,20],[-120,120],[24,80],[-40,80],[66,-120],[122,-96],[-140,-156],[124,156],[0,-152],[56,-152],[-70,140],[10,156]].forEach(function(p){tree(p[0],p[1],1+Math.random()*.35)});
  /* hedges */
  window.__hedges=window.__hedges||[];   /* 前面已登记的绿篱别清掉, 否则雪天不白 */
  function hedge(x,z,w,d){
    var m=box(w,.85,d,__stdMat({color:0x3d5c33,roughness:1,flatShading:true}),x,.42,z);
    __hedges.push(m); colliders.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,h:.88});   /* 绿篱跳得过去 */
  }
  hedge(68,-20,2,13); hedge(68,38,2,11); hedge(122,-30,1.6,26);
})();
var glowTex=canvasTex(128,128,function(g){
  var gr=g.createRadialGradient(64,64,2,64,64,62);
  gr.addColorStop(0,"rgba(255,226,170,1)");gr.addColorStop(.35,"rgba(255,200,120,.45)");gr.addColorStop(1,"rgba(255,190,110,0)");
  g.fillStyle=gr;g.fillRect(0,0,128,128);
});
/* 路灯实例化: 24 盏灯杆/横臂/灯泡各一份 InstancedMesh (96 个 mesh -> 3 个 draw),
   灯泡共用一份材质调 emissive, 光晕共用材质+LOD 距离隐藏 */
var __lampSpots=[];
function lamp(x,z){__lampSpots.push([x,z])}
[[76,0],[76,16],[102,0],[102,16],[122,-6],[122,22],[-12,-60],[-12,0],[-12,60],[-12,120],[28,-52],[80,-52],[-70,-52],[28,66],[86,66],[-70,66],[28,-88],[0,90],[57,90],[110,90],[-120,20],[24,150],[94,-52],[28,-120]].forEach(function(p){lamp(p[0],p[1])});
/* 路灯实例化构建器: 03b 补齐新路路灯时复用同一套 (此前只登记点位没建, 12 盏灯缺席) */
function buildLampInstances(spots){
  var n=spots.length, m4=new THREE.Matrix4();
  var poleIm=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.1,6.4,8),mat(0xd4d8dc,.4),n);
  var armIm=new THREE.InstancedMesh(new THREE.BoxGeometry(1.9,.09,.09),mat(0xd4d8dc,.4),n);
  var bulbMat=__stdMat({color:0xfff3d8,emissive:0xffc978,emissiveIntensity:0,roughness:.4});
  var bulbIm=new THREE.InstancedMesh(new THREE.SphereGeometry(.21,12,9),bulbMat,n*2);
  var glowMat=new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending});
  spots.forEach(function(p,i){
    /* 灯杆实体 (A279): 实例化时只建了模型没登记碰撞, 36 根
       路灯杆以前全能穿身而过; 高杆灯/树干早有碰撞, 灯杆补上 */
    colliders.push({x1:p[0]-.18,x2:p[0]+.18,z1:p[1]-.18,z2:p[1]+.18});
    addSnowSlab(p[0],6.45,p[1],1.9,.16);   /* 横臂雪盖, 双头灯顶一线白 (A329) */
    m4.makeTranslation(p[0],3.2,p[1]); poleIm.setMatrixAt(i,m4);
    m4.makeTranslation(p[0],6.4,p[1]); armIm.setMatrixAt(i,m4);
    [-.9,.9].forEach(function(off,j){
      m4.makeTranslation(p[0]+off,6.32,p[1]); bulbIm.setMatrixAt(i*2+j,m4);
      var sp=new THREE.Sprite(glowMat);
      sp.scale.set(2.9,2.9,1); sp.position.set(p[0]+off,6.32,p[1]);
      sp.userData.wx=p[0]+off; sp.userData.wz=p[1];
      scene.add(sp); lampGlows.push(sp);
    });
  });
  poleIm.castShadow=true;
  __freeze(poleIm); __freeze(armIm); __freeze(bulbIm);   /* A152 静态实例 */
  scene.add(poleIm); scene.add(armIm); scene.add(bulbIm);
  lampBulbs.push(bulbMat);   /* 材质本身入列, applySky 统一调 emissive */
}
buildLampInstances(__lampSpots);
/* ============ 地面照片精修 (2026-12-21 十张照片, 全部程序化) ============ */
var snowCover=new THREE.Group(); snowCover.visible=false; scene.add(snowCover);
(function(){
  var snowM=__stdMat({color:0xe9edf2,roughness:.95});
  function snowFlat(w,d,x,z,y){var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),snowM);
    m.rotation.x=-Math.PI/2;m.position.set(x,y||.14,z);m.receiveShadow=true;snowCover.add(m);return m}
  /* ---- 行政楼西侧低层附楼 (白平顶) + 停车场 + 绿篱 ---- */
  building({x:28,z:8,w:22,d:13,floors:1,h:4.9,style:"grey",face:"s",name:"行政楼西侧附楼",flat:true,roofColor:0xdfe1e0,whiteRoof:1,eave:1.2,mapC:"#d8d2c2"});
  var parkTex=canvasTex(640,300,function(c,W,H){
    c.fillStyle="#8a5a4c";c.fillRect(0,0,W,H);                          /* 红砖停车场 */
    for(var y=0;y<H;y+=14)for(var x=0;x<W;x+=28){c.fillStyle=((x+y)/14)%2?"#916355":"#835446";c.fillRect(x+((y/14)%2)*14-14,y,26,12)}
    c.fillStyle="#6d6f72";c.fillRect(0,H*.42,W,H*.2);                   /* 中间车道 */
    c.strokeStyle="rgba(245,245,240,.92)";c.lineWidth=4;
    for(var i=0;i<=8;i++){c.beginPath();c.moveTo(20+i*76,8);c.lineTo(20+i*76,H*.4);c.stroke();
      c.beginPath();c.moveTo(20+i*76,H*.64);c.lineTo(20+i*76,H-8);c.stroke()}
  });
  flat(24,14,__stdMat({map:parkTex,roughness:1}),32,32,.075);
  function car(x,z,ry,col){
    var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry; scene.add(g);
    var bodyM=__stdMat({color:col,roughness:.32,metalness:.45});
    box(4.3,.62,1.82,bodyM,0,.58,0,g);
    box(4.42,.3,1.86,bodyM,0,.36,0,g);
    var cab=box(2.25,.58,1.66,__stdMat({color:0x1c2a3c,roughness:.15,metalness:.4}),-.18,1.12,0,g);
    box(1.9,.09,1.6,bodyM,-.2,1.45,0,g);
    box(.1,.18,1.5,0xf2e2b0,2.18,.62,0,g); box(.1,.16,1.5,0xa02418,-2.18,.66,0,g);
    var wm=mat(0x17191d,.8), hub=mat(0xb9bec6,.35);
    [[-1.45,-.88],[1.45,-.88],[-1.45,.88],[1.45,.88]].forEach(function(w){
      var t=new THREE.Mesh(new THREE.CylinderGeometry(.34,.34,.22,14),wm);
      t.rotation.x=Math.PI/2; t.position.set(w[0],.34,w[1]); t.castShadow=true; g.add(t);
      var h=new THREE.Mesh(new THREE.CylinderGeometry(.17,.17,.24,10),hub);
      h.rotation.x=Math.PI/2; h.position.set(w[0],.34,w[1]); g.add(h);
    });
    /* 停着的车带顶高 (A293): 以前碰撞体没 h, 是堵到 3.6 米的
       隐形墙——跳不上车顶, 球从车顶上飞过去也被空气弹回来。
       车顶 1.45 米同路上车流一把尺 (surfaceTopY 车顶 1.40),
       跳得上去站, 球落车顶弹滚, 地面贴车照旧挡。 */
    colliders.push({x1:x-1.2,x2:x+1.2,z1:z-2.3,z2:z+2.3,h:1.45});
    (window.__parkedCars=window.__parkedCars||[]).push({x:x,z:z,ry:ry}); /* 车顶溅雨 (A317) */
    /* 停着的车雪夜积雪 (A324): 屋顶绿篱都白了, 停车场九辆车
       车顶机盖以前光秃秃。雪盖进 snowCover 同开同关, 位置按
       车朝向把本地偏移转到世界 (同 parkedRoofPoint 一把尺) */
    [[1.95,1.62,-.2,1.52],[1.15,1.6,1.5,.93],[.85,1.6,-1.72,.93]].forEach(function(s){
      var cap=box(s[0],.07,s[1],snowM,
        x+s[2]*Math.cos(ry),s[3],z-s[2]*Math.sin(ry),snowCover);
      cap.rotation.y=ry; cap.castShadow=false;
    });
  }
  [[23,0xf0f0ee],[26.3,0xe6e6e2],[29.6,0x22262e],[34.5,0x8a7a3a],[37.8,0x1d2026]].forEach(function(c){
    car(c[0],27.8,Math.PI/2,c[1])});
  [[24.6,0x24282e],[29.6,0xf0f0ee],[34.5,0x35424e],[37.8,0x1d2026]].forEach(function(c){
    car(c[0],36.4,-Math.PI/2,c[1])});
  function hedgeRow(x,z,w,d){
    var m=box(w,.9,d,__stdMat({color:0x3d5c33,roughness:1,flatShading:true}),x,.45,z);
    __hedges.push(m); colliders.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,h:.88});   /* 绿篱跳得过去 */
  }
  hedgeRow(39.5,23.8,9,1.2);  /* 附楼门口留通道 */ hedgeRow(15.8,8,1.2,13); hedgeRow(71.5,-84,1.3,12); hedgeRow(71.5,-56,1.3,12);
  hedgeRow(72.5,66,1.3,11); hedgeRow(72.5,90,1.3,11);
  /* ---- 篮球场绿色围网 (留北/东两个门) + 整齐行道树 ---- */
  var meshTex=canvasTex(128,128,function(c,W,H){
    c.clearRect(0,0,W,H); c.strokeStyle="rgba(28,92,72,.95)"; c.lineWidth=2.4;
    for(var i=-H;i<W+H;i+=15){
      c.beginPath();c.moveTo(i,0);c.lineTo(i+H,H);c.stroke();
      c.beginPath();c.moveTo(i+H,0);c.lineTo(i,H);c.stroke();
    }
  });
  meshTex.wrapS=meshTex.wrapT=THREE.RepeatWrapping;
  function fenceRun(x1,z1,x2,z2){
    var len=Math.hypot(x2-x1,z2-z1), a=Math.atan2(z2-z1,x2-x1);
    var geo=new THREE.PlaneGeometry(len,3.1), uv=geo.attributes.uv;
    for(var i=0;i<uv.count;i++){uv.setX(i,uv.getX(i)*len/1.5); uv.setY(i,uv.getY(i)*2)}
    var m=new THREE.Mesh(geo,__stdMat({map:meshTex,transparent:true,alphaTest:.25,
      side:THREE.DoubleSide,roughness:.6,metalness:.3}));
    m.position.set((x1+x2)/2,1.55,(z1+z2)/2); m.rotation.y=-a; scene.add(m);
    var rail=box(len,.09,.09,0x1e5c48,(x1+x2)/2,3.12,(z1+z2)/2); rail.rotation.y=-a; rail.castShadow=false;
    var n=Math.max(1,Math.round(len/7.5));
    for(var j=0;j<=n;j++){
      var post=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,3.2,7),mat(0x1e5c48,.5));
      post.position.set(x1+(x2-x1)*j/n,1.6,z1+(z2-z1)*j/n); scene.add(post);
    }
    /* 围网带顶高 (A294): 网高 3.1 米+上横杆 3.16, 以前没 h,
       投篮投高了球在网顶上空被看不见的墙弹回来; 现在高过
       横杆照常飞出场外, 网面照旧挡人挡球。 */
    colliders.push({x1:Math.min(x1,x2)-.3,x2:Math.max(x1,x2)+.3,z1:Math.min(z1,z2)-.3,z2:Math.max(z1,z2)+.3,h:3.16});
  }
  fenceRun(-130,3.2,-90,3.2); fenceRun(-76,3.2,-36,3.2);                  /* 北门 */
  fenceRun(-130,38.8,-90,38.8); fenceRun(-76,38.8,-36,38.8);              /* 南门 */
  fenceRun(-130,3.2,-130,38.8);
  fenceRun(-36,3.2,-36,16); fenceRun(-36,26,-36,38.8);                    /* 东门 */
  for(var i=0;i<8;i++)tree(-124+i*12,43.5,1.0);
  /* ---- 高杆球场灯 / 广场高杆路灯 (黄昏亮起) ---- */
  /* 夜景第二批 (2026-12-23 操场夜景照片前景): 照片里高杆灯是刺眼冷白
     光晕, 光在草皮上摊成一片亮池 (近灯最亮、往西衰减), 东侧行道树
     的影子被灯拉长横过球场。光池/长影都是贴地渐变面, 透明度跟
     applySky 的 lamp 因子走, 白天自动消失; 雪夜光池压低免得爆白。 */
  window.__nightPools=[]; window.__nightShadows=[];
  var poolTex=canvasTex(256,256,function(g){
    var gr=g.createRadialGradient(128,128,4,128,128,126);
    gr.addColorStop(0,"rgba(235,246,255,.95)");
    gr.addColorStop(.45,"rgba(205,232,214,.42)");
    gr.addColorStop(1,"rgba(190,225,205,0)");
    g.fillStyle=gr; g.fillRect(0,0,256,256);
  });
  var shadowTex=canvasTex(256,64,function(g){
    var gr=g.createLinearGradient(0,0,256,0);   /* u=1 东端树下最浓, 往西尾巴淡掉 */
    gr.addColorStop(0,"rgba(3,9,7,0)"); gr.addColorStop(.55,"rgba(3,9,7,.34)");
    gr.addColorStop(1,"rgba(3,9,7,.62)");
    g.fillStyle=gr; g.fillRect(0,0,256,64);
    g.globalCompositeOperation="destination-in";  /* 两侧边缘羽化, 不是硬长条 */
    var gv=g.createLinearGradient(0,0,0,64);
    gv.addColorStop(0,"rgba(0,0,0,0)"); gv.addColorStop(.5,"rgba(0,0,0,1)");
    gv.addColorStop(1,"rgba(0,0,0,0)");
    g.fillStyle=gv; g.fillRect(0,0,256,64);
  });
  function lightPool(x,z,w,d,gain){
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),
      new THREE.MeshBasicMaterial({map:poolTex,transparent:true,opacity:0,
        depthWrite:false,blending:THREE.AdditiveBlending}));
    m.rotation.x=-Math.PI/2; m.position.set(x,.115,z); m.renderOrder=3;
    m.userData.gain=gain; scene.add(m); window.__nightPools.push(m);
  }
  function floodlight(x,z,h,heads,pool,poolDir){
    var g=new THREE.Group(); g.position.set(x,0,z); scene.add(g);
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(.09,.16,h,9),mat(0xd8dce0,.4));
    pole.position.y=h/2; pole.castShadow=true; g.add(pole);
    box(1.7,.12,.12,0xc9ced4,0,h,0,g);
    for(var q=0;q<heads;q++){
      var off=heads===1?0:-.75+q*(1.5/(heads-1));
      var head=box(.55,.34,.22,0x2c3138,off,h+.12,.1,g); head.rotation.x=.5;
      var bulb=new THREE.Mesh(new THREE.PlaneGeometry(.46,.26),
        __stdMat({color:0xf4f8ff,emissive:0xe8f0ff,emissiveIntensity:0,side:THREE.DoubleSide})   /* 照片高杆灯是冷白光, 不是钠灯暖黄 */);
      bulb.position.set(off,h+.05,.24); bulb.rotation.x=.5; g.add(bulb); lampBulbs.push(bulb);
    }
    var sp=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xe8f1ff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));
    var gs=pool?19:13;                       /* 照片里操场高杆灯光晕刺眼, 比广场灯大一圈 */
    sp.scale.set(gs,gs,1); sp.position.y=h+.1; sp.userData.gain=pool?1.5:1.1;
    sp.userData.wx=x; sp.userData.wz=z;   /* A154 登记世界坐标, 远处不画 */
    g.add(sp); lampGlows.push(sp);
    if(pool)lightPool(x+(poolDir||-1)*pool*.32,z,pool*1.9,pool*1.45,.34);  /* 光池中心往球场里偏, 近灯亮往西衰减 */
    colliders.push({x1:x-.3,x2:x+.3,z1:z-.3,z2:z+.3});
  }
  floodlight(-34,2,13,4,26); floodlight(-132,40,13,4,26,1);              /* 篮球场 */
  floodlight(-34,-150,15,4,46); floodlight(-34,-12,15,4,46);             /* 操场东侧 */
  floodlight(118,-1,11,3); floodlight(118,17,11,3); floodlight(72,-1,11,3); floodlight(72,17,11,3); /* 广场 */
  /* 东侧行道树长影: 影子背离最近的高杆灯横过跑道草皮 (照片前景长影) */
  (function(){
    var lights=[[-34,-150],[-34,-12]], geo=new THREE.PlaneGeometry(30,4.2);
    geo.rotateX(-Math.PI/2);
    for(var i=0;i<12;i++){
      var tz=-152+i*14; if(Math.abs(tz+44)<=8)continue;   /* 与行道树同一排点位 */
      var L=Math.abs(tz+150)<Math.abs(tz+12)?lights[0]:lights[1];
      var dx=-33.5-L[0], dz=tz-L[1], dl=Math.hypot(dx,dz)||1;
      dx/=dl; dz/=dl; if(dx>-.25){dx=-.97;dz*=.25}        /* 影子主体往西, 不往东倒回楼里 */
      var m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({map:shadowTex,
        transparent:true,opacity:0,depthWrite:false}));
      m.position.set(-33.5+dx*13,.108,tz+dz*13);
      m.rotation.y=Math.atan2(dz,-dx);                    /* 纹理浓端(+x)朝树, 淡尾朝西 */
      m.renderOrder=2; scene.add(m); window.__nightShadows.push(m);
    }
  })();
  /* ---- 教学楼间院落: 硬化地面 + 方形树池 + 落叶乔木 ---- */
  var concM=__stdMat({map:canvasTex(512,512,function(c,W,H){
    c.fillStyle="#a99a86"; c.fillRect(0,0,W,H);                  /* 砖缝 */
    for(var y=0;y<H;y+=32)for(var x=-64;x<W;x+=64){             /* 小铺砖错缝 (照片院落) */
      var v=((x*7+y*13)%5+5)%5;
      c.fillStyle=["#c4b49c","#bdaa90","#c9bba4","#b5a184","#c0ae94"][v];
      c.fillRect(x+((y/32)%2)*32+1.5,y+1.5,61,29);
    }
    for(var i=0;i<3600;i++){c.fillStyle=i%2?"rgba(240,232,214,.18)":"rgba(120,104,80,.14)";
      c.fillRect((i*73)%W,(i*149)%H,2.4,2.4)}
  }),roughness:1});
  concM.map.wrapS=concM.map.wrapT=THREE.RepeatWrapping; concM.map.repeat.set(18,4.6);
  [[28,-88,70,18],[28,-120,70,18],[94,-120,52,18],[28,-56,72,14]].forEach(function(y){
    flat(y[2],y[3],concM,y[0],y[1],.07); snowFlat(y[2],y[3],y[0],y[1],.15);
  });
  function treePit(x,z,s){
    box(3.9,.55,3.9,0x6e2f2c,x,.28,z);                                   /* 红石方形大树池 (2026-12-22照片) */
    box(4.12,.12,4.12,0x7d3833,x,.6,z);                                  /* 红石压顶 */
    box(3.35,.58,3.35,0x2e4a3a,x,.3,z);                                  /* 池内绿色覆盖 */
    snowFlat(3.9,3.9,x,z,.68);
    colliders.push({x1:x-2.06,x2:x+2.06,z1:z-2.06,z2:z+2.06,h:.66});   /* 树池半米高, 一步站上去 */
    tree(x,z,(s||1.1)*1.22);                                             /* 院落乔木: 冠幅收一档, 不贴教学楼窗 */
  }
  for(i=0;i<6;i++){ treePit(10+i*9.5,-88,1.12); treePit(10+i*9.5,-120,1.05); }  /* 西端连廊, 树池避开 */
  for(i=0;i<3;i++)treePit(78+i*11,-120,1.08);   /* 东翼西墙x=104, 树池只到x=100 */
  for(i=0;i<6;i++)treePit(6+i*10,-56.5,1.08);                                /* 立德楼前院落 */
  snowFlat(62,74,97,8,.12); snowFlat(92,33,-83,21,.12);
  /* ---- 海棠花树: 深红叶 + 白粉花 ---- */
  function haitang(x,z,s){
    s=__treeFit(x,z,(s||1)*.58,3.4,1.6); if(s<.2)return;
    var g=__placeTree(makeTree("broad",__posSeed(x*1.7,z)),x,z,s);
    /* 白粉花团压在冠面上 (低多边形, 跟新树冠一套) */
    [0xf2c9d4,0xeaa9bc,0xf6dfe4].forEach(function(c,ci){
      var m=__stdMat({color:c,roughness:1,flatShading:true});
      for(var q=0;q<7;q++){
        var a=(q*2.4+ci*1.3), b=new THREE.Mesh(new THREE.IcosahedronGeometry(.62+((q*37)%10)/22,1),m);
        b.position.set(Math.cos(a)*(1.4+((q*29)%10)/8),5.0+((q*53)%10)/4.2,Math.sin(a)*(1.4+((q*31)%10)/8));
        b.scale.y=.72; b.castShadow=true; g.add(b);
        window.__bloomMeshes=window.__bloomMeshes||[]; window.__bloomMeshes.push(b);
        if(window.__treeLookCur)b.visible=window.__treeLookCur.bloom>.5;   /* 海棠只在春天开 (A37) */
      }
    });
    colliders.push({x1:x-.32,x2:x+.32,z1:z-.32,z2:z+.32});
  }
  [[56,-58],[0,-52],[62,-34],[116,-16],[116,32],[36,74],[-8,74],[70,-50]].forEach(function(p2,i2){
    haitang(p2[0],p2[1],1.05+(i2%3)*.12)});
  /* ---- 艺术馆门前木花箱 + 监控; 广场垃圾箱与盆栽 ---- */
  var woodM=__stdMat({map:canvasTex(128,128,function(c,W,H){
    c.fillStyle="#7a3a26";c.fillRect(0,0,W,H);
    for(var y=0;y<H;y+=18){c.fillStyle=(y/18)%2?"#84422a":"#703420";c.fillRect(0,y,W,16);
      c.fillStyle="rgba(40,18,10,.8)";c.fillRect(0,y+16,W,2)}
  }),roughness:.9});
  function planter(x,z){
    box(1.7,.85,1.1,woodM,x,.43,z);
    var sh=new THREE.Mesh(new THREE.IcosahedronGeometry(.72,1),
      __stdMat({color:0x3d5c33,roughness:1,flatShading:true}));
    sh.position.set(x,1.2,z); sh.scale.set(1.25,.8,.85); sh.castShadow=true; scene.add(sh);
    __hedges.push(sh);
    colliders.push({x1:x-.85,x2:x+.85,z1:z-.55,z2:z+.55,h:.95});   /* 木花箱跳得上去 */
  }
  [[71,-80],[71,-60],[71,-70.5],[72,68],[72,88]].forEach(function(p2){planter(p2[0],p2[1])});
  [[68,-3],[68,19],[108,-3],[108,19]].forEach(function(p2){                 /* 广场盆栽 */
    var pot=new THREE.Mesh(new THREE.CylinderGeometry(.55,.42,.7,12),mat(0x5a3a30,.9));
    pot.position.set(p2[0],.35,p2[1]); pot.castShadow=true; scene.add(pot);
    pine(p2[0],p2[1],.62);
    /* 盆体实体 (A279): 松树干有碰撞, 盆口比树干盒宽一圈,
       以前脚能踩进盆沿里; 带 h 跳得上盆沿, 树干照旧挡 */
    colliders.push({x1:p2[0]-.5,x2:p2[0]+.5,z1:p2[1]-.5,z2:p2[1]+.5,h:.7});
  });
  [[102,2.5],[102,13.5],[76,2.5],[34,-58],[-44,66]].forEach(function(p2){ /* 垃圾箱 */
    box(.62,1.0,.5,0x7d8288,p2[0],.5,p2[1]); box(.68,.12,.56,0x3c4149,p2[0],1.05,p2[1]);
    colliders.push({x1:p2[0]-.34,x2:p2[0]+.34,z1:p2[1]-.28,z2:p2[1]+.28,h:1.02}); /* 垃圾箱实体 (A279) */
    addSnowSlab(p2[0],1.11,p2[1],.68,.56);   /* 箱盖雪盖 (A329) */
  });
  (function(){ /* 艺术馆角监控杆 */
    colliders.push({x1:69.82,x2:70.18,z1:-50.18,z2:-49.82});   /* 监控杆实体 (A279) */
    var g=new THREE.Group(); g.position.set(70,0,-50); scene.add(g);
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(.07,.1,5.6,8),mat(0xd4d8dc,.4));
    pole.position.y=2.8; pole.castShadow=true; g.add(pole);
    box(2.2,.09,.09,0xd4d8dc,.9,5.6,0,g);
    [[1.5,.5],[2.0,-.4]].forEach(function(cm){
      var cam=box(.52,.24,.24,0xe8eaec,cm[0],4.15,cm[1]*.4,g); cam.rotation.z=-.35; cam.rotation.y=cm[1];
      box(.1,.18,.18,0x181c22,cm[0]+.28,5.26,cm[1]*.4,g);
    });
  })();
  /* 体育馆入口雨棚下堆放的器材箱 (雪景照片) */
  [[73.5,70,0x35424e],[73.5,71.4,0x7a2c20],[73.2,86,0x3c5a3c],[74.6,86.2,0x8a7a3a]].forEach(function(b){
    box(1.1,.8,1.1,b[2],b[0],.4,b[1]);
    colliders.push({x1:b[0]-.55,x2:b[0]+.55,z1:b[1]-.55,z2:b[1]+.55,h:.8}); /* 器材箱实体, 跳得上去 (A279) */
  });
})();
/* clouds: 柔边精灵云团 (旧版硬面多面体在夜里像悬空条纹幕布) */
var clouds=[];
(function(){
  var puff=canvasTex(256,128,function(g,W,H){
    g.clearRect(0,0,W,H);
    [[128,74,86,34],[76,82,52,24],[182,82,56,26],[104,62,48,26],[154,60,44,24]].forEach(function(q){
      var gr=g.createRadialGradient(q[0],q[1],2,q[0],q[1],q[2]);
      gr.addColorStop(0,"rgba(255,255,255,.85)"); gr.addColorStop(.55,"rgba(255,255,255,.38)");
      gr.addColorStop(1,"rgba(255,255,255,0)");
      g.save(); g.translate(q[0],q[1]); g.scale(1,q[3]/q[2]); g.translate(-q[0],-q[1]);
      g.fillStyle=gr; g.beginPath(); g.arc(q[0],q[1],q[2],0,7); g.fill(); g.restore();
    });
  });
  /* 手机云减量 (A152): 30 张大半透明精灵叠在天上是填充率大户,
     手机 6 团×2 张, 天还是那片天。 */
  for(var ci=0;ci<(IS_PHONE?6:10);ci++){
    var cg=new THREE.Group();
    for(var cj=0;cj<(IS_PHONE?2:3);cj++){
      var cm=new THREE.Sprite(new THREE.SpriteMaterial({map:puff,transparent:true,
        opacity:.8,depthWrite:false,fog:false}));
      var w=80+Math.random()*70;
      cm.scale.set(w,w*.34,1);
      cm.position.set(cj*46-46+Math.random()*18,Math.random()*10-5,Math.random()*24-12);
      cg.add(cm);
    }
    cg.position.set(-460+Math.random()*920,150+Math.random()*70,-460+Math.random()*820);
    scene.add(cg); clouds.push(cg);
  }
})();
/* distant town silhouettes beyond Fengtai Rd */
for(var ti=0;ti<26;ti++){
  var th=14+Math.random()*38;
  var tb=box(16+Math.random()*14,th,14+Math.random()*10,mat([0x9aa3ae,0xb0a294,0x8d97a4][ti%3],1),
    215+Math.random()*140,th/2,-330+ti*27+Math.random()*8);
  tb.castShadow=false;
}
for(var tj=0;tj<16;tj++)tree(-205-Math.random()*60,-190+tj*26,1.5,true);
/* ============ 航拍远景: 农田 / 河道 / 远山 / 高压线 + 凤台路行道树 ============ */
(function(){
  var crops=[0x7d9a4e,0x94a85a,0xc2a75e,0x6b8a48,0xa88a5c,0x86a05c];
  var cropMats=crops.map(function(col){
    var t=canvasTex(128,128,function(c,W,H){
      c.fillStyle="#"+col.toString(16); c.fillRect(0,0,W,H);
      c.strokeStyle="rgba(60,70,38,.5)"; c.lineWidth=2;
      for(var y=0;y<H;y+=9){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
    });
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(5,4);
    return __stdMat({map:t,roughness:1});
  });
  function field(x,z,w,d,i){ flat(w,d,cropMats[i%6],x,z,.015) }
  var i=0;
  for(var fx=-420;fx<140;fx+=92)for(var fz=-400;fz<-190;fz+=64)field(fx+((i*13)%17),fz,86,58,i++);  /* 北侧农田 */
  for(fx=-430;fx<-185;fx+=92)for(fz=-180;fz<260;fz+=64)field(fx,fz+((i*7)%13),86,58,i++);          /* 西侧农田 */
  for(fx=-160;fx<120;fx+=92)field(fx,262,86,64,i++);                                                /* 南侧 */
  /* 河道, 西边斜穿农田 */
  var river=flat(13,760,__stdMat({color:0x4a7a96,roughness:.22,metalness:.25}),-258,-30,.035,.16);
  flat(17,760,mat(0x9a8a6c,1),-258,-30,.025,.16);
  river.position.y=.045;
  for(i=0;i<18;i++)tree(-246+Math.sin(i*2.2)*7-i*2.6,-300+i*34,1.35,true);
  /* 远山剪影 (西 / 北) */
  [[-480,-240,340,48],[-460,-30,380,58],[-470,190,350,44],[-220,-460,400,52],[40,-480,420,46],[300,-440,340,40]].forEach(function(m,mi){
    var cone=new THREE.Mesh(new THREE.ConeGeometry(m[2]/2,m[3],7),
      __stdMat({color:mi%2?0x6d7f92:0x7c8c9c,roughness:1,flatShading:true}));
    cone.position.set(m[0],m[3]/2-3,m[1]); cone.scale.z=.55; cone.rotation.y=mi*1.3; scene.add(cone);
  });
  /* 高压线塔已删: 无确证素材, 远景只剩横梁像悬空构件 (2026-12-22 自查) */
  /* 凤台路行道树 + 路灯 (东侧) */
  for(i=0;i<19;i++){
    if(Math.abs(-170+i*19-8)>13)tree(170.5,-170+i*19,1.15);
    if(Math.abs(-160+i*19-8)>26)tree(141.5,-160+i*19,.95,true);
  }
  /* 操场东侧硬化广场 + 整排行道树 */
  flat(17,156,paveMat,-27.5,-80,.065);
  for(i=0;i<12;i++){ var tz=-152+i*14; if(Math.abs(tz+44)>8)tree(-33.5,tz,1.05,true); }
})();

/* ============ 活校园: 鸟群 + 落叶 ============ */
var birdFlock=new THREE.Group(), birdWings=[];
(function(){
  var birdM=new THREE.MeshBasicMaterial({color:0x2c3440,side:THREE.DoubleSide});
  for(var i=0;i<11;i++){
    var b=new THREE.Group();
    [-1,1].forEach(function(sd){
      var geo=new THREE.BufferGeometry();
      geo.setAttribute("position",new THREE.BufferAttribute(new Float32Array(
        [0,0,.28, sd*1.05,0,-.12, 0,0,-.3]),3));
      geo.computeVertexNormals();
      var w=new THREE.Mesh(geo,birdM); b.add(w); birdWings.push({w:w,sd:sd,ph:i*.7});
    });
    var row=Math.ceil(i/2), side=i%2?1:-1;
    b.position.set(side*row*3.4,(i%3)*.8,row*3.1);
    birdFlock.add(b);
  }
  scene.add(birdFlock);
})();
var leafPts, leafVel=[];
(function(){
  var N=particleCountFor(IS_PHONE,260),pos=new Float32Array(N*3);
  for(var i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*150;pos[i*3+1]=Math.random()*16+1;
    pos[i*3+2]=(Math.random()-.5)*150; leafVel.push(.35+Math.random()*.55)}
  var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  leafPts=new THREE.Points(g,new THREE.PointsMaterial({color:0xc8a44e,size:.16,transparent:true,
    opacity:.75,depthWrite:false}));
  scene.add(leafPts);
})();


/* ============ 活校园: 凤台路车流 + 春夏蝴蝶 (2026-12-23 A42) ============
   校门外凤台路以前是条死路: 路面标线人行道街灯都在, 一辆车没有, 站大门
   往东看像封了路。车流按真实时段出密度——上下学高峰最密、深夜稀稀拉拉
   一辆; 机动车道四车道靠右行, 电动车走两侧非机动车道; 同车道跟车不穿
   模, 夜里开车灯、灯光在路面上摊一池, 雨雪天开慢些灯也开。部件全实例化
   (车身/座舱/轮/车灯/光池各一份), 整条路只多十来个 draw。
   蝴蝶: 花坛花开的季节才有, 只在春夏白天晴天绕花坛飞, 秋冬雨雪夜里收;
   一份几何 CPU 扇翅, 翅色各异。 */
/*__TRAFFIC_PURE__*/
function trafficDensity(t){ /* t=分钟; 返回 0..1 车流密度 */
  function ramp(a,b,x){return Math.max(0,Math.min(1,(x-a)/(b-a)))}
  var d=.12;                                            /* 深夜底: 偶尔一辆 */
  d+=.38*ramp(330,430,t);                               /* 清晨渐多 */
  d+=.5*ramp(420,470,t)*(1-ramp(510,570,t));            /* 早高峰 7:00-8:30 */
  d+=.45*ramp(1000,1050,t)*(1-ramp(1140,1230,t));       /* 晚高峰 17:00-19:00 */
  d-=.38*ramp(1260,1360,t);                             /* 21:00 后收车 */
  return Math.max(.08,Math.min(1,d));
}
function butterflySeason(look){ /* 花开且落叶量低=春夏; 秋冬花坛收花/落叶多不出 */
  if(!look)return 0;
  return (look.flowers>.5&&look.fall<.3)?1:0;
}
/* 礼让行人 (A242): 校门正对斑马线、路面还刷着「礼让行人」,
   车却不认人——站车道中间, 汽车电动车都从身上穿过去。礼让
   上限按恒减速 2.6m/s² 开方: 车头离人 2.3 米停稳, 远处几乎
   不减速、近处果断收油, 不是越近越爬的滚动停车。刹车步长
   混合: 指数项管突然窜出/跟车急刹 (离目标越远刹得越狠),
   3.6m/s² 减速下限管正常礼让跟踪上限曲线 (只用指数会滞后
   冲过停车线约 0.8 米, 只用减速下限跟车会追尾)。人突然在
   车头几米处窜进来物理上刹不住时, updateTraffic 里另有硬
   底线把车头钳在离人 1.05 米, 宁可急停不穿人。 */
function trafficYieldCap(gap){ /* gap=车头到人的距离(米); 返回速度上限 */
  return gap<=2.3?0:Math.sqrt(5.2*(gap-2.3));
}
function trafficBrakeStep(cur,target,dt){
  if(target>=cur)return cur+(target-cur)*Math.min(1,dt*1.6);
  var drop=Math.max(3.6*dt,(cur-target)*Math.min(1,dt*2.6));
  return Math.max(target,cur-drop);
}
/* 车轮认湿路面 (A313-A316, A312 记的尾巴): 凤台路以前下雨
   只是车开慢些、灯开着——车轮过湿路面不起一点水雾, 雨一停
   地面还湿透车速立刻回满, 夜里车灯光池干湿一个样。现在湿
   润度 (__wet, 02c2 同 A308 一把尺) 喂给车流: 速度够快后轮
   才甩得起雾 (礼让停住/慢爬不起), 电动车轮窄只有一缕细雾,
   下雪不算 (雪盖住、湿润度在收干); 雨停后车速按湿润度压
   着、地面干透才回满 (下雨/下雪/雾天的旧倍率逐值不变);
   车灯光池湿路面更亮、拖得更长 (湿沥青反光)。 */
function trafficSprayLevel(cur,wet,snowy,kind){
  if(snowy||!(wet>.3)||cur<3)return 0;
  var wf=Math.min(1,(wet-.3)/.55);
  var sf=Math.min(1,(cur-3)/7);
  return wf*sf*(kind==="ebike"?.38:1);
}
function trafficWetSlow(wx,snowy,wet){
  var base=wx==="fog"?.6:(wx==="rain"||snowy)?.72:1;
  if(snowy||!(wet>0))return base;
  return Math.min(base,1-.2*Math.min(1,wet));
}
function trafficPoolOpacity(lightsOn,wet,snowy){
  var w=snowy?0:Math.max(0,Math.min(1,wet||0));
  return lightsOn*(.34+.22*w);
}
/* 水雾粒子一步 (A313): 甩出后受重力回落、空气阻力收掉
   横速, 雾团越飘越大、透明度 sin 进出。p 是普通对象,
   updateTraffic 的粒子池和 Node 单测共用这一份。 */
function trafficSprayStep(p,dt){
  p.life+=dt;
  if(p.life>=p.dur){p.alpha=0;return false}
  p.vy-=4.6*dt;
  var drag=Math.max(0,1-1.9*dt);
  p.vx*=drag; p.vz*=drag;
  p.x+=p.vx*dt; p.y+=p.vy*dt; p.z+=p.vz*dt;
  if(p.y<.04){p.y=.04;p.vy=0}
  var k=p.life/p.dur;
  p.size=p.size0*(.55+k*1.7);
  p.alpha=p.alpha0*Math.sin(Math.PI*k);
  return true;
}

/* 车有声+雨刷+停着的车认雨 (A317-A320, A316 记的尾巴):
   凤台路以前整条路没声——车从校门口过, 只有画面没有胎噪;
   下雨汽车不开雨刷, 附楼停车场停着的九辆车车顶干干净净
   不溅雨点。现在车流声按距离/车速/湿润度算: 湿路面胎噪
   更响更亮 (同 A313 水雾一把尺), 礼让停住只剩近处怠速,
   电动车轻一截没怠速, 进楼隔墙闷下来; 雨刷只在下雨时扫、
   雨停扫回停靠位; 停着的车车顶/机盖雨点溅小圈 (路上车
   顶不溅, 车一开走圈悬空, 同 A269)。 */
function trafficPassGain(dist,cur,wet,kind,snowy){
  if(!(dist>=0)||dist>90)return 0;
  var att=1/(1+Math.pow(dist/13,2));
  var sf=Math.max(0,Math.min(1,cur/11));
  var w=snowy?0:Math.max(0,Math.min(1,wet||0));         /* 雪盖住湿路面, 不再按湿路涨 (A334) */
  var base;
  if(kind==="ebike")base=.16*sf;                        /* 电动车只有风声胎声 */
  else if(cur<.5)base=dist<9?.10*(1-dist/9):0;          /* 礼让停住: 近处怠速, 雪天不变 */
  else base=.16+.84*sf;
  if(snowy&&(kind==="ebike"||cur>=.5))base*=.55;        /* 积雪吸胎噪, 只剩闷闷的压雪声 (A334) */
  return .05*att*base*(1+(kind==="ebike"?.3:.55)*w*sf); /* 湿路胎噪涨 */
}
function trafficAudioMix(list,wet,isIndoor,snowy){
  var gain=0,best=0,bestSf=0;
  for(var i=0;i<list.length;i++){
    var v=list[i],g=trafficPassGain(v.d,v.cur,wet,v.kind,snowy);
    gain+=g;
    if(g>best){best=g;bestSf=Math.max(0,Math.min(1,v.cur/11))}
  }
  gain=Math.min(.055,gain);
  var w=snowy?0:Math.max(0,Math.min(1,wet||0));
  var freq=380+520*bestSf+650*w*bestSf;                 /* 越快越湿越亮 */
  if(snowy)freq*=.62;                                   /* 雪夜整条路闷下来 (A334) */
  if(isIndoor){gain*=.22;freq*=.45}                     /* 隔墙闷下来 */
  return {gain:gain,freq:freq};
}
function wiperAngle(phase){ /* 一圈一扫: 去程快回程稍慢, 两端停顿 */
  var p=((phase%1)+1)%1, park=-1.05, top=.62, k;
  if(p<.42)k=p/.42; else if(p<.52)k=1;                  /* 扫到顶停一下 */
  else if(p<.92)k=1-(p-.52)/.40; else k=0;              /* 回停靠位停一下 */
  k=k*k*(3-2*k);                                        /* 两端减速 */
  return park+(top-park)*k;
}
function parkedRoofPoint(car,r1,r2,r3){ /* 停着的车顶面溅雨点位 */
  var lx,lz,y;
  if(r3<.62){lx=-1.1+r1*1.8;lz=(r2*2-1)*.7;y=1.52}      /* 车顶 */
  else if(r3<.81){lx=1.05+r1*.95;lz=(r2*2-1)*.78;y=.92} /* 机盖 */
  else{lx=-2.0+r1*.65;lz=(r2*2-1)*.78;y=.92}            /* 尾箱盖 */
  var c=Math.cos(car.ry),sn=Math.sin(car.ry);
  return {x:car.x+lx*c+lz*sn,y:y,z:car.z-lx*sn+lz*c};
}
/* 停着的车雨停滴水+电动车尾灯雨衣 (A321-A324, A320 记的尾巴):
   雨一停, 车顶机盖的水顺着车边往下滴, 附楼停车场以前雨停
   立刻干干净净; 电动车只有车头小灯没有尾灯, 夜里从后面看
   一辆电动车是黑的, 礼让刹车也看不出来; 骑手下雨一身便服
   照常骑, 没有雨衣。现在雨停后按地面湿润度续滴 (地面干透
   停, 同 A65 屋檐滴水一把尺), 滴点在车边地面起小圈; 电动
   车尾灯跟汽车同一份实例、刹车同亮; 骑手下雨换雨衣色、
   雨停换回便服 (同雨刷开合一把尺渐变)。 */
function parkedDripLevel(raining,wet,snowy){
  if(raining||snowy||!(wet>.25))return 0;
  return Math.min(1,(wet-.25)/.6);
}
function parkedDripPoint(car,r1,r2){ /* 车边滴水落点: 两侧车门下沿/前后保险杠边 */
  var lx,lz;
  if(r2<.72){lx=-1.9+r1*3.8;lz=(r2<.36?-1:1)*1.02}     /* 车身两侧 */
  else{lx=(r2<.86?1:-1)*2.28;lz=(r1*2-1)*.8}           /* 车头/车尾 */
  var c=Math.cos(car.ry),sn=Math.sin(car.ry);
  return {x:car.x+lx*c+lz*sn,y:.08,z:car.z-lx*sn+lz*c};
}
function ebikeTailSpot(x,z,f){ /* 电动车尾灯位: 车尾正中, 同汽车尾灯一把尺 */
  return {x:x,y:.66,z:z-f*.9};
}
function coatLerpHex(a,b,k){ /* 便服色->雨衣色逐通道插值, k 钳 0..1 */
  k=Math.max(0,Math.min(1,k));
  var r=((a>>16)&255)+(((b>>16)&255)-((a>>16)&255))*k;
  var g=((a>>8)&255)+(((b>>8)&255)-((a>>8)&255))*k;
  var bl=(a&255)+((b&255)-(a&255))*k;
  return (Math.round(r)<<16)|(Math.round(g)<<8)|Math.round(bl);
}
/*__TRAFFIC_PURE_END__*/
var __traffic=[],__trafParts=null,__trafKeys=null,__headMat=null,__tailMat=null,__poolMat=null;
var __riderBase=[],__riderCoat=[0xe8c832,0x2c6ad8,0xd83a2c,0x3aa84a,0xe87ab0,0xf0f0ee,0x8a4ad8,0xe87a2c]; /* 雨衣色 (A323) */
(function(){
  var carCols=[0xe8e8e6,0x22262c,0xb9bec6,0x8a1f1f,0x2c4a72,0x5a6068,0xd8d3c8,0x37424e,0x7a8894,0xa83226];
  var NC=16,NE=8;
  function inst(geo,material,n){var m=new THREE.InstancedMesh(geo,material,n);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);m.frustumCulled=false;scene.add(m);return m}
  var bodyM=__stdMat({roughness:.38,metalness:.25});
  __headMat=new THREE.MeshBasicMaterial({color:0x9aa0a4});
  __tailMat=new THREE.MeshBasicMaterial({color:0x5a1410});
  __poolMat=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0,
    blending:THREE.AdditiveBlending,depthWrite:false});
  var poolGeo=new THREE.PlaneGeometry(3.4,11); poolGeo.rotateX(-Math.PI/2); poolGeo.translate(0,0,7.5);
  __trafParts={
    body:inst(new THREE.BoxGeometry(1.82,.62,4.5),bodyM,NC),
    cabin:inst(new THREE.BoxGeometry(1.66,.56,2.3),
      __stdMat({color:0x1c2836,roughness:.18,metalness:.4}),NC),
    wheel:inst(new THREE.CylinderGeometry(.33,.33,.24,10).rotateZ(Math.PI/2),
      mat(0x16181c,.95),NC*4+NE*2),
    head:inst(new THREE.BoxGeometry(.34,.15,.06),__headMat,NC*2+NE),
    tail:inst(new THREE.BoxGeometry(.36,.13,.06),__tailMat,NC*2+NE), /* 电动车尾灯 (A322) */
    pool:inst(poolGeo,__poolMat,NC+NE),   /* 电动车也有光池 (A320) */
    ebike:inst(new THREE.BoxGeometry(.42,.62,1.75),bodyM,NE),
    rider:inst(new THREE.BoxGeometry(.44,.66,.3),
      __stdMat({roughness:.9}),NE),
    rhead:inst(new THREE.SphereGeometry(.14,8,7),mat(0xc9a184,.8),NE),
    wiper:inst(new THREE.BoxGeometry(.045,.56,.03).translate(0,.28,0),
      mat(0x1a1c20,.7),NC*2)   /* 雨刷 (A319): 枢轴在底端 */
  };
  __trafParts.body.castShadow=true; __trafParts.cabin.castShadow=true;
  var lanes=[{x:149.9,d:1},{x:153.4,d:1},{x:156.6,d:-1},{x:160.1,d:-1}]; /* 靠右行: 南行西侧/北行东侧 */
  var elanes=[{x:145.9,d:1},{x:164.1,d:-1}];                            /* 非机动车道 */
  var _c=new THREE.Color();
  for(var i=0;i<NC;i++){
    var ln=lanes[i%4], van=i%7===3;
    __traffic.push({kind:"car",i:i,lane:ln,z:-320+ (i*83)%640,
      spd:9+((i*37)%50)/10,cur:0,active:false,van:van,sway:0,brake:false,
      len:van?5.6:4.5,hgt:van?1.5:1});
    __trafParts.body.setColorAt(i,_c.setHex(carCols[i%carCols.length]));
  }
  for(var j=0;j<NE;j++){
    __traffic.push({kind:"ebike",i:j,lane:elanes[j%2],z:-300+(j*97)%600,
      spd:5+((j*29)%25)/10,cur:0,active:false,sway:0,brake:false,len:1.75,hgt:1});
    __trafParts.ebike.setColorAt(j,_c.setHex([0xb03a2c,0x2c4a72,0x22262c,0xd8d3c8][j%4]));
    __riderBase[j]=[0x37424e,0x8a5a3a,0x4a5a44,0x6a3a4a,0x2c3138][j%5];
    __trafParts.rider.setColorAt(j,_c.setHex(__riderBase[j]));
  }
  __trafKeys=Object.keys(__trafParts);   /* 部件表固定, 键缓存 (A155) */
  /* 尾灯逐车实例色 (A242): 刹车时亮起, 礼让/跟车一眼看得出;
     平时白色不改 __tailMat 本色, 刹车时乘出亮红 */
  for(var ti=0;ti<NC*2+NE;ti++)__trafParts.tail.setColorAt(ti,_c.setRGB(1,1,1));
  if(__trafParts.tail.instanceColor)__trafParts.tail.instanceColor.needsUpdate=true;
  if(__trafParts.body.instanceColor)__trafParts.body.instanceColor.needsUpdate=true;
  if(__trafParts.ebike.instanceColor)__trafParts.ebike.instanceColor.needsUpdate=true;
  if(__trafParts.rider.instanceColor)__trafParts.rider.instanceColor.needsUpdate=true;
})();
/* 车轮水雾池 (A313): 一份 Points 一次绘制, 逐粒大小/透明度
   同食堂蒸汽 (A47) 一把尺; 粒子循环复用不新建, 池满覆盖
   最旧的。只给离玩家 140 米内的车甩雾, 远处整条路的车
   不白算 (同 A298 远处同学走直线)。 */
var __spray=null;
(function(){
  var N=particleCountFor(IS_PHONE,300);
  var pos=new Float32Array(N*3), size=new Float32Array(N),
      alpha=new Float32Array(N), parts=[];
  for(var i=0;i<N;i++){pos[i*3+1]=-10;
    parts.push({life:9,dur:1,x:0,y:-10,z:0,vx:0,vy:0,vz:0,
      size:0,size0:1,alpha:0,alpha0:0})}
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("aSize",new THREE.BufferAttribute(size,1));
  geo.setAttribute("aAlpha",new THREE.BufferAttribute(alpha,1));
  var tex=canvasTex(64,64,function(c){
    var gr=c.createRadialGradient(32,32,2,32,32,30);
    gr.addColorStop(0,"rgba(255,255,255,.85)");
    gr.addColorStop(.55,"rgba(255,255,255,.34)");
    gr.addColorStop(1,"rgba(255,255,255,0)");
    c.fillStyle=gr;c.fillRect(0,0,64,64)});
  var mat=new THREE.ShaderMaterial({
    uniforms:{uTex:{value:tex},uColor:{value:new THREE.Color(0xdfe9f0)}},
    vertexShader:"attribute float aSize; attribute float aAlpha; varying float vA;"+
      "void main(){vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0);"+
      "gl_PointSize=aSize*(240.0/max(1.0,-mv.z)); gl_Position=projectionMatrix*mv;}",
    fragmentShader:"uniform sampler2D uTex; uniform vec3 uColor; varying float vA;"+
      "void main(){vec4 t=texture2D(uTex,gl_PointCoord);"+
      "gl_FragColor=vec4(uColor,t.a*vA); if(gl_FragColor.a<.003)discard;}",
    transparent:true,depthWrite:false});
  var pts=new THREE.Points(geo,mat);
  pts.frustumCulled=false; pts.renderOrder=6; pts.visible=false;
  scene.add(pts);
  __spray={pts:pts,parts:parts,pos:pos,size:size,alpha:alpha,
    mat:mat,cursor:0,any:false};
})();
function __spraySpawn(x,y,z,vx,vy,vz,size0,alpha0){
  var s=__spray; if(!s)return;
  var p=s.parts[s.cursor]; s.cursor=(s.cursor+1)%s.parts.length;
  p.life=0; p.dur=.42+Math.random()*.3;
  p.x=x; p.y=y; p.z=z; p.vx=vx; p.vy=vy; p.vz=vz;
  p.size0=size0; p.alpha0=alpha0; p.size=size0*.55; p.alpha=0;
  s.any=true;
}
function __sprayUpdate(dt,lamp){
  var s=__spray; if(!s)return;
  if(!s.any){s.pts.visible=false;return}
  var any=false;
  for(var i=0;i<s.parts.length;i++){
    var p=s.parts[i];
    if(p.life<p.dur&&trafficSprayStep(p,dt))any=true;
    else p.alpha=0;
    s.pos[i*3]=p.x; s.pos[i*3+1]=p.y; s.pos[i*3+2]=p.z;
    s.size[i]=p.size; s.alpha[i]=p.alpha;
  }
  s.any=any; s.pts.visible=any;
  if(!any)return;
  /* 夜里水雾映车灯暖光, 白天冷灰 (同蒸汽 A47) */
  s.mat.uniforms.uColor.value.setHex(lamp>.4?0xf0e2c8:0xdfe9f0);
  s.pts.geometry.attributes.position.needsUpdate=true;
  s.pts.geometry.attributes.aSize.needsUpdate=true;
  s.pts.geometry.attributes.aAlpha.needsUpdate=true;
}
var __trafM4=new THREE.Matrix4(),__trafQ=new THREE.Quaternion(),
    __trafE=new THREE.Euler(),__trafV=new THREE.Vector3(),__trafS=new THREE.Vector3();
var __wiperQ=new THREE.Quaternion(),__wiperAxis=new THREE.Vector3(0,0,1);
function __trafSet(mesh,idx,x,y,z,ry,sx,sy,sz){
  __trafE.set(0,ry,0); __trafQ.setFromEuler(__trafE);
  __trafV.set(x,y,z); __trafS.set(sx||1,sy||1,sz||1);
  __trafM4.compose(__trafV,__trafQ,__trafS); mesh.setMatrixAt(idx,__trafM4);
}
var __trafCars=null,__trafEbikes=null,__trafSkip=false,__trafPeople=[];
var __wiperFade=0,__wiperOn=false;   /* 雨刷开合 (A319) */
var __coatK=-1,__coatCol=null;       /* 骑手雨衣渐变 (A323), 同雨刷一把尺 */
/* 路上的人 (A242): 玩家+同学名单里真站在凤台路面上的人,
   车流礼让和车身实体共用。人在天上/楼里/校内不算, 名单
   数组复用不每帧分配。 */
function __trafCollectPeople(){
  __trafPeople.length=0;
  if(typeof player!=="undefined"&&player.position.y<=1.1&&
     player.position.x>140&&player.position.x<170)
    __trafPeople.push(player.position);
  if(typeof __crowdPeople==="function"){
    var people=__crowdPeople();
    for(var i=0;i<people.length;i++){
      var g=people[i];
      if(g.visible&&g.position.y<=1.1&&
         g.position.x>140&&g.position.x<170)
        __trafPeople.push(g.position);
    }
  }
  return __trafPeople;
}
function updateTraffic(dt){
  if(!__trafParts)return;
  /* A152: 车流名单缓存 (以前每帧 filter 两遍喂 GC); 手机人在校西
     半边 (离凤台路 120m+) 时车流隔帧算、dt 翻倍, 车速不变。 */
  if(IS_PHONE&&(typeof mode==="undefined"||mode!=="menu")&&
     typeof player!=="undefined"&&player.position.x<20){
    __trafSkip=!__trafSkip;
    if(__trafSkip)return;
    dt*=2;
  }
  var t=(typeof timeMin!=="undefined")?timeMin:720;
  var dens=trafficDensity(t);
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=typeof snow!=="undefined"&&snow;
  var wet=(typeof __wet!=="undefined")?__wet:0;   /* 地面湿润度 (02c2, A308) */
  /* 雨停地面还湿透时车速压着、干透才回满 (A315); 下雨/下雪/
     雾天的旧倍率在 trafficWetSlow 里逐值不变 */
  var slow=trafficWetSlow(wx,snowy,wet);
  var lamp=(window.__lampF==null?0:window.__lampF);
  var lightsOn=Math.max(lamp,wx==="fog"?.95:(wx==="rain")?.85:0);   /* 雾天车灯全开 */
  __headMat.color.setRGB(.55+.45*lightsOn,.56+.4*lightsOn,.58+.3*lightsOn);
  __tailMat.color.setRGB(.35+.6*lightsOn,.06,.05);
  __poolMat.opacity=trafficPoolOpacity(lightsOn,wet,snowy);   /* 湿路面光池更亮 (A316) */
  /* 雨刷 (A319): 只下雨时扫, 雨停用约一秒扫回停靠位再收 */
  var raining=wx==="rain"&&!snowy;
  __wiperFade=Math.max(0,Math.min(1,(__wiperFade||0)+(raining?dt*2.5:-dt)));
  __wiperOn=__wiperFade>.02;
  /* 骑手雨衣 (A323): 下雨换雨衣色、雨停换回便服, 渐变同
     雨刷开合; 没变就不重写实例色 */
  if(__trafParts.rider.instanceColor&&Math.abs(__wiperFade-__coatK)>.004){
    __coatK=__wiperFade;
    if(!__coatCol)__coatCol=new THREE.Color();
    for(var ci=0;ci<__riderBase.length;ci++)
      __trafParts.rider.setColorAt(ci,__coatCol.setHex(
        coatLerpHex(__riderBase[ci],__riderCoat[ci%__riderCoat.length],__coatK)));
    __trafParts.rider.instanceColor.needsUpdate=true;
  }
  if(!__trafCars){
    __trafCars=__traffic.filter(function(v){return v.kind==="car"});
    __trafEbikes=__traffic.filter(function(v){return v.kind==="ebike"});
  }
  var cars=__trafCars, ebikes=__trafEbikes;
  var wantC=Math.round(2+dens*14), wantE=Math.round(1+dens*7);
  var roadPeople=__trafCollectPeople();   /* 礼让行人 (A242) */
  [ [cars,wantC],[ebikes,wantE] ].forEach(function(pair){
    var list=pair[0],want=pair[1],act=0;
    list.forEach(function(v){if(v.active)act++});   /* 不再每帧 filter 分配 (A155) */
    list.forEach(function(v){
      if(v.active){
        /* 同车道跟车: 相对速度按恒减速尺收, 期望间距随前车
           速度放宽 (停住排队 3.5 米、跑起来不贴尾); 前车礼让
           停住时后车排队停住, 不追尾不叠罗汉 (A242) */
        var target=v.spd*slow;
        list.forEach(function(o){
          if(o===v||!o.active||o.lane!==v.lane)return;
          var gap=(o.z-v.z)*v.lane.d-(o.len+v.len)/2;
          if(gap<=0||gap>=30)return;
          var des=3.5+o.cur*.55;
          target=Math.min(target,
            o.cur+Math.sqrt(5.2*Math.max(0,gap-des)));
          if(gap<des)target=Math.min(target,o.cur);
        });
        /* 礼让行人 (A242): 人在自己车道前方就按上限收油停住,
           人走开自动起步; 电动车窄, 先往空当里绕、绕不开再停。
           汽车不绕——斑马线前停住就是礼让的样子。 */
        var halfW=v.kind==="car"?.91:.30, swayTgt=0, yielding=false, preGap=99;
        for(var pi=0;pi<roadPeople.length;pi++){
          var pp=roadPeople[pi], lat=pp.x-(v.lane.x+v.sway);
          var pgap=(pp.z-(v.z+v.lane.d*v.len/2))*v.lane.d;
          if(Math.abs(lat)<=halfW+.30&&pgap<preGap)preGap=pgap;
          if(pgap<-v.len||pgap>34)continue;
          if(v.kind==="ebike"&&pgap>-1&&pgap<15&&Math.abs(lat)<1.15){
            var away=lat>.04?-1:(lat<-.04?1:(v.lane.x<155?-1:1));
            /* lat 是相对当前 sway 的距离, 目标偏移要加回当前
               sway 才是绝对偏移, 不然只绕到一半就停住 (A242) */
            var st=Math.max(-.85,Math.min(.85,v.sway+lat+away*.95));
            if(Math.abs(st)>Math.abs(swayTgt))swayTgt=st;
          }
          if(Math.abs(lat)<=halfW+.34&&pgap>-1){
            target=Math.min(target,trafficYieldCap(pgap));
            yielding=true;
          }
        }
        v.sway+=(swayTgt-v.sway)*Math.min(1,dt*2.2);
        v.brake=target<v.cur-.35||(yielding&&target<.1);
        v.cur=trafficBrakeStep(v.cur,target,dt);
        v.z+=v.lane.d*v.cur*dt;
        /* 硬底线: 人突然窜到车头前物理刹不住时, 车头钳在离人
           1.05 米急停, 宁可急停不穿人 (手机隔帧 dt 翻倍一帧
           窜近 2 米也钳得住)。已经贴在车边的人不钳, 归车身
           实体推出管。 */
        if(preGap>.9&&v.cur>1.2)for(var pj=0;pj<roadPeople.length;pj++){
          var pq=roadPeople[pj], lat2=pq.x-(v.lane.x+v.sway);
          if(Math.abs(lat2)>halfW+.30)continue;
          var gap2=(pq.z-(v.z+v.lane.d*v.len/2))*v.lane.d;
          if(gap2<1.05&&gap2>-1.2){
            v.z=pq.z-v.lane.d*(v.len/2+1.05);
            v.cur=0; v.brake=true;
          }
        }
        if(Math.abs(v.z)>345){ /* 出画幅才回收/增减, 不在路中间凭空出现消失 */
          if(act>want){v.active=false;act--}
          else{v.z=-v.lane.d*340;v.cur=v.spd*slow;v.sway=0}
        }
      }else if(act<want){
        var entry=-v.lane.d*340, clear=true;
        list.forEach(function(o){if(o.active&&o.lane===v.lane&&
          Math.abs(o.z-entry)<16)clear=false});
        if(clear){v.z=entry;v.cur=v.spd*slow;v.sway=0;v.active=true;act++}
      }
    });
  });
  /* 后轮甩水雾 (A313/A314): 湿润度+车速够才起雾, 礼让停住
     自动收; 汽车两只后轮轮流甩, 电动车后轮一缕细的。初速
     向后上方+往外散, 之后 trafficSprayStep 接管回落。 */
  var pz=(typeof player!=="undefined")?player.position.z:0;
  __traffic.forEach(function(v){
    if(!v.active)return;
    var lv=trafficSprayLevel(v.cur,wet,snowy,v.kind);
    if(lv<=0||Math.abs(v.z-pz)>140){v._sprayAcc=0;return}
    v._sprayAcc=(v._sprayAcc||0)+lv*dt*44;
    var f=v.lane.d, x=v.lane.x+(v.sway||0);
    while(v._sprayAcc>=1){
      v._sprayAcc-=1;
      v._spraySide=-(v._spraySide||1);
      var sd=v._spraySide, eb=v.kind==="ebike";
      var wx2=eb?x:x+sd*.82;
      var wz2=v.z-f*(eb?.62:1.45*(v.len/4.5));
      __spraySpawn(wx2,.16,wz2,
        sd*(.25+Math.random()*.75)*(eb?.4:1),
        (.7+Math.random()*1.5)*(.45+.55*lv)*(eb?.55:1),
        -f*(v.cur*.30+Math.random()*1.3),
        (eb?.5:.95)+Math.random()*.6,
        (eb?.16:.30)*(.4+.6*lv));
    }
  });
  /* 车轮雪印 (A332, A330 记的尾巴): 凤台路整条雪盖, 车过却不留辙。
     汽车双辙按轮距±.82、电动车单道细辙, 按走过的距离攒段落进
     脚印池 (拉伸段, 段长与攒段距离对齐不断线); 只给玩家 55 米内
     的车留, 停住的车距离不涨自然不落段, 礼让排队不原地刷辙。 */
  if(snowy&&typeof snowPrints!=="undefined"&&
     typeof snowSegStep==="function"&&typeof snowTrackGeom==="function"){
    var _tpx=(typeof player!=="undefined")?player.position.x:0;
    __traffic.forEach(function(v){
      if(!v.active||v.cur<.3){v._trkAcc=0;return}
      var _cx=v.lane.x+(v.sway||0);
      if(Math.hypot(_cx-_tpx,v.z-pz)>55){v._trkAcc=0;return}
      var _g=snowTrackGeom(v.kind),_st=snowSegStep(v._trkAcc||0,v.cur*dt,_g.seg);
      v._trkAcc=_st[0];
      var _ry=v.lane.d>0?0:Math.PI;
      var _rz=v.z-v.lane.d*(v.kind==="ebike"?.62:1.45*(v.len/4.5)); /* 后轮落点, 同水雾一把尺 */
      for(var _k=0;_k<_st[1];_k++){
        if(v.kind==="ebike")snowPrints.add(_cx,_rz,_ry,0,_g.s,0,_g.stretch,_g.lat);
        else{snowPrints.add(_cx,_rz,_ry,-1,_g.s,0,_g.stretch,_g.lat);
             snowPrints.add(_cx,_rz,_ry,1,_g.s,0,_g.stretch,_g.lat)}
      }
    });
  }
  var P=__trafParts,zero=0.0001;
  __traffic.forEach(function(v){
    /* 没上路的车以前每帧把 11 个部件的零矩阵重写一遍; 写过一次就跳过,
       上路时清标记照常写 (A155) */
    if(!v.active&&v._zeroed)return;
    v._zeroed=!v.active;
    var ry=v.lane.d>0?0:Math.PI, x=v.lane.x+(v.sway||0), f=v.lane.d; /* f=车头朝向符号; x 带电动车绕行偏移 (A242) */
    if(v.kind==="car"){
      if(!v.active){__trafSet(P.body,v.i,0,-10,0,0,zero,zero,zero);
        __trafSet(P.cabin,v.i,0,-10,0,0,zero,zero,zero);
        __trafSet(P.pool,v.i,0,-10,0,0,zero,zero,zero);
        for(var w=0;w<4;w++)__trafSet(P.wheel,v.i*4+w,0,-10,0,0,zero,zero,zero);
        __trafSet(P.head,v.i*2,0,-10,0,0,zero,zero,zero);
        __trafSet(P.head,v.i*2+1,0,-10,0,0,zero,zero,zero);
        __trafSet(P.tail,v.i*2,0,-10,0,0,zero,zero,zero);
        __trafSet(P.tail,v.i*2+1,0,-10,0,0,zero,zero,zero);
        __trafSet(P.wiper,v.i*2,0,-10,0,0,zero,zero,zero);
        __trafSet(P.wiper,v.i*2+1,0,-10,0,0,zero,zero,zero);return}
      var ls=v.len/4.5;
      __trafSet(P.body,v.i,x,.58*v.hgt,v.z,ry,1,v.hgt,ls);
      __trafSet(P.cabin,v.i,x,(v.van?1.32:1.12),v.z-f*(v.van?.9:.25),ry,1,v.van?1.25:1,ls);
      [[-.82,1.45],[.82,1.45],[-.82,-1.45],[.82,-1.45]].forEach(function(o,k){
        __trafSet(P.wheel,v.i*4+k,x+o[0],.33,v.z+f*o[1]*ls,ry)});
      [-.6,.6].forEach(function(o,k){
        __trafSet(P.head,v.i*2+k,x+o,.68*v.hgt,v.z+f*(v.len/2+.02),ry);
        __trafSet(P.tail,v.i*2+k,x+o,.72*v.hgt,v.z-f*(v.len/2+.02),ry)});
      /* 刹车灯 (A242): 礼让/跟车刹车时尾灯亮一截 */
      if(P.tail.instanceColor){
        var bc=v.brake?__trafBrakeCol:__trafTailCol;
        P.tail.setColorAt(v.i*2,bc); P.tail.setColorAt(v.i*2+1,bc);
      }
      /* 湿路面光池拖得更长 (A316): 几何已朝车头平移, z 向
         拉伸就是往前拖; 干路面/雪天逐值不变 */
      __trafSet(P.pool,v.i,x,.09,v.z+f*v.len/2,ry,1,1,
        1+(snowy?0:Math.max(0,Math.min(1,wet)))*.45);
      /* 雨刷 (A319): 贴前挡下沿扫, 相位逐车错开; 不下雨收起 */
      if(__wiperOn){
        v._wp=(v._wp||0)+dt*.8;
        var parkA=wiperAngle(0);
        var ang=parkA+(wiperAngle(v._wp+v.i*.37)-parkA)*__wiperFade;
        var wz=v.z+f*(1.15*ls-(v.van?.9:.25)+.04), wy=v.van?1.02:.9;
        [-.42,.42].forEach(function(o,k){
          __trafE.set(0,ry,0); __trafQ.setFromEuler(__trafE);
          __trafQ.multiply(__wiperQ.setFromAxisAngle(__wiperAxis,ang));
          __trafV.set(x+o,wy,wz); __trafS.set(1,1,1);
          __trafM4.compose(__trafV,__trafQ,__trafS);
          P.wiper.setMatrixAt(v.i*2+k,__trafM4);
        });
      }else if(!v._wiperZeroed){
        __trafSet(P.wiper,v.i*2,0,-10,0,0,zero,zero,zero);
        __trafSet(P.wiper,v.i*2+1,0,-10,0,0,zero,zero,zero);
      }
      v._wiperZeroed=!__wiperOn;
    }else{
      var wi=64+v.i*2;
      if(!v.active){__trafSet(P.ebike,v.i,0,-10,0,0,zero,zero,zero);
        __trafSet(P.rider,v.i,0,-10,0,0,zero,zero,zero);
        __trafSet(P.rhead,v.i,0,-10,0,0,zero,zero,zero);
        __trafSet(P.head,32+v.i,0,-10,0,0,zero,zero,zero);
        __trafSet(P.tail,32+v.i,0,-10,0,0,zero,zero,zero);
        __trafSet(P.wheel,wi,0,-10,0,0,zero,zero,zero);
        __trafSet(P.wheel,wi+1,0,-10,0,0,zero,zero,zero);
        __trafSet(P.pool,16+v.i,0,-10,0,0,zero,zero,zero);return}
      __trafSet(P.ebike,v.i,x,.55,v.z,ry);
      __trafSet(P.rider,v.i,x,1.18,v.z-f*.12,ry);
      __trafSet(P.rhead,v.i,x,1.68,v.z-f*.1,ry);
      __trafSet(P.head,32+v.i,x,.82,v.z+f*.9,ry,.7,.7,.7);
      /* 电动车尾灯 (A322): 以前只有车头小灯, 夜里从后面看
         是黑的, 绕行礼让刹车也看不出来; 同汽车尾灯一把尺 */
      var ts=ebikeTailSpot(x,v.z,f);
      __trafSet(P.tail,32+v.i,ts.x,ts.y,ts.z,ry,.55,.8,.8);
      if(P.tail.instanceColor)
        P.tail.setColorAt(32+v.i,v.brake?__trafBrakeCol:__trafTailCol);
      __trafSet(P.wheel,wi,x,.3,v.z+f*.62,ry,.8,.8,.5);
      __trafSet(P.wheel,wi+1,x,.3,v.z-f*.62,ry,.8,.8,.5);
      /* 电动车光池 (A320): 以前只有车头小灯没光池, 夜里雨里
         一辆电动车过来路面是黑的; 小一号, 湿路同汽车拉长 */
      __trafSet(P.pool,16+v.i,x,.09,v.z+f*.9,ry,.42,1,
        .5*(1+(snowy?0:Math.max(0,Math.min(1,wet)))*.45));
    }
  });
  __trafKeys.forEach(function(k){P[k].instanceMatrix.needsUpdate=true});
  if(P.tail.instanceColor)P.tail.instanceColor.needsUpdate=true;
  __sprayUpdate(dt,lamp);
}
var __trafBrakeCol=null,__trafTailCol=null;
(function(){ /* THREE 已加载 (01a 先行), 刹车灯实例色常量 */
  __trafBrakeCol=new THREE.Color(2.6,.5,.42);
  __trafTailCol=new THREE.Color(1,1,1);
})();
/* 车身实体 (A242): 车会礼让停住, 人却能从停着的车身上穿过
   去、贴着车边走半个身子进车里。玩家和同学移动完按车身
   footprint 推出 (胶囊半径 .24 同全校一把尺), 沿穿透最浅
   的轴推, 贴车边滑过去、撞车头停住。tick 里跟整队人群
   推出同一处调用。 */
function trafficPushPeople(){
  if(typeof mode!=="undefined"&&mode==="menu")return;
  if(typeof paused!=="undefined"&&paused)return;
  if(typeof indoor!=="undefined"&&indoor)return;
  if(typeof massing!=="undefined"&&massing)return;
  if(typeof player!=="undefined"&&
     !(typeof flying!=="undefined"&&flying)&&
     !(typeof noclip!=="undefined"&&noclip)&&
     !(typeof onRoof!=="undefined"&&onRoof)&&
     !(typeof pose!=="undefined"&&pose))
    __trafPushOne(player.position);
  if(typeof __crowdPeople==="function"){
    var people=__crowdPeople();
    for(var i=0;i<people.length;i++)
      if(people[i].visible)__trafPushOne(people[i].position);
  }
}
function __trafPushOne(p){
  if(p.y>1.1||p.x<140||p.x>170)return;
  var pushed=false;
  for(var vi=0;vi<__traffic.length;vi++){
    var v=__traffic[vi];
    if(!v.active)continue;
    var hx=(v.kind==="car"?.91:.30)+.24, hz=v.len/2+.24;
    var dx=p.x-(v.lane.x+(v.sway||0)), dz=p.z-v.z;
    if(Math.abs(dx)>=hx||Math.abs(dz)>=hz)continue;
    if(hx-Math.abs(dx)<hz-Math.abs(dz))p.x=v.lane.x+(v.sway||0)+(dx>=0?hx:-hx);
    else p.z=v.z+(dz>=0?hz:-hz);
    pushed=true;
  }
  if(pushed&&typeof npcClampWalls==="function")npcClampWalls(p);
}
/* 蝴蝶: 花坛上空一份几何, CPU 扇翅 */
var __bfly=null,__bflyData=[];
(function(){
  var anchors=[[72,-20],[72,36],[112,-20],[112,36],[142.6,-1.2],[142.6,17.2],[92,8],[-30,-44]];
  var cols=[[0xe8e4da,0xc9c2b2],[0xe8a13a,0x8a4a1c],[0x7aa8d8,0x3a5a8a],
            [0xe8b7c8,0xb87a96],[0xf2d13c,0xc9a41c],[0xc96a8a,0x7a3a52]];
  var N=24,pos=new Float32Array(N*12*3),col=new Float32Array(N*12*3);
  for(var i=0;i<N;i++){
    var a=anchors[i%anchors.length];
    __bflyData.push({ax:a[0]+((i*37)%9)-4,az:a[1]+((i*53)%7)-3,
      ph:i*1.37,r:2.2+((i*29)%30)/10,h:1+((i*17)%10)/9,sp:.35+((i*13)%20)/40});
    var c=cols[i%cols.length];
    for(var vtx=0;vtx<12;vtx++){
      var cc=new THREE.Color(vtx%6<3?c[0]:c[1]);
      col[(i*12+vtx)*3]=cc.r;col[(i*12+vtx)*3+1]=cc.g;col[(i*12+vtx)*3+2]=cc.b;
    }
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  __bfly=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  __bfly.frustumCulled=false; __bfly.visible=false; scene.add(__bfly);
})();
function updateButterflies(dt){
  if(!__bfly)return;
  var look=window.__treeLookCur;
  var el=(window.__sunEl==null?20:window.__sunEl);
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var on=butterflySeason(look)&&el>3&&wx!=="rain"&&wx!=="fog"&&!(typeof snow!=="undefined"&&snow);
  var m=__bfly.material;
  m.opacity+=((on?.95:0)-m.opacity)*Math.min(1,dt*1.5);
  __bfly.visible=m.opacity>.02;
  if(!__bfly.visible)return;
  var wind=window.__windNow||.3, pos=__bfly.geometry.attributes.position;
  var people=faunaPeople();   /* 人走进花坛蝴蝶窜开, 不穿身 (A251) */
  __bflyData.forEach(function(b,i){
    var t=elapsed*b.sp+b.ph;
    var x=b.ax+Math.sin(t)*b.r+Math.sin(t*2.7)*.7+wind*Math.sin(elapsed*.5+b.ph)*1.2;
    var z=b.az+Math.cos(t*.83)*b.r*.8+Math.cos(t*2.3)*.6;
    var y=b.h+Math.sin(elapsed*2.1+b.ph*3)*.35+Math.sin(t*3.1)*.2;
    fleeOffsetStep(b,x,z,people,1.7,2.2,.8,dt,__faunaNear);
    x+=b.ox;z+=b.oz;y+=b.oy;
    var hd=Math.atan2(Math.cos(t)*b.r,-Math.sin(t*.83)*b.r*.8*.83); /* 朝向≈切线 */
    var glide=.35+.65*Math.abs(Math.sin(elapsed*.23+b.ph));          /* 扇一阵滑一阵 */
    var flap=Math.sin(elapsed*17+b.ph*7)*.95*glide;
    var fx=Math.sin(hd),fz=Math.cos(hd),rx=fz,rz=-fx;               /* 前/右向量 */
    /* 每翅两三角: 翼根前后点 + 翼尖; 翼尖绕身轴抬起 flap */
    [-1,1].forEach(function(sd,si){
      var tipX=x+rx*sd*Math.cos(flap)*.17, tipZ=z+rz*sd*Math.cos(flap)*.17;
      var tipY=y+Math.abs(Math.sin(flap))*.15;
      var fX=x+fx*.09,fZ=z+fz*.09,bX=x-fx*.1,bZ=z-fz*.1;
      var base=(i*12+si*6)*3;
      var verts=[fX,y,fZ, tipX,tipY,tipZ, x,y,z,  x,y,z, tipX,tipY,tipZ, bX,y,bZ];
      for(var k=0;k<18;k++)pos.array[base+k]=verts[k];
    });
  });
  pos.needsUpdate=true;
}

/* ============ 活校园: 行政广场鸽群 (2026-12-23 A43) ============
   广场以前只有人走: 花坛有蝴蝶、凤台路有车, 行政楼前那片大铺砖是空的。
   现在两群鸽子在广场南北两片啄食踱步——点头走、停下来啄地、偶尔咕咕叫;
   人走近它们先让开几步, 跑着冲过去整群炸窝: 扑棱棱起飞、绕广场上空
   盘旋几圈, 等人走远了再一只只落回原地。同学路过太近也会惊起几只。
   夜里/下雨/下雪收巢不见 (跟蝴蝶同一条规矩)。部件全实例化
   (身/头/尾/双翅各一份), 26 只只多 5 个 draw。
   证据档位: 通用生活常识 (广场鸽群), 非校园事实, 不编地理——
   落点取既有广场铺砖范围 (01b flat 62x74 @97,8), 避开旗台与雕像。 */
/*__PIGEON_PURE__*/
function pigeonActive(el,wx,snowy){ /* 白天晴/阴才在广场; 入夜回巢, 雨雪雾躲起来 */
  return (el>1.5&&wx!=="rain"&&wx!=="fog"&&!snowy)?1:0;
}
function pigeonScatterR(speed){ /* 惊飞半径跟来速走: 慢慢走近只让开, 冲刺整群炸 */
  return 2.4+Math.min(3.2,Math.max(0,speed)*.45);
}
function pigeonShouldScatter(dist,speed){return dist<pigeonScatterR(speed)}
function pigeonLandOk(playerDist){return playerDist>8.5} /* 人还站在落点边上就不落 */
function pigeonTargetClear(tx,tz,px,pz,list,minD){
  /* 落点本身离人够远 (A268): 以前只查落点片中心离人 >8.5 米,
     随机落点能落在片边站着的人脚边 (<1 米), 落下立刻被 2 米
     惊飞判定炸回去, 来回折腾。list 是 {x,z} 名单。 */
  var dx=px-tx,dz=pz-tz;
  if(dx*dx+dz*dz<minD*minD)return false;
  if(list)for(var i=0;i<list.length;i++){
    var q=list[i]; if(!q)continue;
    var qx=q.x-tx,qz=q.z-tz;
    if(qx*qx+qz*qz<minD*minD)return false;
  }
  return true;
}
function pigeonFlapRate(state,climb){ /* 起飞/爬升扇得急, 盘旋扇一阵滑一阵由调用方调制 */
  return state==="land"?15:(climb>0?17:11);
}
/*__PIGEON_PURE_END__*/
var __pigeons=[],__pigParts=null,__pigKeys=null,__pigNpcNear=[],__pigMats=[],__pigOpacity=0,__pigToasted=false,
    __pigCooT=6,__pigNoiseBuf=null;
var __PIG_PATCHES=[{x:100,z:-14},{x:100,z:30}];      /* 广场南北两片铺砖 */
(function(){
  var N=26;
  function inst(geo,n,rough){
    var m=__stdMat({roughness:rough==null?.92:rough,
      transparent:true,opacity:0});
    __pigMats.push(m);
    var im=new THREE.InstancedMesh(geo,m,n);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.frustumCulled=false; im.visible=false; scene.add(im); return im;
  }
  var wingR=new THREE.BoxGeometry(.36,.012,.17); wingR.translate(.18,0,-.02);
  var wingL=new THREE.BoxGeometry(.36,.012,.17); wingL.translate(-.18,0,-.02);
  __pigParts={
    body:inst(new THREE.SphereGeometry(1,10,8),N),
    head:inst(new THREE.SphereGeometry(1,8,7),N,.75),
    tail:inst(new THREE.BoxGeometry(.12,.012,.17),N),
    wingR:inst(wingR,N), wingL:inst(wingL,N)
  };
  __pigParts.body.castShadow=true;
  var bodyCols=[0x8a919c,0x6e757f,0xa8adb5,0x7d8894,0x5c626b,0x9aa0a8,0xe3e1da,0x4c5158];
  var headCols=[0x3f6b62,0x5a4a72,0x46525e,0x3a5a6b,0x555c66];
  var _c=new THREE.Color(), seed=7;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  for(var i=0;i<N;i++){
    var patch=i%2, P=__PIG_PATCHES[patch];
    var a=rnd()*Math.PI*2, r=Math.sqrt(rnd());
    __pigeons.push({
      patch:patch, x:P.x+Math.cos(a)*r*8.5, z:P.z+Math.sin(a)*r*5.5, y:0,
      hd:rnd()*Math.PI*2, state:"ground", t:rnd()*3, alarm:0,
      tx:0,tz:0, walk:0, peck:rnd()*2, ph:rnd()*9, sc:.9+rnd()*.22,
      flyA:0, flyR:19+rnd()*11, flyH:9+rnd()*6, flyDir:patch?1:-1,
      blend:0, fold:0, pitch:0, roll:0
    });
    var bc=bodyCols[i%bodyCols.length];
    __pigParts.body.setColorAt(i,_c.setHex(bc));
    __pigParts.head.setColorAt(i,_c.setHex(headCols[i%headCols.length]));
    __pigParts.tail.setColorAt(i,_c.setHex(bc).multiplyScalar(.62));
    __pigParts.wingR.setColorAt(i,_c.setHex(bc).multiplyScalar(.82));
    __pigParts.wingL.setColorAt(i,_c.setHex(bc).multiplyScalar(.82));
  }
  __pigKeys=Object.keys(__pigParts);   /* 部件表固定, 键缓存 (A155) */
  __pigKeys.forEach(function(k){
    if(__pigParts[k].instanceColor)__pigParts[k].instanceColor.needsUpdate=true;
  });
})();
var __pigM4=new THREE.Matrix4(),__pigM4b=new THREE.Matrix4(),__pigBase=new THREE.Matrix4(),
    __pigQ=new THREE.Quaternion(),__pigE=new THREE.Euler(),
    __pigV=new THREE.Vector3(),__pigS=new THREE.Vector3();
function __pigSet(mesh,idx,base,lx,ly,lz,rx,ry,rz,sx,sy,sz){
  __pigE.set(rx||0,ry||0,rz||0,"YXZ"); __pigQ.setFromEuler(__pigE);
  __pigV.set(lx,ly,lz); __pigS.set(sx,sy,sz);
  __pigM4b.compose(__pigV,__pigQ,__pigS);
  __pigM4.multiplyMatrices(base,__pigM4b);
  mesh.setMatrixAt(idx,__pigM4);
}
function __pigFlutter(vol){ /* 炸窝扑翅声: 带通噪声短促一扑, 没解锁声音不硬开 */
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{
    if(!__pigNoiseBuf){
      var len=Math.floor(AC.sampleRate*.5);
      __pigNoiseBuf=AC.createBuffer(1,len,AC.sampleRate);
      var d=__pigNoiseBuf.getChannelData(0);
      for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
    }
    var src=AC.createBufferSource(); src.buffer=__pigNoiseBuf;
    var f=AC.createBiquadFilter(); f.type="bandpass"; f.Q.value=.8;
    f.frequency.setValueAtTime(900,AC.currentTime);
    f.frequency.exponentialRampToValueAtTime(320,AC.currentTime+.45);
    var g=AC.createGain();
    g.gain.setValueAtTime(0,AC.currentTime);
    g.gain.linearRampToValueAtTime(vol,AC.currentTime+.05);
    g.gain.exponentialRampToValueAtTime(.0001,AC.currentTime+.55);
    src.connect(f).connect(g).connect(audioOut());
    src.start(); src.stop(AC.currentTime+.6);
  }catch(e){}
}
function __pigCoo(){ /* 咕——咕咕: 低音正弦带颤, 只在人走近落点时偶尔一声 */
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{
    [0,.28].forEach(function(off,i){
      var t=AC.currentTime+off, o=AC.createOscillator(), g=AC.createGain();
      o.type="sine";
      o.frequency.setValueAtTime(i?470:420,t);
      o.frequency.linearRampToValueAtTime(i?390:360,t+.22);
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.028,t+.04);
      g.gain.exponentialRampToValueAtTime(.0001,t+.26);
      o.connect(g).connect(audioOut()); o.start(t); o.stop(t+.3);
    });
  }catch(e){}
}
function updatePigeons(dt){
  if(!__pigParts)return;
  var el=(window.__sunEl==null?20:window.__sunEl);
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var on=pigeonActive(el,wx,(typeof snow!=="undefined"&&snow));
  __pigOpacity+=((on?1:0)-__pigOpacity)*Math.min(1,dt*1.4);
  var vis=__pigOpacity>.02;
  __pigMats.forEach(function(m){m.opacity=__pigOpacity});
  __pigKeys.forEach(function(k){__pigParts[k].visible=vis});
  if(!vis)return;
  var px=(typeof player!=="undefined")?player.position.x:999,
      pz=(typeof player!=="undefined")?player.position.z:999,
      py=(typeof player!=="undefined")?player.position.y:0;
  var pSpd=(typeof _pv!=="undefined")?Math.hypot(_pv.x,_pv.z):0;
  var menuMode=(typeof mode!=="undefined"&&mode==="menu");
  var tookOff=0, nearestGround=999;
  /* 同学惊飞判定: 以前每只鸽子把全校同学扫一遍 (26×三十几);
     先把广场附近可见的同学筛出来, 鸽子只查这一小撮 (A155)。
     名单同整队身体圈 (A268): 以前只有普通同学, 林小满/岳主任/
     夜巡/保洁/请进校园的同学角色站广场上鸽子不惊不让、落点
     也不避, 能从他们脚边穿过去。 */
  __pigNpcNear.length=0;
  if(on&&!menuMode&&py<4&&typeof __crowdPeople==="function"){
    var _cpList=__crowdPeople();
    for(var nni=0;nni<_cpList.length;nni++){
      var ng0=_cpList[nni];
      if(ng0.visible&&ng0.position.y<=1.1&&
         Math.abs(ng0.position.x-100)<40&&Math.abs(ng0.position.z-8)<60)
        __pigNpcNear.push(ng0.position);
    }
  }
  __pigeons.forEach(function(b){
    var P=__PIG_PATCHES[b.patch];
    var dPlayer=Math.hypot(px-b.x,pz-b.z);
    if(b.state==="ground"){
      if(dPlayer<nearestGround)nearestGround=dPlayer;
      /* 受惊: 玩家按来速半径 / 同学路过 2m 内 / 同伴炸窝连锁 */
      var scared=false;
      if(on&&!menuMode&&py<4){
        /* 站着不动不惊飞 (只让开); 真踩到脚边 1.1m 才飞 */
        if(pigeonShouldScatter(dPlayer,pSpd)&&(pSpd>.4||dPlayer<1.1))scared=true;
        else{
          for(var ni=0;ni<__pigNpcNear.length;ni++){
            var np=__pigNpcNear[ni];
            var ndx=np.x-b.x, ndz=np.z-b.z;
            if(Math.abs(ndx)<2&&Math.abs(ndz)<2&&ndx*ndx+ndz*ndz<4){scared=true;break}
          }
        }
      }
      if(b.alarm>0){b.alarm-=dt;
        /* 连锁复查: 人其实没冲过来就取消, 涟漪自己熄掉, 不整群陪飞 */
        if(b.alarm<=0&&(pSpd>3.2||dPlayer<pigeonScatterR(pSpd)+2.5))scared=true}
      if(scared){
        b.state="fly"; b.t=6.5+Math.random()*5; b.blend=0; tookOff++;
        b.flyA=Math.atan2(b.z-8,b.x-97);
        __pigeons.forEach(function(o){          /* 连锁: 近处同伴慢半拍跟着炸 */
          if(o!==b&&o.state==="ground"&&o.alarm<=0){
            var od=Math.hypot(o.x-b.x,o.z-b.z);
            if(od<4.5)o.alarm=.1+od*.045;
          }
        });
      }else{
        /* 踱步啄食: 走一段停一段, 停下就低头啄 */
        b.t-=dt;
        if(b.t<=0){
          b.t=1.2+Math.random()*3.2;
          if(Math.random()<.62){
            var a=Math.random()*Math.PI*2, r=Math.sqrt(Math.random());
            b.tx=P.x+Math.cos(a)*r*8.5; b.tz=P.z+Math.sin(a)*r*5.5; b.walk=1;
          }else b.walk=0;
        }
        if(b.walk){
          var dx=b.tx-b.x, dz=b.tz-b.z, dd=Math.hypot(dx,dz);
          if(dd<.25)b.walk=0;
          else{
            var want=Math.atan2(dx,dz);
            var dh=((want-b.hd+Math.PI*3)%(Math.PI*2))-Math.PI;
            b.hd+=Math.max(-dt*3.4,Math.min(dt*3.4,dh));
            b.x+=Math.sin(b.hd)*.42*dt; b.z+=Math.cos(b.hd)*.42*dt;
          }
        }
        /* 人慢慢走近: 先小步让开, 不立刻炸。同学也让 (A268):
           以前只让玩家, 站着不动的同学脚边鸽子照样踱过去穿脚;
           同学让脚半径 2.6 米 (2 米内已经惊飞, 这是惊飞前一档) */
        var shyR=pigeonScatterR(pSpd)+1.7,_shyX=px,_shyZ=pz,_shyD=dPlayer;
        if(!menuMode){
          for(var _si=0;_si<__pigNpcNear.length;_si++){
            var _sd=Math.hypot(b.x-__pigNpcNear[_si].x,b.z-__pigNpcNear[_si].z);
            if(_sd<2.6&&_sd<_shyD){_shyD=_sd;_shyX=__pigNpcNear[_si].x;_shyZ=__pigNpcNear[_si].z;shyR=2.6}
          }
          if(_shyD<shyR&&_shyD>.01){
            b.x+=(b.x-_shyX)/_shyD*dt*.95; b.z+=(b.z-_shyZ)/_shyD*dt*.95;
            b.hd=Math.atan2(b.x-_shyX,b.z-_shyZ);
          }
        }
        b.y=0; b.fold+=(0-b.fold)*Math.min(1,dt*6);
        b.pitch+=(0-b.pitch)*Math.min(1,dt*6);
        b.roll+=(0-b.roll)*Math.min(1,dt*6);
      }
    }
    if(b.state==="fly"){
      b.t-=dt; b.blend=Math.min(1,b.blend+dt*.55);
      b.fold+=(1-b.fold)*Math.min(1,dt*5);
      b.flyA+=b.flyDir*dt*(8.2/b.flyR);            /* 线速度约 8.2m/s 绕广场 */
      var cx=97+Math.cos(b.flyA)*b.flyR, cz=8+Math.sin(b.flyA)*b.flyR*.82;
      var cy=b.flyH+Math.sin(elapsed*.7+b.ph)*1.1;
      var k=1-Math.exp(-dt*(1.1+b.blend*1.6));     /* 起飞先直冲再汇入盘旋圈 */
      var ox=b.x, oz=b.z;
      b.x+=(cx-b.x)*k; b.z+=(cz-b.z)*k; b.y+=(cy-b.y)*(1-Math.exp(-dt*1.5));
      if(Math.abs(b.x-ox)+Math.abs(b.z-oz)>.0001)
        b.hd=Math.atan2(b.x-ox,b.z-oz);
      b.pitch+=(-.06-b.pitch)*Math.min(1,dt*3);
      b.roll+=(b.flyDir*.38-b.roll)*Math.min(1,dt*2.4);   /* 盘旋压坡度 */
      if(b.t<=0){
        var other=__PIG_PATCHES[1-b.patch];
        /* 落点也认同学 (A247): 以前只看玩家, 同学站在落点
           中间鸽子照样落下来再被 2 米惊飞判定炸回去 */
        var _npcD=function(qx,qz){var m=999;
          for(var _ni=0;_ni<__pigNpcNear.length;_ni++)
            m=Math.min(m,Math.hypot(__pigNpcNear[_ni].x-qx,__pigNpcNear[_ni].z-qz));
          return m};
        if((pigeonLandOk(Math.hypot(px-P.x,pz-P.z))&&
            pigeonLandOk(_npcD(P.x,P.z)))||menuMode){
          b.state="land";
          /* 落点本身避人 (A268): 片中心离人够远不等于随机落点
             够远, 落点能砸在片边站着的人脚边。试几个候选,
             挑离玩家和同学都 ≥2.6 米的, 都不合就取最远的那个 */
          var _bestTx=P.x,_bestTz=P.z,_bestD=-1;
          for(var _lt=0;_lt<6;_lt++){
            var la=Math.random()*Math.PI*2, lr=Math.sqrt(Math.random());
            var _tx=P.x+Math.cos(la)*lr*8, _tz=P.z+Math.sin(la)*lr*5;
            if(pigeonTargetClear(_tx,_tz,px,pz,__pigNpcNear,2.6)){
              _bestTx=_tx;_bestTz=_tz;break;
            }
            var _md=Math.hypot(px-_tx,pz-_tz);
            for(var _li=0;_li<__pigNpcNear.length;_li++)
              _md=Math.min(_md,Math.hypot(__pigNpcNear[_li].x-_tx,__pigNpcNear[_li].z-_tz));
            if(_md>_bestD){_bestD=_md;_bestTx=_tx;_bestTz=_tz}
          }
          b.tx=_bestTx; b.tz=_bestTz;
        }else if(pigeonLandOk(Math.hypot(px-other.x,pz-other.z))&&
                 pigeonLandOk(_npcD(other.x,other.z))){
          b.patch=1-b.patch; b.t=.1;               /* 这边有人站着, 落对面那片 */
        }else b.t=3.5;                             /* 人还在广场上, 再盘一圈 */
      }
    }else if(b.state==="land"){
      b.fold+=(1-b.fold)*Math.min(1,dt*5);
      var lx=b.tx-b.x, lz=b.tz-b.z, ld=Math.hypot(lx,lz);
      var spd=Math.max(1.6,Math.min(7,ld*1.1));
      if(ld>.05){
        var lWant=Math.atan2(lx,lz);
        var lDh=((lWant-b.hd+Math.PI*3)%(Math.PI*2))-Math.PI;
        b.hd+=Math.max(-dt*2.6,Math.min(dt*2.6,lDh));
        b.x+=Math.sin(b.hd)*spd*dt; b.z+=Math.cos(b.hd)*spd*dt;
      }
      var wantY=Math.min(b.flyH,ld*.55);           /* 滑翔线: 越近越低 */
      b.y+=(wantY-b.y)*(1-Math.exp(-dt*2.2));
      b.roll+=(0-b.roll)*Math.min(1,dt*3);
      b.pitch+=((b.y<1.6?.42:-.1)-b.pitch)*Math.min(1,dt*4); /* 落地前抬头刹车 */
      if(ld<.6&&b.y<.25){
        b.state="ground"; b.y=0; b.t=.6+Math.random()*2; b.walk=0;
      }
    }
  });
  if(tookOff>=3){
    var dFlock=Math.hypot(px-100,pz-8);
    if(dFlock<42)__pigFlutter(Math.min(.16,.05+tookOff*.008));
    if(!__pigToasted&&!menuMode&&typeof toast==="function"){
      __pigToasted=true;
      toast("鸽子炸窝了","行政广场这群鸽子胆子小——慢慢走近它们只让开几步，跑过去整群起飞，绕几圈还会落回来。");
    }
  }
  __pigCooT-=dt;
  if(__pigCooT<=0){
    __pigCooT=5+Math.random()*7;
    if(nearestGround<13&&on)__pigCoo();
  }
  /* 写实例矩阵: 身/头/尾/翅共用一个基变换 (位置+朝向+俯仰+坡度);
     基矩阵复用模块临时量, 不再每帧 new (A155) */
  var base=__pigBase;   /* 不能用 __pigM4: __pigSet 把它当输出, 自乘会污染 */
  __pigeons.forEach(function(b,i){
    var flying=b.state!=="ground";
    var climb=flying?(b.state==="fly"&&b.blend<.6?1:0):0;
    var glide=flying&&b.state==="fly"&&b.blend>=.6?
      .3+.7*Math.abs(Math.sin(elapsed*.42+b.ph)):1;   /* 盘旋扇一阵滑一阵 */
    var flap=flying?Math.sin(elapsed*pigeonFlapRate(b.state,climb)+b.ph*7)*.95*glide:0;
    var bob=b.walk&&!flying?Math.sin(elapsed*11+b.ph*9)*.028:0;  /* 走路点头 */
    var peckDip=0;
    if(!flying&&!b.walk){
      var pc=(elapsed*.55+b.ph)%1;
      peckDip=pc<.16?Math.sin(pc/.16*Math.PI)*.075:0;             /* 啄地 */
    }
    __pigE.set(b.pitch,b.hd,b.roll,"YXZ"); __pigQ.setFromEuler(__pigE);
    __pigV.set(b.x,.145*b.sc+b.y,b.z); __pigS.set(b.sc,b.sc,b.sc);
    base.compose(__pigV,__pigQ,__pigS);
    __pigSet(__pigParts.body,i,base,0,0,0,-.18,0,0,.088,.082,.135);
    __pigSet(__pigParts.head,i,base,0,.085-peckDip,.125+bob-peckDip*.6,
      peckDip*4,0,0,.046,.046,.05);
    var fan=b.state==="land"&&b.y<2?1.5:1;
    __pigSet(__pigParts.tail,i,base,0,.018,-.175,.28,0,0,fan,1,1);
    var fold=b.fold;
    var sweep=(1-fold)*.95, wScale=.5+.5*fold;
    var wPitch=(1-fold)*.5;
    __pigSet(__pigParts.wingR,i,base,.045,.045,-.01,
      wPitch,-sweep,flap-(1-fold)*.22,wScale,1,1);
    __pigSet(__pigParts.wingL,i,base,-.045,.045,-.01,
      wPitch,sweep,-flap+(1-fold)*.22,wScale,1,1);
  });
  __pigKeys.forEach(function(k){
    __pigParts[k].instanceMatrix.needsUpdate=true;
  });
}

/* ============ 活校园: 宿舍阳台晾衣 (2026-12-23 A45) ============
   风吹校园 (A36) 之后树冠、国旗、落叶、雨雪都跟同一个风走了, 唯独
   宿舍阳台上晾的衣服还是焊死的平板 (旧立面参数里"少量晾衣"一格
   颜色, GLB 里也没有活的)。住校生的阳台本来就是全校最有生活气的
   一面墙: T恤裤子床单毛巾挂满栏杆, 风一来整排一起飘。现在五栋
   宿舍北阳台 (与 06a dormDepth 同一张参数表: 层高3.3/开间3.73/
   阳台在北面) 约四成阳台挂上衣服, 一份 InstancedMesh 一次绘制,
   布面波浪走着色器 (相位按实例位置, 阵风波前横扫整排阳台, 跟树冠
   同一波前), 摆动幅度吃全校风场 __windNow。下雨逐件收衣 (只剩
   几件忘了收的), 雪天挂得少又僵硬, 隆冬换厚衣服深颜色 (与四季
   穿衣 A39 同一判定)。证据档位: 通用住校生活常识 + 既有阳台参数,
   不编地理、不挂校服 (各穿各的便服色)。 */
/*__LAUNDRY_PURE__*/
function laundryOutFrac(wx,snowy){ /* 还挂在外面的比例: 晴天全挂, 雨天收走只剩忘的, 雪天少挂, 雾天晾不干收一半 */
  if(wx==="rain")return .07;
  if(snowy)return .42;
  if(wx==="fog")return .55;
  return 1;
}
function laundrySwayAmp(wind,season){ /* 摆幅吃风场; 隆冬厚衣服僵硬摆得小 */
  var a=.05+Math.max(0,Math.min(1.3,wind))*.30;
  return season==="winter"?a*.5:a;
}
function laundryPieceScale(frac,thr){ /* 收衣不是唰地消失: 比例降到这件的门槛它才缩没 */
  return Math.max(0,Math.min(1,(frac-thr+.04)/.04));
}
/*__LAUNDRY_PURE_END__*/
var __laundry=[],__laundryMesh=null,__laundryFrac=1,__laundrySeason="";
(function(){
  var dorms=[[26,82,56],[26,118,56],[92,118,50],[92,152,56],[-36,118,52]];
  var seed=41;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  /* 便服色 (没有校服): 夏浅冬深, 每件存两个季节的颜色 */
  var summerCols=[0xf2f0ea,0xd8d2c4,0x9ec0d8,0xe8b7c8,0xb8d0b0,0xf2d13c,0x7aa8d8,0xe8e4da];
  var winterCols=[0x2c3138,0x35424e,0x5a2e28,0x3c4a3a,0x4a3a52,0x6a5a3a,0x22262c,0x71564a];
  var sheetCols=[0xcfe0ea,0xf0d8e0,0xe8e4da,0xb8c8d8];
  dorms.forEach(function(dm){
    var cx=dm[0],cz=dm[1],w=dm[2],FH=3.3,n=Math.round(w/3.73),bw=w/n;
    var zRail=cz-7.25-1.30;               /* 北阳台栏杆外侧 (dormDepth 侧板到 zN-1.27) */
    for(var fi=1;fi<6;fi++)for(var c=0;c<n;c++){
      if(rnd()>.42)continue;              /* 约四成阳台挂衣服, 其余空着 */
      var u=-w/2+c*bw+bw/2, Y=fi*FH;
      var roll=rnd();
      if(roll<.16){                       /* 床单: 一整幅占满阳台 */
        __laundry.push({x:cx+u-.55,y:Y+1.16,z:zRail,w:1.55,h:1.05,
          thr:rnd(),ph:rnd()*9,ci:(rnd()*sheetCols.length)|0,sheet:1});
      }else{
        var cnt=1+((rnd()*2.4)|0);        /* 1-3 件并排 */
        for(var k=0;k<cnt;k++){
          var kind=rnd();
          var pw=kind<.3?.42:kind<.75?.56:.36;          /* 裤子/T恤卫衣/毛巾 */
          var ph2=kind<.3?.95:kind<.75?.68:.48;
          __laundry.push({x:cx+u-1.28+k*.62+rnd()*.14,y:Y+1.16,z:zRail,
            w:pw,h:ph2,thr:rnd(),ph:rnd()*9,
            ci:(rnd()*summerCols.length)|0,sheet:0});
        }
      }
    }
  });
  var geo=new THREE.PlaneGeometry(1,1,6,6);
  geo.translate(0,-.5,0);                 /* 枢轴在上沿: 绕栏杆摆 */
  var matL=__stdMat({roughness:.94,side:THREE.DoubleSide});
  matL.onBeforeCompile=function(sh){
    sh.uniforms.uWindT=__windU; sh.uniforms.uWindS=__windS;
    sh.vertexShader="uniform float uWindT;uniform float uWindS;\n"+
      sh.vertexShader.replace("#include <begin_vertex>",
      "#include <begin_vertex>\n"+
      "#ifdef USE_INSTANCING\n"+
      "vec3 ipos=vec3(instanceMatrix[3][0],instanceMatrix[3][1],instanceMatrix[3][2]);\n"+
      "#else\nvec3 ipos=vec3(0.0);\n#endif\n"+
      "float hang=-transformed.y;\n"+
      "float ph2=ipos.x*0.11+ipos.z*0.07+ipos.y*0.23;\n"+
      "float wv=sin(uWindT*2.6+ph2+transformed.x*4.0-hang*3.2)*0.6"+
      "+sin(uWindT*4.3+ph2*1.7-hang*5.0)*0.4;\n"+
      "transformed.z+=wv*0.14*uWindS*hang*hang;\n"+
      "transformed.x+=sin(uWindT*1.9+ph2-hang*2.4)*0.05*uWindS*hang*hang;");
  };
  matL.customProgramCacheKey=function(){return "laundrywind"};
  __laundryMesh=new THREE.InstancedMesh(geo,matL,__laundry.length);
  __laundryMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  __laundryMesh.frustumCulled=false;
  __laundryMesh.castShadow=true;
  scene.add(__laundryMesh);
  window.__laundryCols={summer:summerCols,winter:winterCols,sheet:sheetCols};
})();
function __laundryRecolor(season){
  var cols=window.__laundryCols, col=new THREE.Color();
  __laundry.forEach(function(p,i){
    var hex=p.sheet?cols.sheet[p.ci%cols.sheet.length]
      :(season==="winter"?cols.winter[p.ci%cols.winter.length]
                         :cols.summer[p.ci%cols.summer.length]);
    __laundryMesh.setColorAt(i,col.setHex(hex));
  });
  if(__laundryMesh.instanceColor)__laundryMesh.instanceColor.needsUpdate=true;
}
var __lauM4=new THREE.Matrix4(),__lauQ=new THREE.Quaternion(),
    __lauE=new THREE.Euler(),__lauV=new THREE.Vector3(),__lauS=new THREE.Vector3();
function updateLaundry(dt){
  if(!__laundryMesh)return;
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var season=window.__clothSeason||"mild";
  if(season!==__laundrySeason){__laundrySeason=season;__laundryRecolor(season)}
  var target=laundryOutFrac(wx,(typeof snow!=="undefined"&&snow));
  /* 收衣/重新挂出都慢慢来 (约二十秒), 不是整排同时消失 */
  __laundryFrac+=(target-__laundryFrac)*Math.min(1,dt*.14);
  var wind=window.__windNow||.3;
  var amp=laundrySwayAmp(wind,season);
  var thick=season==="winter"?1.12:1;     /* 隆冬衣服厚一圈 */
  __laundry.forEach(function(p,i){
    var s=laundryPieceScale(__laundryFrac,p.thr);
    if(s<=.001){
      __lauV.set(0,-10,0);__lauS.set(.0001,.0001,.0001);__lauQ.identity();
    }else{
      var swing=Math.sin(elapsed*1.7+p.ph)*amp
               +Math.sin(elapsed*2.9+p.ph*1.7)*amp*.45;
      var tilt=Math.sin(elapsed*1.3+p.ph*2.1)*amp*.55+wind*.10; /* 风往东偏南, 下摆偏东 */
      var twist=Math.sin(elapsed*1.1+p.ph*3.3)*amp*.8;
      __lauE.set(swing,twist,tilt,"YXZ"); __lauQ.setFromEuler(__lauE);
      __lauV.set(p.x,p.y,p.z);
      __lauS.set(p.w*thick*s,p.h*s,1);
    }
    __lauM4.compose(__lauV,__lauQ,__lauS);
    __laundryMesh.setMatrixAt(i,__lauM4);
  });
  __laundryMesh.instanceMatrix.needsUpdate=true;
}

/* ============ 活校园: 校园橘猫 (2026-12-23 A46) ============
   广场有鸽子、球场有人打球, 就差那只每个学校都有的猫。一只橘猫
   在广场花坛/食堂门口/宿舍楼下/教学楼院落/球场边/体育馆前几处
   轮换地盘 (人走远了它才换地方, 不当面瞬移): 白天晒太阳睡觉、
   舔毛、坐着看鸽子, 夜里精神起来到处溜达, 下雨躲到墙根坐着,
   下雪走两步甩甩爪子。慢慢走近按 E 能摸它——呼噜声、翻肚皮;
   跑着冲过去它扭头就窜。摸熟了 (三次) 它会跟你走一段。
   证据档位: 通用生活常识 (校园猫), 非校园事实, 不编地理——
   地盘取既有开阔地 (广场/食堂东门/宿舍北侧/院落/球场东/馆前)。 */
/*__CAT_PURE__*/
function catFleeR(speed){ /* 惊猫半径跟来速走: 慢慢走近没事, 冲刺就窜 (同鸽子规矩) */
  return 1.6+Math.min(3.4,Math.max(0,speed)*.5);
}
function catShouldFlee(dist,speed){return speed>2.6&&dist<catFleeR(speed)}
function catSleepy(timeMin,wx,snowy){ /* 白天犯困指数: 午后最困, 夜里精神, 雨雪躲着睡 */
  if(wx==="rain"||snowy)return .75;
  var h=((timeMin%1440)+1440)%1440/60;
  if(h>=11&&h<16)return .85;
  if(h>=8&&h<11)return .55;
  if(h>=16&&h<20)return .35;
  if(h>=20||h<5)return .12;          /* 夜猫子 */
  return .45;                        /* 清晨 */
}
function catFollowOk(pets,followLeft){return pets>=3&&followLeft>0}
/* 猫侧身让脚 (A247): 以前只有玩家冲刺才惊猫, 同学按路线
   走过来、玩家慢慢蹭过去都能从猫身上踩过去 (睡着的猫
   也不醒)。人进 .62 米猫就小步挪开, 越近挪得越快;
   跟人/翻肚皮时不让 (那是它自己选的位置)。 */
function catSidestep(dist){
  return dist>=.62?0:Math.min(1.6,(.62-dist)*3.2+.35);
}
/*__CAT_PURE_END__*/
var __CAT_SPOTS=[
  {x:88,z:-16,r:8,n:"行政广场花坛边"},
  {x:-54,z:72,r:7,n:"食堂门口"},
  {x:26,z:86,r:8,n:"女生宿舍楼下"},
  {x:28,z:-50,r:8,n:"立德楼院落"},
  {x:-47,z:21,r:7,n:"篮球场边"},
  {x:73,z:78,r:8,n:"体育馆前"}
];
var __cat=null;
(function(){
  var fur=__stdMat({color:0xd98a3d,roughness:.94});
  var furD=__stdMat({color:0xb06a28,roughness:.94});
  var cream=__stdMat({color:0xf3e3c8,roughness:.94});
  var pink=__stdMat({color:0xd98a8a,roughness:.7});
  var g=new THREE.Group();
  var bodyG=new THREE.Group(); g.add(bodyG);          /* 姿势层: 坐/躺/翻肚皮 */
  function ball(parent,m,x,y,z,sx,sy,sz){
    var q=new THREE.Mesh(new THREE.SphereGeometry(1,14,11),m);
    q.position.set(x,y,z); q.scale.set(sx,sy,sz); q.castShadow=true; parent.add(q); return q;
  }
  var torso=ball(bodyG,fur,0,.30,0,.115,.105,.20);    /* 身子: 长 .40 高 .21 */
  ball(bodyG,cream,0,.245,.03,.095,.075,.16);         /* 奶白肚皮 */
  ball(bodyG,fur,0,.315,.165,.105,.10,.10);           /* 胸 */
  [-.09,-.015,.06].forEach(function(z){               /* 背上虎斑 */
    var band=new THREE.Mesh(new THREE.TorusGeometry(.108,.016,6,18),furD);
    band.position.set(0,.305,z); band.scale.set(1,.94,1); bodyG.add(band);
  });
  /* 背上积雪 (A346): 雪里坐一会儿背上一层白, 甩爪子/翻肚皮抖掉,
     进棚慢慢化。平时隐藏不占绘制, 积雪量驱动缩放同人肩头 A344 */
  if(!window.__snowCapMat)window.__snowCapMat=__stdMat({color:0xf4f8fc,roughness:.95});
  var snowCap=ball(bodyG,window.__snowCapMat,0,.398,-.01,.095,.028,.165);
  snowCap.castShadow=false; snowCap.visible=false;
  var headG=new THREE.Group(); headG.position.set(0,.40,.27); bodyG.add(headG);
  ball(headG,fur,0,0,0,.088,.08,.082);
  ball(headG,cream,0,-.032,.055,.052,.04,.045);       /* 口鼻奶白 */
  ball(headG,pink,0,-.012,.098,.013,.009,.008);       /* 鼻子 */
  /* 猫哈气 (A384): 冷天鼻子前一小团白雾, 同人哈气一张纹理;
     平时隐藏, updateCat 按冷空气开关 */
  if(!window.__breathTex)window.__breathTex=canvasTex(64,64,function(c){
    var gr=c.createRadialGradient(32,32,2,32,32,30);
    gr.addColorStop(0,"rgba(240,246,252,.85)");gr.addColorStop(1,"rgba(240,246,252,0)");
    c.fillStyle=gr;c.fillRect(0,0,64,64)});
  var catBreath=new THREE.Sprite(new THREE.SpriteMaterial({
    map:window.__breathTex,transparent:true,opacity:0,depthWrite:false}));
  catBreath.position.set(0,-.02,.13); catBreath.scale.set(.05,.04,1);
  catBreath.visible=false; headG.add(catBreath);
  var eyes=[];
  [-1,1].forEach(function(sd){
    var ear=new THREE.Mesh(new THREE.ConeGeometry(.034,.075,4),fur);
    ear.position.set(sd*.055,.085,-.01); ear.rotation.z=-sd*.18; ear.castShadow=true; headG.add(ear);
    var inner=new THREE.Mesh(new THREE.ConeGeometry(.018,.045,4),pink);
    inner.position.set(sd*.052,.078,.008); inner.rotation.z=-sd*.18; headG.add(inner);
    var eye=new THREE.Mesh(new THREE.SphereGeometry(.0115,8,7),
      __stdMat({color:0x2a1c10,roughness:.25,
        emissive:0x000000}));
    eye.position.set(sd*.036,.014,.074); headG.add(eye); eyes.push(eye);
    for(var wI=0;wI<3;wI++){                          /* 胡须 */
      var wh=new THREE.Mesh(new THREE.CylinderGeometry(.0009,.0009,.11,3),
        new THREE.MeshBasicMaterial({color:0xf5efe2}));
      wh.position.set(sd*.085,-.02+wI*.012,.07);
      wh.rotation.z=Math.PI/2-sd*.12; wh.rotation.y=sd*(.25+wI*.14); headG.add(wh);
    }
  });
  function leg(x,z){
    var hip=new THREE.Group(); hip.position.set(x,.27,z); bodyG.add(hip);
    var up=new THREE.Mesh(new THREE.CapsuleGeometry(.032,.13,3,9),fur);
    up.position.y=-.10; up.castShadow=true; hip.add(up);
    var paw=ball(hip,cream,0,-.245,.018,.034,.026,.045); /* 白爪子 */
    return hip;
  }
  var legs=[leg(-.07,.14),leg(.07,.14),leg(-.075,-.15),leg(.075,-.15)]; /* 左前右前左后右后 */
  var tailSegs=[], tailParent=bodyG, tx=0,ty=.36,tz=-.20;
  for(var ti=0;ti<3;ti++){
    var seg=new THREE.Group(); seg.position.set(ti?0:tx,ti?.09:ty,ti?-.02:tz);
    var tm=new THREE.Mesh(new THREE.CapsuleGeometry(.026-ti*.004,.10,3,8),ti===2?cream:fur);
    tm.position.y=.06; tm.castShadow=true; seg.add(tm);
    if(ti===1){var ring=new THREE.Mesh(new THREE.TorusGeometry(.026,.009,5,12),furD);
      ring.rotation.x=Math.PI/2; ring.position.y=.05; seg.add(ring)}
    tailParent.add(seg); tailSegs.push(seg); tailParent=seg;
  }
  g.position.set(__CAT_SPOTS[0].x,0,__CAT_SPOTS[0].z);
  scene.add(g);
  __cat={g:g,bodyG:bodyG,headG:headG,legs:legs,tail:tailSegs,eyes:eyes,torso:torso,
    breath:catBreath,
    snowCap:snowCap,snowAmt:0,wetFur:0,
    furMats:[[fur,0xd98a3d,.30],[furD,0xb06a28,.26],[cream,0xf3e3c8,.24]],
    spot:0,x:__CAT_SPOTS[0].x,z:__CAT_SPOTS[0].z,hd:2.2,state:"sit",t:4,
    tx:0,tz:0,phase:0,sit:1,loaf:0,groom:0,roll:0,pets:0,followLeft:0,
    y:0,vy:0,hopClear:null,airK:0,grounded:true,
    relocateT:40,earT:3,earFlick:0,toastShown:false,shakeT:0};
})();
function __catPurr(){
  try{
    if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
    var t0=AC.currentTime, o=AC.createOscillator(), g=AC.createGain(),
        f=AC.createBiquadFilter(), lfo=AC.createOscillator(), lg=AC.createGain();
    o.type="sawtooth"; o.frequency.value=52;
    f.type="lowpass"; f.frequency.value=320;
    lfo.frequency.value=23; lg.gain.value=.028;
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(.05,t0+.25);
    g.gain.setValueAtTime(.05,t0+1.7);
    g.gain.linearRampToValueAtTime(0,t0+2.3);
    lfo.connect(lg); lg.connect(g.gain);
    o.connect(f); f.connect(g); g.connect(audioOut());
    o.start(t0); lfo.start(t0); o.stop(t0+2.4); lfo.stop(t0+2.4);
  }catch(e){}
}
function __catMeow(){
  try{
    if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
    var t0=AC.currentTime, o=AC.createOscillator(), g=AC.createGain(),
        f=AC.createBiquadFilter();
    o.type="sawtooth";
    o.frequency.setValueAtTime(620,t0);
    o.frequency.exponentialRampToValueAtTime(880,t0+.09);
    o.frequency.exponentialRampToValueAtTime(520,t0+.34);
    f.type="bandpass"; f.frequency.value=1100; f.Q.value=2.2;
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(.045,t0+.05);
    g.gain.exponentialRampToValueAtTime(.0001,t0+.4);
    o.connect(f); f.connect(g); g.connect(audioOut());
    o.start(t0); o.stop(t0+.45);
  }catch(e){}
}
var __CAT_PET_LINES=[
  "它眯起眼，喉咙里咕噜咕噜的。食堂门口这块地盘，归它管。",
  "翻了个肚皮给你看——这是猫的最高信任，摸两下就行，别贪。",
  "尾巴尖轻轻勾了勾你的手腕。这一世的压力，好像轻了一点。",
  "它拿头蹭了蹭你的裤腿，毛沾了一裤子，值了。",
  "呼噜声大得像个小拖拉机。晚自习前摸一把猫，提神醒脑。"
];
function petCat(){
  var c=__cat; if(!c)return;
  c.pets++; c.state="roll"; c.t=2.6; c.followLeft=c.pets>=3?50:c.followLeft;
  __catPurr(); if(c.pets===1||c.pets===3)setTimeout(__catMeow,350);
  if(typeof stats!=="undefined"&&(typeof smallGain!=="function"||smallGain("cat")))
    stats.mood=Math.min(100,(stats.mood||50)+2);
  toast(c.pets>=3?"橘猫认你了":"摸到校园橘猫了",
    __CAT_PET_LINES[(c.pets-1)%__CAT_PET_LINES.length]+
    (c.pets===3?" 它决定跟你走一段。":""));
}
function catAct(){
  var c=__cat;
  if(!c||typeof player==="undefined"||typeof indoor!=="undefined"&&indoor)return null;
  if(player.position.y>3)return null;
  if(c.grounded===false)return null;   /* 跃在半空摸不着 (A299) */
  var d=Math.hypot(player.position.x-c.x,player.position.z-c.z);
  if(d>2.3)return null;
  return {label:c.pets>=3?"摸摸橘猫 · 它认得你":"摸摸橘猫",fn:petCat};
}
function updateCat(dt){
  var c=__cat; if(!c)return;
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var tMin=(typeof timeMin!=="undefined")?timeMin:720;
  var menuMode=(typeof mode!=="undefined"&&mode==="menu");
  var px=(typeof player!=="undefined")?player.position.x:999,
      pz=(typeof player!=="undefined")?player.position.z:999,
      py=(typeof player!=="undefined")?player.position.y:0;
  var pSpd=(typeof _pv!=="undefined")?Math.hypot(_pv.x,_pv.z):0;
  var dPlayer=Math.hypot(px-c.x,pz-c.z);
  var _catX0=c.x,_catZ0=c.z;   /* 本帧挪没挪, 挪了才过碰撞钳 (A267) */
  var spot=__CAT_SPOTS[c.spot];
  /* 毛淋湿+背积雪 (A346): 以前雨里雪里橘猫毛色不变、背上光秃秃,
     同人衣服 A343/肩头 A344 一把尺——露天淋雨毛变深、躲棚下慢慢
     干, 雪里背上积白, 甩爪子翻肚皮抖掉大半 */
  if(typeof clothWetTargets==="function"){
    var _catUnder=(wx==="rain"||snowy)&&typeof shelters!=="undefined"&&
      groundUnderShelter(c.y,shelterTopAt(c.x,c.z,shelters));
    var _catWetT=clothWetTargets(wx==="rain",0,!_catUnder)[0];
    c.wetFur=clothWetStep(c.wetFur||0,_catWetT,dt);
    var _effFur=Math.min(1,c.wetFur+(c._meltFur||0)); /* 淋湿+化雪湿毛 (A355) */
    if(Math.abs(_effFur-(c._wetFurShown==null?-1:c._wetFurShown))>.004){
      c._wetFurShown=_effFur;
      c.furMats.forEach(function(r){
        r[0].color.setHex(r[1]).multiplyScalar(clothWetShade(_effFur,r[2]))});
    }
    var _catPrevSnow=c.snowAmt||0;
    c.snowAmt=snowCapStep(_catPrevSnow,snowy&&!_catUnder,wx==="rain",dt);
    if(c.shakeT>0||c.state==="roll")c.snowAmt*=Math.exp(-dt*5); /* 抖雪 */
    /* 猫背化雪湿毛 (A355): 背上的雪躲进棚下化掉不是消失,
       化水渗进毛里毛色跟着深一截; 抖掉的大半干着落地 */
    c._meltFur=(c._meltFur||0)*Math.exp(-dt/80);
    if(typeof meltWetGain==="function")
      c._meltFur=Math.min(1,c._meltFur+meltWetGain(_catPrevSnow,c.snowAmt,
        c.shakeT>0||c.state==="roll",wx==="rain"));
    if(c._meltFur<.001)c._meltFur=0;
    /* 抖水 (A350): 以前橘猫淋透了躲进棚下从不抖水——真猫淋完
       雨第一件事就是全身一抖甩一圈水。湿透+没在淋雨+站着时
       抖 .7 秒, 毛干一截、脚边甩一圈小湿点, 冷却一阵不连抖 */
    if(c._bodyShakeCd>0)c._bodyShakeCd-=dt;
    if(c._bodyShakeT>0)c._bodyShakeT+=dt;
    if(typeof catShakeWant==="function"&&
       /* 化雪渗进毛里的湿也算 (A374): 以前只认淋湿量, 背雪
          化进毛里毛潮着也不抖 */
       catShakeWant(_effFur,wx==="rain"&&!_catUnder,c.state,
         c._bodyShakeCd||0,c.snowAmt,
         /* 背雪进棚/雪停了才抖 (A370), 还在雪里不抖, 下雨冲雪不抖 */
         wx!=="rain"&&(!snowy||_catUnder),
         /* 跟随停下也抖 (A378): 跟一路淋一路, 在脚边坐下状态
            还是 follow, 以前从不抖 */
         c.state==="follow"&&dPlayer<=2.0)){
      c._bodyShakeT=0.0001; c._bodyShakeCd=26;
      /* 甩多少按实际湿+雪算 (A374): 以前固定六个一样大的
         湿点, 背雪抖和淋透抖一个样 */
      var _bsp=typeof catShakePatch==="function"?
        catShakePatch(_effFur,c.snowAmt):[6,.5,.55];
      c.wetFur*=.55; c._meltFur=(c._meltFur||0)*.55; c.snowAmt*=.4;
      if(typeof wetPrints!=="undefined"&&dPlayer<55&&_bsp[0]>0)
        for(var _bsi=0;_bsi<_bsp[0];_bsi++){
          var _bsa=_bsi/_bsp[0]*Math.PI*2+Math.random()*.6;
          wetPrints.add(c.x+Math.sin(_bsa)*.34,c.z+Math.cos(_bsa)*.34,
            _bsa,0,_bsp[2],c.y,_bsp[1],1.1);
        }
    }
    if(c.snowCap){
      c.snowCap.visible=c.snowAmt>.04;
      if(c.snowCap.visible){var _ccs=.55+.45*c.snowAmt;
        c.snowCap.scale.set(.095*_ccs,.028*(.3+.7*c.snowAmt),.165*_ccs)}
    }
  }
  /* 换地盘: 人离得远才换, 不当面瞬移; 下雨优先食堂/宿舍墙根 */
  c.relocateT-=dt;
  if(c.relocateT<=0){
    c.relocateT=45+Math.random()*40;
    if(dPlayer>85&&!menuMode&&c.followLeft<=0){
      var pool=(wx==="rain"||snowy)?[1,2,3]:[0,1,2,3,4,5];
      var ns=pool[Math.floor(Math.random()*pool.length)];
      if(ns!==c.spot){c.spot=ns;spot=__CAT_SPOTS[ns];
        c.x=spot.x+(Math.random()-.5)*4;c.z=spot.z+(Math.random()-.5)*4;
        c.y=0;c.vy=0;c.hopClear=null;
        c.state="sit";c.t=3;}
    }
  }
  /* 受惊窜开: 跑着冲过来才跑, 慢慢走近只抬眼看你 */
  if(!menuMode&&py<3&&c.state!=="flee"&&c.state!=="roll"&&catShouldFlee(dPlayer,pSpd)){
    c.state="flee"; c.t=1.1;
    var fa=Math.atan2(c.x-px,c.z-pz)+(Math.random()-.5)*.7;
    c.tx=c.x+Math.sin(fa)*7; c.tz=c.z+Math.cos(fa)*7;
    if(!c.toastShown){c.toastShown=true;
      toast("橘猫窜了","跑太快把它吓着了。慢慢走过去，它让摸。");}
  }
  var moving=0, wantSit=0, wantLoaf=0, wantGroom=0, wantRoll=0;
  c.t-=dt;
  if(c.followLeft>0)c.followLeft-=dt;
  if(c.state==="roll"){
    wantRoll=1; wantLoaf=1;
    if(c.t<=0){c.state=catFollowOk(c.pets,c.followLeft)?"follow":"sit";c.t=4}
  }else if(c.state==="flee"){
    moving=3.4;
    if(c.t<=0||Math.hypot(c.tx-c.x,c.tz-c.z)<.4){c.state="sit";c.t=3+Math.random()*3}
  }else if(catFollowOk(c.pets,c.followLeft)&&!menuMode&&py<3&&dPlayer<40){
    c.state="follow";
    if(dPlayer>2.0){c.tx=px;c.tz=pz;
      /* 抖完再跟 (A382): 抖水没抖完停在原地, 不颤着追人 */
      moving=Math.min(3.0,.6+dPlayer*.55)*
        (typeof catFollowMoveMul==="function"?catFollowMoveMul(c._bodyShakeT||0):1);
      if(!moving)wantSit=1;}
    else wantSit=1;
    if(c.followLeft<=0){c.state="sit";c.t=5}
  }else if(c.state==="follow"){
    c.state="sit"; c.t=4;
  }else if(c.t<=0){
    /* 按困意抽下一个状态 */
    var sleepy=catSleepy(tMin,wx,snowy), r=Math.random();
    if(r<sleepy*.62){c.state="sleep";c.t=14+Math.random()*22}
    else if(r<sleepy*.62+.18){c.state="groom";c.t=5+Math.random()*5}
    else if(r<sleepy*.62+.45){c.state="sit";c.t=5+Math.random()*7}
    else{
      c.state="wander"; c.t=9+Math.random()*8;
      var a=Math.random()*Math.PI*2, rr=Math.sqrt(Math.random())*spot.r;
      c.tx=spot.x+Math.cos(a)*rr; c.tz=spot.z+Math.sin(a)*rr;
      if(wx==="rain"){c.tx=spot.x+(spot.x<0?2.5:-2.5);c.tz=spot.z} /* 雨天贴墙根 */
    }
  }
  if(c.state==="sleep"){wantLoaf=1}
  else if(c.state==="groom"){wantSit=1;wantGroom=1}
  else if(c.state==="sit"){wantSit=1}
  else if(c.state==="wander"){
    var dd=Math.hypot(c.tx-c.x,c.tz-c.z);
    if(dd<.3){c.state="sit";c.t=4+Math.random()*5}
    else moving=snowy?.42:.55;
  }
  if(moving>0){
    var want=Math.atan2(c.tx-c.x,c.tz-c.z);
    var dh=((want-c.hd+Math.PI*3)%(Math.PI*2))-Math.PI;
    c.hd+=Math.max(-dt*4.2,Math.min(dt*4.2,dh));
    /* 前头是绿篱/花箱/垃圾桶这类低台面就跃过去 (A299):
       探针探进台面、脚还在地上才起跳, 探针随速度放长
       (快跟/窜逃提前起跳, 脚清过篱顶才进篱面; 慢悠悠
       闲逛跃程短落篱顶走过去)。楼墙围栏不在此列, 照旧
       贴墙滑。 */
    if(c.grounded&&c.hopClear==null&&
       typeof colliderCandidates==="function"&&
       typeof catCanHop==="function"){
      var _pd=Math.max(.42,Math.min(1,moving*.3));
      var _px=c.x+Math.sin(c.hd)*_pd, _pz=c.z+Math.cos(c.hd)*_pd;
      var _cols=colliderCandidates(_px-.6,_pz-.6,_px+.6,_pz+.6);
      for(var _hi=0;_hi<_cols.length;_hi++){var _hc=_cols[_hi];
        if(catCanHop(_hc,c.y)&&_px>_hc.x1&&_px<_hc.x2&&
           _pz>_hc.z1&&_pz<_hc.z2){
          c.vy=catHopVy(_hc.h,c.y); c.hopClear=_hc.h; break;
        }
      }
    }
    c.x+=Math.sin(c.hd)*moving*dt; c.z+=Math.cos(c.hd)*moving*dt;
    c.phase+=dt*(moving>1.5?11:7.5);
    if(snowy&&moving<1&&Math.random()<dt*.25)c.shakeT=.5; /* 雪地甩爪子 */
    /* 踩水洼甩爪子+起涟漪 (A312): 以前猫从洼中间趟过去
       水面不动、爪子不甩, 雪地反而会甩。脚在地面附近才算,
       按步距攒 .5 米一圈。 */
    if(c.y<.3&&typeof groundWetAt==="function"&&
       groundWetAt(c.x,c.z,c.y)==="puddle"){
      c._pudAcc=(c._pudAcc||0)+moving*dt;
      if(c._pudAcc>=.5){c._pudAcc=0;
        if(typeof spawnRipple==="function")
          spawnRipple(c.x,.1,c.z,.22,1.1);
        if(moving<1.6&&Math.random()<.6)c.shakeT=.5;
      }
    }
    /* 雪地留爪印 (A330): 同学玩家走过一串脚印, 猫走过去雪面
       干干净净。脚在地面/台面上才落印 (跃在半空不落), 遮蔽
       底下雪脚印池自己拦 (A304), 离人远了不占池子同同学一把尺 */
    if(snowy&&c.grounded&&dPlayer<55&&typeof snowPrints!=="undefined"){
      var _cs=catPrintStep(c._snowAcc||0,moving*dt); c._snowAcc=_cs[0];
      for(var _ci2=0;_ci2<_cs[1];_ci2++){
        c._snowSide=-(c._snowSide||.5);
        snowPrints.add(c.x,c.z,c.hd,c._snowSide,.38,c.y);
      }
    }
    /* 湿爪印进棚 (A337): 趟完水洼/雪地钻进车棚走廊, 爪子带水
       一串小湿印、一步比一步淡, 同同学鞋底一把尺 */
    if(c.grounded&&dPlayer<55&&typeof wetPrints!=="undefined"&&
       typeof shoeWetStep==="function"){
      var _cw=catPrintStep(c._wetAcc||0,moving*dt); c._wetAcc=_cw[0];
      for(var _ci3=0;_ci3<_cw[1];_ci3++){
        c._wetSide=-(c._wetSide||.5);
        var _cr=shoeWetStep(c._shoeWet||0,wetKindAt(c.x,c.z,c.y,false));
        c._shoeWet=_cr[0];
        if(_cr[1]>0)wetPrints.add(c.x,c.z,c.hd,c._wetSide,.38,c.y,_cr[1]*.9);
      }
    }
  }
  if(c.shakeT>0)c.shakeT-=dt;
  /* 侧身让脚 (A247): 同学/慢走玩家逼到 .62 米内小步挪开,
     睡着被逼近就醒过来坐着看; 跟人翻肚皮时不让 */
  if(!menuMode&&c.state!=="follow"&&c.state!=="roll"&&c.state!=="flee"){
    var _nearX=null,_nearZ=0,_nearD=999;
    if(py<3&&dPlayer<_nearD){_nearD=dPlayer;_nearX=px;_nearZ=pz}
    if(typeof __crowdPeople==="function"){
      var _cp=__crowdPeople();
      for(var _ci=0;_ci<_cp.length;_ci++){
        var _cg=_cp[_ci];
        if(!_cg.visible||_cg.position.y>1.1)continue;
        var _cd=Math.hypot(_cg.position.x-c.x,_cg.position.z-c.z);
        if(_cd<_nearD){_nearD=_cd;_nearX=_cg.position.x;_nearZ=_cg.position.z}
      }
    }
    var _side=catSidestep(_nearD);
    if(_side>0&&_nearX!==null&&_nearD>.01){
      c.x+=(c.x-_nearX)/_nearD*_side*dt;
      c.z+=(c.z-_nearZ)/_nearD*_side*dt;
      if(c.state==="sleep"){c.state="sit";c.t=4+Math.random()*3}
    }
  }
  /* 竖直 (A299): 脚下支撑面认低台面顶 (catSupportY, 门前
     台地同 groundY 一条); 起跳/走空按重力 11 落, 落篱顶
     就在篱顶走, 小台阶 .34 内直接跨上跨下不跳。 */
  var _sup=0;
  if(typeof colliderCandidates==="function"&&
     typeof catSupportY==="function")
    _sup=catSupportY(colliderCandidates(c.x-.6,c.z-.6,c.x+.6,c.z+.6),
                     c.x,c.z,c.y);
  if(c.vy>0||c.y>_sup+.12){
    c.grounded=false;
    c.vy-=11*dt; c.y+=c.vy*dt;
    /* 只认下落落地: 上升穿过篱顶高度不是落地, 不吸附 */
    if(c.vy<=0&&c.y<=_sup){c.y=_sup;c.vy=0;c.hopClear=null;c.grounded=true}
  }else{
    c.grounded=true; c.vy=0; c.hopClear=null;
    c.y+=Math.max(-dt*2.2,Math.min(dt*2.2,_sup-c.y));
    if(Math.abs(_sup-c.y)<.01)c.y=_sup;
  }
  c.airK+=((c.grounded?0:1)-c.airK)*Math.min(1,dt*7);
  /* 猫不穿墙 (A267/A299): 跟随/窜逃/闲逛/让脚挪完位置过
     一遍胶囊碰撞+围栏+伸缩门钳制 (npcClampWalls), 贴墙
     滑过去、绕墙角跟上; 猫尺认脚高与这一跃的越顶高,
     路缘跨、绿篱跃、牌底下过, 高墙照旧挡。换地盘落点
     贴墙一并推到墙外。 */
  if((c.x!==_catX0||c.z!==_catZ0||!c.grounded)&&
     typeof npcClampWalls==="function")
    npcClampWalls(c,false,c);
  /* 姿势混合 */
  var k=Math.min(1,dt*4.5);
  c.sit+=(wantSit-c.sit)*k; c.loaf+=(wantLoaf-c.loaf)*k;
  c.groom+=(wantGroom-c.groom)*k; c.roll+=(wantRoll-c.roll)*k;
  var el=(typeof elapsed!=="undefined")?elapsed:0;
  var breathe=1+Math.sin(el*(c.loaf>.6?1.5:2.6))*.018;
  c.g.position.set(c.x,c.y,c.z);
  c.g.rotation.y=c.hd;
  c.bodyG.position.y=-.13*c.loaf+.02*c.sit*(1-c.loaf);
  /* 跃起姿势 (A299): 上升抬头、下落低头, 随竖直速度连续 */
  c.bodyG.rotation.x=-.42*c.sit*(1-c.loaf)+.06*c.loaf
    -Math.max(-4,Math.min(5,c.vy))*.05*c.airK;
  c.bodyG.rotation.z=c.roll*Math.sin(Math.min(1,c.roll)*Math.PI)*.85
    +(c._bodyShakeT>0&&typeof catShakeAmp==="function"?
      Math.sin(el*52)*.16*catShakeAmp(c._bodyShakeT):0); /* 抖水全身颤 (A350) */
  c.torso.scale.set(.115*breathe,.105*breathe,.20);
  /* 头: 睡觉低头, 坐着看鸽子/看人, 舔毛低头凑爪子 */
  var headPitch=.55*c.loaf+.5*c.groom-.18*c.sit*(1-c.loaf);
  var headYaw=0;
  if(c.sit>.5&&c.loaf<.5&&typeof __pigeons!=="undefined"){
    var best=null,bd=14;
    __pigeons.forEach(function(b){
      if(b.state!=="ground")return;
      var d=Math.hypot(b.x-c.x,b.z-c.z); if(d<bd){bd=d;best=b}
    });
    if(best)headYaw=Math.max(-.7,Math.min(.7,
      ((Math.atan2(best.x-c.x,best.z-c.z)-c.hd+Math.PI*3)%(Math.PI*2))-Math.PI));
  }else if(dPlayer<6&&c.loaf<.5){
    headYaw=Math.max(-.6,Math.min(.6,
      ((Math.atan2(px-c.x,pz-c.z)-c.hd+Math.PI*3)%(Math.PI*2))-Math.PI));
  }
  c.headG.rotation.x=headPitch+(moving?Math.sin(c.phase*2)*.04:0);
  c.headG.rotation.y=headYaw;
  /* 耳朵偶尔抖一下 (睡着也抖) */
  c.earT-=dt; if(c.earT<=0){c.earT=2.5+Math.random()*5;c.earFlick=.28}
  if(c.earFlick>0)c.earFlick-=dt;
  c.headG.rotation.z=c.earFlick>0?Math.sin(el*46)*.05:0;
  /* 腿: 走路对角步态, 坐时前腿直立后腿折, 趴时收起, 舔毛抬右前爪 */
  var sw=moving?Math.sin(c.phase)*.55:0;
  var legPose=[sw,-sw,-sw*.85,sw*.85];
  c.legs.forEach(function(leg,i){
    var front=i<2;
    var base=front?-.42*c.sit*(1-c.loaf):.85*c.sit*(1-c.loaf);
    leg.rotation.x=legPose[i]*(1-c.sit)*(1-c.loaf)+base+1.25*c.loaf
      +(front?-.95:.85)*c.airK;   /* 跃起前爪前伸、后腿后蹬 (A299) */
    leg.rotation.z=(front?-.06:.16*c.sit)*(i%2?1:-1);
  });
  if(c.groom>.05){
    c.legs[1].rotation.x+=(-1.9+Math.sin(el*7)*.35)*c.groom;
  }
  if(c.shakeT>0)c.legs[0].rotation.x+=Math.sin(el*30)*.5;
  if(c.roll>.05){ /* 翻肚皮四爪朝天蹬 */
    c.legs.forEach(function(leg,i){
      leg.rotation.x+=-1.5*c.roll+Math.sin(el*6+i*1.7)*.3*c.roll;
    });
  }
  /* 尾巴: 走路竖着勾, 坐着绕到身侧, 睡觉贴地, 摸时慢慢摆 */
  var tailUp=(moving?.25:(c.loaf>.6?1.25:.75*c.sit+.35))+.45*c.airK;
  c.tail.forEach(function(seg,i){
    seg.rotation.x=tailUp*(i===0?1:.55)+Math.sin(el*2.1+i*.9)*.07*(1+c.roll);
    seg.rotation.z=Math.sin(el*(moving?3.4:1.6)+i*1.1)*.16+c.sit*.35*(i===0?1:.4);
  });
  /* 猫哈气 (A384): 人冷天一呼一团, 猫鼻子前以前干干净净。
     睡着喘得慢、团子小; 窜逃翻肚皮不冒; 离远了不占绘制 */
  if(c.breath){
    var _cbWant=typeof catBreathWant==="function"&&
      catBreathWant(snowy,window.__clothSeason,c.state)&&dPlayer<30;
    if(_cbWant){
      var _cbCyc=c.loaf>.6?3.4:2.2;
      var _cbT=(el%_cbCyc)/_cbCyc;
      if(_cbT<.45){
        var _cbF=_cbT/.45;
        c.breath.visible=true;
        c.breath.material.opacity=.30*Math.sin(_cbF*Math.PI)*
          (c.loaf>.6?.7:1);
        c.breath.scale.set(.035+.05*_cbF,.028+.04*_cbF,1);
        c.breath.position.set(0,-.02+.012*_cbF,.13+.05*_cbF);
      }else c.breath.visible=false;
    }else c.breath.visible=false;
  }
  /* 夜里眼睛反光 */
  var sunEl=(window.__sunEl==null?20:window.__sunEl);
  var glow=sunEl<0?.85:0;
  c.eyes.forEach(function(e){e.material.emissive.setRGB(glow*.55,glow*.75,glow*.35)});
}

/* ============ 活校园: 食堂蒸汽 (2026-12-23 A47) ============
   饭点食堂门口以前只有人流, 没有味道感。现在开饭前四十分钟起,
   屋顶排烟口就冒白汽, 开饭时东门也往外涌一股——冬天最明显,
   夏天淡得几乎看不见 (热气散得快)。晚间浴室屋顶也冒一小股。
   汽随全校风场往东偏南飘, 不是直上直下。时段对真实作息:
   早饭 7:10 / 午饭 12:00 / 晚饭 17:40, 回寝洗漱 22:00。
   证据档位: 作息表确证 + 通用生活常识, 排烟口取既有屋顶设备。 */
/*__STEAM_PURE__*/
function steamLevel(timeMin,seasonKey){
  var t=((timeMin%1440)+1440)%1440;
  var meals=[[390,470],[680,760],[1020,1100]];   /* 备餐起 ~ 收尾 */
  var lv=0;
  meals.forEach(function(m){
    if(t>=m[0]&&t<=m[1]){
      var up=Math.min(1,(t-m[0])/35), dn=Math.min(1,(m[1]-t)/18);
      lv=Math.max(lv,Math.min(up,dn));
    }
  });
  var mult=seasonKey==="winter"?1.5:seasonKey==="cold"?1.22:
           seasonKey==="summer"?.42:.82;
  return Math.min(1.35,lv*mult);
}
function bathSteamLevel(timeMin,seasonKey){
  var t=((timeMin%1440)+1440)%1440;
  if(t<1290||t>1370)return 0;                    /* 21:30-22:50 洗漱高峰 */
  var up=Math.min(1,(t-1290)/20), dn=Math.min(1,(1370-t)/20);
  var mult=seasonKey==="winter"?1.4:seasonKey==="summer"?.4:.9;
  return Math.min(1,Math.min(up,dn)*mult);
}
/*__STEAM_PURE_END__*/
var __steam=null;
(function(){
  var N=120;
  var pos=new Float32Array(N*3), size=new Float32Array(N), alpha=new Float32Array(N);
  var parts=[];
  var emitters=[
    {x:-87,y:16.3,z:80,r:1.6,vx:0,share:.42,kind:"meal"},   /* 食堂屋顶排烟 */
    {x:-62.2,y:2.7,z:73,r:1.1,vx:1.1,share:.20,kind:"meal"},/* 食堂东门南 */
    {x:-62.2,y:2.7,z:87,r:1.1,vx:1.1,share:.20,kind:"meal"},/* 食堂东门北 */
    {x:-38,y:11.2,z:66,r:1.2,vx:0,share:.18,kind:"bath"}    /* 浴室屋顶 */
  ];
  for(var i=0;i<N;i++){
    var pick=Math.random(), em=emitters[0], acc=0;
    for(var j=0;j<emitters.length;j++){acc+=emitters[j].share;
      if(pick<=acc){em=emitters[j];break}}
    parts.push({em:em,life:Math.random(),dur:3.2+Math.random()*2.6,
      ox:(Math.random()-.5)*2,oz:(Math.random()-.5)*2,seed:Math.random()*9});
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("aSize",new THREE.BufferAttribute(size,1));
  geo.setAttribute("aAlpha",new THREE.BufferAttribute(alpha,1));
  var tex=canvasTex(64,64,function(c){
    var gr=c.createRadialGradient(32,32,2,32,32,30);
    gr.addColorStop(0,"rgba(255,255,255,.9)");
    gr.addColorStop(.55,"rgba(255,255,255,.38)");
    gr.addColorStop(1,"rgba(255,255,255,0)");
    c.fillStyle=gr;c.fillRect(0,0,64,64)});
  var matS=new THREE.ShaderMaterial({
    uniforms:{uTex:{value:tex},uColor:{value:new THREE.Color(0xf4f7fa)}},
    vertexShader:"attribute float aSize; attribute float aAlpha; varying float vA;"+
      "void main(){vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0);"+
      "gl_PointSize=aSize*(240.0/max(1.0,-mv.z)); gl_Position=projectionMatrix*mv;}",
    fragmentShader:"uniform sampler2D uTex; uniform vec3 uColor; varying float vA;"+
      "void main(){vec4 t=texture2D(uTex,gl_PointCoord);"+
      "gl_FragColor=vec4(uColor,t.a*vA); if(gl_FragColor.a<.003)discard;}",
    transparent:true,depthWrite:false});
  var pts=new THREE.Points(geo,matS);
  pts.frustumCulled=false; pts.renderOrder=6; pts.visible=false;
  scene.add(pts);
  __steam={pts:pts,parts:parts,pos:pos,size:size,alpha:alpha,mat:matS,level:0};
})();
function updateSteam(dt){
  var s=__steam; if(!s)return;
  var tMin=(typeof timeMin!=="undefined")?timeMin:720;
  var season=window.__clothSeason||"mild";
  var meal=steamLevel(tMin,season), bath=bathSteamLevel(tMin,season);
  if(typeof weather!=="undefined"&&weather==="fog"){meal*=1.3;bath*=1.3}   /* 雾里蒸汽散不掉, 更显 (A50) */
  var target=Math.max(meal,bath);
  s.level+=(target-s.level)*Math.min(1,dt*.5);
  var vis=s.level>.02;
  s.pts.visible=vis;
  if(!vis)return;
  var wind=window.__windNow||.3;
  var sunEl=(window.__sunEl==null?20:window.__sunEl);
  /* 夜里蒸汽映路灯暖光, 白天冷白 */
  s.mat.uniforms.uColor.value.setHex(sunEl<2?0xf2e2c4:0xf4f7fa);
  var el=(typeof elapsed!=="undefined")?elapsed:0;
  s.parts.forEach(function(p,i){
    p.life+=dt/p.dur;
    if(p.life>1){p.life-=1;p.ox=(Math.random()-.5)*2;p.oz=(Math.random()-.5)*2}
    var em=p.em, lv=em.kind==="meal"?meal:bath;
    var a=Math.sin(Math.min(1,p.life)*Math.PI);
    var rise=p.life*(em.kind==="bath"?5.5:7.5);
    var drift=p.life*p.life*(2.2+wind*7);
    s.pos[i*3]=em.x+p.ox*em.r*(0.4+p.life)+drift+em.vx*p.life*2.4
      +Math.sin(el*.9+p.seed)*.35*p.life;
    s.pos[i*3+1]=em.y+rise;
    s.pos[i*3+2]=em.z+p.oz*em.r*(0.4+p.life)+drift*.34
      +Math.cos(el*.7+p.seed*1.3)*.3*p.life;
    s.size[i]=(em.kind==="bath"?2.2:3.0)*(0.45+p.life*1.5);
    s.alpha[i]=a*.30*Math.min(1.2,lv)*s.level/Math.max(.001,target);
  });
  s.pts.geometry.attributes.position.needsUpdate=true;
  s.pts.geometry.attributes.aSize.needsUpdate=true;
  s.pts.geometry.attributes.aAlpha.needsUpdate=true;
}

/* ============ 活校园: 保洁大爷扫广场 (2026-12-23 A48) ============
   行政广场以前只有鸽子啄食, 没人打理。现在清晨和傍晚, 保洁
   大爷推着大扫帚一趟趟扫广场——弯腰、左右摆帚、慢慢往前挪,
   落叶在帚前滚成一小堆, 扫到头直起腰歇口气、扶着帚把看
   一会儿天。秋天落叶堆明显大些 (跟 A38 地面积叶同一季节),
   下雨下雪他不出来。走近能跟他说话。
   证据档位: 通用生活常识 (校园保洁), 非校园事实, 不编地理——
   活动范围取既有广场铺砖, 避开旗台雕像与鸽群南片。 */
/*__SWEEP_PURE__*/
function sweeperActive(timeMin,wx,snowy){
  if(wx==="rain"||snowy)return 0;
  var t=((timeMin%1440)+1440)%1440;
  if(t>=320&&t<460)return 1;       /* 5:20-7:40 清晨一班 */
  if(t>=980&&t<1090)return 1;      /* 16:20-18:10 傍晚一班 */
  return 0;
}
function leafPileScale(seasonKey){
  return seasonKey==="cold"?1.5:seasonKey==="winter"?.55:
         seasonKey==="summer"?.6:.95;
}
/* 保洁道具实体 (A278): 落叶堆/簸箕/水桶以前只有模型没碰撞,
   人能从水桶身上走过去、球滚过去也穿。落叶堆和簸箕是矮的,
   带 h 能一步跨上/球滚上去; 水桶无 h 是实体挡人挡球。
   盒子与道具同坐标, 落叶堆随季节缩放 (圆堆取内接盒近似)。 */
function sweeperPropCols(ps){
  var pr=.55*ps*.8;
  return [
    {x1:109-pr,x2:109+pr,z1:-24-pr,z2:-24+pr,h:.18*ps},
    {x1:108.03,x2:108.37,z1:-23.37,z2:-23.03,h:.12},
    {x1:109.63,x2:109.97,z1:-23.57,z2:-23.23}
  ];
}
/*__SWEEP_PURE_END__*/
var __sweeper=null;
function __buildSweeper(){
  var g=person({jacket:0x2e5a6e,pants:0x33383f,pack:false,h:1.66,
    hair:0x9a958c,kind:"jacket",inner:0xd8d2c2,shoe:0x2c2c30,face:2});
  var u=g.userData;
  /* 鸭舌帽 */
  var capM=__stdMat({color:0x24485a,roughness:.9});
  var cap=new THREE.Mesh(new THREE.SphereGeometry(.098,14,8,0,Math.PI*2,0,Math.PI*.52),capM);
  cap.position.set(0,.145,-.008); cap.castShadow=true; u.head.add(cap);
  var brim=new THREE.Mesh(new THREE.CylinderGeometry(.085,.09,.012,14,1,false,-.7,1.4),capM);
  brim.position.set(0,.128,.075); brim.rotation.x=.12; u.head.add(brim);
  /* 反光条马甲感: 胸前一道银灰条 */
  var refl=new THREE.Mesh(new THREE.BoxGeometry(.30,.035,.012),
    __stdMat({color:0xc8ccd2,roughness:.35,metalness:.4}));
  refl.position.set(0,.40,.108); u.torso.add(refl);
  /* 大扫帚: 竹帚把 + 帚头, 挂在身前随摆动 */
  var broom=new THREE.Group();
  var handle=new THREE.Mesh(new THREE.CylinderGeometry(.017,.02,1.5,8),
    __stdMat({color:0xb08d57,roughness:.85}));
  handle.position.y=.45; handle.castShadow=true; broom.add(handle);
  var headM=__stdMat({color:0x9a7d46,roughness:1});
  var bHead=new THREE.Mesh(new THREE.ConeGeometry(.21,.62,10),headM);
  bHead.position.y=-.42; bHead.scale.z=.42; bHead.rotation.x=Math.PI;
  bHead.castShadow=true; broom.add(bHead);
  var band=new THREE.Mesh(new THREE.TorusGeometry(.075,.014,6,14),
    __stdMat({color:0x6e5636,roughness:.9}));
  band.rotation.x=Math.PI/2; band.position.y=-.18; band.scale.set(1,.5,1); broom.add(band);
  broom.position.set(.05,.78,.42); broom.rotation.x=.62;
  g.add(broom);
  /* 落叶堆 + 簸箕 + 水桶 (广场北片边上) */
  var pileM=__stdMat({color:0xa8763a,roughness:1});
  var pile=new THREE.Mesh(new THREE.SphereGeometry(.55,12,8),pileM);
  pile.position.set(109,.06,-24); pile.scale.set(1,.32,1);
  pile.castShadow=true; pile.receiveShadow=true; scene.add(pile);
  var dust=new THREE.Group();
  var pan=new THREE.Mesh(new THREE.BoxGeometry(.34,.03,.30),
    __stdMat({color:0x3c5a6e,roughness:.7}));
  pan.position.y=.03; dust.add(pan);
  var panBack=new THREE.Mesh(new THREE.BoxGeometry(.34,.16,.025),
    pan.material);
  panBack.position.set(0,.09,-.14); dust.add(panBack);
  dust.position.set(108.2,0,-23.2); dust.rotation.y=.6; scene.add(dust);
  var bucket=new THREE.Mesh(new THREE.CylinderGeometry(.17,.14,.32,14,1,true),
    __stdMat({color:0x8a929c,roughness:.45,metalness:.5,
      side:THREE.DoubleSide}));
  bucket.position.set(109.8,.16,-23.4); bucket.castShadow=true; scene.add(bucket);
  /* 道具碰撞随显隐开关 (A278, 同雪人/放风筝的人): 动态碰撞体
     先停在 9999, updateSweeper 按道具真显隐写入/撤下,
     不留看不见的墙。 */
  var cols=sweeperPropCols(.95).map(function(c){
    return {x1:9999,x2:9999,z1:9999,z2:9999,h:c.h,dynamic:true};
  });
  if(typeof colliders!=="undefined")
    cols.forEach(function(c){colliders.push(c)});
  g.position.set(86,0,-18);
  scene.add(g);
  __sweeper={g:g,u:u,broom:broom,pile:pile,props:[pile,dust,bucket],cols:cols,
    x:86,z:-18,hd:0,lane:0,dir:1,state:"sweep",t:38,phase:0,talkIdx:0,
    lanes:[84,92,100,106],zMin:-20,zMax:34};
}
var __SWEEP_LINES=[
  "「这广场啊，一天扫两遍。鸽子比学生起得还早。」",
  "「高三的吧？回去吧，天亮了再背书，眼睛要紧。」",
  "「落叶扫不完的，扫的是个样子——学校得有个学校的样。」",
  "「食堂门口那只橘猫，认人。就认给它带过火腿肠的。」",
  "「我在这儿扫了十来年了。你们一届届走，广场还是这个广场。」"
];
function sweeperAct(){
  var s=__sweeper;
  if(!s||!s.g.visible||typeof player==="undefined")return null;
  if(typeof indoor!=="undefined"&&indoor)return null;
  var d=Math.hypot(player.position.x-s.x,player.position.z-s.z);
  if(d>3.0||player.position.y>3)return null;
  return {label:"和保洁大爷说话",fn:function(){
    toast("保洁大爷",__SWEEP_LINES[s.talkIdx%__SWEEP_LINES.length]);
    s.talkIdx++; s.state="rest"; s.t=Math.max(s.t,5);
    if(typeof stats!=="undefined"&&(typeof smallGain!=="function"||smallGain("sweeper")))
      stats.mood=Math.min(100,(stats.mood||50)+1);
  }};
}
function updateSweeper(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var tMin=(typeof timeMin!=="undefined")?timeMin:720;
  var on=sweeperActive(tMin,wx,snowy);
  if(on&&!__sweeper&&typeof person==="function")__buildSweeper();
  var s=__sweeper; if(!s)return;
  /* A152: 保洁大爷跟同学同一套距离剔除 (以前全校都画他 60 个部件);
     菜单背景照旧出现, 路线状态照走, 凑近回来。 */
  var _near=(typeof mode!=="undefined"&&mode==="menu")||
    typeof player==="undefined"||
    Math.hypot(player.position.x-s.x,player.position.z-s.z)<
      ((typeof IS_PHONE!=="undefined"&&IS_PHONE)?82:125)+(s.g.visible?8:0);
  if(typeof __setPersonAttached==="function")__setPersonAttached(s.g,!!on&&_near);
  else s.g.visible=!!on&&_near;
  s.props.forEach(function(p){p.visible=!!on&&_near});
  var season=window.__clothSeason||"mild";
  var ps=leafPileScale(season);
  if(s.cols){   /* 道具碰撞同显隐 (A278): 看不见就不挡 */
    var _pc=(on&&_near)?sweeperPropCols(ps):null;
    for(var _ci=0;_ci<s.cols.length;_ci++){
      var _c=s.cols[_ci];
      if(_pc){_c.x1=_pc[_ci].x1;_c.x2=_pc[_ci].x2;
              _c.z1=_pc[_ci].z1;_c.z2=_pc[_ci].z2;_c.h=_pc[_ci].h}
      else{_c.x1=_c.x2=_c.z1=_c.z2=9999}
    }
  }
  if(!on)return;
  s.pile.scale.set(ps,.32*ps,ps);
  s.pile.material.color.setHex(season==="winter"?0x7d6a4a:
    season==="summer"?0x8a9455:0xa8763a);
  var el=(typeof elapsed!=="undefined")?elapsed:0;
  s.t-=dt;
  var resting=s.state==="rest";
  if(s.t<=0){
    if(resting){s.state="sweep";s.t=34+Math.random()*16}
    else{s.state="rest";s.t=6+Math.random()*4}
    resting=s.state==="rest";
  }
  if(!resting){
    /* 沿车道慢慢往前扫, 到头换下一条道折返 */
    s.z+=s.dir*.34*dt;
    s.x+=(s.lanes[s.lane]-s.x)*Math.min(1,dt*.8);
    if((s.dir>0&&s.z>=s.zMax)||(s.dir<0&&s.z<=s.zMin)){
      s.dir*=-1;
      s.lane=(s.lane+1)%s.lanes.length;
    }
    s.phase+=dt*2.6;
  }
  var wantHd=s.dir>0?0:Math.PI;
  var dh=((wantHd-s.hd+Math.PI*3)%(Math.PI*2))-Math.PI;
  s.hd+=Math.max(-dt*1.6,Math.min(dt*1.6,dh));
  s.g.position.set(s.x,0,s.z);
  s.g.rotation.y=s.hd;
  if(!s.g.visible)return;   /* 远处连姿势都不算 (A156), 路线状态照走 */
  /* 换道横移可能蹭上广场灯杆/垃圾桶 (A298): 钳墙兜底滑过去,
     位置同步回 s.x/s.z 不弹回; 车道本身离道具 2 米开外。 */
  if(typeof npcClampWalls==="function"){
    npcClampWalls(s.g.position,true);
    s.x=s.g.position.x; s.z=s.g.position.z;
  }
  /* 姿势: 扫时弯腰摆帚, 歇时直腰扶帚看天 */
  var u=s.u, sway=resting?0:Math.sin(s.phase);
  var bend=resting?.06:.40+Math.sin(s.phase*2)*.03;
  u.torso.rotation.x+=(bend-u.torso.rotation.x)*Math.min(1,dt*3);
  u.torso.rotation.y=sway*.16;
  u.head.rotation.x=resting?-.22:.34;
  u.head.rotation.y=resting?Math.sin(el*.35)*.4:sway*.12;
  u.armL.rotation.x=resting?-.5:-.95+sway*.22;
  u.armR.rotation.x=resting?-.62:-1.08-sway*.22;
  u.armL.rotation.z=.28; u.armR.rotation.z=-.18;
  u.elbowL.rotation.x=-.35; u.elbowR.rotation.x=-.5;
  var step=resting?0:Math.sin(s.phase*.5)*.16;
  u.legL.rotation.x=step; u.legR.rotation.x=-step;
  u.kneeL.rotation.x=Math.max(0,-step)*.6+.04;
  u.kneeR.rotation.x=Math.max(0,step)*.6+.04;
  u.hips.position.y=.92-(resting?0:.035)+Math.abs(Math.sin(s.phase))*.008;
  s.broom.rotation.z=sway*.34;
  s.broom.rotation.x=resting?.18:.62+Math.sin(s.phase)*.07;
  s.broom.position.x=.05+sway*.13;
  /* 保洁大爷也躲人让路 (A238): 以前他完全不接 npcReact, 玩家和
     同学都能从他身上穿过去, 冲过去他也不侧身。接同一套躲闪/
     退让/钳墙; 躲完把位置同步回路线状态 s.x/s.z, 不然下一帧
     position.set(s.x,s.z) 把躲开的那步抹掉、人弹回原地。侧身
     倾斜 npcReact 是 += 的, 扫地姿势每帧先归零防越倾越歪。 */
  u.torso.rotation.z=0;
  if(typeof npcReact==="function"){
    npcReact(s.g,dt,resting?0:.34);
    s.x=s.g.position.x; s.z=s.g.position.z;
  }
  /* 雨后扫广场, 脚下水洼起圈 (A310 同学一把尺) */
  if(typeof puddleStepFx==="function")
    puddleStepFx(s.g,resting?0:.34,dt);
}

/* ============ 活校园: 夏夜萤火虫 (2026-12-23 A51) ============
   蝴蝶只在春夏白天飞花坛, 夏天的夜里绿篱边是空的。现在夏夜
   入夜后, 绿篱和花坛边有萤火虫一闪一闪——不是常亮的小灯泡,
   是亮一下、暗好一会儿, 偶尔连闪两下; 深夜渐渐少, 雨雾雪夜
   不出。判定与四季穿衣同一套季节 (夏=五到八月/初夏夏日关键日),
   落点取既有绿篱登记表, 不编新地理。一份 Points 一次绘制。
   证据档位: 通用生活常识 (夏夜萤火虫), 非校园事实。 */
/*__FIREFLY_PURE__*/
function __ffRamp(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
function fireflyLevel(seasonKey,sunEl,wx,snowy){
  if(seasonKey!=="summer")return 0;                 /* 只有夏天 */
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var duskIn=__ffRamp((2.5-sunEl)/5);               /* 日落后渐渐出来 */
  var deep=.35+.65*__ffRamp((sunEl+22)/8);          /* 深夜只剩三成半 */
  return duskIn*deep;
}
function fireflyBlink(t,ph){                        /* 亮一下暗一阵, 偶尔连闪 */
  var a=Math.pow(Math.max(0,Math.sin(t*1.9+ph)),10);
  var b=.55*Math.pow(Math.max(0,Math.sin(t*1.9+ph+2.4)),18);
  return Math.min(1,a+b);
}
/*__FIREFLY_PURE_END__*/
var __fireflies=null,__ffToasted=false;
function __buildFireflies(){
  var anchors=[];
  (window.__hedges||[]).forEach(function(h){
    if(!h||!h.getWorldPosition)return;
    var p=new THREE.Vector3(); h.getWorldPosition(p);
    if(p.y<2.5&&Math.abs(p.x)<175&&Math.abs(p.z)<175)anchors.push([p.x,p.z]);
  });
  if(anchors.length<6)anchors=[[72,-20],[72,36],[112,-20],[112,36],[92,8],[-30,-44]];
  var stride=Math.max(1,Math.floor(anchors.length/26));
  var picked=[];
  for(var i=0;i<anchors.length&&picked.length<26;i+=stride)picked.push(anchors[i]);
  var sd=20261251; function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  var N=picked.length*4;
  var pos=new Float32Array(N*3),size=new Float32Array(N),alpha=new Float32Array(N);
  var flies=[];
  for(var j=0;j<N;j++){
    var a=picked[j%picked.length];
    flies.push({ax:a[0]+(R()-.5)*3.4,az:a[1]+(R()-.5)*3.4,
      ph:R()*6.28,ph2:R()*6.28,r:1.4+R()*2.2,h:.45+R()*1.15,sp:.5+R()*.7});
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("aSize",new THREE.BufferAttribute(size,1));
  geo.setAttribute("aAlpha",new THREE.BufferAttribute(alpha,1));
  var tex=canvasTex(64,64,function(c){
    var gr=c.createRadialGradient(32,32,1,32,32,30);
    gr.addColorStop(0,"rgba(255,255,235,1)");
    gr.addColorStop(.3,"rgba(232,240,150,.75)");
    gr.addColorStop(1,"rgba(200,220,110,0)");
    c.fillStyle=gr;c.fillRect(0,0,64,64)});
  var matF=new THREE.ShaderMaterial({
    uniforms:{uTex:{value:tex},uColor:{value:new THREE.Color(0xe6ef9a)}},
    vertexShader:"attribute float aSize; attribute float aAlpha; varying float vA;"+
      "void main(){vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0);"+
      "gl_PointSize=aSize*(240.0/max(1.0,-mv.z)); gl_Position=projectionMatrix*mv;}",
    fragmentShader:"uniform sampler2D uTex; uniform vec3 uColor; varying float vA;"+
      "void main(){vec4 t=texture2D(uTex,gl_PointCoord);"+
      "gl_FragColor=vec4(uColor,t.a*vA); if(gl_FragColor.a<.004)discard;}",
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  var pts=new THREE.Points(geo,matF);
  pts.frustumCulled=false; pts.renderOrder=7; pts.visible=false;
  scene.add(pts);
  __fireflies={pts:pts,flies:flies,pos:pos,size:size,alpha:alpha,level:0,anchors:picked};
}
function updateFireflies(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=fireflyLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__fireflies)__buildFireflies();
  var f=__fireflies; if(!f)return;
  f.level+=(target-f.level)*Math.min(1,dt*.7);
  f.pts.visible=f.level>.02;
  if(!f.pts.visible)return;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  var wind=window.__windNow||.3;
  var people=faunaPeople();   /* 人走进绿篱边萤火虫散开, 不穿身 (A255) */
  f.flies.forEach(function(fl,i){
    var tt=t*fl.sp+fl.ph;
    var fx2=fl.ax+Math.sin(tt)*fl.r+Math.sin(tt*2.3+fl.ph2)*.5+wind*Math.sin(t*.4+fl.ph)*.8;
    var fy2=fl.h+Math.sin(t*.9+fl.ph2*3)*.28+Math.sin(tt*1.7)*.14;
    var fz2=fl.az+Math.cos(tt*.83)*fl.r*.85+Math.cos(tt*1.9)*.45;
    fleeOffsetStep(fl,fx2,fz2,people,1.15,1.35,.5,dt,__faunaNear);
    f.pos[i*3]=fx2+fl.ox;
    f.pos[i*3+1]=fy2+fl.oy;
    f.pos[i*3+2]=fz2+fl.oz;
    var bl=fireflyBlink(t,fl.ph*3.1);
    f.alpha[i]=f.level*bl*.95;
    f.size[i]=.34+.3*bl;
  });
  f.pts.geometry.attributes.position.needsUpdate=true;
  f.pts.geometry.attributes.aSize.needsUpdate=true;
  f.pts.geometry.attributes.aAlpha.needsUpdate=true;
  if(!__ffToasted&&f.level>.55&&typeof mode!=="undefined"&&mode!=="menu"&&
     typeof player!=="undefined"&&!(typeof indoor!=="undefined"&&indoor)){
    for(var i=0;i<f.anchors.length;i++){
      if(Math.hypot(player.position.x-f.anchors[i][0],
                    player.position.z-f.anchors[i][1])<30){
        __ffToasted=true;
        toast("萤火虫","绿篱边一闪一闪的——夏天的夜里才有，站近点看。");
        break;
      }
    }
  }
}

/* ============ 活校园: 冬晨霜 (2026-12-23 A52) ============
   冬天清晨去早读, 草坪和绿篱边是白的——不是雪, 是霜。以前
   隆冬清晨地面跟中午一个样。现在冬/冷季夜里结霜: 21:30 后
   慢慢上, 清晨最白, 太阳升高 (高度角过 10°) 就化没了; 下雨
   下雪不结 (雪盖住/雨冲掉), 雾天霜更重一点 (雾凇的边)。
   霜斑落在既有树冠下和绿篱边 (登记表取点), 一份实例化绘制;
   水洼在霜晨也冻上一层白边 (02c2 updateWetGround 同步)。
   证据档位: 通用生活常识 (冬晨结霜), 非校园事实。 */
/*__FROST_PURE__*/
function frostLevel(seasonKey,timeMin,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="snow")return 0;
  var max=seasonKey==="winter"?1:seasonKey==="cold"?.62:0;
  if(!max)return 0;
  var t=((timeMin%1440)+1440)%1440;
  var form=1;
  if(t>=720&&t<1290)return 0;                       /* 白天不结霜 */
  if(t>=1290)form=__ffRamp((t-1290)/120);           /* 21:30 后慢慢上 */
  var melt=1-__ffRamp((sunEl-1)/9);                 /* 太阳高过 10° 化完 */
  var lv=max*form*melt;
  if(wx==="fog")lv=Math.min(1,lv*1.18);             /* 雾天霜重 */
  return lv;
}
/*__FROST_PURE_END__*/
var __frost=null;
function __buildFrost(){
  var spots=[];
  (typeof __treeCrowns!=="undefined"?__treeCrowns:[]).forEach(function(tc){
    spots.push([tc.x,tc.z,Math.max(2.2,tc.r*1.15)]);
  });
  (window.__hedges||[]).forEach(function(h){
    if(!h||!h.getWorldPosition)return;
    var p=new THREE.Vector3(); h.getWorldPosition(p);
    if(p.y<2.5&&Math.abs(p.x)<175&&Math.abs(p.z)<175)spots.push([p.x,p.z,2.6]);
  });
  if(spots.length<8)spots=[[72,-20,4],[112,36,4],[92,8,5],[-30,-44,5],[40,-70,5],[-70,40,5],[0,60,5],[130,8,4]];
  var stride=Math.max(1,Math.floor(spots.length/160));
  var picked=[];
  for(var i=0;i<spots.length&&picked.length<160;i+=stride)picked.push(spots[i]);
  var tex=canvasTex(128,128,function(c){
    var gr=c.createRadialGradient(64,64,4,64,64,62);
    gr.addColorStop(0,"rgba(240,246,250,.95)");
    gr.addColorStop(.55,"rgba(232,240,246,.5)");
    gr.addColorStop(1,"rgba(228,238,246,0)");
    c.fillStyle=gr;c.fillRect(0,0,128,128)});
  var geo=new THREE.PlaneGeometry(1,1); geo.rotateX(-Math.PI/2);
  var mesh=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({
    map:tex,transparent:true,opacity:0,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-2}),picked.length);
  mesh.frustumCulled=false; mesh.renderOrder=2; mesh.visible=false;
  var sd=20261252; function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  var m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),
      v=new THREE.Vector3(),sc=new THREE.Vector3();
  picked.forEach(function(sp,i){
    e.set(0,R()*6.28,0); q.setFromEuler(e);
    var s=sp[2]*(1.5+R()*1.1);
    m4.compose(v.set(sp[0]+(R()-.5)*2,.075,sp[1]+(R()-.5)*2),q,
      sc.set(s,1,s*(.62+R()*.4)));
    mesh.setMatrixAt(i,m4);
  });
  mesh.instanceMatrix.needsUpdate=true;
  scene.add(mesh);
  __frost={mesh:mesh,level:0};
}
function updateFrost(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var tMin=(typeof timeMin!=="undefined")?timeMin:720;
  var target=frostLevel(window.__clothSeason||"mild",tMin,el,wx,snowy);
  if(target>.01&&!__frost)__buildFrost();
  var f=__frost; if(!f)return;
  f.level+=(target-f.level)*Math.min(1,dt*.5);
  f.mesh.visible=f.level>.02;
  if(f.mesh.visible)f.mesh.material.opacity=.44*f.level;
}

/* ============ 活校园: 四季的空气 (2026-12-23 A56/A57/A58) ============
   树/草/人/地面都过四季了, 空气本身还是一年四季一个样: 春天
   海棠开时没有飘絮, 夏日暴雨下得再大也没有雷, 夏日黄昏绿篱边
   只有萤火虫、没有先到的蜻蜓。这批补空气里的三样, 都接现有
   风场 (A36) 和季节判定 (A37/A39), 不编新地理:
   A56 春日飘絮——海棠季/春雨季 (bloom) 白天, 白絮被风往东偏南
       托着走, 雨雾雪天被打下去不出;
   A57 夏日雷阵雨——只有夏天 (cloth summer) 的雨带雷: 远处天
       边先一闪 (双脉冲、压着亮度不刺眼), 隔一两秒闷雷滚过来,
       室内听着更闷; 冬雨春雨不打雷;
   A58 夏日蜻蜓——夏天白天到黄昏绕绿篱草坪悬停窜飞, 天黑前
       最多, 入夜让位给萤火虫 (A51)。
   证据档位: 通用生活常识 (河南春絮/夏雷/蜻蜓), 非校园事实。 */
/*__AIR_PURE__*/
function fluffLevel(bloom,sunEl,wx,snowy){
  if(snowy||!(bloom>.5))return 0;                  /* 只在海棠季/春雨季 */
  if(wx==="rain"||wx==="fog"||wx==="snow")return 0; /* 絮被雨雾打下去 */
  return __ffRamp((sunEl+3)/6)*(wx==="dusk"?.55:1);
}
function thunderActive(seasonKey,wx,snowy){
  return (seasonKey==="summer"&&wx==="rain"&&!snowy)?1:0;  /* 只有夏雨带雷 */
}
function flashEnvelope(age){                       /* 双脉冲: 主闪+回闪, .65s 内收完 */
  if(age<0||age>.65)return 0;
  var v=Math.exp(-age*13)+.6*Math.exp(-Math.pow(age-.17,2)/.0016);
  return Math.min(1,v);
}
function thunderDelay(distM){return Math.max(.4,distM/343)}   /* 声速 343m/s */
function thunderGain(distM,isIndoor){
  var g=Math.max(.06,Math.min(.5,260/(distM+180)));  /* 越远越闷越小 */
  return isIndoor?g*.45:g;
}
function dragonflyLevel(seasonKey,sunEl,wx,snowy){
  if(seasonKey!=="summer"||snowy)return 0;
  if(wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var dawn=__ffRamp((sunEl+4)/3);                  /* 天黑不出, 黎明渐起 */
  var duskPeak=1-.62*__ffRamp((sunEl-6)/14);       /* 黄昏最密, 正午只剩四成 */
  return dawn*duskPeak;
}
/*__AIR_PURE_END__*/

/* ---- A56 春日飘絮: 一份 Points, 绕玩家 110m 盒子循环 ---- */
var __fluff=null,__fluffToasted=false,__fluffShelterNear=[];
function __buildFluff(){
  var N=(typeof LOWGPU!=="undefined"&&LOWGPU)?120:240;
  var pos=new Float32Array(N*3),size=new Float32Array(N),alpha=new Float32Array(N);
  var sd=20261256; function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  var ph=new Float32Array(N);
  for(var i=0;i<N;i++){
    pos[i*3]=(R()-.5)*110; pos[i*3+1]=.25+R()*9.5; pos[i*3+2]=(R()-.5)*110;
    size[i]=.1+R()*.16; ph[i]=R()*6.28;
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("aSize",new THREE.BufferAttribute(size,1));
  geo.setAttribute("aAlpha",new THREE.BufferAttribute(alpha,1));
  var tex=canvasTex(64,64,function(c){
    var gr=c.createRadialGradient(32,32,1,32,32,30);
    gr.addColorStop(0,"rgba(255,255,252,.95)");
    gr.addColorStop(.45,"rgba(250,250,244,.5)");
    gr.addColorStop(1,"rgba(248,248,240,0)");
    c.fillStyle=gr;c.fillRect(0,0,64,64)});
  var matF=new THREE.ShaderMaterial({
    uniforms:{uTex:{value:tex}},
    vertexShader:"attribute float aSize; attribute float aAlpha; varying float vA;"+
      "void main(){vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0);"+
      "gl_PointSize=aSize*(300.0/max(1.0,-mv.z)); gl_Position=projectionMatrix*mv;}",
    fragmentShader:"uniform sampler2D uTex; varying float vA;"+
      "void main(){vec4 t=texture2D(uTex,gl_PointCoord);"+
      "gl_FragColor=vec4(vec3(.99,.99,.97),t.a*vA); if(gl_FragColor.a<.004)discard;}",
    transparent:true,depthWrite:false});
  var pts=new THREE.Points(geo,matF);
  pts.frustumCulled=false; pts.renderOrder=6; pts.visible=false;
  scene.add(pts);
  __fluff={pts:pts,pos:pos,alpha:alpha,ph:ph,level:0,n:N};
}
function updateFluff(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var look=window.__treeLookCur;
  var target=fluffLevel(look?look.bloom:0,el,wx,snowy);
  if(target>.01&&!__fluff)__buildFluff();
  var f=__fluff; if(!f)return;
  f.level+=(target-f.level)*Math.min(1,dt*.8);
  f.pts.visible=f.level>.02;
  if(!f.pts.visible)return;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  var wind=window.__windNow||.3;
  var px=(typeof player!=="undefined")?player.position.x:0,
      pz=(typeof player!=="undefined")?player.position.z:0;
  if(typeof player!=="undefined")f.pts.position.set(px,0,pz);
  /* 柳絮不穿楼 (A301): 絮团是玩家周围整盒飘的, 以前整片穿墙进
     走廊、穿屋顶落进楼里。进了遮蔽体积就隐身, 飘出来再显——
     不回收免得整盒絮在楼边扎堆重生。近表每帧过滤一次。 */
  var fluffShelter=(typeof shelters!=="undefined")?
    sheltersNear(px,pz,58,shelters,__fluffShelterNear):null;
  for(var i=0;i<f.n;i++){
    var x=f.pos[i*3]+dt*(.3+wind*2.1)+Math.sin(t*1.3+f.ph[i])*dt*.55;
    var oldY=f.pos[i*3+1];
    var y=oldY+Math.sin(t*.8+f.ph[i]*2.1)*dt*.5-dt*.07;  /* 托着走, 慢慢沉 */
    var z=f.pos[i*3+2]+dt*wind*.75+Math.cos(t*1.1+f.ph[i])*dt*.45;
    if(x>55)x-=110; if(z>55)z-=110;
    /* 落台面 (A272): 以前柳絮只认地面 .15, 沉进绿篱/花坛/
       乒乓台/车顶整团穿过去。现在查落点高度表 (A269),
       从台面上方沉到台面就贴着台面滑, 滑出边缘再慢慢沉;
       台下飘进去的不误抬 (particleRestY 只认上方落下) */
    if(y>=.15&&y<1.85&&oldY<2.2&&typeof surfaceTopAt==="function")
      y=particleRestY(oldY,y,surfaceTopAt(px+x,pz+z).y,.12);
    if(y<.15)y=7.5+((i*37)%40)/10; if(y>11)y=.4;
    f.pos[i*3]=x; f.pos[i*3+1]=y; f.pos[i*3+2]=z;
    f.alpha[i]=f.level*(.3+.45*Math.abs(Math.sin(t*.9+f.ph[i]*3)))*
      ((fluffShelter&&precipUnderShelter(y,
        shelterTopAt(px+x,pz+z,fluffShelter)))?0:1);
  }
  f.pts.geometry.attributes.position.needsUpdate=true;
  f.pts.geometry.attributes.aAlpha.needsUpdate=true;
  if(!__fluffToasted&&f.level>.6&&typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __fluffToasted=true;
    toast("春日飘絮","海棠开的时候，絮就跟着风在院子里打转——河南的春天就这样。");
  }
}

/* ---- A57 夏日雷阵雨: 远闪 + 延迟闷雷 ---- */
var __thunder={next:4,age:9,dist:600,sndT:-1,toasted:false};
function __thunderSound(distM,isIndoor){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{
    var len=Math.floor(AC.sampleRate*2.6),buf=AC.createBuffer(1,len,AC.sampleRate);
    var d=buf.getChannelData(0),last=0;
    for(var i=0;i<len;i++){var w=Math.random()*2-1;last=(last+.015*w)/1.015;d[i]=last*3.4}
    var src=AC.createBufferSource();src.buffer=buf;
    var f=AC.createBiquadFilter();f.type="lowpass";
    f.frequency.value=isIndoor?140:230;              /* 室内隔墙, 只剩闷响 */
    var g=AC.createGain(),t0=AC.currentTime,peak=thunderGain(distM,isIndoor);
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(peak,t0+.09);     /* 滚雷起头 */
    g.gain.setTargetAtTime(peak*.42,t0+.12,.55);     /* 拖着滚远 */
    g.gain.setTargetAtTime(0,t0+1.5,.5);
    src.connect(f).connect(g).connect(audioOut());
    src.start(t0);src.stop(t0+2.7);
  }catch(e){}
}
function updateThunder(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var on=thunderActive(window.__clothSeason||"mild",wx,snowy);
  var th=__thunder;
  if(!on){th.next=3.5+Math.random()*3;th.age=9;th.sndT=-1;window.__flashF=0;return}
  th.age+=dt;
  if(th.sndT>=0){th.sndT-=dt;
    if(th.sndT<0)__thunderSound(th.dist,typeof indoor!=="undefined"&&!!indoor);}
  th.next-=dt;
  if(th.next<=0){
    th.age=0;
    th.dist=380+Math.random()*750;                    /* 远雷: 0.4~3.3 秒后到 */
    th.sndT=thunderDelay(th.dist);
    th.next=8+Math.random()*13;                       /* 两道雷隔 8~21 秒, 不连环闪 */
    if(!th.toasted&&typeof mode!=="undefined"&&mode!=="menu"){
      th.toasted=true;
      toast("雷阵雨","远处天边一闪，闷雷隔一会儿才滚过来——夏天的雨就这样。");
    }
  }
  var strength=Math.max(.45,Math.min(.95,620/(th.dist+220)));
  window.__flashF=flashEnvelope(th.age)*strength;     /* applySky 读它抬天光 */
  /* applySky 每 .12s 才跑一轮, 灯光逐帧叠在它存的底上, 闪才不跳格 */
  if(typeof hemi!=="undefined"&&window.__hemiBase!=null){
    hemi.intensity=window.__hemiBase+window.__flashF*.55;
    sun.intensity=window.__sunBase+window.__flashF*.4;
  }
}

/* ---- A58 夏日蜻蜓: 一份几何 CPU 扇翅 (同蝴蝶 A42 手法) ---- */
var __dfly=null,__dflyData=[],__dflyLevel=0;
function __buildDragonflies(){
  var anchors=[];
  (window.__hedges||[]).forEach(function(h){
    if(!h||!h.getWorldPosition)return;
    var p=new THREE.Vector3();h.getWorldPosition(p);
    if(p.y<2.5&&Math.abs(p.x)<160&&Math.abs(p.z)<160)anchors.push([p.x,p.z]);
  });
  if(anchors.length<6)anchors=[[72,-20],[72,36],[112,-20],[112,36],[92,8],[-30,-44],[40,-70],[-70,40]];
  var stride=Math.max(1,Math.floor(anchors.length/7)),picked=[];
  for(var i=0;i<anchors.length&&picked.length<7;i+=stride)picked.push(anchors[i]);
  var bodyCols=[0x2a7a8c,0xb84a30,0x3a6ab8,0x4a8c3a];
  var N=14,pos=new Float32Array(N*30*3),col=new Float32Array(N*30*3);
  for(var j=0;j<N;j++){
    var a=picked[j%picked.length];
    __dflyData.push({ax:a[0]+((j*41)%11)-5,az:a[1]+((j*59)%9)-4,
      ph:j*2.39,r:2.6+((j*31)%34)/10,h:.7+((j*19)%16)/10,sp:.5+((j*13)%20)/36});
    var bc=new THREE.Color(bodyCols[j%bodyCols.length]);
    var wc=new THREE.Color(0xdfe8ee);
    for(var v=0;v<30;v++){
      var cc=v<6?bc:wc;
      col[(j*30+v)*3]=cc.r;col[(j*30+v)*3+1]=cc.g;col[(j*30+v)*3+2]=cc.b;
    }
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  __dfly=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  __dfly.frustumCulled=false;__dfly.visible=false;__dfly.renderOrder=6;
  scene.add(__dfly);
}
function __dflyPos(b,t,out){
  /* 悬停—窜飞: 慢漂 + 周期性加速窜一下 (sin^3 把速度攒到一处) */
  var dart=Math.pow(Math.sin(t*.62+b.ph),3);
  out[0]=b.ax+Math.sin(t*b.sp+b.ph)*b.r+dart*2.4*Math.sin(b.ph*3);
  out[2]=b.az+Math.cos(t*b.sp*.87+b.ph)*b.r*.85+dart*2.4*Math.cos(b.ph*3);
  out[1]=b.h+Math.sin(t*1.7+b.ph*4)*.32+Math.sin(t*4.3+b.ph)*.07;
  return out;
}
function updateDragonflies(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=dragonflyLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__dfly)__buildDragonflies();
  if(!__dfly)return;
  __dflyLevel+=(target-__dflyLevel)*Math.min(1,dt*.9);
  __dfly.material.opacity=__dflyLevel*.92;
  __dfly.visible=__dflyLevel>.02;
  if(!__dfly.visible)return;
  var pos=__dfly.geometry.attributes.position,t=elapsed;
  var p0=[0,0,0],p1=[0,0,0];
  var people=faunaPeople();   /* 人逼近蜻蜓窜飞让开 (A251) */
  __dflyData.forEach(function(b,i){
    __dflyPos(b,t,p0);__dflyPos(b,t+.06,p1);
    fleeOffsetStep(b,p0[0],p0[2],people,2.0,2.6,.5,dt,__faunaNear);
    var x=p0[0]+b.ox,y=p0[1]+b.oy,z=p0[2]+b.oz;
    var hd=Math.atan2(p1[0]-p0[0],p1[2]-p0[2]);
    var fx=Math.sin(hd),fz=Math.cos(hd),rx=fz,rz=-fx;
    var base=i*30*3,verts=[];
    /* 身体: 头宽尾尖的长条 (夸张到 34cm, 不然真机看不见, 同蝴蝶比例) */
    var hx=x+fx*.17,hz=z+fz*.17,tx=x-fx*.2,tz=z-fz*.2;
    verts.push(hx,y,hz, x+rx*.035,y,z+rz*.035, x-rx*.035,y,z-rz*.035,
               x+rx*.035,y,z+rz*.035, tx,y-.015,tz, x-rx*.035,y,z-rz*.035);
    /* 四翅: 前翅略前掠、后翅略后掠, 快扇只剩一点上下影 (真蜻蜓翅是糊的) */
    var flap=.14+Math.sin(t*43+b.ph*9)*.16;
    [[-1,.05,.5],[1,.05,.5],[-1,-.04,-.42],[1,-.04,-.42]].forEach(function(w){
      var sd=w[0],rootOff=w[1],sweep=w[2];
      var rX=x+fx*rootOff,rZ=z+fz*rootOff;
      var tipX=rX+rx*sd*.27+fx*sweep*.27,tipZ=rZ+rz*sd*.27+fz*sweep*.27;
      var tipY=y+flap*.27;
      verts.push(rX+fx*.045,y,rZ+fz*.045, tipX+fx*.035,tipY,tipZ+fz*.035,
                 tipX-fx*.04,tipY,tipZ-fz*.04,
                 rX+fx*.045,y,rZ+fz*.045, tipX-fx*.04,tipY,tipZ-fz*.04,
                 rX-fx*.045,y,rZ-fz*.045);
    });
    for(var k=0;k<90;k++)pos.array[base+k]=verts[k];
  });
  pos.needsUpdate=true;
}

/* ============ 地面小生物认人 (2026-12-24 A248–A250) ============
   猫鸽补齐后续查: 麻雀/斑鸠/戴胜/白鹡鸰/蜗牛/蚱蜢/瓢虫/
   蟋蟀/蚯蚓/刺猬/螳螂/蝈蝈/蒲公英仍只看玩家平面距离——
   同学按路线走过去不惊飞、不停声、能踩过刺猬蜗牛, 玩家
   飞在天上或站楼顶正下方反而隔空惊飞一片; 地面鸟受惊换
   的落点、喜鹊/啄木鸟/猫头鹰换的树也只避玩家, 同学正站
   在落点/树下照样落过去再被惊走。现在统一一份「地面上的
   人」名单: 玩家只认不在菜单/不在楼里/离地≤1.1 米 (同整
   队身体圈的尺, 看台高排与飞行不隔空惊), 同学认 __crowd
   People 里可见且离地≤1.1 米者 (远处剔除的人不惊看不见
   的鸟)。各生物原半径/原行为不变, 只把「玩家」换成「最近
   的人」; 声音与发现提示仍按玩家距离, 不因同学路过乱报。
   证据档位: 通用生活常识。 */
/*__FAUNA_PEOPLE_PURE__*/
function nearestPersonXZ(x,z,people,maxR,out){
  /* 只在 maxR 内找最近的人 (平方距离+包围盒先筛, 手机每帧
     几百只小生物×三十几人也不逐个开方); 没找到 out.d=maxR,
     调用方原有 dist<半径 判定自然不触发。out 复用零分配。 */
  var best=maxR*maxR; out.d=maxR; out.x=x; out.z=z; out.spd=0;
  for(var i=0;i<people.length;i++){
    var p=people[i],dx=p.x-x,dz=p.z-z;
    if(dx>maxR||dx<-maxR||dz>maxR||dz<-maxR)continue;
    var d2=dx*dx+dz*dz;
    if(d2<best){best=d2;out.x=p.x;out.z=p.z;out.spd=p.spd||0}
  }
  if(best<maxR*maxR)out.d=Math.sqrt(best);
  return out;
}
function personAnchorClear(x,z,people,r){
  /* 落点/换树点 r 米内没人才算空 (原判定 >r, 恰好 r 不算空) */
  for(var i=0;i<people.length;i++){
    var dx=people[i].x-x,dz=people[i].z-z;
    if(dx<=r&&dx>=-r&&dz<=r&&dz>=-r&&dx*dx+dz*dz<=r*r)return false;
  }
  return true;
}
function sparrowThreatXZ(x,z,people,out){
  /* 麻雀惊飞半径跟来速走: 不能只看最近的人——冲刺的玩家
     在 3.2 米外该惊, 慢走的同学在 2.5 米外不该惊, 最近者
     是同学时只看他会漏掉玩家。按 dist/半径 取最逼近者。 */
  var best=1; out.d=1e4; out.x=x; out.z=z; out.spd=0;
  for(var i=0;i<people.length;i++){
    var p=people[i],dx=p.x-x,dz=p.z-z,r=sparrowFleeR(p.spd||0);
    if(dx>r||dx<-r||dz>r||dz<-r)continue;
    var d=Math.hypot(dx,dz),ratio=d/r;
    if(ratio<best){best=ratio;out.d=d;out.x=p.x;out.z=p.z;out.spd=p.spd||0}
  }
  return out;
}
function fleeOffsetStep(b,x,z,people,radius,reach,lift,dt,out){
  /* 参数化小生物 (蝴蝶/蜻蜓/蚂蚁) 的受惊偏移: 位置是时间的
     函数、没有自己的状态, 偏移量存在 b.ox/oz/oy 上平滑进出。
     人逼进 radius 就往远离人的方向窜并抬升 lift, 人走远偏移
     指数衰减回原轨迹, 不瞬移、不永久漂走。窜的方向带粘性
     (b.fx/fz 慢慢转向) 并侧偏一个角度: 人径直走穿花坛时
     蝴蝶斜着绕开, 不会方向一翻扫过人身。返回最近的人距
     (没人在 radius 内返回 radius)。 */
  if(b.ox==null){b.ox=0;b.oz=0;b.oy=0}
  var n=nearestPersonXZ(x+b.ox,z+b.oz,people,radius,out);
  if(n.d<radius){
    var dx=(x+b.ox)-n.x,dz=(z+b.oz)-n.z,d=Math.hypot(dx,dz);
    if(d<.001){dx=Math.sin(b.ph||0);dz=Math.cos(b.ph||0);d=1}
    var side=((Math.sin((b.ph||0)*7)>0)?1:-1)*.6;
    var cs=Math.cos(side),sn=Math.sin(side);
    var ax=(dx/d)*cs-(dz/d)*sn,az=(dx/d)*sn+(dz/d)*cs;
    if(b.fx==null||(b.ox===0&&b.oz===0)){b.fx=ax;b.fz=az}
    else{
      var k2=Math.min(1,dt*2.5);
      var nx=b.fx+(ax-b.fx)*k2,nz=b.fz+(az-b.fz)*k2;
      var nl=Math.hypot(nx,nz)||1; b.fx=nx/nl;b.fz=nz/nl;
    }
    var want=reach*(1-n.d/radius)+reach*.25;
    var k=Math.min(1,dt*7);
    b.ox+=(b.fx*want-b.ox)*k;
    b.oz+=(b.fz*want-b.oz)*k;
    b.oy+=(lift*(1-n.d/radius)+lift*.3-b.oy)*k;
  }else{
    var dec=Math.exp(-dt*1.4);
    b.ox*=dec;b.oz*=dec;b.oy*=dec;
    if(Math.abs(b.ox)<.002)b.ox=0;
    if(Math.abs(b.oz)<.002)b.oz=0;
    if(Math.abs(b.oy)<.002)b.oy=0;
  }
  return n.d;
}
function geckoFleeAng(ang,personAng){
  /* 壁虎绕杆窜到人对面: 目标角取 personAng+PI, 折到离当前
     朝向最近的等价角, 不绕杆转一整圈 */
  var target=personAng+Math.PI;
  while(target-ang>Math.PI)target-=Math.PI*2;
  while(target-ang<-Math.PI)target+=Math.PI*2;
  return target;
}
/*__FAUNA_PEOPLE_PURE_END__*/
var __faunaPeople=[],__faunaNear={d:1e4,x:0,z:0,spd:0};
function faunaPeople(){
  var n=0;
  function add(x,z,spd){
    var o=__faunaPeople[n]||(__faunaPeople[n]={x:0,z:0,spd:0});
    o.x=x; o.z=z; o.spd=spd; n++;
  }
  if(typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)&&
     typeof player!=="undefined"&&player&&player.position.y<=1.1)
    add(player.position.x,player.position.z,
        (typeof _pv!=="undefined")?Math.hypot(_pv.x,_pv.z):0);
  if(typeof __crowdPeople==="function"){
    var people=__crowdPeople();
    for(var i=0;i<people.length;i++){
      var g=people[i];
      if(g.visible&&g.position.y<=1.1)
        add(g.position.x,g.position.z,1.4);   /* 同学步行来速 */
    }
  }
  __faunaPeople.length=n;
  return __faunaPeople;
}

/* ============ 活校园: 麻雀/燕子/雪人 (2026-12-23 A59/A60/A61) ============
   广场有鸽子 (A43)、花坛有蝴蝶、绿篱边夏夜萤火虫黄昏蜻蜓,
   但冬天绿篱边是空的 (麻雀是北方冬天最常见的鸟, 落叶后全
   挤在绿篱边啄食), 春夏头顶没有燕子 (雨前低飞是老话),
   雪夜积了雪却没人堆雪人。这批补三样, 都接现有季节判定
   (A37/A39) 与绿篱登记表, 不编新地理:
   A59 冬日麻雀——冬/冷季白天成群在绿篱边蹦跳啄食、尾巴一
       翘一翘, 人走近扑棱棱窜上绿篱顶, 人走远再一只只落回;
       春夏散开只剩零星, 雨雾雪躲进绿篱不出;
   A60 春夏燕子——只在春夏 (mild/summer) 白天绕广场/操场/
       教学楼院落上空快飞急转、扇一阵滑一阵, 剪刀尾; 下雨
       压低贴着地面飞 (燕子低飞要下雨), 黄昏归巢前最忙;
   A61 雪夜雪人——下雪后广场花坛边和立德楼院落各堆一个
       (围巾胡萝卜鼻子炭眼树枝胳膊), 雪停不马上消失, 慢慢
       化矮歪掉; 碰撞随显隐开关, 不留隐形墙。
   证据档位: 通用生活常识 (北方麻雀/燕子/堆雪人), 非校园事实。 */
/*__BIRDSNOW_PURE__*/
function sparrowLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0; /* 躲进绿篱 */
  var base=seasonKey==="winter"?1:seasonKey==="cold"?.85:
           seasonKey==="mild"?.45:.28;      /* 冬成群, 春夏散开 */
  return base*__ffRamp((sunEl+2)/5);         /* 入夜回巢 */
}
function sparrowFleeR(speed){return 2.0+Math.min(1.4,Math.max(0,speed)*.2)}
function swallowLevel(seasonKey,sunEl,wx,snowy){
  if(seasonKey!=="mild"&&seasonKey!=="summer")return 0; /* 燕子只在春夏 */
  if(snowy||wx==="fog"||wx==="snow")return 0;
  var day=__ffRamp((sunEl+3)/5);
  var duskBusy=1-.35*__ffRamp((sunEl-8)/16);  /* 黄昏最忙, 正午歇一歇 */
  return day*duskBusy*(wx==="rain"?.72:1);    /* 雨里也飞, 只是压低 */
}
function swallowBaseH(wx){return wx==="rain"?2.3:6.8}  /* 燕子低飞要下雨 */
function swallowFloorY(y){ /* 俯冲下限软钳 (A253): 原式最低算到地面下 1 米,
  燕子穿地穿人; 软钳在头顶上方 1.85 米, 高处轨迹逐值不变 */
  var k=.22,d=(y-1.85)/k;
  return 1.85+k*Math.log(1+Math.exp(Math.min(40,d)));
}
function snowmanTarget(snowy,wx){return (snowy||wx==="snow")?1:0}
function snowmanGrow(cur,target,dt,wx){
  /* 堆起来慢 (约 25 秒), 化掉快些 (约 14 秒), 下雨化得更快 */
  var rate=target>cur?dt/25:dt/(wx==="rain"?7:14);
  return target>cur?Math.min(target,cur+rate):Math.max(target,cur-rate);
}
/*__BIRDSNOW_PURE_END__*/

/* ---- A59 冬日麻雀: 部件实例化 (身/头/尾/双翅), 同鸽群手法 ---- */
var __sparrows=[],__sparParts=null,__sparMats=[],__sparOpacity=0,
    __sparToasted=false,__sparChirpT=0;
function __buildSparrows(){
  var anchors=[];
  (window.__hedges||[]).forEach(function(h){
    if(!h||!h.getWorldPosition)return;
    var p=new THREE.Vector3(); h.getWorldPosition(p);
    if(p.y<2.5&&Math.abs(p.x)<160&&Math.abs(p.z)<160)anchors.push([p.x,p.z]);
  });
  if(anchors.length<6)anchors=[[72,-16],[112,-16],[72,32],[112,32],[-30,-44],[40,-70]];
  var stride=Math.max(1,Math.floor(anchors.length/6)),picked=[];
  for(var i=0;i<anchors.length&&picked.length<6;i+=stride)picked.push(anchors[i]);
  var N=18;
  function inst(geo,n){
    var m=__stdMat({roughness:.95,transparent:true,opacity:0});
    __sparMats.push(m);
    var im=new THREE.InstancedMesh(geo,m,n);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.frustumCulled=false; im.visible=false; scene.add(im); return im;
  }
  var wingR=new THREE.BoxGeometry(.15,.008,.075); wingR.translate(.075,0,-.01);
  var wingL=new THREE.BoxGeometry(.15,.008,.075); wingL.translate(-.075,0,-.01);
  __sparParts={
    body:inst(new THREE.SphereGeometry(1,9,7),N),
    head:inst(new THREE.SphereGeometry(1,8,6),N),
    tail:inst(new THREE.BoxGeometry(.055,.01,.13),N),
    wingR:inst(wingR,N), wingL:inst(wingL,N)
  };
  __sparParts.body.castShadow=true;
  var bodyCols=[0x8a6a4a,0x7a5c3e,0x96754f,0x6e5138];
  var _c=new THREE.Color(),seed=20261259;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  for(var j=0;j<N;j++){
    var a=picked[j%picked.length];
    __sparrows.push({
      ax:a[0],az:a[1],x:a[0]+(rnd()-.5)*4,z:a[1]+(rnd()-.5)*3,y:.09,
      hd:rnd()*6.28,mode:"ground",t:rnd()*2,ph:rnd()*9,
      fx:0,fy:0,fz:0,tx:0,ty:0,tz:0,flyT:0,flyDur:1,perchT:0,
      hx:0,hz:0,hopT:0,peck:rnd()*2,sc:.92+rnd()*.18
    });
    var bc=bodyCols[j%bodyCols.length];
    __sparParts.body.setColorAt(j,_c.setHex(bc));
    __sparParts.head.setColorAt(j,_c.setHex(bc).multiplyScalar(.72)); /* 栗色头顶 */
    __sparParts.tail.setColorAt(j,_c.setHex(bc).multiplyScalar(.8));
    __sparParts.wingR.setColorAt(j,_c.setHex(bc).multiplyScalar(.88));
    __sparParts.wingL.setColorAt(j,_c.setHex(bc).multiplyScalar(.88));
  }
  Object.keys(__sparParts).forEach(function(k){
    if(__sparParts[k].instanceColor)__sparParts[k].instanceColor.needsUpdate=true;
  });
}
function __sparChirp(){ /* 窜起时一串短促唧唧, 没解锁声音不硬开 */
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{
    for(var i=0;i<4;i++){
      var t=AC.currentTime+i*.07,o=AC.createOscillator(),g=AC.createGain();
      o.type="sine";
      o.frequency.setValueAtTime(3400+Math.random()*700,t);
      o.frequency.exponentialRampToValueAtTime(2400,t+.05);
      g.gain.setValueAtTime(0,t);
      g.gain.linearRampToValueAtTime(.016,t+.012);
      g.gain.exponentialRampToValueAtTime(.0001,t+.06);
      o.connect(g).connect(audioOut()); o.start(t); o.stop(t+.08);
    }
  }catch(e){}
}
var __sparM4=new THREE.Matrix4(),__sparM4b=new THREE.Matrix4(),
    __sparQ=new THREE.Quaternion(),__sparE=new THREE.Euler(),
    __sparV=new THREE.Vector3(),__sparS=new THREE.Vector3();
function __sparSet(mesh,idx,base,lx,ly,lz,rx,ry,rz,sx,sy,sz){
  __sparE.set(rx||0,ry||0,rz||0,"YXZ"); __sparQ.setFromEuler(__sparE);
  __sparV.set(lx,ly,lz); __sparS.set(sx,sy,sz);
  __sparM4b.compose(__sparV,__sparQ,__sparS);
  __sparM4.multiplyMatrices(base,__sparM4b);
  mesh.setMatrixAt(idx,__sparM4);
}
function updateSparrows(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=sparrowLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__sparParts)__buildSparrows();
  if(!__sparParts)return;
  __sparOpacity+=(target-__sparOpacity)*Math.min(1,dt*1.2);
  var vis=__sparOpacity>.02;
  __sparMats.forEach(function(m){m.opacity=__sparOpacity});
  Object.keys(__sparParts).forEach(function(k){__sparParts[k].visible=vis});
  if(!vis)return;
  var px=999,pz=999;
  if(typeof player!=="undefined"&&player){
    px=player.position.x; pz=player.position.z;
  }
  var people=faunaPeople();   /* 同学走近也惊飞, 天上/楼顶的玩家不惊 (A248) */
  __sparChirpT-=dt;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  __sparrows.forEach(function(b,i){
    var dist=nearestPersonXZ(b.x,b.z,people,7.5,__faunaNear).d;
    if(b.mode==="ground"){
      if(sparrowThreatXZ(b.x,b.z,people,__faunaNear).d<1e3){ /* 人逼近: 窜上绿篱顶 */
        b.mode="fly"; b.fx=b.x;b.fy=b.y;b.fz=b.z;
        b.tx=b.ax+(Math.random()-.5)*2.4; b.ty=1.02; b.tz=b.az+(Math.random()-.5)*1.6;
        b.flyT=0; b.flyDur=Math.max(.32,Math.hypot(b.tx-b.x,b.tz-b.z)/6.5);
        b.hd=Math.atan2(b.tx-b.x,b.tz-b.z);
        if(__sparChirpT<=0){__sparChirp();__sparChirpT=1.6}
      }else{
        b.t-=dt; b.peck-=dt;
        if(b.hopT>0){                        /* 蹦跳挪窝: 一蹦一蹦, 不走 */
          b.hopT-=dt;
          var hp=1-Math.max(0,b.hopT)/.34;
          b.x=b.fx+(b.hx-b.fx)*hp; b.z=b.fz+(b.hz-b.fz)*hp;
          b.y=.09+Math.abs(Math.sin(hp*Math.PI*2))*.075;
        }else if(b.t<=0){
          b.t=.7+Math.random()*2.2;
          b.fx=b.x; b.fz=b.z;
          b.hx=b.ax+(Math.random()-.5)*5; b.hz=b.az+(Math.random()-.5)*3.6;
          b.hd=Math.atan2(b.hx-b.x,b.hz-b.z); b.hopT=.34;
        }else b.y=.09;
      }
    }else if(b.mode==="perch"){
      b.perchT+=dt; b.y=1.02;
      if(dist>7&&b.perchT>2.2){             /* 人走远了才落回地面 */
        b.mode="fly"; b.fx=b.x;b.fy=b.y;b.fz=b.z;
        b.tx=b.ax+(Math.random()-.5)*4.4; b.ty=.09; b.tz=b.az+(Math.random()-.5)*3;
        b.flyT=0; b.flyDur=Math.max(.4,Math.hypot(b.tx-b.x,b.tz-b.z)/5.5);
        b.hd=Math.atan2(b.tx-b.x,b.tz-b.z);
      }
    }else{                                   /* fly: 短弧线窜上/落下 */
      b.flyT+=dt;
      var fp=Math.min(1,b.flyT/b.flyDur);
      b.x=b.fx+(b.tx-b.fx)*fp; b.z=b.fz+(b.tz-b.fz)*fp;
      b.y=b.fy+(b.ty-b.fy)*fp+Math.sin(fp*Math.PI)*.55;
      if(fp>=1){
        b.mode=b.ty>.5?"perch":"ground"; b.perchT=0; b.t=.5+Math.random()*1.5;
      }
    }
    var flying=b.mode==="fly";
    var peckDip=(!flying&&b.mode==="ground"&&b.hopT<=0)?
      Math.pow(Math.max(0,Math.sin(t*3.1+b.ph*4)),6)*.5:0;   /* 低头啄食 */
    var tailFlick=Math.sin(t*5.2+b.ph*7)*.16;                /* 尾巴一翘一翘 */
    var flap=flying?Math.sin(t*46+b.ph*9)*.95:.06;
    var s=b.sc;
    __sparE.set(peckDip*.6,b.hd,0,"YXZ"); __sparQ.setFromEuler(__sparE);
    __sparV.set(b.x,b.y,b.z); __sparS.set(1,1,1);
    var base=new THREE.Matrix4().compose(__sparV,__sparQ,__sparS);
    __sparSet(__sparParts.body,i,base,0,0,0,-.18,0,0,.078*s,.072*s,.115*s);
    __sparSet(__sparParts.head,i,base,0,.055*s,.095*s,peckDip,0,0,.052*s,.05*s,.052*s);
    __sparSet(__sparParts.tail,i,base,0,.028*s,-.14*s,.5+tailFlick,0,0,s,s,s);
    __sparSet(__sparParts.wingR,i,base,.055*s,.035*s,-.01,0,0,-flap,s,s,s);
    __sparSet(__sparParts.wingL,i,base,-.055*s,.035*s,-.01,0,0,flap,s,s,s);
  });
  Object.keys(__sparParts).forEach(function(k){
    __sparParts[k].instanceMatrix.needsUpdate=true});
  if(!__sparToasted&&__sparOpacity>.6&&typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    for(var i=0;i<__sparrows.length;i++){
      if(Math.hypot(px-__sparrows[i].x,pz-__sparrows[i].z)<16){
        __sparToasted=true;
        toast("麻雀","冬天绿篱边挤了一群麻雀，蹦着啄食——慢慢走近，看它们窜上绿篱顶。");
        break;
      }
    }
  }
}

/* ---- A60 春夏燕子: 一份几何 CPU 扇翅 (同蜻蜓 A58 手法), 剪刀尾 ---- */
var __swallow=null,__swallowData=[],__swallowLevel=0,__swallowToasted=false;
function __buildSwallows(){
  var centers=[[92,10],[-80,-78],[30,-48]];   /* 广场/操场/教学楼院落上空 */
  var N=9,pos=new Float32Array(N*30*3),col=new Float32Array(N*30*3);
  var top=new THREE.Color(0x1e2a3c),belly=new THREE.Color(0xe8e2d4),
      throat=new THREE.Color(0x9a4a34);
  for(var j=0;j<N;j++){
    var c=centers[j%centers.length];
    __swallowData.push({cx:c[0],cz:c[1],ph:j*2.39,
      rx:17+((j*37)%15),rz:13+((j*53)%12),
      sp:.34+((j*29)%20)/90,hOff:((j*41)%30)/10-1.5});
    for(var v=0;v<30;v++){
      var cc=v<3?throat:(v<6?belly:top);      /* 锈红喉/白腹/蓝黑背翅尾 */
      col[(j*30+v)*3]=cc.r;col[(j*30+v)*3+1]=cc.g;col[(j*30+v)*3+2]=cc.b;
    }
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  __swallow=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  __swallow.frustumCulled=false;__swallow.visible=false;__swallow.renderOrder=6;
  scene.add(__swallow);
}
function __swallowPos(b,t,baseH,out){
  /* 快飞急转: 两轴不同频绕圈 + 周期性俯冲掠低再拉起 */
  var a=t*b.sp+b.ph;
  out[0]=b.cx+Math.sin(a)*b.rx+Math.sin(a*2.7+b.ph)*3.2;
  out[2]=b.cz+Math.cos(a*.83+b.ph)*b.rz+Math.cos(a*2.3)*2.6;
  var dive=Math.pow(Math.max(0,Math.sin(t*.42+b.ph*1.9)),3);
  out[1]=swallowFloorY(baseH+b.hOff+Math.sin(t*1.6+b.ph*3)*1.1-dive*Math.max(0,baseH-1.6));
  return out;
}
function updateSwallows(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=swallowLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__swallow)__buildSwallows();
  if(!__swallow)return;
  __swallowLevel+=(target-__swallowLevel)*Math.min(1,dt*.9);
  __swallow.material.opacity=__swallowLevel*.95;
  __swallow.visible=__swallowLevel>.02;
  if(!__swallow.visible)return;
  var pos=__swallow.geometry.attributes.position;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  var baseH=swallowBaseH(wx);
  var people=faunaPeople();   /* 低飞掠过头顶时斜着让开人 (A253) */
  var p0=[0,0,0],p1=[0,0,0],p2=[0,0,0];
  __swallowData.forEach(function(b,i){
    __swallowPos(b,t,baseH,p0);
    __swallowPos(b,t+.07,baseH,p1);
    __swallowPos(b,t+.14,baseH,p2);
    if(p0[1]<3.4||b.ox||b.oz||b.oy)
      fleeOffsetStep(b,p0[0],p0[2],p0[1]<3.4?people:[],2.2,2.6,1.1,dt,__faunaNear);
    if(b.ox||b.oz||b.oy){   /* 三个采样点同移, 朝向/压坡度不变 */
      p0[0]+=b.ox;p0[1]+=b.oy;p0[2]+=b.oz;
      p1[0]+=b.ox;p1[1]+=b.oy;p1[2]+=b.oz;
      p2[0]+=b.ox;p2[1]+=b.oy;p2[2]+=b.oz;
    }
    var x=p0[0],y=p0[1],z=p0[2];
    var hd=Math.atan2(p1[0]-x,p1[2]-z);
    var hd2=Math.atan2(p2[0]-p1[0],p2[2]-p1[2]);
    var turn=hd2-hd;
    while(turn>Math.PI)turn-=Math.PI*2;
    while(turn<-Math.PI)turn+=Math.PI*2;
    var bank=Math.max(-.85,Math.min(.85,-turn*7));   /* 急转压坡度 */
    var pitch=Math.max(-.6,Math.min(.6,-(p1[1]-y)*1.4));
    var fx=Math.sin(hd),fz=Math.cos(hd),rx=fz,rz=-fx;
    var cb=Math.cos(bank),sb=Math.sin(bank);
    /* 翼尖方向先绕机身轴压坡度, 再扇/滑: 滑翔时翅平展微上反 */
    var glide=Math.sin(t*.66+b.ph*2.7)>.25;
    var flap=glide?.14:Math.sin(t*23+b.ph*9)*.8;
    function wingTip(sd){
      var lx=sd*.62,ly=flap*.62;                    /* 翼展夸张到 1.24m 才看得清 */
      var wy=ly*cb-lx*sb,wx2=lx*cb+ly*sb;
      return [x+rx*wx2-fx*.1,y+wy+pitch*.1,z+rz*wx2-fz*.1];
    }
    var base=i*30*3,verts=[];
    var hx=x+fx*.24,hz=z+fz*.24,hy=y+.015;
    var tx=x-fx*.2,tz=z-fz*.2;
    /* 身体: 头/喉三角 + 白腹三角 */
    verts.push(hx,hy,hz, x+rx*.07,y,z+rz*.07, x-rx*.07,y,z-rz*.07,
               x+rx*.07,y-.02,z+rz*.07, tx,y-.01,tz, x-rx*.07,y-.02,z-rz*.07);
    /* 双翅: 后掠尖翼 */
    [-1,1].forEach(function(sd){
      var tip=wingTip(sd);
      verts.push(x+fx*.1,y,z+fz*.1, tip[0],tip[1],tip[2], x-fx*.14,y,z-fz*.14,
                 x+fx*.1,y,z+fz*.1, x-fx*.14,y,z-fz*.14,
                 x+rx*sd*.05-fx*.02,y,z+rz*sd*.05-fz*.02);
    });
    /* 剪刀尾: 两根细长尾羽向外分叉 */
    [-1,1].forEach(function(sd){
      var ex=tx-fx*.3+rx*sd*.09,ez=tz-fz*.3+rz*sd*.09;
      verts.push(tx,y,tz, ex,y+.01,ez, tx+rx*sd*.035,y,tz+rz*sd*.035);
    });
    for(var k=0;k<90;k++)pos.array[base+k]=verts[k];
  });
  pos.needsUpdate=true;
  if(!__swallowToasted&&__swallowLevel>.6&&typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __swallowToasted=true;
    toast("燕子","头顶燕子剪刀尾快飞急转——春夏才有，下雨天它们贴着地面飞。");
  }
}

/* ---- A61 雪夜雪人: 广场花坛边 + 立德楼院落各一个 ---- */
var __snowmen=null,__snowmanLv=0,__snowmanToasted=false;
function __makeSnowman(x,z,ry,sc,scarfHex,tilt){
  var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry;
  var snowM=__stdMat({color:0xf2f5f8,roughness:.92});
  function ball(r,y,sy){
    var m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),snowM);
    m.position.y=y; m.scale.y=sy; m.castShadow=true; m.receiveShadow=true;
    g.add(m); return m;
  }
  ball(.62,.5,.86); ball(.45,1.22,.92);               /* 身子两团 */
  var head=ball(.32,1.82,.95); head.rotation.z=tilt;  /* 头微微歪 */
  var coalM=mat(0x1c1e22,.9);
  [-.11,.11].forEach(function(ex){                    /* 炭眼 */
    var e=new THREE.Mesh(new THREE.SphereGeometry(.032,8,6),coalM);
    e.position.set(ex+tilt*.3,1.9,.29); g.add(e);
  });
  var nose=new THREE.Mesh(new THREE.ConeGeometry(.05,.34,10),mat(0xd86a28,.8));
  nose.rotation.x=Math.PI/2; nose.position.set(tilt*.3,1.8,.42); g.add(nose);
  [.98,1.22,1.46].forEach(function(by){               /* 炭扣子 */
    var b=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),coalM);
    b.position.set(0,by,.42-(by-1.22)*.12); g.add(b);
  });
  var scarfM=mat(scarfHex,.95);
  var ring=new THREE.Mesh(new THREE.TorusGeometry(.3,.085,10,20),scarfM);
  ring.rotation.x=Math.PI/2; ring.position.y=1.56; ring.castShadow=true; g.add(ring);
  var tail=new THREE.Mesh(new THREE.BoxGeometry(.17,.52,.05),scarfM);
  tail.position.set(.2,1.28,.36); tail.rotation.z=.14; tail.castShadow=true; g.add(tail);
  [-1,1].forEach(function(sd){                        /* 树枝胳膊 + 杈指头 */
    var arm=new THREE.Mesh(new THREE.CylinderGeometry(.022,.034,.95,7),mat(0x4a3826,1));
    arm.position.set(sd*.72,1.38,0); arm.rotation.z=sd*1.05;
    arm.castShadow=true; g.add(arm);
    [.32,.44].forEach(function(off,k){
      var fg=new THREE.Mesh(new THREE.CylinderGeometry(.01,.016,.26,6),mat(0x4a3826,1));
      fg.position.set(sd*(1.02+off*.35),1.72+k*.1,0);
      fg.rotation.z=sd*(.55+k*.5); g.add(fg);
    });
  });
  g.scale.setScalar(.001); g.visible=false;
  scene.add(g);
  var col={x1:9999,x2:9999,z1:9999,z2:9999,dynamic:true};          /* 碰撞随显隐开关, 空间网格里单独查 */
  colliders.push(col);
  return {g:g,sc:sc,x:x,z:z,col:col};
}
function updateSnowmen(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var target=snowmanTarget(snowy,wx);
  if(target>0&&!__snowmen){
    __snowmen=[
      __makeSnowman(104,-15.5,-.7,1,0xb03a30,.06),    /* 广场北花坛边, 面朝旗台 */
      __makeSnowman(57.5,-50.5,.35,.78,0x2c4a72,-.1)  /* 立德楼院落求真石西边, 小一号 */
    ];
  }
  if(!__snowmen)return;
  __snowmanLv=snowmanGrow(__snowmanLv,target,dt,wx);
  var lv=__snowmanLv;
  __snowmen.forEach(function(sm){
    var e=lv*lv*(3-2*lv);
    sm.g.visible=lv>.015;
    sm.g.scale.set(sm.sc*Math.max(.001,e),sm.sc*Math.max(.001,e*(0.82+0.18*lv)),
                   sm.sc*Math.max(.001,e));
    sm.g.rotation.z=(1-lv)*.13;                       /* 化的时候慢慢歪 */
    if(lv>.45){var r=.68*sm.sc;
      sm.col.x1=sm.x-r;sm.col.x2=sm.x+r;sm.col.z1=sm.z-r;sm.col.z2=sm.z+r;
    }else{sm.col.x1=9999;sm.col.x2=9999;sm.col.z1=9999;sm.col.z2=9999}
  });
  if(!__snowmanToasted&&lv>.85&&typeof mode!=="undefined"&&mode!=="menu"&&
     typeof player!=="undefined"&&player&&!(typeof indoor!=="undefined"&&indoor)){
    for(var i=0;i<__snowmen.length;i++){
      if(Math.hypot(player.position.x-__snowmen[i].x,
                    player.position.z-__snowmen[i].z)<14){
        __snowmanToasted=true;
        toast("雪人","不知道谁堆的，围巾胡萝卜鼻子都齐了——雪停了它会慢慢化掉。");
        break;
      }
    }
  }
}

/* ============ 活校园: 夜里/雨后/清晨 (2026-12-23 A62/A63/A64) ============
   白天和黄昏都热闹了, 三个时段还空着: 夏夜路灯下只有萤火虫
   在绿篱边, 灯头边扑虫的蝙蝠没有; 雨停了水洼彩虹都有, 绿篱
   边爬出来的蜗牛没有; 冬天清晨有霜 (A52), 春夏清晨草坪上
   的露水没有。这批补三样, 都接现有登记表与判定, 不编新地理:
   A62 夏夜蝙蝠——春末到夏 (mild/summer) 入夜后绕既有路灯灯头
       扑虫, 飞得忽左忽右带俯冲, 黄昏刚黑最忙、深夜渐少,
       雨雾雪不出, 冬天冬眠;
   A63 雨后蜗牛——地面湿润度 (02c2 __wet) 够了才从绿篱边爬
       出来, 慢慢挪、触角一探一探, 人贴太近就缩回壳里;
       地面干透自动收, 雪天不出, 大太阳晒着也少;
   A64 清晨露水——春夏秋夜里结、清晨草坪绿篱边一层细闪,
       太阳升高 (高度角过 14°) 蒸发干净; 冬天让位给霜,
       雨雪天不结。
   证据档位: 通用生活常识 (蝙蝠绕灯/雨后蜗牛/晨露), 非校园事实。 */
/*__NIGHTWET_PURE__*/
function batLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.55:0; /* 冬眠, 冷天不出 */
  if(!base)return 0;
  var duskIn=__ffRamp((2.5-sunEl)/5);               /* 天黑透了才出来 */
  var deep=.4+.6*__ffRamp((sunEl+18)/7);            /* 深夜只剩四成 */
  return base*duskIn*deep;
}
function snailLevel(wet,wx,snowy,sunEl){
  if(snowy||wx==="snow")return 0;
  var lv=__ffRamp(((wet||0)-.25)/.5);               /* 地面够湿才爬出来 */
  if(wx==="rain")lv*=.7;                            /* 雨正下着少一些, 雨后最多 */
  if(wx==="fog")lv*=.85;
  if(sunEl>38)lv*=.45;                              /* 大太阳晒着缩回去 */
  return lv;
}
function dewLevel(seasonKey,timeMin,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="snow")return 0;
  var max=seasonKey==="summer"?1:seasonKey==="mild"?.85:
          seasonKey==="cold"?.5:0;                  /* 冬天是霜 (A52), 不是露 */
  if(!max)return 0;
  var t=((timeMin%1440)+1440)%1440;
  if(t>=720&&t<1320)return 0;                       /* 白天不结露 */
  var form=t>=1320?__ffRamp((t-1320)/90):1;         /* 22:00 后慢慢结 */
  var melt=1-__ffRamp((sunEl-2)/12);                /* 太阳高过 14° 蒸发完 */
  var lv=max*form*melt;
  if(wx==="fog")lv*=.6;                             /* 雾晨露不显 */
  return lv;
}
/*__NIGHTWET_PURE_END__*/

/* ---- A62 夏夜蝙蝠: 一份几何 CPU 扇翅 (同燕子 A60 手法), 绕路灯灯头 ---- */
var __bats=null,__batData=[],__batLevel=0,__batToasted=false;
function __buildBats(){
  var spots=(typeof __lampSpots!=="undefined"&&__lampSpots.length>=8)?
    __lampSpots:[[76,0],[102,16],[122,22],[80,-52],[86,66],[110,90],[94,-52]];
  var pick=[0,3,5,11,14,19,22],N=7;
  var pos=new Float32Array(N*24*3);
  for(var j=0;j<N;j++){
    var s=spots[pick[j]%spots.length];
    __batData.push({cx:s[0],cz:s[1],ph:j*2.71,
      r:3.2+((j*37)%28)/10,sp:.9+((j*29)%20)/26,hOff:((j*41)%20)/10-.9});
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  __bats=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x272231,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  __bats.frustumCulled=false;__bats.visible=false;__bats.renderOrder=6;
  scene.add(__bats);
}
function __batPos(b,t,out){
  /* 绕灯头扑虫: 两轴不同频 + 周期性俯冲掠低再拉起, 路线不规整 */
  var a=t*b.sp+b.ph;
  out[0]=b.cx+Math.sin(a)*b.r+Math.sin(a*3.1+b.ph)*1.15;
  out[2]=b.cz+Math.cos(a*.77+b.ph)*b.r*.9+Math.cos(a*2.6)*1.0;
  var dive=Math.pow(Math.max(0,Math.sin(t*.9+b.ph*2.3)),3);
  out[1]=6.3+b.hOff+Math.sin(t*2.2+b.ph*3)*.75-dive*2.1;
  return out;
}
function updateBats(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=batLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__bats)__buildBats();
  if(!__bats)return;
  __batLevel+=(target-__batLevel)*Math.min(1,dt*.8);
  __bats.material.opacity=__batLevel*.92;
  __bats.visible=__batLevel>.02;
  if(!__bats.visible)return;
  var pos=__bats.geometry.attributes.position;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  var people=faunaPeople();   /* 俯冲掠低时斜着让开人 (A260, 同燕子 A253) */
  var p0=[0,0,0],p1=[0,0,0];
  __batData.forEach(function(b,i){
    __batPos(b,t,p0); __batPos(b,t+.06,p1);
    /* 俯冲最低约 2.56 米 (Node 600 秒轨迹实测): 站着够不着,
       跳起来头顶约 2.6 米、站绿篱台阶上就贴脸穿过去。
       低过 3.2 米认地面上的人斜让+抬升, 高飞只衰减偏移;
       两采样点同移, 朝向不变。 */
    if(p0[1]<3.2||b.ox||b.oz||b.oy)
      fleeOffsetStep(b,p0[0],p0[2],p0[1]<3.2?people:[],2.0,2.2,.9,dt,__faunaNear);
    if(b.ox||b.oz||b.oy){
      p0[0]+=b.ox;p0[1]+=b.oy;p0[2]+=b.oz;
      p1[0]+=b.ox;p1[1]+=b.oy;p1[2]+=b.oz;
    }
    var x=p0[0],y=p0[1],z=p0[2];
    var hd=Math.atan2(p1[0]-x,p1[2]-z);
    var fx=Math.sin(hd),fz=Math.cos(hd),rx=fz,rz=-fx;
    /* 扑翅一阵滑一阵: 包络慢变, 翼膜扇得比燕子急 */
    var env=.35+.65*Math.pow(Math.max(0,Math.sin(t*.85+b.ph*2.1)),2);
    var flap=Math.sin(t*34+b.ph*9)*.5*env;
    function P(lx,ly,lz){return [x+rx*lx+fx*lz,y+ly,z+rz*lx+fz*lz]}
    var verts=[];
    var head=P(0,.01,.17),tail=P(0,-.01,-.19),wl=P(-.06,0,-.02),wr=P(.06,0,-.02);
    verts.push(head[0],head[1],head[2],wr[0],wr[1],wr[2],wl[0],wl[1],wl[2],
               wl[0],wl[1],wl[2],wr[0],wr[1],wr[2],tail[0],tail[1],tail[2]);
    [-1,1].forEach(function(sd){
      var sh=P(sd*.05,.01,.05);
      var tip=P(sd*.52,flap,-.06);
      var m1=P(sd*.4,flap*.72,-.2),m2=P(sd*.24,flap*.45,-.26),rear=P(sd*.07,0,-.2);
      [tip,m1,m2,rear].reduce(function(prev,cur){
        if(prev)verts.push(sh[0],sh[1],sh[2],prev[0],prev[1],prev[2],
                           cur[0],cur[1],cur[2]);
        return cur;
      },null);
    });
    var base=i*24*3;
    for(var k=0;k<72;k++)pos.array[base+k]=verts[k];
  });
  pos.needsUpdate=true;
  if(!__batToasted&&__batLevel>.55&&typeof mode!=="undefined"&&mode!=="menu"&&
     typeof player!=="undefined"&&player&&!(typeof indoor!=="undefined"&&indoor)){
    for(var i=0;i<__batData.length;i++){
      if(Math.hypot(player.position.x-__batData[i].cx,
                    player.position.z-__batData[i].cz)<26){
        __batToasted=true;
        toast("蝙蝠","路灯底下忽左忽右的那几只——夏夜绕着灯扑虫，天一凉就冬眠了。");
        break;
      }
    }
  }
}

/* ---- A63 雨后蜗牛: 部件实例化 (身/壳/壳芯/头/双触角), 绿篱边慢慢爬 ---- */
var __snails=[],__snailParts=null,__snailMats=[],__snailOpacity=0,
    __snailToasted=false;
function __buildSnails(){
  var anchors=[];
  (window.__hedges||[]).forEach(function(h){
    if(!h||!h.getWorldPosition)return;
    var p=new THREE.Vector3(); h.getWorldPosition(p);
    if(p.y<2.5&&Math.abs(p.x)<160&&Math.abs(p.z)<160)anchors.push([p.x,p.z]);
  });
  if(anchors.length<6)anchors=[[72,-16],[112,-16],[72,32],[112,32],[-30,-44],[40,-70]];
  var stride=Math.max(1,Math.floor(anchors.length/8)),picked=[];
  for(var i=0;i<anchors.length&&picked.length<8;i+=stride)picked.push(anchors[i]);
  var N=22;
  function inst(geo,n){
    var m=__stdMat({roughness:.55,transparent:true,opacity:0});
    __snailMats.push(m);
    var im=new THREE.InstancedMesh(geo,m,n);
    im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    im.frustumCulled=false; im.visible=false; scene.add(im); return im;
  }
  var tentGeo=new THREE.CylinderGeometry(.006,.009,.085,5);
  tentGeo.translate(0,.042,0);                        /* 触角根在原点, 往上探 */
  __snailParts={
    body:inst(new THREE.SphereGeometry(1,10,7),N),
    shell:inst(new THREE.SphereGeometry(1,12,9),N),
    core:inst(new THREE.SphereGeometry(1,9,7),N),
    head:inst(new THREE.SphereGeometry(1,8,6),N),
    tentL:inst(tentGeo,N), tentR:inst(tentGeo,N)
  };
  var shellCols=[0x9a6b3f,0x7d5636,0xb0814e,0x8a5f42];
  var _c=new THREE.Color(),seed=20261263;
  function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  for(var j=0;j<N;j++){
    var a=picked[j%picked.length];
    __snails.push({
      ax:a[0],az:a[1],x:a[0]+(rnd()-.5)*4.4,z:a[1]+(rnd()-.5)*3.4,
      hd:rnd()*6.28,sp:.03+rnd()*.028,turn:(rnd()-.5)*.5,
      ph:rnd()*9,retract:0,sc:.85+rnd()*.45
    });
    var sc2=shellCols[j%shellCols.length];
    __snailParts.shell.setColorAt(j,_c.setHex(sc2));
    __snailParts.core.setColorAt(j,_c.setHex(sc2).multiplyScalar(.62));
    __snailParts.body.setColorAt(j,_c.setHex(0x8d8474));
    __snailParts.head.setColorAt(j,_c.setHex(0x9a917e));
    __snailParts.tentL.setColorAt(j,_c.setHex(0x9a917e));
    __snailParts.tentR.setColorAt(j,_c.setHex(0x9a917e));
  }
  Object.keys(__snailParts).forEach(function(k){
    if(__snailParts[k].instanceColor)__snailParts[k].instanceColor.needsUpdate=true;
  });
}
function updateSnails(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var wet=(typeof __wet!=="undefined")?__wet:0;
  var target=snailLevel(wet,wx,snowy,el);
  if(target>.01&&!__snailParts)__buildSnails();
  if(!__snailParts)return;
  __snailOpacity+=(target-__snailOpacity)*Math.min(1,dt*.9);
  var vis=__snailOpacity>.02;
  __snailMats.forEach(function(m){m.opacity=__snailOpacity});
  Object.keys(__snailParts).forEach(function(k){__snailParts[k].visible=vis});
  if(!vis)return;
  var px=999,pz=999;
  if(typeof player!=="undefined"&&player){px=player.position.x;pz=player.position.z}
  var people=faunaPeople();   /* 同学脚边也缩壳, 天上的玩家不惊 (A249) */
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  __snails.forEach(function(s,i){
    var dist=nearestPersonXZ(s.x,s.z,people,.85,__faunaNear).d;
    var shy=dist<.85?1:0;                             /* 人贴太近缩回壳里 */
    s.retract+=(shy-s.retract)*Math.min(1,dt*3.2);
    if(s.retract<.6){
      s.hd+=Math.sin(t*.13+s.ph)*s.turn*dt;           /* 慢慢改向, 不走直线 */
      var dx=s.x-s.ax,dz=s.z-s.az;
      if(dx*dx+dz*dz>11)s.hd=Math.atan2(-dx,-dz)+Math.sin(s.ph)*.6; /* 别爬太远 */
      var mv=s.sp*(1-s.retract)*dt;
      s.x+=Math.sin(s.hd)*mv; s.z+=Math.cos(s.hd)*mv;
    }
    var out=1-s.retract*.82;                          /* 头和触角缩进的程度 */
    var bob=Math.sin(t*2.4+s.ph*5)*.004*(1-s.retract);
    var k=s.sc;
    __sparE.set(0,s.hd,0,"YXZ"); __sparQ.setFromEuler(__sparE);
    __sparV.set(s.x,.028*k+bob,s.z); __sparS.set(1,1,1);
    var base=new THREE.Matrix4().compose(__sparV,__sparQ,__sparS);
    __sparSet(__snailParts.body,i,base,0,0,0,0,0,0,.05*k,.03*k,.115*k);
    __sparSet(__snailParts.shell,i,base,0,.085*k,-.035*k,0,0,0,.082*k,.088*k,.082*k);
    __sparSet(__snailParts.core,i,base,.045*k,.1*k,-.04*k,0,0,0,.042*k,.045*k,.042*k);
    __sparSet(__snailParts.head,i,base,0,.035*k,.1*k*out,0,0,0,
              .032*k*out,.03*k*out,.04*k*out);
    var sway=Math.sin(t*1.7+s.ph*7)*.16;              /* 触角一探一探 */
    __sparSet(__snailParts.tentL,i,base,-.02*k,.055*k,.115*k*out,
              -.5+sway,0,.22,k*out,k*out,k*out);
    __sparSet(__snailParts.tentR,i,base,.02*k,.055*k,.115*k*out,
              -.5-sway,0,-.22,k*out,k*out,k*out);
  });
  Object.keys(__snailParts).forEach(function(k2){
    __snailParts[k2].instanceMatrix.needsUpdate=true});
  if(!__snailToasted&&__snailOpacity>.5&&typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    for(var i=0;i<__snails.length;i++){
      if(Math.hypot(px-__snails[i].x,pz-__snails[i].z)<9){
        __snailToasted=true;
        toast("蜗牛","雨后绿篱边爬出来一排蜗牛，触角一探一探的——脚下留神，别踩着。");
        break;
      }
    }
  }
}

/* ---- A64 清晨露水: 一份 Points 细闪 (同萤火虫 A51 手法), 落绿篱/树冠下 ---- */
var __dew=null,__dewToasted=false;
function __buildDew(){
  var spots=[];
  (typeof __treeCrowns!=="undefined"?__treeCrowns:[]).forEach(function(tc){
    spots.push([tc.x,tc.z,Math.max(2,tc.r)]);
  });
  (window.__hedges||[]).forEach(function(h){
    if(!h||!h.getWorldPosition)return;
    var p=new THREE.Vector3(); h.getWorldPosition(p);
    if(p.y<2.5&&Math.abs(p.x)<175&&Math.abs(p.z)<175)spots.push([p.x,p.z,2.4]);
  });
  if(spots.length<8)spots=[[72,-20,4],[112,36,4],[92,8,5],[-30,-44,5],
                           [40,-70,5],[-70,40,5],[0,60,5],[130,8,4]];
  var stride=Math.max(1,Math.floor(spots.length/44)),picked=[];
  for(var i=0;i<spots.length&&picked.length<44;i+=stride)picked.push(spots[i]);
  var sd=20261264; function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  var N=picked.length*6;
  var pos=new Float32Array(N*3),size=new Float32Array(N),alpha=new Float32Array(N);
  var drops=[];
  for(var j=0;j<N;j++){
    var a=picked[j%picked.length];
    drops.push({x:a[0]+(R()-.5)*a[2]*1.7,z:a[1]+(R()-.5)*a[2]*1.7,
      y:.1+R()*.5,ph:R()*6.28,sp:1.1+R()*1.6});
  }
  var geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.BufferAttribute(pos,3));
  geo.setAttribute("aSize",new THREE.BufferAttribute(size,1));
  geo.setAttribute("aAlpha",new THREE.BufferAttribute(alpha,1));
  var tex=canvasTex(64,64,function(c){
    var gr=c.createRadialGradient(32,32,1,32,32,30);
    gr.addColorStop(0,"rgba(255,255,255,1)");
    gr.addColorStop(.35,"rgba(214,232,244,.7)");
    gr.addColorStop(1,"rgba(200,222,240,0)");
    c.fillStyle=gr;c.fillRect(0,0,64,64)});
  var matD=new THREE.ShaderMaterial({
    uniforms:{uTex:{value:tex},uColor:{value:new THREE.Color(0xe4f0f8)}},
    vertexShader:"attribute float aSize; attribute float aAlpha; varying float vA;"+
      "void main(){vA=aAlpha; vec4 mv=modelViewMatrix*vec4(position,1.0);"+
      "gl_PointSize=aSize*(240.0/max(1.0,-mv.z)); gl_Position=projectionMatrix*mv;}",
    fragmentShader:"uniform sampler2D uTex; uniform vec3 uColor; varying float vA;"+
      "void main(){vec4 t=texture2D(uTex,gl_PointCoord);"+
      "gl_FragColor=vec4(uColor,t.a*vA); if(gl_FragColor.a<.004)discard;}",
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});
  var pts=new THREE.Points(geo,matD);
  pts.frustumCulled=false; pts.renderOrder=7; pts.visible=false;
  scene.add(pts);
  __dew={pts:pts,drops:drops,pos:pos,size:size,alpha:alpha,level:0,anchors:picked};
}
function updateDew(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var tMin=(typeof timeMin!=="undefined")?timeMin:720;
  var target=dewLevel(window.__clothSeason||"mild",tMin,el,wx,snowy);
  if(target>.01&&!__dew)__buildDew();
  var d=__dew; if(!d)return;
  d.level+=(target-d.level)*Math.min(1,dt*.6);
  d.pts.visible=d.level>.02;
  if(!d.pts.visible)return;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  d.drops.forEach(function(dr,i){
    d.pos[i*3]=dr.x; d.pos[i*3+1]=dr.y; d.pos[i*3+2]=dr.z;
    var tw=Math.pow(Math.max(0,Math.sin(t*dr.sp+dr.ph*3.7)),6); /* 细闪, 不是常亮 */
    d.alpha[i]=d.level*(.1+.75*tw);
    d.size[i]=.16+.2*tw;
  });
  d.pts.geometry.attributes.position.needsUpdate=true;
  d.pts.geometry.attributes.aSize.needsUpdate=true;
  d.pts.geometry.attributes.aAlpha.needsUpdate=true;
  if(!__dewToasted&&d.level>.5&&el>-2&&typeof mode!=="undefined"&&mode!=="menu"&&
     typeof player!=="undefined"&&player&&!(typeof indoor!=="undefined"&&indoor)){
    for(var i=0;i<d.anchors.length;i++){
      if(Math.hypot(player.position.x-d.anchors[i][0],
                    player.position.z-d.anchors[i][1])<22){
        __dewToasted=true;
        toast("露水","清晨草坪绿篱边一层露水细闪——太阳升高就蒸发没了，冬天这儿结的是霜。");
        break;
      }
    }
  }
}

/* ============ 活校园: 滴水与反光 (2026-12-23 A65/A66/A67) ============
   雨停了水洼彩虹蜗牛都有, 但屋檐是干的——真下过雨的校园,
   雨停后檐口还滴十来分钟; 夏天宿舍南面一排空调外机
   (A27 照片确证) 底下该有滴水和湿斑, 现在是干的; 清晨
   傍晚太阳贴地平线, 朝东/朝西的窗玻璃该晃一下眼, 现在
   一天到晚一个色。这批补三样, 位置全取既有参数表
   (06a 深度层同一张: 教学楼 cz/宿舍五栋/实验楼/两馆/食堂
   檐口线, 宿舍南面空调逐间坐标, 西山墙小方窗/行政楼东面/
   实验楼东翼/两馆东面窗洞), 不编新地理:
   A65 屋檐滴水——下雨时檐口成线往下滴, 雨停后按地面
       湿润度 (__wet) 续滴、地面干透才停; 风把水线吹斜;
   A66 空调滴水——只夏天 (春末 mild 少量), 宿舍南面外机
       底下水珠长大、掉下去, 地面留一小块湿斑; 下雨时
       被雨盖住不出, 夜里宿舍开空调照样滴;
   A67 晨昏玻璃反光——太阳高度角贴地平线时, 朝向对准
       太阳的窗面 (清晨东立面/傍晚教学楼西山墙) 泛一层
       暖光, 太阳升高或落下就收; 雨雾雪不出。
   证据档位: 通用生活常识 (檐口滴水/空调冷凝水/玻璃反光),
   非校园事实; 檐口与窗位为既有确证参数。 */
/*__DRIPGLINT_PURE__*/
/* 滴水砸头 (A264): 屋檐/空调/冰凌滴水以前整段穿人,
   站楼底下水线从头顶穿到脚边、地面溅开。现在落到头顶
   高度时脚下 .3 米内有人就溅在头上收掉。people 是
   faunaPeople 名单 (地面上的人, 天上楼顶不算)。 */
function dripHeadHit(x,z,people){
  if(!people)return false;
  for(var i=0;i<people.length;i++){
    var q=people[i]; if(!q)continue;
    var dx=x-q.x,dz=z-q.z;
    if(dx*dx+dz*dz<.3*.3)return true;
  }
  return false;
}
function eaveDripLevel(wx,snowy,wet){
  if(snowy||wx==="snow")return 0;                   /* 雪天檐口冻着 */
  if(wx==="rain")return 1;                          /* 雨正下着成线滴 */
  return __ffRamp(((wet||0)-.3)/.5)*.8;             /* 雨停续滴, 地面干透停 */
}
function acDripLevel(seasonKey,wx,snowy,timeMin){
  if(snowy||wx==="rain"||wx==="snow"||wx==="fog")return 0; /* 雨里看不见 */
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.3:0; /* 冬天不开冷气 */
  if(!base)return 0;
  var t=((timeMin%1440)+1440)%1440;
  var day=(t>=660&&t<960)?1:                        /* 午间最热, 全开 */
          (t>=1140&&t<1380)?.85:                    /* 晚自习后回宿舍开 */
          (t>=1380||t<360)?.5:.65;                  /* 深夜减半, 上午渐起 */
  return base*day;
}
function glassGlintLevel(sunEl,azDeg,faceAzDeg,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var band=__ffRamp((sunEl+1.5)/3)*(1-__ffRamp((sunEl-6)/5)); /* 贴地平线那阵 */
  if(band<=0)return 0;
  var d=(azDeg-faceAzDeg)*Math.PI/180;
  return band*__ffRamp((Math.cos(d)-.45)/.5);       /* 窗面朝向对准太阳才亮 */
}
/* 棚檐滴水 (A325): 屋檐滴水以前只认写死的教学楼/宿舍/两馆/
   食堂檐口线——车棚、入口雨棚、行政楼大雨棚、校门牌坊、
   浴室和行政楼西侧附楼的低檐一滴不滴, 躲雨站在棚边,
   棚沿干干净净, 雨停了也不滴。现在从遮蔽表 (A300 同源
   登记) 派生低檐 (顶 2.5–10.5 米) 的四边滴水段: 沿边
   切 ≤3 米小段, 贴墙那段 (往外探 .35 米探进更高的楼)
   不滴, 压在更高屋顶底下的段不滴, 滴下去正落到更低
   棚顶上的段也不滴 (附楼南檐压着自家雨棚、牌坊主顶
   压着翼顶), 其余段照常成线滴。 */
function shelterDripSegments(list){
  var segs=[];
  function inside(x,z,s){return x>s.x1&&x<s.x2&&z>s.z1&&z<s.z2}
  for(var i=0;i<list.length;i++){var s=list[i];
    if(s.top<2.5||s.top>10.5)continue;
    var edges=[[s.x1,s.z1,s.x2,s.z1,0,-1],[s.x1,s.z2,s.x2,s.z2,0,1],
               [s.x1,s.z1,s.x1,s.z2,-1,0],[s.x2,s.z1,s.x2,s.z2,1,0]];
    for(var e=0;e<4;e++){var ed=edges[e];
      var len=Math.hypot(ed[2]-ed[0],ed[3]-ed[1]);
      var n=Math.max(1,Math.ceil(len/3));
      for(var k=0;k<n;k++){
        var t0=k/n,t1=(k+1)/n,tm=(t0+t1)/2;
        var mx=ed[0]+(ed[2]-ed[0])*tm,mz=ed[1]+(ed[3]-ed[1])*tm;
        var blocked=false;
        for(var j=0;j<list.length;j++){if(j===i)continue;var o=list[j];
          if(o.top>s.top+1&&(inside(mx,mz,o)||
             inside(mx+ed[4]*.35,mz+ed[5]*.35,o))){blocked=true;break}
          if(o.top<s.top-1&&o.top>1.5&&inside(mx,mz,o)){blocked=true;break}
        }
        if(!blocked)segs.push({
          x1:ed[0]+(ed[2]-ed[0])*t0,z1:ed[1]+(ed[3]-ed[1])*t0,
          x2:ed[0]+(ed[2]-ed[0])*t1,z2:ed[1]+(ed[3]-ed[1])*t1,y:s.top});
      }
    }
  }
  return segs;
}
/* 棚顶积雪 (A327): 雪夜屋顶绿篱车顶都白了 (A324), 七处
   车棚的青绿斜顶、入口雨棚、两馆和行政楼大雨棚顶却
   光秃秃。从遮蔽表派生雪盖: 只认窄棚 (短边 ≤6.6 米,
   附楼/牌坊整顶不算棚)、顶 ≤6 米、校门石房不算;
   车棚顶是 .1 弧度斜顶, 雪盖同坡度贴上去, 雨棚平顶
   雪盖贴顶面。 */
function canopySnowSlabs(list){
  var slabs=[];
  for(var i=0;i<list.length;i++){var s=list[i];
    var w=s.x2-s.x1,d=s.z2-s.z1;
    if(s.top<2.5||s.top>6||Math.min(w,d)>6.6||s.x1>128)continue;
    var slope=Math.abs(s.top-2.9)<.01?.1:0;   /* 车棚斜顶同建模坡度 */
    slabs.push({x:(s.x1+s.x2)/2,z:(s.z1+s.z2)/2,w:w-.3,d:d-.3,
      y:s.top+(slope?-.03:.015),slope:slope});
  }
  return slabs;
}
/* 檐口滴水声 (A328): 雨停后檐口续滴以前只有画面, 站棚边
   听不见一滴一滴。正在下雨时被雨声盖住不出, 14 米外
   听不见, 近处按距离衰减 (峰值同脚步声一档偏轻)。 */
function dripPlinkGain(dist,wx){
  if(wx==="rain"||dist>=14)return 0;
  var t=1-dist/14; return .045*t*t;
}
/*__DRIPGLINT_PURE_END__*/

/* ---- A65 屋檐滴水: 一份 InstancedMesh 水线, 沿既有檐口线落 ---- */
var __eaveDrops=null,__eaveData=[],__eaveLevel=0,__eaveToasted=false;
function __buildEaveDrips(){
  var lines=[];                                     /* [x0,z0,x1,z1,y] 檐口线 */
  [-72,-104,-136].forEach(function(cz){             /* 三栋教学楼南北檐 */
    lines.push([-3,cz+7.2,59,cz+7.2,18.6],[-3,cz-7.2,59,cz-7.2,18.6]);
  });
  [-104,-136].forEach(function(cz){                 /* 实验楼南北两栋 */
    lines.push([72,cz+7.2,116,cz+7.2,18.6],[72,cz-7.2,116,cz-7.2,18.6]);
  });
  [[26,82,56],[26,118,56],[92,118,50],[92,152,56],[-36,118,52]]
  .forEach(function(dm){                            /* 五栋宿舍天沟 (06a 同表) */
    lines.push([dm[0]-dm[2]/2,dm[1]+7.9,dm[0]+dm[2]/2,dm[1]+7.9,19.6],
               [dm[0]-dm[2]/2,dm[1]-7.9,dm[0]+dm[2]/2,dm[1]-7.9,19.6]);
  });
  lines.push([76,-52.7,120,-52.7,12.2],[76,-87.3,120,-87.3,12.2]); /* 艺术馆 */
  lines.push([77,94.3,119,94.3,12.2],[77,61.7,119,61.7,12.2]);     /* 体育馆 */
  lines.push([-98,98.3,-64,98.3,13.4],[-98,61.7,-64,61.7,13.4],     /* 食堂四檐 */
             [-62.7,63,-62.7,97,13.4],[-99.3,63,-99.3,97,13.4]);
  var N=260,sd=20261265;
  function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var L=lines[j%lines.length],u=R();
    var ax=L[0]+(L[2]-L[0])*u,az=L[1]+(L[3]-L[1])*u;
    __eaveData.push({x:ax,z:az,x0:ax,z0:az,top:L[4],
      y:R()*L[4],v:2+R()*5,th:R(),wait:R()*1.6});
  }
  /* 棚檐滴水 (A325): 车棚/雨棚/牌坊/浴室/附楼低檐从遮蔽表
     派生滴水段, 密度同楼檐一把尺 (约 5 米一滴水线),
     贴墙段与压着低棚的段纯函数里已剔。 */
  if(typeof shelters!=="undefined")
    shelterDripSegments(shelters).forEach(function(sg){
      var len=Math.hypot(sg.x2-sg.x1,sg.z2-sg.z1);
      var n=Math.max(1,Math.round(len/5));
      for(var q=0;q<n;q++){
        var uu=R(),bx=sg.x1+(sg.x2-sg.x1)*uu,bz=sg.z1+(sg.z2-sg.z1)*uu;
        __eaveData.push({x:bx,z:bz,x0:bx,z0:bz,top:sg.y,
          y:R()*sg.y,v:2+R()*5,th:R(),wait:R()*1.6});
      }
    });
  __eaveDrops=new THREE.InstancedMesh(
    new THREE.BoxGeometry(.028,1,.028),
    new THREE.MeshBasicMaterial({color:0xcfe0ec,transparent:true,
      opacity:.55,depthWrite:false}),__eaveData.length);
  __eaveDrops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  __eaveDrops.frustumCulled=false;__eaveDrops.visible=false;
  __eaveDrops.renderOrder=6;scene.add(__eaveDrops);
}
var __dripM=new THREE.Matrix4(),__dripQ=new THREE.Quaternion(),
    __dripE=new THREE.Euler(),__dripV=new THREE.Vector3(),
    __dripS=new THREE.Vector3();
var __canopySnowBuilt=false,__dripPlinkAt=0;
function __buildCanopySnow(){                    /* 棚顶积雪 (A327) */
  if(__canopySnowBuilt||typeof shelters==="undefined")return;
  __canopySnowBuilt=true;
  var snowM=__stdMat({color:0xe9edf2,roughness:.95});
  canopySnowSlabs(shelters).forEach(function(s){
    var cap=box(s.w,.08,s.d,snowM,s.x,s.y,s.z,snowCover);
    if(s.slope)cap.rotation.x=s.slope;           /* 车棚雪盖同斜顶坡度 */
    cap.castShadow=false;
  });
}
var __outdoorSnowBuilt=false;
function __buildOutdoorSnow(){                   /* 露天家具雪盖 (A329) */
  if(__outdoorSnowBuilt||typeof snowSlabs==="undefined")return;
  __outdoorSnowBuilt=true;
  var ok=snowSlabs.filter(function(s){
    return typeof shelters==="undefined"||snowSlabOk(s,shelters)});
  if(!ok.length)return;
  /* 一百多片雪盖一份实例化, 雪夜不白加一百多个 draw */
  var im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),
    __stdMat({color:0xe9edf2,roughness:.95}),ok.length);
  var m4=new THREE.Matrix4(),q=new THREE.Quaternion(),
      e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  ok.forEach(function(s,i){
    e.set(s.tx,s.ry,0,"YXZ"); q.setFromEuler(e);
    m4.compose(v.set(s.x,s.y+.035,s.z),q,sc.set(s.w,.07,s.d));
    im.setMatrixAt(i,m4);
  });
  im.castShadow=false; im.receiveShadow=true;
  if(typeof __freeze==="function")__freeze(im);
  snowCover.add(im);
}
function updateEaveDrips(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  if(snowy){__buildCanopySnow();__buildOutdoorSnow()}  /* 雪夜棚顶/家具先积上雪 */
  var wet=(typeof __wet!=="undefined")?__wet:0;
  var target=eaveDripLevel(wx,snowy,wet);
  if(target>.01&&!__eaveDrops)__buildEaveDrips();
  if(!__eaveDrops)return;
  __eaveLevel+=(target-__eaveLevel)*Math.min(1,dt*1.4);
  __eaveDrops.visible=__eaveLevel>.02;
  if(!__eaveDrops.visible)return;
  var wind=window.__windNow||.3;                    /* 全校风场把水线吹斜 (A36) */
  __dripE.set(wind*.16,0,-wind*.3);__dripQ.setFromEuler(__dripE);
  var _dripPeople=(typeof faunaPeople==="function")?faunaPeople():null;
  __eaveData.forEach(function(d,i){
    var on=d.th<__eaveLevel;
    if(on){
      if(d.wait>0)d.wait-=dt;
      else{
        d.v=Math.min(10.5,d.v+9.8*dt);d.y-=d.v*dt;
        d.x+=wind*dt*1.15;d.z+=wind*dt*.42;
        /* 水线下端落到头顶高度、脚下有人: 溅头上收掉 (A264) */
        var _hitHead=d.y-(.32+d.v*.055)/2<1.85&&d.y>.12&&
          dripHeadHit(d.x,d.z,_dripPeople);
        if(d.y<.12&&!_hitHead&&wx!=="rain"&&
           typeof player!=="undefined"&&player.position.y<3&&
           !(typeof indoor!=="undefined"&&indoor)){
          /* 檐口滴水落地起圈 (A326): 雨停续滴以前落到地面
             就消失, 停着的车滴水都起圈 (A321) 檐口反而不起。
             落点认台面 (雨棚檐下是台阶), 落车顶不起圈,
             只给玩家 55 米内的滴起 (同 A317)。 */
          var _ddx=d.x-player.position.x,_ddz=d.z-player.position.z;
          var _dist=Math.hypot(_ddx,_ddz);
          if(_dist<55&&typeof spawnRipple==="function"){
            var _sf=(typeof surfaceTopAt==="function")?
              surfaceTopAt(d.x,d.z):null;
            if(!(_sf&&_sf.car))
              spawnRipple(d.x,Math.max(.06,(_sf?_sf.y:0)+.06),d.z,
                .09+d.th*.1,.85);
          }
          /* 近处滴水声 (A328): 14 米内一滴一滴, 限速+抽样
             不连成一片, 声像按相对玩家朝向的左右偏。 */
          var _gain=dripPlinkGain(_dist,wx),_now=performance.now();
          if(_gain>0&&_now-__dripPlinkAt>110&&Math.random()<.4&&
             typeof dripPlink==="function"){
            __dripPlinkAt=_now;
            var _pan=Math.max(-.8,Math.min(.8,
              (_ddx*Math.cos(player.rotation.y)-
               _ddz*Math.sin(player.rotation.y))/14));
            dripPlink(_gain,_pan);
          }
        }
        if(d.y<.12||_hitHead){d.y=d.top;d.v=.4;d.wait=.25+d.th*1.5;
          d.x=d.x0;d.z=d.z0} /* 回到檐口原位 (锚点存死, 砸头提前收也不漂) */
      }
    }
    var len=on&&d.wait<=0?.32+d.v*.055:0;
    __dripM.compose(__dripV.set(d.x,d.y,d.z),__dripQ,
      __dripS.set(1,len,1));
    __eaveDrops.setMatrixAt(i,__dripM);
  });
  __eaveDrops.instanceMatrix.needsUpdate=true;
  if(!__eaveToasted&&wx!=="rain"&&__eaveLevel>.3&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __eaveToasted=true;
    toast("屋檐滴水","雨停了檐口还滴着，教学楼宿舍楼底下、车棚雨棚边走路留神头顶——地面干透它才停。");
  }
}

/* ---- A66 空调滴水: 水珠实例化 + 地面湿斑, 宿舍南面外机下 ---- */
var __acDrops=null,__acSpots=null,__acData=[],__acLevel=0,__acToasted=false;
function __buildAcDrips(){
  var anchors=[];
  [[26,82,56],[26,118,56],[92,118,50],[92,152,56],[-36,118,52]]
  .forEach(function(dm){                            /* 与 06a 南面空调同坐标 */
    var cx=dm[0],cz=dm[1],w=dm[2],zS=cz+7.25;
    var n=Math.round(w/3.73),bw=w/n;
    for(var fj=1;fj<6;fj++)for(var c=0;c<n;c++){
      if((fj+c)%3===1)continue;
      anchors.push([cx-w/2+c*bw+bw/2+.75,fj*3.3+.16,zS+.58]);
    }
  });
  [-72,-104,-136].forEach(function(cz){             /* 教学楼西山墙窗下空调 */
    for(var fi=1;fi<5;fi++)[-4.3,0,4.3].forEach(function(zo,idx){
      if((fi*3+idx)%2===0)anchors.push([-4.72,fi*3.7+.45,cz+zo+.95]);
    });
  });
  var stride=Math.max(1,Math.floor(anchors.length/88)),picked=[];
  for(var i=0;i<anchors.length&&picked.length<88;i+=stride)
    picked.push(anchors[i]);
  var sd=20261266;
  function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  picked.forEach(function(a){
    __acData.push({x:a[0],top:a[1],z:a[2],y:a[1],v:0,
      ph:R()*4.2,period:2.6+R()*3.4,th:R()});
  });
  var N=picked.length;
  __acDrops=new THREE.InstancedMesh(new THREE.SphereGeometry(1,7,6),
    new THREE.MeshBasicMaterial({color:0xd8e8f2,transparent:true,
      opacity:.8,depthWrite:false}),N);
  __acDrops.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  __acDrops.frustumCulled=false;__acDrops.visible=false;
  __acDrops.renderOrder=6;scene.add(__acDrops);
  var disc=new THREE.CircleGeometry(1,14);disc.rotateX(-Math.PI/2);
  __acSpots=new THREE.InstancedMesh(disc,
    new THREE.MeshBasicMaterial({color:0x2c3844,transparent:true,
      opacity:0,depthWrite:false,polygonOffset:true,
      polygonOffsetFactor:-1}),N);
  __acSpots.frustumCulled=false;__acSpots.visible=false;
  __acSpots.renderOrder=1;scene.add(__acSpots);
  __acData.forEach(function(d,i){                   /* 湿斑只摆一次 */
    __dripM.compose(__dripV.set(d.x,.1,d.z),
      __dripQ.identity(),__dripS.set(.34+d.th*.3,1,.3+d.th*.24));
    __acSpots.setMatrixAt(i,__dripM);
  });
  __acSpots.instanceMatrix.needsUpdate=true;
}
function updateAcDrips(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var tMin=(typeof timeMin!=="undefined")?timeMin:720;
  var target=acDripLevel(window.__clothSeason||"mild",wx,snowy,tMin);
  if(target>.01&&!__acDrops)__buildAcDrips();
  if(!__acDrops)return;
  __acLevel+=(target-__acLevel)*Math.min(1,dt*.9);
  var vis=__acLevel>.02;
  __acDrops.visible=vis;__acSpots.visible=vis;
  if(!vis)return;
  __acSpots.material.opacity=__acLevel*.34;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  var _acPeople=(typeof faunaPeople==="function")?faunaPeople():null;
  __acData.forEach(function(d,i){
    var on=d.th<__acLevel,sc=0,y=d.top;
    if(on){
      var cyc=((t+d.ph)%d.period)/d.period;
      if(cyc<.72){                                  /* 水珠在外机底下慢慢长大 */
        sc=.016+.03*(cyc/.72);y=d.top-sc;
      }else{                                        /* 掉下去, 越掉越长 */
        var ft=(cyc-.72)*d.period;
        y=d.top-4.9*ft*ft;
        sc=y>.1?.042:0;
        /* 掉到头顶高度脚下有人: 溅头上, 不穿身 (A264) */
        if(y<1.85&&dripHeadHit(d.x,d.z,_acPeople))sc=0;
        if(y<.1)y=.1;
      }
    }
    __dripM.compose(__dripV.set(d.x,y,d.z),__dripQ.identity(),
      __dripS.set(sc,sc*1.5,sc));
    __acDrops.setMatrixAt(i,__dripM);
  });
  __acDrops.instanceMatrix.needsUpdate=true;
  if(!__acToasted&&__acLevel>.55&&typeof mode!=="undefined"&&mode!=="menu"&&
     typeof player!=="undefined"&&player&&
     !(typeof indoor!=="undefined"&&indoor)){
    for(var i=0;i<__acData.length;i++){
      if(Math.hypot(player.position.x-__acData[i].x,
                    player.position.z-__acData[i].z)<20){
        __acToasted=true;
        toast("空调滴水","宿舍南面一排外机底下滴着冷凝水，地面一块块湿斑——夏天午间最密，夜里回宿舍也开着。");
        break;
      }
    }
  }
}

/* ---- A67 晨昏玻璃反光: 一份 InstancedMesh 平面 + instanceColor ---- */
var __glint=null,__glintData=[],__glintToasted=false,__glintLast=-1;
function __buildGlint(){
  var panes=[];                                     /* [x,y,z,rotY,w,h,faceAz] */
  [-72,-104,-136].forEach(function(cz){             /* 教学楼西山墙小方窗 */
    for(var fi=0;fi<5;fi++)[-4.3,0,4.3].forEach(function(zo){
      panes.push([-4.27,fi*3.7+1.95,cz+zo,-Math.PI/2,1.12,1.42,270]);
    });
  });
  for(var fi2=0;fi2<9;fi2++)for(var c=0;c<8;c++){    /* 行政楼东面窗阵 */
    var u=-15+c*3.75+1.875;
    if(fi2===0&&Math.abs(u)<4.4)continue;
    panes.push([59.17,fi2*3.9+1.89,8+u+.28,Math.PI/2,1.7,1.94,90]);
  }
  for(var fi3=0;fi3<5;fi3++)[-18,-12,-6,0,6,12,18].forEach(function(u2){
    panes.push([117.31,fi3*3.7+1.88,-120+u2,Math.PI/2,3.3,1.84,90]);
  });                                               /* 实验楼东翼整排窗 */
  [[98,-70,46,34],[98,78,44,32]].forEach(function(hm){ /* 两馆东面窄高窗 */
    var n=Math.max(3,Math.round(hm[3]/5.6)),bw=hm[3]/n;
    for(var c2=0;c2<n;c2++){
      var u3=-hm[3]/2+c2*bw+bw/2;
      [-1.05,1.05].forEach(function(off){
        panes.push([hm[0]+hm[2]/2+.17,5.55,hm[1]+u3+off,
          Math.PI/2,1.04,6.9,90]);
      });
    }
  });
  var sd=20261267;
  function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  __glint=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,
      opacity:.82,depthWrite:false,blending:THREE.AdditiveBlending,
      side:THREE.DoubleSide}),panes.length);
  __glint.frustumCulled=false;__glint.visible=false;
  __glint.renderOrder=5;scene.add(__glint);
  var _c=new THREE.Color(0,0,0);
  panes.forEach(function(p,i){
    __dripE.set(0,p[3],0);__dripQ.setFromEuler(__dripE);
    __dripM.compose(__dripV.set(p[0],p[1],p[2]),__dripQ,
      __dripS.set(p[4],p[5],1));
    __glint.setMatrixAt(i,__dripM);
    __glint.setColorAt(i,_c);
    __glintData.push({faceAz:p[6],seed:.55+R()*.45,ph:R()*6.28});
  });
  __glint.instanceMatrix.needsUpdate=true;
  if(__glint.instanceColor)__glint.instanceColor.needsUpdate=true;
}
function updateGlassGlint(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var az=(window.__sunAz==null?180:window.__sunAz);
  var lvW=glassGlintLevel(el,az,270,wx,snowy);
  var lvE=glassGlintLevel(el,az,90,wx,snowy);
  var peak=Math.max(lvW,lvE);
  if(peak>.01&&!__glint)__buildGlint();
  if(!__glint)return;
  __glint.visible=peak>.015;
  if(!__glint.visible){__glintLast=0;return}
  if(Math.abs(peak-__glintLast)<.004)return;        /* 没变化不重写颜色 */
  __glintLast=peak;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  var warm=az<180?new THREE.Color(0xffd9a0):new THREE.Color(0xff9a4d);
  var _c=new THREE.Color();
  __glintData.forEach(function(d,i){
    var lv=d.faceAz===270?lvW:lvE;
    var flick=.88+.12*Math.sin(t*1.3+d.ph);         /* 玻璃不平, 微微晃 */
    _c.copy(warm).multiplyScalar(lv*d.seed*flick*.62);
    __glint.setColorAt(i,_c);
  });
  if(__glint.instanceColor)__glint.instanceColor.needsUpdate=true;
  if(!__glintToasted&&peak>.5&&typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __glintToasted=true;
    toast("玻璃反光",az<180?
      "清晨太阳贴着地平线，行政楼和实验楼东面的窗玻璃晃着一层金光——太阳升高就没了。":
      "傍晚太阳落到西边，教学楼西山墙一排小方窗泛着暖光——天黑透就收了。");
  }
}

/* ============ 活校园: 秋雁/冰凌/蜜蜂 (2026-12-23 A68/A69/A70) ============
   四季的天上地下都热闹了, 还缺三样对季的: 秋天落叶积了
   (A38) 头顶没有南飞的大雁; 冬天檐口下雪天冻着不滴水
   (A65), 该挂的冰凌没有; 春夏花坛有蝴蝶 (A42), 采蜜的
   蜜蜂没有。这批补三样, 都接现有季节判定与登记表, 不编
   新地理:
   A68 秋日大雁——初秋/深秋 (落叶量高且花坛还没收) 白天,
       一队大雁排成人字从北往南高空过校园, 隔一阵一队,
       飞到头顶能听见远远的雁鸣; 雨雾雪不出, 入夜收;
   A69 冬日冰凌——冬天 (冷季少量) 教学楼/宿舍/两馆檐口
       (A65 同一张檐口线) 挂一排冰凌, 夜里长、正午太阳
       高了化短一截, 下雨化掉; 春夏秋不挂;
   A70 春夏蜜蜂——花坛花开的季节 (与蝴蝶同一判定) 白天,
       蜜蜂绕花坛 (蝴蝶同一组锚点) 悬停采蜜、冷不丁窜
       到下一朵, 雨雾雪不出, 黄昏减半。
   证据档位: 通用生活常识 (大雁南飞/檐口冰凌/蜜蜂采蜜),
   非校园事实; 檐口与花坛为既有确证参数。 */
/*__AUTUMNWINTER_PURE__*/
function gooseSeason(look){ /* 初秋/深秋: 落叶量高且花坛还没收 (初冬花收了) */
  if(!look)return 0;
  return (look.fall>=.4&&look.flowers>.5)?1:0;
}
function gooseActive(look,sunEl,wx,snowy){
  if(!gooseSeason(look)||snowy)return 0;
  if(wx==="rain"||wx==="fog"||wx==="snow")return 0;  /* 坏天气雁队不飞 */
  return __ffRamp((sunEl+2)/5);                      /* 白天飞, 入夜收 */
}
function gooseSlot(i){ /* 人字队形: 领头 0 号, 其余左右两列往后排 */
  if(i<=0)return [0,0];
  var rank=Math.ceil(i/2),side=(i%2===1)?-1:1;
  return [side*rank*2.6,rank*3.4];                   /* [横向偏移, 落后距离] */
}
function icicleLevel(seasonKey,wx,snowy,sunEl){
  var base=seasonKey==="winter"?1:seasonKey==="cold"?.45:0;
  if(!base)return 0;                                 /* 春夏秋檐口不挂冰 */
  if(wx==="rain")return 0;                           /* 暖雨把冰凌化掉 */
  var melt=1-.65*__ffRamp((sunEl-14)/12);            /* 正午太阳高了化短一截 */
  return base*melt;
}
function beeLevel(look,sunEl,wx,snowy){
  if(!look||snowy)return 0;
  if(!(look.flowers>.5&&look.fall<.3))return 0;      /* 与蝴蝶同一判定 (A42) */
  if(wx==="rain"||wx==="fog"||wx==="snow")return 0;
  return __ffRamp((sunEl-2)/5)*(wx==="dusk"?.5:1);   /* 白天采蜜, 黄昏减半 */
}
/*__AUTUMNWINTER_PURE_END__*/

/* ---- A68 秋日大雁: 一份几何 CPU 扇翅 (同燕子 A60 手法), 人字队形南飞 ---- */
var __geese=null,__gooseData=[],__goose={t:-6,x:0,z:-280,h:64,sp:13,honk:0,toasted:false};
function __buildGeese(){
  var N=15,pos=new Float32Array(N*18*3),col=new Float32Array(N*18*3);
  var body=new THREE.Color(0x5a5148),wing=new THREE.Color(0x453e36),
      tip=new THREE.Color(0x2e2a24);
  for(var j=0;j<N;j++){
    __gooseData.push({slot:gooseSlot(j),ph:j*1.93});
    for(var vtx=0;vtx<18;vtx++){                     /* 身 6 顶点 + 双翅各 6 */
      var c=vtx<6?body:(vtx%6>=3?tip:wing);
      col[(j*18+vtx)*3]=c.r;col[(j*18+vtx)*3+1]=c.g;col[(j*18+vtx)*3+2]=c.b;
    }
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  __geese=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  __geese.frustumCulled=false;__geese.visible=false;__geese.renderOrder=6;
  scene.add(__geese);
}
function __gooseHonk(distM){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{                                               /* 远远的雁鸣: 鼻音双音 */
    var t0=AC.currentTime,g=AC.createGain();
    var peak=Math.max(.012,Math.min(.07,9/(distM+40)));
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(peak,t0+.05);
    g.gain.setTargetAtTime(0,t0+.16,.09);
    var f=AC.createBiquadFilter();f.type="bandpass";
    f.frequency.value=780;f.Q.value=2.2;
    [640,958].forEach(function(fr){
      var o=AC.createOscillator();o.type="sawtooth";
      o.frequency.setValueAtTime(fr,t0);
      o.frequency.exponentialRampToValueAtTime(fr*.78,t0+.34);
      o.connect(f);o.start(t0);o.stop(t0+.42);
    });
    f.connect(g).connect(audioOut());
  }catch(e){}
}
function updateGeese(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var on=gooseActive(window.__treeLookCur,el,wx,snowy)>.25;
  var G=__goose;
  if(!on){G.t=-6;if(__geese)__geese.visible=false;return}
  if(!__geese)__buildGeese();
  G.t+=dt;
  if(G.t<0){__geese.visible=false;return}             /* 两队之间隔一阵 */
  if(G.z>300){                                       /* 一队飞出南边, 等下一队 */
    G.t=-(45+Math.random()*45);G.z=-280;
    G.x=-55+Math.random()*140;G.h=56+Math.random()*16;
    G.sp=12+Math.random()*3;__geese.visible=false;return;
  }
  G.z+=G.sp*dt;                                      /* 北往南 (+z 为南) */
  var wind=window.__windNow||.3;
  G.x+=wind*dt*.9;                                   /* 风把队形往东偏南推 */
  __geese.visible=true;
  __geese.material.opacity=Math.min(.96,__geese.material.opacity+dt*.8);
  var pos=__geese.geometry.attributes.position,t=(typeof elapsed!=="undefined")?elapsed:0;
  __gooseData.forEach(function(b,i){
    var x=G.x+b.slot[0]+Math.sin(t*.7+b.ph)*.55;     /* 队形不焊死, 各自微晃 */
    var z=G.z-b.slot[1]+Math.cos(t*.6+b.ph)*.4;
    var y=G.h+Math.sin(t*.9+b.ph*2)*.7;
    var glide=.45+.55*Math.abs(Math.sin(t*.31+b.ph));/* 扇一阵滑一阵 */
    var flap=Math.sin(t*5.6+b.ph)*.62*glide;         /* 大雁扇翅慢而沉 */
    var base=i*18*3;
    /* 身: 长菱形 (头前尾后), 翅: 根在身侧、尖随 flap 抬落 */
    var verts=[x,y,z+1.05, x-.24,y,z-.1, x+.24,y,z-.1,
               x-.24,y,z-.1, x+.24,y,z-.1, x,y,z-1.0];
    [-1,1].forEach(function(sd){
      var tipX=x+sd*Math.cos(flap)*1.85,tipY=y+Math.sin(flap)*1.15;
      verts.push(x+sd*.18,y,z+.42, tipX,tipY,z-.28, x+sd*.18,y,z-.34,
                 x+sd*.18,y,z+.42, tipX,tipY,z+.55, tipX,tipY,z-.28);
    });
    for(var k=0;k<54;k++)pos.array[base+k]=verts[k];
  });
  pos.needsUpdate=true;
  var px=(typeof player!=="undefined")?player.position.x:0,
      pz=(typeof player!=="undefined")?player.position.z:0;
  var dist=Math.hypot(px-G.x,pz-G.z,G.h);
  G.honk-=dt;
  if(G.honk<=0&&dist<190){__gooseHonk(dist);G.honk=2.4+Math.random()*1.6}
  if(!G.toasted&&dist<170&&typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    G.toasted=true;
    toast("大雁南飞","头顶一队大雁排成人字往南飞，扇一阵滑一阵——秋天到了，它们赶在天冷前走。");
  }
}

/* ---- A69 冬日冰凌: 一份 InstancedMesh 冰锥, 沿 A65 同一张檐口线挂 ---- */
var __icicles=null,__icicleData=[],__icicleLevel=0,__icicleToasted=false;
function __buildIcicles(){
  var lines=[];                                      /* [x0,z0,x1,z1,y] 与 A65 同表 */
  [-72,-104,-136].forEach(function(cz){
    lines.push([-3,cz+7.2,59,cz+7.2,18.6],[-3,cz-7.2,59,cz-7.2,18.6]);
  });
  [-104,-136].forEach(function(cz){
    lines.push([72,cz+7.2,116,cz+7.2,18.6],[72,cz-7.2,116,cz-7.2,18.6]);
  });
  [[26,82,56],[26,118,56],[92,118,50],[92,152,56],[-36,118,52]]
  .forEach(function(dm){
    lines.push([dm[0]-dm[2]/2,dm[1]+7.9,dm[0]+dm[2]/2,dm[1]+7.9,19.6],
               [dm[0]-dm[2]/2,dm[1]-7.9,dm[0]+dm[2]/2,dm[1]-7.9,19.6]);
  });
  lines.push([76,-52.7,120,-52.7,12.2],[76,-87.3,120,-87.3,12.2]);
  lines.push([77,94.3,119,94.3,12.2],[77,61.7,119,61.7,12.2]);
  lines.push([-98,98.3,-64,98.3,13.4],[-98,61.7,-64,61.7,13.4],
             [-62.7,63,-62.7,97,13.4],[-99.3,63,-99.3,97,13.4]);
  var N=320,sd=20261268;
  function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var L=lines[j%lines.length],u=R();
    __icicleData.push({x:L[0]+(L[2]-L[0])*u,z:L[1]+(L[3]-L[1])*u,top:L[4],
      len:.22+R()*.75,r:.6+R()*.9,th:R()});
  }
  var geo=new THREE.ConeGeometry(.045,1,6);
  geo.rotateX(Math.PI);geo.translate(0,-.5,0);       /* 尖朝下, 原点在檐口 */
  __icicles=new THREE.InstancedMesh(geo,
    new THREE.MeshBasicMaterial({color:0xd7e9f4,transparent:true,
      opacity:.78,depthWrite:false}),N);
  __icicles.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  __icicles.frustumCulled=false;__icicles.visible=false;
  __icicles.renderOrder=6;scene.add(__icicles);
}
function updateIcicles(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=icicleLevel(window.__clothSeason||"mild",wx,snowy,el);
  if(target>.01&&!__icicles)__buildIcicles();
  if(!__icicles)return;
  __icicleLevel+=(target-__icicleLevel)*Math.min(1,dt*.5); /* 长/化都慢 */
  __icicles.visible=__icicleLevel>.02;
  if(!__icicles.visible)return;
  __icicleData.forEach(function(d,i){
    var on=d.th<__icicleLevel*1.15;
    var len=on?d.len*Math.min(1,__icicleLevel*1.6):0;
    __dripM.compose(__dripV.set(d.x,d.top,d.z),
      __dripQ.identity(),__dripS.set(d.r,len,d.r));
    __icicles.setMatrixAt(i,__dripM);
  });
  __icicles.instanceMatrix.needsUpdate=true;
  if(!__icicleToasted&&__icicleLevel>.45&&typeof mode!=="undefined"&&
     mode!=="menu"&&!(typeof indoor!=="undefined"&&indoor)){
    __icicleToasted=true;
    toast("檐口冰凌","教学楼和宿舍檐口挂了一排冰凌，夜里长、正午化短一截——楼底下走路别贴墙根。");
  }
}

/* ---- A70 春夏蜜蜂: 一份几何 CPU 扇翅, 绕蝴蝶同一组花坛锚点采蜜 ---- */
var __bees=null,__beeData=[],__beeLevel=0,__beeToasted=false;
function __buildBees(){
  var anchors=[[72,-20],[72,36],[112,-20],[112,36],[142.6,-1.2],[142.6,17.2],[92,8],[-30,-44]];
  var N=36,pos=new Float32Array(N*12*3),col=new Float32Array(N*12*3);
  var amber=new THREE.Color(0xd89a26),dark=new THREE.Color(0x33291a),
      wing=new THREE.Color(0xe8eef2);
  var sd=20261270;
  function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length],sx=a[0]+R()*6-3,sz=a[1]+R()*4-2;
    __beeData.push({ax:a[0],az:a[1],x:sx,z:sz,
      tx:sx,tz:sz,h:.55+R()*.75,ph:R()*6.28,timer:R()*2});
    for(var vtx=0;vtx<12;vtx++){                     /* 身 6 顶点 + 双翅各 3 */
      var c=vtx<3?amber:vtx<6?dark:wing;
      col[(j*12+vtx)*3]=c.r;col[(j*12+vtx)*3+1]=c.g;col[(j*12+vtx)*3+2]=c.b;
    }
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  __bees=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  __bees.frustumCulled=false;__bees.visible=false;__bees.renderOrder=6;
  scene.add(__bees);
}
function updateBees(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=beeLevel(window.__treeLookCur,el,wx,snowy);
  if(target>.01&&!__bees)__buildBees();
  if(!__bees)return;
  __beeLevel+=(target-__beeLevel)*Math.min(1,dt*1.6);
  __bees.visible=__beeLevel>.02;
  if(!__bees.visible)return;
  __bees.material.opacity=.95*Math.min(1,__beeLevel*1.8);
  var pos=__bees.geometry.attributes.position,t=(typeof elapsed!=="undefined")?elapsed:0;
  var people=faunaPeople();   /* 人站进花坛蜜蜂绕开, 不穿身 (A251) */
  __beeData.forEach(function(b,i){
    var bn=nearestPersonXZ(b.x,b.z,people,1.3,__faunaNear);
    if(bn.d<1.3){
      var bdx=b.x-bn.x,bdz=b.z-bn.z,bd=Math.hypot(bdx,bdz);
      if(bd<.001){bdx=Math.sin(b.ph);bdz=Math.cos(b.ph);bd=1}
      b.tx=Math.max(b.ax-5.5,Math.min(b.ax+5.5,b.x+bdx/bd*2.4));
      b.tz=Math.max(b.az-3.5,Math.min(b.az+3.5,b.z+bdz/bd*2.4));
      b.timer=Math.max(b.timer,.7);
      b.x+=bdx/bd*dt*2.4*(1-bn.d/1.3);
      b.z+=bdz/bd*dt*2.4*(1-bn.d/1.3);
    }
    b.timer-=dt;
    if(b.timer<=0){                                  /* 采一会儿, 窜到下一朵 */
      b.timer=.8+((i*37)%17)/9;
      b.tx=b.ax+Math.sin(i*12.9+t*.13)*4.6;
      b.tz=b.az+Math.cos(i*7.7+t*.11)*2.9;
    }
    var dx=b.tx-b.x,dz=b.tz-b.z,d=Math.hypot(dx,dz)||1;
    var sp=Math.min(2.6,d*2.2);                      /* 窜得快, 到花前刹住悬停 */
    b.x+=dx/d*sp*dt;b.z+=dz/d*sp*dt;
    var x=b.x+Math.sin(t*13+b.ph)*.045;              /* 悬停高频小抖 */
    var z=b.z+Math.cos(t*11.3+b.ph)*.045;
    var y=b.h+Math.sin(t*7.1+b.ph*3)*.07;
    var hd=Math.atan2(dx,dz),fx=Math.sin(hd),fz=Math.cos(hd),rx=fz,rz=-fx;
    var flap=Math.sin(t*46+b.ph*9)*.8;               /* 蜜蜂翅扇得只剩影 */
    var base=i*12*3,verts=[
      x+fx*.075,y,z+fz*.075, x-rx*.032,y,z-rz*.032, x+rx*.032,y,z+rz*.032,
      x-rx*.032,y,z-rz*.032, x+rx*.032,y,z+rz*.032, x-fx*.085,y,z-fz*.085];
    [-1,1].forEach(function(sd){
      verts.push(x,y+.015,z,
        x+rx*sd*Math.cos(flap)*.085,y+.015+Math.abs(Math.sin(flap))*.05,
        z+rz*sd*Math.cos(flap)*.085,
        x-fx*.05,y+.015,z-fz*.05);
    });
    for(var k=0;k<36;k++)pos.array[base+k]=verts[k];
  });
  pos.needsUpdate=true;
  if(!__beeToasted&&__beeLevel>.5&&typeof mode!=="undefined"&&
     mode!=="menu"&&!(typeof indoor!=="undefined"&&indoor)){
    __beeToasted=true;
    toast("蜜蜂采蜜","花坛边一群蜜蜂悬停着采蜜，采一会儿窜到下一朵——花开的季节它们比蝴蝶还忙。");
  }
}

/* ============ 活校园: 喜鹊/落叶旋风/灯下飞虫 (2026-12-23 A71/A72/A73) ============
   麻雀只在冬天绿篱边 (A59)、燕子只在春夏高空 (A60), 一年到头
   树梢上最常见的喜鹊还没有; 秋天落叶积了 (A38) 又被风场吹着
   (A36), 广场上该有的落叶小旋风没有; 夏夜路灯亮了蝙蝠来扑虫
   (A62), 灯头边那一柱小飞虫本身却看不见。这批补三样, 都接
   现有登记表与判定, 不编新地理:
   A71 树梢喜鹊——全年白天落在既有树冠顶上, 清晨黄昏最闹,
       长尾巴一翘一翘、时不时喳喳叫, 人走到树下就扑棱棱
       换一棵树; 雨雾雪躲起来, 入夜回巢;
   A72 秋日落叶旋风——落叶积层够厚 (初秋/深秋/初冬) 的白天,
       阵风够劲时广场和院落空地上卷起一两股小旋风, 叶子
       螺旋着往上窜、跟着风往东偏南挪, 风小了就散;
   A73 夏夜灯下飞虫——春末到夏入夜后, 既有路灯灯头边绕着
       一柱小飞虫 (蝙蝠 A62 扑的就是它们), 黄昏刚黑最密,
       雨雾雪不出, 冬天没有。
   证据档位: 通用生活常识 (喜鹊/落叶旋风/灯下飞虫), 非校园
   事实; 树冠与路灯为既有登记表。 */
/*__MAGPIEDEVIL_PURE__*/
function magpieLevel(sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var day=__ffRamp((sunEl+3)/6);                    /* 入夜回巢, 天亮出来 */
  var crep=1-__ffRamp((sunEl-14)/16);               /* 清晨黄昏最闹 */
  return day*(.5+.5*crep);                          /* 正午也有, 只是安静些 */
}
function leafDevilLevel(look,sunEl,wx,snowy,wind){
  if(!look||snowy)return 0;
  if(look.litter<.5)return 0;                       /* 初秋/深秋/初冬积叶够厚 */
  if(wx==="rain"||wx==="fog"||wx==="snow")return 0; /* 湿叶卷不起来 */
  var gust=__ffRamp(((wind==null?.3:wind)-.32)/.35);/* 阵风够劲才卷得起来 */
  return __ffRamp((sunEl+1)/5)*gust;                /* 白天才有热对流 */
}
function lampMidgeLevel(seasonKey,sunEl,wx,snowy){
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.45:0;
  if(!base||snowy)return 0;                         /* 冷天灯下没虫 */
  if(wx==="rain"||wx==="fog"||wx==="snow")return 0;
  return base*(1-__ffRamp((sunEl-1)/7));            /* 天一黑灯一亮就聚过来 */
}
/*__MAGPIEDEVIL_PURE_END__*/

/* ---- A71 树梢喜鹊: 一份几何 CPU 扇翅, 落既有树冠顶 ---- */
var __magpies=null,__magpieData=[],__magpieLevel=0,__magpieToasted=false;
function __magpiePerches(){
  var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
  var big=crowns.filter(function(c){return c.r>2.2});
  if(big.length<8)return [[72,-20,7],[112,36,7],[28,-52,7],[-30,-44,7],
    [92,8,7],[142,-1,7],[57,90,7],[-70,66,7]];
  var out=[],step=Math.max(1,Math.floor(big.length/10));
  for(var i=0;i<big.length&&out.length<10;i+=step){
    var c=big[i];
    out.push([c.x,c.z,c.cy+c.r*.65]);               /* 冠顶稍往里: 夏冠不埋鸟, 冬冠收了也不悬空 */
  }
  return out;
}
function __buildMagpies(){
  var perches=__magpiePerches(),N=8;
  var pos=new Float32Array(N*24*3),col=new Float32Array(N*24*3);
  var black=new THREE.Color(0x1c1f26),white=new THREE.Color(0xf2f0ea),
      blue=new THREE.Color(0x274a6e);
  for(var j=0;j<N;j++){
    var p=perches[j%perches.length];
    __magpieData.push({perches:perches,pi:j%perches.length,
      x:p[0],y:p[2],z:p[1],fx:p[0],fy:p[2],fz:p[1],tx:p[0],ty:p[2],tz:p[1],
      fly:0,flyDur:1,hd:j*1.7,ph:j*2.39,timer:4+j*3,chatter:6+j*5});
    for(var vtx=0;vtx<24;vtx++){                    /* 背6/腹3/头3/尾6/双翅6 */
      var c=vtx<6?black:vtx<9?white:vtx<12?black:vtx<18?blue:blue;
      col[(j*24+vtx)*3]=c.r;col[(j*24+vtx)*3+1]=c.g;col[(j*24+vtx)*3+2]=c.b;
    }
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  __magpies=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  __magpies.frustumCulled=false;__magpies.visible=false;
  __magpies.renderOrder=6;scene.add(__magpies);
}
function __magpieChatter(distM){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{                                               /* 喳喳喳: 一串短促的哑嗓子 */
    var t0=AC.currentTime,g=AC.createGain();
    var peak=Math.max(.008,Math.min(.05,7/(distM+30)));
    g.gain.value=peak;
    var f=AC.createBiquadFilter();f.type="bandpass";
    f.frequency.value=1900;f.Q.value=1.4;
    var n=4+Math.floor(Math.random()*3);
    for(var s=0;s<n;s++){
      var o=AC.createOscillator(),og=AC.createGain(),st=t0+s*.085;
      o.type="sawtooth";
      o.frequency.setValueAtTime(2300-Math.random()*300,st);
      o.frequency.exponentialRampToValueAtTime(1500,st+.05);
      og.gain.setValueAtTime(0,st);
      og.gain.linearRampToValueAtTime(1,st+.012);
      og.gain.exponentialRampToValueAtTime(.001,st+.06);
      o.connect(og).connect(f);o.start(st);o.stop(st+.08);
    }
    f.connect(g).connect(audioOut());
  }catch(e){}
}
function updateMagpies(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=magpieLevel(el,wx,snowy);
  if(target>.01&&!__magpies)__buildMagpies();
  if(!__magpies)return;
  __magpieLevel+=(target-__magpieLevel)*Math.min(1,dt*1.2);
  __magpies.visible=__magpieLevel>.02;
  if(!__magpies.visible)return;
  __magpies.material.opacity=.96*Math.min(1,__magpieLevel*1.8);
  var pos=__magpies.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __magpieData.forEach(function(b,i){
    var dP=Math.hypot(px-b.x,pz-b.z);
    var dNear=nearestPersonXZ(b.x,b.z,people,5.5,__faunaNear).d;
    if(dP<nearest)nearest=dP;
    if(b.fly>0){                                     /* 换树: 抛物线扑过去 */
      b.fly+=dt/b.flyDur;
      var u=Math.min(1,b.fly);
      b.x=b.fx+(b.tx-b.fx)*u;b.z=b.fz+(b.tz-b.fz)*u;
      b.y=b.fy+(b.ty-b.fy)*u+Math.sin(u*Math.PI)*2.2;
      b.hd=Math.atan2(b.tx-b.fx,b.tz-b.fz);
      if(u>=1){b.fly=0;b.timer=6+((i*29)%13)}
    }else{
      b.timer-=dt;
      if(b.timer<=0||dNear<5.5){                     /* 待够了/人到树下: 换一棵 (A250) */
        var cand=b.perches.filter(function(p){
          return personAnchorClear(p[0],p[1],people,14)});
        var p=cand.length?cand[(i*7+Math.floor(t))%cand.length]
                         :b.perches[(b.pi+3)%b.perches.length];
        b.pi=b.perches.indexOf(p);
        b.fx=b.x;b.fy=b.y;b.fz=b.z;b.tx=p[0];b.ty=p[2];b.tz=p[1];
        b.flyDur=Math.max(.8,Math.hypot(b.tx-b.fx,b.tz-b.fz)/9);
        b.fly=.0001;
      }else if(Math.sin(t*.23+b.ph)>.86){            /* 偶尔原地转个向 */
        b.hd+=dt*2.4;
      }
    }
    b.chatter-=dt;
    if(b.chatter<=0){
      b.chatter=7+((i*41)%17);
      if(dP<55&&__magpieLevel>.4)__magpieChatter(dP);
    }
    var fx=Math.sin(b.hd),fz=Math.cos(b.hd),rx=fz,rz=-fx;
    var flying=b.fly>0;
    var bob=flying?0:Math.sin(t*2.1+b.ph)*.012;      /* 站着轻轻起伏 */
    var tailDip=flying?.06:.16+Math.sin(t*3.4+b.ph*2)*.07; /* 长尾一翘一翘 */
    var x=b.x,y=b.y+bob,z=b.z;
    var flap=flying?Math.sin(t*13+b.ph)*.85:.12;     /* 喜鹊扇翅急、滑翔少 */
    var base=i*24*3,verts=[
      /* 背: 头前尾后菱形 */ x+fx*.21,y+.10,z+fz*.21, x-rx*.075,y+.07,z-rz*.075, x+rx*.075,y+.07,z+rz*.075,
      x-rx*.075,y+.07,z-rz*.075, x+rx*.075,y+.07,z+rz*.075, x-fx*.13,y+.06,z-fz*.13,
      /* 白腹 */ x+fx*.15,y+.015,z+fz*.15, x-rx*.06,y+.03,z-rz*.06, x+rx*.06,y+.03,z+rz*.06,
      /* 头 */ x+fx*.24,y+.17,z+fz*.24, x+fx*.13-rx*.05,y+.10,z+fz*.13-rz*.05, x+fx*.13+rx*.05,y+.10,z+fz*.13+rz*.05,
      /* 长尾: 两片往后拖 */ x-fx*.12-rx*.035,y+.06,z-fz*.12-rz*.035, x-fx*.46-rx*.05,y+.06-tailDip,z-fz*.46-rz*.05, x-fx*.12+rx*.035,y+.06,z-fz*.12+rz*.035,
      x-fx*.12+rx*.035,y+.06,z-fz*.12+rz*.035, x-fx*.46-rx*.05,y+.06-tailDip,z-fz*.46-rz*.05, x-fx*.46+rx*.05,y+.06-tailDip,z-fz*.46+rz*.05];
    [-1,1].forEach(function(sd){                     /* 双翅: 蓝黑 */
      var tipX=x+rx*sd*Math.cos(flap)*.34,tipZ=z+rz*sd*Math.cos(flap)*.34,
          tipY=y+.08+Math.sin(flap)*.22;
      verts.push(x+fx*.08,y+.08,z+fz*.08, tipX,tipY,tipZ, x-fx*.10,y+.07,z-fz*.10);
    });
    for(var k=0;k<72;k++)pos.array[base+k]=verts[k];
  });
  pos.needsUpdate=true;
  if(!__magpieToasted&&__magpieLevel>.55&&nearest<60&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __magpieToasted=true;
    toast("树梢喜鹊","树梢上几只喜鹊长尾巴一翘一翘，喳喳叫着换树——一年到头就数它们最闹。");
  }
}

/* ---- A72 秋日落叶旋风: 一份 InstancedMesh 小叶, 两股旋风 ---- */
var __leafDevils=null,__devilData=[],__devilLevel=0,__devilToasted=false;
var __devilE=new THREE.Euler();
function __buildLeafDevils(){
  var anchors=[[92,-6],[30,-46]];                   /* 行政广场 / 立德楼院落空地 */
  var N=160,sd=20261271;
  function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    __devilData.push({v:j%2,ang:R()*6.28,rad:.25+R()*1.15,
      h:R(),spin:2.6+R()*2.2,rise:.16+R()*.22,ph:R()*6.28});
  }
  __leafDevils={mesh:null,anchors:anchors,
    centers:anchors.map(function(a){return{x:a[0],z:a[1],ax:a[0],az:a[1]}})};
  var geo=new THREE.PlaneGeometry(.17,.12);
  __leafDevils.mesh=new THREE.InstancedMesh(geo,
    new THREE.MeshBasicMaterial({color:0xa06a30,side:THREE.DoubleSide,
      transparent:true,opacity:.92,depthWrite:false}),N);
  __leafDevils.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  __leafDevils.mesh.frustumCulled=false;__leafDevils.mesh.visible=false;
  __leafDevils.mesh.renderOrder=6;scene.add(__leafDevils.mesh);
}
function updateLeafDevils(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var wind=window.__windNow||.3;
  var target=leafDevilLevel(window.__treeLookCur,el,wx,snowy,wind);
  if(target>.01&&!__leafDevils)__buildLeafDevils();
  if(!__leafDevils)return;
  __devilLevel+=(target-__devilLevel)*Math.min(1,dt*.9); /* 卷起/散掉都慢半拍 */
  var mesh=__leafDevils.mesh;
  mesh.visible=__devilLevel>.03;
  if(!mesh.visible)return;
  var look=window.__treeLookCur;
  if(look&&look.litterRgb)
    mesh.material.color.setRGB(look.litterRgb[0]*1.15,
      look.litterRgb[1]*1.1,look.litterRgb[2]);
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  var people=faunaPeople();
  __leafDevils.centers.forEach(function(c,i){         /* 跟着风往东偏南挪, 飘远了绕回来 */
    var prevX=c.x,prevZ=c.z;
    c.x+=wind*dt*1.5;c.z+=wind*dt*.55;
    c.x+=Math.sin(t*.5+i*2.4)*dt*.7;c.z+=Math.cos(t*.42+i*1.9)*dt*.7;
    var dx=c.x-c.ax,dz=c.z-c.az,d=Math.hypot(dx,dz);
    if(d>13){c.x-=dx/d*dt*2.2;c.z-=dz/d*dt*2.2}
    /* 旋风中心不穿人 (A254): 人逼近就被人的尾流推着绕开,
       越近推得越急, 人走开再慢慢飘回风里 */
    var pn=nearestPersonXZ(c.x,c.z,people,1.7,__faunaNear);
    if(pn.d<1.7){
      var pdx=c.x-pn.x,pdz=c.z-pn.z,pd=Math.hypot(pdx,pdz)||1;
      var push=(1.7-pn.d)*dt*3.2;
      c.x+=pdx/pd*push;c.z+=pdz/pd*push;
    }
    /* 旋风不钻楼 (A302): 风推+人推以前能把中心推进教学楼/雨棚
       底下, 叶子在走廊里卷。进了高遮蔽就退回, 先试单轴滑行
       贴墙走, 都不行停原地; 车棚底下照常卷 (leafDevilBlocked)。 */
    if(typeof shelters!=="undefined"&&
       leafDevilBlocked(shelterTopAt(c.x,c.z,shelters))){
      if(!leafDevilBlocked(shelterTopAt(c.x,prevZ,shelters)))c.z=prevZ;
      else if(!leafDevilBlocked(shelterTopAt(prevX,c.z,shelters)))c.x=prevX;
      else{c.x=prevX;c.z=prevZ}
    }
  });
  __devilData.forEach(function(d,i){
    d.ang+=dt*d.spin*(0.6+__devilLevel);
    d.h+=dt*d.rise*(0.5+__devilLevel);
    if(d.h>1)d.h-=1;                                 /* 窜到顶再从地面卷起 */
    var c=__leafDevils.centers[d.v];
    var rad=d.rad*(0.45+d.h*1.15)*Math.min(1,__devilLevel*1.7);
    var x=c.x+Math.cos(d.ang)*rad,z=c.z+Math.sin(d.ang)*rad;
    var y=.12+d.h*(2.6+__devilLevel*2.6);            /* 风劲时卷得更高 */
    __devilE.set(t*3.1+d.ph,d.ang,t*2.3+d.ph*2);
    __dripM.compose(__dripV.set(x,y,z),
      __dripQ.setFromEuler(__devilE),
      __dripS.set(1,1,1));
    mesh.setMatrixAt(i,__dripM);
  });
  mesh.instanceMatrix.needsUpdate=true;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var near=__leafDevils.centers.some(function(c){
    return Math.hypot(px-c.x,pz-c.z)<55});
  if(!__devilToasted&&__devilLevel>.5&&near&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __devilToasted=true;
    toast("落叶旋风","广场空地上卷起一股小旋风，落叶螺旋着往上窜——风一停就散了。");
  }
}

/* ---- A73 夏夜灯下飞虫: 一份 Points, 绕既有路灯灯头 ---- */
var __midges=null,__midgeData=[],__midgeLevel=0,__midgeToasted=false;
function __buildMidges(){
  var spots=(typeof __lampSpots!=="undefined"&&__lampSpots.length>=8)?
    __lampSpots:[[76,0],[102,16],[122,22],[80,-52],[86,66],[110,90],[94,-52]];
  var lamps=[],step=Math.max(1,Math.floor(spots.length/12));
  for(var i=0;i<spots.length&&lamps.length<12;i+=step)lamps.push(spots[i]);
  var N=240,pos=new Float32Array(N*3),sd=20261273;
  function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var L=lamps[j%lamps.length];
    __midgeData.push({lx:L[0]+(j%2?.9:-.9),lz:L[1],
      ang:R()*6.28,rad:.25+R()*1.05,sp:(1.4+R()*2.6)*(j%3?-1:1),
      bob:R()*6.28,bobAmp:.12+R()*.4});
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  __midges=new THREE.Points(g,new THREE.PointsMaterial({color:0xffe9c4,
    size:.055,sizeAttenuation:true,transparent:true,opacity:0,
    depthWrite:false,blending:THREE.AdditiveBlending}));
  __midges.frustumCulled=false;__midges.visible=false;
  __midges.renderOrder=7;scene.add(__midges);
}
function updateLampMidges(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=lampMidgeLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__midges)__buildMidges();
  if(!__midges)return;
  __midgeLevel+=(target-__midgeLevel)*Math.min(1,dt*1.1);
  __midges.visible=__midgeLevel>.02;
  if(!__midges.visible)return;
  __midges.material.opacity=.75*Math.min(1,__midgeLevel*1.8);
  var pos=__midges.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  __midgeData.forEach(function(d,i){
    d.ang+=dt*d.sp;
    var rad=d.rad*(1+.22*Math.sin(t*1.7+d.bob));     /* 虫柱一胀一缩 */
    pos.array[i*3]=d.lx+Math.cos(d.ang)*rad;
    pos.array[i*3+1]=6.32+Math.sin(t*2.6+d.bob)*d.bobAmp;
    pos.array[i*3+2]=d.lz+Math.sin(d.ang)*rad;
  });
  pos.needsUpdate=true;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var near=__midgeData.some(function(d,i){
    return i%20===0&&Math.hypot(px-d.lx,pz-d.lz)<26});
  if(!__midgeToasted&&__midgeLevel>.5&&near&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __midgeToasted=true;
    toast("灯下飞虫","路灯底下绕着一柱小飞虫，蝙蝠扑的就是它们——夏夜的灯从来不白亮。");
  }
}

/* ============ 活校园: 斑鸠/蝉蜕/乌鸦归巢 (2026-12-23 A74/A75/A76) ============
   广场有鸽子 (A43)、树梢有喜鹊 (A71)、冬天绿篱边有麻雀 (A59),
   河南校园草坪边一年到头踱步啄食、咕咕叫的斑鸠还没有; 夏日蝉鸣
   震天 (A25), 树干上该挂的蝉蜕 (知了壳) 没有; 冬天黄昏乌鸦
   成群绕树归巢、哇哇叫, 校园黄昏只有鸟群收圈 (A19) 没有它们。
   这批补三样, 都接现有登记表与判定, 不编新地理:
   A74 斑鸠——春夏最活跃、冬天也有, 在既有绿篱边草地上踱步
       (走不蹦, 跟麻雀分开), 头一探一探、低头啄食, 时不时
       咕——咕咕叫两声; 人逼近 3 米内扑棱棱飞到另一片绿篱边;
   A75 夏日蝉蜕——只夏天 (春末零星), 既有树干 0.7–2 米高挂
       一层半透明琥珀色空壳, 一份实例化绘制, 雨天也在
       (壳不怕雨), 冬天收干净;
   A76 冬日乌鸦归巢——冬/冷季黄昏 (太阳贴地平线那阵) 14 只
       乌鸦绕既有大树冠盘旋下降、扇一阵滑一阵、哇哇叫,
       天黑透落进树冠; 春夏只剩零星几只, 雨雾雪不出。
   证据档位: 通用生活常识 (斑鸠/蝉蜕/乌鸦归巢), 非校园事实;
   绿篱与树冠为既有登记表。 */
/*__DOVECROW_PURE__*/
function doveLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="mild"?1:seasonKey==="summer"?.9:
           seasonKey==="cold"?.55:.35;      /* 春夏最活跃, 冬天也有 */
  return base*__ffRamp((sunEl+2)/5);         /* 入夜回巢 */
}
function cicadaShellLevel(seasonKey,wx,snowy){
  if(snowy||wx==="snow")return 0;            /* 雪天树干上没壳 */
  if(seasonKey==="summer")return 1;
  if(seasonKey==="mild")return .35;          /* 春末零星几只先蜕 */
  return 0;                                  /* 冷天蝉在地下 */
}
function crowLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="winter"?1:seasonKey==="cold"?.6:.18;
  var dusk=__ffRamp((sunEl+9)/7)*(1-__ffRamp((sunEl-7)/8));
  return base*dusk;                          /* 黄昏归巢那一阵最闹 */
}
/*__DOVECROW_PURE_END__*/

/* ---- A74 斑鸠: 一份几何 CPU 扇翅, 绿篱边踱步啄食 ---- */
var __doves=null,__doveData=[],__doveLevel=0,__doveToasted=false;
function __doveAnchors(){
  var anchors=[];
  (window.__hedges||[]).forEach(function(h){
    if(!h||!h.getWorldPosition)return;
    var p=new THREE.Vector3(); h.getWorldPosition(p);
    if(p.y<2.5&&Math.abs(p.x)<160&&Math.abs(p.z)<160)anchors.push([p.x,p.z]);
  });
  if(anchors.length<6)anchors=[[72,-16],[112,-16],[72,32],[112,32],[-30,-44],[40,-70]];
  var stride=Math.max(1,Math.floor(anchors.length/6)),picked=[];
  for(var i=0;i<anchors.length&&picked.length<6;i+=stride)picked.push(anchors[i]);
  return picked;
}
function __buildDoves(){
  var anchors=__doveAnchors(),N=6;
  var pos=new Float32Array(N*27*3),col=new Float32Array(N*27*3);
  var body=new THREE.Color(0x9a8a7a),wing=new THREE.Color(0x7d6f60),
      neck=new THREE.Color(0x2e2a33),tail=new THREE.Color(0x6b5f52),
      tip=new THREE.Color(0xe8e2d4);
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    __doveData.push({anchors:anchors,ai:j%anchors.length,
      x:a[0]+1.6,z:a[1]+1.2,tx:a[0]+1.6,tz:a[1]+1.2,
      fx:0,fz:0,fly:0,flyDur:1,hd:j*1.13,ph:j*2.71,
      timer:2+j*1.7,coo:5+j*4});
    for(var vtx=0;vtx<27;vtx++){        /* 身6/颈斑3/头3/尾6/双翅6/尾尖3 */
      var c=vtx<6?body:vtx<9?neck:vtx<12?body:vtx<18?tail:vtx<24?wing:tip;
      col[(j*27+vtx)*3]=c.r;col[(j*27+vtx)*3+1]=c.g;col[(j*27+vtx)*3+2]=c.b;
    }
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  __doves=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  __doves.frustumCulled=false;__doves.visible=false;
  __doves.renderOrder=6;scene.add(__doves);
}
function __doveCoo(distM){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{                                   /* 咕——咕咕: 低沉的三声 */
    var t0=AC.currentTime,g=AC.createGain();
    g.gain.value=Math.max(.006,Math.min(.04,6/(distM+26)));
    [[0,.42],[.62,.2],[.92,.24]].forEach(function(n){
      var o=AC.createOscillator(),og=AC.createGain(),st=t0+n[0];
      o.type="sine";
      o.frequency.setValueAtTime(520,st);
      o.frequency.exponentialRampToValueAtTime(430,st+n[1]);
      og.gain.setValueAtTime(0,st);
      og.gain.linearRampToValueAtTime(1,st+.05);
      og.gain.exponentialRampToValueAtTime(.001,st+n[1]);
      o.connect(og).connect(g);o.start(st);o.stop(st+n[1]+.03);
    });
    g.connect(audioOut());
  }catch(e){}
}
function updateDoves(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=doveLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__doves)__buildDoves();
  if(!__doves)return;
  __doveLevel+=(target-__doveLevel)*Math.min(1,dt*1.2);
  __doves.visible=__doveLevel>.02;
  if(!__doves.visible)return;
  __doves.material.opacity=.96*Math.min(1,__doveLevel*1.8);
  var pos=__doves.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __doveData.forEach(function(b,i){
    var dPlayer=Math.hypot(px-b.x,pz-b.z);
    var dP=nearestPersonXZ(b.x,b.z,people,3.2,__faunaNear).d;
    if(dPlayer<nearest)nearest=dPlayer;
    var y=.16,flying=false;
    if(b.fly>0){                          /* 受惊飞到另一片绿篱边 */
      b.fly+=dt/b.flyDur;
      var u=Math.min(1,b.fly);
      b.x=b.fx+(b.tx-b.fx)*u;b.z=b.fz+(b.tz-b.fz)*u;
      y=.16+Math.sin(u*Math.PI)*2.6;
      b.hd=Math.atan2(b.tx-b.fx,b.tz-b.fz);
      flying=true;
      if(u>=1){b.fly=0;b.timer=2.5+((i*23)%11)}
    }else if(dP<3.2){
      var cand=b.anchors.filter(function(a){
        return personAnchorClear(a[0],a[1],people,16)});
      var a=cand.length?cand[(i*3+Math.floor(t))%cand.length]
                       :b.anchors[(b.ai+2)%b.anchors.length];
      b.ai=b.anchors.indexOf(a);
      b.fx=b.x;b.fz=b.z;b.tx=a[0]+1.6;b.tz=a[1]+1.2;
      b.flyDur=Math.max(.9,Math.hypot(b.tx-b.fx,b.tz-b.fz)/8);
      b.fly=.0001;flying=true;
    }else{
      b.timer-=dt;
      if(b.timer<=0){                     /* 踱到绿篱边另一处啄食 */
        b.timer=2.5+((i*31)%13);
        var an=b.anchors[b.ai];
        b.tx=an[0]+Math.sin(i*9.7+t*.21)*3.4;
        b.tz=an[1]+Math.cos(i*5.3+t*.17)*2.6;
      }
      var dx=b.tx-b.x,dz=b.tz-b.z,d=Math.hypot(dx,dz);
      if(d>.25){                          /* 走不蹦: 慢慢踱过去 */
        b.hd=Math.atan2(dx,dz);
        b.x+=dx/d*.42*dt;b.z+=dz/d*.42*dt;
      }
    }
    b.coo-=dt;
    if(b.coo<=0){
      b.coo=8+((i*43)%19);
      if(!flying&&dPlayer<45&&__doveLevel>.4)__doveCoo(dPlayer);
    }
    var fx=Math.sin(b.hd),fz=Math.cos(b.hd),rx=fz,rz=-fx;
    var peck=flying?0:Math.max(0,Math.sin(t*1.9+b.ph*3))*.09;
    var headBob=flying?0:Math.sin(t*6.2+b.ph)*.018;  /* 走路头一探一探 */
    var x=b.x,z=b.z;
    var flap=flying?Math.sin(t*15+b.ph)*.9:.1;
    var base=i*27*3,verts=[
      x+fx*.17,y+.07,z+fz*.17, x-rx*.075,y+.05,z-rz*.075, x+rx*.075,y+.05,z+rz*.075,
      x-rx*.075,y+.05,z-rz*.075, x+rx*.075,y+.05,z+rz*.075, x-fx*.14,y+.045,z-fz*.14,
      /* 颈侧黑斑 */ x+fx*.16-rx*.045,y+.13-peck,z+fz*.16-rz*.045,
        x+fx*.16+rx*.045,y+.13-peck,z+fz*.16+rz*.045, x+fx*.11,y+.08,z+fz*.11,
      /* 头 */ x+fx*(.23+headBob),y+.16-peck*1.6,z+fz*(.23+headBob),
        x+fx*.14-rx*.04,y+.11-peck,z+fz*.14-rz*.04, x+fx*.14+rx*.04,y+.11-peck,z+fz*.14+rz*.04,
      /* 长尾 */ x-fx*.13-rx*.04,y+.045,z-fz*.13-rz*.04, x-fx*.34-rx*.05,y+.02,z-fz*.34-rz*.05,
        x-fx*.13+rx*.04,y+.045,z-fz*.13+rz*.04,
      x-fx*.13+rx*.04,y+.045,z-fz*.13+rz*.04, x-fx*.34-rx*.05,y+.02,z-fz*.34-rz*.05,
        x-fx*.34+rx*.05,y+.02,z-fz*.34+rz*.05];
    [-1,1].forEach(function(sd){
      var tipX=x+rx*sd*Math.cos(flap)*.3,tipZ=z+rz*sd*Math.cos(flap)*.3,
          tipY=y+.07+Math.sin(flap)*.2;
      verts.push(x+fx*.07,y+.07,z+fz*.07, tipX,tipY,tipZ, x-fx*.11,y+.05,z-fz*.11);
    });
    verts.push(x-fx*.30-rx*.05,y+.025,z-fz*.30-rz*.05,
      x-fx*.30+rx*.05,y+.025,z-fz*.30+rz*.05, x-fx*.36,y+.02,z-fz*.36);
    for(var k=0;k<81;k++)pos.array[base+k]=verts[k];
  });
  pos.needsUpdate=true;
  if(!__doveToasted&&__doveLevel>.5&&nearest<40&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __doveToasted=true;
    toast("草坪边的斑鸠","绿篱边几只斑鸠踱着步啄食，头一探一探，时不时咕——咕咕叫两声。");
  }
}

/* ---- A75 夏日蝉蜕: 一份实例化小壳, 挂既有树干 ---- */
var __shells=null,__shellLevel=0,__shellToasted=false;
function __buildShells(){
  var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
  var trees=crowns.filter(function(c){return c.kind!=="pine"});
  if(trees.length<8)trees=[{x:72,z:-20},{x:112,z:36},{x:28,z:-52},
    {x:-30,z:-44},{x:92,z:8},{x:142,z:-1},{x:57,z:90},{x:-70,z:66}];
  var N=90,sd=20261275;
  function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  var geo=new THREE.SphereGeometry(1,7,6);
  __shells=new THREE.InstancedMesh(geo,
    __stdMat({color:0xb07a3e,roughness:.55,
      transparent:true,opacity:0}),N);
  for(var j=0;j<N;j++){
    var tr=trees[Math.floor(R()*trees.length)];
    var ang=R()*6.28,h=.7+R()*1.35,rr=.155+R()*.05;
    __dripE.set(.35,ang,0);
    __dripM.compose(
      __dripV.set(tr.x+Math.cos(ang)*rr,h,tr.z+Math.sin(ang)*rr),
      __dripQ.setFromEuler(__dripE),
      __dripS.set(.021,.034,.016));       /* 约 4 厘米长的空壳 */
    __shells.setMatrixAt(j,__dripM);
  }
  __shells.instanceMatrix.needsUpdate=true;
  __shells.frustumCulled=false;__shells.visible=false;
  scene.add(__shells);
}
function updateCicadaShells(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var target=cicadaShellLevel(window.__clothSeason||"mild",wx,snowy);
  if(target>.01&&!__shells)__buildShells();
  if(!__shells)return;
  __shellLevel+=(target-__shellLevel)*Math.min(1,dt*.8);
  __shells.visible=__shellLevel>.02;
  if(!__shells.visible)return;
  __shells.material.opacity=.88*Math.min(1,__shellLevel*1.8);
  if(!__shellToasted&&__shellLevel>.6&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    var px=(typeof player!=="undefined")?player.position.x:1e4,
        pz=(typeof player!=="undefined")?player.position.z:1e4;
    var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
    var near=crowns.some(function(c){
      return c.kind!=="pine"&&Math.hypot(px-c.x,pz-c.z)<7});
    if(near){
      __shellToasted=true;
      toast("树干上的蝉蜕","凑近树干看，挂着几只琥珀色的知了壳——昨夜爬上来蜕的，蝉已经在树梢叫了。");
    }
  }
}

/* ---- A76 冬日乌鸦归巢: 一份几何 CPU 扇翅, 绕大树冠盘旋 ---- */
var __crows=null,__crowData=[],__crowLevel=0,__crowToasted=false;
function __buildCrows(){
  var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
  var big=crowns.filter(function(c){return c.r>2.4});
  var roosts=[];
  if(big.length>=3){
    var step=Math.max(1,Math.floor(big.length/3));
    for(var i=0;i<big.length&&roosts.length<3;i+=step)
      roosts.push([big[i].x,big[i].z,big[i].cy+big[i].r*.7]);
  }else roosts=[[72,-20,8],[112,36,8],[-30,-44,8]];
  var N=14;
  var pos=new Float32Array(N*18*3),col=new Float32Array(N*18*3);
  var black=new THREE.Color(0x14161c),sheen=new THREE.Color(0x232838);
  for(var j=0;j<N;j++){
    var r=roosts[j%roosts.length];
    __crowData.push({cx:r[0],cz:r[1],top:r[2],
      ang:j*2.39,rad:9+(j%5)*3.2,h:5+(j%4)*2.4,
      sp:(.32+((j*37)%10)/38)*(j%3?-1:1),ph:j*1.93,caw:3+j*2.3});
    for(var vtx=0;vtx<18;vtx++){        /* 身6/头3/尾3/双翅6 */
      var c=vtx<9?black:vtx<12?black:sheen;
      col[(j*18+vtx)*3]=c.r;col[(j*18+vtx)*3+1]=c.g;col[(j*18+vtx)*3+2]=c.b;
    }
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  __crows=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  __crows.frustumCulled=false;__crows.visible=false;
  __crows.renderOrder=6;scene.add(__crows);
}
function __crowCaw(distM){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{                                   /* 哇——哇: 哑嗓子两声 */
    var t0=AC.currentTime,g=AC.createGain();
    g.gain.value=Math.max(.006,Math.min(.035,8/(distM+34)));
    var f=AC.createBiquadFilter();f.type="bandpass";
    f.frequency.value=1100;f.Q.value=1.1;
    [0,.38].forEach(function(off){
      var o=AC.createOscillator(),og=AC.createGain(),st=t0+off;
      o.type="sawtooth";
      o.frequency.setValueAtTime(880,st);
      o.frequency.exponentialRampToValueAtTime(620,st+.22);
      og.gain.setValueAtTime(0,st);
      og.gain.linearRampToValueAtTime(1,st+.03);
      og.gain.exponentialRampToValueAtTime(.001,st+.26);
      o.connect(og).connect(f);o.start(st);o.stop(st+.3);
    });
    f.connect(g).connect(audioOut());
  }catch(e){}
}
function updateCrows(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=crowLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__crows)__buildCrows();
  if(!__crows)return;
  __crowLevel+=(target-__crowLevel)*Math.min(1,dt*.9);
  __crows.visible=__crowLevel>.02;
  if(!__crows.visible)return;
  __crows.material.opacity=.97*Math.min(1,__crowLevel*1.8);
  var pos=__crows.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4;
  __crowData.forEach(function(b,i){
    b.ang+=dt*b.sp*(0.7+__crowLevel*.5);
    /* 盘旋半径与高度慢慢收: 天越黑落得越低, 贴近树冠 */
    var sink=1-__crowLevel*.45;
    var rad=b.rad*(0.75+0.25*Math.sin(t*.13+b.ph))*sink+.01;
    var x=b.cx+Math.cos(b.ang)*rad,z=b.cz+Math.sin(b.ang)*rad;
    var y=b.top+b.h*sink+Math.sin(t*.7+b.ph)*.8;
    var dP=Math.hypot(px-x,pz-z);
    if(dP<nearest)nearest=dP;
    b.caw-=dt;
    if(b.caw<=0){
      b.caw=6+((i*47)%23);
      if(dP<70&&__crowLevel>.35)__crowCaw(dP);
    }
    var hd=b.ang+(b.sp>0?Math.PI/2:-Math.PI/2);
    var fx=Math.sin(hd),fz=Math.cos(hd),rx=fz,rz=-fx;
    var glide=Math.sin(t*.31+b.ph*2)>.25;   /* 扇一阵滑一阵 */
    var flap=glide?.18:Math.sin(t*7.5+b.ph)*.75;
    var bank=b.sp>0?.35:-.35;                /* 盘旋压坡度 */
    var base=i*18*3,verts=[
      x+fx*.3,y,z+fz*.3, x-rx*.1,y-.02,z-rz*.1, x+rx*.1,y-.02,z+rz*.1,
      x-rx*.1,y-.02,z-rz*.1, x+rx*.1,y-.02,z+rz*.1, x-fx*.2,y,z-fz*.2,
      /* 头+粗喙 */ x+fx*.44,y+.03,z+fz*.44,
        x+fx*.24-rx*.06,y+.05,z+fz*.24-rz*.06, x+fx*.24+rx*.06,y+.05,z+fz*.24+rz*.06,
      /* 扇形尾 */ x-fx*.18-rx*.09,y,z-fz*.18-rz*.09,
        x-fx*.18+rx*.09,y,z-fz*.18+rz*.09, x-fx*.42,y-.02,z-fz*.42];
    [-1,1].forEach(function(sd){
      var tipX=x+rx*sd*Math.cos(flap)*.52,tipZ=z+rz*sd*Math.cos(flap)*.52,
          tipY=y+.04+Math.sin(flap)*.3+bank*sd*.14;
      verts.push(x+fx*.12,y+.04,z+fz*.12, tipX,tipY,tipZ, x-fx*.16,y+.02,z-fz*.16);
    });
    for(var k=0;k<54;k++)pos.array[base+k]=verts[k];
  });
  pos.needsUpdate=true;
  if(!__crowToasted&&__crowLevel>.5&&nearest<80&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __crowToasted=true;
    toast("乌鸦归巢","天快黑了，一群乌鸦绕着大树盘旋着往下落，哇哇叫着找今晚的枝头。");
  }
}

/* ============ 活校园: 戴胜/白鹡鸰/啄木鸟 (2026-12-23 A77/A78/A79) ============
   草坪边有斑鸠 (A74)、绿篱边冬天有麻雀 (A59)、树梢有喜鹊 (A71),
   河南校园里还缺三样一眼能认的: 春天草坪上顶着扇子冠、长嘴往
   土里探的戴胜; 雨后湿地上小跑、长尾巴不停上下摆的白鹡鸰;
   一年到头抱着树干笃笃笃敲的啄木鸟。这批补上, 都接现有
   绿篱/树冠登记表与季节判定, 不编新地理:
   A77 春日戴胜——春 (mild) 最多、夏秋零星、冬天南迁不在,
       绿篱边草地踱步探土, 受惊冠羽扇子一样打开飞走;
   A78 雨后白鹡鸰——地面够湿 (02c2 __wet) 才到湿地边小跑
       啄虫, 长尾上下摆个不停, 一年到头都在、冬天少些;
   A79 树干啄木鸟——全年白天抱既有树干, 一阵阵笃笃敲
       (合成敲击声按距离衰减), 敲够了波浪式飞到另一棵。
   证据档位: 通用生活常识 (戴胜/白鹡鸰/啄木鸟), 非校园事实;
   绿篱与树干为既有登记表。 */
/*__HOOPOE_PURE__*/
function hoopoeLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="mild"?1:seasonKey==="summer"?.5:
           seasonKey==="cold"?.3:0;       /* 冬天南迁, 校园里没有 */
  return base*__ffRamp((sunEl+2)/5);        /* 入夜回巢 */
}
function wagtailLevel(wet,seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="snow")return 0;
  var lv=__ffRamp(((wet||0)-.18)/.45);      /* 地面够湿才来湿地边 */
  if(wx==="rain")lv*=.55;                   /* 雨正下着躲一躲, 雨后最多 */
  if(wx==="fog")lv*=.7;
  if(seasonKey==="winter")lv*=.45;          /* 一年到头都在, 冬天少些 */
  return lv*__ffRamp((sunEl+2)/5);
}
function woodpeckerLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="winter"||seasonKey==="cold"?1:
           seasonKey==="mild"?.8:.6;        /* 全年在, 冷天最显眼 */
  return base*__ffRamp((sunEl+2)/5);
}
/*__HOOPOE_PURE_END__*/

function __birdMesh(N,vertsPer,colorFn){
  var pos=new Float32Array(N*vertsPer*3),col=new Float32Array(N*vertsPer*3);
  for(var j=0;j<N;j++)for(var v=0;v<vertsPer;v++){
    var c=colorFn(v);
    col[(j*vertsPer+v)*3]=c.r;col[(j*vertsPer+v)*3+1]=c.g;col[(j*vertsPer+v)*3+2]=c.b;
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  var m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  m.frustumCulled=false;m.visible=false;m.renderOrder=6;scene.add(m);
  return m;
}
function __birdCall(distM,f0,f1,dur,gainMax,type){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{
    var t0=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
    o.type=type||"sine";
    o.frequency.setValueAtTime(f0,t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(60,f1),t0+dur);
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(
      Math.max(.004,Math.min(gainMax,5/(distM+26))),t0+.03);
    g.gain.exponentialRampToValueAtTime(.001,t0+dur);
    o.connect(g).connect(audioOut());o.start(t0);o.stop(t0+dur+.03);
  }catch(e){}
}
function __groundBirdStep(b,i,dt,t,px,pz,fleeR,speed,range,people){
  /* 与斑鸠同套地面鸟步态: 受惊飞到另一片绿篱边, 平时踱着觅食。
     受惊认最近的人 (同学也惊、天上玩家不惊), 落点避全体;
     dP 仍是玩家距离, 只给叫声/发现提示用 (A248)。 */
  var dP=Math.hypot(px-b.x,pz-b.z),y=.15,flying=false;
  var dNear=nearestPersonXZ(b.x,b.z,people||[],fleeR,__faunaNear).d;
  if(b.fly>0){
    b.fly+=dt/b.flyDur;
    var u=Math.min(1,b.fly);
    b.x=b.fx+(b.tx-b.fx)*u;b.z=b.fz+(b.tz-b.fz)*u;
    y=.15+Math.sin(u*Math.PI)*2.4;
    b.hd=Math.atan2(b.tx-b.fx,b.tz-b.fz);flying=true;
    if(u>=1){b.fly=0;b.timer=2+((i*17)%9)}
  }else if(dNear<fleeR){
    var cand=b.anchors.filter(function(a){
      return personAnchorClear(a[0],a[1],people||[],16)});
    var a=cand.length?cand[(i*5+Math.floor(t))%cand.length]
                     :b.anchors[(b.ai+3)%b.anchors.length];
    b.ai=b.anchors.indexOf(a);
    b.fx=b.x;b.fz=b.z;b.tx=a[0]+b.ox;b.tz=a[1]+b.oz;
    b.flyDur=Math.max(.9,Math.hypot(b.tx-b.fx,b.tz-b.fz)/8.5);
    b.fly=.0001;flying=true;
  }else{
    b.timer-=dt;
    if(b.timer<=0){
      b.timer=2+((i*29)%11);
      var an=b.anchors[b.ai];
      b.tx=an[0]+b.ox+Math.sin(i*7.9+t*.19)*range;
      b.tz=an[1]+b.oz+Math.cos(i*4.7+t*.23)*range*.75;
    }
    var dx=b.tx-b.x,dz=b.tz-b.z,d=Math.hypot(dx,dz);
    if(d>.22){b.hd=Math.atan2(dx,dz);b.x+=dx/d*speed*dt;b.z+=dz/d*speed*dt}
  }
  return {y:y,flying:flying,dP:dP};
}

/* ---- A77 春日戴胜: 扇子冠+长嘴探土, 一份几何 CPU 扇翅 ---- */
var __hoopoes=null,__hoopoeData=[],__hoopoeLevel=0,__hoopoeToasted=false;
function __buildHoopoes(){
  var anchors=__doveAnchors(),N=4;
  var tan=new THREE.Color(0xc98a52),wingB=new THREE.Color(0x22202a),
      wingW=new THREE.Color(0xf0e9da),crest=new THREE.Color(0xd9903f),
      tipB=new THREE.Color(0x1c1a20);
  __hoopoes=__birdMesh(N,33,function(v){
    return v<6?tan:v<9?tan:v<18?crest:v<21?tipB:
           v<27?(v%2?wingB:wingW):wingB;   /* 身6/头3/冠9/冠尖3/双翅6/尾6 */
  });
  for(var j=0;j<N;j++){
    var a=anchors[(j*2+1)%anchors.length];
    __hoopoeData.push({anchors:anchors,ai:(j*2+1)%anchors.length,
      ox:-2.2,oz:2.6,x:a[0]-2.2,z:a[1]+2.6,tx:a[0]-2.2,tz:a[1]+2.6,
      fx:0,fz:0,fly:0,flyDur:1,hd:j*1.71,ph:j*2.39,timer:2+j*2.1,call:6+j*5});
  }
}
function updateHoopoes(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=hoopoeLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__hoopoes)__buildHoopoes();
  if(!__hoopoes)return;
  __hoopoeLevel+=(target-__hoopoeLevel)*Math.min(1,dt*1.2);
  __hoopoes.visible=__hoopoeLevel>.02;
  if(!__hoopoes.visible)return;
  __hoopoes.material.opacity=.97*Math.min(1,__hoopoeLevel*1.8);
  var pos=__hoopoes.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __hoopoeData.forEach(function(b,i){
    var st=__groundBirdStep(b,i,dt,t,px,pz,4.2,.5,3.8,people);
    var y=st.y,flying=st.flying;
    if(st.dP<nearest)nearest=st.dP;
    b.call-=dt;
    if(b.call<=0){
      b.call=9+((i*37)%17);
      if(!flying&&st.dP<50&&__hoopoeLevel>.4){   /* 咕咕咕三声低鸣 */
        __birdCall(st.dP,640,560,.16,.032);
        setTimeout(function(){__birdCall(st.dP,640,560,.16,.032)},280);
        setTimeout(function(){__birdCall(st.dP,620,540,.18,.03)},560);
      }
    }
    var fx=Math.sin(b.hd),fz=Math.cos(b.hd),rx=fz,rz=-fx;
    /* 长嘴往土里探: 一阵阵低头, 冠羽平时收着、受惊/探土时张开 */
    var probe=flying?0:Math.max(0,Math.sin(t*2.3+b.ph*3))*.11;
    var fan=flying?1:.35+.4*Math.max(0,Math.sin(t*2.3+b.ph*3));
    var x=b.x,z=b.z,flap=flying?Math.sin(t*13+b.ph)*.95:.12;
    var hx=x+fx*.16,hz=z+fz*.16,hy=y+.17-probe;
    var verts=[
      x+fx*.16,y+.07,z+fz*.16, x-rx*.07,y+.05,z-rz*.07, x+rx*.07,y+.05,z+rz*.07,
      x-rx*.07,y+.05,z-rz*.07, x+rx*.07,y+.05,z+rz*.07, x-fx*.13,y+.05,z-fz*.13,
      /* 头+长弯嘴 */ hx+fx*.2,hy-.05-probe*.6,hz+fz*.2,
        hx-rx*.04,hy,hz-rz*.04, hx+rx*.04,hy,hz+rz*.04];
    for(var k=-1;k<=1;k++){               /* 扇子冠: 三片羽冠张开 */
      var ca=k*.55*fan,cx2=hx+fx*Math.sin(ca-.5)*.13,
          cz2=hz+fz*Math.sin(ca-.5)*.13,cy2=hy+Math.cos(ca-.5)*.15;
      verts.push(hx,hy+.02,hz, cx2-rx*.028,cy2,cz2-rz*.028,
                 cx2+rx*.028,cy2,cz2+rz*.028);
    }
    verts.push(hx-fx*.02,hy+.19*fan,hz-fz*.02,
      hx-rx*.05,hy+.13*fan,hz-rz*.05, hx+rx*.05,hy+.13*fan,hz+rz*.05);
    [-1,1].forEach(function(sd){          /* 黑白条纹翅 */
      var tipX=x+rx*sd*Math.cos(flap)*.34,tipZ=z+rz*sd*Math.cos(flap)*.34,
          tipY=y+.08+Math.sin(flap)*.22;
      verts.push(x+fx*.07,y+.08,z+fz*.07, tipX,tipY,tipZ, x-fx*.1,y+.05,z-fz*.1);
    });
    verts.push(x-fx*.12-rx*.045,y+.05,z-fz*.12-rz*.045,
      x-fx*.32-rx*.05,y+.03,z-fz*.32-rz*.05, x-fx*.12+rx*.045,y+.05,z-fz*.12+rz*.045,
      x-fx*.12+rx*.045,y+.05,z-fz*.12+rz*.045,
      x-fx*.32-rx*.05,y+.03,z-fz*.32-rz*.05, x-fx*.32+rx*.05,y+.03,z-fz*.32+rz*.05);
    var base=i*33*3;
    for(var q=0;q<99;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__hoopoeToasted&&__hoopoeLevel>.5&&nearest<42&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __hoopoeToasted=true;
    toast("草坪上的戴胜","一只戴胜顶着扇子一样的冠羽，长嘴一下下往土里探——春天它才回河南，冬天不在。");
  }
}

/* ---- A78 雨后白鹡鸰: 湿地边小跑, 长尾上下摆 ---- */
var __wagtails=null,__wagtailData=[],__wagtailLevel=0,__wagtailToasted=false;
function __buildWagtails(){
  var anchors=__doveAnchors(),N=5;
  var white=new THREE.Color(0xf2f0ea),black=new THREE.Color(0x1e2026),
      grey=new THREE.Color(0x8b9099);
  __wagtails=__birdMesh(N,24,function(v){
    return v<6?white:v<9?black:v<15?grey:v<18?white:black;
    /* 白腹身6/黑头3/灰翅6/白尾基3/黑长尾6 */
  });
  for(var j=0;j<N;j++){
    var a=anchors[(j+2)%anchors.length];
    __wagtailData.push({anchors:anchors,ai:(j+2)%anchors.length,
      ox:2.8,oz:-2.4,x:a[0]+2.8,z:a[1]-2.4,tx:a[0]+2.8,tz:a[1]-2.4,
      fx:0,fz:0,fly:0,flyDur:1,hd:j*2.13,ph:j*3.07,timer:1+j*1.3,call:4+j*3});
  }
}
function updateWagtails(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var wet=(typeof __wet!=="undefined")?__wet:0;
  var target=wagtailLevel(wet,window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__wagtails)__buildWagtails();
  if(!__wagtails)return;
  __wagtailLevel+=(target-__wagtailLevel)*Math.min(1,dt*1.4);
  __wagtails.visible=__wagtailLevel>.02;
  if(!__wagtails.visible)return;
  __wagtails.material.opacity=.97*Math.min(1,__wagtailLevel*1.8);
  var pos=__wagtails.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __wagtailData.forEach(function(b,i){
    var st=__groundBirdStep(b,i,dt,t,px,pz,3.4,.95,4.4,people); /* 小跑比斑鸠快 */
    var y=st.y,flying=st.flying;
    if(st.dP<nearest)nearest=st.dP;
    b.call-=dt;
    if(b.call<=0){
      b.call=6+((i*41)%15);
      if(st.dP<40&&__wagtailLevel>.4)__birdCall(st.dP,3200,2600,.09,.02);
    }
    var fx=Math.sin(b.hd),fz=Math.cos(b.hd),rx=fz,rz=-fx;
    var wag=flying?.05:Math.sin(t*7.5+b.ph)*.075;  /* 长尾上下摆个不停 */
    var peck=flying?0:Math.max(0,Math.sin(t*3.1+b.ph*2))*.06;
    var x=b.x,z=b.z,flap=flying?Math.sin(t*16+b.ph)*.9:.1;
    var verts=[
      x+fx*.13,y+.06,z+fz*.13, x-rx*.055,y+.04,z-rz*.055, x+rx*.055,y+.04,z+rz*.055,
      x-rx*.055,y+.04,z-rz*.055, x+rx*.055,y+.04,z+rz*.055, x-fx*.1,y+.04,z-fz*.1,
      /* 黑头白脸 */ x+fx*.19,y+.13-peck,z+fz*.19,
        x+fx*.1-rx*.035,y+.09-peck*.5,z+fz*.1-rz*.035,
        x+fx*.1+rx*.035,y+.09-peck*.5,z+fz*.1+rz*.035];
    [-1,1].forEach(function(sd){
      var tipX=x+rx*sd*Math.cos(flap)*.24,tipZ=z+rz*sd*Math.cos(flap)*.24,
          tipY=y+.06+Math.sin(flap)*.16;
      verts.push(x+fx*.05,y+.06,z+fz*.05, tipX,tipY,tipZ, x-fx*.08,y+.04,z-fz*.08);
    });
    verts.push(x-fx*.09-rx*.035,y+.045,z-fz*.09-rz*.035,
      x-fx*.09+rx*.035,y+.045,z-fz*.09+rz*.035, x-fx*.16,y+.04+wag*.4,z-fz*.16,
      /* 黑长尾 */ x-fx*.14-rx*.03,y+.04+wag*.4,z-fz*.14-rz*.03,
      x-fx*.34-rx*.035,y+.03+wag,z-fz*.34-rz*.035, x-fx*.14+rx*.03,y+.04+wag*.4,z-fz*.14+rz*.03,
      x-fx*.14+rx*.03,y+.04+wag*.4,z-fz*.14+rz*.03,
      x-fx*.34-rx*.035,y+.03+wag,z-fz*.34-rz*.035, x-fx*.34+rx*.035,y+.03+wag,z-fz*.34+rz*.035);
    var base=i*24*3;
    for(var q=0;q<72;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__wagtailToasted&&__wagtailLevel>.5&&nearest<40&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __wagtailToasted=true;
    toast("雨后的白鹡鸰","湿地上几只白鹡鸰小跑着啄虫，长尾巴上下摆个不停——雨一停它们就来。");
  }
}

/* ---- A79 树干啄木鸟: 抱干笃笃敲, 波浪式换树 ---- */
var __peckers=null,__peckerData=[],__peckerLevel=0,__peckerToasted=false;
function __peckerTrees(){
  var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
  var trees=crowns.filter(function(c){return c.kind!=="pine"&&c.r>2});
  var picked=[];
  if(trees.length>=6){
    var stride=Math.max(1,Math.floor(trees.length/6));
    for(var i=0;i<trees.length&&picked.length<6;i+=stride)
      picked.push([trees[i].x,trees[i].z]);
  }else picked=[[72,-20],[112,36],[28,-52],[-30,-44],[92,8],[57,90]];
  return picked;
}
function __buildPeckers(){
  var trees=__peckerTrees(),N=3;
  var black=new THREE.Color(0x1e2026),white=new THREE.Color(0xf0ece2),
      red=new THREE.Color(0xc23b2e);
  __peckers=__birdMesh(N,21,function(v){
    return v<6?white:v<9?red:v<15?black:white;
    /* 白腹身6/红冠头3/黑翅尾6/白斑6 */
  });
  for(var j=0;j<N;j++){
    var tr=trees[j*2%trees.length];
    __peckerData.push({trees:trees,ti:j*2%trees.length,
      x:tr[0],z:tr[1],ang:j*2.4,h:2.2+j*.9,fx:0,fz:0,fh:0,
      tx:tr[0],tz:tr[1],th:2.2+j*.9,fly:0,flyDur:1,
      ph:j*2.87,timer:7+j*6,knock:2+j*3});
  }
}
function __peckerKnock(distM){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{                                   /* 笃笃笃: 一串短敲 */
    var t0=AC.currentTime,g=AC.createGain();
    g.gain.value=Math.max(.005,Math.min(.04,7/(distM+24)));
    g.connect(audioOut());
    for(var k=0;k<7;k++){
      var o=AC.createOscillator(),og=AC.createGain(),st=t0+k*.075;
      o.type="square";o.frequency.value=1500-k*60;
      og.gain.setValueAtTime(.7,st);
      og.gain.exponentialRampToValueAtTime(.001,st+.035);
      o.connect(og).connect(g);o.start(st);o.stop(st+.05);
    }
  }catch(e){}
}
function updatePeckers(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=woodpeckerLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__peckers)__buildPeckers();
  if(!__peckers)return;
  __peckerLevel+=(target-__peckerLevel)*Math.min(1,dt*1.1);
  __peckers.visible=__peckerLevel>.02;
  if(!__peckers.visible)return;
  __peckers.material.opacity=.97*Math.min(1,__peckerLevel*1.8);
  var pos=__peckers.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __peckerData.forEach(function(b,i){
    var flying=false,x,z,y,hd;
    if(b.fly>0){                          /* 波浪式飞到另一棵树 */
      b.fly+=dt/b.flyDur;
      var u=Math.min(1,b.fly);
      x=b.fx+(b.tx-b.fx)*u;z=b.fz+(b.tz-b.fz)*u;
      y=b.fh+(b.th-b.fh)*u+Math.sin(u*Math.PI)*2.2+Math.sin(u*22)*.35;
      hd=Math.atan2(b.tx-b.fx,b.tz-b.fz);flying=true;
      if(u>=1){b.fly=0;b.x=b.tx;b.z=b.tz;b.h=b.th;b.timer=8+((i*19)%13)}
    }else{
      b.timer-=dt;
      if(b.timer<=0){                     /* 敲够了换一棵 */
        var cand=b.trees.filter(function(tr){
          return personAnchorClear(tr[0],tr[1],people,14)});
        var tr=cand.length?cand[(i*3+Math.floor(t*.1))%cand.length]
                          :b.trees[(b.ti+2)%b.trees.length];
        b.ti=b.trees.indexOf(tr);
        b.fx=b.x+Math.cos(b.ang)*.22;b.fz=b.z+Math.sin(b.ang)*.22;b.fh=b.h;
        b.tx=tr[0];b.tz=tr[1];b.th=2+((i*23)%17)/10;
        b.flyDur=Math.max(1.2,Math.hypot(b.tx-b.fx,b.tz-b.fz)/9);
        b.fly=.0001;flying=true;x=b.fx;z=b.fz;y=b.fh;hd=b.ang;
      }else{                              /* 抱着树干, 慢慢往上挪 */
        b.ang+=dt*.05*Math.sin(t*.3+b.ph);
        b.h+=Math.sin(t*.22+b.ph)*dt*.12;
        if(b.h<1.6)b.h=1.6;if(b.h>4.6)b.h=4.6;
        x=b.x+Math.cos(b.ang)*.22;z=b.z+Math.sin(b.ang)*.22;y=b.h;
        hd=b.ang+Math.PI/2;
      }
    }
    var dP=Math.hypot(px-x,pz-z);
    if(dP<nearest)nearest=dP;
    b.knock-=dt;
    if(b.knock<=0){
      b.knock=5+((i*31)%14);
      if(!flying&&dP<55&&__peckerLevel>.4)__peckerKnock(dP);
    }
    var fx=Math.sin(hd),fz=Math.cos(hd),rx=fz,rz=-fx;
    /* 抱干时身子贴干斜着、尾巴撑住; 敲击一阵阵点头 */
    var burst=flying?0:(Math.sin(t*.9+b.ph*2)>.35?1:0);
    var nod=burst?Math.abs(Math.sin(t*26+b.ph))*.05:0;
    var lean=flying?0:.1,flap=flying?Math.sin(t*15+b.ph)*.9:.08;
    var hx=x+(flying?fx*.15:Math.cos(b.ang)*(.1+nod)),
        hz=z+(flying?fz*.15:Math.sin(b.ang)*(.1+nod)),hy=y+.24-nod*.4;
    var verts=[
      hx,hy,hz, x-rx*.06,y+.02,z-rz*.06, x+rx*.06,y+.02,z+rz*.06,
      x-rx*.06,y+.02,z-rz*.06, x+rx*.06,y+.02,z+rz*.06,
      x-(flying?fx:Math.cos(b.ang))*.05,y-.16,z-(flying?fz:Math.sin(b.ang))*.05,
      /* 红冠头+尖嘴 */ hx+(flying?fx:Math.cos(b.ang))*.13,hy+.03,
        hz+(flying?fz:Math.sin(b.ang))*.13,
        hx-rx*.04,hy+.05,hz-rz*.04, hx+rx*.04,hy+.05,hz+rz*.04];
    [-1,1].forEach(function(sd){
      var tipX=x+rx*sd*Math.cos(flap)*(flying?.3:.09),
          tipZ=z+rz*sd*Math.cos(flap)*(flying?.3:.09),
          tipY=y+.1+Math.sin(flap)*(flying?.18:.02)-lean;
      verts.push(x,y+.14,z, tipX,tipY,tipZ, x,y-.06,z);
    });
    verts.push(x-rx*.05,y+.16,z-rz*.05, x+rx*.05,y+.16,z+rz*.05, x,y+.05,z,
      x-rx*.045,y+.02,z-rz*.045, x+rx*.045,y+.02,z+rz*.045, x,y-.1,z);
    var base=i*21*3;
    for(var q=0;q<63;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__peckerToasted&&__peckerLevel>.5&&nearest<48&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __peckerToasted=true;
    toast("树干上的啄木鸟","笃笃笃——一只啄木鸟抱着树干敲虫子，红冠子一抖一抖，敲够了飞去下一棵。");
  }
}

/* ============ 活校园: 蚱蜢/贴地雾/猫头鹰 (2026-12-23 A80/A81/A82) ============
   白天草坪边鸟都齐了, 草丛本身还是死的: 夏秋走过绿篱边,
   该有蚱蜢一片片惊跳起来。清晨操场跑道上该有一层贴地薄雾,
   太阳一高自己散。夏夜绿篱边有萤火虫、灯下有蝙蝠, 树梢上
   还缺一声猫头鹰。这批补三样, 都接现有绿篱/树冠登记表与
   季节判定, 不编新地理:
   A80 夏秋草丛蚱蜢——夏最多、春秋零星、冬天没有, 人走近
       1.6m 内惊跳开 (翅膀一闪), 平时藏在草里偶尔唧唧叫;
   A81 秋晨贴地雾——冷季清晨最重、太阳高过约 7° 散完,
       操场跑道与草坪上贴地飘, 跟全校风场慢慢挪;
       大雾天气本身已有 (A50), 那时不叠;
   A82 夏夜猫头鹰——春末到夏入夜蹲大树冠顶, 头慢慢转、
       眼睛反光, 隔一阵低低咕两声, 偶尔无声滑翔换一棵树。
   证据档位: 通用生活常识 (蚱蜢/晨雾/猫头鹰), 非校园事实;
   绿篱、树冠、操场中心为既有登记表与参数。 */
/*__GRASSHOPPER_PURE__*/
function grasshopperLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.55:
           seasonKey==="cold"?.25:0;        /* 冬天草里没有蚱蜢 */
  return base*__ffRamp((sunEl+1)/5);         /* 白天才跳, 入夜藏好 */
}
function groundMistLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="cold"?1:seasonKey==="mild"?.6:
           seasonKey==="winter"?.45:.3;     /* 秋晨最重, 夏晨最轻 */
  var dawn=__ffRamp((sunEl+5)/4)*(1-__ffRamp((sunEl-2)/5));
  return base*dawn;                          /* 日出前后那阵, 太阳高了散 */
}
function owlLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="summer"||seasonKey==="mild"?1:
           seasonKey==="cold"?.6:.4;        /* 全年在, 春夏最常听见 */
  var duskIn=__ffRamp((1.5-sunEl)/5);        /* 天黑透了才开口 */
  var deep=.7+.3*__ffRamp((sunEl+20)/8);     /* 深夜也不全歇 */
  return base*duskIn*deep;
}
/*__GRASSHOPPER_PURE_END__*/

/* ---- A80 夏秋草丛蚱蜢: 藏草里, 人近惊跳 ---- */
var __hoppers=null,__hopperData=[],__hopperLevel=0,__hopperToasted=false;
function __buildHoppers(){
  var anchors=__doveAnchors(),N=26;
  var green=new THREE.Color(0x5d7a35),dark=new THREE.Color(0x3d5222),
      wing=new THREE.Color(0xb9c48a);
  __hoppers=__birdMesh(N,15,function(v){
    return v<6?green:v<9?dark:v<12?wing:dark;
    /* 身6/头3/翅3/后腿3 */
  });
  var sd=20261280;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    var x=a[0]+(R()-.5)*7,z=a[1]+(R()-.5)*7;
    __hopperData.push({x:x,z:z,fx:x,fz:z,tx:x,tz:z,jump:0,jumpDur:.55,
      hd:R()*6.28,ph:R()*6.28,chirp:3+R()*14,rest:R()*4});
  }
}
function updateHoppers(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=grasshopperLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__hoppers)__buildHoppers();
  if(!__hoppers)return;
  __hopperLevel+=(target-__hopperLevel)*Math.min(1,dt*1.3);
  __hoppers.visible=__hopperLevel>.02;
  if(!__hoppers.visible)return;
  __hoppers.material.opacity=.96*Math.min(1,__hopperLevel*1.8);
  var pos=__hoppers.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __hopperData.forEach(function(b,i){
    var y=.1,jumping=false;
    var dP=Math.hypot(px-b.x,pz-b.z);
    var near=nearestPersonXZ(b.x,b.z,people,1.6,__faunaNear),
        dNear=near.d,nx=near.x,nz=near.z;
    if(b.jump>0){                          /* 惊跳: 抛物线窜开两三米 */
      b.jump+=dt/b.jumpDur;
      var u=Math.min(1,b.jump);
      b.x=b.fx+(b.tx-b.fx)*u;b.z=b.fz+(b.tz-b.fz)*u;
      y=.1+Math.sin(u*Math.PI)*.85;jumping=true;
      if(u>=1){b.jump=0;b.rest=1.5+((i*13)%7)}
    }else if(dNear<1.6&&__hopperLevel>.3){
      var away=Math.atan2(b.x-nx,b.z-nz)+Math.sin(i*7.3+t)*.7;
      b.hd=away;b.fx=b.x;b.fz=b.z;
      var dist=2.2+((i*17)%10)/7;
      b.tx=b.x+Math.sin(away)*dist;b.tz=b.z+Math.cos(away)*dist;
      b.jump=.0001;jumping=true;
    }else{
      b.rest-=dt;
      if(b.rest<=0){                       /* 没人惊它也偶尔挪个窝 */
        b.rest=4+((i*19)%11);
        b.hd+=Math.sin(t*.7+b.ph)*1.4;
        b.fx=b.x;b.fz=b.z;
        b.tx=b.x+Math.sin(b.hd)*1.1;b.tz=b.z+Math.cos(b.hd)*1.1;
        b.jump=.0001;b.jumpDur=.45;jumping=true;
      }
      b.chirp-=dt;
      if(b.chirp<=0){
        b.chirp=7+((i*29)%19);
        if(dP<26&&__hopperLevel>.4)__birdCall(dP,4600,4200,.14,.014,"triangle");
      }
    }
    if(dP<nearest)nearest=dP;
    var fx=Math.sin(b.hd),fz=Math.cos(b.hd),rx=fz,rz=-fx;
    var x=b.x,z=b.z,spread=jumping?.16:.045;   /* 跳起来翅膀才张开 */
    var verts=[
      x+fx*.09,y+.03,z+fz*.09, x-rx*.03,y,z-rz*.03, x+rx*.03,y,z+rz*.03,
      x-rx*.03,y,z-rz*.03, x+rx*.03,y,z+rz*.03, x-fx*.11,y+.015,z-fz*.11,
      /* 头 */ x+fx*.14,y+.07,z+fz*.14,
        x+fx*.07-rx*.025,y+.04,z+fz*.07-rz*.025,
        x+fx*.07+rx*.025,y+.04,z+fz*.07+rz*.025,
      /* 翅: 跳时一闪 */ x-fx*.02,y+.05,z-fz*.02,
        x-fx*.16-rx*spread,y+.02,z-fz*.16-rz*spread,
        x-fx*.16+rx*spread,y+.02,z-fz*.16+rz*spread,
      /* 后腿折着 */ x-fx*.04-rx*.05,y+.06,z-fz*.04-rz*.05,
        x-fx*.04+rx*.05,y+.06,z-fz*.04+rz*.05, x-fx*.13,y-.05,z-fz*.13];
    var base=i*15*3;
    for(var q=0;q<45;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__hopperToasted&&__hopperLevel>.5&&nearest<14&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __hopperToasted=true;
    toast("草丛里的蚱蜢","走过绿篱边，草里一片片蚱蜢惊跳起来，翅膀一闪又落回草里——夏秋才有。");
  }
}

/* ---- A81 秋晨贴地雾: 跑道草坪上一层, 太阳高了散 ---- */
var __groundMist=null,__mistLevel=0,__mistToasted=false;
function __buildGroundMist(){
  var tex=canvasTex(256,128,function(c){
    var gr=c.createLinearGradient(0,0,0,128);
    gr.addColorStop(0,"rgba(226,234,240,0)");
    gr.addColorStop(.55,"rgba(226,234,240,.34)");
    gr.addColorStop(.85,"rgba(232,238,244,.62)");
    gr.addColorStop(1,"rgba(232,238,244,.12)");
    c.fillStyle=gr;c.fillRect(0,0,256,128);
    var side=c.createLinearGradient(0,0,256,0);
    side.addColorStop(0,"rgba(0,0,0,1)");
    side.addColorStop(.25,"rgba(0,0,0,0)");
    side.addColorStop(.75,"rgba(0,0,0,0)");
    side.addColorStop(1,"rgba(0,0,0,1)");
    c.globalCompositeOperation="destination-out";
    c.fillStyle=side;c.fillRect(0,0,256,128);
  });
  var spots=[];
  var sd=20261281;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<14;j++)                    /* 操场跑道与草皮 (中心 -83,-80) */
    spots.push({x:-83+(R()-.5)*78,z:-80+(R()-.5)*140,
      w:20+R()*18,h:2.6+R()*1.8,ph:R()*6.28,sp:.14+R()*.2});
  __doveAnchors().forEach(function(a){     /* 绿篱草坪边也贴一层 */
    spots.push({x:a[0],z:a[1],w:15+R()*10,h:2.2+R()*1.2,
      ph:R()*6.28,sp:.12+R()*.16});
  });
  var geo=new THREE.PlaneGeometry(1,1);
  var mesh=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({
    map:tex,transparent:true,opacity:0,depthWrite:false,
    side:THREE.DoubleSide}),spots.length);
  mesh.frustumCulled=false;mesh.renderOrder=3;mesh.visible=false;
  scene.add(mesh);
  __groundMist={mesh:mesh,spots:spots};
}
function updateGroundMist(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=groundMistLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__groundMist)__buildGroundMist();
  if(!__groundMist)return;
  __mistLevel+=(target-__mistLevel)*Math.min(1,dt*.45);
  var mesh=__groundMist.mesh;
  mesh.visible=__mistLevel>.02;
  if(!mesh.visible)return;
  mesh.material.opacity=.5*__mistLevel;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  var wind=window.__windNow||.3;
  var m4=new THREE.Matrix4(),q=new THREE.Quaternion(),
      e=new THREE.Euler(),v=new THREE.Vector3(),sc=new THREE.Vector3();
  __groundMist.spots.forEach(function(sp,i){
    /* 跟风场往东偏南慢慢挪, 挪远了绕回来; 面始终朝镜头 (圆柱广告牌) */
    var drift=((t*sp.sp*(.5+wind)+sp.ph*7)%36)-18;
    var x=sp.x+drift,z=sp.z+drift*.35;
    var yaw=Math.atan2(camera.position.x-x,camera.position.z-z);
    e.set(0,yaw,0);q.setFromEuler(e);
    var breathe=.85+.3*Math.sin(t*.16+sp.ph*2);
    m4.compose(v.set(x,sp.h*.42,z),q,sc.set(sp.w*breathe,sp.h,1));
    mesh.setMatrixAt(i,m4);
  });
  mesh.instanceMatrix.needsUpdate=true;
  if(!__mistToasted&&__mistLevel>.55&&typeof mode!=="undefined"&&mode!=="menu"&&
     typeof player!=="undefined"&&!(typeof indoor!=="undefined"&&indoor)&&
     Math.hypot(player.position.x+83,player.position.z+80)<95){
    __mistToasted=true;
    toast("操场上的贴地雾","清晨跑道上贴着一层薄雾，脚踝以上是清的——太阳一高它自己就散了。");
  }
}

/* ---- A82 夏夜猫头鹰: 蹲树冠顶, 咕咕两声 ---- */
var __owls=null,__owlData=[],__owlLevel=0,__owlToasted=false;
function __owlTrees(){
  var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
  var big=crowns.filter(function(c){return c.r>2.6});
  var picked=[];
  if(big.length>=4){
    var stride=Math.max(1,Math.floor(big.length/4));
    for(var i=0;i<big.length&&picked.length<4;i+=stride)
      picked.push([big[i].x,big[i].z,big[i].cy+big[i].r*.72]);
  }else picked=[[72,-20,7.5],[112,36,7.5],[-30,-44,7.5],[40,-70,7.5]];
  return picked;
}
function __buildOwls(){
  var trees=__owlTrees(),N=2;
  var brown=new THREE.Color(0x5a4632),pale=new THREE.Color(0xcbb894),
      eye=new THREE.Color(0xf2c14e);
  __owls=__birdMesh(N,24,function(v){
    return v<6?brown:v<9?pale:v<15?eye:v<21?brown:pale;
    /* 身6/脸盘3/眼6/双翅6/尾3 */
  });
  for(var j=0;j<N;j++){
    var tr=trees[j*2%trees.length];
    __owlData.push({trees:trees,ti:j*2%trees.length,
      x:tr[0],z:tr[1],y:tr[2],fx:tr[0],fz:tr[1],fy:tr[2],
      tx:tr[0],tz:tr[1],ty:tr[2],fly:0,flyDur:1,
      hd:j*2.6,ph:j*3.4,timer:16+j*11,hoot:6+j*9});
  }
}
function __owlHoot(distM){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{                                   /* 咕——咕: 低沉两声 */
    var t0=AC.currentTime,g=AC.createGain();
    g.gain.value=Math.max(.006,Math.min(.045,8/(distM+28)));
    g.connect(audioOut());
    [[0,.34],[.55,.42]].forEach(function(n){
      var o=AC.createOscillator(),og=AC.createGain(),st=t0+n[0];
      o.type="sine";
      o.frequency.setValueAtTime(392,st);
      o.frequency.exponentialRampToValueAtTime(349,st+n[1]);
      og.gain.setValueAtTime(0,st);
      og.gain.linearRampToValueAtTime(1,st+.07);
      og.gain.exponentialRampToValueAtTime(.001,st+n[1]);
      o.connect(og).connect(g);o.start(st);o.stop(st+n[1]+.03);
    });
  }catch(e){}
}
function updateOwls(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=owlLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__owls)__buildOwls();
  if(!__owls)return;
  __owlLevel+=(target-__owlLevel)*Math.min(1,dt*.9);
  __owls.visible=__owlLevel>.02;
  if(!__owls.visible)return;
  __owls.material.opacity=.97*Math.min(1,__owlLevel*1.8);
  var pos=__owls.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __owlData.forEach(function(b,i){
    var flying=false,x,z,y;
    if(b.fly>0){                          /* 无声滑翔换一棵树 */
      b.fly+=dt/b.flyDur;
      var u=Math.min(1,b.fly);
      x=b.fx+(b.tx-b.fx)*u;z=b.fz+(b.tz-b.fz)*u;
      y=b.fy+(b.ty-b.fy)*u+Math.sin(u*Math.PI)*2.6;
      b.hd=Math.atan2(b.tx-b.fx,b.tz-b.fz);flying=true;
      if(u>=1){b.fly=0;b.x=b.tx;b.z=b.tz;b.y=b.ty;b.timer=18+((i*23)%17)}
    }else{
      x=b.x;z=b.z;y=b.y;
      b.timer-=dt;
      if(b.timer<=0){
        var cand=b.trees.filter(function(tr){
          return personAnchorClear(tr[0],tr[1],people,18)});
        var tr=cand.length?cand[(i*2+Math.floor(t*.07))%cand.length]
                          :b.trees[(b.ti+1)%b.trees.length];
        b.ti=b.trees.indexOf(tr);
        b.fx=b.x;b.fz=b.z;b.fy=b.y;
        b.tx=tr[0];b.tz=tr[1];b.ty=tr[2];
        b.flyDur=Math.max(1.6,Math.hypot(b.tx-b.fx,b.tz-b.fz)/8);
        b.fly=.0001;flying=true;
      }
    }
    var dP=Math.hypot(px-x,pz-z);
    if(dP<nearest)nearest=dP;
    b.hoot-=dt;
    if(b.hoot<=0){
      b.hoot=11+((i*37)%19);
      if(!flying&&dP<85&&__owlLevel>.4)__owlHoot(dP);
    }
    /* 头慢慢左右转着听动静, 身子不动 */
    var headYaw=flying?b.hd:b.hd+Math.sin(t*.34+b.ph)*.85;
    var fx=Math.sin(b.hd),fz=Math.cos(b.hd),rx=fz,rz=-fx;
    var hx=Math.sin(headYaw),hz=Math.cos(headYaw),hrx=hz,hrz=-hx;
    var flap=flying?Math.sin(t*5.5+b.ph)*.5:.06;   /* 滑翔为主, 扇得慢 */
    var verts=[
      x+fx*.1,y+.12,z+fz*.1, x-rx*.11,y-.14,z-rz*.11, x+rx*.11,y-.14,z+rz*.11,
      x-rx*.11,y-.14,z-rz*.11, x+rx*.11,y-.14,z+rz*.11, x-fx*.08,y-.16,z-fz*.08,
      /* 脸盘 */ x+hx*.15,y+.3,z+hz*.15,
        x+hx*.05-hrx*.1,y+.16,z+hz*.05-hrz*.1,
        x+hx*.05+hrx*.1,y+.16,z+hz*.05+hrz*.1];
    [-1,1].forEach(function(sd){          /* 两只眼睛反光 */
      var ex=x+hx*.16+hrx*sd*.045,ez=z+hz*.16+hrz*sd*.045;
      verts.push(ex,y+.31,ez, ex-hrx*.02,y+.27,ez-hrz*.02,
                 ex+hrx*.02,y+.27,ez+hrz*.02);
    });
    [-1,1].forEach(function(sd){          /* 宽翅 */
      var tipX=x+rx*sd*Math.cos(flap)*(flying?.52:.13),
          tipZ=z+rz*sd*Math.cos(flap)*(flying?.52:.13),
          tipY=y+.08+Math.sin(flap)*(flying?.26:.02);
      verts.push(x+fx*.06,y+.1,z+fz*.06, tipX,tipY,tipZ, x-fx*.1,y-.06,z-fz*.1);
    });
    verts.push(x-fx*.08-rx*.07,y-.14,z-fz*.08-rz*.07,
      x-fx*.08+rx*.07,y-.14,z-fz*.08+rz*.07, x-fx*.2,y-.2,z-fz*.2);
    var base=i*24*3;
    for(var q=0;q<72;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__owlToasted&&__owlLevel>.5&&nearest<70&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __owlToasted=true;
    toast("树梢上的猫头鹰","咕——咕。夜里一只猫头鹰蹲在大树冠顶上，头慢慢转着听动静，春夏最常听见。");
  }
}

/* ============ 活校园: 瓢虫/蟋蟀/树干刷白 (2026-12-23 A83/A84/A85) ============
   春夏绿篱开花有蝴蝶蜜蜂 (A42/A70), 绿篱顶上爬的瓢虫没有;
   秋夜草丛是静的 (蚱蜢 A80 只白天跳), 蟋蟀的唧唧声没有;
   冬天树冠收了霜也结了 (A37/A52), 北方校园入冬给树干刷白
   防冻防虫那一截白没有。这批补三样, 都接现有绿篱/树冠登记表
   与季节判定, 不编新地理:
   A83 春夏绿篱瓢虫——红壳黑点在绿篱顶上慢慢爬, 偶尔张翅
       飞一小段, 人贴太近就飞走; 正午太晒躲一躲;
   A84 秋夜蟋蟀——黄昏起在绿篱边草里唧唧叫, 人走近了
       立刻停声 (真蟋蟀就这样), 走远了再接上;
   A85 冬日树干刷白——非松树干下段一截石灰白, 冬天最白、
       春天只剩残白、夏天褪净, 下雨洇得暗一截。
   证据档位: 通用生活常识 (瓢虫/蟋蟀/刷白), 非校园事实;
   绿篱、树干为既有登记表。 */
/*__LADYBUG_PURE__*/
function ladybugLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="mild"?1:seasonKey==="summer"?.8:
           seasonKey==="cold"?.25:0;        /* 冬天绿篱上没有瓢虫 */
  var noon=seasonKey==="summer"?1-.35*__ffRamp((sunEl-36)/18):1;
  return base*noon*__ffRamp((sunEl+1)/5);   /* 白天才爬, 夏日正午躲晒 */
}
function cricketLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="cold"?1:seasonKey==="mild"?.5:
           seasonKey==="summer"?.35:0;      /* 秋夜最闹, 冬天没了 */
  var duskIn=__ffRamp((7-sunEl)/7);         /* 太阳贴边就起声 */
  var deep=.55+.45*__ffRamp((sunEl+16)/8);  /* 深夜弱一截不全停 */
  return base*duskIn*deep;
}
function whitewashLevel(seasonKey,wx,snowy){
  var base=seasonKey==="winter"?1:seasonKey==="cold"?.85:
           seasonKey==="mild"?.3:0;         /* 入冬刷上, 春天残白, 夏褪净 */
  if(wx==="rain")base*=.72;                 /* 雨水洇湿石灰, 暗一截 */
  return base;
}
/*__LADYBUG_PURE_END__*/

/* ---- A83 春夏绿篱瓢虫: 红壳黑点, 爬一爬飞一段 ---- */
var __ladybugs=null,__ladyData=[],__ladyLevel=0,__ladyToasted=false;
function __buildLadybugs(){
  var anchors=__doveAnchors(),N=22;
  var red=new THREE.Color(0xc23a2a),black=new THREE.Color(0x1c1a18);
  __ladybugs=__birdMesh(N,15,function(v){
    return v<6?red:black;                 /* 红壳6/黑头3/两颗黑点6 */
  });
  var sd=20261283;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var k=0;k<N;k++){
    var a=anchors[k%anchors.length];
    var x=a[0]+(R()-.5)*2.4,z=a[1]+(R()-.5)*2.4;
    __ladyData.push({ax:a[0],az:a[1],x:x,z:z,fx:x,fz:z,tx:x,tz:z,
      fly:0,flyDur:.8,hd:R()*6.28,ph:R()*6.28,timer:R()*5});
  }
}
function updateLadybugs(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=ladybugLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__ladybugs)__buildLadybugs();
  if(!__ladybugs)return;
  __ladyLevel+=(target-__ladyLevel)*Math.min(1,dt*1.1);
  __ladybugs.visible=__ladyLevel>.02;
  if(!__ladybugs.visible)return;
  __ladybugs.material.opacity=.97*Math.min(1,__ladyLevel*1.8);
  var pos=__ladybugs.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __ladyData.forEach(function(b,i){
    var y=.93,flying=false;               /* 绿篱顶约 .9m */
    var dP=Math.hypot(px-b.x,pz-b.z);
    var near=nearestPersonXZ(b.x,b.z,people,.8,__faunaNear),
        dNear=near.d,nx=near.x,nz=near.z;
    if(b.fly>0){                          /* 张翅飞一小段换个位置 */
      b.fly+=dt/b.flyDur;
      var u=Math.min(1,b.fly);
      b.x=b.fx+(b.tx-b.fx)*u;b.z=b.fz+(b.tz-b.fz)*u;
      y=.93+Math.sin(u*Math.PI)*.55;flying=true;
      if(u>=1){b.fly=0;b.timer=3+((i*13)%9)}
    }else if(dNear<.8&&__ladyLevel>.3){   /* 贴太近, 飞走 */
      b.hd=Math.atan2(b.x-nx,b.z-nz);
      b.fx=b.x;b.fz=b.z;
      b.tx=b.ax+Math.sin(b.hd+1.2)*1.1;b.tz=b.az+Math.cos(b.hd+1.2)*1.1;
      b.fly=.0001;b.flyDur=.7;flying=true;
    }else{
      b.timer-=dt;
      if(b.timer<=0){
        b.timer=4+((i*17)%11);
        if((i+Math.floor(t))%4===0){      /* 四分之一时候飞, 其余爬 */
          b.fx=b.x;b.fz=b.z;
          var an=b.ph+t*.13;
          b.tx=b.ax+Math.sin(an)*1.15;b.tz=b.az+Math.cos(an)*1.15;
          b.hd=Math.atan2(b.tx-b.fx,b.tz-b.fz);
          b.fly=.0001;b.flyDur=.9;flying=true;
        }else b.hd+=Math.sin(t*.9+b.ph)*1.8;
      }
      if(!flying){                        /* 慢慢爬, 绕着锚点不跑远 */
        var sp=.045;
        b.x+=Math.sin(b.hd)*sp*dt;b.z+=Math.cos(b.hd)*sp*dt;
        var dx=b.x-b.ax,dz=b.z-b.az,d=Math.hypot(dx,dz);
        if(d>1.35){b.hd=Math.atan2(-dx,-dz);
          b.x=b.ax+dx/d*1.35;b.z=b.az+dz/d*1.35}
      }
    }
    if(dP<nearest)nearest=dP;
    var fx=Math.sin(b.hd),fz=Math.cos(b.hd),rx=fz,rz=-fx;
    var x=b.x,z=b.z,spread=flying?.075:.032;  /* 飞时壳张开 */
    var verts=[
      x+fx*.045,y+.028,z+fz*.045, x-rx*spread,y,z-rz*spread,
        x+rx*spread,y,z+rz*spread,
      x-rx*spread,y,z-rz*spread, x+rx*spread,y,z+rz*spread,
        x-fx*.05,y+.006,z-fz*.05,
      /* 黑头 */ x+fx*.075,y+.02,z+fz*.075,
        x+fx*.04-rx*.02,y,z+fz*.04-rz*.02,
        x+fx*.04+rx*.02,y,z+fz*.04+rz*.02,
      /* 两颗黑点 */ x-fx*.005-rx*.016,y+.032,z-fz*.005-rz*.016,
        x-fx*.02-rx*.004,y+.026,z-fz*.02-rz*.004,
        x+fx*.008-rx*.026,y+.024,z+fz*.008-rz*.026,
      x-fx*.005+rx*.016,y+.032,z-fz*.005+rz*.016,
        x+fx*.008+rx*.026,y+.024,z+fz*.008+rz*.026,
        x-fx*.02+rx*.004,y+.026,z-fz*.02+rz*.004];
    var base=i*15*3;
    for(var q=0;q<45;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__ladyToasted&&__ladyLevel>.5&&nearest<9&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __ladyToasted=true;
    toast("绿篱顶上的瓢虫","凑近看，绿篱顶上爬着红壳黑点的瓢虫，爬一会儿张开壳飞一小段——春夏才有。");
  }
}

/* ---- A84 秋夜蟋蟀: 草里唧唧, 人近停声 ---- */
var __crickets=null,__cricketData=[],__cricketLevel=0,__cricketToasted=false;
function __buildCrickets(){
  var anchors=__doveAnchors(),N=18;
  var dark=new THREE.Color(0x3a3126),pale=new THREE.Color(0x6b5c40);
  __crickets=__birdMesh(N,12,function(v){
    return v<6?dark:v<9?pale:dark;        /* 身6/翅6 的一半亮 */
  });
  var sd=20261284;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    var x=a[0]+(R()-.5)*6,z=a[1]+(R()-.5)*6;
    __cricketData.push({x:x,z:z,hd:R()*6.28,ph:R()*6.28,
      chirp:R()*2.4,hop:0,fx:x,fz:z,tx:x,tz:z});
  }
}
function __cricketChirp(distM,ph){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{                                   /* 唧唧唧: 高频脉冲串 */
    var t0=AC.currentTime,g=AC.createGain();
    g.gain.value=Math.max(.004,Math.min(.03,6/(distM+24)));
    g.connect(audioOut());
    var f=4100+Math.sin(ph)*350;
    for(var k=0;k<6;k++){
      var o=AC.createOscillator(),og=AC.createGain(),st=t0+k*.07;
      o.type="sine";o.frequency.value=f;
      og.gain.setValueAtTime(0,st);
      og.gain.linearRampToValueAtTime(1,st+.012);
      og.gain.exponentialRampToValueAtTime(.001,st+.05);
      o.connect(og).connect(g);o.start(st);o.stop(st+.06);
    }
  }catch(e){}
}
function updateCrickets(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=cricketLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__crickets)__buildCrickets();
  if(!__crickets)return;
  __cricketLevel+=(target-__cricketLevel)*Math.min(1,dt*1.1);
  __crickets.visible=__cricketLevel>.02;
  if(!__crickets.visible)return;
  __crickets.material.opacity=.95*Math.min(1,__cricketLevel*1.8);
  var pos=__crickets.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __cricketData.forEach(function(b,i){
    var y=.07;
    var dP=Math.hypot(px-b.x,pz-b.z);
    var near=nearestPersonXZ(b.x,b.z,people,2.6,__faunaNear),
        dNear=near.d,nx=near.x,nz=near.z;
    if(b.hop>0){                          /* 受惊小跳一截 */
      b.hop+=dt/.4;
      var u=Math.min(1,b.hop);
      b.x=b.fx+(b.tx-b.fx)*u;b.z=b.fz+(b.tz-b.fz)*u;
      y=.07+Math.sin(u*Math.PI)*.3;
      if(u>=1)b.hop=0;
    }else if(dNear<1.1&&__cricketLevel>.3){
      b.hd=Math.atan2(b.x-nx,b.z-nz)+Math.sin(i*5.1+t)*.6;
      b.fx=b.x;b.fz=b.z;
      b.tx=b.x+Math.sin(b.hd)*1.4;b.tz=b.z+Math.cos(b.hd)*1.4;
      b.hop=.0001;
    }
    if(dP<nearest)nearest=dP;
    b.chirp-=dt;
    if(b.chirp<=0){
      b.chirp=1.6+((i*23)%13)/6;
      /* 人贴近 2.5m 内立刻停声 (同学也算), 走远才接上 */
      if(dNear>2.5&&dP<42&&__cricketLevel>.35)__cricketChirp(dP,b.ph);
    }
    var fx=Math.sin(b.hd),fz=Math.cos(b.hd),rx=fz,rz=-fx;
    var x=b.x,z=b.z;
    var rub=dNear>2.5?Math.sin(t*26+b.ph)*.006:0;  /* 叫时翅膀在抖 */
    var verts=[
      x+fx*.07,y+.03,z+fz*.07, x-rx*.022,y,z-rz*.022, x+rx*.022,y,z+rz*.022,
      x-rx*.022,y,z-rz*.022, x+rx*.022,y,z+rz*.022, x-fx*.085,y+.012,z-fz*.085,
      /* 翅 */ x,y+.045+rub,z, x-fx*.09-rx*.03,y+.02,z-fz*.09-rz*.03,
        x-fx*.09+rx*.03,y+.02,z-fz*.09+rz*.03,
      /* 触角方向的小头 */ x+fx*.11,y+.045,z+fz*.11,
        x+fx*.06-rx*.018,y+.025,z+fz*.06-rz*.018,
        x+fx*.06+rx*.018,y+.025,z+fz*.06+rz*.018];
    var base=i*12*3;
    for(var q=0;q<36;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__cricketToasted&&__cricketLevel>.5&&nearest<26&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __cricketToasted=true;
    toast("秋夜草丛里的蟋蟀","唧唧——唧唧。绿篱边草里蟋蟀叫成一片，你一走近它就停声，站住不动一会儿又接上。");
  }
}

/* ---- A85 冬日树干刷白: 非松树干下段一截石灰白 ---- */
var __whitewash=null,__washLevel=0,__washToasted=false;
function __buildWhitewash(){
  var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
  var trees=crowns.filter(function(c){return c.kind!=="pine"});
  if(trees.length<8)trees=[{x:72,z:-20,r:3},{x:112,z:36,r:3},
    {x:28,z:-52,r:3},{x:-30,z:-44,r:3},{x:92,z:8,r:3},
    {x:142,z:-1,r:3},{x:57,z:90,r:3},{x:-70,z:66,r:3}];
  var stride=trees.length>420?Math.ceil(trees.length/420):1;
  var picked=trees.filter(function(_,i){return i%stride===0});
  var geo=new THREE.CylinderGeometry(.92,1.08,1,9,1,true);
  __whitewash=new THREE.InstancedMesh(geo,
    __stdMat({color:0xe9e6da,roughness:.92,
      transparent:true,opacity:0}),picked.length);
  var m4=new THREE.Matrix4(),q=new THREE.Quaternion(),
      v=new THREE.Vector3(),sc=new THREE.Vector3();
  picked.forEach(function(tr,j){
    /* 干粗随冠幅粗估 (蝉蜕挂干半径 .16–.21), 刷白略粗于干面 */
    var rr=.185+Math.min(.07,(tr.r||3)*.012)+((j*37)%10)*.0022;
    var h=1.02+((j*53)%10)*.028;          /* 刷到一米出头, 逐棵不齐 */
    m4.compose(v.set(tr.x,h/2-.02,tr.z),q,sc.set(rr,h,rr));
    __whitewash.setMatrixAt(j,m4);
  });
  __whitewash.instanceMatrix.needsUpdate=true;
  __whitewash.frustumCulled=false;__whitewash.visible=false;
  scene.add(__whitewash);
}
function updateWhitewash(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var target=whitewashLevel(window.__clothSeason||"mild",wx,snowy);
  if(target>.01&&!__whitewash)__buildWhitewash();
  if(!__whitewash)return;
  __washLevel+=(target-__washLevel)*Math.min(1,dt*.7);
  __whitewash.visible=__washLevel>.02;
  if(!__whitewash.visible)return;
  __whitewash.material.opacity=.96*Math.min(1,__washLevel*1.6);
  if(!__washToasted&&__washLevel>.6&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    var px=(typeof player!=="undefined")?player.position.x:1e4,
        pz=(typeof player!=="undefined")?player.position.z:1e4;
    var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
    var near=crowns.some(function(c){
      return c.kind!=="pine"&&Math.hypot(px-c.x,pz-c.z)<16});
    if(near){
      __washToasted=true;
      toast("树干刷了白","入冬给树干下段刷一截石灰白，防冻又防虫——开春慢慢褪，夏天就看不见了。");
    }
  }
}

/* ============ 活校园: 蚂蚁/蚯蚓/树冠落雪 (2026-12-23 A86/A87/A88) ============
   春夏绿篱顶有瓢虫 (A83), 地面上成队搬家的蚂蚁没有;
   雨后蜗牛白鹡鸰都出来了 (A63/A78), 湿土里钻出来的蚯蚓没有;
   雪夜树冠积了雪 (A37), 风一吹/太阳一晒整块往下掉的那一下没有。
   这批补三样, 都接现有绿篱/树冠登记表与季节/湿润度判定,
   不编新地理:
   A86 春夏蚂蚁搬家——绿篱边三条蚁道, 去的空手、回的有的
       举着食物屑, 沿弯道排队走, 下雨立刻收队;
   A87 雨后蚯蚓——地面够湿才钻出土面慢慢蠕动, 人贴太近
       缩成一团, 地面干透钻回去;
   A88 雪后树冠落雪——积雪的树冠时不时掉一团雪下来,
       风大掉得勤、正午太阳晒松了掉得勤, 落地摊成一小片。
   证据档位: 通用生活常识 (蚂蚁/蚯蚓/落雪), 非校园事实;
   绿篱、树冠为既有登记表。 */
/*__ANTWORM_PURE__*/
function antLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.85:
           seasonKey==="cold"?.2:0;         /* 冬天蚁道收了 */
  var noon=seasonKey==="summer"?1-.3*__ffRamp((sunEl-38)/16):1;
  return base*noon*__ffRamp((sunEl+1)/5);   /* 白天搬, 夏日正午歇一歇 */
}
function wormLevel(wet,seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="snow")return 0;
  var base=seasonKey==="winter"?0:seasonKey==="cold"?.45:1;
  var damp=__ffRamp((wet-.32)/.4);          /* 地面够湿才钻出来 */
  var rainNow=wx==="rain"?.6:1;             /* 雨正下着少露头, 雨后最多 */
  var night=.55+.45*__ffRamp((6-sunEl)/8);  /* 黄昏夜里更活跃 */
  return base*damp*rainNow*night;
}
function snowDropLevel(seasonKey,wx,snowy,sunEl){
  if(wx==="rain")return 0;                  /* 暖雨化成滴水, 不成团掉 */
  var base=snowy?1:seasonKey==="winter"?.55:
           seasonKey==="cold"?.3:0;         /* 雪停了冠上还留着雪 */
  if(wx==="fog")base*=.45;
  var noon=.55+.45*__ffRamp((sunEl-4)/22);  /* 正午晒松了掉得勤 */
  return base*noon;
}
/*__ANTWORM_PURE_END__*/

/* ---- A86 春夏蚂蚁搬家: 绿篱边三条蚁道排队走 ---- */
var __ants=null,__antData=[],__antTrails=[],__antLevel=0,__antToasted=false;
function __buildAnts(){
  var anchors=__doveAnchors(),N=54;
  var dark=new THREE.Color(0x2e2118),crumb=new THREE.Color(0xe6d3a3);
  __ants=__birdMesh(N,12,function(v){
    return v<9?dark:crumb;                 /* 身6/头3/食物屑3 */
  });
  for(var k=0;k<3;k++){
    var a=anchors[k%anchors.length],an=k*2.21+.7;
    var ax=a[0]+Math.sin(an)*2.3,az=a[1]+Math.cos(an)*2.3;
    var bx=a[0]-Math.sin(an+.9)*2.6,bz=a[1]-Math.cos(an+.9)*2.6;
    __antTrails.push({ax:ax,az:az,bx:bx,bz:bz,
      cx:(ax+bx)/2+Math.cos(an)*1.1,cz:(az+bz)/2-Math.sin(an)*1.1});
  }
  var sd=20261286;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    __antData.push({trail:j%3,u:R(),dir:j%2?1:-1,
      sp:.055+R()*.035,ph:R()*6.28,carry:R()<.45});
  }
}
function updateAnts(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=antLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__ants)__buildAnts();
  if(!__ants)return;
  __antLevel+=(target-__antLevel)*Math.min(1,dt*1.2);
  __ants.visible=__antLevel>.02;
  if(!__ants.visible)return;
  __ants.material.opacity=.96*Math.min(1,__antLevel*1.8);
  var pos=__ants.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();   /* 脚踩近蚁队散开 (A252) */
  __antData.forEach(function(b,i){
    var tr=__antTrails[b.trail];
    var len=Math.hypot(tr.bx-tr.ax,tr.bz-tr.az)+1.2;
    b.u+=b.dir*b.sp*dt/len*(b.boost?2.2:1);
    if(b.u>1){b.u=1;b.dir=-1;b.carry=(i%3!==0)}   /* 到头叼上屑往回 */
    if(b.u<0){b.u=0;b.dir=1;b.carry=false}        /* 回巢放下再空手去 */
    var u=b.u,w=1-u;
    var x=w*w*tr.ax+2*w*u*tr.cx+u*u*tr.bx;
    var z=w*w*tr.az+2*w*u*tr.cz+u*u*tr.bz;
    var dx=2*w*(tr.cx-tr.ax)+2*u*(tr.bx-tr.cx);
    var dz=2*w*(tr.cz-tr.az)+2*u*(tr.bz-tr.cz);
    var dl=Math.hypot(dx,dz)||1;
    var fx=dx/dl*b.dir,fz=dz/dl*b.dir,rx=fz,rz=-fx;
    var wig=Math.sin(t*9+b.ph)*.035;        /* 队伍不是一条死直线 */
    x+=rx*wig;z+=rz*wig;
    b.boost=fleeOffsetStep(b,x,z,people,.6,.45,0,dt,__faunaNear)<.6;
    x+=b.ox;z+=b.oz;
    var dP=Math.hypot(px-x,pz-z);
    if(dP<nearest)nearest=dP;
    var y=.035,cs=b.carry?.032:0;           /* 举着的食物屑 */
    var verts=[
      x+fx*.05,y+.02,z+fz*.05, x-rx*.02,y,z-rz*.02, x+rx*.02,y,z+rz*.02,
      x-rx*.02,y,z-rz*.02, x+rx*.02,y,z+rz*.02, x-fx*.055,y+.008,z-fz*.055,
      /* 头 */ x+fx*.085,y+.026,z+fz*.085,
        x+fx*.05-rx*.016,y+.01,z+fz*.05-rz*.016,
        x+fx*.05+rx*.016,y+.01,z+fz*.05+rz*.016,
      /* 食物屑 */ x+fx*.1,y+.045+cs,z+fz*.1,
        x+fx*.085-rx*cs,y+.03,z+fz*.085-rz*cs,
        x+fx*.085+rx*cs,y+.03,z+fz*.085+rz*cs];
    var base=i*12*3;
    for(var q=0;q<36;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__antToasted&&__antLevel>.5&&nearest<7&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __antToasted=true;
    toast("绿篱边的蚂蚁队","低头看，蚂蚁排着队沿绿篱边搬家，去的空手、回的举着食物屑——一下雨它们立刻收队。");
  }
}

/* ---- A87 雨后蚯蚓: 湿土里钻出来慢慢蠕动 ---- */
var __worms=null,__wormData=[],__wormLevel=0,__wormToasted=false;
function __buildWorms(){
  var anchors=__doveAnchors(),N=20;
  var pink=new THREE.Color(0xa86a5e),saddle=new THREE.Color(0xd8b49a),
      tail=new THREE.Color(0x8f574c);
  __worms=__birdMesh(N,18,function(v){
    return v<6?pink:v<12?saddle:tail;      /* 头段/环带/尾段 各一截 */
  });
  var sd=20261287;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    __wormData.push({ax:a[0],az:a[1],
      x:a[0]+(R()-.5)*3.6,z:a[1]+(R()-.5)*3.6,
      hd:R()*6.28,ph:R()*6.28,contract:0});
  }
}
function updateWorms(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var wet=(typeof __wet!=="undefined")?__wet:0;
  var target=wormLevel(wet,window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__worms)__buildWorms();
  if(!__worms)return;
  __wormLevel+=(target-__wormLevel)*Math.min(1,dt*.8);
  __worms.visible=__wormLevel>.02;
  if(!__worms.visible)return;
  __worms.material.opacity=.96*Math.min(1,__wormLevel*1.8);
  var pos=__worms.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __wormData.forEach(function(b,i){
    var dP=Math.hypot(px-b.x,pz-b.z);
    if(dP<nearest)nearest=dP;
    var scared=nearestPersonXZ(b.x,b.z,people,.75,__faunaNear).d<.75?1:0; /* 贴太近缩成一团 */
    b.contract+=(scared-b.contract)*Math.min(1,dt*5);
    if(!scared){
      /* 一伸一缩往前拱, 方向慢慢拐, 不离开绿篱边太远 */
      var pulse=.5+.5*Math.sin(t*1.7+b.ph);
      b.hd+=Math.sin(t*.23+b.ph*2)*.25*dt;
      var dx=b.x-b.ax,dz=b.z-b.az;
      if(Math.hypot(dx,dz)>2.4)b.hd=Math.atan2(-dx,-dz);
      b.x+=Math.sin(b.hd)*.028*pulse*dt;
      b.z+=Math.cos(b.hd)*.028*pulse*dt;
    }
    var fx=Math.sin(b.hd),fz=Math.cos(b.hd),rx=fz,rz=-fx;
    var stretch=(1-.45*b.contract)*(.86+.2*Math.sin(t*1.7+b.ph));
    var L=.15*stretch,W=.02*(1+.5*b.contract),y=.028;
    var verts=[];
    for(var sgm=0;sgm<3;sgm++){             /* 三截身子, 中段带环带 */
      var c0=(sgm-1)*L*1.02,c1=c0+L;
      var wig0=Math.sin(t*1.7+b.ph-sgm*1.1)*.03*(1-b.contract);
      var wig1=Math.sin(t*1.7+b.ph-(sgm+1)*1.1)*.03*(1-b.contract);
      var x0=b.x+fx*c0+rx*wig0,z0=b.z+fz*c0+rz*wig0;
      var x1=b.x+fx*c1+rx*wig1,z1=b.z+fz*c1+rz*wig1;
      verts.push(
        x0-rx*W,y,z0-rz*W, x0+rx*W,y,z0+rz*W, x1-rx*W,y+.012,z1-rz*W,
        x0+rx*W,y,z0+rz*W, x1+rx*W,y+.012,z1+rz*W, x1-rx*W,y+.012,z1-rz*W);
    }
    var base=i*18*3;
    for(var q=0;q<54;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__wormToasted&&__wormLevel>.45&&nearest<6&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __wormToasted=true;
    toast("雨后钻出来的蚯蚓","地面湿透了，蚯蚓从土里钻出来在绿篱边慢慢蠕动——凑太近它会缩成一团，地面干了就钻回去。");
  }
}

/* 落点高度表 (A269): 以前掉下来的东西只认地面 y=0——树冠雪团
   落进绿篱/花坛/乒乓台整团穿到脚边才摊开 (A265 记的尾巴),
   雨圈涟漪拿玩家脚下高度当全场高度 (站台地上涟漪悬空、玩家
   在地面时台面上的涟漪沉进台子), 雪地脚印在门前台地/花坛
   台阶上沉到雪面底下看不见。带 h 的碰撞体本来就是台阶/绿篱/
   花坛/台面的真顶高 (groundY 脚下高度同源), 再加上门前广场
   台地 (groundY 同一条) 和凤台路车顶/车头盖, 拼一张共用表:
   雪团、雨圈、脚印、篮球物理段都查它。cols 是碰撞体候选表,
   cars 是 __traffic (只认 active 的汽车, 电动车顶是骑手不算
   落点), out 复用不分配, car 非空时 cdx/cdz 是落点相对车心
   的偏移 (雪团摊在车顶上要跟着车走)。纯逻辑可单测。 */
/*__SURFACE_PURE__*/
function surfaceTopY(x,z,cols,cars,out){
  out=out||{}; out.y=0; out.car=null; out.cdx=0; out.cdz=0;
  if(x>136.4&&x<144.6&&Math.abs(z-8)<40)   /* 门前广场台地+宽台阶, 同 groundY */
    out.y=x<142.5?.36:Math.max(0,.36-(x-142.5)*.2);
  if(cols)for(var i=0;i<cols.length;i++){
    var c=cols[i];
    if(c.h!=null&&c.yb==null&&c.h>out.y&&x>c.x1&&x<c.x2&&z>c.z1&&z<c.z2){   /* 悬空件顶不是落点 (A283) */
      out.y=c.h; out.car=null;
    }
  }
  if(cars)for(var j=0;j<cars.length;j++){
    var v=cars[j];
    if(!v.active||v.kind!=="car")continue;
    var cx=v.lane.x+(v.sway||0), dx=x-cx, dz=z-v.z, f=v.lane.d;
    var top=0;
    /* 车厢顶: 中心 1.12/1.32 + 半高 .28/.35; 车身顶 .58*hgt+.31*hgt */
    if(Math.abs(dx)<.83&&Math.abs(dz+f*(v.van?.9:.25))<1.15*v.len/4.5)
      top=v.van?1.67:1.40;
    else if(Math.abs(dx)<.91&&Math.abs(dz)<v.len/2)
      top=.89*v.hgt;
    if(top>out.y){out.y=top; out.car=v; out.cdx=dx; out.cdz=dz}
  }
  return out;
}
/* 小颗粒落台面 (A272/A273, A269 记的尾巴): 花瓣/柳絮/
   落叶/蒲公英绒毛以前只认地面, 落进绿篱/花坛/乒乓台/
   车顶整团沉进去。只认「从台面上方落下」这一 crossing:
   台下飘进去的 (乒乓台底下、绿篱边刚惊起的绒毛) 不误收
   不误抬, 侧面飘进绿篱的照常穿叶而过。pad 是颗粒离
   台面的贴合高 (花瓣 .05/柳絮 .12/落叶 .15/绒毛 .03,
   同各自旧地面阈值, 地面 top=0 时行为逐值不变)。 */
function particleCrossedSurface(oldY,y,top,pad){
  var s=top+(pad||0);
  return oldY>s&&y<=s;
}
function particleRestY(oldY,y,top,pad){
  var s=top+(pad||0);
  return (y<s&&oldY>=s-.03)?s:y;   /* 贴台面滑行, 滑出边缘再沉 */
}
/*__SURFACE_PURE_END__*/
var __surfTmp={y:0,car:null,cdx:0,cdz:0};
function surfaceTopAt(x,z,out){
  var cols=(typeof colliderCandidates==="function")?
    colliderCandidates(x,z,x,z):null;
  return surfaceTopY(x,z,cols,
    (typeof __traffic!=="undefined")?__traffic:null,out||__surfTmp);
}

/* ---- A88 雪后树冠落雪: 整团雪从冠上掉下来 ---- */
var __snowDrops=null,__dropData=[],__dropLevel=0,__dropTimer=1.5,
    __dropToasted=false;
function __buildSnowDrops(){
  var N=26,white=new THREE.Color(0xf4f7fa),shade=new THREE.Color(0xd9e4ee);
  __snowDrops=__birdMesh(N,12,function(v){
    return v<6?white:shade;                /* 雪团上亮下暗 */
  });
  for(var j=0;j<N;j++)
    __dropData.push({x:0,y:-5,z:0,vy:0,ph:j*2.39,state:0,land:0,r:.16,
      car:null,cdx:0,cdz:0});
}
function updateSnowDrops(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=snowDropLevel(window.__clothSeason||"mild",wx,snowy,el);
  if(target>.01&&!__snowDrops)__buildSnowDrops();
  if(!__snowDrops)return;
  __dropLevel+=(target-__dropLevel)*Math.min(1,dt*.7);
  __snowDrops.visible=__dropLevel>.02;
  if(!__snowDrops.visible)return;
  __snowDrops.material.opacity=.97*Math.min(1,__dropLevel*1.8);
  var pos=__snowDrops.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var wind=window.__windNow||.3;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  /* 掉雪的节奏: 风越大、正午越晒, 掉得越勤 */
  __dropTimer-=dt*(0.35+__dropLevel)*(0.6+wind);
  if(__dropTimer<=0){
    __dropTimer=1.1+((Math.floor(t*7)%13)/13)*2.2;
    var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
    var near=crowns.filter(function(c){
      return Math.hypot(px-c.x,pz-c.z)<78});
    var slot=__dropData.filter(function(d){return d.state===0})[0];
    if(near.length&&slot){
      var c=near[Math.floor(t*3.7)%near.length];
      var an=t*5.13,rr=(c.r||3)*.55;
      slot.x=c.x+Math.sin(an)*rr;slot.z=c.z+Math.cos(an)*rr;
      slot.y=(c.cy||5.5)+(c.r||3)*.3;
      slot.vy=0;slot.state=1;slot.land=0;slot.car=null;
      slot.r=.13+((Math.floor(t*11)%7)/7)*.14;
    }
  }
  var nearest=1e4,_dropPeople=null;
  __dropData.forEach(function(b,i){
    var sx=0,sy=0;
    if(b.state===1){                        /* 掉下来, 被风往东偏南带 */
      b.vy+=5.4*dt;b.y-=b.vy*dt;
      b.x+=wind*.55*dt;b.z+=wind*.2*dt;
      /* 砸头 (A265, 同 A264 滴水一把尺): 以前整团雪从头顶穿到
         脚边才摊开。现在落到头顶高度、脚下 .3 米内有人就砸在
         头上摊开化掉 (land 预走大半, 人走开不留悬空雪片);
         名单同小生物地面名单, 天上楼顶不算 */
      if(b.y<1.95&&b.y>.07){
        if(!_dropPeople)_dropPeople=faunaPeople();
        if(dripHeadHit(b.x,b.z,_dropPeople)){
          b.y=1.88;b.state=2;b.land=.85;
          var dPh=Math.hypot(px-b.x,pz-b.z);
          if(dPh<20)__birdCall(dPh,190,95,.16,.02,"sine");  /* 噗 */
        }
      }
      /* 落点认台面 (A269): 以前只认地面 .07, 落进绿篱 (.88)/
         花坛 (.87)/乒乓台 (.8)/车顶 (1.4) 整团穿过去。现在
         掉到台面高度表 (surfaceTopAt) 就摊在台面上; 落车顶
         的记下车和偏移, 摊开化掉之前跟着车走, 不悬在路中间 */
      if(b.state===1&&b.y<3.4){
        var _sf=surfaceTopAt(b.x,b.z);
        if(b.y<=_sf.y+.07){
          b.y=_sf.y+.07;b.state=2;b.land=0;
          b.car=_sf.car;b.cdx=_sf.cdx;b.cdz=_sf.cdz;
          var dP=Math.hypot(px-b.x,pz-b.z);
          if(dP<20)__birdCall(dP,190,95,.16,.02,"sine");  /* 噗的一声 */
        }
      }
      sx=b.r;sy=b.r*.82;
    }else if(b.state===2){                  /* 落地摊开成一小片再化掉 */
      if(b.car){                            /* 摊在车顶上跟着车走 (A269) */
        if(!b.car.active){b.state=0;b.y=-5;b.car=null}
        else{b.x=b.car.lane.x+(b.car.sway||0)+b.cdx;b.z=b.car.z+b.cdz}
      }
      b.land+=dt;
      var u=Math.min(1,b.land/1.5);
      sx=b.r*(1+u*1.5);sy=b.r*.3*(1-u*.8);
      if(u>=1){b.state=0;b.y=-5;b.car=null}
    }
    var dP2=Math.hypot(px-b.x,pz-b.z);
    if(b.state&&dP2<nearest)nearest=dP2;
    var rot=b.ph+t*(b.state===1?1.6:0);
    var fx=Math.sin(rot),fz=Math.cos(rot),rx=fz,rz=-fx;
    var x=b.x,y=b.y,z=b.z;
    var verts=[
      x,y+sy,z, x-rx*sx,y,z-rz*sx, x+fx*sx,y,z+fz*sx,
      x,y+sy,z, x+fx*sx,y,z+fz*sx, x+rx*sx,y,z+rz*sx,
      x,y-sy*.6,z, x+fx*sx,y,z+fz*sx, x-rx*sx,y,z-rz*sx,
      x,y-sy*.6,z, x+rx*sx,y,z+rz*sx, x+fx*sx,y,z+fz*sx];
    var base=i*12*3;
    for(var q=0;q<36;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__dropToasted&&__dropLevel>.45&&nearest<34&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __dropToasted=true;
    toast("树冠上掉雪了","噗——积雪的树冠被风一晃，整团雪掉下来摊在地上。雪后正午最容易掉，站树底下小心。");
  }
}

/* ============ 活校园: 鸟窝/蛛网/壁虎 (2026-12-23 A89/A90/A91) ============
   冬天树冠收了 (A37)、树干刷白 (A85), 枝杈间该露出来的鸟窝没有;
   清晨绿篱有露水 (A64), 挂着露珠的蛛网没有;
   夏夜灯下有飞虫 (A73) 和扑虫的蝙蝠 (A62), 趴在灯杆上等虫的壁虎没有。
   这批补三样, 都接现有树冠/绿篱/路灯登记表与季节判定, 不编新地理:
   A89 冬日树梢鸟窝——落叶树冠里一只只空窝, 冬天枝叶落尽最显眼,
       春夏被叶子遮住只剩隐约;
   A90 清晨蛛网——绿篱边结的网挂着露珠, 清晨最亮, 太阳高了就看不见,
       蜘蛛蹲在网心边上慢慢挪;
   A91 夏夜壁虎——趴在路灯杆上等飞虫, 一动不动半天, 猛地窜一截换个位置。
   证据档位: 通用生活常识 (鸟窝/蛛网/壁虎), 非校园事实;
   树冠、绿篱、路灯为既有登记表。 */
/*__NESTWEB_PURE__*/
function nestLevel(seasonKey,wx,snowy){
  var base=seasonKey==="winter"?1:seasonKey==="cold"?.85:
           seasonKey==="mild"?.25:.08;      /* 叶落尽才露窝, 夏日藏在叶里 */
  if(wx==="rain")base*=.75;
  if(wx==="fog")base*=.8;
  return base;                               /* 下雪窝里积雪照样在 */
}
function webLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="snow")return 0;  /* 雨把网打烂 */
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.9:
           seasonKey==="cold"?.45:.12;       /* 冬天蜘蛛少 */
  var dawn=__ffRamp((sunEl+3)/5)*(1-__ffRamp((sunEl-13)/9));
  if(wx==="fog")base*=.55;                   /* 雾晨露重但天灰, 网不亮 */
  return base*dawn;                          /* 清晨挂露珠最显, 日高隐形 */
}
function geckoLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="snow")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.55:0;
  if(wx==="rain")base*=.25;                  /* 下雨躲起来 */
  if(wx==="fog")base*=.4;
  return base*__ffRamp((4-sunEl)/6);         /* 天黑透了才上灯杆 */
}
/*__NESTWEB_PURE_END__*/

/* ---- A89 冬日树梢鸟窝: 枝杈间的空窝 ---- */
var __nests=null,__nestData=[],__nestLevel=0,__nestToasted=false;
function __buildNests(){
  var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
  var leafy=crowns.filter(function(c){return c.kind!=="pine"});
  var N=Math.min(16,leafy.length);
  if(!N)return;
  var twig=new THREE.Color(0x5d4630),twig2=new THREE.Color(0x77593a),
      inner=new THREE.Color(0x3d2d1e);
  __nests=__birdMesh(N,150,function(v){
    return v<60?twig:v<120?twig2:inner;     /* 外壁/内沿/窝底 */
  });
  var pos=__nests.geometry.attributes.position;
  var stride=Math.max(1,Math.floor(leafy.length/N));
  for(var j=0;j<N;j++){
    var c=leafy[Math.min(leafy.length-1,j*stride+((j*7)%stride))];
    var an=j*2.399,rr=(c.r||3)*.42;
    var cx=c.x+Math.sin(an)*rr,cz=c.z+Math.cos(an)*rr;
    var cy=(c.cy||5.5)-(c.r||3)*.12;
    __nestData.push({x:cx,y:cy,z:cz});
    var SEG=10,R=.34,verts=[];
    for(var s=0;s<SEG;s++){                  /* 外壁一圈 */
      var a0=s/SEG*6.283,a1=(s+1)/SEG*6.283;
      var wob=1+.14*Math.sin(j*9.1+s*2.7);   /* 枝条搭的, 不齐整 */
      var x0=cx+Math.sin(a0)*R*wob,z0=cz+Math.cos(a0)*R*wob;
      var x1=cx+Math.sin(a1)*R*wob,z1=cz+Math.cos(a1)*R*wob;
      verts.push(x0,cy,z0, x1,cy,z1, cx+Math.sin(a0)*R*.55,cy-.24,cz+Math.cos(a0)*R*.55,
                 x1,cy,z1, cx+Math.sin(a1)*R*.55,cy-.24,cz+Math.cos(a1)*R*.55,
                 cx+Math.sin(a0)*R*.55,cy-.24,cz+Math.cos(a0)*R*.55);
    }
    for(var s2=0;s2<SEG;s2++){               /* 内沿收进窝心 */
      var b0=s2/SEG*6.283,b1=(s2+1)/SEG*6.283;
      verts.push(cx+Math.sin(b0)*R,cy,cz+Math.cos(b0)*R,
                 cx+Math.sin(b0)*R*.62,cy-.13,cz+Math.cos(b0)*R*.62,
                 cx+Math.sin(b1)*R,cy,cz+Math.cos(b1)*R,
                 cx+Math.sin(b1)*R,cy,cz+Math.cos(b1)*R,
                 cx+Math.sin(b0)*R*.62,cy-.13,cz+Math.cos(b0)*R*.62,
                 cx+Math.sin(b1)*R*.62,cy-.13,cz+Math.cos(b1)*R*.62);
    }
    for(var s3=0;s3<SEG;s3++){               /* 窝底 */
      var d0=s3/SEG*6.283,d1=(s3+1)/SEG*6.283;
      verts.push(cx,cy-.16,cz,
                 cx+Math.sin(d0)*R*.62,cy-.13,cz+Math.cos(d0)*R*.62,
                 cx+Math.sin(d1)*R*.62,cy-.13,cz+Math.cos(d1)*R*.62);
    }
    var base=j*150*3;
    for(var q=0;q<verts.length;q++)pos.array[base+q]=verts[q];
  }
  pos.needsUpdate=true;
}
function updateNests(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var target=nestLevel(window.__clothSeason||"mild",wx,snowy);
  if(target>.01&&!__nests)__buildNests();
  if(!__nests)return;
  __nestLevel+=(target-__nestLevel)*Math.min(1,dt*.8);
  __nests.visible=__nestLevel>.02;
  if(!__nests.visible)return;
  __nests.material.opacity=.96*Math.min(1,__nestLevel*1.6);
  if(!__nestToasted&&__nestLevel>.5&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)&&
     typeof player!=="undefined"){
    var px=player.position.x,pz=player.position.z;
    var near=__nestData.some(function(n){
      return Math.hypot(px-n.x,pz-n.z)<24});
    if(near){
      __nestToasted=true;
      toast("树梢上的空鸟窝","叶子落尽了，枝杈间一只只鸟窝露出来——喜鹊斑鸠春夏搭的，冬天空着，开春它们还回来。");
    }
  }
}

/* ---- A90 清晨蛛网: 绿篱边挂露珠的网 ---- */
var __webs=null,__spiders=null,__webData=[],__webLevel=0,__webToasted=false;
function __buildWebs(){
  var anchors=__doveAnchors(),N=12;
  var silk=new THREE.Color(0xe8eef2),dew=new THREE.Color(0xffffff);
  __webs=__birdMesh(N,192,function(v){
    return v<48?silk:dew;                   /* 放射丝/同心圈挂露 */
  });
  var pos=__webs.geometry.attributes.position;
  var sd=20261290;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    var cx=a[0]+(R()-.5)*3.4,cz=a[1]+(R()-.5)*3.4,cy=.95+R()*.45;
    var yaw=R()*6.28,rad=.34+R()*.2;
    __webData.push({x:cx,y:cy,z:cz,yaw:yaw,r:rad,ph:R()*6.28});
    var ux=Math.sin(yaw),uz=Math.cos(yaw);   /* 网面横轴 */
    function pt(ang,rr){
      return [cx+ux*Math.cos(ang)*rr,cy+Math.sin(ang)*rr,
              cz+uz*Math.cos(ang)*rr];
    }
    var verts=[],W=.0045;
    for(var s=0;s<8;s++){                    /* 8 根放射丝 */
      var ang=s/8*6.283+.2;
      var p0=pt(ang,rad*.06),p1=pt(ang,rad);
      var px2=-Math.sin(ang)*W,py2=Math.cos(ang)*W;
      verts.push(p0[0]-ux*px2,p0[1]-py2,p0[2]-uz*px2,
                 p0[0]+ux*px2,p0[1]+py2,p0[2]+uz*px2,
                 p1[0]-ux*px2,p1[1]-py2,p1[2]-uz*px2,
                 p0[0]+ux*px2,p0[1]+py2,p0[2]+uz*px2,
                 p1[0]+ux*px2,p1[1]+py2,p1[2]+uz*px2,
                 p1[0]-ux*px2,p1[1]-py2,p1[2]-uz*px2);
    }
    for(var ring=0;ring<3;ring++){           /* 3 圈同心丝, 露珠挂在圈上 */
      var rr2=rad*(.38+ring*.3);
      for(var s2=0;s2<8;s2++){
        var a0=s2/8*6.283+.2,a1=(s2+1)/8*6.283+.2;
        var q0=pt(a0,rr2),q1=pt(a1,rr2);
        verts.push(q0[0],q0[1]-W,q0[2], q0[0],q0[1]+W,q0[2], q1[0],q1[1]-W,q1[2],
                   q0[0],q0[1]+W,q0[2], q1[0],q1[1]+W,q1[2], q1[0],q1[1]-W,q1[2]);
      }
    }
    var base=j*192*3;
    for(var q=0;q<verts.length;q++)pos.array[base+q]=verts[q];
  }
  pos.needsUpdate=true;
  var dark=new THREE.Color(0x4a3a28);
  __spiders=__birdMesh(N,9,function(){return dark});
}
function updateWebs(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=webLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__webs)__buildWebs();
  if(!__webs)return;
  __webLevel+=(target-__webLevel)*Math.min(1,dt*.9);
  __webs.visible=__webLevel>.02;
  __spiders.visible=__webs.visible;
  if(!__webs.visible)return;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  var glint=.55+.45*Math.sin(t*2.3);         /* 露珠一闪一闪 */
  __webs.material.opacity=(.34+.4*glint)*Math.min(1,__webLevel*1.7);
  __spiders.material.opacity=.95*Math.min(1,__webLevel*1.7);
  var pos=__spiders.geometry.attributes.position;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4;
  __webData.forEach(function(w,i){
    var dP=Math.hypot(px-w.x,pz-w.z);
    if(dP<nearest)nearest=dP;
    /* 蜘蛛蹲网心边上, 偶尔沿一根丝慢慢挪一截 */
    var u=.14+.3*Math.max(0,Math.sin(t*.07+w.ph));
    var ang=w.ph+Math.floor(t*.07+w.ph)*.785;
    var ux=Math.sin(w.yaw),uz=Math.cos(w.yaw);
    var sx=w.x+ux*Math.cos(ang)*w.r*u,
        sy=w.y+Math.sin(ang)*w.r*u,
        sz=w.z+uz*Math.cos(ang)*w.r*u;
    var S=.028;
    var verts=[
      sx,sy+S,sz, sx-ux*S,sy-S*.6,sz-uz*S, sx+ux*S,sy-S*.6,sz+uz*S,
      sx-ux*S*1.7,sy+S*.4,sz-uz*S*1.7, sx,sy,sz, sx-ux*S*.6,sy-S,sz-uz*S*.6,
      sx+ux*S*1.7,sy+S*.4,sz+uz*S*1.7, sx+ux*S*.6,sy-S,sz+uz*S*.6, sx,sy,sz];
    var base=i*9*3;
    for(var q=0;q<27;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__webToasted&&__webLevel>.5&&nearest<7&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __webToasted=true;
    toast("绿篱边的蛛网","清晨的网挂满露珠，一闪一闪的——太阳升高露水干了，网就看不见了，蜘蛛还蹲在网心边上。");
  }
}

/* ---- A91 夏夜壁虎: 趴灯杆上等飞虫 ---- */
var __geckos=null,__geckoData=[],__geckoLevel=0,__geckoToasted=false;
function __buildGeckos(){
  var spots=(typeof __lampSpots!=="undefined"&&__lampSpots.length>=8)?
    __lampSpots:[[76,0],[102,16],[122,22],[80,-52],[86,66],[110,90],[94,-52],[28,-52]];
  var N=8;
  var skin=new THREE.Color(0xb8a888),belly=new THREE.Color(0xd8cdb2),
      tailC=new THREE.Color(0xa89878);
  __geckos=__birdMesh(N,30,function(v){
    return v<12?skin:v<18?belly:tailC;      /* 身/头/四肢/尾 */
  });
  var sd=20261291;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  var stride=Math.max(1,Math.floor(spots.length/N));
  for(var j=0;j<N;j++){
    var p=spots[Math.min(spots.length-1,j*stride)];
    __geckoData.push({lx:p[0],lz:p[1],ang:R()*6.28,y:2.3+R()*1.9,
      tang:0,ty:0,dart:0,timer:3+R()*9,ph:R()*6.28});
  }
}
function updateGeckos(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=geckoLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__geckos)__buildGeckos();
  if(!__geckos)return;
  __geckoLevel+=(target-__geckoLevel)*Math.min(1,dt*.9);
  __geckos.visible=__geckoLevel>.02;
  if(!__geckos.visible)return;
  __geckos.material.opacity=.96*Math.min(1,__geckoLevel*1.8);
  var pos=__geckos.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();   /* 人到杆下壁虎窜走 (A252) */
  __geckoData.forEach(function(g,i){
    var dP=Math.hypot(px-g.lx,pz-g.lz);
    if(dP<nearest)nearest=dP;
    g.cool=Math.max(0,(g.cool||0)-dt);
    if(g.dart<=0&&g.cool<=0&&g.y<3.6){
      var gn=nearestPersonXZ(g.lx,g.lz,people,2.4,__faunaNear);
      if(gn.d<2.4){
        g.tang=geckoFleeAng(g.ang,Math.atan2(gn.x-g.lx,gn.z-g.lz));
        g.ty=Math.min(4.6,g.y+1.1);
        g.dart=1;g.cool=4;g.timer=5+((i*13)%7);
      }
    }
    /* 平时一动不动等虫, 隔一阵猛地窜一截换个位置 */
    if(g.dart>0){
      g.dart=Math.max(0,g.dart-dt*3.2);
      var k=Math.min(1,dt*9);
      g.ang+=(g.tang-g.ang)*k;g.y+=(g.ty-g.y)*k;
    }else{
      g.timer-=dt;
      if(g.timer<=0){
        g.timer=4+((i*13+Math.floor(t))%9);
        g.tang=g.ang+(((i*7+Math.floor(t*3))%5)-2)*.55;
        g.ty=Math.max(1.7,Math.min(4.6,g.y+(((i*11+Math.floor(t))%5)-2)*.5));
        g.dart=1;
      }
    }
    var nx=Math.sin(g.ang),nz=Math.cos(g.ang);   /* 朝杆外 */
    var rx=nz,rz=-nx;                            /* 横向 */
    var cx=g.lx+nx*.115,cz=g.lz+nz*.115,cy=g.y;
    var breathe=1+.05*Math.sin(t*2.1+g.ph);      /* 只有肚子在动 */
    var W=.032*breathe,L=.085;
    var tailWig=Math.sin(t*1.3+g.ph)*.02*(g.dart>0?2.2:1);
    var verts=[
      /* 身 */ cx-rx*W,cy+L*.4,cz-rz*W, cx+rx*W,cy+L*.4,cz+rz*W,
               cx-rx*W*.8,cy-L,cz-rz*W*.8,
               cx+rx*W,cy+L*.4,cz+rz*W, cx+rx*W*.8,cy-L,cz+rz*W*.8,
               cx-rx*W*.8,cy-L,cz-rz*W*.8,
      /* 头 */ cx,cy+L*1.25,cz, cx-rx*W*1.05,cy+L*.55,cz-rz*W*1.05,
               cx+rx*W*1.05,cy+L*.55,cz+rz*W*1.05,
      /* 四肢 */ cx-rx*W*2.1,cy+L*.75,cz-rz*W*2.1, cx-rx*W*.7,cy+L*.3,cz-rz*W*.7,
                 cx-rx*W*1.9,cy+L*.15,cz-rz*W*1.9,
                 cx+rx*W*2.1,cy+L*.75,cz+rz*W*2.1, cx+rx*W*1.9,cy+L*.15,cz+rz*W*1.9,
                 cx+rx*W*.7,cy+L*.3,cz+rz*W*.7,
                 cx-rx*W*2.2,cy-L*.45,cz-rz*W*2.2, cx-rx*W*.7,cy-L*.7,cz-rz*W*.7,
                 cx-rx*W*2,cy-L*1.05,cz-rz*W*2,
                 cx+rx*W*2.2,cy-L*.45,cz+rz*W*2.2, cx+rx*W*2,cy-L*1.05,cz+rz*W*2,
                 cx+rx*W*.7,cy-L*.7,cz+rz*W*.7,
      /* 尾巴两截, 尖上带弯 */ cx-rx*W*.55,cy-L,cz-rz*W*.55,
                 cx+rx*W*.55,cy-L,cz+rz*W*.55,
                 cx+rx*tailWig,cy-L*2.1,cz+rz*tailWig,
                 cx+rx*tailWig,cy-L*2.1,cz+rz*tailWig,
                 cx-rx*W*.3+rx*tailWig,cy-L*2.05,cz-rz*W*.3+rz*tailWig,
                 cx+rx*tailWig*2.4,cy-L*3.1,cz+rz*tailWig*2.4];
    var base=i*30*3;
    for(var q=0;q<90;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__geckoToasted&&__geckoLevel>.5&&nearest<9&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __geckoToasted=true;
    toast("灯杆上的壁虎","趴在路灯杆上一动不动等飞虫——盯一会儿，它会猛地窜一截，换个位置接着等。");
  }
}

/* ============ 活校园: 流星/螳螂/蘑菇 (2026-12-23 A92/A93/A94) ============
   夏夜有萤火虫蝙蝠壁虎 (A51/A62/A91), 天上偶尔划过的流星没有;
   绿篱顶有瓢虫 (A83), 举着镰刀等虫的螳螂没有;
   雨后有蜗牛蚯蚓 (A63/A87), 湿土里一夜冒出来的蘑菇没有。
   都接现有绿篱登记表/季节/湿润度判定, 不编新地理。
   证据档位: 通用生活常识, 非校园事实。 */
/*__METEOR_PURE__*/
function meteorLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.7:
           seasonKey==="cold"?.45:.3;        /* 夏夜最容易撞见 */
  return base*__ffRamp((-6-sunEl)/7);        /* 天黑透了才看得见 */
}
function meteorAlpha(u){                     /* 划过约一秒: 亮起-拖尾-熄掉 */
  if(u<=0||u>=1)return 0;
  return Math.sin(Math.PI*Math.pow(u,.72));
}
function mantisLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="snow")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="cold"?.8:
           seasonKey==="mild"?.45:0;         /* 夏秋最肥, 冬天没了 */
  if(wx==="fog")base*=.5;
  return base*__ffRamp((sunEl+3)/6);         /* 白天趴绿篱上等虫 */
}
function mushroomLevel(seasonKey,wet,wx,snowy){
  if(snowy||wx==="snow")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.9:
           seasonKey==="cold"?.55:.08;       /* 冬天基本不长 */
  var damp=__ffRamp(((wet||0)-.38)/.42);     /* 雨后地面够湿才冒头 */
  if(wx==="rain")damp=Math.max(damp,.55);    /* 下着雨就开始顶土 */
  return base*damp;
}
/*__METEOR_PURE_END__*/

/* ---- A92 夏夜流星: 偶尔一道划过天顶 ---- */
var __meteor=null,__meteorLevel=0,__meteorToasted=false;
var __meteorState={wait:6,u:-1,az:0,el:.9,dir:1};
function __buildMeteor(){
  __meteor=__birdMesh(1,6,function(v){
    return v<3?new THREE.Color(0xffffff):new THREE.Color(0x9fb8e8);
  });
  __meteor.material.blending=THREE.AdditiveBlending;
  __meteor.renderOrder=2;
}
function updateMeteors(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=meteorLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__meteor)__buildMeteor();
  if(!__meteor)return;
  __meteorLevel+=(target-__meteorLevel)*Math.min(1,dt*.9);
  var st=__meteorState;
  if(__meteorLevel<.25){st.u=-1;__meteor.visible=false;return}
  if(st.u<0){
    st.wait-=dt;
    __meteor.visible=false;
    if(st.wait<=0){                          /* 下一颗: 随机方位仰角, 隔一阵 */
      var t=(typeof elapsed!=="undefined")?elapsed:0;
      st.u=0;st.az=(t*2.399)%6.283;st.el=.75+((Math.floor(t*7)%10)/10)*.55;
      st.dir=(Math.floor(t)%2)?1:-1;
      st.wait=14+((Math.floor(t*13)%17));    /* 14~30 秒一颗, 不下流星雨 */
      st.wait/=Math.max(.3,__meteorLevel);
    }
    return;
  }
  st.u+=dt/1.05;
  if(st.u>=1){st.u=-1;__meteor.visible=false;return}
  __meteor.visible=true;
  var a=meteorAlpha(st.u)*__meteorLevel;
  __meteor.material.opacity=.95*a;
  /* 挂在天穹内侧 (半径 620 < skyDome 780), 随镜头走不穿帮 */
  var cx=(typeof camera!=="undefined")?camera.position.x:0,
      cy=(typeof camera!=="undefined")?camera.position.y:2,
      cz=(typeof camera!=="undefined")?camera.position.z:0;
  var travel=(st.u-.5)*.85*st.dir;           /* 沿方位扫过约 49° */
  var az=st.az+travel, elv=st.el-st.u*.22;   /* 边划边往下沉 */
  var R=620;
  var hx=cx+Math.sin(az)*Math.cos(elv)*R,
      hy=cy+Math.sin(elv)*R,
      hz=cz+Math.cos(az)*Math.cos(elv)*R;
  /* 尾巴拖在来路上: 头亮尾淡, 一条收窄的带 */
  var back=.16+st.u*.1;
  var baz=az-back*st.dir, belv=elv+back*.26;
  var tx=cx+Math.sin(baz)*Math.cos(belv)*R,
      ty=cy+Math.sin(belv)*R,
      tz=cz+Math.cos(baz)*Math.cos(belv)*R;
  var mx=(hx+tx)/2,my=(hy+ty)/2,mz=(hz+tz)/2;
  var W=2.6*a+.4;                            /* 带宽随亮度 */
  var pos=__meteor.geometry.attributes.position;
  var verts=[hx,hy,hz, mx,my+W,mz, mx,my-W,mz,
             mx,my+W,mz, tx,ty,mz, mx,my-W,mz];
  for(var q=0;q<18;q++)pos.array[q]=verts[q];
  pos.needsUpdate=true;
  if(!__meteorToasted&&a>.55&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __meteorToasted=true;
    toast("流星","一道光划过天顶，拖着尾巴就没了——夏夜抬头多看一会儿，隔一阵还有。");
  }
}

/* ---- A93 绿篱螳螂: 举着镰刀一晃一晃等虫 ---- */
var __mantises=null,__mantisData=[],__mantisLevel=0,__mantisToasted=false;
function __buildMantises(){
  var anchors=__doveAnchors(),N=10;
  var green=new THREE.Color(0x5d8a3c),pale=new THREE.Color(0x8ab85e),
      brown=new THREE.Color(0x8a6f42);
  __mantises=__birdMesh(N,36,function(v){
    return v<12?green:v<24?pale:brown;       /* 身/头与镰刀/翅与腿 */
  });
  var sd=20261293;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    __mantisData.push({x:a[0]+(R()-.5)*2.6,z:a[1]+(R()-.5)*2.6,
      y:.92+R()*.14,hd:R()*6.28,ph:R()*6.28,brown:j%4===3});
  }
}
function updateMantises(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=mantisLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__mantises)__buildMantises();
  if(!__mantises)return;
  __mantisLevel+=(target-__mantisLevel)*Math.min(1,dt*.9);
  __mantises.visible=__mantisLevel>.02;
  if(!__mantises.visible)return;
  __mantises.material.opacity=.96*Math.min(1,__mantisLevel*1.8);
  var pos=__mantises.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __mantisData.forEach(function(m,i){
    var dP=Math.hypot(px-m.x,pz-m.z);
    if(dP<nearest)nearest=dP;
    /* 人凑近了三角头转过来看他 (同学也看), 平时晃着装叶子 */
    var hd=m.hd;
    var near=nearestPersonXZ(m.x,m.z,people,1.6,__faunaNear);
    if(near.d<1.6)hd=Math.atan2(near.x-m.x,near.z-m.z);
    var sway=Math.sin(t*1.15+m.ph)*.012;
    var fx=Math.sin(hd),fz=Math.cos(hd),rx=fz,rz=-fx;
    var x=m.x+rx*sway,z=m.z+rz*sway,y=m.y;
    var L=.085,W=.016;                       /* 约 8cm 长 */
    var bob=Math.sin(t*2.3+m.ph)*.004;
    var verts=[
      /* 腹部斜翘 */ x-fx*L*.1,y+.028+bob,z-fz*L*.1,
        x-fx*L,y+.05+bob,z-fz*L, x-fx*L*.15,y+.012,z-fz*L*.15,
        x+rx*W,y+.03+bob,z+rz*W, x-rx*W,y+.03+bob,z-rz*W,
        x-fx*L*.9,y+.052+bob,z-fz*L*.9,
      /* 胸立起 */ x+fx*L*.05,y+.03+bob,z+fz*L*.05,
        x+fx*L*.42,y+.085+bob,z+fz*L*.42, x-fx*L*.05,y+.012,z-fz*L*.05,
        x+rx*W*.8,y+.035+bob,z+rz*W*.8, x-rx*W*.8,y+.035+bob,z-rz*W*.8,
        x+fx*L*.4,y+.082+bob,z+fz*L*.4,
      /* 三角头 */ x+fx*L*.62,y+.115+bob,z+fz*L*.62,
        x+fx*L*.4-rx*W*1.5,y+.095+bob,z+fz*L*.4-rz*W*1.5,
        x+fx*L*.4+rx*W*1.5,y+.095+bob,z+fz*L*.4+rz*W*1.5,
      /* 两只大眼 */ x+fx*L*.55-rx*W*1.7,y+.12+bob,z+fz*L*.55-rz*W*1.7,
        x+fx*L*.42-rx*W*1.2,y+.1+bob,z+fz*L*.42-rz*W*1.2,
        x+fx*L*.5-rx*W*.7,y+.115+bob,z+fz*L*.5-rz*W*.7,
        x+fx*L*.55+rx*W*1.7,y+.12+bob,z+fz*L*.55+rz*W*1.7,
        x+fx*L*.5+rx*W*.7,y+.115+bob,z+fz*L*.5+rz*W*.7,
        x+fx*L*.42+rx*W*1.2,y+.1+bob,z+fz*L*.42+rz*W*1.2,
      /* 镰刀前足折着举在胸前 */ x+fx*L*.38-rx*W,y+.07+bob,z+fz*L*.38-rz*W,
        x+fx*L*.72-rx*W*1.6,y+.045+bob,z+fz*L*.72-rz*W*1.6,
        x+fx*L*.55-rx*W*1.3,y+.02,z+fz*L*.55-rz*W*1.3,
        x+fx*L*.38+rx*W,y+.07+bob,z+fz*L*.38+rz*W,
        x+fx*L*.55+rx*W*1.3,y+.02,z+fz*L*.55+rz*W*1.3,
        x+fx*L*.72+rx*W*1.6,y+.045+bob,z+fz*L*.72+rz*W*1.6,
      /* 翅盖背 */ x+fx*L*.3,y+.088+bob,z+fz*L*.3,
        x-rx*W*1.2-fx*L*.85,y+.055+bob,z-rz*W*1.2-fz*L*.85,
        x+rx*W*1.2-fx*L*.85,y+.055+bob,z+rz*W*1.2-fz*L*.85,
      /* 中后足撑着 */ x-rx*W,y+.03,z-rz*W,
        x-rx*L*.75,y,z-rz*L*.75, x-rx*L*.5+fx*L*.2,y,z-rz*L*.5+fz*L*.2,
        x+rx*W,y+.03,z+rz*W,
        x+rx*L*.5+fx*L*.2,y,z+rz*L*.5+fz*L*.2, x+rx*L*.75,y,z+rz*L*.75,
        x-fx*L*.3-rx*W,y+.025,z-fz*L*.3-rz*W,
        x-fx*L*.95-rx*L*.6,y,z-fz*L*.95-rz*L*.6,
        x-fx*L*.7-rx*L*.35,y,z-fz*L*.7-rz*L*.35,
        x-fx*L*.3+rx*W,y+.025,z-fz*L*.3+rz*W,
        x-fx*L*.7+rx*L*.35,y,z-fz*L*.7+rz*L*.35,
        x-fx*L*.95+rx*L*.6,y,z-fz*L*.95+rz*L*.6];
    var base=i*36*3;
    for(var q=0;q<108;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__mantisToasted&&__mantisLevel>.5&&nearest<4&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __mantisToasted=true;
    toast("绿篱上的螳螂","举着两把镰刀一晃一晃装叶子等虫——凑近了三角头会转过来看你。");
  }
}

/* ---- A94 雨后蘑菇: 绿篱边湿土里一夜冒出来 ---- */
var __shrooms=null,__shroomData=[],__shroomLevel=0,__shroomToasted=false;
function __buildShrooms(){
  var anchors=__doveAnchors(),N=26;
  var cap=new THREE.Color(0xb08a5e),cap2=new THREE.Color(0xd8c8a8),
      stem=new THREE.Color(0xece2cc);
  __shrooms=__birdMesh(N,30,function(v){
    return v<18?cap:v<24?cap2:stem;          /* 伞盖/伞沿/菌柄 */
  });
  var sd=20261294;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    var cl=Math.floor(j/3);                  /* 三五成簇, 不均匀撒 */
    __shroomData.push({x:a[0]+Math.sin(cl*2.4)*1.7+(R()-.5)*.55,
      z:a[1]+Math.cos(cl*2.4)*1.7+(R()-.5)*.55,
      s:.55+R()*.85,ph:R()*6.28});
  }
}
function updateShrooms(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var wet=(typeof __wet!=="undefined")?__wet:0;
  var target=mushroomLevel(window.__clothSeason||"mild",wet,wx,snowy);
  if(target>.01&&!__shrooms)__buildShrooms();
  if(!__shrooms)return;
  /* 长得慢缩得也慢: 雨后一夜冒头, 地面干透慢慢瘪下去 */
  __shroomLevel+=(target-__shroomLevel)*Math.min(1,dt*.22);
  __shrooms.visible=__shroomLevel>.02;
  if(!__shrooms.visible)return;
  __shrooms.material.opacity=.97*Math.min(1,__shroomLevel*2.2);
  var pos=__shrooms.geometry.attributes.position;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4;
  __shroomData.forEach(function(m,i){
    var dP=Math.hypot(px-m.x,pz-m.z);
    if(dP<nearest)nearest=dP;
    var grow=Math.min(1,__shroomLevel*1.7)*m.s;
    var R=.055*grow,H=.085*grow;             /* 伞盖约 11cm */
    var x=m.x,z=m.z,verts=[];
    var SEG=6;
    for(var s=0;s<SEG;s++){                  /* 伞盖 */
      var a0=s/SEG*6.283+m.ph,a1=(s+1)/SEG*6.283+m.ph;
      verts.push(x,H,z,
        x+Math.sin(a0)*R,H*.72,z+Math.cos(a0)*R,
        x+Math.sin(a1)*R,H*.72,z+Math.cos(a1)*R);
    }
    for(var s2=0;s2<2;s2++){                 /* 伞沿下卷 */
      var b0=s2*Math.PI+m.ph,b1=b0+Math.PI;
      verts.push(x+Math.sin(b0)*R,H*.72,z+Math.cos(b0)*R,
        x,H*.6,z, x+Math.sin(b1)*R,H*.72,z+Math.cos(b1)*R);
    }
    var w=R*.34;                             /* 菌柄 */
    verts.push(x-w,H*.66,z, x+w,H*.66,z, x-w,0,z,
               x+w,H*.66,z, x+w,0,z, x-w,0,z);
    var base=i*30*3;
    for(var q=0;q<90;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__shroomToasted&&__shroomLevel>.45&&nearest<5&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __shroomToasted=true;
    toast("雨后冒出来的蘑菇","绿篱边湿土里一簇簇顶出来——别摘别吃，看看就行，地面干透它们自己就瘪下去了。");
  }
}

/* ============ 活校园: 刺猬/树荫光斑/蝈蝈 (2026-12-23 A95/A96/A97) ============
   夏夜绿篱边有蟋蟀壁虎 (A84/A91), 贴地慢慢拱着找食的刺猬没有;
   树冠四季换装 (A37), 正午树荫底下晃动的光斑没有;
   秋夜蟋蟀唧唧 (A84), 夏夜绿篱里拉长音的蝈蝈没有。
   都接现有绿篱锚点/树冠登记表/季节判定, 不编新地理。
   证据档位: 通用生活常识, 非校园事实。 */
/*__HEDGE_PURE__*/
function hedgehogLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="snow")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="cold"?.8:
           seasonKey==="mild"?.5:.05;        /* 冬天冬眠, 基本不见 */
  if(wx==="fog")base*=.6;
  return base*__ffRamp((1-sunEl)/6);         /* 天擦黑才出来觅食 */
}
function dappleLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow"||wx==="dusk")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.85:
           seasonKey==="cold"?.55:.15;       /* 冬天叶落尽, 光斑散了 */
  return base*__ffRamp((sunEl-10)/14);       /* 太阳够高才透得下来 */
}
function katydidLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="snow")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="cold"?.75:
           seasonKey==="mild"?.35:0;         /* 夏秋夜里叫, 冬天没了 */
  if(wx==="fog")base*=.5;
  return base*__ffRamp((3-sunEl)/6);         /* 黄昏起叫, 白天歇 */
}
/*__HEDGE_PURE_END__*/

/* ---- A95 夏夜刺猬: 绿篱边拱着找食, 人近了团成球 ---- */
var __hedges2=null,__hedgeData=[],__hedgeLevel=0,__hedgeToasted=false;
function __buildHedgehogs(){
  var anchors=__doveAnchors(),N=5;
  var spine=new THREE.Color(0x6b5638),spine2=new THREE.Color(0x8a7550),
      face=new THREE.Color(0xc9b294),dark=new THREE.Color(0x3a2f22);
  __hedges2=__birdMesh(N,57,function(v){
    return v<12?spine:v<24?spine2:v<33?face:dark; /* 背刺/脸耳/腿鼻眼 */
  });
  var sd=20261295;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    __hedgeData.push({ax:a[0],az:a[1],x:a[0]+(R()-.5)*3,z:a[1]+(R()-.5)*3,
      hd:R()*6.28,ph:R()*6.28,curl:0,sniff:R()*4});
  }
}
function updateHedgehogs(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=hedgehogLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__hedges2)__buildHedgehogs();
  if(!__hedges2)return;
  __hedgeLevel+=(target-__hedgeLevel)*Math.min(1,dt*.9);
  __hedges2.visible=__hedgeLevel>.02;
  if(!__hedges2.visible)return;
  __hedges2.material.opacity=.97*Math.min(1,__hedgeLevel*1.8);
  var pos=__hedges2.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __hedgeData.forEach(function(h,i){
    var dP=Math.hypot(px-h.x,pz-h.z);
    if(dP<nearest)nearest=dP;
    /* 人贴近 1.8m 团成刺球不动 (同学也算), 走远舒展开接着拱 */
    var want=(nearestPersonXZ(h.x,h.z,people,1.8,__faunaNear).d<1.8&&__hedgeLevel>.3)?1:0;
    h.curl+=(want-h.curl)*Math.min(1,dt*(want?3.2:.55));
    if(h.curl<.4){
      h.sniff-=dt;
      if(h.sniff>0){                          /* 停下来鼻子一耸一耸闻 */
        h.hd+=Math.sin(t*2.2+h.ph)*.12*dt;
      }else{
        h.sniff=2.5+((i*7+Math.floor(t))%5);
        h.hd+=Math.sin(t*.37+h.ph*3)*1.4;    /* 换个方向接着找 */
      }
      if(h.sniff>1.2){                        /* 拱着慢慢走, 绕锚点不跑远 */
        var sp=.16*(1-h.curl*2);
        h.x+=Math.sin(h.hd)*sp*dt;h.z+=Math.cos(h.hd)*sp*dt;
        var dx=h.x-h.ax,dz=h.z-h.az,d=Math.hypot(dx,dz);
        if(d>4.2)h.hd=Math.atan2(-dx,-dz)+Math.sin(h.ph)*.8;
      }
    }
    var fx=Math.sin(h.hd),fz=Math.cos(h.hd),rx=fz,rz=-fx;
    var bob=h.sniff>1.2&&h.curl<.4?Math.abs(Math.sin(t*7+h.ph))*.008:0;
    var sniff=h.sniff<=1.2?Math.sin(t*11+h.ph)*.012:0;
    var x=h.x,z=h.z,verts=[],SEG=8;
    for(var s=0;s<SEG;s++){                   /* 背: 一圈刺穹 */
      var a0=s/SEG*6.283,a1=(s+1)/SEG*6.283;
      var ex0=Math.sin(a0),ez0=Math.cos(a0),ex1=Math.sin(a1),ez1=Math.cos(a1);
      verts.push(x+fx*.02,.17+bob,z+fz*.02,
        x+(fx*ex0*.16+rx*ez0*.11),.045,z+(fz*ex0*.16+rz*ez0*.11),
        x+(fx*ex1*.16+rx*ez1*.11),.045,z+(fz*ex1*.16+rz*ez1*.11));
    }
    var hx=x+fx*(.17+sniff),hz=z+fz*(.17+sniff);
    verts.push(                               /* 脸: 尖嘴朝前 */
      hx,.075+bob,hz, x+fx*.09-rx*.055,.11+bob,z+fz*.09-rz*.055,
      x+fx*.09+rx*.055,.11+bob,z+fz*.09+rz*.055,
      hx,.075+bob,hz, x+fx*.09+rx*.055,.03,z+fz*.09+rz*.055,
      x+fx*.09-rx*.055,.03,z+fz*.09-rz*.055,
      /* 鼻尖 */ hx+fx*.035,.07+bob,hz+fz*.035,
      hx-rx*.016,.055+bob,hz-rz*.016, hx+rx*.016,.055+bob,hz+rz*.016,
      /* 两只小耳 */ x+fx*.1-rx*.06,.15+bob,z+fz*.1-rz*.06,
      x+fx*.07-rx*.075,.1+bob,z+fz*.07-rz*.075,
      x+fx*.12-rx*.04,.1+bob,z+fz*.12-rz*.04,
      x+fx*.1+rx*.06,.15+bob,z+fz*.1+rz*.06,
      x+fx*.12+rx*.04,.1+bob,z+fz*.12+rz*.04,
      x+fx*.07+rx*.075,.1+bob,z+fz*.07+rz*.075);
    [[.09,.07],[-.1,.07],[.09,-.07],[-.1,-.07]].forEach(function(Lg){
      var lx=x+fx*Lg[0]+rx*Lg[1],lz=z+fz*Lg[0]+rz*Lg[1];
      var step=h.sniff>1.2?Math.sin(t*7+h.ph+Lg[0]*20)*.02:0;
      verts.push(lx+fx*step,.045,lz+fz*step,
        lx-rx*.02,0,lz-rz*.02, lx+rx*.02,0,lz+rz*.02);
    });
    verts.push(                               /* 两颗黑眼 */
      hx-fx*.03-rx*.038,.095+bob,hz-fz*.03-rz*.038,
      hx-fx*.055-rx*.03,.08+bob,hz-fz*.055-rz*.03,
      hx-fx*.02-rx*.03,.08+bob,hz-fz*.02-rz*.03,
      hx-fx*.03+rx*.038,.095+bob,hz-fz*.03+rz*.038,
      hx-fx*.02+rx*.03,.08+bob,hz-fz*.02+rz*.03,
      hx-fx*.055+rx*.03,.08+bob,hz-fz*.055+rz*.03);
    /* 团球: 所有顶点往球心收, 脸腿都藏进刺里 */
    if(h.curl>.01){
      var cx=x,cy=.105,cz=z;
      for(var q2=0;q2<verts.length;q2+=3){
        var vx=verts[q2]-cx,vy=verts[q2+1]-cy,vz=verts[q2+2]-cz;
        var vl=Math.hypot(vx,vy,vz)||1,R=.115;
        verts[q2]+=(cx+vx/vl*R-verts[q2])*h.curl;
        verts[q2+1]+=(cy+vy/vl*R-verts[q2+1])*h.curl;
        verts[q2+2]+=(cz+vz/vl*R-verts[q2+2])*h.curl;
      }
    }
    var base=i*57*3;
    for(var q=0;q<171;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__hedgeToasted&&__hedgeLevel>.5&&nearest<6&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __hedgeToasted=true;
    toast("绿篱边的刺猬","贴着地慢慢拱着找食，鼻子一耸一耸——凑太近它就团成一颗刺球，退开一会儿自己舒展开。");
  }
}

/* ---- A96 夏日树荫光斑: 叶子缝里漏下来的光在地上晃 ---- */
var __dapple=null,__dappleData=[],__dappleLevel=0,__dappleToasted=false;
function __buildDapple(){
  var crowns=(typeof __treeCrowns!=="undefined")?__treeCrowns:[];
  var leafy=crowns.filter(function(c){return c.kind!=="pine"});
  if(!leafy.length)return;
  var N=90;
  __dapple=__birdMesh(N,6,function(){return new THREE.Color(0xffe9b0)});
  __dapple.material.blending=THREE.AdditiveBlending;
  __dapple.renderOrder=3;
  var sd=20261296;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  var stride=Math.max(1,Math.floor(leafy.length/30));
  for(var j=0;j<N;j++){
    var c=leafy[Math.min(leafy.length-1,(j%30)*stride+((j*7)%stride))];
    var an=R()*6.283,rr=(c.r||3)*(.25+R()*.6);
    __dappleData.push({x:c.x+Math.sin(an)*rr,z:c.z+Math.cos(an)*rr,
      s:.22+R()*.5,ph:R()*6.28,rot:R()*3.14});
  }
}
function updateDapple(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=dappleLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__dapple)__buildDapple();
  if(!__dapple)return;
  __dappleLevel+=(target-__dappleLevel)*Math.min(1,dt*.8);
  __dapple.visible=__dappleLevel>.02;
  if(!__dapple.visible)return;
  var wind=(window.__windNow==null?.3:window.__windNow);
  __dapple.material.opacity=.34*__dappleLevel*(0.7+wind*.6);
  var pos=__dapple.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4;
  __dappleData.forEach(function(d,i){
    var dP=Math.hypot(px-d.x,pz-d.z);
    if(dP<nearest)nearest=dP;
    /* 风吹叶子, 光斑跟着晃、跟着明暗, 不是贴死的圆 */
    var sway=(0.05+wind*.22);
    var x=d.x+Math.sin(t*.9+d.ph)*sway,
        z=d.z+Math.cos(t*.73+d.ph*1.7)*sway;
    var s=d.s*(0.82+0.3*Math.sin(t*1.6+d.ph*2.3))*(0.6+__dappleLevel*.4);
    var c=Math.cos(d.rot+t*.05),sn=Math.sin(d.rot+t*.05);
    var ax=c*s,az=sn*s,bx=-sn*s*.55,bz=c*s*.55,y=.035;
    var verts=[x-ax-bx,y,z-az-bz, x+ax-bx,y,z+az-bz, x+ax+bx,y,z+az+bz,
               x-ax-bx,y,z-az-bz, x+ax+bx,y,z+az+bz, x-ax+bx,y,z-az+bz];
    var base=i*18;
    for(var q=0;q<18;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__dappleToasted&&__dappleLevel>.6&&nearest<7&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __dappleToasted=true;
    toast("树荫底下的光斑","叶子缝里漏下来的光，一块块在地上晃——风一吹，整片树荫都活了。");
  }
}

/* ---- A97 夏夜蝈蝈: 绿篱里拉长音吱——吱—— ---- */
var __katys=null,__katyData=[],__katyLevel=0,__katyToasted=false;
function __katyChirp(distM,ph){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{                                        /* 吱——: 长串高频脉冲, 比蟋蟀粗 */
    var t0=AC.currentTime,g=AC.createGain();
    g.gain.value=Math.max(.004,Math.min(.026,5/(distM+22)));
    g.connect(audioOut());
    var f=5300+Math.sin(ph)*400;
    for(var k=0;k<16;k++){
      var o=AC.createOscillator(),og=AC.createGain(),st=t0+k*.055;
      o.type="triangle";o.frequency.value=f;
      og.gain.setValueAtTime(0,st);
      og.gain.linearRampToValueAtTime(.8,st+.01);
      og.gain.exponentialRampToValueAtTime(.001,st+.045);
      o.connect(og).connect(g);o.start(st);o.stop(st+.055);
    }
  }catch(e){}
}
function __buildKatydids(){
  var anchors=__doveAnchors(),N=8;
  var green=new THREE.Color(0x5f9e3e),pale=new THREE.Color(0x93c45e),
      dark=new THREE.Color(0x3e6e2a);
  __katys=__birdMesh(N,45,function(v){
    return v<15?green:v<33?pale:dark;         /* 长翅/身头/腿须 */
  });
  var sd=20261297;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    __katyData.push({x:a[0]+(R()-.5)*2.6,z:a[1]+(R()-.5)*2.6,
      y:.95+R()*.15,hd:R()*6.28,ph:R()*6.28,chirp:R()*3});
  }
}
function updateKatydids(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=katydidLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__katys)__buildKatydids();
  if(!__katys)return;
  __katyLevel+=(target-__katyLevel)*Math.min(1,dt*.9);
  __katys.visible=__katyLevel>.02;
  if(!__katys.visible)return;
  __katys.material.opacity=.96*Math.min(1,__katyLevel*1.8);
  var pos=__katys.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4,people=faunaPeople();
  __katyData.forEach(function(b,i){
    var dP=Math.hypot(px-b.x,pz-b.z);
    if(dP<nearest)nearest=dP;
    b.chirp-=dt;
    var singing=nearestPersonXZ(b.x,b.z,people,2.1,__faunaNear).d>2&&__katyLevel>.35; /* 人凑近停声 */
    if(b.chirp<=0){
      b.chirp=2.2+((i*19)%11)/4;
      if(singing&&dP<40)__katyChirp(dP,b.ph);
    }
    var fx=Math.sin(b.hd),fz=Math.cos(b.hd),rx=fz,rz=-fx;
    var x=b.x,z=b.z,y=b.y;
    var rub=singing?Math.sin(t*30+b.ph)*.004:0; /* 叫时翅膀在抖 */
    var L=.075,W=.02;                          /* 约 7cm, 翅比身子长 */
    var verts=[
      /* 长翅盖背, 尾尖翘 */ x+fx*L*.5,y+.045,z+fz*L*.5,
        x-rx*W-fx*L*1.15,y+.03+rub,z-rz*W-fz*L*1.15,
        x+rx*W-fx*L*1.15,y+.03-rub,z+rz*W-fz*L*1.15,
        x+fx*L*.5,y+.045,z+fz*L*.5,
        x+rx*W*.6-fx*L*.4,y+.055,z+rz*W*.6-fz*L*.4,
        x-rx*W*.6-fx*L*.4,y+.055,z-rz*W*.6-fz*L*.4,
        x-rx*W-fx*L*1.15,y+.03+rub,z-rz*W-fz*L*1.15,
        x-fx*L*1.35,y+.055,z-fz*L*1.35,
        x+rx*W-fx*L*1.15,y+.03-rub,z+rz*W-fz*L*1.15,
      /* 翅侧垂 */ x+fx*L*.45-rx*W*.8,y+.04,z+fz*L*.45-rz*W*.8,
        x-fx*L*1.1-rx*W*.9,y+.005,z-fz*L*1.1-rz*W*.9,
        x-fx*L*.2-rx*W,y+.01,z-fz*L*.2-rz*W,
        x+fx*L*.45+rx*W*.8,y+.04,z+fz*L*.45+rz*W*.8,
        x-fx*L*.2+rx*W,y+.01,z-fz*L*.2+rz*W,
        x-fx*L*1.1+rx*W*.9,y+.005,z-fz*L*1.1+rz*W*.9,
      /* 身子 */ x+fx*L*.55,y+.035,z+fz*L*.55,
        x-rx*W*.7,y+.01,z-rz*W*.7, x+rx*W*.7,y+.01,z+rz*W*.7,
        x+fx*L*.55,y+.035,z+fz*L*.55,
        x+fx*L*.2,y-.005,z+fz*L*.2, x-rx*W*.7,y+.01,z-rz*W*.7,
        x+fx*L*.55,y+.035,z+fz*L*.55,
        x+rx*W*.7,y+.01,z+rz*W*.7, x+fx*L*.2,y-.005,z+fz*L*.2,
      /* 头与大眼 */ x+fx*L*.85,y+.045,z+fz*L*.85,
        x+fx*L*.55-rx*W*.75,y+.055,z+fz*L*.55-rz*W*.75,
        x+fx*L*.55+rx*W*.75,y+.055,z+fz*L*.55+rz*W*.75,
        x+fx*L*.8-rx*W*.8,y+.06,z+fz*L*.8-rz*W*.8,
        x+fx*L*.6-rx*W*.6,y+.035,z+fz*L*.6-rz*W*.6,
        x+fx*L*.72-rx*W*.45,y+.04,z+fz*L*.72-rz*W*.45,
        x+fx*L*.8+rx*W*.8,y+.06,z+fz*L*.8+rz*W*.8,
        x+fx*L*.72+rx*W*.45,y+.04,z+fz*L*.72+rz*W*.45,
        x+fx*L*.6+rx*W*.6,y+.035,z+fz*L*.6+rz*W*.6,
      /* 长触须往前探 */ x+fx*L*.8-rx*W*.3,y+.055,z+fz*L*.8-rz*W*.3,
        x+fx*L*2.4-rx*W*1.6,y+.1+Math.sin(t*1.7+b.ph)*.008,
        z+fz*L*2.4-rz*W*1.6,
        x+fx*L*.78-rx*W*.2,y+.045,z+fz*L*.78-rz*W*.2,
        x+fx*L*.8+rx*W*.3,y+.055,z+fz*L*.8+rz*W*.3,
        x+fx*L*.78+rx*W*.2,y+.045,z+fz*L*.78+rz*W*.2,
        x+fx*L*2.4+rx*W*1.6,y+.1+Math.cos(t*1.5+b.ph)*.008,
        z+fz*L*2.4+rz*W*1.6,
      /* 后腿折着 */ x-rx*W*.8,y+.03,z-rz*W*.8,
        x-rx*L*1.1-fx*L*.5,y-.02,z-rz*L*1.1-fz*L*.5,
        x-rx*L*.7+fx*L*.3,y-.02,z-rz*L*.7+fz*L*.3,
        x+rx*W*.8,y+.03,z+rz*W*.8,
        x+rx*L*.7+fx*L*.3,y-.02,z+rz*L*.7+fz*L*.3,
        x+rx*L*1.1-fx*L*.5,y-.02,z+rz*L*1.1-fz*L*.5];
    var base=i*45*3;
    for(var q=0;q<135;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__katyToasted&&__katyLevel>.5&&nearest<5&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __katyToasted=true;
    toast("绿篱里的蝈蝈","吱——吱——拉长音叫的那个，通体翠绿翅膀比身子长——凑近了它立刻停声，装成一片叶子。");
  }
}

/* ============ 活校园: 蒲公英/蚊群/冰凌滴水 (2026-12-23 A98/A99/A100) ============
   春夏花坛有蝴蝶蜜蜂 (A42/A70), 绿篱边草地里一吹就散的蒲公英没有;
   夏夜灯下有飞虫蝙蝠 (A73/A62), 绕着人头顶嗡嗡的蚊子没有;
   冬日冰凌正午化短一截 (A69), 尖上滴下来的水没有。
   都接现有绿篱锚点/檐口线/季节判定, 不编新地理。
   证据档位: 通用生活常识, 非校园事实。 */
/*__DANDE_PURE__*/
function dandelionLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="mild"?1:seasonKey==="cold"?.4:
           seasonKey==="summer"?.3:0;        /* 春天最盛, 冬天没有 */
  if(!base)return 0;
  return base*__ffRamp((sunEl-1)/5)*(wx==="dusk"?.6:1);
}
function dandelionBurst(distM,regrowSec){
  return (distM<1.15&&regrowSec<=0)?1:0;    /* 走近绒球才惊起一蓬 */
}
function mosquitoLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.45:
           seasonKey==="cold"?.12:0;         /* 夏天最凶, 冬天绝迹 */
  if(!base)return 0;
  var deep=.55+.45*__ffRamp((sunEl+24)/10);  /* 后半夜弱一截 */
  return base*__ffRamp((5-sunEl)/6)*deep;    /* 天擦黑才出来 */
}
function mosquitoOrbitR(speedMps){
  /* 站着不动贴脸绕, 跑起来跟不上被甩开 */
  return .45+1.25*__ffRamp((speedMps-1.2)/2.6);
}
function icicleMeltLevel(seasonKey,sunEl,wx,snowy){
  var base=seasonKey==="winter"?1:seasonKey==="cold"?.5:0;
  if(!base)return 0;                         /* 没冰凌就没滴水 */
  if(wx==="rain"||wx==="snow")return 0;      /* 下雨被雨盖住, 飘雪冻着 */
  var v=base*__ffRamp((sunEl-7)/9);          /* 太阳够高才化, 正午最勤 */
  return wx==="fog"?v*.35:v;
}
/*__DANDE_PURE_END__*/

/* ---- A98 春日蒲公英: 绿篱边黄花白绒球, 走近绒毛惊起一蓬 ---- */
var __dandes=null,__dandeData=[],__dandeLevel=0,__dandeToasted=false;
var __dandeSeeds=null,__seedData=[];
function __buildDandelions(){
  var anchors=__doveAnchors(),N=36;
  var pos=new Float32Array(N*27*3),col=new Float32Array(N*27*3);
  var leaf=new THREE.Color(0x4a7a38),stem=new THREE.Color(0x6a9a4a),
      puff=new THREE.Color(0xf4f1e6),core=new THREE.Color(0xe8d9a0),
      bloom=new THREE.Color(0xf2c832);
  var sd=20261298;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    var isPuff=R()<.55;
    __dandeData.push({x:a[0]+(R()-.5)*5.2,z:a[1]+(R()-.5)*5.2,
      h:.16+R()*.14,ph:R()*6.28,puff:isPuff,regrow:0,rot:R()*3.14});
    for(var vtx=0;vtx<27;vtx++){             /* 叶6/茎3/花头18 */
      var c=vtx<6?leaf:vtx<9?stem:
        (isPuff?(vtx%3===0?core:puff):bloom);
      col[(j*27+vtx)*3]=c.r;col[(j*27+vtx)*3+1]=c.g;col[(j*27+vtx)*3+2]=c.b;
    }
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  __dandes=new THREE.Mesh(g,new THREE.MeshBasicMaterial({vertexColors:true,
    side:THREE.DoubleSide,transparent:true,opacity:0,depthWrite:false}));
  __dandes.frustumCulled=false;__dandes.visible=false;__dandes.renderOrder=6;
  scene.add(__dandes);
  var SN=168,spos=new Float32Array(SN*3);
  for(var s=0;s<SN;s++){spos[s*3+1]=-5;__seedData.push({life:0,x:0,y:-5,z:0,
    vx:0,vy:0,vz:0,ph:s*1.37});}
  var sg=new THREE.BufferGeometry();
  sg.setAttribute("position",new THREE.BufferAttribute(spos,3));
  __dandeSeeds=new THREE.Points(sg,new THREE.PointsMaterial({color:0xf6f2e4,
    size:.045,transparent:true,opacity:.9,depthWrite:false}));
  __dandeSeeds.frustumCulled=false;__dandeSeeds.visible=false;
  __dandeSeeds.renderOrder=7;scene.add(__dandeSeeds);
}
function __burstDandelion(d){
  var wind=window.__windNow||.3,n=0;
  for(var i=0;i<__seedData.length&&n<14;i++){
    var s=__seedData[i];if(s.life>0)continue;
    s.life=4+((i*7)%10)/3.2;
    s.x=d.x;s.y=d.h;s.z=d.z;
    s.vx=.35+wind*.9+Math.sin(s.ph)*.22;     /* 全校风场往东偏南托着走 */
    s.vz=.22+Math.cos(s.ph)*.22;
    s.vy=.45+((i*13)%7)*.07;
    n++;
  }
  d.regrow=38;                               /* 秃了, 过一阵重新长绒球 */
}
function updateDandelions(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=dandelionLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__dandes)__buildDandelions();
  if(!__dandes)return;
  __dandeLevel+=(target-__dandeLevel)*Math.min(1,dt*1.4);
  __dandes.visible=__dandeLevel>.02;
  var t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var outdoors=typeof mode!=="undefined"&&mode!=="menu"&&
    !(typeof indoor!=="undefined"&&indoor);
  var nearest=1e4,people=faunaPeople();
  if(__dandes.visible){
    __dandes.material.opacity=.97*Math.min(1,__dandeLevel*1.8);
    var pos=__dandes.geometry.attributes.position;
    var wind=window.__windNow||.3;
    __dandeData.forEach(function(d,i){
      var dP=Math.hypot(px-d.x,pz-d.z);
      if(dP<nearest)nearest=dP;
      if(d.regrow>0)d.regrow-=dt;
      if(d.puff&&outdoors&&dandelionBurst(
           nearestPersonXZ(d.x,d.z,people,1.15,__faunaNear).d,d.regrow))
        __burstDandelion(d);   /* 同学蹭过去也惊起一蓬 (A249) */
      var sway=Math.sin(t*1.4+d.ph)*(.012+wind*.03);
      var hx=d.x+sway,hz=d.z+Math.cos(t*1.1+d.ph)*(.01+wind*.02);
      var grow=d.puff&&d.regrow>0?Math.max(.12,1-d.regrow/38):1;
      var Rr=(d.puff?.048:.037)*grow*(0.5+__dandeLevel*.5);
      var verts=[];
      for(var lf=0;lf<2;lf++){               /* 两片贴地锯齿叶 */
        var la=d.rot+lf*2.4,lx=Math.sin(la),lz=Math.cos(la);
        verts.push(d.x,.012,d.z,
          d.x+lx*.11-lz*.03,.008,d.z+lz*.11+lx*.03,
          d.x+lx*.11+lz*.03,.008,d.z+lz*.11-lx*.03);
      }
      verts.push(d.x-.008,0,d.z, d.x+.008,0,d.z, hx,d.h,hz); /* 茎 */
      for(var s2=0;s2<6;s2++){               /* 花头: 绒球是穹, 黄花是盘 */
        var a0=s2/6*6.283+d.rot,a1=(s2+1)/6*6.283+d.rot;
        var dome=d.puff?Rr*.55:Rr*.18;
        verts.push(hx,d.h+dome,hz,
          hx+Math.sin(a0)*Rr,d.h,hz+Math.cos(a0)*Rr,
          hx+Math.sin(a1)*Rr,d.h,hz+Math.cos(a1)*Rr);
      }
      var base=i*27*3;
      for(var q=0;q<81;q++)pos.array[base+q]=verts[q];
    });
    pos.needsUpdate=true;
  }
  /* 惊起的绒毛: 慢慢沉, 被风托着飘远 */
  var anySeed=false;
  var spos=__dandeSeeds.geometry.attributes.position;
  __seedData.forEach(function(s,i){
    if(s.life>0){
      anySeed=true;s.life-=dt;
      s.vy+=( -.06-s.vy)*Math.min(1,dt*.8);  /* 绒毛沉得慢 */
      s.x+=(s.vx+Math.sin(t*2.1+s.ph)*.14)*dt;
      s.z+=(s.vz+Math.cos(t*1.7+s.ph)*.12)*dt;
      var oldY=s.y; s.y+=s.vy*dt;
      /* 落台面 (A273): 以前绒毛只认地面 .03, 飘到绿篱/
         花坛/乒乓台上整团沉进台子里。现在从台面上方
         落到台面就停在那儿 (同花瓣一把尺); 绿篱边刚
         惊起、还在台面以下的绒毛照常往上飘, 不误杀 */
      var landed=s.y<.03||(s.y<1.85&&typeof surfaceTopAt==="function"&&
        particleCrossedSurface(oldY,s.y,surfaceTopAt(s.x,s.z).y,.03));
      /* 绒毛撞楼停下 (A301): 同花瓣一把尺, 飘进楼/棚体积算粘在
         墙上屋顶上, 不穿墙进走廊 */
      if(!landed&&typeof shelters!=="undefined"&&
         precipUnderShelter(s.y,shelterTopAt(s.x,s.z,shelters)))landed=true;
      if(landed||s.life<=0){s.life=0;s.y=-5;}
    }
    spos.array[i*3]=s.x;spos.array[i*3+1]=s.y;spos.array[i*3+2]=s.z;
  });
  spos.needsUpdate=true;
  __dandeSeeds.visible=anySeed;
  if(!__dandeToasted&&__dandeLevel>.5&&nearest<4&&outdoors){
    __dandeToasted=true;
    toast("绿篱边的蒲公英","黄花开完就成一颗颗白绒球——慢慢走近蹭一下，绒毛就惊起一蓬，顺着风往东飘。");
  }
}

/* ---- A99 夏夜蚊群: 站着不动绕头顶嗡嗡, 跑起来甩掉 ---- */
var __mozzies=null,__mozData=[],__mozLevel=0,__mozVis=0,__mozToasted=false;
var __mozPrev=null,__mozSpeed=0,__mozBuzz=2,__mozAnchor=null;
function __mozBuzzSound(){
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{                                       /* 耳边嗡嗡: 锯齿波带颤 */
    var t0=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),
        lfo=AC.createOscillator(),lg=AC.createGain();
    o.type="sawtooth";
    o.frequency.setValueAtTime(590,t0);
    o.frequency.linearRampToValueAtTime(660,t0+.35);
    o.frequency.linearRampToValueAtTime(575,t0+.75);
    lfo.frequency.value=23;lg.gain.value=26;
    lfo.connect(lg);lg.connect(o.frequency);
    g.gain.setValueAtTime(0,t0);
    g.gain.linearRampToValueAtTime(.011,t0+.12);
    g.gain.setTargetAtTime(0,t0+.55,.14);
    o.connect(g);g.connect(audioOut());
    o.start(t0);o.stop(t0+1.05);lfo.start(t0);lfo.stop(t0+1.05);
  }catch(e){}
}
function __buildMosquitoes(){
  var N=14;
  var dark=new THREE.Color(0x2e2a24),wing=new THREE.Color(0xdfe6ea);
  __mozzies=__birdMesh(N,9,function(v){return v<3?dark:wing});
  var sd=20261299;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++)__mozData.push({ph:R()*6.28,sp:1.6+R()*1.8,
    rr:.65+R()*.7,hh:(R()-.5)*.55,dir:R()<.5?1:-1});
}
function updateMosquitoes(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var outdoors=typeof mode!=="undefined"&&mode!=="menu"&&
    !(typeof indoor!=="undefined"&&indoor)&&typeof player!=="undefined"&&
    player.position.y<=2.6;   /* 飞上天/站楼顶蚊子不跟 (A254) */
  var target=outdoors?mosquitoLevel(window.__clothSeason||"mild",el,wx,snowy):0;
  if(target>.01&&!__mozzies)__buildMosquitoes();
  if(!__mozzies)return;
  __mozLevel+=(target-__mozLevel)*Math.min(1,dt*.9);
  if(outdoors){
    var pp=player.position;
    if(__mozPrev&&dt>0){
      var inst=Math.hypot(pp.x-__mozPrev[0],pp.z-__mozPrev[1])/dt;
      __mozSpeed+=(Math.min(inst,12)-__mozSpeed)*Math.min(1,dt*3);
    }
    __mozPrev=[pp.x,pp.z];
    __mozAnchor=[pp.x,pp.y+1.58,pp.z];
  }
  var shaken=__ffRamp((__mozSpeed-2.2)/2.4); /* 跑起来蚊子跟不上 */
  __mozVis+=(__mozLevel*(1-shaken*.85)-__mozVis)*Math.min(1,dt*1.6);
  __mozzies.visible=__mozVis>.03;
  if(!__mozzies.visible)return;
  __mozzies.material.opacity=.92*Math.min(1,__mozVis*1.9);
  var pos=__mozzies.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  /* 离场淡出期间锚在原地散掉, 不跟着人升空 (A254) */
  var px=__mozAnchor?__mozAnchor[0]:player.position.x,
      pz=__mozAnchor?__mozAnchor[2]:player.position.z,
      py=__mozAnchor?__mozAnchor[1]:player.position.y+1.58;
  var orbit=mosquitoOrbitR(__mozSpeed);
  __mozData.forEach(function(m,i){
    var a=m.ph+t*m.sp*m.dir;
    var r=orbit*m.rr*(0.85+0.3*Math.sin(t*2.3+m.ph*3));
    var x=px+Math.sin(a)*r,
        z=pz+Math.cos(a)*r,
        y=py+m.hh+Math.sin(t*3.1+m.ph*5)*.09;
    var fx=Math.cos(a)*m.dir,fz=-Math.sin(a)*m.dir;  /* 切向朝前 */
    var flap=Math.sin(t*46+m.ph*7)*.016;     /* 翅膀快得只剩影 */
    var L=.017,W=.013;
    var verts=[
      x+fx*L,y,z+fz*L, x-fx*L-fz*W*.4,y-.004,z-fz*L+fx*W*.4,
      x-fx*L+fz*W*.4,y-.004,z-fz*L-fx*W*.4,
      x,y+.004,z, x-fz*W-fx*L*.7,y+.01+flap,z+fx*W-fz*L*.7,
      x-fx*L*.2,y+.002,z-fz*L*.2,
      x,y+.004,z, x-fx*L*.2,y+.002,z-fz*L*.2,
      x+fz*W-fx*L*.7,y+.01-flap,z-fx*W-fz*L*.7];
    var base=i*9*3;
    for(var q=0;q<27;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  __mozBuzz-=dt;
  if(__mozBuzz<=0){
    __mozBuzz=2.6+((Math.floor(t)*7)%5)*.5;
    if(outdoors&&__mozLevel>.4&&__mozSpeed<1.2)__mozBuzzSound();
  }
  if(!__mozToasted&&__mozLevel>.5&&__mozSpeed<1.2&&outdoors){
    __mozToasted=true;
    toast("蚊子来了","夏夜站着不动，蚊子就绕着头顶嗡嗡——跑起来它们跟不上，一会儿就甩掉了。");
  }
}

/* ---- A100 冬日正午冰凌滴水: 尖上长大一滴, 掉下去啪一声 ---- */
var __meltDrips=null,__meltData=[],__meltLevel=0,__meltToasted=false;
function __buildMeltDrips(){
  if((typeof __icicleData==="undefined"||!__icicleData.length)&&
     typeof __buildIcicles==="function")__buildIcicles();
  if(typeof __icicleData==="undefined"||!__icicleData.length)return;
  var N=90;
  var drop=new THREE.Color(0xcfe4f2),splash=new THREE.Color(0xe6f0f6);
  __meltDrips=__birdMesh(N,12,function(v){return v<6?drop:splash});
  var sd=20261300;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  var stride=Math.max(1,Math.floor(__icicleData.length/N));
  for(var j=0;j<N;j++){
    var d=__icicleData[Math.min(__icicleData.length-1,j*stride)];
    __meltData.push({x:d.x,z:d.z,top:d.top,tip:d.top-d.len*.82,
      timer:R()*7,state:0,y:0,vy:0,splash:0,ph:R()*6.28});
  }
}
function updateMeltDrips(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=icicleMeltLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__meltDrips)__buildMeltDrips();
  if(!__meltDrips)return;
  __meltLevel+=(target-__meltLevel)*Math.min(1,dt*.8);
  __meltDrips.visible=__meltLevel>.03;
  if(!__meltDrips.visible)return;
  __meltDrips.material.opacity=.88*Math.min(1,__meltLevel*2);
  var pos=__meltDrips.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4;
  var _meltPeople=(typeof faunaPeople==="function")?faunaPeople():null;
  __meltData.forEach(function(d,i){
    var dP=Math.hypot(px-d.x,pz-d.z);
    if(dP<nearest)nearest=dP;
    var dropR=0,dropY=d.tip,splashR=0;
    if(d.state===0){                         /* 尖上慢慢长大 */
      d.timer-=dt*(0.35+__meltLevel);
      var grow=1-Math.max(0,Math.min(1,d.timer/3.2));
      dropR=.012+.02*grow;dropY=d.tip-dropR;
      if(d.timer<=0){d.state=1;d.y=d.tip;d.vy=0;}
    }else if(d.state===1){                   /* 掉下去 */
      d.vy-=9.8*dt;d.y+=d.vy*dt;
      dropR=.026;dropY=d.y;
      if(d.y<=1.85&&dripHeadHit(d.x,d.z,_meltPeople)){
        d.state=2;d.splash=.3;d.splashY=1.82;   /* 溅头顶上 (A264) */
      }else if(d.y<=.04){d.state=2;d.splash=.38;d.splashY=.035;}
    }else{                                   /* 溅开一小圈 (地面或头顶) */
      d.splash-=dt;
      splashR=.05+(0.38-Math.max(0,d.splash))*.55;
      if(d.splash<=0){d.state=0;d.timer=2.5+((i*11+Math.floor(t))%7);}
    }
    var stretch=d.state===1?1+Math.min(1.6,-d.vy*.14):1;
    var verts=[
      d.x,dropY+dropR*stretch,d.z,
      d.x-dropR,dropY,d.z, d.x+dropR,dropY,d.z,
      d.x,dropY-dropR*stretch,d.z,
      d.x+dropR,dropY,d.z, d.x-dropR,dropY,d.z,
      d.x-splashR,(d.splashY||.035),d.z-splashR*.4, d.x+splashR,(d.splashY||.035),d.z-splashR*.4,
      d.x+splashR,(d.splashY||.035),d.z+splashR*.4,
      d.x-splashR,(d.splashY||.035),d.z-splashR*.4, d.x+splashR,(d.splashY||.035),d.z+splashR*.4,
      d.x-splashR,(d.splashY||.035),d.z+splashR*.4];
    var base=i*12*3;
    for(var q=0;q<36;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__meltToasted&&__meltLevel>.5&&nearest<26&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __meltToasted=true;
    toast("冰凌化水了","正午太阳一晒，檐口冰凌尖上长大一滴水，掉下去在地上啪地溅开——楼底下走路留神头顶。");
  }
}

/* ============ 活校园: 踩叶声/热浪/花瓣雨 (2026-12-23 A104/A105/A106) ============
   秋天树下落叶积了厚厚一层 (A38), 脚踩上去却只有水泥闷响;
   夏天正午跑道篮球场晒得发烫, 地面上方空气该晃;
   海棠季粉花开了 (A37), 花瓣该一片片往下落, 不只是树下积层。
   都接现有积叶/季节/风场/绿篱锚点, 不编新地理。
   证据档位: 通用生活常识, 非校园事实。 */
/*__HEAT_PURE__*/
function leafCrunchLevel(litter,wet,wx,snowy,surf){
  if(snowy||wx==="rain"||wx==="snow")return 0;   /* 湿叶不脆, 雪下没叶 */
  if(surf==="tile"||surf==="track"||surf==="court")return 0; /* 室内/塑胶/球场没积叶 */
  var dry=1-__ffRamp(((wet||0)-.18)/.4);         /* 地面洇湿了就不脆了 */
  return __ffRamp(((litter||0)-.42)/.45)*dry;    /* 积叶够厚才踩得响 */
}
function heatShimmerLevel(seasonKey,sunEl,wx,snowy){
  if(seasonKey!=="summer"||snowy)return 0;       /* 只有盛夏 */
  if(wx==="rain"||wx==="fog"||wx==="snow"||wx==="dusk")return 0;
  return __ffRamp((sunEl-34)/14);                /* 太阳够高地面才烫, 正午最晃 */
}
function petalLevel(bloom,sunEl,wx,snowy){
  if(snowy||!(bloom>.5))return 0;                /* 只在海棠季/春雨季 */
  if(wx==="rain"||wx==="fog"||wx==="snow")return 0; /* 下雨花瓣被打落成泥, 不飘 */
  return __ffRamp((sunEl+2)/6)*(wx==="dusk"?.6:1);
}
/*__HEAT_PURE_END__*/

/* ---- A104 秋日踩落叶声: 脚步落地那一下叠一层干叶脆响 ---- */
var __crunchToasted=false;
function leafCrunchSound(strength,pan){
  var look=window.__treeLookCur;
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var wet=(typeof __wet!=="undefined")?__wet:0;
  var surf=(typeof surfaceAt==="function")?surfaceAt():"concrete";
  var lv=leafCrunchLevel(look?look.litter:0,wet,wx,snowy,surf);
  if(lv<.08)return;
  if(typeof AC==="undefined"||!AC||AC.state!=="running")return;
  try{                                       /* 干叶: 高频碎噪声, 三四下小爆裂 */
    if(!stepNoiseBuf)return;
    var t0=AC.currentTime,out=audioOut();
    if(AC.createStereoPanner&&pan){var pn=AC.createStereoPanner();
      pn.pan.value=pan;pn.connect(out);out=pn}
    var bursts=3+(Math.random()<.5?1:0);
    for(var b=0;b<bursts;b++){
      var src=AC.createBufferSource();src.buffer=stepNoiseBuf;
      src.playbackRate.value=1.35+Math.random()*.5;
      var f=AC.createBiquadFilter();f.type="highpass";
      f.frequency.value=2600+Math.random()*1400;
      var g=AC.createGain(),tb=t0+b*(.018+Math.random()*.02);
      var peak=.05*lv*strength*(1-b*.18);
      g.gain.setValueAtTime(0,tb);
      g.gain.linearRampToValueAtTime(peak,tb+.004);
      g.gain.exponentialRampToValueAtTime(.0001,tb+.055);
      src.connect(f).connect(g).connect(out);
      src.start(tb,Math.random()*.25);src.stop(tb+.08);
    }
  }catch(e){}
  if(!__crunchToasted&&lv>.55&&typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __crunchToasted=true;
    toast("踩落叶","秋天树下积了厚厚一层干叶，走过去脚底下咔嚓咔嚓的——下过雨洇湿了就不脆了。");
  }
}

/* ---- A105 夏日正午热浪: 跑道/球场/广场上方空气晃 ---- */
var __shimmer=null,__shimmerData=[],__shimmerLevel=0,__shimmerToasted=false;
function __buildShimmer(){
  /* 落点取既有大面积硬地面: 操场跑道带/篮球场/行政广场, 不编新地理 */
  var spots=[[-83,-128],[-83,-32],[-118,-80],[-48,-80],
    [-110,21],[-83,21],[-56,21],[92,-16],[92,32],[70,8],[114,8]];
  var N=spots.length*6;
  var pale=new THREE.Color(0xeef4f6);
  __shimmer=__birdMesh(N,6,function(){return pale});
  __shimmer.material.blending=THREE.AdditiveBlending;
  var sd=20261305;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var s=spots[j%spots.length];
    __shimmerData.push({x:s[0]+(R()-.5)*22,z:s[1]+(R()-.5)*16,
      w:2.6+R()*3.4,ph:R()*6.28,sp:.7+R()*.8});
  }
}
function updateShimmer(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=heatShimmerLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__shimmer)__buildShimmer();
  if(!__shimmer)return;
  __shimmerLevel+=(target-__shimmerLevel)*Math.min(1,dt*1.1);
  __shimmer.visible=__shimmerLevel>.03;
  if(!__shimmer.visible)return;
  __shimmer.material.opacity=.16*__shimmerLevel;
  var pos=__shimmer.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4;
  __shimmerData.forEach(function(d,i){
    var dP=Math.hypot(px-d.x,pz-d.z);
    if(dP<nearest)nearest=dP;
    /* 一条贴地宽带, 顶边被热气顶得左右晃, 越远看越明显 */
    var sway=Math.sin(t*2.6*d.sp+d.ph)*.55;
    var sway2=Math.sin(t*2.6*d.sp+d.ph+1.4)*.55;
    var h=.85+.3*Math.sin(t*1.7*d.sp+d.ph);
    var verts=[
      d.x-d.w,.06,d.z, d.x+d.w,.06,d.z, d.x+d.w+sway,h,d.z,
      d.x-d.w,.06,d.z, d.x+d.w+sway,h,d.z, d.x-d.w+sway2,h,d.z];
    var base=i*6*3;
    for(var q=0;q<18;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__shimmerToasted&&__shimmerLevel>.55&&nearest<60&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __shimmerToasted=true;
    toast("热浪","盛夏正午跑道和球场晒得发烫，贴着地面那层空气都在晃——这时候没人愿意在操场上多待。");
  }
}

/* ---- A106 海棠花瓣雨: 粉花瓣一片片转着落, 风往东偏南带 ---- */
var __petals=null,__petalData=[],__petalLevel=0,__petalToasted=false;
function __buildPetals(){
  var anchors=__doveAnchors(),N=120;
  var pink=new THREE.Color(0xf2c4d4),deep=new THREE.Color(0xe8a7bf),
      pale=new THREE.Color(0xf8dde8);
  __petals=__birdMesh(N,3,function(v){return v===0?deep:v===1?pink:pale});
  var sd=20261306;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  for(var j=0;j<N;j++){
    var a=anchors[j%anchors.length];
    __petalData.push({ax:a[0],az:a[1],
      x:a[0]+(R()-.5)*14,y:.4+R()*5.2,z:a[1]+(R()-.5)*14,
      ph:R()*6.28,fall:.32+R()*.3,spin:1.6+R()*2.2,sz:.035+R()*.03});
  }
}
function updatePetals(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var look=window.__treeLookCur;
  var target=petalLevel(look?look.bloom:0,el,wx,snowy);
  if(target>.01&&!__petals)__buildPetals();
  if(!__petals)return;
  __petalLevel+=(target-__petalLevel)*Math.min(1,dt*.9);
  __petals.visible=__petalLevel>.03;
  if(!__petals.visible)return;
  __petals.material.opacity=.95*Math.min(1,__petalLevel*1.8);
  var pos=__petals.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var wind=window.__windNow||.3;
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4;
  __petalData.forEach(function(d,i){
    /* 转着圈慢慢落, 被全校风场往东偏南带, 落地回树冠上再来 */
    var oldY=d.y;
    d.y-=d.fall*dt*(0.75+0.45*Math.sin(t*1.9+d.ph));
    d.x+=(.25+wind*1.5+Math.sin(t*1.6+d.ph)*.5)*dt;
    d.z+=(wind*.55+Math.cos(t*1.3+d.ph)*.45)*dt;
    /* 落台面 (A272): 以前花瓣只认地面 .05, 落进绿篱/
       花坛/乒乓台/车顶整片沉进去。现在查落点高度表
       (A269), 落到台面就回树冠再来; 台下飘进去的
       不误收 (particleCrossedSurface 只认上方落下) */
    var landed=d.y<.05||(d.y<1.85&&typeof surfaceTopAt==="function"&&
      particleCrossedSurface(oldY,d.y,surfaceTopAt(d.x,d.z).y,.05));
    /* 花瓣不穿屋顶 (A301): 同 A300 落叶一把尺——飘进楼/棚体积的
       花瓣算落在屋顶上, 回树冠再来, 不在走廊和棚底下冒出来 */
    if(!landed&&typeof shelters!=="undefined"&&
       precipUnderShelter(d.y,shelterTopAt(d.x,d.z,shelters)))landed=true;
    if(landed||Math.hypot(d.x-d.ax,d.z-d.az)>16){
      d.x=d.ax+(Math.sin(d.ph*7+t)*.5)*7;
      d.z=d.az+(Math.cos(d.ph*5+t)*.5)*7;
      d.y=3.6+((i*29)%20)/9;
    }
    var dP=Math.hypot(px-d.x,pz-d.z);
    if(dP<nearest)nearest=dP;
    var a=t*d.spin+d.ph,tilt=Math.sin(t*2.3+d.ph*2)*.8;
    var fx=Math.sin(a),fz=Math.cos(a),s=d.sz;
    var verts=[
      d.x+fx*s,d.y+tilt*s,d.z+fz*s,
      d.x-fz*s*.7,d.y-tilt*s*.5,d.z+fx*s*.7,
      d.x+fz*s*.7,d.y-tilt*s*.5,d.z-fx*s*.7];
    var base=i*3*3;
    for(var q=0;q<9;q++)pos.array[base+q]=verts[q];
  });
  pos.needsUpdate=true;
  if(!__petalToasted&&__petalLevel>.5&&nearest<18&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __petalToasted=true;
    toast("海棠花瓣","海棠开的时候，花瓣一片片转着往下落，风一吹往东偏南飘——树下积的那层粉就是这么来的。");
  }
}

/* ============ 活校园: 窗花/银河/风筝 (2026-12-23 A111/A112/A113) ============
   冬天地面结霜 (A52)、檐口挂冰凌 (A69), 教室玻璃上该结窗花;
   夏夜有流星 (A92) 却没有银河那条淡淡的光带;
   春天海棠飘絮 (A56), 操场上空少一只风筝。
   都接现有季节/风场/窗位参数, 不编新地理:
   A111 冬晨窗花——教学楼西山墙小方窗 + 行政楼东面窗 (A67 同一张
       窗位表) 结一层蕨叶状霜花, 夜里长满、清晨最白、太阳高了
       化掉, 下雨冲没; 春夏秋不结;
   A112 夏夜银河——天黑透后一条星带斜挂天顶 (天穹内侧随镜头走,
       同流星 A92), 夏天最显、冬天只剩淡淡一条, 雨雾雪黄昏不出;
   A113 春日风筝——海棠季/春日白天操场上空三只风筝 (菱形面+飘带
       尾巴+细线垂到场边), 吃全校风场晃荡, 风太小落、雨雾雪收。
   证据档位: 通用生活常识, 非校园事实; 窗位与操场为既有确证参数。 */
/*__WINTERSKY_PURE__*/
function frostPaneLevel(seasonKey,sunEl,wx,snowy){
  var base=seasonKey==="winter"?1:seasonKey==="cold"?.55:0;
  if(!base)return 0;                         /* 春夏秋玻璃不结窗花 */
  if(wx==="rain")return 0;                   /* 暖雨把霜花化没 */
  var melt=1-__ffRamp((sunEl-6)/10);         /* 太阳高过清晨慢慢化掉 */
  return base*melt*(wx==="fog"?.85:1);
}
function milkyWayLevel(seasonKey,sunEl,wx,snowy){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow"||wx==="dusk")return 0;
  var base=seasonKey==="summer"?1:seasonKey==="mild"?.55:
           seasonKey==="cold"?.3:.18;        /* 夏夜银河最显, 冬夜淡淡一条 */
  return base*__ffRamp((-10-sunEl)/8);       /* 天黑透了才看得见 */
}
function kiteLevel(bloom,seasonKey,sunEl,wx,snowy,wind){
  if(snowy||wx==="rain"||wx==="fog"||wx==="snow")return 0;
  var base=(bloom>.5)?1:seasonKey==="mild"?.7:seasonKey==="cold"?.35:0;
  if(!base)return 0;                         /* 春天放风筝, 盛夏隆冬没人放 */
  var w=__ffRamp(((wind==null?.38:wind)-.1)/.22); /* 风太小风筝落下来 */
  return base*w*__ffRamp((sunEl+1)/5)*(wx==="dusk"?.55:1);
}
/*__WINTERSKY_PURE_END__*/

/* ---- A111 冬晨窗花: 一份 InstancedMesh + 程序画的霜花贴图 ---- */
var __frostPanes=null,__frostLevel=0,__frostToasted=false;
function __frostTexture(){
  var cv=document.createElement("canvas");cv.width=cv.height=128;
  var g=cv.getContext("2d");
  var sd=20261311;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  g.clearRect(0,0,128,128);
  /* 从四角和底边往中间长蕨叶状冰枝, 中间留一小块透亮 */
  function branch(x,y,ang,len,w,depth){
    if(depth<=0||len<3)return;
    var x2=x+Math.cos(ang)*len,y2=y+Math.sin(ang)*len;
    g.strokeStyle="rgba(238,246,252,"+(.5+depth*.1)+")";
    g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(x2,y2);g.stroke();
    branch(x2,y2,ang+(R()-.5)*.5,len*.72,w*.72,depth-1);
    branch(x2,y2,ang+.55+R()*.3,len*.55,w*.6,depth-1);
    branch(x2,y2,ang-.55-R()*.3,len*.55,w*.6,depth-1);
  }
  [[2,126,-.9],[126,126,-2.24],[2,2,.9],[126,2,2.24],
   [64,127,-1.57],[2,64,0],[126,64,3.14]].forEach(function(s){
    branch(s[0],s[1],s[2],30+R()*14,2.6,5);
  });
  for(var i=0;i<260;i++){                    /* 细霜点, 靠边密中间疏 */
    var x=R()*128,y=R()*128;
    var edge=Math.min(x,128-x,y,128-y)/64;
    if(R()<edge*.75)continue;
    g.fillStyle="rgba(240,248,253,"+(.25+R()*.5)+")";
    g.fillRect(x,y,1.4,1.4);
  }
  var tx=new THREE.CanvasTexture(cv);return tx;
}
function __buildFrostPanes(){
  var panes=[];                              /* [x,y,z,rotY,w,h] 同 A67 窗位 */
  [-72,-104,-136].forEach(function(cz){      /* 教学楼西山墙小方窗 */
    for(var fi=0;fi<5;fi++)[-4.3,0,4.3].forEach(function(zo){
      panes.push([-4.29,fi*3.7+1.95,cz+zo,-Math.PI/2,1.12,1.42]);
    });
  });
  for(var fi2=0;fi2<9;fi2++)for(var c=0;c<8;c++){ /* 行政楼东面窗阵 */
    var u=-15+c*3.75+1.875;
    if(fi2===0&&Math.abs(u)<4.4)continue;
    panes.push([59.19,fi2*3.9+1.89,8+u+.28,Math.PI/2,1.7,1.94]);
  }
  __frostPanes=new THREE.InstancedMesh(new THREE.PlaneGeometry(1,1),
    new THREE.MeshBasicMaterial({map:__frostTexture(),transparent:true,
      opacity:0,depthWrite:false,side:THREE.DoubleSide}),panes.length);
  __frostPanes.frustumCulled=false;__frostPanes.visible=false;
  __frostPanes.renderOrder=6;scene.add(__frostPanes);
  var M=new THREE.Matrix4(),Q=new THREE.Quaternion(),
      E=new THREE.Euler(),V=new THREE.Vector3(),S=new THREE.Vector3();
  var sd=20261312;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  var col=new THREE.Color();
  panes.forEach(function(p,i){
    E.set(0,p[3],0);Q.setFromEuler(E);
    M.compose(V.set(p[0],p[1],p[2]),Q,S.set(p[4],p[5],1));
    __frostPanes.setMatrixAt(i,M);
    var v=.55+R()*.45;                       /* 每扇窗结的厚薄不一样 */
    __frostPanes.setColorAt(i,col.setRGB(v,v,v));
  });
  __frostPanes.instanceMatrix.needsUpdate=true;
  if(__frostPanes.instanceColor)__frostPanes.instanceColor.needsUpdate=true;
}
function updateFrostPanes(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=frostPaneLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__frostPanes)__buildFrostPanes();
  if(!__frostPanes)return;
  __frostLevel+=(target-__frostLevel)*Math.min(1,dt*.7);
  __frostPanes.visible=__frostLevel>.03;
  if(!__frostPanes.visible)return;
  __frostPanes.material.opacity=.88*__frostLevel;
  if(!__frostToasted&&__frostLevel>.55&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)&&
     typeof player!=="undefined"&&player&&
     Math.hypot(player.position.x-20,player.position.z+40)<95){
    __frostToasted=true;
    toast("窗花","冬晨教室玻璃上结了一层霜花，蕨叶一样从边角往中间长——太阳一高就化没了，早读时看最清楚。");
  }
}

/* ---- A112 夏夜银河: 一条星带挂天穹内侧, 随镜头走 (同流星 A92) ---- */
var __milky=null,__milkyGlow=null,__milkyLevel=0,__milkyToasted=false;
function __buildMilkyWay(){
  var N=1100,pos=new Float32Array(N*3),col=new Float32Array(N*3);
  var sd=20261313;function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
  function gauss(){return (R()+R()+R()-1.5)/1.5}
  for(var i=0;i<N;i++){
    var s=R()*2-1;                           /* 沿星带 -1..1 */
    /* 星带中心线: 从东南低空斜上天顶再往西北落 */
    var cx=Math.sin(s*1.18)*.82,cy=.34+.58*Math.cos(s*1.02),
        cz=Math.cos(s*1.18)*.5-.28;
    var spread=.045+.13*Math.abs(gauss());   /* 带芯密、边缘散 */
    var x=cx+gauss()*spread,y=cy+gauss()*spread*.7,z=cz+gauss()*spread;
    var L=Math.hypot(x,y,z)||1,Rr=640;
    pos[i*3]=x/L*Rr;pos[i*3+1]=Math.max(46,y/L*Rr);pos[i*3+2]=z/L*Rr;
    var b=.35+R()*.65,warm=R()<.22;
    col[i*3]=b;col[i*3+1]=b*(warm?.88:.94);col[i*3+2]=b*(warm?.72:1);
  }
  var g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  g.setAttribute("color",new THREE.BufferAttribute(col,3));
  __milky=new THREE.Points(g,new THREE.PointsMaterial({size:1.7,
    sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,
    depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
  __milkyGlow=new THREE.Points(g,new THREE.PointsMaterial({size:9,
    sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,
    depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));
  [__milkyGlow,__milky].forEach(function(m){
    m.frustumCulled=false;m.visible=false;m.renderOrder=2;scene.add(m);
  });
}
function updateMilkyWay(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var target=milkyWayLevel(window.__clothSeason||"mild",el,wx,snowy);
  if(target>.01&&!__milky)__buildMilkyWay();
  if(!__milky)return;
  __milkyLevel+=(target-__milkyLevel)*Math.min(1,dt*.8);
  var vis=__milkyLevel>.03;
  __milky.visible=vis;__milkyGlow.visible=vis;
  if(!vis)return;
  var cx=(typeof camera!=="undefined")?camera.position.x:0,
      cy=(typeof camera!=="undefined")?camera.position.y:2,
      cz=(typeof camera!=="undefined")?camera.position.z:0;
  __milky.position.set(cx,cy,cz);
  __milkyGlow.position.set(cx,cy,cz);
  __milky.material.opacity=.75*__milkyLevel;
  __milkyGlow.material.opacity=.055*__milkyLevel;
  if(!__milkyToasted&&__milkyLevel>.55&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __milkyToasted=true;
    toast("银河","天黑透了，头顶斜挂着一条淡淡的星带——操场上没路灯的地方抬头看最清楚。");
  }
}

/* ---- A113 春日风筝: 操场上空三只, 吃全校风场 ---- */
var __kites=null,__kiteStrings=null,__kiteData=[],__kiteLevel=0,
    __kiteToasted=false,__kiteHolders=[];
function __buildKites(){
  var cols=[new THREE.Color(0xc94f42),new THREE.Color(0x3f6fb5),
            new THREE.Color(0xe0a83c)];
  var pale=new THREE.Color(0xf2ead8);
  /* 每只: 菱形面 6 顶点 + 尾巴 6 节飘带各 6 顶点 = 42 */
  __kites=__birdMesh(3,42,function(v){
    return v<6?cols[0]:(Math.floor(v/6)%2?pale:cols[0]);
  });
  /* 三只颜色不同: 重刷顶点色 (面与隔节飘带用本色, 另一节米白) */
  var colAttr=__kites.geometry.attributes.color;
  for(var k=0;k<3;k++)for(var v=0;v<42;v++){
    var c=(v<6||Math.floor(v/6)%2===0)?cols[k]:pale;
    colAttr.array[(k*42+v)*3]=c.r;
    colAttr.array[(k*42+v)*3+1]=c.g;
    colAttr.array[(k*42+v)*3+2]=c.b;
  }
  colAttr.needsUpdate=true;
  __kiteStrings=__birdMesh(3,6,function(){
    return new THREE.Color(0xd8dce2);
  });
  __kiteStrings.material.opacity=.3;
  var anchors=[[-92,-96],[-76,-66],[-86,-52]]; /* 操场草皮上放线的人站处 */
  anchors.forEach(function(a,k){
    __kiteData.push({ax:a[0],az:a[1],h:27+k*4.5,ph:k*2.17,
      drift:9+k*3.5});
  });
  /* 放线的人 (A256): 以前线垂到草皮边 1.35 米高就断在空气里,
     注释写着「放线的人站处」人却没建。风筝是运行时懒建的,
     这时 person/npcLooks (02a) 已加载。仰头举线、另一手握线轴,
     朝向下风处 (风筝漂移方向 atan2(1,.34)); 碰撞随显隐开关,
     同雪人/门卫一把尺, 风停收风筝人也收、不留隐形墙。 */
  if(typeof person==="function"&&typeof npcLooks!=="undefined"){
    var ry=Math.atan2(1,.34);
    anchors.forEach(function(a,k){
      var g=person(npcLooks[[3,6,9][k]%npcLooks.length]);
      g.position.set(a[0],0,a[1]); g.rotation.y=ry;
      var u=g.userData;
      u.armR.rotation.x=-1.05; u.elbowR.rotation.x=-.3;   /* 右手举线 */
      u.armL.rotation.x=-.35; u.elbowL.rotation.x=-1.1;   /* 左手握线轴 */
      u.head.rotation.x=-.4;                              /* 仰头看风筝 */
      g.visible=false; scene.add(g);
      var col={x1:9999,x2:9999,z1:9999,z2:9999,dynamic:true};
      if(typeof colliders!=="undefined")colliders.push(col);
      __kiteHolders.push({g:g,col:col,ax:a[0],az:a[1],ry:ry});
    });
  }
}
function updateKites(dt){
  var wx=(typeof weather!=="undefined")?weather:"clear";
  var snowy=(typeof snow!=="undefined"&&snow);
  var el=(window.__sunEl==null?20:window.__sunEl);
  var look=window.__treeLookCur,wind=window.__windNow;
  var target=kiteLevel(look?look.bloom:0,window.__clothSeason||"mild",
    el,wx,snowy,wind);
  if(target>.01&&!__kites)__buildKites();
  if(!__kites)return;
  __kiteLevel+=(target-__kiteLevel)*Math.min(1,dt*.8);
  var vis=__kiteLevel>.03;
  __kites.visible=vis;__kiteStrings.visible=vis;
  __kiteHolders.forEach(function(hd){   /* 人与风筝同显隐, 碰撞同开关 (A256) */
    hd.g.visible=vis;
    if(vis){hd.col.x1=hd.ax-.22;hd.col.x2=hd.ax+.22;
            hd.col.z1=hd.az-.22;hd.col.z2=hd.az+.22}
    else{hd.col.x1=hd.col.x2=hd.col.z1=hd.col.z2=9999}
  });
  if(!vis)return;
  __kites.material.opacity=.96*Math.min(1,__kiteLevel*1.8);
  __kiteStrings.material.opacity=.3*Math.min(1,__kiteLevel*1.8);
  var pos=__kites.geometry.attributes.position,
      spos=__kiteStrings.geometry.attributes.position,
      t=(typeof elapsed!=="undefined")?elapsed:0;
  var w=(wind==null?.38:wind);
  var px=(typeof player!=="undefined")?player.position.x:1e4,
      pz=(typeof player!=="undefined")?player.position.z:1e4;
  var nearest=1e4;
  __kiteData.forEach(function(d,k){
    /* 风往东偏南带, 风筝在锚点下风处晃荡起伏 */
    var sway=Math.sin(t*.53+d.ph)*3.2+Math.sin(t*1.31+d.ph*2)*1.1;
    var x=d.ax+d.drift*(0.55+w)+sway*.6;
    var z=d.az+d.drift*.34*(0.55+w)+Math.cos(t*.47+d.ph)*2.6;
    var y=d.h*(0.72+0.45*Math.min(1,w+.25))+
          Math.sin(t*.83+d.ph*3)*1.5;
    var dP=Math.hypot(px-x,pz-z);if(dP<nearest)nearest=dP;
    /* 菱形面朝下风方向倾斜, 左右摇摆 */
    var roll=Math.sin(t*.91+d.ph)*.38,tilt=.42+Math.sin(t*.67+d.ph)*.14;
    var W=.62,H=.92;                         /* 菱形半宽/半高, 约 1.2m 风筝 */
    var rx=Math.cos(roll),ry=Math.sin(roll);
    var top=[x,y+H,z],bot=[x,y-H,z],
        lft=[x-W*rx,y-W*ry,z+W*tilt],rgt=[x+W*rx,y+W*ry,z-W*tilt];
    var ctr=[x,y,z+.06];
    var verts=[top[0],top[1],top[2],lft[0],lft[1],lft[2],ctr[0],ctr[1],ctr[2],
               top[0],top[1],top[2],ctr[0],ctr[1],ctr[2],rgt[0],rgt[1],rgt[2]];
    /* 尾巴: 六节飘带顺风往下飘, 波浪摆动 */
    var tx=bot[0],ty=bot[1],tz=bot[2];
    for(var sgm=0;sgm<6;sgm++){
      var nx=tx+.34+w*.5+Math.sin(t*2.2+d.ph+sgm*.9)*.22;
      var ny=ty-.52,nz=tz+.14+Math.cos(t*1.9+d.ph+sgm*.8)*.2;
      var bw=.16-sgm*.012;
      verts.push(tx-bw,ty,tz,tx+bw,ty,tz,nx+bw*.8,ny,nz,
                 tx-bw,ty,tz,nx+bw*.8,ny,nz,nx-bw*.8,ny,nz);
      tx=nx;ty=ny;tz=nz;
    }
    var base=k*42*3;
    for(var q=0;q<42*3;q++)pos.array[base+q]=verts[q];
    /* 放线的人跟着风筝晃: 头和举线的手小幅追 sway, 身子轻晃 (A256) */
    var hd=__kiteHolders[k];
    if(hd){
      var u=hd.g.userData;
      u.head.rotation.y=Math.max(-.3,Math.min(.3,sway*.045));
      u.armR.rotation.x=-1.05+Math.sin(t*.83+d.ph*3)*.07;
      u.torso.rotation.z=Math.sin(t*.53+d.ph)*.02;
    }
    /* 细线: 从放线人举起的手 (锚点前方 .45 米、1.42 米高)
       垂弧到风筝面心, 用一条窄带近似; 没人时退回锚点人手高 */
    var hx=hd?d.ax+Math.sin(hd.ry)*.45:d.ax,hy=hd?1.42:1.35,
        hz=hd?d.az+Math.cos(hd.ry)*.45:d.az;
    var mx=(hx+x)/2,my=(hy+y)/2-2.2,mz=(hz+z)/2; /* 线带一点垂弧 */
    var sverts=[hx,hy,hz,mx,my,mz,x,y,z,
                hx+.03,hy,hz,mx+.03,my,mz,x+.03,y,z];
    var sbase=k*6*3;
    for(var q2=0;q2<18;q2++)spos.array[sbase+q2]=sverts[q2];
  });
  pos.needsUpdate=true;spos.needsUpdate=true;
  if(!__kiteToasted&&__kiteLevel>.5&&nearest<85&&
     typeof mode!=="undefined"&&mode!=="menu"&&
     !(typeof indoor!=="undefined"&&indoor)){
    __kiteToasted=true;
    toast("风筝","春天操场上空飘着三只风筝，尾巴一节节摆，线垂到草皮边上——风一停它们就慢慢落下来。");
  }
}

/* ============ 夜里亮窗真建出来 (2026-12-23 A137) ============
   自查抓到: A19/A26 的亮窗层从来没建出来过——03a buildFacadeRelief
   在 GLB 换代时加了 early return, L.lit 永远是空的, __nightWins
   从未赋值, updateDuskLamps/applySky 里整套逐间亮窗逻辑一直空转;
   夜里教学楼/宿舍窗全是黑的, 雪夜菜单却写着「教学楼暖色亮灯」。
   这轮按深度层同一张参数表 (06a buildLideSample/labDepth/
   dormDepth/adminDepth/食堂) 把亮窗真建出来: 一份 InstancedMesh
   薄盒贴在洞口玻璃面外、深框与窗帘之后, 逐窗冷白/暖光 (照片
   A26: 冷白约 78%)、逐窗明暗; 亮窗率对照片: 教学楼约 38%、
   行政楼约 9%、宿舍约 28%、实验楼约 30%、食堂饭点最亮。
   每扇带 kind 标记, 亮灭再跟作息走 (A138, 02c1)。
   证据档位: 窗位为既有确证参数, 亮窗率/冷暖比为夜景照片对照。 */
/*__NIGHTWIN_PURE__*/
function __nwHash(x,y,z,salt){
  var s=Math.sin(x*12.9898+y*78.233+z*37.719+(salt||0)*17.17)*43758.5453;
  return s-Math.floor(s);
}
function __nwLit(x,y,z,rate){return __nwHash(x,y,z,3)<rate}
/*__NIGHTWIN_PURE_END__*/
(function buildNightWindows(){
  var W=[];   /* [x,y,z,sx,sy,sz,kind] kind: teach/corr/lab/dorm/admin/canteen */
  function add(x,y,z,sx,sy,sz,kind,rate){
    if(rate<1&&!__nwLit(x,y,z,rate))return;
    W.push([x,y,z,sx,sy,sz,kind]);
  }
  /* 教学楼三栋: 南窗 (走廊内墙) + 北窗 + 走廊吊灯 (暖光, 全亮) */
  [{dz:0,sBridge:false,nBridge:true},{dz:-32,sBridge:true,nBridge:true},
   {dz:-64,sBridge:true,nBridge:false}].forEach(function(bd){
    var wallZ=-65.18+bd.dz, nz=-78.82+bd.dz;
    [4,13.6,23.2,32.8,42.4,52].forEach(function(ux){
      for(var fi=0;fi<5;fi++){
        var Y=fi*3.7;
        if(!(bd.sBridge&&ux===4)){
          if(fi===0)[-1.7,1.7].forEach(function(off){
            add(ux+off,Y+1.78,wallZ+.06,1.05,1.25,.03,"teach",.25)});
          else add(ux,Y+1.88,wallZ+.06,4.3,1.8,.03,"teach",.38);
        }
        if(!(bd.nBridge&&ux===4))
          add(ux,Y+1.88,nz+.02,4.5,1.85,.03,"teach",.3);
        add(ux,Y+3.36,wallZ+1.18,1.3,.07,.2,"corr",1);  /* 走廊吊灯 */
      }
    });
  });
  /* 实验楼南北两栋 + 东翼 */
  [-136,-104].forEach(function(cz){
    var wallS=cz+6.5, wallN=cz-6.5;
    [-14.4,-4.8,4.8,14.4].forEach(function(ru){
      for(var fi=0;fi<5;fi++){
        var Y=fi*3.7;
        if(fi===0)[-1.7,1.7].forEach(function(off){
          add(94+ru+off,Y+1.78,wallS+.05,1.0,1.2,.03,"lab",.22)});
        else add(94+ru,Y+1.88,wallS+.05,4.15,1.7,.03,"lab",.3);
        [-2.35,2.35].forEach(function(off){
          add(94-(ru+off),Y+1.95,wallN-.05,3.3,1.8,.03,"lab",.25)});
      }
    });
  });
  for(var fi2=0;fi2<5;fi2++){
    var Y2=fi2*3.7;
    [-18,-12,-6,0,6,12,18].forEach(function(u){
      add(117.05,Y2+1.88,-120-u,.03,1.7,3.15,"lab",.3)});
    [-6,0,6].forEach(function(u){
      add(103.95,Y2+1.88,-120+u,.03,1.7,3.15,"lab",.3)});
  }
  /* 宿舍五栋: 北窗 (阳台侧, FP n 面 x 取镜像) + 南窗 */
  [[26,82,56],[26,118,56],[92,118,50],[92,152,56],[-36,118,52]]
  .forEach(function(dm){
    var cx=dm[0],cz=dm[1],w=dm[2],n=Math.round(w/3.73),bw=w/n;
    for(var fi=0;fi<6;fi++){
      var Y=fi*3.3;
      for(var c=0;c<n;c++){
        var u=-w/2+c*bw+bw/2;
        if(!(fi===0&&Math.abs(u)<2.6))
          add(cx-(u+1.12),Y+1.67,cz-7.3,1.0,1.35,.03,"dorm",.28);
        add(cx+u,Y+1.67,cz+7.3,1.0,1.35,.03,"dorm",.22);
      }
    }
  });
  /* 行政楼主楼+两翼: 照片只亮几扇 (主楼西面是浅灰空墙板, 不挂) */
  [[50,8,18,30,9,"e"],[54,-16,24,15,7,"s"],[54,32,24,15,7,"n"]]
  .forEach(function(b){
    var cx=b[0],cz=b[1],w=b[2],d=b[3],floors=b[4],main=b[5];
    [["s",w],["n",w],["e",d],["w",d]].forEach(function(fd){
      var face=fd[0],len=fd[1];
      if(cx===50&&cz===8&&face==="w")return;
      var n=Math.max(2,Math.round(len/3.85)),bw=len/n;
      for(var fi=0;fi<floors;fi++){
        var Y=fi*3.9;
        for(var c=0;c<n;c++){
          var u=-len/2+c*bw+bw/2+.28;
          if(fi===0&&face===main&&Math.abs(u-.28)<4.4)continue;
          var rate=face===main?.09:.06, y=Y+1.89;
          if(face==="s")add(cx+u,y,cz+d/2+.05,1.6,1.85,.03,"admin",rate);
          else if(face==="n")add(cx-u,y,cz-d/2-.05,1.6,1.85,.03,"admin",rate);
          else if(face==="e")add(cx+w/2+.05,y,cz-u,.03,1.85,1.6,"admin",rate);
          else add(cx-w/2-.05,y,cz+u,.03,1.85,1.6,"admin",rate);
        }
      }
    });
  });
  /* 食堂大玻璃: 一层最亮, 饭点/熄灯跟作息 (A138) */
  ["s","n","e","w"].forEach(function(face){
    for(var fi=0;fi<3;fi++){
      var Y=fi*4.4;
      [-14,-10,-6,-2,2,6,10,14].forEach(function(u){
        if(fi===0&&face==="e"&&u===0)return;
        var rate=fi===0?.55:.3, y=Y+2.1;
        if(face==="s")add(-81+u,y,98.05,3.1,2.6,.03,"canteen",rate);
        else if(face==="n")add(-81-u,y,61.95,3.1,2.6,.03,"canteen",rate);
        else if(face==="e")add(-62.95,y,80-u,.03,2.6,3.1,"canteen",rate);
        else add(-99.05,y,80+u,.03,2.6,3.1,"canteen",rate);
      });
    }
  });
  var im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),
    new THREE.MeshBasicMaterial({color:0xffffff}),W.length);
  im.visible=false; im.frustumCulled=false;   /* 实例遍布全校, 别按原点包围球剔除 */
  im.castShadow=false; im.receiveShadow=false;
  var M=new THREE.Matrix4(),Q=new THREE.Quaternion(),
      V=new THREE.Vector3(),S=new THREE.Vector3(),col=new THREE.Color();
  W.forEach(function(a,i){
    M.compose(V.set(a[0],a[1],a[2]),Q,S.set(.001,.001,a[5]));
    im.setMatrixAt(i,M);
    var b=.5+.5*__nwHash(a[0],a[1],a[2],7);        /* 逐窗明暗 */
    if(a[6]==="corr")col.setRGB(1,.82,.58).multiplyScalar(b);
    else if(__nwHash(a[0],a[1],a[2],11)<.78)
      col.setRGB(.8,.89,1).multiplyScalar(b);       /* 冷白日光灯 (照片主体) */
    else col.setRGB(1,.76,.48).multiplyScalar(b);   /* 少数暖光 */
    im.setColorAt(i,col);
  });
  im.instanceMatrix.needsUpdate=true;
  if(im.instanceColor)im.instanceColor.needsUpdate=true;
  __freeze(im);   /* A152: 实例矩阵逐窗改, 网格本身不动 */
  scene.add(im);
  window.__nightWins=im; window.__nightWinBase=W;
})();

/* ============ 分层视差窗 (2026-12-24 a197) ============
   Feed 条目 TSL 分层视差窗 + 独立样板三家员工交叉审后接入。
   原理: 窗面是不透明 quad, 百叶/窗帘层在玻璃后约 0.08m, 室内层
   约 2.2m; 镜头横移时远层滑得多, 差值就是进深。原方案只跑
   WebGPU, 这里用游戏现有 WebGL ShaderMaterial 实现同一原理。
   只盖进不去/假玻璃的窗: 教学楼北窗、实验楼、行政楼、宿舍。
   不碰: 教学楼南窗 (真走廊+可进教室, 结构不动)、食堂大玻璃。
   一份 InstancedMesh + 共享 ShaderMaterial, aSeed/aLit/aKind
   实例属性; quad 在夜里亮窗盒外侧 0.02m、深框前缘内侧, 不
   z-fighting。夜里亮灯率对夜景照片 (教学约38%/实验约30%/
   宿舍约28%/行政约9%), uNight 跟 __lampF 走 (02c1 applySky)。
   性能: fragment 只跑窗面像素; 60m 外简化、120m 外平色;
   百叶 sinc(fwidth) 抗摩尔 + 20-50m 条纹渐隐, 无 fwidth
   扩展时编译回退版 (条纹按距离渐隐, 不摩尔)。
   证据档位: 窗位为既有确证参数表, 室内层为中性结构 (黑板/
   门/顶灯的模糊剪影), 不编造具体教室布置。 */
(function buildParallaxWindows(){
  var W=[]; /* [x,y,z,rotY,w,h,kind,rate] kind 0教室 1实验 2宿舍 3行政 */
  function add(x,y,z,rotY,w,h,kind,rate){W.push([x,y,z,rotY,w,h,kind,rate])}
  /* 教学楼三栋北窗 (立德楼试点同参数推广; 北连廊口西开间跳过) */
  [{dz:0,nBridge:true},{dz:-32,nBridge:true},{dz:-64,nBridge:false}]
  .forEach(function(bd){
    var nz=-78.82+bd.dz;
    [4,13.6,23.2,32.8,42.4,52].forEach(function(ux){
      if(bd.nBridge&&ux===4)return;
      for(var fi=0;fi<5;fi++)add(ux,fi*3.7+1.88,nz-.05,Math.PI,4.5,1.85,0,.38);
    });
  });
  /* 实验楼南北两栋 + 东翼 */
  [-136,-104].forEach(function(cz){
    [-14.4,-4.8,4.8,14.4].forEach(function(ru){
      for(var fi=0;fi<5;fi++){
        var Y=fi*3.7;
        if(fi===0)[-1.7,1.7].forEach(function(off){
          add(94+ru+off,Y+1.78,cz+6.58,0,1.0,1.2,1,.22)});
        else add(94+ru,Y+1.88,cz+6.58,0,4.15,1.7,1,.30);
        [-2.35,2.35].forEach(function(off){
          add(94-(ru+off),Y+1.95,cz-6.58,Math.PI,3.3,1.8,1,.25)});
      }
    });
  });
  for(var fi2=0;fi2<5;fi2++){
    var Y2=fi2*3.7;
    [-18,-12,-6,0,6,12,18].forEach(function(u){
      add(117.13,Y2+1.88,-120-u,Math.PI/2,3.15,1.7,1,.30)});
    [-6,0,6].forEach(function(u){
      add(103.87,Y2+1.88,-120+u,-Math.PI/2,3.15,1.7,1,.30)});
  }
  /* 宿舍五栋南北窗 (北阳台侧镜像同亮窗表) */
  [[26,82,56],[26,118,56],[92,118,50],[92,152,56],[-36,118,52]]
  .forEach(function(dm){
    var cx=dm[0],cz=dm[1],w=dm[2],n=Math.round(w/3.73),bw=w/n;
    for(var fi=0;fi<6;fi++)for(var c=0;c<n;c++){
      var u=-w/2+c*bw+bw/2,Y=fi*3.3;
      if(!(fi===0&&Math.abs(u)<2.6))
        add(cx-(u+1.12),Y+1.67,cz-7.38,Math.PI,1.0,1.35,2,.28);
      add(cx+u,Y+1.67,cz+7.38,0,1.0,1.35,2,.22);
    }
  });
  /* 行政楼主楼+两翼 (主楼西面浅灰空墙板不挂) */
  [[50,8,18,30,9,"e"],[54,-16,24,15,7,"s"],[54,32,24,15,7,"n"]]
  .forEach(function(b){
    var cx=b[0],cz=b[1],w=b[2],d=b[3],floors=b[4],main=b[5];
    [["s",w],["n",w],["e",d],["w",d]].forEach(function(fd){
      var face=fd[0],len=fd[1];
      if(cx===50&&cz===8&&face==="w")return;
      var n=Math.max(2,Math.round(len/3.85)),bw=len/n;
      for(var fi=0;fi<floors;fi++)for(var c=0;c<n;c++){
        var u=-len/2+c*bw+bw/2+.28,y=fi*3.9+1.89;
        if(fi===0&&face===main&&Math.abs(u-.28)<4.4)continue;
        var rate=face===main?.09:.06;
        if(face==="s")add(cx+u,y,cz+d/2+.13,0,1.6,1.85,3,rate);
        else if(face==="n")add(cx-u,y,cz-d/2-.13,Math.PI,1.6,1.85,3,rate);
        else if(face==="e")add(cx+w/2+.13,y,cz-u,Math.PI/2,1.6,1.85,3,rate);
        else add(cx-w/2-.13,y,cz+u,-Math.PI/2,1.6,1.85,3,rate);
      }
    });
  });
  var hasDeriv=false;
  try{hasDeriv=!!renderer.getContext().getExtension("OES_standard_derivatives")}catch(e){}
  var vert=[
    "attribute float aSeed;attribute float aLit;attribute float aKind;attribute vec2 aSize;",
    "varying vec2 vUv;varying vec3 vWorld;varying vec3 vNormal;varying vec3 vTangent;",
    "varying float vSeed;varying float vLit;varying float vKind;varying vec2 vSize;",
    "void main(){vUv=uv;vSeed=aSeed;vLit=aLit;vKind=aKind;vSize=aSize;",
    " vec4 wp=modelMatrix*instanceMatrix*vec4(position,1.0);vWorld=wp.xyz;",
    " vNormal=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(0.0,0.0,1.0));",
    " vTangent=normalize(mat3(modelMatrix)*mat3(instanceMatrix)*vec3(1.0,0.0,0.0));",
    " gl_Position=projectionMatrix*viewMatrix*wp;}"
  ].join("\n");
  var frag=[
    (hasDeriv?"#extension GL_OES_standard_derivatives : enable\n":""),
    "precision highp float;",
    "varying vec2 vUv;varying vec3 vWorld;varying vec3 vNormal;varying vec3 vTangent;",
    "varying float vSeed;varying float vLit;varying float vKind;varying vec2 vSize;",
    "uniform float uNight;",
    "float hash(float n){return fract(sin(n*127.1)*43758.5453);}",
    "float sbox(vec2 p,vec2 a,vec2 b,float r){vec2 q=smoothstep(a-r,a+r,p)*smoothstep(b+r,b-r,p);return q.x*q.y;}",
    /* 室内层: 中性模糊剪影, kind 区分黑板/实验台/宿舍门/办公室 */
    "vec3 room(vec2 q){",
    " vec3 col=mix(vec3(0.15,0.18,0.19),vec3(0.52,0.42,0.26),uNight*vLit);",
    " col=mix(col,mix(vec3(0.09,0.12,0.11),vec3(0.40,0.32,0.20),uNight*vLit),smoothstep(0.64,0.96,q.y));",
    " col=mix(col,mix(vec3(0.20,0.19,0.17),vec3(0.34,0.28,0.19),uNight*vLit),smoothstep(0.20,0.02,q.y));",
    " if(vKind<0.5){", /* 教室: 黑板+课桌排 */
    "  col=mix(col,mix(vec3(0.07,0.15,0.12),vec3(0.15,0.28,0.22),uNight*vLit),sbox(q,vec2(0.10,0.44),vec2(0.66,0.78),0.05)*0.9);",
    "  for(int i=0;i<3;i++){float fi=float(i);float y0=0.05+fi*0.12;",
    "   for(int j=0;j<3;j++){float x0=0.08+float(j)*0.30+fi*0.02;",
    "    col=mix(col,mix(vec3(0.22,0.18,0.13),vec3(0.48,0.38,0.23),uNight*vLit),sbox(q,vec2(x0,y0),vec2(x0+0.20,y0+0.05),0.02)*0.85);}}}",
    " else if(vKind<1.5){", /* 实验: 实验台+仪器柜 */
    "  col=mix(col,mix(vec3(0.16,0.20,0.22),vec3(0.42,0.40,0.30),uNight*vLit),sbox(q,vec2(0.06,0.18),vec2(0.94,0.34),0.03)*0.9);",
    "  col=mix(col,mix(vec3(0.12,0.16,0.18),vec3(0.36,0.34,0.26),uNight*vLit),sbox(q,vec2(0.72,0.40),vec2(0.94,0.80),0.03)*0.85);}",
    " else if(vKind<2.5){", /* 宿舍: 门+床架剪影 */
    "  col=mix(col,mix(vec3(0.28,0.21,0.14),vec3(0.42,0.32,0.19),uNight*vLit),sbox(q,vec2(0.08,0.08),vec2(0.34,0.74),0.02)*0.9);",
    "  col=mix(col,mix(vec3(0.18,0.20,0.24),vec3(0.40,0.34,0.24),uNight*vLit),sbox(q,vec2(0.48,0.10),vec2(0.94,0.42),0.03)*0.85);}",
    " else{", /* 行政: 文件柜+办公桌 */
    "  col=mix(col,mix(vec3(0.20,0.21,0.22),vec3(0.44,0.38,0.27),uNight*vLit),sbox(q,vec2(0.06,0.16),vec2(0.40,0.78),0.03)*0.85);",
    "  col=mix(col,mix(vec3(0.24,0.19,0.14),vec3(0.46,0.36,0.22),uNight*vLit),sbox(q,vec2(0.50,0.14),vec2(0.94,0.36),0.03)*0.85);}",
    " float lamp=exp(-pow((q.x-0.5)*2.8,2.0)-pow((q.y-0.88)*6.0,2.0));",
    " col+=vec3(1.0,0.80,0.48)*lamp*uNight*vLit*0.9;",
    " col+=vec3(0.50,0.60,0.70)*(1.0-uNight)*0.09*smoothstep(0.4,1.0,q.y);",
    " return col;}",
    "void main(){",
    " vec3 V=cameraPosition-vWorld;float dist=length(V);V/=dist;",
    " vec3 N=normalize(vNormal);vec3 T=normalize(vTangent);vec3 B=cross(N,T);",
    " float dn=max(dot(V,N),0.08);",
    " vec2 slope=vec2(dot(V,T),dot(V,B))/dn;", /* 视线横移率 */
    " float raw=0.18;vec2 off=slope*raw/(1.0+abs(slope.x)*0.55+abs(slope.y)*0.55);",
    " /* 远距离降细节: 60m 简化室内, 120m 平色 (手机 fragment 成本) */",
    " float detail=1.0-smoothstep(55.0,120.0,dist);",
    " vec2 roomUv=vUv+off*(2.2/vSize.x)*detail;",
    " vec2 blindUv=vUv+off*max(0.08/vSize.x,0.03)*detail;",
    " vec3 col=room(roomUv);",
    " float outR=1.0-step(0.0,roomUv.x)*step(roomUv.x,1.0)*step(0.0,roomUv.y)*step(roomUv.y,1.0);",
    " col=mix(col,mix(vec3(0.28,0.25,0.20),vec3(0.22,0.18,0.12),uNight),outR*0.85);",
    " if(uNight>0.03&&vLit<0.5)col*=mix(1.0,0.30,uNight)*vec3(0.75,0.85,1.15);", /* 灭窗压暗偏冷 */
    " /* 百叶/窗帘近层 */",
    " float kind=step(0.45,hash(vSeed+3.7));",
    " float cover=mix(0.30+0.45*hash(vSeed+9.1),1.0,step(0.88,hash(vSeed+5.3)));",
    " float slat=0.5;",
    " if(detail>0.02){",
    hasDeriv
      ?"  float bw=fwidth(blindUv.y)*140.0;float sinc=bw<0.001?1.0:sin(bw*0.5)/max(bw*0.5,1e-4);"
      :"  float sinc=1.0-smoothstep(18.0,45.0,dist);",
    "  float distFade=1.0-smoothstep(20.0,50.0,dist);",
    "  slat=0.5+0.5*sin(blindUv.y*140.0)*clamp(sinc,0.0,1.0)*distFade;}",
    " float blindMask=kind*step(1.0-cover,blindUv.y);",
    " vec3 blindCol=mix(vec3(0.80,0.78,0.70),vec3(0.92,0.76,0.47),uNight*vLit)*(0.72+0.28*slat);",
    " blindCol=mix(blindCol,col,0.18*uNight*vLit);",
    " col=mix(col,blindCol,blindMask*0.96);",
    " float curt=(1.0-kind)*(step(blindUv.x,0.16+0.02*sin(blindUv.y*14.0))+step(0.84-0.02*sin(blindUv.y*14.0),blindUv.x));",
    " vec3 curtCol=mix(vec3(0.53,0.60,0.64),vec3(0.68,0.55,0.37),uNight*vLit)*(0.8+0.2*sin(blindUv.x*80.0));",
    " col=mix(col,curtCol,clamp(curt,0.0,1.0)*0.95);",
    " /* 玻璃反射 Schlick F0=0.04 钳 0.6 + 环境梯度 */",
    " float fres=min(0.04+0.96*pow(1.0-dn,5.0),0.6);",
    " vec3 refl=mix(mix(vec3(0.28,0.30,0.28),vec3(0.60,0.70,0.80),vUv.y),mix(vec3(0.05,0.06,0.08),vec3(0.30,0.40,0.55),vUv.y),uNight);",
    " col=mix(col,refl,clamp(fres,0.0,0.65));",
    " /* 中梃: 大窗三等分, 小窗单中梃 */",
    " float mull=0.0;",
    " if(vSize.x>2.5)mull=step(abs(vUv.x-0.333),0.008)+step(abs(vUv.x-0.667),0.008);",
    " else if(vSize.x>1.2)mull=step(abs(vUv.x-0.5),0.012);",
    " mull+=step(abs(vUv.y-0.68),0.010);",
    " col=mix(col,mix(vec3(0.85,0.82,0.73),vec3(0.28,0.28,0.30),uNight),clamp(mull,0.0,1.0));",
    " gl_FragColor=vec4(col,1.0);",
    " #include <tonemapping_fragment>",
    " #include <colorspace_fragment>",
    "}"
  ].join("\n");
  var geo=new THREE.PlaneGeometry(1,1);
  var seed=new Float32Array(W.length),lit=new Float32Array(W.length),
      kindA=new Float32Array(W.length),size=new Float32Array(W.length*2);
  W.forEach(function(a,i){
    seed[i]=__nwHash(a[0],a[1],a[2],21)*100;
    lit[i]=__nwLit(a[0],a[1],a[2],a[7])?1:0;
    kindA[i]=a[6];size[i*2]=a[4];size[i*2+1]=a[5];
  });
  geo.setAttribute("aSeed",new THREE.InstancedBufferAttribute(seed,1));
  geo.setAttribute("aLit",new THREE.InstancedBufferAttribute(lit,1));
  geo.setAttribute("aKind",new THREE.InstancedBufferAttribute(kindA,1));
  geo.setAttribute("aSize",new THREE.InstancedBufferAttribute(size,2));
  var mat=new THREE.ShaderMaterial({vertexShader:vert,fragmentShader:frag,
    uniforms:{uNight:{value:0}},side:THREE.FrontSide});
  var im=new THREE.InstancedMesh(geo,mat,W.length);
  im.frustumCulled=false;im.castShadow=false;im.receiveShadow=false;
  var M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler(),
      V=new THREE.Vector3(),S=new THREE.Vector3();
  W.forEach(function(a,i){
    Q.setFromEuler(E.set(0,a[3],0));
    M.compose(V.set(a[0],a[1],a[2]),Q,S.set(a[4],a[5],1));
    im.setMatrixAt(i,M);
  });
  im.instanceMatrix.needsUpdate=true;
  scene.add(im);
  window.__parallaxWins=im;window.__parallaxWinMat=mat;
  window.__parallaxWinCount=W.length;
})();
