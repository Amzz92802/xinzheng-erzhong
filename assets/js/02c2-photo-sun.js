/* 重生之我在新郑二中上高三 · 02c2-photo-sun.js
   地面照片精修(金字标语/宣传栏/立德楼等) + 新郑真实太阳/星月/下雨
   2026-12-23 继续拆分: 紧跟 02c1 加载, 全局共享, 顺序勿改。 */
/* ============ 地面照片第二批: 金字标语 / 宣传栏红旗 / 党建雕塑 / 立德楼 ============ */
(function(){
  /* 走廊栏板金色大字, 逐间分布 (一张透明贴图一栋楼) */
  function slogans(x,z,w,floors,shift){
    var words=["求真","立德","进取"]; /* 照片只读清这三组金字, 不编其余 */
    var t=canvasTex(1408,floors*136,function(c,W,H){
      c.clearRect(0,0,W,H);
      var fh=H/floors, bays=Math.round(w/8.6), bw=W/bays;
      c.font="900 30px 'Kaiti SC','STKaiti','KaiTi','Songti SC','SimSun',serif";
      c.textAlign="center"; c.textBaseline="middle";
      for(var f=1;f<floors;f++)for(var b=0;b<bays;b++){
        var word=words[(f*3+b+ (shift||0))%words.length];
        var cx=b*bw+bw/2+((shift&&shift>9)?bw/2:0), cy=H-(f+1)*fh+fh*.845;
        if(cx>W-40)continue;
        c.fillStyle="rgba(60,40,8,.75)"; c.fillText(word,cx+2,cy+2);
        var gold=c.createLinearGradient(0,cy-28,0,cy+28);
        gold.addColorStop(0,"#ffe9a8");gold.addColorStop(.55,"#dfb44a");gold.addColorStop(1,"#b8861c");
        c.fillStyle=gold; c.fillText(word,cx,cy);
      }
    });
    var m=new THREE.Mesh(new THREE.PlaneGeometry(w,floors*3.7),
      __stdMat({map:t,transparent:true,roughness:.45,metalness:.3,polygonOffset:true,polygonOffsetFactor:-3}));
    m.position.set(x,floors*1.85,z); scene.add(m);
  }
  slogans(28,-94.80,64,5,2); slogans(28,-126.80,64,5,5);
  slogans(28,-62.80,64,5,12);   /* 高三楼金字错开班牌, 落在间墙上 */
  /* ---- 雪夜视频 (2026-12-22 用户实拍): 立德楼一楼开敞走廊 ----
     白柱 + 灰栏板上系两条红横幅 (黄字), 栏杆下桶装水, 柱上白牌绿边,
     雪压栏板顶。横幅文字照视频读: 贵在坚持难在坚持成在坚持高考冲刺 /
     用汗水浇灌希望用拼搏铸就梦想 (视频帧为"铸就")。 */
  (function(){
    var bz=-72, rz=bz+9.18;
    function bannerTex(txt){return canvasTex(2048,128,function(c,W,H){
      var gr=c.createLinearGradient(0,0,0,H);
      gr.addColorStop(0,"#c22418"); gr.addColorStop(.5,"#a81a10"); gr.addColorStop(1,"#8e140c");
      c.fillStyle=gr; c.fillRect(0,0,W,H);
      c.strokeStyle="rgba(255,220,150,.55)"; c.lineWidth=3; c.strokeRect(8,8,W-16,H-16);
      c.fillStyle="#ffd94e"; c.font="900 74px 'Songti SC','STSong','SimSun',serif";
      c.textAlign="center"; c.textBaseline="middle";
      c.shadowColor="rgba(0,0,0,.45)"; c.shadowOffsetY=3;
      c.fillText(txt,W/2,H/2+4);
    })}
    var lines=["贵在坚持 · 难在坚持 · 成在坚持 · 高考冲刺",
               "用汗水浇灌希望 · 用拼搏铸就梦想"];
    lines.forEach(function(txt,li){
      var tex=bannerTex(txt);
      [[3,25],[31,53]].forEach(function(seg){   /* 入口跨留空, 横幅不挡门 */
        var len=seg[1]-seg[0];
        var geo=new THREE.PlaneGeometry(len,.52,24,1), pos=geo.attributes.position;
        for(var vi=0;vi<pos.count;vi++){        /* 布面微垂: 中间下沉, 两端系紧 */
          var vx=pos.getX(vi); pos.setZ(vi,Math.sin((vx/len+.5)*Math.PI)*.05);
        }
        geo.computeVertexNormals();
        var m=new THREE.Mesh(geo,__stdMat({map:tex,
          roughness:.85}));   /* 单面朝走廊: 院子里只见灰栏板, 不见镜像字 */
        m.position.set((seg[0]+seg[1])/2,1.02-li*.56,rz-.17);
        m.rotation.y=Math.PI;
        m.castShadow=true; scene.add(m);
        [-1,1].forEach(function(sd){            /* 系绳 */
          box(.03,.3,.03,mat(0xd8d2c2,.9),(seg[0]+seg[1])/2+sd*(len/2-.06),
            1.34-li*.56,rz-.12).castShadow=false;
        });
      });
    });
    /* 雪压栏板顶 + 横幅上沿积雪 (只在下雪版出现) */
    [[3,25],[31,53]].forEach(function(seg){
      var len=seg[1]-seg[0];
      var sn=box(len,.09,.34,mat(0xf2f4f8,1),(seg[0]+seg[1])/2,1.34,rz,snowCover);
      sn.castShadow=false;
    });
    /* 栏杆下桶装水: 蓝桶 + 桶颈 + 雪盖, 靠柱脚一排 */
    var barrelM=__stdMat({color:0x5a7f96,roughness:.35,
      transparent:true,opacity:.92});
    [6.5,14.2,22.8,34.5,42.1,50.6].forEach(function(bx,bi){
      var g=new THREE.Group(); g.position.set(bx,0,rz-.55); scene.add(g);
      var body=new THREE.Mesh(new THREE.CylinderGeometry(.17,.185,.46,14),barrelM);
      body.position.y=.24; body.castShadow=true; g.add(body);
      var neck=new THREE.Mesh(new THREE.CylinderGeometry(.055,.11,.13,12),barrelM);
      neck.position.y=.53; g.add(neck);
      var cap=new THREE.Mesh(new THREE.CylinderGeometry(.16,.19,.07,14),mat(0xf2f4f8,1));
      cap.position.y=.5; cap.visible=false; g.add(cap);
      (window.__barrelSnow=window.__barrelSnow||[]).push(cap);
      /* 桶装水实体 (A291, A278 静态道具同类漏网): 立德楼走廊
         栏杆下一排桶装水只有模型没碰撞, 人能从桶身上趟过去。
         带真高 .52 登记, 贴桶挡人、跳得上去站、球滚过来反弹。 */
      colliders.push({x1:bx-.19,x2:bx+.19,z1:rz-.74,z2:rz-.36,h:.52});
      if(bi%2){var b2=body.clone(); b2.position.set(.42,.24,.08); g.add(b2);
        colliders.push({x1:bx+.23,x2:bx+.61,z1:rz-.66,z2:rz-.28,h:.52}) }
    });
    /* 柱上牌: 白底 + 绿边 + 红字行 (视频字小读不清, 只画字行不编内容) */
    var signTex=canvasTex(160,256,function(c,W,H){
      c.fillStyle="#f4f2ea"; c.fillRect(0,0,W,H);
      c.strokeStyle="#2e6a4c"; c.lineWidth=10; c.strokeRect(5,5,W-10,H-10);
      c.fillStyle="#2e6a4c"; c.fillRect(0,H-34,W,34);
      c.fillStyle="#b3271c";
      for(var r=0;r<7;r++)for(var q=0;q<4;q++)
        if((r*4+q)%5!==3)c.fillRect(26+q*30,26+r*26,20,15);
    });
    for(var cx=1.2;cx<=54.8;cx+=8.6){
      var sp=new THREE.Mesh(new THREE.PlaneGeometry(.62,1.0),
        __stdMat({map:signTex,roughness:.7}));
      sp.position.set(cx,1.95,rz-.29); sp.rotation.y=Math.PI; scene.add(sp); /* 牌朝走廊内 */
    }
    /* 宣传栏后方形树池积雪 (视频: 黑框宣传栏 + 方池 + 裸树一排) */
    [4,18,32,46].forEach(function(bx){
      box(2.5,.42,2.5,mat(0x5c4a3c,1),bx,.21,-64.6);
      box(2.7,.1,2.7,mat(0x6e5a48,1),bx,.46,-64.6);
      var sn2=box(2.3,.12,2.3,mat(0xf2f4f8,1),bx,.55,-64.6,snowCover); sn2.castShadow=false;
      colliders.push({x1:bx-1.35,x2:bx+1.35,z1:-65.95,z2:-63.25,h:.55});
    });
    /* 校门内限速5牌 (视频校门段) */
    (function(){
      colliders.push({x1:123.86,x2:124.14,z1:-3.64,z2:-3.36});   /* 限速牌杆实体 (A280) */
      colliders.push({x1:123.94,x2:124.06,z1:-3.92,z2:-3.08,yb:2.03,h:2.87});   /* 牌面实体 (A284): 圆牌下沿 2.03 米, 跳起挡头 */
      var g=new THREE.Group(); g.position.set(124,0,-3.5); g.rotation.y=Math.PI/2; scene.add(g);
      var pole=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,2.6,8),mat(0xb9bec6,.4));
      pole.position.y=1.3; pole.castShadow=true; g.add(pole);
      var sign=new THREE.Mesh(new THREE.CircleGeometry(.42,28),
        __stdMat({roughness:.5,map:canvasTex(192,192,function(c,W,H){
          c.fillStyle="#f6f4ee"; c.beginPath(); c.arc(96,96,94,0,7); c.fill();
          c.strokeStyle="#c22418"; c.lineWidth=20;
          c.beginPath(); c.arc(96,96,80,0,7); c.stroke();
          c.fillStyle="#1c1e22"; c.font="900 104px Georgia,serif";
          c.textAlign="center"; c.textBaseline="middle"; c.fillText("5",96,102);
        })}));
      sign.position.y=2.45; g.add(sign);
      var back=new THREE.Mesh(new THREE.CircleGeometry(.42,28),mat(0x9aa0a6,.5));
      back.position.y=2.45; back.rotation.y=Math.PI; back.position.z=-.015; g.add(back);
    })();
  })();

  /* 二楼走廊栏板一排小红旗 + 楼间院落浅铺砖 + 墙脚绿篱 (教学楼院落与连廊.jpg) */
  [-72,-104,-136].forEach(function(bz){
    for(var fx=-2;fx<=58;fx+=3.4){ if(fx>16&&fx<40)continue;
      box(.035,.85,.035,0x8d9299,fx,3.7+1.65,bz+6.75+2.3).castShadow=false;
      var fl=new THREE.Mesh(new THREE.PlaneGeometry(.52,.34),
        __stdMat({color:0xc22a1e,roughness:.85,side:THREE.DoubleSide}));
      fl.position.set(fx+.27,3.7+1.92,bz+9.05); fl.rotation.y=.25; scene.add(fl);
    }
    (bz===-72?[[-2,22],[36,58]]:[[2.6,22],[36,58]]).forEach(function(rg){
      /* 一楼灰栏板前绿篱 (照片), 入口与连廊口留空 */
      box(rg[1]-rg[0],.58,.75,mat(0x3f5a34,1),(rg[0]+rg[1])/2,.29,bz+9.5);
      /* 绿篱实体 (A280): 以前整排穿身进走廊; 矮台面尺 h=.62 同石球,
         一步跨过绿篱进敞开走廊照常, 不再从篱子里趟过去 */
      colliders.push({x1:rg[0],x2:rg[1],z1:bz+9.12,z2:bz+9.88,h:.62});
    });
    /* 东西两端一楼走廊开口: 深色进深 + 白框 + 厅灯, 可步行进出 (触发在 checkThresholds) */
    [-4.12,60.12].forEach(function(ex){
      /* 开口后真小厅进深 (旧版深色平面): 地面/侧墙/后墙门窗/灯带 */
      var _in=ex<28?1:-1;
      box(2.6,.08,2.6,mat(0xcac2b0,.9),ex+_in*1.3,.02,bz+7.9).castShadow=false;
      box(2.6,.16,2.6,mat(0xf0ece0,.95),ex+_in*1.3,3.28,bz+7.9).castShadow=false;
      [-1.3,1.3].forEach(function(dz){
        box(2.6,3.2,.18,mat(0xefe9da,.96),ex+_in*1.3,1.6,bz+7.9+dz).castShadow=false;});
      box(.2,3.2,2.6,mat(0xf1ebdc,.96),ex+_in*2.6,1.6,bz+7.9).castShadow=false;
      box(.1,2.42,1.06,mat(0x3d2c22,.55),ex+_in*2.46,1.21,bz+7.35).castShadow=false;
      box(.08,1.7,1.3,__stdMat({color:0x8fb0c0,roughness:.15,metalness:.2}),
        ex+_in*2.48,1.95,bz+8.55).castShadow=false;
      box(.34,.26,2.9,mat(0xf6f0de,.88),ex,3.14,bz+7.9);
      [-1.32,1.32].forEach(function(dz){box(.34,3.05,.26,mat(0xf6f0de,.88),ex,1.52,bz+7.9+dz)});
      box(1.6,.07,.18,__stdMat({color:0xffffff,emissive:0xfff0d0,emissiveIntensity:1.6}),
        ex+_in*1.3,3.05,bz+7.9).castShadow=false;
    });
    if(bz===-136){box(62,.62,.8,mat(0x3f5a34,1),28,.31,bz-7.4); /* 北墙脚绿篱 */
      colliders.push({x1:-3,x2:59,z1:bz-7.8,z2:bz-7.0,h:.62});}   /* 实体同南绿篱 (A280) */
    else [[-3,-1.6],[2.6,59]].forEach(function(rg){            /* 连廊口留空 */
      box(rg[1]-rg[0],.62,.8,mat(0x3f5a34,1),(rg[0]+rg[1])/2,.31,bz-7.4);
      colliders.push({x1:rg[0],x2:rg[1],z1:bz-7.8,z2:bz-7.0,h:.62});});
  });
  box(74,.17,.3,mat(0x9aa0a4,.95),28,.085,-48.35);               /* 路缘石 */
  box(74,.06,.55,mat(0x9a5a48,.95),28,.03,-48.78);               /* 红砖收边带 */
  [-88,-120].forEach(function(cz){                              /* 楼间院落浅色铺砖 */
    var pv=canvasTex(256,256,function(c,W,H){c.fillStyle="#b8b0a2";c.fillRect(0,0,W,H);
      c.strokeStyle="rgba(120,110,96,.6)";c.lineWidth=2;
      for(var y=0;y<=H;y+=32){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
      for(var x=0;x<=W;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
      c.fillStyle="rgba(150,138,118,.35)";for(var i=0;i<40;i++)c.fillRect((i*67)%W,(i*41)%H,30,14)});
    pv.wrapS=pv.wrapT=THREE.RepeatWrapping; pv.repeat.set(22,5.4);
    flat(72,17.5,__stdMat({map:pv,roughness:1}),28,cz,.07);
  });
  /* 楼前红砖格栅铺地 */
  var lattice=canvasTex(256,256,function(c,W,H){
    c.fillStyle="#5c6e42";c.fillRect(0,0,W,H);
    for(var y=0;y<4;y++)for(var x=0;x<4;x++){
      c.fillStyle=(x+y)%2?"#9a5a48":"#8f5240"; c.fillRect(x*64+3,y*64+3,58,58);
      c.fillStyle="#55683e";
      [[16,16],[48,16],[16,48],[48,48]].forEach(function(h){c.beginPath();c.arc(x*64+h[0],y*64+h[1],8,0,7);c.fill()});
    }
  });
  lattice.wrapS=lattice.wrapT=THREE.RepeatWrapping; lattice.repeat.set(10,1.2);
  flat(72,6,__stdMat({map:lattice,roughness:1}),28,-52.5,.075);
  /* 黑框宣传栏 (2026-12-22照片): 黑柱黑梁 + 左右两块海报 (绿/粉), 不编海报文字 */
  var posterTex=function(kind){return canvasTex(384,300,function(c,W,H){
    if(kind==="green"){
      var gr=c.createLinearGradient(0,0,0,H); gr.addColorStop(0,"#bfe0d8"); gr.addColorStop(1,"#5f9a8a");
      c.fillStyle=gr; c.fillRect(0,0,W,H);
      c.fillStyle="#2e6a5a"; c.fillRect(0,0,W,52);
      c.fillStyle="rgba(255,255,255,.9)"; c.fillRect(28,78,W-56,120);
      c.fillStyle="#7fb3a4"; c.beginPath(); c.moveTo(28,198); c.lineTo(150,104);
      c.lineTo(240,168); c.lineTo(310,118); c.lineTo(W-28,198); c.closePath(); c.fill();
      c.fillStyle="rgba(40,70,60,.75)";
      for(var l=0;l<3;l++)c.fillRect(30,222+l*24,W-90-(l%2)*70,9);
    }else{
      var gr2=c.createLinearGradient(0,0,0,H); gr2.addColorStop(0,"#f6dfe4"); gr2.addColorStop(1,"#d86a7a");
      c.fillStyle=gr2; c.fillRect(0,0,W,H);
      c.fillStyle="#a81c2e"; c.fillRect(0,H-64,W,64);
      c.fillStyle="rgba(255,255,255,.95)";
      for(var r=0;r<2;r++)for(var q=0;q<4;q++)c.fillRect(30+q*84,58+r*86,70,72);
      c.fillStyle="#c22a3a"; c.fillRect(0,0,W,40);
    }
  })};
  var posterGreen=posterTex("green"), posterPink=posterTex("pink");
  function noticeBoard(bx,bz,ry){
    var g=new THREE.Group(); g.position.set(bx,0,bz); g.rotation.y=ry||0; scene.add(g);
    var frameM=mat(0x241a16,.6);
    [-2.45,0,2.45].forEach(function(x){
      box(.17,2.55,.17,frameM,x,1.28,0,g);
      box(.44,.22,.44,frameM,x,.11,0,g);                 /* 柱脚 */
    });
    box(5.7,.2,.2,frameM,0,2.58,0,g);                    /* 顶梁 */
    [-2.45,2.45].forEach(function(x){box(.17,.34,.17,frameM,x,2.8,0,g)});  /* 梁端出头 */
    box(5.15,.14,.14,frameM,0,.62,0,g);                  /* 下横档 */
    [[-1.28,posterGreen],[1.28,posterPink]].forEach(function(p){
      var b=new THREE.Mesh(new THREE.BoxGeometry(2.42,1.72,.09),
        [frameM,frameM,frameM,frameM,
         __stdMat({map:p[1],roughness:.55}),
         __stdMat({map:p[1]==posterGreen?posterPink:posterGreen,roughness:.55})]);
      b.position.set(p[0],1.58,0); b.castShadow=true; g.add(b);
    });
    /* 宣传栏分段带高 (A294, 同 A283 牌面一把尺): 以前整块没 h,
       球从顶梁上空飞过去被空气弹回来。下横档顶 .69 米一段,
       海报面下沿 .72/上沿 2.44 带底高一段——地面照旧挡人,
       球砸海报反弹, 高过顶梁照常飞过去。 */
    colliders.push({x1:bx-2.6,x2:bx+2.6,z1:bz-.35,z2:bz+.35,h:.69},
      {x1:bx-2.6,x2:bx+2.6,z1:bz-.35,z2:bz+.35,yb:.72,h:2.44});
  }
  [4,18,32,46].forEach(function(bx){noticeBoard(bx,-61.2,0)});          /* 立德楼前一排 */
  [-88,-120].forEach(function(cz){                                       /* 楼间院落各两块 */
    noticeBoard(19,cz-4.6,0); noticeBoard(39,cz+4.6,Math.PI);
  });
  /* 成排红旗 (宣传栏前) */
  var redFlagTex=canvasTex(128,192,function(c,W,H){
    c.clearRect(0,0,W,H);
    var gr=c.createLinearGradient(0,0,W,0);
    gr.addColorStop(0,"#a81c12");gr.addColorStop(.5,"#d8341f");gr.addColorStop(1,"#b32416");
    c.fillStyle=gr; c.beginPath(); c.moveTo(4,2);
    c.quadraticCurveTo(W*.6,10,W-4,26); c.quadraticCurveTo(W*.82,H*.5,W-10,H-16);
    c.quadraticCurveTo(W*.5,H-6,4,H-2); c.closePath(); c.fill();
  });
  function redFlag(x,z,ry){
    var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry||0; scene.add(g);
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,4.6,7),mat(0xd8dce0,.35));
    pole.position.y=2.3; pole.castShadow=true; g.add(pole);
    var f=new THREE.Mesh(new THREE.PlaneGeometry(1.15,2.5),
      __stdMat({map:redFlagTex,transparent:true,alphaTest:.3,side:THREE.DoubleSide,roughness:.85}));
    f.position.set(.6,3.25,0); f.castShadow=true; g.add(f);
    var base=new THREE.Mesh(new THREE.CylinderGeometry(.3,.38,.18,12),mat(0x8d8880));
    base.position.y=.09; g.add(base);
    /* 红旗杆实体 (A279): 十六根旗杆连底座以前全能穿身;
       无 h 挡杆身, 盒宽盖住底座半径脚不踩进座里 */
    colliders.push({x1:x-.28,x2:x+.28,z1:z-.28,z2:z+.28});
    /* 旗面实体 (A290, A284 牌面同类漏网): 红旗面 1.15×2.5、下沿
       2.0 米, 以前只登记了旗杆——地面从旗面底下走过没事, 跳起来
       头顶约 2.59 米正好从旗面里穿过去, 球也能穿旗。旗面转了
       ry 弧度, 沿旗面轴线排三只带底高 yb 的小盒贴住旗面,
       地面不挡、跳起挡头、球砸旗面反弹。 */
    [-.38,0,.38].forEach(function(o){
      var _fx=x+(.6+o)*Math.cos(ry||0), _fz=z-(.6+o)*Math.sin(ry||0);
      colliders.push({x1:_fx-.28,x2:_fx+.28,z1:_fz-.28,z2:_fz+.28,yb:2.0,h:4.5});
    });
  }
  for(var i=0;i<10;i++)redFlag(0+i*6.4,-58.6,(i%3-1)*.25);
  for(i=0;i<6;i++)redFlag(72+i*10,-4.5,.4);
  /* 石球路障 */
  for(i=0;i<7;i++){
    var ball=new THREE.Mesh(new THREE.SphereGeometry(.42,16,12),
      __stdMat({color:0x8d8a84,roughness:.55}));
    ball.position.set(-2+i*10,.4,-49.8); ball.castShadow=true; ball.receiveShadow=true; scene.add(ball);
    colliders.push({x1:-2+i*10-.42,x2:-2+i*10+.42,z1:-50.22,z2:-49.38,h:.62});   /* 石球一步跨过去 */
  }
  /* 行政楼侧红色党建雕塑: 飘扬的红旗造型 */
  (function(){
    var g=new THREE.Group(); g.position.set(71,0,-18); g.rotation.y=.5; scene.add(g);
    box(5.6,.8,1.3,0xcabfa8,0,.4,0,g);
    var shape=new THREE.Shape();
    shape.moveTo(-2.4,0); shape.lineTo(-2.4,3.1);
    shape.quadraticCurveTo(-1.2,3.7,0,3.25);
    shape.quadraticCurveTo(1.3,2.8,2.5,3.3);
    shape.lineTo(2.5,.7);
    shape.quadraticCurveTo(1.2,.25,0,.65);
    shape.quadraticCurveTo(-1.3,1.05,-2.4,.6);
    shape.closePath();
    var flagM=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.32,bevelEnabled:true,bevelSize:.05,bevelThickness:.05}),
      __stdMat({color:0xb81f14,roughness:.38,metalness:.15}));
    flagM.position.set(0,.8,-.16); flagM.castShadow=true; g.add(flagM);
    var tx=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.6),__stdMat({transparent:true,roughness:.4,
      map:canvasTex(640,380,function(c,W,H){
        c.clearRect(0,0,W,H);
        c.fillStyle="#f2c94c"; c.beginPath(); c.arc(84,74,34,0,7); c.fill();
        c.fillStyle="#b81f14"; c.beginPath(); c.arc(84,74,26,0,7); c.fill();
        c.fillStyle="#f2c94c"; c.font="900 44px 'Songti SC',serif"; c.textAlign="center"; c.textBaseline="middle";
        c.fillText("党",84,76);
        /* 照片只确证红旗造型+金色党徽, 雕塑文字看不清, 不编字 */
      })}));
    tx.position.set(0,2.55,.24); g.add(tx);
    /* 雕塑实体 (A287): 整组转了 .5 弧度, 以前一只轴对齐盒子
       (5.2×1.8) 盖不住斜着的 5.6 米长底座, 两头各有一米多
       露在盒外能穿身, 盒子四角又是空气。改沿雕塑轴线分段:
       底座段带真高 .8 跳得上去站, 红旗段带底高 .8 (A283)
       站上底座贴旗挡人、地面跳起头进旗面也挡, 球砸旗反弹。 */
    for(var _si=-3;_si<=3;_si++){
      var _sx=71+_si*.8*Math.cos(.5), _sz=-18-_si*.8*Math.sin(.5);
      colliders.push({x1:_sx-.62,x2:_sx+.62,z1:_sz-.62,z2:_sz+.62,h:.8});
      colliders.push({x1:_sx-.34,x2:_sx+.34,z1:_sz-.34,z2:_sz+.34,h:4.5,yb:.8});
    }
  })();
  /* 立德楼: 东端山墙竖排三字 + 刻字景观石 + 花箱 + 绿桶 + 红色灯杆标语 */
  (function(){
    var t=canvasTex(150,512,function(c,W,H){
      c.clearRect(0,0,W,H);
      c.font="900 124px 'Kaiti SC','STKaiti','KaiTi','Songti SC','SimSun',serif";
      c.textAlign="center"; c.textBaseline="middle";
      "立德楼".split("").forEach(function(ch,i){
        c.fillStyle="rgba(240,230,210,.55)"; c.fillText(ch,W/2+3,90+i*166+3);
        c.fillStyle="#3d332a"; c.fillText(ch,W/2,90+i*166);
      });
    });
    var m=new THREE.Mesh(new THREE.PlaneGeometry(2.2,7.5),
      __stdMat({map:t,transparent:true,roughness:.7}));
    m.rotation.y=Math.PI/2; m.position.set(60.16,11.5,-72); scene.add(m);
    /* 景观石 (2026-12-23 用户截图: 求真石太靠近教学楼, 往前边放——
       从楼东南角 (63,-60.5) 南移 5.5m 到楼前院落 (61.8,-55), 离南墙约 10m,
       也让开教学楼东路路面) */
    var stone=new THREE.Mesh(new THREE.DodecahedronGeometry(1.5,0),
      __stdMat({color:0xb4b0a6,roughness:.95,flatShading:true}));
    stone.position.set(61.8,1.15,-55); stone.scale.set(1.25,1.05,.62); stone.rotation.y=-.4;
    stone.castShadow=true; stone.receiveShadow=true; scene.add(stone);
    var carve=new THREE.Mesh(new THREE.PlaneGeometry(1.5,2.0),__stdMat({transparent:true,roughness:.8,
      map:canvasTex(200,280,function(c,W,H){
        c.clearRect(0,0,W,H); c.fillStyle="#a81c12";
        c.font="900 104px 'Kaiti SC','KaiTi','Songti SC',serif"; c.textAlign="center"; c.textBaseline="middle";
        c.fillText("求",W/2,72); c.fillText("真",W/2,196);
      })}));
    carve.position.set(62.2,1.2,-54.05); carve.rotation.y=.25; scene.add(carve);
    /* 求真石实体 (A288): 石头转了 -.4 弧度、长轴 3.75 米,
       以前一只 3.2×1.8 的正盒子盖不住斜长轴, 两头和南北
       两侧各有半米多石头露在盒外, 贴边走半个身子进石头。
       改沿长轴排五只盒子贴住石身 (宣传栏 A279 同一把尺)。 */
    for(var _qi=-2;_qi<=2;_qi++){
      var _qx=61.8+_qi*.6*Math.cos(.4), _qz=-55+_qi*.6*Math.sin(.4);
      colliders.push({x1:_qx-.6,x2:_qx+.6,z1:_qz-.8,z2:_qz+.8});
    }
    /* 木花箱 + 绿色垃圾桶 */
    box(1.9,.9,1.15,0x7a3a26,59.5,.45,-57.5);
    colliders.push({x1:58.55,x2:60.45,z1:-58.08,z2:-56.92,h:.92}); /* 花箱实体, 同艺术馆门前花箱一把尺 (A279) */
    var sh=new THREE.Mesh(new THREE.IcosahedronGeometry(.78,1),
      __stdMat({color:0x3d5c33,roughness:1,flatShading:true}));
    sh.position.set(59.5,1.25,-57.5); sh.scale.set(1.3,.8,.85); sh.castShadow=true; scene.add(sh); __hedges.push(sh);
    [[66.5,-57.8],[67.5,-57.8]].forEach(function(b){
      box(.72,1.05,.6,0x1e7a4c,b[0],.53,b[1]); box(.78,.12,.66,0x17603c,b[0],1.1,b[1]);
      colliders.push({x1:b[0]-.39,x2:b[0]+.39,z1:b[1]-.33,z2:b[1]+.33,h:1.12}); /* 绿垃圾桶实体 (A279) */
    });
    /* 红色灯杆标语牌 */
    var bannerTex=canvasTex(110,420,function(c,W,H){
      c.fillStyle="#c62818"; c.fillRect(0,0,W,H);   /* A513 红牌提亮, 清晨不黑红整块 */
      c.strokeStyle="#f2c94c"; c.lineWidth=4; c.strokeRect(6,6,W-12,H-12);
      c.fillStyle="#ffe9a8"; c.font="900 50px 'Songti SC','SimSun',serif";
      c.textAlign="center"; c.textBaseline="middle";
      "为党育人为国育才".split("").forEach(function(ch,i){c.fillText(ch,W/2,40+i*46)});
    });
    [[8,-50.5],[48,-50.5],[-12,2],[120,-36]].forEach(function(p2){
      colliders.push({x1:p2[0]-.18,x2:p2[0]+.18,z1:p2[1]-.18,z2:p2[1]+.18}); /* 标语灯杆实体 (A279) */
      /* 牌面实体 (A284, A279 记的尾巴): 牌下沿 2.3 米, 同竖牌
         一把尺带底高登记, 地面走过不挡、跳起挡头。 */
      [-.62,.62].forEach(function(o){
        colliders.push({x1:p2[0]+o-.48,x2:p2[0]+o+.48,z1:p2[1]-.07,z2:p2[1]+.07,yb:2.3,h:5.7})});
      var g=new THREE.Group(); g.position.set(p2[0],0,p2[1]); scene.add(g);
      var pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,6,8),mat(0xd4d8dc,.4));
      pole.position.y=3; pole.castShadow=true; g.add(pole);
      [-.62,.62].forEach(function(off){
        /* A513 布面分段+波浪 (06b 跟国旗同风), 不再是整块红板 */
        var b=new THREE.Mesh(new THREE.PlaneGeometry(.95,3.4,6,14),
          __stdMat({map:bannerTex,side:THREE.DoubleSide,roughness:.8,
            emissive:0x4a0d06,emissiveIntensity:.6}));
        b.position.set(off,4.0,0); b.castShadow=true; g.add(b);
        window.__poleBanners=window.__poleBanners||[];
        window.__poleBanners.push({mesh:b,
          base:b.geometry.attributes.position.array.slice(),
          phase:p2[0]*.13+p2[1]*.07+off});
        box(1.0,.05,.05,mat(0x8d9299,.45),off,5.72,0,g);       /* 上下横担把牌连到灯杆上 */
        box(1.0,.05,.05,mat(0x8d9299,.45),off,2.28,0,g);
      });
      var bulb=new THREE.Mesh(new THREE.SphereGeometry(.19,12,9),
        __stdMat({color:0xfff3d8,emissive:0xffc978,emissiveIntensity:0}));
      bulb.position.y=6.1; g.add(bulb); lampBulbs.push(bulb);
    });
  })();
})();


/* ============ 新郑真实天空: 34.39N 113.73E, Asia/Shanghai, 太阳高度角/方位角 ============ */
var manualTime=false, weather="clear";
function shanghaiNow(){
  var d=new Date(Date.now()+8*3600000);
  return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,day:d.getUTCDate(),
          min:d.getUTCHours()*60+d.getUTCMinutes()+d.getUTCSeconds()/60};
}
/* 高三这一年的太阳/月亮 (2026-12-23 继续做 A41): 树/草/穿衣/蝉鸣都按
   关键日季节走了, 唯独 sunPos 还按今天真实日期——十二月打开游戏过高考日,
   六月七日 5:45 天还是隆冬的黑 (日出七点多), 文案说「天刚亮」天却没亮,
   晚自习下课天黑得也对不上那一天。现在高三按这一年的日期算天文:
   高考日锚定六月七日, 倒计时几天就往前推几天 (280 天≈八月三十一开学,
   160 天≈十二月二十九期末雪, 与 SEASONS 注释的月份逐项对得上);
   漫游/菜单照旧新郑真实日期。月亮同理: 以前永远一轮满月挂在太阳
   方位角+2.4 的假位置, 白天也挂着; 现在按日期算月相 (朔望/盈亏)
   和低精度月球位置 (Meeus 简化式, 误差约一度, 肉眼够用),
   月光强弱跟照亮比例和月亮在不在天上走。纯逻辑可单测。 */
/*__skyDatePureStart*/
function campaignDateForLeft(left){
  var d=new Date(Date.UTC(2026,5,7)-Math.max(0,left||0)*86400000);
  return {y:d.getUTCFullYear(),m:d.getUTCMonth()+1,day:d.getUTCDate()};
}
function moonPhaseForJD(jd){
  var age=((jd-2451550.1)%29.53058867+29.53058867)%29.53058867;
  var phase=age/29.53058867;
  return {phase:phase,age:age,illum:(1-Math.cos(phase*Math.PI*2))/2};
}
/*__skyDatePureEnd*/
function skyDate(){
  if(typeof mode!=="undefined"&&mode==="gao"&&typeof campaign!=="undefined"&&campaign&&
     typeof campaignDay==="function"){
    var t=campaignDateForLeft(campaignDay().left);
    window.__skyDateKey="gao"+t.y+"-"+t.m+"-"+t.day;
    return t;
  }
  var r=shanghaiNow();
  window.__skyDateKey="real"+r.y+"-"+r.m+"-"+r.day;
  return r;
}
function __skyJD(minutes){
  var t=skyDate();
  return Date.UTC(t.y,t.m-1,t.day)/86400000+2440587.5+(minutes/60-8)/24;
}
function __altAz(raDeg,declRad,n){
  var D=Math.PI/180, lat=34.39, lon=113.73;
  function mod(a,b){return ((a%b)+b)%b}
  var gmst=mod(18.697374558+24.06570982441908*n,24);
  var ha=(mod(gmst+lon/15,24)*15-raDeg+540)%360-180;
  var el=Math.asin(Math.sin(declRad)*Math.sin(lat*D)+
    Math.cos(declRad)*Math.cos(lat*D)*Math.cos(ha*D))/D;
  var az=mod(Math.atan2(Math.sin(ha*D),
    Math.cos(ha*D)*Math.sin(lat*D)-Math.tan(declRad)*Math.cos(lat*D))/D+180,360);
  return {el:el,az:az};
}
function sunPos(minutes){
  var D=Math.PI/180, jd=__skyJD(minutes), n=jd-2451545;
  function mod(a,b){return ((a%b)+b)%b}
  var L=mod(280.460+0.9856474*n,360), g=mod(357.528+0.9856003*n,360)*D;
  var lam=(L+1.915*Math.sin(g)+0.020*Math.sin(2*g))*D, eps=(23.439-0.0000004*n)*D;
  var ra=Math.atan2(Math.cos(eps)*Math.sin(lam),Math.cos(lam))/D;
  var decl=Math.asin(Math.sin(eps)*Math.sin(lam));
  return __altAz(ra,decl,n);
}
function moonPos(minutes){
  var D=Math.PI/180, jd=__skyJD(minutes), n=jd-2451545;
  function mod(a,b){return ((a%b)+b)%b}
  var Lp=mod(218.316+13.176396*n,360), Mp=mod(134.963+13.064993*n,360)*D;
  var F=mod(93.272+13.229350*n,360)*D, eps=(23.439-0.0000004*n)*D;
  var lam=(Lp+6.289*Math.sin(Mp))*D, bet=5.128*Math.sin(F)*D;
  var ra=Math.atan2(Math.sin(lam)*Math.cos(eps)-Math.tan(bet)*Math.sin(eps),
    Math.cos(lam))/D;
  var decl=Math.asin(Math.sin(bet)*Math.cos(eps)+
    Math.cos(bet)*Math.sin(eps)*Math.sin(lam));
  var p=__altAz(mod(ra,360),decl,n), ph=moonPhaseForJD(jd);
  p.phase=ph.phase; p.illum=ph.illum; p.age=ph.age;
  return p;
}
function sunEvent(which){                 /* 当日日出/日落 (分钟), 扫描高度角 */
  var prev=sunPos(0).el;
  for(var m=10;m<1440;m+=10){
    var e=sunPos(m).el;
    if(which==="rise"&&prev<0&&e>=0)return m-5;
    if(which==="set"&&prev>=0&&e<0)return m-5;
    prev=e;
  }
  return which==="rise"?400:1080;
}
/* 星星 / 月亮 / 太阳光晕 */
var starPts, moonSpr, sunSpr;
(function(){
  var N=1400,pos=new Float32Array(N*3);
  for(var i=0;i<N;i++){
    var a=Math.random()*Math.PI*2, e=Math.asin(Math.random()*.98+.02), r=720;
    pos[i*3]=Math.cos(a)*Math.cos(e)*r; pos[i*3+1]=Math.sin(e)*r; pos[i*3+2]=Math.sin(a)*Math.cos(e)*r;
  }
  var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  starPts=new THREE.Points(g,new THREE.PointsMaterial({color:0xdfe8ff,size:1.7,sizeAttenuation:false,
    transparent:true,opacity:0,depthWrite:false,fog:false}));
  scene.add(starPts);
  var moonTex=canvasTex(192,192,function(c,W,H){
      c.clearRect(0,0,W,H);
      var gr=c.createRadialGradient(96,96,30,96,96,92);
      gr.addColorStop(0,"rgba(220,230,250,.55)");gr.addColorStop(1,"rgba(220,230,250,0)");
      c.fillStyle=gr;c.fillRect(0,0,W,H);
      c.fillStyle="#eef1f6";c.beginPath();c.arc(96,96,42,0,7);c.fill();
      c.fillStyle="rgba(180,188,202,.7)";
      [[80,80,9],[112,104,7],[92,118,6],[118,76,5],[72,106,5]].forEach(function(q){
        c.beginPath();c.arc(q[0],q[1],q[2],0,7);c.fill()});
    });
  window.__moonTex=moonTex;
  moonSpr=new THREE.Sprite(new THREE.SpriteMaterial({transparent:true,depthWrite:false,fog:false,
    map:moonTex}));
  moonSpr.scale.set(64,64,1); scene.add(moonSpr);
  sunSpr=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,
    fog:false,blending:THREE.AdditiveBlending,color:0xffd9a0}));
  sunSpr.scale.set(150,150,1); scene.add(sunSpr);
})();
/* 月相重绘 (A41): 按 phase 画盈亏——上弦右半亮、下弦左半亮 (北半球),
   终结线是半椭圆; 相位没变够一档不重画。朔月只剩暗轮廓。 */
var __moonPhaseDrawn=-1;
function drawMoonPhase(phase){
  var bucket=Math.round(phase*60);
  if(bucket===__moonPhaseDrawn||!window.__moonTex)return;
  __moonPhaseDrawn=bucket;
  var c=window.__moonTex.image.getContext("2d");
  var illum=(1-Math.cos(phase*Math.PI*2))/2, k=Math.cos(phase*Math.PI*2);
  var waxing=phase<.5;
  c.clearRect(0,0,192,192);
  var gr=c.createRadialGradient(96,96,30,96,96,92);
  gr.addColorStop(0,"rgba(220,230,250,"+(.12+.43*illum)+")");
  gr.addColorStop(1,"rgba(220,230,250,0)");
  c.fillStyle=gr; c.fillRect(0,0,192,192);
  c.fillStyle="rgba(120,130,150,.28)";            /* 暗面轮廓 (地照) */
  c.beginPath(); c.arc(96,96,42,0,7); c.fill();
  function litPath(){
    c.beginPath();
    c.arc(96,96,42,-Math.PI/2,Math.PI/2,!waxing);
    c.ellipse(96,96,Math.max(.5,42*Math.abs(k)),42,0,
      Math.PI/2,-Math.PI/2,waxing?k>0:k<0);
    c.closePath();
  }
  litPath(); c.fillStyle="#eef1f6"; c.fill();
  c.save(); litPath(); c.clip();
  c.fillStyle="rgba(180,188,202,.7)";
  [[80,80,9],[112,104,7],[92,118,6],[118,76,5],[72,106,5]].forEach(function(q){
    c.beginPath(); c.arc(q[0],q[1],q[2],0,7); c.fill()});
  c.restore();
  window.__moonTex.needsUpdate=true;
}
/* 雨 */
var rainPts;
(function(){
  var N=particleCountFor(IS_PHONE,2200),pos=new Float32Array(N*3);
  for(var i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*130;pos[i*3+1]=Math.random()*44;pos[i*3+2]=(Math.random()-.5)*130}
  var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  rainPts=new THREE.Points(g,new THREE.PointsMaterial({color:0xbdd2e8,size:.5,transparent:true,opacity:.75,
    depthWrite:false,map:canvasTex(16,64,function(c,W,H){
      c.clearRect(0,0,W,H); var gr=c.createLinearGradient(0,0,0,H);
      gr.addColorStop(0,"rgba(190,212,238,0)");gr.addColorStop(1,"rgba(190,212,238,1)");
      c.fillStyle=gr;c.fillRect(7,0,2.4,H)})}));
  rainPts.visible=false; scene.add(rainPts);
})();
/* 雨圈: 雨点砸在地面/水洼上的一圈圈涟漪, 池子复用不新建。
   只在室外地面附近生成(进楼/上楼顶不冒), 半径跟着玩家走。 */
var rainRipples=[], rainRippleAcc=0, __parkRippleAcc=0, __parkDripAcc=0;
(function(){
  var geo=new THREE.RingGeometry(.82,1,20);
  for(var i=0;i<90;i++){
    var m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xcfe0f2,transparent:true,
      opacity:0,depthWrite:false,side:THREE.DoubleSide}));
    m.rotation.x=-Math.PI/2; m.visible=false; m.renderOrder=2;
    m.userData.life=0; scene.add(m); rainRipples.push(m);
  }
})();
function spawnRipple(x,y,z,max,boost){
  /* 涟漪池统一入口 (A309): 雨点/踩水洼/球砸水洼共用一池,
     boost 是踩出来的圈比雨点圈亮一档。池满就丢弃不新建。 */
  for(var i=0;i<rainRipples.length;i++){
    var m=rainRipples[i];
    if(m.userData.life>0)continue;
    m.position.set(x,y,z);
    m.userData.life=.001; m.userData.max=max;
    m.userData.boost=boost||1;
    m.visible=true; return true;
  }
  return false;
}
function updateRainFx(dt){
  updateWetGround(dt);                    /* 湿地面: 下雨湿透/停雨慢干, 不下雨也要走 */
  var on=rainPts.visible&&typeof indoor!=="undefined"&&!indoor&&
    typeof player!=="undefined"&&player.position.y<3;
  if(on){
    rainRippleAcc+=dt*46;
    while(rainRippleAcc>=1){
      rainRippleAcc-=1;
      /* 涟漪落在它自己那块台面上 (A269): 以前全场共用玩家
         脚下高度, 站台地上涟漪悬空、台面上的涟漪沉进台子。
         落车顶的不生成——车一开走圈就悬在路中间 */
      var a=Math.random()*Math.PI*2, r=2+Math.pow(Math.random(),.6)*20;
      var rx2=player.position.x+Math.cos(a)*r,
          rz2=player.position.z+Math.sin(a)*r;
      var sf=(typeof surfaceTopAt==="function")?surfaceTopAt(rx2,rz2):null;
      if(sf&&sf.car)continue;
      /* 遮蔽底下不冒雨圈 (A300): 车棚/雨棚/连廊/楼墙里以前照常
         一圈圈涟漪, 躲雨的地方地面还像在挨砸 */
      if(typeof shelters!=="undefined"&&
         shelterTopAt(rx2,rz2,shelters)>(sf?sf.y:0)+.4)continue;
      spawnRipple(rx2,Math.max(.06,(sf?sf.y:0)+.06),rz2,
        .16+Math.random()*.3,1);
    }
    /* 停着的车车顶溅雨 (A317): 附楼停车场九辆车以前下雨
       车顶干干净净, 雨点只砸地面。只给玩家 55 米内的车溅
       小圈, 路上车顶不溅 (车开走圈悬空, 同 A269)。 */
    if(window.__parkedCars&&typeof parkedRoofPoint==="function"){
      __parkRippleAcc+=dt*16;
      while(__parkRippleAcc>=1){
        __parkRippleAcc-=1;
        var pc=window.__parkedCars[
          (Math.random()*window.__parkedCars.length)|0];
        if(Math.hypot(pc.x-player.position.x,
             pc.z-player.position.z)>55)continue;
        var rp=parkedRoofPoint(pc,Math.random(),Math.random(),
          Math.random());
        spawnRipple(rp.x,rp.y,rp.z,.10+Math.random()*.12,.9);
      }
    }
  }else if(!rainPts.visible&&typeof indoor!=="undefined"&&!indoor&&
    typeof player!=="undefined"&&player.position.y<3&&
    window.__parkedCars&&typeof parkedDripLevel==="function"){
    /* 停着的车雨停滴水 (A321): 雨停后车顶机盖的水顺车边往
       下滴, 以前雨一停停车场立刻干干净净。按地面湿润度续
       滴、干透停 (同 A65 屋檐滴水一把尺), 滴在车边地面起
       小圈; 只给玩家 55 米内的车滴 (同 A317) */
    rainRippleAcc=0;__parkRippleAcc=0;
    var dl=parkedDripLevel(false,__wet,
      typeof snow!=="undefined"&&snow);
    __parkDripAcc+=dt*7*dl;
    while(__parkDripAcc>=1){
      __parkDripAcc-=1;
      var dc=window.__parkedCars[
        (Math.random()*window.__parkedCars.length)|0];
      if(Math.hypot(dc.x-player.position.x,
           dc.z-player.position.z)>55)continue;
      var dp=parkedDripPoint(dc,Math.random(),Math.random());
      spawnRipple(dp.x,dp.y,dp.z,.09+Math.random()*.1,.85);
    }
    if(dl<=0)__parkDripAcc=0;
  }else{rainRippleAcc=0;__parkRippleAcc=0;__parkDripAcc=0}
  for(var j=0;j<rainRipples.length;j++){
    var q=rainRipples[j];
    if(q.userData.life<=0)continue;
    q.userData.life+=dt*1.5;
    if(q.userData.life>=1){q.userData.life=0;q.visible=false;q.material.opacity=0;continue}
    var s=.12+q.userData.life*q.userData.max*2.4;
    q.scale.set(s,s,1);
    q.material.opacity=Math.min(.85,.42*(.65+.55*__wet)*
      (q.userData.boost||1)*(1-q.userData.life));   /* 地面越湿涟漪越显, 踩出的圈更亮 */
  }
}
/* 雨天湿地面 (2026-12-23 继续做): 以前下雨只有雨丝/涟漪/伞, 地面还是干的。
   现在地面有「湿润度」: 下雨约 14 秒湿透、停雨约 100 秒慢慢干 (水洼留得久),
   下雪时加速收干让位给积雪。硬化地面 (广场/院落/篮球场/主路) 逐个长出水洼,
   每洼有自己的出现门槛和大小; 夜里路灯在湿地面上拖出暖色反光。
   水洼+反光各一份 InstancedMesh 一次绘制, 点位种子固定不每次随机换位置,
   只落在已知硬化区 (坐标取自既有地面/路灯布局, 不新编地理)。 */
/* __wetHelpersStart */
function wetStep(wet,raining,dt,snowy){
  if(raining)wet+=dt/14;                 /* 雨下起来地面很快湿透 */
  else if(snowy)wet-=dt/18;              /* 积雪盖住, 水洼收干 */
  else wet-=dt/100;                      /* 停雨后慢慢干, 水洼留得久 */
  return wet<0?0:wet>1?1:wet;
}
function puddleScale(wet,th){            /* 每洼门槛不同: 先小洼后大片 */
  var k=(wet-th)/Math.max(.01,1-th);
  if(k<=0)return 0; if(k>=1)return 1;
  return .35+.65*(k*k*(3-2*k));
}
function puddleDepthAt(x,z,wet,puddles){
  /* 脚下是不是水洼 (A308): 以前水洼只有模型, 人踩上去跟踩干
     水泥一个声、没涟漪; 雨天水花声只认全局天气, 躲进车棚
     干地面照样溅、体育馆里球也溅, 雨停地面还湿着反而不溅。
     现在按洼本身算: 椭圆随洼面旋转 (同 buildWetGround 的
     e.set(0,rot,0) 一把尺), 半径随湿润度长 (puddleScale),
     没长出来的洼不算。返回 0..1 洼心最深、洼边为 0。 */
  if(!(wet>.02)||!puddles)return 0;
  var best=0;
  for(var i=0;i<puddles.length;i++){
    var p=puddles[i], k=puddleScale(wet,p.th);
    if(k<=0)continue;
    var rx=p.rx*k, rz=p.rz*k, dx=x-p.x, dz=z-p.z;
    var mr=rx>rz?rx:rz;
    if(dx>mr||dx<-mr||dz>mr||dz<-mr)continue;
    var cs=Math.cos(p.rot), sn=Math.sin(p.rot);
    var lx=dx*cs-dz*sn, lz=dx*sn+dz*cs;
    var q=(lx/rx)*(lx/rx)+(lz/rz)*(lz/rz);
    if(q<1){var dep=1-Math.sqrt(q); if(dep>best)best=dep}
  }
  return best;
}
function wetSurfaceKind(wet,depth,underShelter,y){
  /* 湿地面分档 (A308): 洼里是 puddle, 湿透的硬化地面是 wet,
     遮蔽底下干地面/台面上/地面干了都不算。y 是脚下高度,
     站花坛看台上 (y>.6) 不隔空踩地面的洼。 */
  if(underShelter||y>.6||!(wet>.02))return null;
  if(depth>0)return "puddle";
  if(wet>.35)return "wet";
  return null;
}
/* __wetHelpersEnd */
var __wet=0, __wetBuilt=false, __wetLast=-1, __puddles=[], __puddleMesh=null, __streakMesh=null;
function buildWetGround(){
  __wetBuilt=true;
  var seed=20261223;
  function rnd(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648}
  /* 硬化区: [中心x,中心z,宽,深,洼数] 广场轴线/教学楼院落/篮球场/主路/宿舍路/东路 */
  var areas=[[97,8,54,26,26],[28,-56,64,10,14],[28,-88,62,12,14],[28,-120,62,12,14],
    [94,-120,44,12,10],[-83,21,80,26,18],[-12,-20,7,150,16],[30,66,90,7,12],
    [55,90,110,7,12],[66,-100,7,110,12],[-70,-52,60,7,8]];
  areas.forEach(function(a){
    for(var i=0;i<a[4];i++){
      var pud={x:a[0]+(rnd()-.5)*a[2], z:a[1]+(rnd()-.5)*a[3],
        rx:1.1+rnd()*2.6, rz:.7+rnd()*1.5, rot:rnd()*Math.PI, th:.04+rnd()*.62};
      /* 遮蔽底下不成洼 (A304): 入口雨棚/连廊/车棚底下以前照样
         长水洼, 躲雨的地方地面还湿成一片 (同 A300 雨圈一把尺) */
      if(typeof shelters!=="undefined"&&
         groundUnderShelter(0,shelterTopAt(pud.x,pud.z,shelters)))continue;
      __puddles.push(pud);
    }
  });
  var pTex=canvasTex(128,128,function(g){
    var gr=g.createRadialGradient(64,64,4,64,64,62);
    gr.addColorStop(0,"rgba(205,220,235,.9)");      /* 洼心映天光 */
    gr.addColorStop(.5,"rgba(105,128,150,.72)");
    gr.addColorStop(.85,"rgba(34,46,60,.78)");      /* 洼边是湿透的深色地面 */
    gr.addColorStop(1,"rgba(30,42,54,0)");
    g.fillStyle=gr; g.fillRect(0,0,128,128);
  });
  var pGeo=new THREE.CircleGeometry(1,22); pGeo.rotateX(-Math.PI/2);
  __puddleMesh=new THREE.InstancedMesh(pGeo,new THREE.MeshBasicMaterial({map:pTex,
    transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2}),
    __puddles.length);
  __puddleMesh.frustumCulled=false; __puddleMesh.renderOrder=1; __puddleMesh.visible=false;
  scene.add(__puddleMesh);
  /* 路灯湿地反光: 每盏灯下一条暖色光晕摊在地面 (点位含 03b 补齐的 12 盏,
     所以等全部脚本加载完、第一次 update 时才建) */
  var spots=(typeof __lampSpots!=="undefined")?__lampSpots:[];
  var sGeo=new THREE.PlaneGeometry(1,1); sGeo.rotateX(-Math.PI/2);
  __streakMesh=new THREE.InstancedMesh(sGeo,new THREE.MeshBasicMaterial({map:glowTex,
    color:0xffc98a,transparent:true,opacity:0,depthWrite:false,
    blending:THREE.AdditiveBlending}),Math.max(1,spots.length));
  __streakMesh.frustumCulled=false; __streakMesh.renderOrder=2; __streakMesh.visible=false;
  var m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(),
      v=new THREE.Vector3(), sc=new THREE.Vector3();
  spots.forEach(function(sp,i){
    e.set(0,(i%5)*.35,0); q.setFromEuler(e);
    m4.compose(v.set(sp[0],.1,sp[1]),q,sc.set(3.6,1,6.4));
    __streakMesh.setMatrixAt(i,m4);
  });
  __streakMesh.instanceMatrix.needsUpdate=true;
  scene.add(__streakMesh);
}
function updateWetGround(dt){
  if(!__wetBuilt)buildWetGround();
  var raining=typeof weather!=="undefined"&&weather==="rain";
  var foggy=typeof weather!=="undefined"&&weather==="fog";
  var snowy=typeof snow!=="undefined"&&snow;
  if(foggy&&!snowy&&__wet<.45)__wet=Math.min(.45,__wet+Math.min(dt,.1)/90);   /* 雾气慢慢洇湿地面, 不成洼 (A50) */
  else __wet=wetStep(__wet,raining,Math.min(dt,.1),snowy);
  var lamp=window.__lampF==null?0:window.__lampF;
  var show=__wet>.02&&!snowy;
  __puddleMesh.visible=show; __streakMesh.visible=show&&lamp>.03;
  if(!show){__wetLast=__wet;return}
  __puddleMesh.material.opacity=.14+.52*__wet;
  /* 白天洼面映灰天, 夜里映路灯暖光; 霜晨洼面冻上一层白 (A52) */
  __puddleMesh.material.color.setHex(0xaebfcc).lerp(new THREE.Color(0xffc890),lamp*.75);
  if(typeof frostLevel==="function"){
    var fr=frostLevel(window.__clothSeason||"mild",
      typeof timeMin!=="undefined"?timeMin:720,
      window.__sunEl==null?20:window.__sunEl,
      typeof weather!=="undefined"?weather:"clear",snowy);
    if(fr>.05)__puddleMesh.material.color.lerp(new THREE.Color(0xe4edf2),fr*.72);
  }
  __streakMesh.material.opacity=__wet*lamp*.4;
  if(Math.abs(__wet-__wetLast)<.004)return;   /* 湿润度没怎么变就不重算矩阵 */
  __wetLast=__wet;
  var m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(),
      v=new THREE.Vector3(), sc=new THREE.Vector3();
  __puddles.forEach(function(pd,i){
    var k=puddleScale(__wet,pd.th);
    e.set(0,pd.rot,0); q.setFromEuler(e);
    m4.compose(v.set(pd.x,.095,pd.z),q,sc.set(pd.rx*k,1,pd.rz*k));
    __puddleMesh.setMatrixAt(i,m4);
  });
  __puddleMesh.instanceMatrix.needsUpdate=true;
}
function groundWetAt(x,z,y){
  /* 某处地面湿不湿 (A308): 脚步声/球声/涟漪共用一把尺——
     雪盖住不算, 遮蔽底下干地面不算 (同 A304 成洼一把尺),
     台面上不隔空算地面的洼。返回 "puddle"/"wet"/null。 */
  if(typeof __wet==="undefined"||__wet<=.02)return null;
  if(typeof snow!=="undefined"&&snow)return null;
  var under=typeof shelters!=="undefined"&&
    groundUnderShelter(y||0,shelterTopAt(x,z,shelters));
  return wetSurfaceKind(__wet,
    puddleDepthAt(x,z,__wet,__puddles),under,y||0);
}
function puddleStepFx(g,spd,dt){
  /* 同学踩水洼也起涟漪 (A310): 以前只有雨点在洼面打圈,
     人从洼中间走过去水面纹丝不动。按步距攒 .78 米一步,
     只认看得见、脚在地面附近的人, 远处剔除的不白算。 */
  if(!g||!g.visible||spd<.3)return;
  if(typeof __wet==="undefined"||__wet<=.02)return;
  if(typeof snow!=="undefined"&&snow)return;
  var u=g.userData;
  u._pudAcc=(u._pudAcc||0)+spd*dt;
  if(u._pudAcc<.78)return;
  u._pudAcc=0;
  if(g.position.y>.6)return;
  if(groundWetAt(g.position.x,g.position.z,g.position.y)==="puddle")
    spawnRipple(g.position.x,.1,g.position.z,
      .3+Math.random()*.18,1.15);
}
/* 雨后彩虹 + 云影 (2026-12-23 继续做): 以前雨停了天就干干净净切回晴天,
   白天云在天上飘、地面却纹丝不动。现在雨一停(地面还湿着、太阳不高)
   背对太阳那侧出主虹+一道 faint 副虹, 约一分半慢慢淡掉; 白天每团云
   在地面投一块软影, 按太阳方位角/高度角偏移, 跟着云一起飘过校园。
   彩虹角半径按真实 42°(副虹 51°)摆, 太阳太高/入夜/下雨下雪都不出。 */
/* __skyFxHelpersStart */
function __smooth01(x){x=x<0?0:x>1?1:x;return x*x*(3-2*x)}
function rainbowAlpha(el,age,wet){
  if(age<0||age>115)return 0;
  var sunF=__smooth01((el-1)/5)*(1-__smooth01((el-38)/12)); /* 太阳 6~38° 最显 */
  var ageF=__smooth01(age/7)*(1-__smooth01((age-72)/43));   /* 7 秒出全, 72 秒后淡 */
  var wetF=Math.min(1,wet*1.7);                             /* 地面还湿才有水汽 */
  return .8*sunF*ageF*wetF;
}
function cloudShadowAlpha(el,wx,snowy){
  if(snowy||wx==="rain"||wx==="snow"||wx==="fog")return 0;   /* 雾里没有云影 (A50) */
  return .17*__smooth01((el-5)/13);                          /* 太阳够高影子才实 */
}
function shadowOffsetLen(el,h){
  if(el<3)return 280;
  var d=h/Math.tan(el*Math.PI/180);
  return d>280?280:d;
}
/* __skyFxHelpersEnd */
var __rainbowAge=1e9, __rainbow=null, __cloudShadows=[];
(function(){
  function bowMat(r0,r1,rev){
    return new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,
      side:THREE.DoubleSide,
      uniforms:{uA:{value:0},uR0:{value:r0},uR1:{value:r1},uRev:{value:rev?1:0}},
      vertexShader:"varying vec2 vP; void main(){ vP=position.xy;"+
        " gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }",
      fragmentShader:"uniform float uA,uR0,uR1,uRev; varying vec2 vP;"+
        "vec3 spec(float t){"+
        " vec3 c=mix(vec3(.85,.25,.55),vec3(.95,.35,.18),smoothstep(0.,.22,t));"+
        " c=mix(c,vec3(.98,.62,.16),smoothstep(.22,.4,t));"+
        " c=mix(c,vec3(.97,.85,.3),smoothstep(.4,.55,t));"+
        " c=mix(c,vec3(.35,.75,.4),smoothstep(.55,.7,t));"+
        " c=mix(c,vec3(.25,.5,.9),smoothstep(.7,.86,t));"+
        " c=mix(c,vec3(.5,.35,.8),smoothstep(.86,1.,t)); return c;}"+
        "void main(){ float r=length(vP); float t=(r-uR0)/(uR1-uR0);"+
        " if(t<0.||t>1.)discard; float tt=uRev>.5?1.-t:t;"+
        " float edge=pow(sin(3.14159*t),.65);"+
        " float foot=smoothstep(.0,.16,vP.y/max(r,1.));"+   /* 虹脚没入地平线渐隐 */
        " gl_FragColor=vec4(spec(tt),uA*edge*foot); }"});
  }
  __rainbow=new THREE.Group();
  var main=new THREE.Mesh(new THREE.RingGeometry(468,542,96,1,0,Math.PI),bowMat(468,542,true));   /* 主虹外红内紫 */
  var sub=new THREE.Mesh(new THREE.RingGeometry(612,668,96,1,0,Math.PI),bowMat(612,668,false));   /* 副虹色序反过来 */
  main.frustumCulled=sub.frustumCulled=false;
  main.renderOrder=sub.renderOrder=3;
  __rainbow.add(main); __rainbow.add(sub); __rainbow.visible=false;
  scene.add(__rainbow);
  /* 云影: 每团云一块软暗斑, 纹理径向渐变, 跟云同速飘 */
  var shTex=canvasTex(128,128,function(g){
    var gr=g.createRadialGradient(64,64,4,64,64,62);
    gr.addColorStop(0,"rgba(24,34,52,.85)"); gr.addColorStop(.6,"rgba(24,34,52,.45)");
    gr.addColorStop(1,"rgba(24,34,52,0)"); g.fillStyle=gr; g.fillRect(0,0,128,128);
  });
  var shGeo=new THREE.PlaneGeometry(1,1); shGeo.rotateX(-Math.PI/2);
  for(var i=0;i<10;i++){
    var m=new THREE.Mesh(shGeo,new THREE.MeshBasicMaterial({map:shTex,transparent:true,
      opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));
    m.renderOrder=1; m.visible=false; m.rotation.y=i*.83;
    m.scale.set(150+(i%4)*34,1,96+(i%3)*30);
    scene.add(m); __cloudShadows.push(m);
  }
})();
function updateSkyFx(dt){
  var el=window.__sunEl==null?20:window.__sunEl;
  var az=(window.__sunAz==null?180:window.__sunAz)*Math.PI/180;
  var antiX=-Math.sin(az), antiZ=Math.cos(az);       /* 背对太阳的水平方向 */
  __rainbowAge+=dt;
  var ra=(typeof weather!=="undefined"&&(weather==="rain"||weather==="snow"||weather==="fog"))?0:
    rainbowAlpha(el,__rainbowAge,__wet);
  __rainbow.visible=ra>.004;
  if(__rainbow.visible){
    var D=560;                                        /* 505/560≈tan42°, 真实角半径 */
    __rainbow.position.set(camera.position.x+antiX*D,
      camera.position.y-Math.tan(el*Math.PI/180)*D,
      camera.position.z+antiZ*D);
    __rainbow.rotation.y=Math.atan2(antiX,antiZ);
    __rainbow.children[0].material.uniforms.uA.value=ra;
    __rainbow.children[1].material.uniforms.uA.value=ra*.38;   /* 副虹淡一截 */
  }
  var ca=cloudShadowAlpha(el,typeof weather!=="undefined"?weather:"clear",
    typeof snow!=="undefined"&&snow);
  __cloudShadows.forEach(function(m,i){
    var c=(typeof clouds!=="undefined")?clouds[i]:null;
    m.visible=ca>.004&&!!c;
    if(!m.visible)return;
    var d=shadowOffsetLen(el,c.position.y);
    m.position.set(c.position.x+antiX*d,.085,c.position.z+antiZ*d);
    m.material.opacity=ca*(.75+(i%3)*.16);
  });
}
/* 雪地脚印 (2026-12-23 继续做): 主角和近处同学踩雪留痕, 左右脚交替、朝向跟人走,
   印子慢慢被新雪盖住 (颜色向雪地色淡、略缩), 雪停全清。池子复用+实例化一次绘制,
   不新增逐帧分配; 只在室外留, 进楼不留, 台面上的印子贴台面 (A269)。
   A331/A332: 球滚过雪地、凤台路车轮过雪面以前都不留痕, 雪像只认脚。
   同一池子加拉伸段: 鞋印轮廓沿行进方向拉长就是一道沟/一截车辙,
   段长=印长(.295)*s*stretch 与攒段距离对齐, 段段相接不断线。 */
/*__snowTrackPureStart*/
function snowSegStep(acc,dist,seg){ /* 按走过的距离攒段, 同 catPrintStep 一把尺 */
  acc+=dist; var n=0;
  while(acc>=seg){acc-=seg;n++}
  return [acc,n];
}
function snowTrackGeom(kind){ /* 各痕迹的段几何: s=印宽倍率(印宽.116) stretch=拉长 lat=横向偏移 seg=攒段距离 */
  if(kind==="car")return {s:2.07,stretch:4.26,lat:.82,seg:2.6};   /* 轮胎宽.24, 轮距同车轮实例±.82 */
  if(kind==="ebike")return {s:1.05,stretch:4.84,lat:0,seg:1.5};   /* 单轮细辙 */
  if(kind==="dent")return {s:1.7,stretch:.85,lat:0,seg:0};        /* 球砸雪坑, 近圆 */
  return {s:1.47,stretch:1.15,lat:0,seg:.5};                      /* ball 球滚沟宽.17 */
}
/*__snowTrackPureEnd*/
var snowPrints=(function(){
  var N=640, shape=new THREE.Shape();          /* 鞋印轮廓: 前掌宽、后跟窄; 池子加大给球痕车辙留位 (A331/A332) */
  shape.moveTo(0,.145);
  shape.bezierCurveTo(.05,.145,.058,.09,.052,.03);
  shape.bezierCurveTo(.047,-.02,.034,-.05,.032,-.095);
  shape.bezierCurveTo(.03,-.135,.015,-.15,0,-.15);
  shape.bezierCurveTo(-.015,-.15,-.03,-.135,-.032,-.095);
  shape.bezierCurveTo(-.034,-.05,-.047,-.02,-.052,.03);
  shape.bezierCurveTo(-.058,.09,-.05,.145,0,.145);
  var geo=new THREE.ShapeGeometry(shape,10);
  geo.rotateX(-Math.PI/2);                     /* 躺平: 鞋尖朝 -z, 实例转 heading+PI 对齐人朝向 */
  var mesh=new THREE.InstancedMesh(geo,__stdMat({
    color:0xffffff,roughness:1,transparent:true,opacity:.6,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-2}),N);
  mesh.frustumCulled=false; mesh.renderOrder=2; mesh.visible=false;
  mesh.receiveShadow=true; scene.add(mesh);
  var pool=[], m4=new THREE.Matrix4(), q=new THREE.Quaternion(),
      e=new THREE.Euler(), v=new THREE.Vector3(), sc=new THREE.Vector3(),
      fresh=new THREE.Color(0x7e97ad), snowCol=new THREE.Color(0xe8edf4),
      tmpC=new THREE.Color();
  for(var i=0;i<N;i++){
    pool.push({x:0,y:0,z:0,rot:0,age:1e9,life:30,s:1,st:1});
    m4.compose(v.set(0,-5,0),q.identity(),sc.set(0,0,0));
    mesh.setMatrixAt(i,m4); mesh.setColorAt(i,fresh);
  }
  var head=0;
  return {
    add:function(x,z,ry,side,s,y,stretch,lat){
      var lo=(lat==null?.11:lat);              /* 脚印左右分开.11, 车辙按轮距 (A332) */
      var fx=x+Math.cos(ry)*side*lo, fz=z-Math.sin(ry)*side*lo, fy=y||0;
      /* 遮蔽底下不留印 (A304): 车棚/雨棚/敞开走廊地面没雪,
         以前走过去照样一串脚印印在干地面上 */
      if(typeof shelters!=="undefined"&&
         groundUnderShelter(fy,shelterTopAt(fx,fz,shelters)))return;
      var p=pool[head]; head=(head+1)%N;
      p.x=fx;                                  /* 左右脚分开, 不是一条线 */
      p.z=fz;
      p.y=fy;                                  /* 台地/台面上的印子贴台面 (A269) */
      p.rot=ry+Math.PI-(lat==null?side*.07:0); /* 脚尖微微外八; 车辙球痕平行不外八 */
      p.age=0; p.life=26+Math.random()*8; p.s=s||1; p.st=stretch||1;
    },
    update:function(dt){
      if(typeof snow==="undefined"||!snow){
        if(mesh.visible){mesh.visible=false;
          for(var i=0;i<N;i++)pool[i].age=1e9}   /* 雪停清干净, 再下不冒旧印 */
        return;
      }
      mesh.visible=true;
      for(var i=0;i<N;i++){
        var p=pool[i];
        if(p.age>p.life){
          m4.compose(v.set(0,-5,0),q.identity(),sc.set(0,0,0));
        }else{
          p.age+=dt;
          var f=Math.min(1,p.age/p.life), k=p.s*(1-.16*f);
          e.set(0,p.rot,0); q.setFromEuler(e);
          m4.compose(v.set(p.x,p.y+.035,p.z),q,sc.set(k,1,k*p.st)); /* st 沿行进方向拉长成沟/辙 (A331/A332) */
          tmpC.copy(fresh).lerp(snowCol,Math.min(1,f*1.2));
          mesh.setColorAt(i,tmpC);
        }
        mesh.setMatrixAt(i,m4);
      }
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
  };
})();
function updateSnowPrints(dt){snowPrints.update(dt)}
/* 同学踩雪: 按走过的距离落印 (步长跟速度), 只给玩家近处的人留, 池子不浪费在远处 */
function snowStepNPC(n,sp,dt){
  if(typeof snow==="undefined"||!snow||sp<.4||!n.g.visible)return;   /* 深夜藏起来的人不留隐形脚印 (A488) */
  if(Math.hypot(n.g.position.x-player.position.x,
                n.g.position.z-player.position.z)>55){n._pa=0;return}
  n._pa=(n._pa||0)+sp*dt;
  var step=.6+sp*.045;
  while(n._pa>=step){
    n._pa-=step; n._ps=-(n._ps||1);
    snowPrints.add(n.g.position.x,n.g.position.z,n.g.rotation.y,n._ps,.94,
      n.g.position.y);
  }
}
/* 湿脚印进楼 (A335-A338): 雪地脚印、水洼涟漪都有了, 可鞋底
   的水不认人——雨里雪里走一圈进走廊、进教室、躲进车棚,
   干地面上一个印子都不留, 像鞋底自带烘干; 同学收伞进棚,
   伞面水也不往下滴; 猫趟完水洼钻进棚下, 爪子干干净净。
   现在鞋底带水量按步算: 踩洼/湿面/雪地蓄水, 踩干地面一步
   一个湿印、一步比一步淡, 十来步干透; 印子在地面慢慢洇开
   再蒸发。玩家/同学/猫同一把尺, 收伞在脚边滴一摊。 */
/*__wetPrintPureStart*/
function shoeWetStep(wet,kind){ /* 一步之后鞋底还剩多少水、这步落多深的印 */
  if(kind==="puddle")return [1,0];            /* 一脚踩进洼, 鞋底全湿 */
  if(kind==="snow")return [Math.max(wet,.9),0]; /* 雪粘鞋底, 进楼化成水 */
  if(kind==="wet")return [Math.max(wet,.85),0];
  if(kind==="grassWet")return [Math.max(wet,.55),0]; /* 湿草地沾一半 */
  if(kind==="grass")return [wet*.9,0];        /* 干草地蹭掉一点, 不落印 */
  return [wet*.78,wet>.18?Math.min(1,wet):0]; /* 干地面: 落印并带走一截水 */
}
function wetPrintFade(age,life){ /* 1=刚落下最深, 0=干透看不见 */
  if(age<=0)return 1; if(age>=life)return 0;
  var f=age/life; return (1-f)*(1-f*.35);
}
function ballWetStep(wet,kind){ /* 球面带水 (A339): 同鞋底一把尺, 按滚段/拍地算 */
  if(kind==="puddle")return [1,0];            /* 滚过洼, 球面全湿 */
  if(kind==="snow")return [Math.max(wet,.85),0]; /* 雪粘球面, 滚进棚下化成水 */
  if(kind==="wet")return [Math.max(wet,.7),0];
  return [wet*.82,wet>.2?Math.min(1,wet):0];  /* 干地面: 落一道水痕并带走一截 */
}
function umbDripTick(left,timer,dt){ /* 收伞后伞尖续滴 (A340): 约 .85 秒一滴, 滴完为止 */
  if(left<=0)return [0,0,0];
  timer-=dt;
  if(timer>0)return [left,timer,0];
  return [left-1,.85,1];
}
function wetPrintDryRate(wthr,tMin){ /* 湿印干速认天气 (A341): 雨里被续湿干得慢, 正午晒得快 */
  if(wthr==="rain")return .35;
  if(wthr==="snow")return .55;
  if(wthr==="fog")return .7;
  if(tMin>=600&&tMin<=960)return 1.5;         /* 10-16 点日头最毒 */
  if(tMin<360||tMin>1140)return .8;           /* 夜里凉, 干得慢些 */
  return 1;
}
function umbDripEdge(armed,amt,raining){ /* 收伞滴水只在收拢那一下滴一摊 */
  if(amt>.6)return [0,1];                     /* 撑开了, 伞面开始攒水 */
  if(amt<.25)return armed&&raining?[1,0]:[0,0]; /* 雨停自然收伞不滴, 也不留待滴 */
  return [0,armed];
}
function squeakLevel(shoeWet,surf){ /* 湿鞋踩瓷砖吱吱响 (A349): 鞋底带水
  进楼湿印一步一个 (A335), 可踩在走廊瓷砖上没那声吱——雨雪天
  进教学楼, 一走廊都是湿鞋底蹭瓷砖的吱吱声, 鞋底干了就没了 */
  if(surf!=="tile"||!(shoeWet>.25))return 0;
  return Math.min(1,(shoeWet-.25)/.6);
}
function npcSqueakGain(dist,shoeWet,underRoof){ /* 同学湿鞋也吱 (A353):
  以前只有主角的湿鞋踩瓷砖响, 同学躲进连廊车棚湿印一步一个
  却静悄悄。只认棚下/楼里干地面、玩家 14 米内, 越近越响 */
  if(!underRoof||!(dist>=0)||dist>14)return 0;
  return squeakLevel(shoeWet,"tile")*.5*(1-dist/14);
}
/*__wetPrintPureEnd*/
var wetPrints=(function(){
  var N=320, shape=new THREE.Shape();         /* 鞋印轮廓同雪脚印一把尺 */
  shape.moveTo(0,.145);
  shape.bezierCurveTo(.05,.145,.058,.09,.052,.03);
  shape.bezierCurveTo(.047,-.02,.034,-.05,.032,-.095);
  shape.bezierCurveTo(.03,-.135,.015,-.15,0,-.15);
  shape.bezierCurveTo(-.015,-.15,-.03,-.135,-.032,-.095);
  shape.bezierCurveTo(-.034,-.05,-.047,-.02,-.052,.03);
  shape.bezierCurveTo(-.058,.09,-.05,.145,0,.145);
  var geo=new THREE.ShapeGeometry(shape,10);
  geo.rotateX(-Math.PI/2);
  var mesh=new THREE.InstancedMesh(geo,__stdMat({
    color:0xffffff,roughness:.35,transparent:true,opacity:.55,depthWrite:false,
    polygonOffset:true,polygonOffsetFactor:-3}),N);
  mesh.frustumCulled=false; mesh.renderOrder=2; mesh.visible=false;
  mesh.receiveShadow=true; scene.add(mesh);
  var pool=[], m4=new THREE.Matrix4(), q=new THREE.Quaternion(),
      e=new THREE.Euler(), v=new THREE.Vector3(), sc=new THREE.Vector3(),
      fresh=new THREE.Color(0x2f3d4a), dryCol=new THREE.Color(0xa9b4bc),
      tmpC=new THREE.Color();
  for(var i=0;i<N;i++){
    pool.push({x:0,y:0,z:0,rot:0,age:1e9,life:24,s:1,st:1,a:0});
    m4.compose(v.set(0,-5,0),q.identity(),sc.set(0,0,0));
    mesh.setMatrixAt(i,m4); mesh.setColorAt(i,fresh);
  }
  var head=0;
  return {
    add:function(x,z,ry,side,s,y,alpha,stretch){
      var p=pool[head]; head=(head+1)%N;
      p.x=x+Math.cos(ry)*side*.11;            /* 左右脚分开同雪脚印 */
      p.z=z-Math.sin(ry)*side*.11;
      p.y=y||0;                               /* 走廊/楼层地面贴那一层 */
      p.rot=ry+Math.PI-side*.07;
      p.age=0; p.life=20+Math.random()*10;
      p.s=s||1; p.st=stretch||1; p.a=alpha==null?.8:alpha;
    },
    update:function(dt){
      var any=false;
      for(var i=0;i<N;i++)if(pool[i].age<=pool[i].life){any=true;break}
      if(!any){if(mesh.visible)mesh.visible=false;return}
      mesh.visible=true;
      /* 干速认天气 (A341): 以前雨里正午一个样 20-30 秒干透——
         下着雨印子被续湿该多留一会儿, 正午日头晒着该早点没 */
      var _dr=wetPrintDryRate(typeof weather!=="undefined"?weather:"clear",
        typeof timeMin!=="undefined"?timeMin:720);
      for(var i=0;i<N;i++){
        var p=pool[i];
        if(p.age>p.life){
          m4.compose(v.set(0,-5,0),q.identity(),sc.set(0,0,0));
        }else{
          p.age+=dt*_dr;
          var f=Math.min(1,p.age/p.life);
          var k=p.s*(1+.08*Math.min(1,p.age/3)); /* 水先洇开一点再干 */
          if(f>.85){var _tf=(f-.85)/.15;k*=1-_tf*_tf*.92} /* 末段缩没, 不浅灰残留后跳变消失 */
          e.set(0,p.rot,0); q.setFromEuler(e);
          m4.compose(v.set(p.x,p.y+.036,p.z),q,sc.set(k,1,k*p.st));
          tmpC.copy(dryCol).lerp(fresh,p.a*wetPrintFade(p.age,p.life));
          mesh.setColorAt(i,tmpC);
        }
        mesh.setMatrixAt(i,m4);
      }
      mesh.instanceMatrix.needsUpdate=true;
      if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
    }
  };
})();
function updateWetPrints(dt){wetPrints.update(dt)}
function wetKindAt(x,z,y,indoorPerson){ /* 脚下这一步算哪种地面 (A336) */
  if(indoorPerson)return "dry";
  if(typeof shelters!=="undefined"&&
     groundUnderShelter(y,shelterTopAt(x,z,shelters)))return "dry";
  if(typeof snow!=="undefined"&&snow)return "snow";
  return groundWetAt(x,z,y)||"dry";           /* wet/puddle 同 A308 一把尺 */
}
function wetStepNPC(g,sp,dt){ /* 同学鞋底带水 (A336), 步距同雪脚印 */
  if(!g||sp<.4||!g.visible)return;   /* 深夜藏起来的人不留湿印不出声 (A488) */
  var u=g.userData;
  var _dist=Math.hypot(g.position.x-player.position.x,
                g.position.z-player.position.z);
  if(_dist>55){u._wetAcc=0;return}
  u._wetAcc=(u._wetAcc||0)+sp*dt;
  var step=.62+sp*.045;
  while(u._wetAcc>=step){
    u._wetAcc-=step; u._wetSide=-(u._wetSide||1);
    var _wetBefore=u._shoeWet||0;
    var _kind=wetKindAt(g.position.x,g.position.z,g.position.y,
      u.indoorPerson);
    var r=shoeWetStep(_wetBefore,_kind);
    u._shoeWet=r[0];
    if(r[1]>0){
      wetPrints.add(g.position.x,g.position.z,g.rotation.y,
        u._wetSide,.94,g.position.y,r[1]);
      /* 同学湿鞋踩棚下干地面也吱 (A353): 以前只有主角响。
         玩家在楼里时不隔墙听室外同学的鞋 */
      if(_kind==="dry"&&typeof npcSqueakGain==="function"&&
         typeof stepSound==="function"&&
         !(typeof indoor!=="undefined"&&indoor&&!u.indoorPerson)){
        var _underRoof=!!u.indoorPerson||
          (typeof shelters!=="undefined"&&
           groundUnderShelter(g.position.y,
             shelterTopAt(g.position.x,g.position.z,shelters)));
        var _gain=npcSqueakGain(_dist,_wetBefore,_underRoof);
        if(_gain>0){
          var _dx=g.position.x-player.position.x,
              _dz=g.position.z-player.position.z;
          var _pan=_dist>.1?Math.max(-.7,Math.min(.7,
            (_dx*Math.cos(player.rotation.y)-
             _dz*Math.sin(player.rotation.y))/_dist*.7)):0;
          stepSound("tile",_gain,_pan,_wetBefore);
        }
      }
    }
  }
}
/* 雨声: 滤波白噪声, 下雨淡入、停雨淡出; 没用户手势时不硬开 AudioContext。
   A303: 以前不管人在哪雨声一个音量一个亮度——教室里跟露天一样吵,
   躲进车棚雨棚也没打顶声。现在分三档 (纯逻辑可单测): 露天原样,
   棚下/走廊顶上雨点打顶更响更亮, 室内隔墙闷下来。 */
var rainGain=null, rainFilter=null;
/*__RAINAUDIO_PURE__*/
function rainAudioMix(isIndoor,underRoof){
  if(isIndoor)return {gain:.02,freq:520};
  if(underRoof)return {gain:.07,freq:1900};
  return {gain:.055,freq:1400};
}
/*__RAINAUDIO_PURE_END__*/
function setRainAudio(on,gesture){
  try{
    if(typeof __soundLevel!=="undefined"&&__soundLevel===2)return;   /* 静音不唤醒 (A224) */
    /* 切后台不唤醒 (A633): 暴雨事件/天气切换在后台触发
       时旧版照样 resume 把 suspend 的音频图唤醒, 雨声
       连同环境声在后台播。后台只记增益目标 (已建的雨
       声节点照常调度, 回前台生效), 没建的不建——回前
       台 visibilitychange 补上 (同取消静音补雨 A224)。 */
    if(document.hidden){
      if(rainGain&&AC){
        rainGain.gain.cancelScheduledValues(AC.currentTime);
        rainGain.gain.setTargetAtTime(on?.055:0,AC.currentTime,.8);
      }
      return;
    }
    if(on&&!AC&&!gesture)return;                 /* 还没任何声音手势, 等下次点击再说 */
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state!=="running")AC.resume();
    if(!rainGain){
      var len=AC.sampleRate*2, buf=AC.createBuffer(1,len,AC.sampleRate),
          d=buf.getChannelData(0), last=0;
      for(var i=0;i<len;i++){var w=Math.random()*2-1; last=(last+.02*w)/1.02; d[i]=last*3.2}
      var src=AC.createBufferSource(); src.buffer=buf; src.loop=true;
      rainFilter=AC.createBiquadFilter(); rainFilter.type="lowpass";
      rainFilter.frequency.value=1400;
      rainGain=AC.createGain(); rainGain.gain.value=0;
      src.connect(rainFilter).connect(rainGain).connect(audioOut()); src.start();
    }
    rainGain.gain.cancelScheduledValues(AC.currentTime);
    rainGain.gain.setTargetAtTime(on?.055:0,AC.currentTime,.8);
  }catch(e){}
}
document.addEventListener("pointerdown",function(){
  if(typeof weather!=="undefined"&&weather==="rain")setRainAudio(true,true);
});
/* 脚步声 (2026-12-23 继续做): 跟步态相位同步——脚掌落地那一刻才响, 不是定时器乱敲。
   分地面: 室内瓷砖脆、室外水泥闷、塑胶跑道软、足球场草地沙沙、雪夜踩雪咯吱、
   雨天带水花。左右脚轻微声像, 音量跟实测速度走, 落地按跌速、起跳有蹬地声。
   没用户手势不硬开 AudioContext (跟雨声同一条规矩), 点一下/按一下键就解锁。 */
var stepNoiseBuf=null, stepLastIdx=null, stepFoot=1, playerShoeWet=0;
function audioUnlock(){
  if(typeof __soundLevel!=="undefined"&&__soundLevel===2)return;   /* 静音时点击不唤醒音频图 (A224) */
  if(document.hidden)return;   /* 切后台不唤醒 (A633, 同 chime 一把尺) */
  try{
    if(!AC)AC=new (window.AudioContext||window.webkitAudioContext)();
    if(AC.state!=="running")AC.resume();
  }catch(e){}
}
document.addEventListener("pointerdown",audioUnlock);
document.addEventListener("keydown",audioUnlock);
/* 上课铃/下课铃 (2026-12-23 继续做): 作息到点真响铃, 不只是任务牌换字。
   电子铃叮咚: 上课两组 E5→C5, 下课一组 C5→E5 拉长。没解锁声音不硬开,
   高速快进时不连环响 (调用方限速)。bellCross 纯逻辑可单测。 */
function bellCross(prev,now){
  var hit=null;
  for(var i=0;i<schedule.length;i++){
    var s=schedule[i];
    if(prev<s.t&&now>=s.t)return "start";
    if(prev<s.e&&now>=s.e)hit="end";
  }
  return hit;
}
function schoolBell(kind){
  if(!AC||AC.state!=="running")return;
  try{
    var seq=kind==="start"?[659.25,523.25,659.25,523.25]:[523.25,659.25];
    seq.forEach(function(f,i){
      var t=AC.currentTime+i*.42;
      [1,2].forEach(function(mul){
        var o=AC.createOscillator(),g=AC.createGain();
        o.type=mul===1?"triangle":"sine"; o.frequency.value=f*mul;
        g.gain.setValueAtTime(0,t);
        g.gain.linearRampToValueAtTime(mul===1?.11:.035,t+.015);
        g.gain.exponentialRampToValueAtTime(.0001,t+.85);
        o.connect(g).connect(audioOut()); o.start(t); o.stop(t+.9);
      });
    });
  }catch(e){}
}
function surfaceAt(){
  if(typeof indoor!=="undefined"&&indoor)return "tile";
  /* 雪夜躲进车棚/走廊/雨棚, 脚下是干地面不咯吱 (A307, 同 A304 脚印一把尺);
     站屋顶上 top 只高 .15 不算遮蔽, 照常踩雪 */
  if(typeof snow!=="undefined"&&snow&&
     !(typeof shelters!=="undefined"&&
       groundUnderShelter(player.position.y,
         shelterTopAt(player.position.x,player.position.z,shelters))))
    return "snow";
  var x=player.position.x, z=player.position.z, base="concrete";
  var dx=(x+83)/47, dz=(z+80)/82;                 /* 操场 94x164, 中心 (-83,-80) */
  if(dx*dx+dz*dz<1){
    if(Math.abs(x+83)<33&&z>-133&&z<-27)return "grass";   /* 足球场人造草 */
    var ix=(x+83)/35, iz=(z+80)/70;
    if(ix*ix+iz*iz<1&&z<-80)return "grass";               /* 北端草皮半圆 */
    base="track";                                         /* 砖红塑胶跑道/南半圆 */
  }else if(x>-129&&x<-37&&z>4.5&&z<37.5)base="court";     /* 操场正南五块篮球场 */
  /* 湿地面盖过干地面声 (A308): 踩水洼是水花声、湿透的硬化
     地面带水声, 草地照旧沙沙; 遮蔽底下/台面上 groundWetAt
     已挡, 雨停地面没干照样湿——以前只认正在下雨。 */
  return groundWetAt(x,z,player.position.y)||base;
}
var STEP_SURF={ /* fc=噪声滤波中心, dur=时长, g=音量, th=低频闷响频率, tg=闷响占比 */
  tile:    {fc:2600,q:1.1,dur:.07,g:.085,th:150,tg:.35},
  concrete:{fc:900, q:.7, dur:.09,g:.10, th:105,tg:.7},
  court:   {fc:1500,q:.9, dur:.08,g:.095,th:120,tg:.5},
  track:   {fc:620, q:.6, dur:.11,g:.085,th:88, tg:.8},
  grass:   {fc:2100,q:.5, dur:.13,g:.055,th:0,  tg:0},
  snow:    {fc:1100,q:.8, dur:.16,g:.09, th:70, tg:.4},
  wet:     {fc:1500,q:.8, dur:.11,g:.09, th:95, tg:.5},   /* 湿透的硬化地面 (A308) */
  puddle:  {fc:1900,q:.7, dur:.13,g:.085,th:80, tg:.35}   /* 一脚踩进水洼 */
};
function stepSound(surf,strength,pan,shoeWetOverride){
  if(!AC||AC.state!=="running")return;
  try{
    var P=STEP_SURF[surf]||STEP_SURF.concrete, t=AC.currentTime;
    if(!stepNoiseBuf){
      var len=Math.floor(AC.sampleRate*.4);
      stepNoiseBuf=AC.createBuffer(1,len,AC.sampleRate);
      var d=stepNoiseBuf.getChannelData(0);
      for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
    }
    var out=audioOut();
    if(AC.createStereoPanner&&pan){var pn=AC.createStereoPanner();
      pn.pan.value=pan; pn.connect(out); out=pn}
    var src=AC.createBufferSource(); src.buffer=stepNoiseBuf;
    src.playbackRate.value=.92+Math.random()*.16;   /* 每步略有不同, 不像机器敲 */
    var f=AC.createBiquadFilter(); f.type="bandpass";
    f.frequency.value=P.fc*(0.9+Math.random()*.2); f.Q.value=P.q;
    var g=AC.createGain(), peak=P.g*strength;
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(peak,t+.006);
    g.gain.exponentialRampToValueAtTime(.0001,t+P.dur);
    src.connect(f).connect(g).connect(out);
    src.start(t,Math.random()*.2); src.stop(t+P.dur+.02);
    if(P.th){                                        /* 鞋底压地的低频闷响 */
      var o=AC.createOscillator(), og=AC.createGain();
      o.type="sine"; o.frequency.setValueAtTime(P.th,t);
      o.frequency.exponentialRampToValueAtTime(P.th*.6,t+P.dur);
      og.gain.setValueAtTime(peak*P.tg,t);
      og.gain.exponentialRampToValueAtTime(.0001,t+P.dur*1.1);
      o.connect(og).connect(out); o.start(t); o.stop(t+P.dur*1.15);
    }
    if(surf==="puddle"||surf==="wet"){
      /* 水花认地面不认天气 (A308): 以前下雨就溅——躲进车棚
         干地面溅、体育馆里球溅; 雨停地面还湿着反而不溅。
         现在 surfaceAt/groundWetAt 说是洼/湿面才溅, 洼里
         溅得大、湿面一层水声。 */
      var ws=AC.createBufferSource(); ws.buffer=stepNoiseBuf;
      ws.playbackRate.value=1.25+Math.random()*.2;
      var wf=AC.createBiquadFilter(); wf.type="highpass"; wf.frequency.value=3200;
      var wg=AC.createGain();
      wg.gain.setValueAtTime(peak*(surf==="puddle"?1.15:.5),t);
      wg.gain.exponentialRampToValueAtTime(.0001,t+(surf==="puddle"?.2:.14));
      ws.connect(wf).connect(wg).connect(out);
      ws.start(t,Math.random()*.2); ws.stop(t+.22);
    }
    /* 湿鞋吱吱声 (A349): 鞋底还带水时踩瓷砖多一层短促的
       摩擦尖声, 音高逐脚略变, 鞋底干透 (shoeWetStep 一步
       带走一截) 自然没了; 球砸地/落地共用 stepSound,
       只认 tile 不误响 */
    var _sq=(typeof squeakLevel==="function")?
      squeakLevel(shoeWetOverride!=null?shoeWetOverride:
        (typeof playerShoeWet!=="undefined"?playerShoeWet:0),surf):0;
    if(_sq>0){
      var so=AC.createOscillator(), sg=AC.createGain();
      var sf=1500+Math.random()*700;
      so.type="sine";
      so.frequency.setValueAtTime(sf,t);
      so.frequency.exponentialRampToValueAtTime(sf*.62,t+.07);
      sg.gain.setValueAtTime(0,t);
      sg.gain.linearRampToValueAtTime(peak*.5*_sq,t+.008);
      sg.gain.exponentialRampToValueAtTime(.0001,t+.09);
      so.connect(sg).connect(out);
      so.start(t); so.stop(t+.11);
    }
  }catch(e){}
}
/* 每帧调用 (tick 里 animatePerson 之后): 相位每跨过一个 PI 就是一只脚落地
   (腿摆到最前 phase=PI/2+kPI), 速度太慢/空中/飞行/摆姿势时不响。 */
function updateFootsteps(speed){
  if(typeof player==="undefined")return;
  var idx=Math.floor((player.userData.phase-Math.PI/2)/Math.PI);
  if(stepLastIdx===null){stepLastIdx=idx;return}
  if(idx===stepLastIdx)return;
  var crossed=Math.abs(idx-stepLastIdx); stepLastIdx=idx;
  if(crossed>2)return;                              /* 传送/快进后相位跳变不补敲 */
  if(speed<.55||airborne||flying||(typeof pose!=="undefined"&&pose))return;
  stepFoot=-stepFoot;
  var strength=Math.min(1,.38+speed/7.5)*(typeof firstPerson!=="undefined"&&firstPerson?1.18:1);
  var _surf=surfaceAt();
  stepSound(_surf,strength,stepFoot*.13);
  /* 踩水洼起涟漪 (A309): 圈落在刚落地那只脚边, 不是人
     中心; 右向量同人物朝向 (cos,-sin) 一把尺。 */
  if(_surf==="puddle")
    spawnRipple(player.position.x+Math.cos(player.rotation.y)*stepFoot*.14,
      Math.max(.1,player.position.y+.1),
      player.position.z-Math.sin(player.rotation.y)*stepFoot*.14,
      .34+strength*.22,1.25);
  if(typeof leafCrunchSound==="function")leafCrunchSound(strength,stepFoot*.13); /* A104 秋日踩干叶脆响 */
  /* 雪地脚印跟脚步声同一步态相位: 脚落地那一刻落印, 左右交替;
     室内不留, 台地/花坛/绿篱台面上的印子贴台面 (A269, 以前
     y<.6 一刀切且印子写死 .035, 台地 .36 上走印子沉在雪下) */
  if(typeof snow!=="undefined"&&snow&&
     !(typeof indoor!=="undefined"&&indoor)&&player.position.y<1.15)
    snowPrints.add(player.position.x,player.position.z,player.rotation.y,
      stepFoot,1,player.position.y);
  /* 鞋底带水进楼 (A335): 踩洼/湿面/雪地蓄水, 进走廊教室车棚
     干地面一步一个湿印、一步比一步淡; 湿草地沾一半 */
  var _wk=(_surf==="puddle"||_surf==="wet"||_surf==="snow")?_surf:
    _surf==="grass"?(__wet>.25?"grassWet":"grass"):"dry";
  var _wr=shoeWetStep(playerShoeWet,_wk); playerShoeWet=_wr[0];
  if(_wr[1]>0)wetPrints.add(player.position.x,player.position.z,
    player.rotation.y,stepFoot,1,player.position.y,_wr[1]);
}
function dripPlink(gain,pan){                       /* 檐口滴水声 (A328) */
  if(!AC||AC.state!=="running"||gain<=0)return;
  try{
    var t=AC.currentTime,out=audioOut();
    if(AC.createStereoPanner&&pan){var pn=AC.createStereoPanner();
      pn.pan.value=pan; pn.connect(out); out=pn}
    var o=AC.createOscillator(),g=AC.createGain();
    var f=1850+Math.random()*750;                    /* 每滴音高略不同 */
    o.type="sine";
    o.frequency.setValueAtTime(f,t);
    o.frequency.exponentialRampToValueAtTime(f*.52,t+.085);
    g.gain.setValueAtTime(0,t);
    g.gain.linearRampToValueAtTime(gain,t+.004);
    g.gain.exponentialRampToValueAtTime(.0001,t+.11);
    o.connect(g).connect(out); o.start(t); o.stop(t+.13);
  }catch(e){}
}
function landSound(amt){                            /* 落地: 跌得越狠砸得越重 */
  var s=surfaceAt();
  stepSound(s,.55+amt*.85,0);
  if(s==="puddle")                                  /* 砸进水洼: 一大圈 (A309) */
    spawnRipple(player.position.x,Math.max(.1,player.position.y+.1),
      player.position.z,.5+amt*.35,1.4);
}
function takeoffSound(){                            /* 起跳蹬地: 轻一下 */
  var s=surfaceAt();
  stepSound(s,.42,0);
  if(s==="puddle")
    spawnRipple(player.position.x,Math.max(.1,player.position.y+.1),
      player.position.z,.3,1.1);
}
/* 脚步声完 */
/* 校园环境声 (2026-12-23 继续做): 清晨鸟鸣、夏日蝉鸣、夜里虫鸣、风声四层,
   全合成不加音频文件。ambienceMix 是纯逻辑 (时间/天气/季节/室内 -> 四层
   0..1), 可抽源码单测; 音频图懒建, 没用户手势不硬开 (跟雨声同一条规矩),
   进楼自动闷下来 (鸟蝉虫压到一成半、风压四成), 雨雪天鸟蝉虫基本停。 */
function ambRamp(x,a,b){return Math.max(0,Math.min(1,(x-a)/(b-a)))}
function ambienceMix(tMin,wx,seasonG,isIndoor){
  var t=((tMin%1440)+1440)%1440;
  var dawn=ambRamp(t,300,390)*(1-ambRamp(t,540,680));          /* 5:00 起、9:00-11:20 退 */
  var day=ambRamp(t,420,540)*(1-ambRamp(t,1020,1140))*.22;     /* 白天零星几声 */
  var duskB=ambRamp(t,990,1050)*(1-ambRamp(t,1110,1170))*.38;  /* 黄昏归巢一阵 */
  var birds=Math.max(dawn,day,duskB);
  var cicadas=seasonG==="summer"?
    ambRamp(t,570,660)*(1-ambRamp(t,1020,1140)):0;             /* 只有夏天、上午到傍晚 */
  var night=Math.max(ambRamp(t,1140,1230),1-ambRamp(t,240,330));
  var crickets=(seasonG==="winter")?0:night;                   /* 冬天夜里没虫 */
  var wind=.3+.3*night+(wx==="rain"?.45:wx==="snow"?.3:wx==="dusk"?.15:wx==="fog"?-.2:0);
  if(wx==="rain"){birds*=.08;cicadas=0;crickets*=.15}
  if(wx==="snow"){birds=0;cicadas=0;crickets=0}
  if(wx==="fog"){birds*=.25;cicadas=0;crickets*=.4}   /* 雾里声音闷, 鸟也懒得叫 (A50) */
  wind=Math.max(.05,Math.min(1,wind));
  if(isIndoor){birds*=.15;cicadas*=.15;crickets*=.15;wind*=.4}
  return {birds:birds,cicadas:cicadas,crickets:crickets,wind:wind};
}
var ambNodes=null, ambBirdT=2, __trafAudio=null;   /* 车流声节点 (A318) */
function ambBuild(){
  var master=AC.createGain(); master.gain.value=.9; master.connect(audioOut());
  /* 风: 粉红噪声 -> 低通, LFO 慢推增益出阵风 */
  var len=AC.sampleRate*2, buf=AC.createBuffer(1,len,AC.sampleRate),
      d=buf.getChannelData(0), last=0;
  for(var i=0;i<len;i++){var w=Math.random()*2-1; last=(last+.03*w)/1.03; d[i]=last*3}
  var wsrc=AC.createBufferSource(); wsrc.buffer=buf; wsrc.loop=true;
  var wf=AC.createBiquadFilter(); wf.type="lowpass"; wf.frequency.value=420;
  var windGain=AC.createGain(); windGain.gain.value=0;
  wsrc.connect(wf).connect(windGain).connect(master); wsrc.start();
  var lfo=AC.createOscillator(); lfo.frequency.value=.07;
  var lfoG=AC.createGain(); lfoG.gain.value=.012;
  lfo.connect(lfoG).connect(windGain.gain); lfo.start();
  /* 蝉: 两层高频方波过带通, 26Hz 幅度调制出嘶鸣 */
  var cicGain=AC.createGain(); cicGain.gain.value=0; cicGain.connect(master);
  [3650,4380].forEach(function(fr,k){
    var o=AC.createOscillator(); o.type="square"; o.frequency.value=fr;
    var f=AC.createBiquadFilter(); f.type="bandpass"; f.frequency.value=fr+250; f.Q.value=7;
    var am=AC.createGain(); am.gain.value=.5;
    var m=AC.createOscillator(); m.frequency.value=26+k*3.7;
    var mg=AC.createGain(); mg.gain.value=.5;
    m.connect(mg).connect(am.gain); m.start();
    o.connect(f).connect(am).connect(cicGain); o.start();
  });
  /* 虫: 两只正弦 4.4kHz 左右分开, 13Hz 脉冲 */
  var criGain=AC.createGain(); criGain.gain.value=0; criGain.connect(master);
  [-.55,.55].forEach(function(pan,k){
    var o=AC.createOscillator(); o.type="sine"; o.frequency.value=4350+k*320;
    var am=AC.createGain(); am.gain.value=.5;
    var m=AC.createOscillator(); m.type="square"; m.frequency.value=13+k*1.6;
    var mg=AC.createGain(); mg.gain.value=.5;
    m.connect(mg).connect(am.gain); m.start();
    var out=am;
    if(AC.createStereoPanner){var pn=AC.createStereoPanner(); pn.pan.value=pan;
      am.connect(pn); out=pn}
    o.connect(am); out.connect(criGain); o.start();
  });
  /* 人声底噪: 白噪声过两段带通 (人声共振峰区), LFO 慢推增益出声浪起伏 */
  var clen=AC.sampleRate*2, cbuf=AC.createBuffer(1,clen,AC.sampleRate),
      cd=cbuf.getChannelData(0);
  for(var ci=0;ci<clen;ci++)cd[ci]=Math.random()*2-1;
  var csrc=AC.createBufferSource(); csrc.buffer=cbuf; csrc.loop=true;
  var crowdGain=AC.createGain(); crowdGain.gain.value=0;
  [520,1150].forEach(function(fr){
    var f=AC.createBiquadFilter(); f.type="bandpass"; f.frequency.value=fr; f.Q.value=.55;
    csrc.connect(f).connect(crowdGain);
  });
  /* LFO 调串联第二级 (基准1±.11), 不直接叠 crowdGain: 静音时不漏声 */
  var crowdMod=AC.createGain(); crowdMod.gain.value=1;
  crowdGain.connect(crowdMod).connect(master); csrc.start();
  var clfo=AC.createOscillator(); clfo.frequency.value=.13;
  var clfoG=AC.createGain(); clfoG.gain.value=.11;
  clfo.connect(clfoG).connect(crowdMod.gain); clfo.start();
  ambNodes={master:master,wind:windGain,cic:cicGain,cri:criGain,crowd:crowdGain};
}
function birdChirp(level){
  try{
    var t=AC.currentTime+.02, syl=2+Math.floor(Math.random()*3),
        base=2600+Math.random()*1100;
    var out=ambNodes.master;
    if(AC.createStereoPanner){var pn=AC.createStereoPanner();
      pn.pan.value=Math.random()*1.4-.7; pn.connect(out); out=pn}
    for(var s=0;s<syl;s++){
      var o=AC.createOscillator(), g=AC.createGain(), st=t+s*.16;
      o.type="sine";
      o.frequency.setValueAtTime(base,st);
      o.frequency.exponentialRampToValueAtTime(base*(1.18+Math.random()*.15),st+.05);
      o.frequency.exponentialRampToValueAtTime(base*.92,st+.11);
      g.gain.setValueAtTime(0,st);
      g.gain.linearRampToValueAtTime(.028*level+.006,st+.02);
      g.gain.exponentialRampToValueAtTime(.0001,st+.13);
      o.connect(g).connect(out); o.start(st); o.stop(st+.15);
    }
  }catch(e){}
}
/* hudTick 里每 .12 秒调一次: 按当前时间/天气/季节/室内外推四层音量 */
function updateAmbience(dt){
  if(!AC||AC.state!=="running")return;               /* 没解锁声音不硬开 */
  try{
    if(!ambNodes)ambBuild();
    var se=(typeof currentSeason==="function")?currentSeason():null;
    var seasonG=se?se.g:["winter","winter","spring","spring","spring","summer",
      "summer","summer","autumn","autumn","autumn","winter"][new Date().getMonth()];
    var mix=ambienceMix(timeMin,typeof weather!=="undefined"?weather:"clear",
      seasonG,typeof indoor!=="undefined"&&!!indoor);
    var t=AC.currentTime;
    /* 雨声认人在哪 (A303): 进楼闷下来, 躲棚下/走廊听打顶,
       出来回露天; 主菜单按露天算 (镜头在校园里看雨) */
    if(rainGain&&rainFilter&&typeof weather!=="undefined"&&weather==="rain"){
      var rIn=typeof indoor!=="undefined"&&!!indoor;
      var rRoof=!rIn&&typeof mode!=="undefined"&&mode!=="menu"&&
        typeof player!=="undefined"&&typeof shelters!=="undefined"&&
        groundUnderShelter(player.position.y,
          shelterTopAt(player.position.x,player.position.z,shelters));
      var rMix=rainAudioMix(rIn,rRoof);
      rainGain.gain.setTargetAtTime(rMix.gain,t,.5);
      rainFilter.frequency.setTargetAtTime(rMix.freq,t,.5);
    }
    /* 凤台路车流声 (A318): 以前整条路没声, 车过校门口只有
       画面。噪声过低通, 音量/亮度按最近几辆车的距离车速
       湿润度算 (trafficAudioMix), 湿路胎噪更响、礼让停住
       只剩怠速、电动车轻、进楼闷。懒建, 同雨声一把尺。 */
    if(typeof __traffic!=="undefined"&&typeof trafficAudioMix==="function"&&
       typeof player!=="undefined"){
      if(!__trafAudio){
        var tlen=AC.sampleRate*2,tbuf=AC.createBuffer(1,tlen,AC.sampleRate),
            td=tbuf.getChannelData(0),tlast=0;
        for(var ti2=0;ti2<tlen;ti2++){var tw=Math.random()*2-1;
          tlast=(tlast+.04*tw)/1.04;td[ti2]=tlast*3}
        var tsrc=AC.createBufferSource();tsrc.buffer=tbuf;tsrc.loop=true;
        var tf=AC.createBiquadFilter();tf.type="lowpass";tf.frequency.value=500;
        var tg=AC.createGain();tg.gain.value=0;
        tsrc.connect(tf).connect(tg).connect(audioOut());tsrc.start();
        __trafAudio={gain:tg,filter:tf};
      }
      var tlist=[];
      for(var tv=0;tv<__traffic.length;tv++){
        var veh=__traffic[tv]; if(!veh.active)continue;
        var vdx=veh.lane.x+(veh.sway||0)-player.position.x,
            vdz=veh.z-player.position.z;
        var vd=Math.hypot(vdx,vdz);
        if(vd<95)tlist.push({d:vd,cur:veh.cur,kind:veh.kind});
      }
      var tMix=trafficAudioMix(tlist,
        typeof __wet!=="undefined"?__wet:0,
        typeof indoor!=="undefined"&&!!indoor,
        typeof snow!=="undefined"&&snow);   /* 雪面胎噪闷下来 (A334) */
      __trafAudio.gain.gain.setTargetAtTime(tMix.gain,t,.18);
      __trafAudio.filter.frequency.setTargetAtTime(tMix.freq,t,.18);
    }
    ambNodes.wind.gain.setTargetAtTime(mix.wind*.05,t,1.2);
    ambNodes.cic.gain.setTargetAtTime(mix.cicadas*.016,t,1.5);
    ambNodes.cri.gain.setTargetAtTime(mix.crickets*.011,t,1.5);
    ambBirdT-=dt;
    if(ambBirdT<=0){
      if(mix.birds>.04)birdChirp(mix.birds);
      ambBirdT=mix.birds>.04?(1.6-Math.min(1,mix.birds)*1.1)*(0.5+Math.random()):
        2.5+Math.random()*2;
    }
    var crowd=crowdMix(timeMin,typeof indoor!=="undefined"&&!!indoor);
    ambNodes.crowd.gain.setTargetAtTime(crowd.level*.038,t,1.0);
    ambCrowdT-=dt;
    if(ambCrowdT<=0){
      if(crowd.level>.05)crowdBlip(crowd.level,crowd.bright);
      ambCrowdT=crowd.level>.05?(.55-crowd.level*.38)*(0.4+Math.random()):
        2+Math.random()*2;
    }
  }catch(e){}
}
/* 校园人声 (2026-12-23 继续做): 自然声之外, 学校该有人气——按真实作息表
   驱动: 早读整栋楼朗读声、课间走廊声浪、食堂嘈杂、大课间操场、午休安静、
   回寝人流、熄灯后卧谈低语; 上课时只剩翻书低语。crowdMix 纯逻辑可单测,
   合成: 带通噪声底噪 + 随机音节 blip (不录真人声)。 */
function crowdMix(tMin,isIndoor){
  var t=((tMin%1440)+1440)%1440, level=0, bright=.5;
  for(var i=0;i<schedule.length;i++){
    var s=schedule[i];
    if(t>=s.t&&t<s.e){
      var n=s.n;
      if(/早读/.test(n)){level=.55;bright=.9}
      else if(/早饭$|午饭$|晚饭$/.test(n)){level=.95;bright=.8}
      else if(/大课间/.test(n)){level=.85;bright=.75}
      else if(/午休/.test(n)){level=.07;bright=.3}
      else if(/回寝/.test(n)){level=.65;bright=.6}
      else if(/熄灯/.test(n)){level=.14;bright=.25}
      else if(/饭间/.test(n)){level=.32;bright=.55}
      else{level=.14;bright=.4}                       /* 上课: 翻书低语 */
      var outDoor=/大课间|回寝/.test(n);
      level*=isIndoor?(outDoor?.3:1):(outDoor?1:/早读|饭$/.test(n)?.45:.35);
      return {level:level,bright:bright};
    }
    if(i+1<schedule.length&&t>=s.e&&t<schedule[i+1].t){
      var gap=schedule[i+1].t-s.e, frac=gap>0?(t-s.e)/gap:0;
      level=.82*(1-frac*.35);                          /* 下课铃一响声浪冲出来, 慢慢收 */
      bright=.7;
      level*=isIndoor?1:.7;
      return {level:level,bright:bright};
    }
  }
  return {level:0,bright:.5};                          /* 深夜/清晨到校前: 静 */
}
var ambCrowdT=1;
function crowdBlip(level,bright){
  try{
    var t=AC.currentTime+.02, syl=2+Math.floor(Math.random()*3),
        base=(260+Math.random()*260)*(0.8+bright*.5);
    var out=ambNodes.master;
    if(AC.createStereoPanner){var pn=AC.createStereoPanner();
      pn.pan.value=Math.random()*1.6-.8; pn.connect(out); out=pn}
    for(var s=0;s<syl;s++){
      var o=AC.createOscillator(), g=AC.createGain(), st=t+s*(.11+Math.random()*.06);
      o.type="triangle";
      o.frequency.setValueAtTime(base*(0.92+Math.random()*.2),st);
      o.frequency.exponentialRampToValueAtTime(base*(0.85+Math.random()*.35),st+.07);
      g.gain.setValueAtTime(0,st);
      g.gain.linearRampToValueAtTime(.010*level+.002,st+.025);
      g.gain.exponentialRampToValueAtTime(.0001,st+.1);
      o.connect(g).connect(out); o.start(st); o.stop(st+.12);
    }
  }catch(e){}
}
/* 环境声完 */
/* 时间/天气一致性 (A120-A123): 「粉紫黄昏」本质是把钟拨到日落前的
   预设, 不是一种天色——高三里不动车表时点了它什么都不会发生, 旧版
   还报「晚霞正好」; 晴天在夜里报「蓝天白云晒得发烫」同理。回到现实
   时间在高三里更不能动: 旧版直接把作息表跳到现实钟点, 课和考试
   一并跳过。纯逻辑可单测。 */
/*__weatherPureStart*/
function realTimeResetAllowed(modeName){return modeName!=="gao"}
function weatherChangesSky(modeName,w){return !(modeName==="gao"&&w==="dusk")}
function weatherTitle(w,el,minutes){
  if(w==="snow")return el>2?"下雪了":"雪夜";
  if(w==="fog")return minutes<720?"晨雾":"起雾了";
  return {clear:"晴天",dusk:"粉紫黄昏",rain:"下雨了"}[w]||w;
}
function clearSkyNote(el){
  return el>10?"蓝天白云，红砖楼晒得发烫。":
    el>-2?"云散开了，天边还留着一点光。":
    "云散开了，夜里星星和路灯都清楚。";
}
function roamEntryKind(manual,snowOn){return snowOn?"snow":manual?"manual":"real"}
function freeOffReturnsReal(w,snowOn){return w==="clear"&&!snowOn}
/* A143: 单独开/关雪也是一种天气切换; 漫游开雪要切手动时间,
   高三开雪只换天气不动钟表。 */
function weatherForSnowToggle(on){return on?"snow":"clear"}
function snowToggleManualTime(modeName,on){
  return !!on&&modeName==="roam"}
/*__weatherPureEnd*/
/* 天气单一状态源 (A143): weather、雨点、雨声、雪景、天气行选中态
   一处同步。暂停菜单单独开雪、高三季节天气、天气行都走这里,
   不再出现雪景开着 weather 还是下雨、雨声没人关的情况。 */
function syncWeatherRow(w){
  document.querySelectorAll("#weatherRow button").forEach(function(b){
    var on=b.dataset.w===w;
    b.classList.toggle("sel",on);
    b.setAttribute("aria-pressed",on?"true":"false");
  });
}
function syncWeatherState(w){
  weather=w;
  if(typeof rainPts!=="undefined"&&rainPts)rainPts.visible=(w==="rain");
  setRainAudio(w==="rain");
  if(typeof setSnow==="function")setSnow(w==="snow",true,true);
  syncWeatherRow(w);
  return w;
}
function setWeather(w,quiet){
  /* A603 漫游点天气真拨钟 (晴 10:20/黄昏日落/晨雾日出/
     雪夜 20:25): 麻烦值/打架/计时跑没处理完, 不许靠换
     天气把现场拨没 (同快进 A597 一把尺); 程序里事件天气
     与雪夜入口 quiet 调用不拦, 下雨不拨钟照常 */
  if(!quiet&&typeof weatherClockJump==="function"&&
     weatherClockJump(mode,w)&&
     typeof __sceneGateNow==="function"){
    var _sgWx=__sceneGateNow();
    if(_sgWx){syncWeatherRow(weather);
      toast("天气",sceneGateNote(_sgWx,"拨钟换天气"));return}
  }
  if(!weatherChangesSky(mode,w)){
    syncWeatherRow(weather);
    if(!quiet)toast("粉紫黄昏","高三这一天不动车表——日落 "+fmt(sunEvent("set"))+
      "，到了那会儿天自己就粉紫了。想直接落到黄昏，去漫游里点它。");
    return;
  }
  var wasRain=weather==="rain";
  if(wasRain&&w!=="rain"&&w!=="snow"&&w!=="fog"){__rainbowAge=0;   /* 雨刚停: 彩虹计时开始 (转雾不出虹) */
    if(__wet<.5)__wet=.5}                               /* 阵雨过后地面是湿的 */
  syncWeatherState(w);
  if(w==="snow"&&mode!=="gao"){manualTime=true; timeMin=20*60+25;}
  if(w==="dusk"&&mode!=="gao"){manualTime=true; timeMin=sunEvent("set")-14;}
  if(w==="fog"&&mode!=="gao"){manualTime=true; timeMin=sunEvent("rise")+18;}   /* 晨雾落在日出后不久 (A50) */
  if(w==="clear"&&mode!=="gao"){manualTime=true; timeMin=10*60+20;}
  if(w==="rain"&&mode==="roam"&&!manualTime){/* 雨按现实时间下 */}
  syncTimeUI(); applySky();
  var bow=wasRain&&w!=="rain"&&w!=="snow"&&w!=="fog"&&
    rainbowAlpha(sunPos(timeMin).el,10,Math.max(__wet,.6))>.12;
  var bowDir=["北边","东北边","东边","东南边","南边","西南边","西边","西北边"]
    [Math.round(((sunPos(timeMin).az+180)%360)/45)%8];
  if(!quiet)toast(bow?"雨停了":weatherTitle(w,sunPos(timeMin).el,timeMin),
    bow?bowDir+"出彩虹了，地面还湿着，抬头看看。":
    w==="dusk"?"新郑今天日落 "+fmt(sunEvent("set"))+"，晚霞正好。":
    w==="rain"?"雨点打在连廊顶上，操场上没人了。":
    w==="fog"?"教学楼只剩轮廓，路灯一盏盏晕在雾里，跑操照常。":
    w==="snow"?(sunPos(timeMin).el>2?"屋顶、树冠、走廊栏板上都积了雪，脚下咯吱咯吱。":
      "双头路灯、绿篱上的雪，就是照片里那晚。"):
    clearSkyNote(sunPos(timeMin).el));
}
function syncTimeUI(){
  var sl=$("timeSlider"); if(!sl)return;
  sl.value=Math.max(300,Math.min(1425,timeMin));
  var sp=sunPos(timeMin);
  $("timeLab").textContent=fmt(timeMin)+
    (mode==="gao"?(typeof dayOver!=="undefined"&&dayOver?
      "（这一天已结算 · 拖钟只换天空）":"（高三这一天）"):
      manualTime?"（手动）":"（新郑现实）")+
    " · 太阳高度 "+Math.round(sp.el)+"°";
}



