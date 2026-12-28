/* 重生之我在新郑二中上高三 · 02a-people-state.js
   人物建模与步态/待机/纪念章/游戏状态/高三玩法/四季事件/成绩成就/音频/状态UI/天空/输入/互动动作
   2026-12-23 拆多文件: 与 index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
"use strict";
/* ============ 四季穿衣 (2026-12-23 继续做 A39) ============
   树冠/草坪都过四季了, 同学还一年四季一身: 十二月漫游满校园短袖,
   雪夜搓手哈气的人胳膊还光着; 高考前蝉鸣天, 卫衣外套照穿。
   现在人跟季节换装——隆冬羽绒服+围巾(约半数人围), 初冬/初春/
   深秋长袖+围巾, 春秋照旧(短袖/卫衣/外套各穿各的), 夏日全员短袖
   (卫衣兜帽外套门襟收起)。判定与树冠同一套: 高三按关键日季节,
   漫游/菜单按新郑真实月份, 开雪强制冬装。主角穿搭是玩家自己选的,
   不动(绑骨主角同理); 跑操方阵在 04a 同步加厚+围巾。
   纯逻辑 clothSeasonKey 可单测。 */
/*__clothPureStart*/
function clothSeasonKey(treeKey,month,snowOn){
  if(snowOn)return "winter";
  if(treeKey){
    if(treeKey==="winter"||treeKey==="earlyWinter")return "winter";
    if(treeKey==="deepAutumn"||treeKey==="earlySpring")return "cold";
    if(treeKey==="earlySummer"||treeKey==="summer")return "summer";
    return "mild";   /* earlyAutumn / bloom / springRain */
  }
  var m=month||1;
  if(m===12||m===1||m===2)return "winter";
  if(m===11||m===3||m===10)return "cold";
  if(m>=5&&m<=8)return "summer";
  return "mild";     /* 4月 / 9月 */
}
/*__clothPureEnd*/
window.__clothSeason=clothSeasonKey(null,new Date().getMonth()+1,false);
window.__clothPeople=[];
function currentClothSeasonKey(){
  if(typeof snow!=="undefined"&&snow)return "winter";
  if(typeof mode!=="undefined"&&mode==="gao"&&typeof currentSeason==="function"){
    var se=currentSeason();
    if(se)return clothSeasonKey(se.tree,null,false);
  }
  var m=(typeof shanghaiNow==="function")?shanghaiNow().m:new Date().getMonth()+1;
  return clothSeasonKey(null,m,false);
}
function applyClothSeason(g,key){
  var u=g&&g.userData;
  if(!u||!u.coatParts)return;
  u.clothKey=key;
  var winter=key==="winter", cold=key==="cold", summer=key==="summer";
  u.coatParts.forEach(function(m){m.visible=winter});
  u.scarfParts.forEach(function(m){m.visible=(winter||cold)&&u.hasScarf});
  u.summerHide.forEach(function(m){m.visible=!summer});
  var shortSleeve=summer||(key==="mild"&&u.kind==="tee");
  u.armParts.forEach(function(a){
    a.upper.material=shortSleeve?u.skinMat:u.jacketMat;
    a.fore.material=shortSleeve?u.skinMat:u.jacketMat;
    a.sleeve.visible=shortSleeve; a.cuff.visible=shortSleeve;
  });
}
var __clothTimer=0;
function updateClothSeason(dt){
  __clothTimer-=dt;
  if(__clothTimer>0)return;
  __clothTimer=.5;
  /* 室内人物进房现建、离房销毁: 每轮顺手清掉已摘掉的, 不等换季才清 */
  if(window.__clothPeople.length>60)
    window.__clothPeople=window.__clothPeople.filter(function(g){return !!g.parent});
  var key=currentClothSeasonKey();
  if(key===window.__clothSeason)return;
  window.__clothSeason=key;
  window.__clothPeople=window.__clothPeople.filter(function(g){return !!g.parent});
  window.__clothPeople.forEach(function(g){applyClothSeason(g,key)});
}
/* ============ people ============ */
function person(opt){
  opt=opt||{};
  /* 人物重做 (2026-12-22 用户实测: 人物模型不好、不符合现实)。
     基准用户本人 1.74m/65kg 便服: 头顶1.74 眼1.63 肩1.44 髋0.92 膝0.48,
     两段式手臂 (肩-肘0.30 肘-腕0.28) 和腿 (大腿0.42 小腿0.42), 肘膝真关节
     走路会弯; 躯干收腰分胸腹, 头有下颌/鼻/耳, 脸是曲面不是平面贴纸,
     书包圆角+肩带, 鞋有鞋底/鞋面/鞋头/鞋带。NPC 身高 1.63-1.80 浮动。 */
  var g=new THREE.Group();
  if(!window.__fabricTex){
    window.__fabricTex=canvasTex(256,256,function(c,W,H){
      c.fillStyle="#f2f2f2"; c.fillRect(0,0,W,H);
      for(var y=0;y<H;y+=3){c.fillStyle=y%6?"rgba(120,120,120,.16)":"rgba(255,255,255,.20)";c.fillRect(0,y,W,1)}
      for(var x=0;x<W;x+=3){c.fillStyle=x%6?"rgba(110,110,110,.10)":"rgba(255,255,255,.12)";c.fillRect(x,0,1,H)}
      /* A726 衣服纹理小做: 缝线虚线行, 近看衣物有针脚不是整片平色 */
      c.fillStyle="rgba(90,90,90,.35)";
      for(var sy=32;sy<H;sy+=64)for(var sx=0;sx<W;sx+=10)c.fillRect(sx,sy,5,1.6);
      var sd=917; function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
      for(var i=0;i<26;i++){ /* 布料自然褶皱: 弯曲的暗线+旁边高光 */
        var x0=R()*W,y0=R()*H,len=40+R()*90,a=R()*6.28;
        c.strokeStyle="rgba(70,70,70,.20)"; c.lineWidth=2.2; c.beginPath(); c.moveTo(x0,y0);
        c.quadraticCurveTo(x0+Math.cos(a)*len/2+(R()-.5)*22,y0+Math.sin(a)*len/2+(R()-.5)*22,
                           x0+Math.cos(a)*len,y0+Math.sin(a)*len); c.stroke();
        c.strokeStyle="rgba(255,255,255,.26)"; c.lineWidth=1.4; c.beginPath(); c.moveTo(x0+2,y0+2);
        c.quadraticCurveTo(x0+Math.cos(a)*len/2+2,y0+Math.sin(a)*len/2+2,
                           x0+Math.cos(a)*len+2,y0+Math.sin(a)*len+2); c.stroke();
      }
    });
    window.__fabricTex.wrapS=window.__fabricTex.wrapT=THREE.RepeatWrapping;
    window.__fabricTex.repeat.set(2,2);
    window.__hairTex=canvasTex(256,256,function(c,W,H){
      c.fillStyle="#8a8a8a"; c.fillRect(0,0,W,H);
      var sd=517; function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
      for(var i=0;i<900;i++){ /* 一根根发丝 */
        var x=R()*W,y=R()*H,len=26+R()*60,drift=(R()-.5)*14;
        c.strokeStyle=R()<.5?"rgba(40,40,40,.55)":"rgba(235,235,235,.5)";
        c.lineWidth=1; c.beginPath(); c.moveTo(x,y);
        c.quadraticCurveTo(x+drift/2,y+len/2,x+drift,y+len); c.stroke();
      }
    });
    window.__hairTex.wrapS=window.__hairTex.wrapT=THREE.RepeatWrapping;
    window.__hairTex.repeat.set(2,2);
  }
  function shade(hex,f){var r=(hex>>16)&255,g2=(hex>>8)&255,b=hex&255;
    return (Math.min(255,r*f)<<16)|(Math.min(255,g2*f)<<8)|Math.min(255,b*f)}
  function fabricMat(hex,rough){return __stdMat(
    {color:hex,map:window.__fabricTex,roughness:rough==null?.92:rough})}
  var skin=__stdMat({color:opt.skin||0xe8bd96,roughness:.5});
  var jacket=fabricMat(opt.jacket||0x24365a,.9), pants=fabricMat(opt.pants||0x2a3040,.94);
  var jacketD=fabricMat(shade(opt.jacket||0x24365a,.78),.94);
  var pantsD=fabricMat(shade(opt.pants||0x2a3040,.75),.96);
  var hairM=__stdMat({color:opt.hair||0x241c18,map:window.__hairTex,roughness:.65});
  /* 淋雨变深登记 (A343): 上身/裤子两组材质+原色+湿透深度,
     animatePerson 按湿量压暗, 干透逐值还原。羽绒面料疏水深得
     少, 围巾毛线吸水深得多, 头发湿了也深一截 */
  var wetTopMats=[], wetLegMats=[], lensM=null, hasPack=false; /* lensM 进 userData 字面量 (A347) */
  var faceCold=null, faceEar=null, faceFlush=null;   /* 鼻尖耳朵冻红/脸红贴片 (A399/A400) */
  var faceSweat=null, handCold=null;   /* 额头汗珠/手冻红 (A403/A404) */
  var sweatPatch=null;   /* 腋下后背汗渍 (A407) */
  function regWet(list,m,hex,depth){list.push([m,hex,depth])}
  regWet(wetTopMats,jacket,opt.jacket||0x24365a,.36);
  regWet(wetTopMats,jacketD,shade(opt.jacket||0x24365a,.78),.30);
  regWet(wetTopMats,hairM,opt.hair||0x241c18,.22);
  regWet(wetLegMats,pants,opt.pants||0x2a3040,.32);
  regWet(wetLegMats,pantsD,shade(opt.pants||0x2a3040,.75),.28);
  var detail=!!opt.detail;
  /* 脚下接触影: 阴影贴图罩不到/夜里时人物也不飘 */
  if(!window.__contactTex)window.__contactTex=canvasTex(128,128,function(c){
    var gr=c.createRadialGradient(64,64,4,64,64,62);
    gr.addColorStop(0,"rgba(8,10,14,.5)"); gr.addColorStop(.6,"rgba(8,10,14,.28)");
    gr.addColorStop(1,"rgba(8,10,14,0)"); c.fillStyle=gr; c.fillRect(0,0,128,128)});
  var contact=new THREE.Mesh(new THREE.PlaneGeometry(.95,1.15),
    new THREE.MeshBasicMaterial({map:window.__contactTex,transparent:true,depthWrite:false,
      polygonOffset:true,polygonOffsetFactor:-2}));
  contact.rotation.x=-Math.PI/2; contact.position.y=.021; contact.renderOrder=2; g.add(contact);
  var hips=new THREE.Group(); hips.position.y=.92; g.add(hips);
  var torso=new THREE.Group(); hips.add(torso);   /* 上身独立: 与骨盆反向扭转 */
  var _sphereGeo=window.__sphereGeo||(window.__sphereGeo=new THREE.SphereGeometry(1,IS_PHONE?14:20,IS_PHONE?10:15));   /* 手机人物球面降分段 (A156): 法线平滑, 像素比 1 下看不出棱 */
  function ball(parent,material,x,y,z,sx,sy,sz,rx){
    var m=new THREE.Mesh(_sphereGeo,material);
    m.position.set(x,y,z); m.scale.set(sx,sy,sz); if(rx)m.rotation.x=rx;
    m.castShadow=true; parent.add(m); return m;
  }
  function cyl(parent,material,x,y,z,r1,r2,h,sz){
    var m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,IS_PHONE?12:16),material);
    m.position.set(x,y,z); if(sz)m.scale.z=sz; m.castShadow=true; parent.add(m); return m;
  }
  /* 骨盆 + 腰腹 + 胸背 + 肩线: 收腰, 不是一根直筒 */
  ball(hips,pants,0,.005,0,.163,.105,.104);
  cyl(hips,pants,0,.075,0,.158,.163,.07,.64);                       /* 裤腰 */
  var abdomen=cyl(torso,jacket,0,.205,0,.163,.152,.24,.60);          /* 腰腹收进去 */
  var chest=cyl(torso,jacket,0,.425,0,.172,.188,.27,.59);            /* 胸背 */
  ball(torso,jacket,0,.535,0,.212,.082,.104);                        /* 肩线 1.44 */
  ball(torso,jacket,0,.568,-.01,.125,.058,.088);                     /* 斜方肌 */
  var hemMesh=cyl(torso,jacket,0,.045,0,.17,.175,.075,.62);         /* 衣摆, 风里飘 (A392) */
  cyl(torso,skin,0,.585,.005,.044,.05,.12);                          /* 脖子 */
  if(detail){
    var hem=new THREE.Mesh(new THREE.TorusGeometry(.168,.009,7,24),jacketD);
    hem.rotation.x=Math.PI/2; hem.position.y=.018; hem.scale.set(1,.62,1); torso.add(hem); /* 衣摆罗纹 */
    [-1,1].forEach(function(sd){ /* 上衣侧缝 + 裤子斜插袋 + 裤袢 */
      box(.008,.4,.01,jacketD,sd*.17,.3,0,torso).castShadow=false;
      var pk=box(.012,.11,.02,pantsD,sd*.145,.02,.082,hips); pk.rotation.z=sd*.5; pk.castShadow=false;
      box(.02,.055,.012,pantsD,sd*.09,.085,.1,hips).castShadow=false;
    });
    [-1,1].forEach(function(sd){ /* A726 腰侧衣褶阴影: 斜薄片贴腰腹两侧 */
      var wr=box(.01,.2,.05,jacketD,sd*.158,.22,.045,torso);
      wr.rotation.z=sd*.28; wr.castShadow=false;
      var wr2=box(.01,.14,.04,jacketD,sd*.165,.34,-.03,torso);
      wr2.rotation.z=-sd*.2; wr2.castShadow=false;
    });
    box(.055,.04,.014,mat(0x8a8f96,.35),0,.085,.104,hips).castShadow=false;  /* 皮带扣 */
    box(.014,.09,.01,pantsD,0,-.01,.102,hips).castShadow=false;             /* 门襟线 */
  }
  var collar=new THREE.Mesh(new THREE.TorusGeometry(.06,.017,8,18),jacket);
  collar.rotation.x=Math.PI/2; collar.position.y=.562; torso.add(collar);
  var tee=(opt.kind==="tee"||!opt.kind);
  var summerHide=[], hoodMesh=null, drawstrings=[], glassesG=null;   /* 抽绳荡/眼镜滑 (A396/A397) */   /* 夏日收起的卫衣兜帽/外套门襟 (A39) */
  if(opt.kind==="hoodie"){
    hoodMesh=ball(torso,jacket,0,.545,-.095,.115,.085,.06,.35); /* 兜帽堆在背后, 淋雨雪戴上 (A375) */
    summerHide.push(hoodMesh);
    summerHide.push(ball(torso,jacket,0,.105,.088,.105,.062,.032));     /* 袋鼠兜 */
    [-.045,.045].forEach(function(x){
      var ds=cyl(torso,mat(0xe8e2d2,.8),x,.43,.108,.008,.008,.17); ds.rotation.x=.06;
      summerHide.push(ds); drawstrings.push(ds);   /* 走跑时荡 (A397), 基准 rotation.x=.06 */
      summerHide.push(ball(torso,mat(0x3a3e44,.6),x,.345,.112,.013,.013,.013)); /* 抽绳头 */
    });
  }else if(opt.kind==="jacket"){
    var innerM=mat(opt.inner||0xf0ece6,.9);
    regWet(wetTopMats,innerM,opt.inner||0xf0ece6,.30);
    summerHide.push(ball(torso,innerM,0,.32,.062,.125,.21,.055));/* 里面的T恤 */
    [-1,1].forEach(function(sd){
      var panel=box(.085,.46,.018,jacket,sd*.118,.32,.1,torso); panel.rotation.y=-sd*.22;
      summerHide.push(panel);
      var zip=box(.016,.44,.01,mat(0x9aa0a6,.35),sd*.072,.32,.112,torso); zip.castShadow=false;
      summerHide.push(zip);                                          /* 拉链齿 */
    });
    [-.09,.09].forEach(function(x){summerHide.push(box(.09,.025,.012,jacket,x,.13,.104,torso))}); /* 兜盖 */
  }else{
    var printMat=mat(opt.print||0x35486e,.9);
    regWet(wetTopMats,printMat,opt.print||0x35486e,.30);
    var printM=new THREE.Mesh(new THREE.CylinderGeometry(.112,.112,.13,16,1,true,-.55,1.1),
      printMat);
    printM.position.y=.41; printM.scale.z=.92; torso.add(printM);    /* 胸前印花贴着胸走 */
  }
  var packG=null,packCharm=null;
  if(opt.pack!==false){                                              /* 双肩包: 圆角包身+前兜+提手+肩带 */
    hasPack=true;
    var packM=mat(opt.packC||0xa03424,.92), strapM=mat(0x2c2c30,.9);
    regWet(wetTopMats,packM,opt.packC||0xa03424,.30);
    /* 包身进组、枢轴在肩高 (A390): 跑动时包身跟步子颠,
       肩带贴肩留在 torso 上不动; 书包顶雪盖同组跟着走 */
    packG=new THREE.Group(); packG.position.y=.50; torso.add(packG);
    ball(packG,packM,0,-.205,-.178,.152,.222,.082);
    ball(packG,packM,0,-.295,-.248,.102,.125,.042);
    box(.19,.018,.012,strapM,0,-.165,-.288,packG).castShadow=false;  /* 前兜拉链 */
    /* A726 书包细节: 侧兜 (放水杯)+底部加固带+前兜竖拉链 */
    ball(packG,packM,.155,-.30,-.19,.045,.09,.07);
    box(.26,.05,.15,strapM,0,-.415,-.185,packG).castShadow=false;
    box(.014,.17,.012,strapM,.07,-.29,-.29,packG).castShadow=false;
    if(opt.charm){   /* 拉链小挂件 (A395): 约半数同学包上挂一个, 走跑时荡 */
      packCharm=new THREE.Group();
      packCharm.position.set(.085,-.165,-.292); packG.add(packCharm);
      var cord=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.0035,.075,6),strapM);
      cord.position.y=-.037; cord.castShadow=false; packCharm.add(cord);
      ball(packCharm,mat(opt.charm,.7),0,-.095,0,.027,.031,.02);
      ball(packCharm,mat(0xf2eee2,.7),0,-.082,-.014,.012,.012,.008);
    }
    var handle=new THREE.Mesh(new THREE.TorusGeometry(.045,.011,7,14,Math.PI),strapM);
    handle.position.set(0,.015,-.17); packG.add(handle);
    [-1,1].forEach(function(sd){
      var strap=new THREE.Mesh(new THREE.TorusGeometry(.155,.021,7,16,Math.PI*.92),strapM);
      strap.position.set(sd*.115,.40,-.01); strap.rotation.y=Math.PI/2;
      strap.rotation.z=.12; strap.scale.set(1,1.18,1); torso.add(strap);
    });
  }
  /* 腋下后背汗渍 (A407): 额头汗珠有了, 夏日正午/跑累的
     人衣服却干干爽爽。两腋+后背三片深色扁球贴在上衣表面,
     平时隐藏不占绘制, 汗渍量驱动浓淡大小 (animatePerson);
     背书包时后背那片在包底下, 腋下两片照常看得见 */
  (function(){
    var pm=__stdMat({color:0x2e3440,roughness:.95,
      transparent:true,opacity:0,depthWrite:false});
    var patches=[[-1,1].map(function(sd){
        return ball(torso,pm,sd*.158,.415,-.005,.020,.078,.056)}),
      [ball(torso,pm,0,.335,-.100,.088,.125,.018)]];
    var flat=patches[0].concat(patches[1]);
    flat.forEach(function(m){m.castShadow=false; m.visible=false;
      m.userData.baseScale=m.scale.clone()});
    sweatPatch={mat:pm,meshes:flat};
  })();
  /* A726 体型差异: opt.build -1 瘦/0 匀称/1 壮, 躯干骨盆横向
     缩放 ±7%, NPC 不再一个模子; 主角默认匀称 (65kg) */
  var _build=opt.build||0;
  if(_build){torso.scale.set(1+.07*_build,1,1+.05*_build);
    hips.scale.set(1+.06*_build,1,1+.05*_build)}
  /* 头: 颅骨+下颌+鼻+耳, 脸曲面贴合 */
  var head=new THREE.Group(); head.position.y=.60; torso.add(head);
  /* A726 脸型差异: 0 匀称/1 圆脸/2 长脸, 整头缩放五官头发同走 */
  if(opt.faceShape===1)head.scale.set(1.07,.97,.99);
  else if(opt.faceShape===2)head.scale.set(.94,1.05,.97);
  ball(head,skin,0,.105,0,.082,.112,.094);
  ball(head,skin,0,.032,.014,.06,.054,.068);                         /* 下颌/下巴 */
  ball(head,skin,0,.082,.093,.015,.027,.02,.25);                     /* 鼻子 */
  [-1,1].forEach(function(sd){
    ball(head,skin,sd*.08,.098,-.004,.014,.026,.02);                 /* 耳朵 */
    ball(head,skin,sd*.052,.062,.062,.03,.026,.03);                  /* 颧骨 */
  });
  ball(head,skin,0,.128,.07,.058,.02,.032);                          /* 眉骨 */
  ball(head,skin,0,.018,.052,.026,.02,.03);                          /* 下巴 */
  /* 脸红贴片 (A399/A400): 鼻尖+耳朵冻红、两颊跑累热天泛红,
     扁球贴在皮肤表面, 平时隐藏不占绘制, 红量驱动浓淡
     (updatePerson), 一人三份材质 (耳红认兜帽遮挡单独打折) */
  (function(){
    function redMat(){return __stdMat({color:0xc4503e,roughness:.6,
      transparent:true,opacity:0,depthWrite:false})}
    var coldM=redMat(), earM=redMat(), flushM=redMat();
    var nose=ball(head,coldM,0,.068,.102,.016,.018,.012);
    var ears=[-1,1].map(function(sd){
      return ball(head,earM,sd*.090,.098,-.004,.008,.024,.018)});
    var cheeks=[-1,1].map(function(sd){
      return ball(head,flushM,sd*.052,.058,.080,.028,.020,.016)});
    [nose].concat(ears,cheeks).forEach(function(m){
      m.castShadow=false; m.visible=false});
    faceCold={mat:coldM,meshes:[nose]};
    faceEar={mat:earM,meshes:ears};
    faceFlush={mat:flushM,meshes:cheeks};
    /* 额头汗珠 (A404): 跑累脸红、擦汗都有了, 额头干干净净。
       五颗小珠贴额头/鬓角, 平时隐藏, 汗珠量驱动浓淡大小 */
    var sweatM=__stdMat({color:0xcfe4f2,roughness:.15,
      transparent:true,opacity:0,depthWrite:false});
    var beads=[[-.052,.142,.068],[-.028,.158,.082],[0,.166,.086],
      [.028,.158,.082],[.052,.142,.068]].map(function(bp){
      var b=ball(head,sweatM,bp[0],bp[1],bp[2],.0055,.0075,.0045);
      b.castShadow=false; b.visible=false; return b});
    faceSweat={mat:sweatM,meshes:beads};
  })();
  var _fv=opt.face!=null?opt.face%6:Math.floor(Math.random()*6);
  /* A726 脸型六变体 (卡通精细): 眉粗细高低/眼宽眼高/单双眼皮/
     虹膜深浅/鼻翼宽/嘴宽笑意逐变体不同, 中国高中生样; 纯贴图
     零新增 draw, 全校共用六份 */
  var FACE_V=[
    {brow:2.6,browY:0,eyeW:21,eyeH:13,lid:1,iris:"#4a3220",nose:13,mouth:26,smile:3,lip:"#a95f52"},
    {brow:2.1,browY:-3,eyeW:22,eyeH:15,lid:1,iris:"#3a2818",nose:11,mouth:28,smile:7,lip:"#b96a5e"},
    {brow:3.1,browY:3,eyeW:20,eyeH:11,lid:0,iris:"#2c1e12",nose:15,mouth:24,smile:0,lip:"#9e584a"},
    {brow:2.4,browY:-1,eyeW:19,eyeH:12,lid:1,iris:"#54382a",nose:12,mouth:23,smile:5,lip:"#b06a58"},
    {brow:3.4,browY:2,eyeW:21,eyeH:10,lid:0,iris:"#241812",nose:14,mouth:27,smile:1,lip:"#a25a4c"},
    {brow:1.9,browY:-4,eyeW:23,eyeH:16,lid:1,iris:"#46301e",nose:10,mouth:25,smile:8,lip:"#c07364"}];
  window.__faces=window.__faces||[0,1,2,3,4,5].map(function(v){
    var F=FACE_V[v];
    return canvasTex(256,288,function(c,W,H){
    c.clearRect(0,0,W,H); c.lineCap="round";
    [74,182].forEach(function(x){
      var gr=c.createRadialGradient(x,112,4,x,112,34);
      gr.addColorStop(0,"rgba(150,100,70,.20)"); gr.addColorStop(1,"rgba(150,100,70,0)");
      c.fillStyle=gr; c.beginPath(); c.arc(x,112,34,0,7); c.fill();
    });
    [74,182].forEach(function(x){
      c.strokeStyle="rgba(40,30,24,.9)";
      for(var i=0;i<16;i++){var t=i/15,bx=x-26+t*52,
        by=82+F.browY-Math.sin(t*Math.PI)*7;
        c.lineWidth=F.brow-t*1.1; c.beginPath(); c.moveTo(bx,by+3);
        c.lineTo(bx+5,by-2-Math.sin(t*Math.PI)*2); c.stroke()}
      var ew=F.eyeW,eh=F.eyeH;
      c.fillStyle="#f4efe8"; c.beginPath();
      c.moveTo(x-ew,116); c.quadraticCurveTo(x,116-eh,x+ew,116);
      c.quadraticCurveTo(x,116+eh*.72,x-ew,116); c.fill();
      c.save(); c.beginPath();
      c.moveTo(x-ew,116); c.quadraticCurveTo(x,116-eh,x+ew,116);
      c.quadraticCurveTo(x,116+eh*.72,x-ew,116); c.clip();
      c.fillStyle=F.iris; c.beginPath(); c.arc(x,115,9.5,0,7); c.fill();
      c.fillStyle="#17100b"; c.beginPath(); c.arc(x,115,4.6,0,7); c.fill();
      c.fillStyle="rgba(255,255,255,.95)"; c.beginPath(); c.arc(x+3,111,2.2,0,7); c.fill();
      c.restore();
      c.strokeStyle="rgba(38,28,22,.92)"; c.lineWidth=3.2;
      c.beginPath(); c.moveTo(x-ew,116);
      c.quadraticCurveTo(x,115-eh,x+ew,116); c.stroke();
      if(F.lid){c.strokeStyle="rgba(120,84,60,.55)"; c.lineWidth=2;
        c.beginPath(); c.moveTo(x-ew+4,106);
        c.quadraticCurveTo(x,95,x+ew-4,106); c.stroke()}
      c.strokeStyle="rgba(120,84,60,.4)"; c.lineWidth=1.8;
      c.beginPath(); c.moveTo(x-15,124); c.quadraticCurveTo(x,130,x+15,124); c.stroke();
    });
    c.strokeStyle="rgba(150,102,72,.5)"; c.lineWidth=3;
    [-F.nose,F.nose].forEach(function(dx){c.beginPath();c.moveTo(128+dx*.55,124);
      c.quadraticCurveTo(128+dx,150,128+dx,164);c.stroke()});
    c.fillStyle="rgba(110,70,50,.65)";
    [-8,8].forEach(function(dx){c.beginPath();c.ellipse(128+dx,170,3.4,2.4,0,0,7);c.fill()});
    var my=204+(v%3)*2, mw=F.mouth;
    c.fillStyle=F.lip;
    c.beginPath(); c.moveTo(128-mw,my);
    c.quadraticCurveTo(128-mw*.38,my-7,128,my-3);
    c.quadraticCurveTo(128+mw*.38,my-7,128+mw,my);
    c.quadraticCurveTo(128+mw*.46,my+11+F.smile,128,my+11+F.smile);
    c.quadraticCurveTo(128-mw*.46,my+11+F.smile,128-mw,my); c.fill();
    c.strokeStyle="rgba(110,52,44,.8)"; c.lineWidth=2.4;
    c.beginPath(); c.moveTo(128-mw,my);
    c.quadraticCurveTo(128,my+3+F.smile*.5,128+mw,my); c.stroke();
    c.fillStyle="rgba(255,255,255,.28)";
    c.beginPath(); c.ellipse(128,my+7,13,3.4,0,0,7); c.fill();
  })});
  var faceM=new THREE.Mesh(new THREE.CylinderGeometry(.0945,.0905,.165,IS_PHONE?14:20,1,true,-.60,1.20),
    __stdMat({map:window.__faces[_fv],transparent:true,roughness:.65}));
  faceM.position.y=.10; faceM.scale.z=1.02; head.add(faceM);
  /* 头发: 头顶盖+刘海+鬓角, 按发型变 */
  var hair=new THREE.Mesh(new THREE.SphereGeometry(1,IS_PHONE?14:20,IS_PHONE?10:14,0,Math.PI*2,0,Math.PI*.56),hairM);
  hair.position.set(0,.116,-.006); hair.scale.set(.086,.117,.099); hair.rotation.x=-.2;
  hair.castShadow=true; head.add(hair);
  var fringe=new THREE.Mesh(new THREE.SphereGeometry(1,IS_PHONE?13:18,IS_PHONE?9:12,0,Math.PI*2,0,Math.PI*.4),hairM);
  fringe.position.set(0,.132,.014); fringe.scale.set(.084,.108,.096); fringe.rotation.x=.42; head.add(fringe);
  [-1,1].forEach(function(sd){ball(head,hairM,sd*.079,.072,.018,.016,.048,.03)});
  ball(head,hairM,0,.085,-.062,.08,.085,.045);                       /* 后脑头发 */
  if(["buzz","middle","crop","sweep","curly","wolf","quiff"].indexOf(opt.hairStyle)<0){
    for(var hi=-2;hi<=2;hi++){                                       /* 刘海发束, 不是一整块帽子 */
      var tuft=ball(head,hairM,hi*.031,.168-Math.abs(hi)*.006,.072-Math.abs(hi)*.008,
                    .026,.052,.02,.55);
      tuft.rotation.z=-hi*.14;
    }
    ball(head,hairM,.018,.205,.01,.062,.038,.07);                    /* 头顶发流 */
  }
  if(opt.pony){
    var pt=new THREE.Mesh(new THREE.CapsuleGeometry(.033,.27,4,9),hairM);
    pt.position.set(0,-.03,-.115); pt.rotation.x=.32; pt.castShadow=true; head.add(pt);
    g.userData.ponytail=pt;   /* 风里摆 (A389), 基准 rotation.x=.32 */
    var tie=new THREE.Mesh(new THREE.TorusGeometry(.035,.012,7,12),mat(opt.packC||0xc96a8a,.8));
    tie.position.set(0,.128,-.095); tie.rotation.x=.5; head.add(tie);
  }
  if(opt.hairStyle==="buzz"){fringe.visible=false;hair.scale.set(.084,.112,.097);hair.position.y=.11}
  else if(opt.hairStyle==="middle"){
    fringe.visible=false;
    [-1,1].forEach(function(sd){
      var side=new THREE.Mesh(new THREE.SphereGeometry(1,16,12,0,Math.PI*2,0,Math.PI*.62),hairM);
      side.position.set(sd*.026,.118,.008); side.scale.set(.058,.12,.094);
      side.rotation.z=sd*.32; head.add(side);
    });
  }else if(opt.hairStyle==="bun"){
    ball(head,hairM,0,.242,-.045,.054,.048,.054);
    var tie2=new THREE.Mesh(new THREE.TorusGeometry(.033,.01,7,12),mat(opt.packC||0xc96a8a,.8));
    tie2.position.set(0,.205,-.04); tie2.rotation.x=1.1; head.add(tie2);
  }else if(opt.hairStyle==="long"){
    /* A724 披肩长发: 背后一片垂到肩胛, 两侧发束贴脸垂下 */
    var back=new THREE.Mesh(new THREE.CapsuleGeometry(.075,.3,4,10),hairM);
    back.position.set(0,-.06,-.085); back.scale.set(1.15,1,.55);
    back.rotation.x=.1; back.castShadow=true; head.add(back);
    [-1,1].forEach(function(sd){
      var lock=new THREE.Mesh(new THREE.CapsuleGeometry(.026,.2,4,8),hairM);
      lock.position.set(sd*.082,-.04,.01); lock.rotation.z=sd*.06;
      lock.castShadow=true; head.add(lock); });
  }else if(opt.hairStyle==="twintail"){
    [-1,1].forEach(function(sd){
      var tt=new THREE.Mesh(new THREE.CapsuleGeometry(.032,.24,4,9),hairM);
      tt.position.set(sd*.105,-.05,-.03); tt.rotation.z=sd*.22;
      tt.castShadow=true; head.add(tt);
      var tie3=new THREE.Mesh(new THREE.TorusGeometry(.03,.011,7,12),
        mat(opt.packC||0xc96a8a,.8));
      tie3.position.set(sd*.088,.085,-.02); tie3.rotation.y=sd*.5; head.add(tie3); });
  }else if(opt.hairStyle==="braid"){
    /* 麻花辫: 一节一节交错垂到背后, 尾巴扎个发圈 */
    for(var bi=0;bi<6;bi++)
      ball(head,hairM,(bi%2?1:-1)*.014,.1-bi*.055,-.095-bi*.006,
        .034,.04,.034);
    var tie4=new THREE.Mesh(new THREE.TorusGeometry(.026,.01,7,12),
      mat(opt.packC||0xc96a8a,.8));
    tie4.position.set(0,-.2,-.125); tie4.rotation.x=.4; head.add(tie4);
  }else if(opt.hairStyle==="sweep"){
    /* 斜刘海: 一片刘海斜着扫过额头 */
    fringe.visible=false;
    var sw=ball(head,hairM,-.012,.155,.062,.082,.055,.05,.5);
    sw.rotation.z=.38;
  }else if(opt.hairStyle==="crop"){
    /* 栗子头: 发盖收紧, 刘海齐着眉毛一刀切 */
    hair.scale.set(.085,.112,.098); hair.position.y=.112;
    fringe.scale.set(.084,.068,.096); fringe.position.y=.158;
    fringe.rotation.x=.55;
  }else if(opt.hairStyle==="curly"){
    /* 蓬松卷发: 头顶一圈小卷团 */
    fringe.visible=false;
    for(var ci=0;ci<9;ci++){
      var ca=ci/9*6.283;
      ball(head,hairM,Math.cos(ca)*.055,.185+((ci*37)%3)*.014,
        Math.sin(ca)*.06-.005,.042,.04,.042); }
    ball(head,hairM,0,.215,-.01,.055,.045,.055);
  }
  else if(opt.hairStyle==="wolf"){
    /* A725 狼尾头: 后边一截垂到脖子, 两侧贴着鬓角 */
    var tail=new THREE.Mesh(new THREE.CapsuleGeometry(.052,.16,4,9),hairM);
    tail.position.set(0,-.045,-.092); tail.scale.set(1.25,1,.6);
    tail.rotation.x=.14; tail.castShadow=true; head.add(tail);
    [-1,1].forEach(function(sd){
      var lock2=new THREE.Mesh(new THREE.CapsuleGeometry(.02,.1,4,8),hairM);
      lock2.position.set(sd*.08,.005,.005); lock2.castShadow=true;
      head.add(lock2); });
    var sw2=ball(head,hairM,-.01,.158,.06,.08,.05,.048,.5);
    sw2.rotation.z=.3;
  }else if(opt.hairStyle==="quiff"){
    /* A725 飞机头: 前面一撮往上抓, 两侧收紧 */
    fringe.visible=false;
    hair.scale.set(.084,.112,.097); hair.position.y=.112;
    var q=ball(head,hairM,0,.195,.045,.07,.055,.075,.35);
    q.rotation.x=-.5;
    ball(head,hairM,0,.165,.075,.066,.04,.04,.5);
  }else if(opt.hairStyle==="bob"){
    /* A725 齐肩短发: 两侧与背后垂到肩膀, 贴着脸 */
    var back2=new THREE.Mesh(new THREE.CapsuleGeometry(.078,.22,4,10),hairM);
    back2.position.set(0,-.035,-.08); back2.scale.set(1.18,1,.58);
    back2.rotation.x=.08; back2.castShadow=true; head.add(back2);
    [-1,1].forEach(function(sd){
      var lock3=new THREE.Mesh(new THREE.CapsuleGeometry(.03,.17,4,8),hairM);
      lock3.position.set(sd*.084,-.03,.008); lock3.castShadow=true;
      head.add(lock3); });
  }else if(opt.hairStyle==="halfup"){
    /* A725 半扎发: 上半扎一束小马尾, 下半披在背后 */
    var back3=new THREE.Mesh(new THREE.CapsuleGeometry(.072,.26,4,10),hairM);
    back3.position.set(0,-.05,-.085); back3.scale.set(1.12,1,.55);
    back3.rotation.x=.1; back3.castShadow=true; head.add(back3);
    var pt2=new THREE.Mesh(new THREE.CapsuleGeometry(.026,.17,4,9),hairM);
    pt2.position.set(0,.045,-.112); pt2.rotation.x=.38;
    pt2.castShadow=true; head.add(pt2);
    g.userData.ponytail=pt2;
    var tie5=new THREE.Mesh(new THREE.TorusGeometry(.028,.01,7,12),
      mat(opt.packC||0xc96a8a,.8));
    tie5.position.set(0,.155,-.088); tie5.rotation.x=.55; head.add(tie5);
  }
  /* A725 帽子: 棒球帽 (帽身+帽檐) / 渔夫帽 (一圈檐), 贴头顶
     不压刘海太多, 颜色由捏人参数 capC 给 */
  if(opt.cap){
    var capM=fabricMat(opt.capC||0x1d2026,.92);
    regWet(wetTopMats,capM,opt.capC||0x1d2026,.30);
    var capTop=new THREE.Mesh(new THREE.SphereGeometry(1,
      IS_PHONE?14:18,IS_PHONE?9:12,0,Math.PI*2,0,Math.PI*.52),capM);
    capTop.position.set(0,.128,-.008); capTop.scale.set(.092,.1,.104);
    capTop.rotation.x=-.12; capTop.castShadow=true; head.add(capTop);
    if(opt.cap==="bucket"){
      var brim=new THREE.Mesh(new THREE.CylinderGeometry(.125,.135,.012,20),capM);
      brim.position.set(0,.148,-.008); brim.rotation.x=.06;
      brim.castShadow=true; head.add(brim);
      var band=new THREE.Mesh(new THREE.TorusGeometry(.09,.012,7,20),
        mat(0x2c2c30,.9));
      band.rotation.x=Math.PI/2; band.position.set(0,.152,-.008);
      band.scale.set(1,1.12,1); head.add(band);
    }else{
      var peak=new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.008,16,1,false,-.9,1.8),capM);
      peak.position.set(0,.142,.085); peak.scale.set(1.15,1,1.5);
      peak.rotation.x=.1; peak.castShadow=true; head.add(peak);
      ball(head,capM,0,.228,-.012,.016,.012,.016);   /* 帽顶扣 */
    }
  }
  if(opt.glasses){
    var gm=mat(0x22262c,.35);
    /* 镜片 (A347): 以前只有镜框, 镜片是空的——隆冬进楼起雾、
       淋雨挂雨珠都无处落。两片薄圆盘, 平时一层淡淡反光,
       雾/雨珠量驱动不透明度 (animatePerson), 一人一份材质 */
    lensM=__stdMat({color:0xdfe9f2,roughness:.15,transparent:true,
      opacity:.08,depthWrite:false});
    glassesG=new THREE.Group(); head.add(glassesG);   /* 整副进组, 跑累了往下滑 (A396) */
    [-1,1].forEach(function(sd){
      var rim=new THREE.Mesh(new THREE.TorusGeometry(.033,.0042,7,20),gm);
      rim.position.set(sd*.038,.116,.094); rim.scale.set(1.12,.92,1); glassesG.add(rim);
      var lens=new THREE.Mesh(new THREE.CircleGeometry(.031,18),lensM);
      lens.position.set(sd*.038,.116,.093); lens.scale.set(1.12,.92,1);
      lens.castShadow=false; glassesG.add(lens);
      box(.005,.005,.085,gm,sd*.079,.126,.052,glassesG);
    });
    box(.026,.005,.005,gm,0,.124,.096,glassesG);
  }
  /* 两段式手臂: 肩关节 -> 上臂 -> 肘关节 -> 前臂 -> 手 */
  function arm(sd){
    var sh=new THREE.Group(); sh.position.set(sd*.205,.515,0); torso.add(sh);
    ball(sh,jacket,0,-.015,0,.058,.062,.058);                        /* 肩头 */
    var upper=new THREE.Mesh(new THREE.CapsuleGeometry(.052,.185,4,12),tee?skin:jacket);
    upper.position.y=-.148; upper.castShadow=true; sh.add(upper);
    /* 短袖袖筒+袖口: tee 常穿, 卫衣/外套夏日换短袖时才露 (A39) */
    var sleeve=cyl(sh,jacket,0,-.07,0,.063,.066,.13);
    var cuff=new THREE.Mesh(new THREE.TorusGeometry(.064,.011,7,16),jacket);
    cuff.rotation.x=Math.PI/2; cuff.position.y=-.135; sh.add(cuff);
    sleeve.visible=cuff.visible=tee;
    var elbow=new THREE.Group(); elbow.position.y=-.30; sh.add(elbow);
    var fore=new THREE.Mesh(new THREE.CapsuleGeometry(.04,.165,4,12),tee?skin:jacket);
    fore.position.y=-.125; fore.castShadow=true; elbow.add(fore);
    if(!tee){cyl(elbow,jacket,0,-.235,0,.047,.05,.055);              /* 袖口罗纹 */
      if(detail){var ef=new THREE.Mesh(new THREE.TorusGeometry(.044,.007,6,14),jacketD);
        ef.rotation.x=Math.PI/2; ef.position.y=-.03; elbow.add(ef)}}  /* 肘弯褶皱 */
    ball(elbow,skin,0,-.305,.002,.02,.052,.04);                      /* 手掌 (掌面贴大腿) */
    /* 手背冻红 (A403): 鼻尖耳朵冻红有了, 露在外头的手不红。
       手背外侧一片红贴片, 平时隐藏, 红量驱动 (animatePerson),
       一人一份材质两只手共用 */
    if(!handCold)handCold={mat:__stdMat({color:0xc4503e,roughness:.6,
      transparent:true,opacity:0,depthWrite:false}),meshes:[]};
    var handRed=ball(elbow,handCold.mat,sd*.017,-.318,.002,.009,.044,.034);
    handRed.castShadow=false; handRed.visible=false;
    handCold.meshes.push(handRed);
    [-.027,-.009,.009,.026].forEach(function(fz,fi){                 /* 四指微弯 */
      var fl=[.052,.062,.058,.044][fi];
      var fg=new THREE.Mesh(new THREE.CapsuleGeometry(.0078,fl-.016,3,8),skin);
      fg.position.set(sd*.004,-.352-fl/2+.02,fz); fg.rotation.z=sd*.16;
      fg.castShadow=true; elbow.add(fg);
      ball(elbow,skin,sd*.002,-.352,fz,.011,.012,.011);              /* 指节 */
    });
    var th=new THREE.Mesh(new THREE.CapsuleGeometry(.0095,.038,3,8),skin);
    th.position.set(-sd*.016,-.315,.04); th.rotation.z=sd*.55; th.rotation.x=-.3;
    th.castShadow=true; elbow.add(th);                               /* 拇指 */
    sh.rotation.z=sd*.065;
    return {sh:sh,elbow:elbow,upper:upper,fore:fore,sleeve:sleeve,cuff:cuff};
  }
  /* 两段式腿: 髋关节 -> 大腿 -> 膝关节 -> 小腿 -> 运动鞋 */
  function leg(sd){
    var hip=new THREE.Group(); hip.position.set(sd*.095,-.02,0); hips.add(hip);
    var thigh=new THREE.Mesh(new THREE.CapsuleGeometry(.072,.26,4,12),pants);
    thigh.position.y=-.20; thigh.scale.z=.94; thigh.castShadow=true; hip.add(thigh);
    if(detail)box(.009,.34,.008,pantsD,0,-.2,.066,hip).castShadow=false; /* 裤线 */
    var knee=new THREE.Group(); knee.position.y=-.42; hip.add(knee);
    if(opt.flare){                                                    /* 微喇长裤 (用户穿搭) */
      var shin=cyl(knee,pants,0,-.20,0,.056,.078,.41); shin.scale.z=.9;
      ball(knee,pants,0,-.1,-.026,.048,.08,.038);
      if(detail)[-.345,-.385].forEach(function(fy){                  /* 裤脚堆叠褶 */
        var st=new THREE.Mesh(new THREE.TorusGeometry(.07,.008,6,16),pantsD);
        st.rotation.x=Math.PI/2; st.position.y=fy; st.scale.set(1,.9,1); knee.add(st)});
    }else{
      var shin2=new THREE.Mesh(new THREE.CapsuleGeometry(.052,.26,4,12),pants);
      shin2.position.y=-.20; shin2.scale.z=.92; shin2.castShadow=true; knee.add(shin2);
      ball(knee,pants,0,-.11,-.028,.05,.085,.04);                    /* 小腿肚 */
      if(detail){box(.008,.3,.007,pantsD,0,-.2,.05,knee).castShadow=false;
        var kf=new THREE.Mesh(new THREE.TorusGeometry(.054,.007,6,14),pantsD);
        kf.rotation.x=Math.PI/2; kf.position.y=-.035; kf.scale.set(1,.9,1); knee.add(kf)}
      cyl(knee,pants,0,-.385,0,.056,.058,.06,.9);                    /* 裤脚口 */
    }
    var shoe=new THREE.Group(); shoe.position.y=-.42; knee.add(shoe);
    var shoeM=mat(opt.shoe||0xe8e2d6,.68);
    regWet(wetLegMats,shoeM,opt.shoe||0xe8e2d6,.30); /* 鞋面淋湿变深 (A343) */
    ball(shoe,mat(0xf6f2ea,.55),0,-.052,.038,.054,.023,.138);        /* 鞋底 */
    ball(shoe,shoeM,0,-.018,.026,.05,.04,.118);                      /* 鞋面 */
    ball(shoe,shoeM,0,-.03,.128,.047,.03,.045);                      /* 圆鞋头 */
    box(.088,.075,.045,shoeM,0,-.012,-.072,shoe);                    /* 后跟 */
    var tongue=box(.052,.014,.085,shoeM,0,.014,.018,shoe); tongue.rotation.x=-.42; /* 鞋舌 */
    [-.012,.02,.052].forEach(function(z,i){                          /* 交叉鞋带 */
      [-1,1].forEach(function(sd2){
        var lace=box(.07,.007,.013,mat(0xf2eee2,.8),0,.02-i*.005,z+.03,shoe);
        lace.rotation.x=-.38; lace.rotation.y=sd2*.5; lace.castShadow=false;
      });
    });
    if(detail){
      var seam=new THREE.Mesh(new THREE.TorusGeometry(.047,.004,6,16,Math.PI),mat(0x9a958c,.7));
      seam.position.set(0,-.028,.098); seam.rotation.z=0; shoe.add(seam);  /* 鞋头缝线 */
      box(.104,.016,.24,mat(0xd8d2c4,.6),0,-.062,.036,shoe).castShadow=false; /* 中底条 */
    }
    box(.012,.026,.13,mat(0x22262c,.7),sd*.05,-.032,.03,shoe).castShadow=false; /* 侧条纹 */
    box(.07,.05,.014,mat(0x22262c,.7),0,-.028,-.112,shoe).castShadow=false; /* A726 鞋跟贴片 */
    return {hip:hip,knee:knee,ankle:shoe};
  }
  var aL=arm(-1), aR=arm(1), lL=leg(-1), lR=leg(1);
  var H=opt.h||(opt.pony?1.63+Math.random()*.09:1.68+Math.random()*.12);
  g.scale.setScalar(H/1.74);
  g.userData={hips:hips,torso:torso,chest:chest,head:head,
    armL:aL.sh,armR:aR.sh,elbowL:aL.elbow,elbowR:aR.elbow,
    legL:lL.hip,legR:lR.hip,kneeL:lL.knee,kneeR:lR.knee,
    ankleL:lL.ankle,ankleR:lR.ankle,
    wetTopMats:wetTopMats,wetLegMats:wetLegMats,lensM:lensM,hoodMesh:hoodMesh,
    packG:packG,packCharm:packCharm,fringe:fringe,hemMesh:hemMesh,
    drawstrings:drawstrings,glassesG:glassesG,hairMesh:hair,hairBaseY:hair.scale.y,   /* 书包颠/挂件/刘海掀/衣摆飘 (A390-A395) */
    faceCold:faceCold,faceEar:faceEar,faceFlush:faceFlush,   /* 冻红/脸红 (A399/A400) */
    faceSweat:faceSweat,handCold:handCold,   /* 汗珠/手冻红 (A403/A404) */
    sweatPatch:sweatPatch,   /* 腋下后背汗渍 (A407) */
    wetTop:0,wetLegs:0,snowAmt:0,
    /* 远景替身卡着色 (A533): 整人剔除后按本人穿搭画剪影,
       颜色与近处真人同一套, 走近换回真人不断色 */
    lookTop:opt.jacket||0x24365a,lookPants:opt.pants||0x2a3040,
    lookHair:opt.hair||0x241c18,lookSkin:opt.skin||0xe8bd96,
    lookPack:opt.pack===false?0:(opt.packC||0xa03424),lookPony:!!opt.pony,
    phase:Math.random()*7,h:H};
  /* 冬装层 (A39): 羽绒服蓬松身+下摆+立领+厚袖, 约半数人围围巾。
     颜色按原穿搭哈希定 (浅色上衣换深色羽绒, 深色沿用压暗), 同一个人
     每次进教室颜色一致。平时整层隐藏, 换季由 applyClothSeason 开关。 */
  (function(){
    var seed=Math.abs(((opt.jacket||0x24365a)^(opt.pants||0x2a3040)^((opt.pony?0x5a3c:0)))>>>0);
    var lum=(((opt.jacket||0x24365a)>>16&255)*.3+((opt.jacket||0x24365a)>>8&255)*.59+((opt.jacket||0x24365a)&255)*.11)/255;
    var coatPal=[0x2c3138,0x24365a,0x6e2434,0x1e4a44,0x5a4632,0x3a3e4a,0x7a3a30,0x2e4a5e];
    var coatC=lum>.52?coatPal[seed%coatPal.length]:shade(opt.jacket||0x24365a,.8);
    var coatM=fabricMat(coatC,.96), coatD=fabricMat(shade(coatC,.72),.97);
    var scarfPal=[0xa03424,0xd8c9a8,0x35486e,0x8a5a6e,0x3c5a3c,0xc96a2e,0xe8e2d2];
    var scarfC=scarfPal[(seed>>3)%scarfPal.length];
    var scarfM=fabricMat(scarfC,.98);
    regWet(wetTopMats,coatM,coatC,.26);      /* 羽绒面料疏水, 深得少 (A343) */
    regWet(wetTopMats,coatD,shade(coatC,.72),.22);
    regWet(wetTopMats,scarfM,scarfC,.38);    /* 毛线围巾吸水, 深得多 */
    var coatParts=[], scarfParts=[];
    coatParts.push(ball(torso,coatM,0,.30,0,.205,.305,.128));        /* 蓬松衣身 */
    coatParts.push(cyl(torso,coatM,0,.075,0,.185,.20,.20,.66));      /* 下摆 */
    var collar2=new THREE.Mesh(new THREE.TorusGeometry(.088,.030,8,20),coatM);
    collar2.rotation.x=Math.PI/2; collar2.position.y=.562; collar2.scale.set(1,.78,1);
    collar2.castShadow=true; torso.add(collar2); coatParts.push(collar2); /* 立领 */
    coatParts.push(box(.014,.42,.01,coatD,0,.30,.127,torso));        /* 拉链线 */
    [-1,1].forEach(function(sd){
      var pk2=box(.09,.025,.012,coatD,sd*.11,.13,.113,torso); pk2.rotation.z=-sd*.3;
      coatParts.push(pk2);                                           /* 斜插兜 */
    });
    [aL,aR].forEach(function(a){                                     /* 厚袖跟着关节走 */
      var su=new THREE.Mesh(new THREE.CapsuleGeometry(.070,.17,4,12),coatM);
      su.position.y=-.15; su.castShadow=true; a.sh.add(su); coatParts.push(su);
      var sf=new THREE.Mesh(new THREE.CapsuleGeometry(.058,.16,4,12),coatM);
      sf.position.y=-.13; sf.castShadow=true; a.elbow.add(sf); coatParts.push(sf);
      var cf=new THREE.Mesh(new THREE.TorusGeometry(.052,.012,7,16),coatD);
      cf.rotation.x=Math.PI/2; cf.position.y=-.245; a.elbow.add(cf); coatParts.push(cf);
    });
    var scarf=new THREE.Mesh(new THREE.TorusGeometry(.084,.027,8,20),scarfM);
    scarf.rotation.x=Math.PI/2; scarf.position.y=.580; scarf.scale.set(1,.8,1);
    scarf.castShadow=true; torso.add(scarf); scarfParts.push(scarf);
    var tail=box(.095,.26,.028,scarfM,.055,.405,.122,torso);
    tail.rotation.x=.06; tail.rotation.z=-.08; scarfParts.push(tail); /* 围巾垂尾 */
    /* 围巾哈气结霜 (A385): 嘴下那一圈毛线冷天结白霜, 平时
       隐藏, 结霜量驱动浓淡缩放 (updatePerson), 不进 scarfParts
       免得换季开关把它误开回来 */
    var frostM=__stdMat({color:0xf0f6fc,roughness:.95,transparent:true,opacity:0});
    var scarfFrost=ball(torso,frostM,0,.578,.080,.052,.021,.020);
    scarfFrost.castShadow=false; scarfFrost.visible=false;
    g.userData.scarfFrost=scarfFrost;
    g.userData.coatParts=coatParts; g.userData.scarfParts=scarfParts;
    g.userData.hasScarf=(seed%10)<5;
    g.userData.summerHide=summerHide;
    g.userData.armParts=[aL,aR];
    g.userData.skinMat=skin; g.userData.jacketMat=jacket;
    g.userData.kind=tee?"tee":opt.kind;
    coatParts.forEach(function(m){m.visible=false});
    scarfParts.forEach(function(m){m.visible=false});
    window.__clothPeople.push(g);
    applyClothSeason(g,window.__clothSeason);
  })();
  /* 手机道具: 平时收起, 站着看手机的待机动作时才出现在右手里 */
  var phone=new THREE.Group();
  var phBody=new THREE.Mesh(new THREE.BoxGeometry(.072,.145,.011),mat(0x1d2126,.45));
  phone.add(phBody);
  var phScr=new THREE.Mesh(new THREE.PlaneGeometry(.063,.134),
    new THREE.MeshBasicMaterial({color:0xaec6d8}));
  phScr.position.z=.0065; phone.add(phScr);
  phone.position.set(0,-.355,.05); phone.rotation.x=-.85; phone.visible=false;
  aR.elbow.add(phone); g.userData.phone=phone;
  /* 左手手机 (A373): 右手举伞时左手看手机, 同一部手机不能
     两只手共用一个网格, 左肘再挂一部平时收起的 */
  var phoneL=phone.clone(); phoneL.visible=false;
  aL.elbow.add(phoneL); g.userData.phoneL=phoneL;
  /* 哈气白雾: 平时收起, 雪天站着搓手时在嘴前一团团冒 (见待机动作 warm) */
  if(!window.__breathTex)window.__breathTex=canvasTex(64,64,function(c){
    var gr=c.createRadialGradient(32,32,2,32,32,30);
    gr.addColorStop(0,"rgba(240,246,252,.85)");gr.addColorStop(1,"rgba(240,246,252,0)");
    c.fillStyle=gr;c.fillRect(0,0,64,64)});
  var breath=new THREE.Sprite(new THREE.SpriteMaterial({map:window.__breathTex,
    transparent:true,opacity:0,depthWrite:false}));
  breath.position.set(0,.015,.17); breath.scale.set(.12,.09,1); breath.visible=false;
  head.add(breath); g.userData.breath=breath;
  /* 雨伞道具: 平时收起, 下雨在室外才撑开 (约七成同学带了伞, 没带的小跑躲雨,
     见 updateNPCs); 举伞时右臂固定握柄、左臂照常摆, 待机动作先收一收。
     主角不撑 (第三人称伞面挡镜头), 巡逻老师手电手不撑 (noUmb)。 */
  var umb=new THREE.Group();
  var umbC=[0x24365a,0x6e2434,0x1e4a44,0x22262c,0x7a5a2e,0x4a3a5e][Math.floor(Math.random()*6)];
  var canopy=new THREE.Mesh(new THREE.ConeGeometry(.54,.21,10,1,true),
    __stdMat({color:umbC,roughness:.72,side:THREE.DoubleSide,flatShading:true}));
  canopy.position.y=.72; canopy.castShadow=true; umb.add(canopy);   /* 十片伞面, 平面着色出骨架感 */
  /* 伞顶积雪 (A360): 雪盖贴在伞面顶上, 跟伞面同开同收;
     平时隐藏不占绘制, 材质同肩头雪盖共用一份 */
  if(!window.__snowCapMat)window.__snowCapMat=__stdMat({color:0xf4f8fc,roughness:.95});
  var canopySnow=new THREE.Mesh(new THREE.ConeGeometry(.505,.20,10,1,true),
    window.__snowCapMat);
  canopySnow.position.y=.014; canopySnow.castShadow=false;
  canopySnow.visible=false; canopy.add(canopySnow);
  var shaft=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.84,7),mat(0x3a4048,.4));
  shaft.position.y=.34; umb.add(shaft);
  var tip=new THREE.Mesh(new THREE.CylinderGeometry(.004,.009,.09,6),mat(0x3a4048,.4));
  tip.position.y=.87; umb.add(tip);
  var hook=new THREE.Mesh(new THREE.TorusGeometry(.045,.010,6,12,Math.PI),mat(0x22262c,.5));
  hook.position.set(.045,-.10,0); hook.rotation.z=Math.PI; umb.add(hook);   /* 弯钩伞柄 */
  umb.position.set(0,-.34,.03); umb.rotation.x=.98; umb.visible=false;
  /* 抵消举伞时上臂+前臂的 -1.24rad, 伞杆净后倾约 .26rad, 伞面罩回头顶 */
  aR.elbow.add(umb);
  g.userData.umbrella=umb; g.userData.canopy=canopy;
  g.userData.canopySnowMesh=canopySnow; g.userData.canopySnow=0; /* 伞顶积雪 (A360) */
  g.userData.canopyC=umbC; g.userData.canopyWet=0; /* 伞面挂水变深 (A348) */
  g.userData.hasUmb=opt.umb!=null?opt.umb:Math.random()<.68;
  /* 雪天撑不撑伞 (A359): 带伞的约半数雪天也撑, 其余拍拍就走 */
  g.userData.umbSnow=g.userData.hasUmb&&Math.random()<.48;
  g.userData.umbAmt=0;
  /* 肩头头顶积雪 (A344): 雪里走一会儿肩上头上落一层白, 进屋
     慢慢化、雨一冲就没。扁球雪盖, 积雪量驱动缩放, 平时隐藏
     不占绘制; 材质全校共用一份。书包顶同理 (A352): 肩头头顶
     都白了, 背后书包顶以前光秃秃, 雪像绕开书包下 */
  if(!window.__snowCapMat)window.__snowCapMat=__stdMat({color:0xf4f8fc,roughness:.95});
  var snowCapHead=ball(head,window.__snowCapMat,0,.212,-.008,.072,.026,.082);
  var snowCapSh=ball(torso,window.__snowCapMat,0,.595,-.006,.16,.032,.09);
  snowCapHead.castShadow=snowCapSh.castShadow=false;
  snowCapHead.visible=snowCapSh.visible=false;
  g.userData.snowCaps=[[snowCapHead,.072,.026,.082],[snowCapSh,.16,.032,.09]];
  if(hasPack){
    /* 雪盖进包身组 (A390): 书包颠时雪跟着包走, 不悬在半空 */
    var snowCapPack=ball(packG||torso,window.__snowCapMat,0,
      packG?.012:.512,-.178,.125,.026,.068);
    snowCapPack.castShadow=false; snowCapPack.visible=false;
    g.userData.snowCaps.push([snowCapPack,.125,.026,.068]);
  }
  /* 围巾顶积雪 (A357): 肩头头顶书包顶都白了, 隆冬围着围巾的
     人脖子一圈毛线顶光秃秃。雪盖同积雪量一把尺, 只在围巾
     真围着时露 (换季收起围巾它跟着收, 第五位标 scarf) */
  var snowCapScarf=ball(torso,window.__snowCapMat,0,.605,0,.088,.018,.070);
  snowCapScarf.castShadow=false; snowCapScarf.visible=false;
  g.userData.snowCaps.push([snowCapScarf,.088,.018,.070,"scarf"]);
  /* 小件标记 (A163): 一人约 60 个部件, 耳朵/手指/鞋带/刘海发束这类
     半径 9cm 以下的小件在 30m 外不到两个像素, 却每人占约 30 个
     draw。打标后 __zoneLOD 按距离整组开关 (近了回来, 6m 迟滞)。
     显隐有人管的部件不打标: 冬装/围巾/夏日收起件/袖筒袖口 (换季管)、
     手机/哈气/雨伞 (道具管)、刘海 (发型管), 免得远近切换把它们
     误开回来。脚下接触影是透明片, 远处一并收掉省透明排序。 */
  contact.userData.small=1;
  (function(){
    var keep=new Set();
    (g.userData.coatParts||[]).forEach(function(m){keep.add(m)});
    (g.userData.scarfParts||[]).forEach(function(m){keep.add(m)});
    (g.userData.summerHide||[]).forEach(function(m){keep.add(m)});
    (g.userData.armParts||[]).forEach(function(a){keep.add(a.sleeve);keep.add(a.cuff)});
    keep.add(fringe);
    (g.userData.snowCaps||[]).forEach(function(c){keep.add(c[0])}); /* 雪盖显隐归积雪量管 (A344) */
    if(g.userData.scarfFrost)keep.add(g.userData.scarfFrost); /* 结霜显隐归结霜量管 (A385) */
    [g.userData.faceCold,g.userData.faceEar,g.userData.faceFlush,
     g.userData.faceSweat,g.userData.handCold,g.userData.sweatPatch]
      .forEach(function(f){if(f)f.meshes.forEach(function(m){keep.add(m)})}); /* 脸红/汗珠/手红/汗渍显隐归量管 (A399/A400/A403/A404/A407) */
    [phone,phoneL,umb].forEach(function(p){p.traverse(function(m){keep.add(m)})});
    g.traverse(function(m){
      if(!m.isMesh||keep.has(m)||m.userData.small)return;
      if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();
      var r=m.geometry.boundingSphere.radius*
        Math.max(Math.abs(m.scale.x),Math.abs(m.scale.y),Math.abs(m.scale.z));
      if(r<.09)m.userData.small=1;
    });
  })();
  scene.add(g); return g;
}
/*__poseScratchStart*/
/* 姿势 scratch 复用 (A172): 以前 animatePerson 每人每帧新建 W/I 两个
   姿势对象 (各 25 个字段), 跳跃时还把整张六套姿势表 (9 套×3 帧×12 数)
   的嵌套数组重建一遍——近处几个同学+主角每帧几百个小对象喂 GC,
   手机上 GC 一顿就是一卡。姿势表提为常量, W/I 改模块 scratch 逐字段
   覆盖 (调用是顺序的、不重入, 一份够用), 数值与旧版逐项一致。 */
  var __jumpPoseTable={ /* [髋L,髋R,膝L,膝R,臂L,臂R,肘L,肘R,臂展L,臂展R,躯干前倾,髋高] */
    stand:[[ -.25, .18, .45, .30, -2.65,-2.65, -.25,-.25, -.18, .18, -.06, .97],
           [ -.85,-.45, 1.15, .75,  -.55, -.55, -.45,-.45, -.95, .95,  .10, .93],
           [ -.45, .30,  .55, .35,  -.85, -.85, -.35,-.35, -.70, .70,  .16, .92]],
    stand1:[[ -.15, .22, .35, .28, -2.75,-2.60, -.20,-.30, -.22, .20, -.08, .97],
           [-1.18,-1.02, 1.92,1.74,  -.28, -.28, -.55,-.55, -.58, .58,  .20, .90],
           [ -.38, .12,  .50, .40,  -.85, -.80, -.38,-.38, -.76, .76,  .18, .92]],
    run:  [[-1.05, .72, 1.45, .18, -2.35,  .85, -.55,-.35, -.25, .20,  .14, .96],
           [ -.55,-.15,  .85, .95, -1.15, -.65, -.70,-.60, -.55, .55,  .18, .94],
           [ -.75, .45,  .45, .70,  -.45, -1.05, -.50,-.55, -.65, .65,  .22, .92]],
    run1: [[-1.00, .62, 1.32, .24, -2.52,-2.28, -.42,-.42, -.30, .28,  .12, .96],
           [ -.70,-.30,  .92,1.02,  -.92, -.88, -.62,-.62, -.72, .72,  .17, .93],
           [ -.80, .38,  .46, .66, -1.02, -.94, -.46,-.46, -.68, .68,  .21, .92]],
    run2: [[-1.02, .58, 1.38, .22, -1.55,-1.30, -.85,-.95, -.34, .34,  .16, .96],
           [-1.28,-1.05, 1.95,1.70,  -.72, -.66, -.60,-.58, -.62, .62,  .24, .91],
           [ -.82, .30,  .42, .62, -1.18,-1.05, -.50,-.52, -.66, .66,  .26, .92]],
    run3: [[-1.08, .66, 1.42, .20,   .72,  .58, -.38,-.34, -.30, .30,  .18, .96],
           [ -.78,-.42, 1.10, 1.05,  -.35, -.42, -.72,-.68, -.78, .78,  .22, .93],
           [ -.70, .48,  .48, .72,  -.95, -.88, -.48,-.50, -.70, .70,  .24, .92]],
    sprint:[[-1.25, .95, 1.55, .12, -2.55, 1.05, -.45,-.30, -.20, .16,  .24, .97],
           [ -.95,-.35, 1.05, 1.15, -1.45, -.85, -.60,-.55, -.45, .45,  .28, .95],
           [-1.00, .55,  .35, .85,  -.55, -1.35, -.45,-.50, -.60, .60,  .32, .92]],
    sprint1:[[-1.18, .88, 1.48, .16, -1.85,-1.65, -.70,-.78, -.28, .26,  .22, .97],
           [-1.22,-.62, 1.55, 1.28,  -.88, -.80, -.66,-.62, -.58, .58,  .30, .93],
           [-1.02, .42,  .38, .80, -1.25,-1.12, -.50,-.54, -.64, .64,  .34, .92]],
    fall: [[ -.30, .25, .40, .45,  -.70, -.70, -.40,-.40, -1.05,1.05,  .05, .94],
           [ -.45, .35, .60, .55,  -.95, -.95, -.50,-.50, -1.15,1.15,  .10, .93],
           [ -.55, .40, .50, .45,  -1.15,-1.15, -.45,-.45, -.95, .95,  .18, .92]]
  };
var __poseW={},__poseI={},__jumpPoseArr=new Array(12);
function __lerpRf(a,b,rf){return a+(b-a)*rf}
function __apJoint(obj,prop,v,k){obj.rotation[prop]+=(v-obj.rotation[prop])*k}
function __blendPose(k,sm,w,kFast,kSlow){
  var t=__poseI[k]+(__poseW[k]-__poseI[k])*w;
  if(sm[k]==null){sm[k]=t;return t}
  var rate=(k.indexOf("tor")===0||k.indexOf("head")===0||k==="chest")?kSlow:kFast;
  sm[k]+=(t-sm[k])*rate;
  return sm[k];
}
/* 淋雨打断的待机套 (A483): 旧版每人每帧拿 ia.kind 跟
   78 个字符串逐个比对 (animatePerson 热路径, 24 名同学
   60 帧叠起来是固定开销), 改集合一次查找, 名单逐项不变。 */
var __rainIdleStop=new Set(["phone","stretch","fan","sweat","warm","blow","yawn","rub","doze","sneeze","lace","collar","visor","watch","strap","tiptoe","pat","neck","scratch","legshake","kick","twist","shrug","gaze","wave","pace","swing","squat","hairtie","sole","behind","earbud","ankle","wrist","chin","calf","push","selfie","lookback","zip","dust","sigh","shoulder","hop","cuff","facerub","thigh","backbend","palmstretch","toescuff","heelrock","knuckle","crossleg","nailpick","balance","noserub","armstretch","backscratch","handflick","blowfringe","sidebend","legswing","temple","quad","belly","fingertap","waistband","browpinch","fingercount","earpick","neckrub","shoeshake","rollsleeve","lunge","kneehug","armcircles","highknee","handclap"]);
function animatePerson(g,speed,dt,airborne){
  var u=g.userData;
  if(!airborne&&typeof player!=="undefined"&&g!==player&&mode!=="menu"&&
     Math.hypot(g.position.x-player.position.x,g.position.z-player.position.z)>150){
    if(u.breath)u.breath.visible=false;
    return;   /* 分区降细节: 150m 外只移动不算步态, 近了自动恢复 */
  }
  if(airborne){
    /* 跳跃分套分阶段 (2026-12-23 用户反馈生硬, 本轮再细化): 原地伸展跳/原地收腿跳/
       跑跳单脚起跳/跑跳双臂上摆/冲刺跨跳/走空跌落六套, 每套上升-顶点-下落三帧,
       按 velY 在三帧间连续插值 (旧版下落段插值方向反了, 过顶点会 snap 一下, 已修),
       关节平滑逼近目标不瞬切。蓄力下蹲与落地缓冲在 tick 里按套别叠加。 */
    var ja=(typeof jumpAnim!=="undefined")?jumpAnim:{kind:"stand"};
    if(typeof flying!=="undefined"&&flying)ja={kind:"fall"};
    var vy=(typeof velY!=="undefined")?velY:0;
    /* variant 0 是无后缀的基础套 (run/sprint/stand), 1..3 带数字后缀 */
    var _key=(ja.variant===0||ja.variant==null)?ja.kind:ja.kind+ja.variant;
    var P=__jumpPoseTable[_key]||__jumpPoseTable.stand;
    /* velY 连续插值: +3.6 以上纯上升帧, 0 纯顶点帧, -3.8 以下纯下落帧, 中间 smoothstep */
    var _a,_b,_f;
    if(vy>=0){_a=P[0];_b=P[1];_f=1-Math.min(1,vy/3.6)}
    else{_a=P[1];_b=P[2];_f=Math.min(1,-vy/3.8)}
    _f=_f*_f*(3-2*_f);
    /* 镜像: 同一套动作左右互换 (起跳腿/举手侧跟着换), 跑跳不再每次同一只手上举。
       套别由 startJump 抽签袋轮换 (跑跳4套/冲刺2套/原地2套), 镜像再翻一倍。 */
    var _mir=!!ja.mirror;
    var _jp=__jumpPoseArr;   /* 12 个关节目标算进 scratch, 不建闭包 (A172) */
    for(var _ji=0;_ji<12;_ji++){
      var _jj=(_mir&&_ji<10)?(_ji^1):_ji;
      var _jv=_a[_jj]+(_b[_jj]-_a[_jj])*_f;
      _jp[_ji]=(_mir&&_ji>=8&&_ji<10)?-_jv:_jv;
    }
    var k=1-Math.exp(-dt*11);   /* 关节角速度封顶, 摆臂不瞬移也不拖泥带水 */
    __apJoint(u.legL,"x",_jp[0],k); __apJoint(u.legR,"x",_jp[1],k);
    __apJoint(u.legL,"z",0,k); __apJoint(u.legR,"z",0,k);   /* 横移起跳空中收回侧步 */
    __apJoint(u.kneeL,"x",_jp[2],k); __apJoint(u.kneeR,"x",_jp[3],k);
    __apJoint(u.armL,"x",_jp[4],k); __apJoint(u.armR,"x",_jp[5],k);
    __apJoint(u.elbowL,"x",_jp[6],k); __apJoint(u.elbowR,"x",_jp[7],k);
    __apJoint(u.armL,"z",_jp[8],k); __apJoint(u.armR,"z",_jp[9],k);
    /* 走空跌落久了手臂划圈找平衡 (真人从台边掉下去就是这样), 短落不划 */
    if(ja.kind==="fall"&&(ja.airT||0)>.32){
      var _w=Math.min(1,((ja.airT||0)-.32)/.25), _wt=(ja.airT||0)*9.5;
      u.armL.rotation.x+=(-1.15+Math.sin(_wt)*1.05-u.armL.rotation.x)*_w*.55;
      u.armR.rotation.x+=(-1.15+Math.sin(_wt+Math.PI)*1.05-u.armR.rotation.x)*_w*.55;
    }
    var _vc=Math.max(-4,Math.min(4,vy));
    if(u.ankleL){__apJoint(u.ankleL,"x",.375+_vc*.056,k); __apJoint(u.ankleR,"x",.40+_vc*.056,k)}  /* 上升绷脚尖, 下落放平迎地 */
    if(u.torso){__apJoint(u.torso,"x",_jp[10],k);
      __apJoint(u.torso,"y",(ja.kind==="sprint"?.13:ja.kind==="run"?.07:0)*(_mir?-1:1),k); __apJoint(u.torso,"z",0,k)}
    __apJoint(u.hips,"x",_jp[10]*.55,k); __apJoint(u.hips,"y",0,k); __apJoint(u.hips,"z",0,k);
    u.hips.position.y+=(_jp[11]-u.hips.position.y)*k;
    if(u.head){__apJoint(u.head,"x",.085-_vc*.034,k); __apJoint(u.head,"y",0,k)}   /* 上升抬头, 下落低头看落点 */
    /* 把空中姿势记进地面平滑器, 落地时从空中姿势连续收回走跑, 不 snap */
    if(u._sm){var _s=u._sm;
      _s.legLx=u.legL.rotation.x;_s.legRx=u.legR.rotation.x;
      _s.legLz=u.legL.rotation.z;_s.legRz=u.legR.rotation.z;
      _s.kneeLx=u.kneeL.rotation.x;_s.kneeRx=u.kneeR.rotation.x;
      _s.armLx=u.armL.rotation.x;_s.armRx=u.armR.rotation.x;
      _s.armLz=u.armL.rotation.z;_s.armRz=u.armR.rotation.z;
      _s.elbLx=u.elbowL.rotation.x;_s.elbRx=u.elbowR.rotation.x;
      _s.hipsY=u.hips.position.y;_s.hipsX=u.hips.position.x;
      _s.hipsRx=u.hips.rotation.x;_s.hipsRy=u.hips.rotation.y;_s.hipsRz=u.hips.rotation.z;
      if(u.torso){_s.torRx=u.torso.rotation.x;_s.torRy=u.torso.rotation.y;_s.torRz=u.torso.rotation.z}
      _s.headRx=u.head.rotation.x;_s.headRy=u.head.rotation.y;_s.headRz=u.head.rotation.z;
    }
    return;
  }
  /* 走跑融合 + 方向步态 (2026-12-23 继续做): 站立/走/跑按实测速度连续混合,
     起步停步走转跑都不硬切关节; 移动方向相对朝向分解——前进正常迈步、
     倒退反向迈步、横移侧步 (举望远镜挪步、第三人称转身弧线中都用得上,
     NPC 不设 wantDir 默认纯前进)。旧版 speed>.15 与 run>4 两道硬开关已去掉,
     站立衰减也不再跟帧率挂钩。 */
  if(u.moveW==null){u.moveW=0;u.idlePhase=Math.random()*7;u.dirF=1;u.dirS=0}
  var _mwT=Math.max(0,Math.min(1,(speed-.06)/.85)); _mwT=_mwT*_mwT*(3-2*_mwT);
  u.moveW+=(_mwT-u.moveW)*(1-Math.exp(-dt*7));
  var _wf=u.wantDirF==null?1:u.wantDirF, _ws=u.wantDirS||0;
  if(speed<.25){_wf=1;_ws=0}                    /* 停下方向回正, 下次起步不带旧侧步 */
  var _dk=1-Math.exp(-dt*6);
  u.dirF+=(_wf-u.dirF)*_dk; u.dirS+=(_ws-u.dirS)*_dk;
  var rf=Math.max(0,Math.min(1,(speed-3.1)/2.4)); rf=rf*rf*(3-2*rf);  /* 走->跑连续过渡 */
  u.idlePhase+=dt*1.6;
  var ip=u.idlePhase, stepLen=.6+Math.min(speed,7)*.095;
  if(speed>.03)u.phase+=dt*speed*Math.PI/stepLen;
  var s=Math.sin(u.phase), c=Math.cos(u.phase), amp=Math.min(.82,stepLen*.58);
  var dF=u.dirF, dS=u.dirS, aF=Math.abs(dF), aS=Math.abs(dS);
  var swing=amp*dF;                             /* 倒退时摆动自然反相 */
  var W=__poseW;   /* scratch 复用逐字段覆盖 (A172) */
  W.legLx=(s+.12*Math.sin(2*u.phase))*swing;
  W.legRx=(-s+.12*Math.sin(2*u.phase+Math.PI))*swing;
  W.legLz=-dS*(.02+.24*s)-aS*.04;
  W.legRz=-dS*(.02-.24*s)+aS*.04;
  W.kneeLx=.06+(Math.max(0,-c)*amp*__lerpRf(1.2,1.8,rf)+Math.max(0,s)*.06)*Math.max(aF,aS*.55);
  W.kneeRx=.06+(Math.max(0,c)*amp*__lerpRf(1.2,1.8,rf)+Math.max(0,-s)*.06)*Math.max(aF,aS*.55);
  W.ankLx=(-.18*Math.max(0,c)+.55*Math.max(0,-c)*__lerpRf(1,1.25,rf))*aF;
  W.ankRx=(-.18*Math.max(0,-c)+.55*Math.max(0,c)*__lerpRf(1,1.25,rf))*aF;
  W.armLx=-s*swing*.98; /* A513 摆臂加大 */
  W.armRx=s*swing*.98;
  W.armLz=-.11-Math.max(0,-s)*.04-aS*.13;
  W.armRz=.11+Math.max(0,s)*.04+aS*.13;
  W.elbLx=-__lerpRf(.42,1.02,rf)-Math.max(0,s)*amp*.5*aF;
  W.elbRx=-__lerpRf(.42,1.02,rf)-Math.max(0,-s)*amp*.5*aF;
  W.hipsY=.915+Math.abs(c)*__lerpRf(.032,.075,rf);
  W.hipsX=-dS*.03*s;
  W.hipsRx=__lerpRf(.04,.13,rf)*Math.max(dF,-.35);
  W.hipsRy=s*.07*aF;
  W.hipsRz=c*__lerpRf(.078,.055,rf)+dS*.04;
  W.torRx=__lerpRf(.015,.1,rf)*Math.max(dF,-.3);
  W.torRy=-s*.15*aF; /* A513 躯干扭转 */
  W.torRz=-c*.035+dS*.08;
  W.headRx=__lerpRf(-.01,.06,rf);
  W.headRy=s*.04*aF;
  W.headRz=-c*.02;
  W.chest=1;
  W.ankLx-=W.kneeLx*.32; W.ankRx-=W.kneeRx*.32; /* 脚掌滚动跟膝走 */
  var I=__poseI;   /* scratch 复用逐字段覆盖 (A172) */
  /* A513 待机去僵尸: 一脚稍前一脚稍后、膝微弯、手臂离身微弯
     左右不同相微晃、呼吸带躯干起伏、重心左右慢慢倒 */
  I.legLx=.035+Math.sin(ip*.45)*.012;
  I.legRx=-.028-Math.sin(ip*.45)*.012;
  I.legLz=-.032;
  I.legRz=.032;
  I.kneeLx=.075;
  I.kneeRx=.048;
  I.ankLx=-.025;
  I.ankRx=-.015;
  I.armLx=Math.sin(ip*.62)*.075;
  I.armRx=Math.sin(ip*.62+2.6)*.075;
  I.armLz=-.175+Math.sin(ip*1.15)*.022;
  I.armRz=.175-Math.sin(ip*1.15)*.022;
  I.elbLx=-.36+Math.sin(ip*.62)*.05;
  I.elbRx=-.29+Math.sin(ip*.62+2.6)*.05;
  I.hipsY=.918+Math.sin(ip*1.15)*.009;
  I.hipsX=Math.sin(ip*.45)*.022;
  I.hipsRx=.012;
  I.hipsRy=Math.sin(ip*.45)*.025;
  I.hipsRz=Math.sin(ip*.45)*.032;
  I.torRx=.022+Math.sin(ip*1.15)*.02;
  I.torRy=Math.sin(ip*.45)*-.04;
  I.torRz=Math.sin(ip*.45)*-.022;
  I.headRx=Math.sin(ip*.5)*.055;
  I.headRy=Math.sin(ip*.37)*.22+Math.sin(ip*.91)*.05;
  I.headRz=Math.sin(ip*.45)*-.025;
  I.chest=1+Math.sin(ip*1.15)*.03;
  /* 雨伞开合 (A305): 按每个人自己的位置——下雨+带了伞+不是室内人+
     头顶没遮蔽才撑, 约半秒展开/收起; 走进连廊/雨棚/车棚/牌坊底下
     收伞, 出来再撑。主角与手电手不撑。以前只看玩家在不在室内,
     教室里的人也撑伞、玩家进楼室外伞全收。 */
  var _umbRain=(typeof weather!=="undefined"&&weather==="rain");
  var _umbSnowy=(typeof snow!=="undefined"&&snow);
  /* 雪天撑伞 (A359): 带伞且愿意挡雪的人下雪也撑, 进棚照样收 */
  var _umbUnder=(_umbRain||_umbSnowy)&&typeof shelters!=="undefined"&&
    groundUnderShelter(g.position.y,
      shelterTopAt(g.position.x,g.position.z,shelters));
  var _umbWant=(typeof player!=="undefined"&&g!==player)?
    umbrellaWant(_umbRain,u.hasUmb,u.noUmb,u.indoorPerson,_umbUnder,
      _umbSnowy&&u.umbSnow):0;
  u.umbAmt+=(_umbWant-u.umbAmt)*(1-Math.exp(-dt*5));
  if(u.umbrella){
    /* 伞顶积雪三段 (A360/A361/A365): 雪里撑开慢慢积, 进棚收伞
       抖掉大半; 积得太厚还撑着就抬手抖几下 (A365), 不等收伞。
       三段损失分开记, 供残雪化湿伞面算账 (A363) */
    var _canExposed=_umbSnowy&&u.umbAmt>.6&&!_umbUnder;
    var _canPrev=u.canopySnow||0,_canStep=_canPrev,_canClose=_canPrev,
        _canAfterClose=_canPrev;
    if(typeof canopySnowStep==="function"){
      _canStep=canopySnowStep(_canPrev,_canExposed,_umbRain,dt);
      _canClose=_canStep;
      if(typeof canopySnowShake==="function"){
        var _csh=canopySnowShake(u._canopySnowArm||0,u.umbAmt,_canStep);
        _canClose=_csh[0]; u._canopySnowArm=_csh[1];
        if(_csh[2]&&typeof wetPrints!=="undefined"&&
           typeof player!=="undefined"&&g!==player&&
           Math.hypot(g.position.x-player.position.x,
             g.position.z-player.position.z)<55)
          wetPrints.add(g.position.x+Math.sin(g.rotation.y)*.38,
            g.position.z+Math.cos(g.rotation.y)*.38,
            g.rotation.y,0,2.6,g.position.y,.8,1.3);
      }
      _canAfterClose=_canClose;
      u._canopyShakeCd=Math.max(0,(u._canopyShakeCd||0)-dt);
      if(!(u._canopyShakeT>0)&&typeof canopyHeavyShakeWant==="function"&&
          canopyHeavyShakeWant(_canClose,u.umbAmt,_canExposed,
            u._canopyShakeCd)){
        u._canopyShakeT=.65; u._canopyShakePhase=0;
        u._canopyShakeCd=18+Math.random()*8;
        /* 抖下来的雪团落在伞沿下 (A367): 以前伞上白少一截,
           地上什么都没有。沿伞边三处落一小摊, 55 米外不占池 */
        if(typeof canopyHeavyShakePatch==="function"&&
           typeof wetPrints!=="undefined"&&
           typeof player!=="undefined"&&g!==player&&
           Math.hypot(g.position.x-player.position.x,
             g.position.z-player.position.z)<55){
          var _hp=canopyHeavyShakePatch(_canClose);
          if(_hp[0]>0)for(var _hpi=-1;_hpi<=1;_hpi++){
            var _ha=g.rotation.y+_hpi*.95+(Math.random()-.5)*.35;
            wetPrints.add(g.position.x+Math.sin(_ha)*.52,
              g.position.z+Math.cos(_ha)*.52,
              g.rotation.y,0,_hp[1],g.position.y,_hp[0],1.15);
          }
        }
      }
      if(u._canopyShakeT>0){
        u._canopyShakeT-=dt;
        u._canopyShakePhase=(u._canopyShakePhase||0)+dt*16;
        if(typeof canopyHeavyShakeStep==="function")
          _canClose=canopyHeavyShakeStep(_canClose,dt);
      }
      u.canopySnow=_canClose;
    }
    var _canShakeAmt=u._canopyShakeT>0?
      Math.sin(Math.min(1,Math.max(0,u._canopyShakeT/.65))*Math.PI):0;
    u._canopyShakeAmt=_canShakeAmt;
    /* 举伞手酸换握 (A386): 伞撑满久了右手垂一下换个握法,
       不是一直一个姿势纹丝不动; 抖伞顶雪时不叠 */
    u._umbHoldT=u.umbAmt>.6?(u._umbHoldT||0)+dt:0;
    u._regripCd=Math.max(0,(u._regripCd||0)-dt);
    if(!(u._regripT>0)&&typeof umbrellaRegripWant==="function"&&
       umbrellaRegripWant(u._umbHoldT,u.umbAmt,u._regripCd,
         u._canopyShakeT>0)){
      u._regripT=.55; u._regripCd=26+Math.random()*18;
    }
    if(u._regripT>0)u._regripT-=dt;
    u._regripAmt=u._regripT>0?
      Math.sin(Math.min(1,Math.max(0,1-u._regripT/.55))*Math.PI):0;
    u._canopyLoad=(u.canopySnow||0)*u.umbAmt;
    u.umbrella.visible=u.umbAmt>.03;
    if(u.umbrella.visible){
      var _us=.12+.88*u.umbAmt;                 /* 伞面从收拢展开, 不是凭空出现 */
      var _sag=typeof canopySag==="function"?
        canopySag(u.canopySnow,u.umbAmt):[1,0];
      u.canopy.scale.set(_us,(.55+.45*u.umbAmt)*_sag[0],_us);
      /* 雪重伞面下沉后倾+抖雪时伞跟着颤 (A365), 平时手持微晃;
         阵风晃伞 (A387): 下雨风最劲伞面以前纹丝不动, 现在
         吃全校风场 __windNow, 相位按 idlePhase 各人错开 */
      var _umbWob=typeof umbrellaWindWobble==="function"?
        umbrellaWindWobble(window.__windNow,u.umbAmt):0;
      u.umbrella.rotation.x=.98+_sag[1]+
        Math.sin(u._canopyShakePhase||0)*.045*_canShakeAmt+
        .07*(u._regripAmt||0)+   /* 换握时伞跟着垂一下 (A386) */
        Math.sin(u.idlePhase*2.3)*_umbWob*.55;
      u.umbrella.rotation.z=Math.sin(u.idlePhase*.7)*.035*u.umbAmt+
        Math.cos(u._canopyShakePhase||0)*.06*_canShakeAmt+
        Math.sin(u.idlePhase*1.9+1.3)*_umbWob;
    }
    /* 伞面挂水变深+伞沿滴水 (A348): 以前撑着伞走在雨里伞面
       颜色不变、伞沿一滴不滴, 水像被伞面吃掉。撑开淋雨伞面
       按衣服一把尺变深, 伞沿约半秒一滴顺边落进湿印池;
       收起/进棚慢慢干透还原。伞顶残雪化掉也渗进伞面 (A363):
       化湿量独立累积慢慢晾干, 同化雪湿肩一把尺 */
    if(typeof clothWetStep==="function"&&u.canopy){
      var _cwT=(_umbRain&&u.umbAmt>.6)?1:0;
      u.canopyWet=clothWetStep(u.canopyWet||0,_cwT,dt);
      u._canopyMeltWet=(u._canopyMeltWet||0)*Math.exp(-dt/80);
      if(typeof canopySnowWetGain==="function")
        u._canopyMeltWet=Math.min(1,u._canopyMeltWet+
          canopySnowWetGain(_canPrev,_canStep,
            _canAfterClose,_canClose,_umbRain));
      if(u._canopyMeltWet<.001)u._canopyMeltWet=0;
      var _canWetEff=Math.min(1,u.canopyWet+u._canopyMeltWet);
      if(Math.abs(_canWetEff-(u._canopyWetShown==null?-1:u._canopyWetShown))>.004){
        u._canopyWetShown=_canWetEff;
        u.canopy.material.color.setHex(u.canopyC)
          .multiplyScalar(clothWetShade(_canWetEff,.34));
      }
      if(typeof canopyDripTick==="function"&&typeof wetPrints!=="undefined"&&
         typeof player!=="undefined"&&g!==player){
        var _cdp=canopyDripTick(u._canopyDripT||0,_cwT>0,dt);
        u._canopyDripT=_cdp[0];
        if(_cdp[1]&&Math.hypot(g.position.x-player.position.x,
            g.position.z-player.position.z)<55){
          var _ca=Math.random()*Math.PI*2,_cr=.5; /* 伞沿半径约 .54 米 */
          wetPrints.add(g.position.x+Math.sin(_ca)*_cr,
            g.position.z+Math.cos(_ca)*_cr,
            g.rotation.y,0,.7,g.position.y,.5,1.05);
        }
      }
      /* 伞顶残雪化滴 (A363): 进棚/雪停后残雪一边化一边顺伞尖
         滴, 以前化掉凭空消失。还在雪里撑着积雪不滴, 雨冲不滴 */
      if(typeof canopyMeltDripTick==="function"&&
         typeof wetPrints!=="undefined"&&
         typeof player!=="undefined"&&g!==player){
        var _canMelting=!_umbRain&&!_canExposed&&
          (_umbUnder||u.indoorPerson||!_umbSnowy);
        var _cmd=canopyMeltDripTick(u.canopySnow||0,_canMelting,
          u._canopyMeltDripT||0,dt);
        u._canopyMeltDripT=_cmd[0];
        if(_cmd[1]&&Math.hypot(g.position.x-player.position.x,
            g.position.z-player.position.z)<55){
          if(u.umbAmt>.6){   /* 还撑着: 顺伞沿滴 */
            var _ma=Math.random()*Math.PI*2;
            wetPrints.add(g.position.x+Math.sin(_ma)*.5,
              g.position.z+Math.cos(_ma)*.5,
              g.rotation.y,0,.65,g.position.y,.45,1.05);
          }else              /* 收了: 顺伞尖滴在身前 */
            wetPrints.add(g.position.x+Math.sin(g.rotation.y)*.38,
              g.position.z+Math.cos(g.rotation.y)*.38,
              g.rotation.y,0,.65,g.position.y,.45,1.05);
        }
      }
    }
    if(u.canopySnowMesh){
      var _csOn=u.canopySnow>.04&&u.umbAmt>.1;
      u.canopySnowMesh.visible=_csOn;
      if(_csOn){var _css=.6+.4*u.canopySnow;
        u.canopySnowMesh.scale.set(_css,.35+.65*u.canopySnow,_css)}
    }
  }
  /* 收伞滴水 (A338): 雨里撑着伞走进连廊雨棚收伞, 伞面水顺伞尖
     在脚边滴一摊; 雨停自然收伞不滴。以前伞收了水也凭空没了 */
  if(typeof umbDripEdge==="function"&&typeof wetPrints!=="undefined"&&
     typeof player!=="undefined"&&g!==player){
    var _ud=umbDripEdge(u._umbDripArm||0,u.umbAmt,_umbRain);
    u._umbDripArm=_ud[1];
    if(u.umbAmt>.6)u._umbDripLeft=0;          /* 重新撑开, 伞尖不滴了 */
    if(_ud[0]){u._umbDripLeft=7;u._umbDripT=.5; /* 伞尖还续滴几滴 (A340) */
      if(Math.hypot(g.position.x-player.position.x,
                    g.position.z-player.position.z)<55)
        wetPrints.add(g.position.x+Math.sin(g.rotation.y)*.38,
          g.position.z+Math.cos(g.rotation.y)*.38,
          g.rotation.y,0,2.3,g.position.y,.9,1.25);}
    /* 收伞不是只滴一摊就完 (A340): 伞尖的水顺着往下走,
       人往走廊里走, 脚边约 .85 秒落一小滴, 七滴滴完。
       以前收伞那一下一摊, 之后伞像烘干了一样 */
    if(u._umbDripLeft>0&&u.umbAmt<.25&&typeof umbDripTick==="function"){
      var _ut=umbDripTick(u._umbDripLeft,u._umbDripT||0,dt);
      u._umbDripLeft=_ut[0];u._umbDripT=_ut[1];
      if(_ut[2]&&Math.hypot(g.position.x-player.position.x,
                            g.position.z-player.position.z)<55)
        wetPrints.add(g.position.x+Math.sin(g.rotation.y)*.38,
          g.position.z+Math.cos(g.rotation.y)*.38,
          g.rotation.y,0,.9,g.position.y,.55,1.1);
    }
  }
  /* 淋雨衣服变深+肩头积雪+湿透滴水 (A343-A345): 以前没带伞的
     同学和没伞的主角雨里站半天衣服干爽、雪里走肩头光秃秃。
     按每个人自己的位置算暴露 (同伞 A305 一把尺): 露天无伞上身
     淋透、撑伞只湿裤脚, 躲进棚/进楼慢慢晾干; 雪天肩头头顶
     积一层白, 进屋化、雨冲没; 湿透了没在淋雨时站着脚边滴水。
     颜色只在湿量变了才重写, 干透逐值还原原色 */
  if(u.wetTopMats&&typeof clothWetTargets==="function"){
    var _snowyW=(typeof snow!=="undefined"&&snow);
    var _isPlayerW=(typeof player!=="undefined"&&g===player);
    var _indoorW=u.indoorPerson||
      (_isPlayerW&&typeof indoor!=="undefined"&&indoor);
    var _underW=_umbUnder||((_snowyW||u.snowAmt>.3)&&
      typeof shelters!=="undefined"&&
      groundUnderShelter(g.position.y,
        shelterTopAt(g.position.x,g.position.z,shelters)));
    var _exposedW=!_indoorW&&!_underW;
    var _wt=clothWetTargets(_umbRain,u.umbAmt,_exposedW);
    u.wetTop=clothWetStep(u.wetTop||0,_wt[0],dt);
    u.wetLegs=clothWetStep(u.wetLegs||0,_wt[1],dt);
    /* 裤脚鞋面沾雪 (A356): 肩头头顶都白了, 雪地走一圈裤脚
       鞋面却干干净净。走起来踢雪沾得快、站着只落雪沾得慢,
       进棚慢慢化——化掉的雪渗进裤脚, 裤子跟着潮一截 */
    if(typeof snowLegStep==="function"){
      var _prevLegs=u.snowLegs||0;
      u.snowLegs=snowLegStep(_prevLegs,
        _snowyW&&_exposedW&&speed>.4,_snowyW&&_exposedW,_umbRain,dt,
        u.umbAmt);   /* 撑伞站着裤脚少沾雪 (A368), 走起来踢雪照旧 */
      /* 化雪湿量单独累积 (A355): clothWetStep 的 .01 吸附会把
         每帧微小增量清零攒不起来, 累积器指数晾干不吸附 */
      u._meltLegs=(u._meltLegs||0)*Math.exp(-dt/80);
      if(typeof snowLegMeltGain==="function")
        u._meltLegs=Math.min(1,u._meltLegs+
          snowLegMeltGain(_prevLegs,u.snowLegs,_umbRain));
      if(u._meltLegs<.001)u._meltLegs=0;
    }
    var _effTop=Math.min(1,u.wetTop+(u._meltWet||0)); /* 淋湿+化雪湿肩 (A355) */
    if(Math.abs(_effTop-(u._wetTopShown==null?-1:u._wetTopShown))>.004){
      u._wetTopShown=_effTop;
      u.wetTopMats.forEach(function(r){
        r[0].color.setHex(r[1]).multiplyScalar(clothWetShade(_effTop,r[2]))});
      /* 绑骨主角同淋 (A343): 模型材质收集一次, 按上身湿量压暗 */
      if(_isPlayerW&&typeof rigTrial!=="undefined"&&rigTrial.group){
        if(!rigTrial._wetMats){
          rigTrial._wetMats=[];var _seenW=new Set();
          rigTrial.group.traverse(function(o){
            if(o.isMesh&&o.material&&o.material.color&&!_seenW.has(o.material)){
              _seenW.add(o.material);
              rigTrial._wetMats.push([o.material,o.material.color.getHex()]);}});
        }
        rigTrial._wetMats.forEach(function(r){
          r[0].color.setHex(r[1]).multiplyScalar(clothWetShade(_effTop,.32))});
      }
    }
    var _effLegs=Math.min(1,u.wetLegs+(u._meltLegs||0));
    if(Math.abs(_effLegs-(u._wetLegsShown==null?-1:u._wetLegsShown))>.004||
       Math.abs((u.snowLegs||0)-(u._snowLegsShown==null?-1:u._snowLegsShown))>.004){
      u._wetLegsShown=_effLegs; u._snowLegsShown=u.snowLegs||0;
      if(!window.__snowWhiteC)window.__snowWhiteC=new THREE.Color(0xf4f8fc);
      u.wetLegMats.forEach(function(r){
        r[0].color.setHex(r[1]).multiplyScalar(clothWetShade(_effLegs,r[2]));
        /* 沾雪泛白 (A356): 先算湿深再往雪白里掺, 化完逐值还原 */
        if(u.snowLegs>.01)r[0].color.lerp(window.__snowWhiteC,u.snowLegs*.38)});
    }
    var _prevSnow=u.snowAmt||0;
    /* 撑伞肩头少积雪 (A362): 雪都落在伞顶了, 肩头只剩斜飘的 */
    u.snowAmt=typeof snowCapCoverStep==="function"?
      snowCapCoverStep(_prevSnow,_snowyW&&_exposedW,_umbRain,dt,u.umbAmt):
      snowCapStep(_prevSnow,_snowyW&&_exposedW,_umbRain,dt);
    /* 进棚抖雪 (A354): 积着雪走进连廊车棚, 同学抬手拍拍肩头
       头顶, 雪掉得比慢慢化快得多; 还在雪里走不拍。姿势叠加
       在关节混合之后 (同举伞一把尺), 主角不拍免跟操作打架 */
    u._snowBrushCd=Math.max(0,(u._snowBrushCd||0)-dt);
    if(u._snowBrushT>0){
      u._snowBrushT-=dt;
      u._snowBrushPhase=(u._snowBrushPhase||0)+dt*7.5;
      u.snowAmt=snowBrushStep(u.snowAmt,dt);
      if(u._snowBrushT<=0)u._snowBrushCd=20;
    }else if(!_isPlayerW&&typeof snowBrushWant==="function"&&
        snowBrushWant(u.snowAmt,_snowyW&&_exposedW,
          _underW||_indoorW,u.umbAmt,u._snowBrushCd)){
      u._snowBrushT=1.25; u._snowBrushPhase=0;
      /* 拍下来的雪落在脚边 (A371): 以前肩上白少一截, 地上
         什么都没有。两肩下各一小摊, 55 米外不占池 */
      if(typeof snowBrushPatch==="function"&&
         typeof wetPrints!=="undefined"&&
         Math.hypot(g.position.x-player.position.x,
           g.position.z-player.position.z)<55){
        var _bp=snowBrushPatch(u.snowAmt);
        if(_bp[0]>0)for(var _bpi=-1;_bpi<=1;_bpi+=2){
          var _ba2=g.rotation.y+_bpi*1.25+(Math.random()-.5)*.4;
          wetPrints.add(g.position.x+Math.sin(_ba2)*.34,
            g.position.z+Math.cos(_ba2)*.34,
            g.rotation.y,0,_bp[1],g.position.y,_bp[0],1.15);
        }
      }
    }
    u._snowBrushAmt=u._snowBrushT>0?
      Math.sin(Math.min(1,Math.max(0,1-u._snowBrushT/1.25))*Math.PI):0;
    /* 化雪湿肩 (A355): 积雪进棚进楼化掉不是凭空消失——化水
       渗进肩头, 上身湿量跟着涨, 之后再慢慢晾干; 拍掉的雪
       大半干着落地, 只潮一点点。主角同理 (肩上雪化了衣服潮) */
    u._meltWet=(u._meltWet||0)*Math.exp(-dt/80);
    if(typeof meltWetGain==="function")
      u._meltWet=Math.min(1,u._meltWet+
        meltWetGain(_prevSnow,u.snowAmt,u._snowBrushT>0,_umbRain));
    if(u._meltWet<.001)u._meltWet=0;
    if(u.snowCaps){
      var _capOn=u.snowAmt>.04;
      u.snowCaps.forEach(function(c){
        /* 围巾顶雪盖只在围巾真围着时露 (A357) */
        c[0].visible=_capOn&&(!c[4]||
          (u.scarfParts&&u.scarfParts[0]&&u.scarfParts[0].visible));
        if(_capOn){var _cs=.55+.45*u.snowAmt;
          c[0].scale.set(c[1]*_cs,c[2]*(.3+.7*u.snowAmt),c[3]*_cs)}});
    }
    /* 兜帽戴上 (A375): 穿卫衣没带伞淋雨/雪里走, 背后堆着的
       兜帽以前从不戴。没撑伞露天就扣到头上 (脸从帽口露出来),
       进棚进楼撑伞放回背后; 夏日兜帽收起不戴。位置缩放平滑
       挪, 不是瞬移; 主角选了卫衣同理 */
    if(u.hoodMesh&&typeof hoodUpWant==="function"){
      var _hoodWant=hoodUpWant(u.clothKey!=="summer",_umbRain,_snowyW,
        _exposedW,u.umbAmt);
      var _hoodPrev=u._hoodAmt||0;
      u._hoodAmt=_hoodPrev+
        ((_hoodWant?1:0)-_hoodPrev)*(1-Math.exp(-dt*3.2));
      /* 兜帽放下抖雪 (A383): 进棚把兜帽放回背后, 帽顶的雪
         哗啦落在身后一小摊, 肩头积雪也跟着少一截 */
      if(typeof hoodDownShakePatch==="function"){
        var _hdp=hoodDownShakePatch(_hoodPrev,u._hoodAmt,u.snowAmt);
        if(_hdp[0]>0){
          u.snowAmt*=.82;
          if(typeof wetPrints!=="undefined"&&
             (_isPlayerW||Math.hypot(g.position.x-player.position.x,
               g.position.z-player.position.z)<55))
            wetPrints.add(g.position.x-Math.sin(g.rotation.y)*.42,
              g.position.z-Math.cos(g.rotation.y)*.42,
              g.rotation.y,0,_hdp[1],g.position.y,_hdp[0],1.15);
        }
      }
      if(u._hoodAmt<.01)u._hoodAmt=0;
      if(u._hoodAmt>0||u._hoodShown){
        var _ha=u._hoodAmt,_he=_ha*_ha*(3-2*_ha);
        u.hoodMesh.position.set(0,.545+.165*_he,-.095+.06*_he);
        u.hoodMesh.scale.set(.115-.008*_he,.085+.042*_he,.06+.036*_he);
        u.hoodMesh.rotation.x=.35-.5*_he;
        /* 雪落帽顶 (A379): 头顶雪盖跟着兜帽抬高后移放大,
           兜帽放下逐值回头发上 (snowCaps 循环每帧重设缩放,
           这里只叠加, 位置在 _he 回 0 那帧还原) */
        if(u.snowCaps&&u.snowCaps[0]&&typeof hoodSnowCapPose==="function"){
          var _hcp=hoodSnowCapPose(_ha),_hc=u.snowCaps[0][0];
          _hc.position.set(0,.212+_hcp[0],-.008+_hcp[1]);
          if(_hc.visible){_hc.scale.x*=_hcp[2]; _hc.scale.z*=_hcp[2]}
        }
        u._hoodShown=_ha>0;
      }
    }
    if(typeof clothDripTick==="function"&&typeof wetPrints!=="undefined"){
      /* 边走边滴 (A377): 以前 speed<.6 才滴, 淋透走进走廊一路
         干干净净; 现在走着也滴, 滴得稀一点留小湿点 */
      var _cd=clothDripTick(_effTop,!_umbRain||!_exposedW,u._clothDripT||0,dt,speed);
      u._clothDripT=_cd[0];
      if(_cd[1]&&(_isPlayerW||Math.hypot(g.position.x-player.position.x,
          g.position.z-player.position.z)<55)){
        var _db=typeof dripTrailBack==="function"?dripTrailBack(speed):0;
        wetPrints.add(g.position.x-Math.sin(g.rotation.y)*_db,
          g.position.z-Math.cos(g.rotation.y)*_db,g.rotation.y,
          (Math.random()-.5)*1.6,.8,g.position.y,.5,1.05);}
    }
    /* 化雪滴水 (A358): 积着雪进走廊/车棚, 肩上的雪一边化
       一边往下滴, 脚边一小摊; 还在雪里走不滴 (雪没在化),
       雨冲掉的也不滴 (雨自己在下)。走着也滴, 一路小湿点 */
    if(typeof meltDripTick==="function"&&typeof wetPrints!=="undefined"){
      var _md=meltDripTick(u.snowAmt,
        (_underW||_indoorW)&&!_umbRain,u._meltDripT||0,dt);
      u._meltDripT=_md[0];
      if(_md[1]&&(_isPlayerW||Math.hypot(g.position.x-player.position.x,
          g.position.z-player.position.z)<55)){
        var _mb=typeof dripTrailBack==="function"?dripTrailBack(speed):0;
        wetPrints.add(g.position.x-Math.sin(g.rotation.y)*_mb,
          g.position.z-Math.cos(g.rotation.y)*_mb,g.rotation.y,
          (Math.random()-.5)*1.6,.7,g.position.y,.45,1.05);}
    }
    /* 镜片起雾/挂雨珠 (A347): 隆冬室外镜片冻凉, 进暖楼蒙雾
       再慢慢散; 没伞淋雨挂雨珠。按本人位置判 (同伞 A305),
       棚下连廊半室外不起雾, 只有真进楼才算暖 */
    if(u.lensM&&typeof lensFogStep==="function"){
      u._lensWipeCd=Math.max(0,(u._lensWipeCd||0)-dt); /* 擦镜片冷却 (A351) */
      var _ckW=u.clothKey||(typeof window!=="undefined"&&window.__clothSeason);
      var _envW=_indoorW?"warm":
        (_umbRain&&_exposedW&&u.umbAmt<.5)?"rain":
        (_snowyW&&_exposedW&&u.umbAmt<.5)?"snow":
        ((_ckW==="winter"||_ckW==="cold"||_snowyW)&&_exposedW)?"cold":"mild";
      var _lf=lensFogStep(u._lensFog||0,u._lensChill||0,u._lensDrop||0,_envW,dt,u._hoodAmt||0); /* 兜帽遮镜片 (A379) */
      u._lensFog=_lf[0];u._lensChill=_lf[1];u._lensDrop=_lf[2];
      var _lo=lensOpacity(_lf[0],_lf[2]);
      if(Math.abs(_lo-(u._lensShown==null?-1:u._lensShown))>.004){
        u._lensShown=_lo; u.lensM.opacity=_lo;
      }
    }
    /* 围巾哈气结霜 (A385): 冷空气里嘴下那圈毛线慢慢结白霜,
       进楼化掉; 围巾没围着不结。主角同理 */
    if(u.scarfFrost&&typeof scarfFrostStep==="function"){
      var _scarfOn=!!(u.scarfParts&&u.scarfParts[0]&&u.scarfParts[0].visible);
      var _frostCold=_exposedW&&(u.clothKey==="winter"||
        u.clothKey==="cold"||_snowyW);
      u._scarfFrost=scarfFrostStep(u._scarfFrost||0,_frostCold,_scarfOn,dt);
      var _fr=u._scarfFrost;
      u.scarfFrost.visible=_scarfOn&&_fr>.03;
      if(u.scarfFrost.visible){
        u.scarfFrost.material.opacity=.6*_fr;
        var _fs=.55+.45*_fr;
        u.scarfFrost.scale.set(.052*_fs,.021*(.4+.6*_fr),.020*_fs);
      }
    }
  }
  /* 风吹围巾垂尾+马尾 (A388/A389): 以前垂尾焊在胸前、马尾
     跑起来也不摆, 全校风场 (A36) 没喂到人身上。室内/棚下
     没风逐值回基准姿势, 主角同理 (第三人称看得见)。
     书包颠/刘海掀/衣摆飘 (A390-A392) 同一块: 书包只认
     步速 (室内跑也颠), 刘海衣摆认风+跑动带起的风 */
  if((u.scarfParts&&u.scarfParts[1])||u.ponytail||
     u.packG||u.fringe||u.hemMesh||
     (u.drawstrings&&u.drawstrings.length)||u.hairMesh){
    var _windIn=u.indoorPerson||
      (typeof player!=="undefined"&&g===player&&
       typeof indoor!=="undefined"&&indoor)||
      (typeof shelters!=="undefined"&&
       groundUnderShelter(g.position.y,
         shelterTopAt(g.position.x,g.position.z,shelters)));
    var _windNow=_windIn?0:(window.__windNow||0);
    if(u.scarfParts&&u.scarfParts[1]&&u.scarfParts[1].visible&&
       typeof scarfTailFlutter==="function"){
      var _stf=scarfTailFlutter(_windNow);
      u.scarfParts[1].rotation.x=.06-_stf[0]+
        Math.sin(u.idlePhase*3.1)*_stf[1]*.45;
      u.scarfParts[1].rotation.z=-.08+
        Math.sin(u.idlePhase*2.6+.8)*_stf[1];
    }
    if(u.ponytail&&typeof ponytailWindSway==="function"){
      var _pts=ponytailWindSway(_windNow,_windIn?0:speed);
      u.ponytail.rotation.x=.32+Math.sin(u.idlePhase*2.2)*_pts*.5;
      u.ponytail.rotation.z=Math.sin(u.idlePhase*1.8+.5)*_pts;
    }
    if(u.packG&&typeof packBounceAmp==="function"){
      var _pba=packBounceAmp(speed);
      u.packG.rotation.x=Math.sin(u.phase*2)*_pba[0];
      u.packG.rotation.z=Math.sin(u.phase)*_pba[1];
      u.packG.position.y=.50-Math.abs(Math.cos(u.phase))*_pba[0]*.35;
    }
    if(u.packCharm&&typeof packCharmSwing==="function"){
      var _pcs=packCharmSwing(speed);
      u.packCharm.rotation.x=Math.sin(u.phase*2-1.1)*_pcs[0];
      u.packCharm.rotation.z=Math.sin(u.phase-.7)*_pcs[1];
    }
    /* 淋透头发塌 (A398): 发盖压低、刘海垂下来, 兜帽扣着不塌 */
    var _whf=(typeof wetHairFlatten==="function")?
      wetHairFlatten(u.wetTop||0,u._hoodAmt||0):[1,0];
    if(u.hairMesh&&u.hairBaseY)u.hairMesh.scale.y=u.hairBaseY*_whf[0];
    if(u.drawstrings&&u.drawstrings.length&&
       typeof drawstringSwing==="function"){
      var _dsw=drawstringSwing(speed,_windNow);
      u.drawstrings.forEach(function(ds,di){
        if(!ds.visible)return;   /* 夏日收起/换季隐藏时不荡 */
        ds.rotation.x=.06+Math.sin(u.phase*2-.9+di*.7)*_dsw[0];
        ds.rotation.z=Math.sin(u.phase-.6+di*1.3)*_dsw[1];
      });
    }
    if(u.fringe&&u.fringe.visible&&
       typeof fringeWindLift==="function"){
      var _fwl=fringeWindLift(_windNow,_windIn?0:speed,
        u._hoodAmt||0);
      u.fringe.rotation.x=.42-_fwl[0]*
        (.7+.3*Math.sin(u.idlePhase*2.9))+_whf[1];
      u.fringe.rotation.z=Math.sin(u.idlePhase*2.4+.4)*_fwl[1];
      u.fringe.scale.y=.108*_whf[0];
    }
    if(u.hemMesh&&typeof hemFlutter==="function"){
      var _coatOn=!!(u.coatParts&&u.coatParts[0]&&
        u.coatParts[0].visible);
      var _hfl=hemFlutter(_windNow,_windIn?0:speed,_coatOn);
      var _hflap=.6+.4*Math.sin(u.idlePhase*3.4+1.1);
      u.hemMesh.scale.x=1+_hfl[0]*_hflap;
      u.hemMesh.scale.z=.62*(1+_hfl[0]*.7*_hflap);
      u.hemMesh.rotation.z=Math.sin(u.idlePhase*2.7)*_hfl[1];
    }
  }
  /* 体力账 (A393): 快跑攒、停下散, 攒过线站稳就扶膝喘;
     主角也记账 (冷天停下哈气还急), 只是不做扶膝动作 */
  if(typeof exertionStep==="function")
    u._exertion=exertionStep(u._exertion||0,speed,dt);
  /* 待机生活动作 (2026-12-23 继续做): 同学停下时不再干站着——看手机/比划聊天/
     伸懒腰/揣兜轮换, 雪天室外改搓手哈气跺脚; 每套平滑进出, 只叠在站立姿势上,
     一走动就随 moveW 淡掉;
     主角不做 (玩家站着就是站着)。只动姿势, 不改路线作息。撑伞时右手占着, 不做。 */
  if(typeof player!=="undefined"&&g!==player&&!u.noIdle&&u.umbAmt<.3){
    var ia=u.idleAct||(u.idleAct={kind:null,t:0,dur:0,next:1+Math.random()*3.5,last:null});
    /* 没伞淋着雨 (A372): 待机以前只认冷热, 淋雨站着照样刷
       手机伸懒腰。雨里露天改缩脖抱臂, 刷一半下起雨也收 */
    var _rainExposed=_umbRain&&!_umbUnder&&!u.indoorPerson;
    if(speed>.35||u.moveW>.3){
      if(ia.kind==="wipe")u._lensWipeCd=Math.max(u._lensWipeCd||0,6);
      ia.kind=null;ia.next=Math.max(ia.next,2.5+Math.random()*4)}
    else if(_rainExposed&&__rainIdleStop.has(ia.kind)){ /* A483 集合查找, 不再逐套比对 */
      ia.kind=null;ia.next=Math.min(ia.next,.6+Math.random())}
    else if(ia.kind){
      ia.t+=dt;
      if(ia.t>=ia.dur){
        if(ia.kind==="wipe")u._lensWipeCd=18; /* 擦完一阵不再擦 (A351) */
        ia.last=ia.kind;ia.kind=null;ia.next=4+Math.random()*6}
    }else if(ia.kind!=="pant"&&typeof pantWant==="function"&&
        pantWant(u._exertion||0,speed,u.moveW,u.umbAmt)){
      /* 扶膝喘气 (A393): 跑累了先喘, 不等待机轮换也不先擦镜片 */
      ia.kind="pant"; ia.t=0;
      ia.dur=typeof pantDur==="function"?pantDur(u._exertion||0):4;
    }else if(u.lensM&&typeof lensWipeWant==="function"&&
        lensWipeWant(u._lensFog||0,u._lensDrop||0,u.umbAmt,
          u._lensWipeCd||0)){
      /* 擦镜片 (A351): 雾/雨珠过线不等待机轮换, 站稳就抬手擦 */
      ia.kind="wipe"; ia.t=0; ia.dur=1.6;
    }else{
      ia.next-=dt;
      if(ia.next<=0){
        var _roll=Math.random();
        /* 隆冬/雪天室外站着先搓手哈气跺脚, 不是照常刷手机 (室内不冷, 照旧) */
        var _cold=(((typeof snow!=="undefined"&&snow)||u.clothKey==="winter"))&&
          !u.indoorPerson;   /* A307: 认人自己是不是室内人, 不看玩家在哪 */
        /* 夏日白天站着先扇风: 高三按 campaign 季节, 漫游按真实月份,
           跟环境声蝉鸣同一套季节判定; 下雨下雪不扇 */
        var _se=(typeof currentSeason==="function")?currentSeason():null;
        var _summer=_se?_se.g==="summer":[5,6,7].indexOf(new Date().getMonth())>=0;
        var _hot=_summer&&typeof timeMin!=="undefined"&&timeMin>540&&timeMin<1140&&
          !(typeof snow!=="undefined"&&snow)&&
          !(typeof weather!=="undefined"&&weather==="rain");
        /* 清晨/深夜犯困 (A401): 早读前 (7:40 前) 和晚自习后
           (20:50 后) 站着等人的同学会打哈欠, 白天不打 */
        var _sleepy=typeof timeMin!=="undefined"&&
          (timeMin<460||timeMin>1250);
        /* 春天花粉打喷嚏 (A408): 高三按 campaign 季节, 漫游
           按真实月份 (3-5 月), 室内人不打, 下雨下雪不打 */
        var _pollen=(_se?_se.g==="spring":
            [2,3,4].indexOf(new Date().getMonth())>=0)&&
          !u.indoorPerson&&
          !(typeof snow!=="undefined"&&snow)&&
          !(typeof weather!=="undefined"&&weather==="rain");
        ia.kind=typeof idleKindPick==="function"?
          idleKindPick(_roll,_cold,_hot,_rainExposed,_sleepy,_pollen)
          :(_cold&&_roll<.45?"warm"
              :_hot&&_roll<.42?"fan"
              :_roll<.3?"phone":_roll<.58?"chat":_roll<.74?"stretch":"pocket");
        if(ia.kind===ia.last)ia.kind=_rainExposed?
          (ia.kind==="hunch"?"pocket":"hunch")
          :ia.kind==="warm"?"blow":ia.kind==="blow"?"warm"
          :ia.kind==="sneeze"?(_cold?"warm":"phone")
          :ia.kind==="yawn"?"rub":ia.kind==="rub"?"doze"
          :ia.kind==="doze"?"yawn"
          :ia.kind==="fan"?"sweat":ia.kind==="sweat"?"collar"
          :ia.kind==="collar"?"visor":ia.kind==="visor"?"fan"
          :ia.kind==="watch"?"strap":ia.kind==="strap"?"watch"
          :ia.kind==="tiptoe"?"pat":ia.kind==="pat"?"neck"
          :ia.kind==="neck"?"tiptoe"
          :ia.kind==="scratch"?"legshake"
          :ia.kind==="legshake"?"kick"
          :ia.kind==="kick"?"scratch"
          :ia.kind==="twist"?"shrug"
          :ia.kind==="shrug"?"gaze"
          :ia.kind==="gaze"?"twist"
          :ia.kind==="wave"?"pace"
          :ia.kind==="pace"?"swing"
          :ia.kind==="swing"?"wave"
          :ia.kind==="squat"?"sole":ia.kind==="sole"?"squat"
          :ia.kind==="hairtie"?"scratch"
          :ia.kind==="behind"?"earbud":ia.kind==="earbud"?"ankle"
          :ia.kind==="ankle"?"behind"
          :ia.kind==="wrist"?"chin":ia.kind==="chin"?"calf"
          :ia.kind==="calf"?"push":ia.kind==="push"?"selfie"
          :ia.kind==="selfie"?"lookback":ia.kind==="lookback"?"zip"
          :ia.kind==="zip"?"dust":ia.kind==="dust"?"sigh"
          :ia.kind==="sigh"?"shoulder"
          :ia.kind==="shoulder"?"hop":ia.kind==="hop"?"cuff"
          :ia.kind==="cuff"?"facerub":ia.kind==="facerub"?"thigh"
          :ia.kind==="thigh"?"backbend"
          :ia.kind==="backbend"?"palmstretch"
          :ia.kind==="palmstretch"?"toescuff"
          :ia.kind==="toescuff"?"heelrock"
          :ia.kind==="heelrock"?"knuckle"
          :ia.kind==="knuckle"?"crossleg"
          :ia.kind==="crossleg"?"nailpick"
          :ia.kind==="nailpick"?"balance"
          :ia.kind==="balance"?"noserub"
          :ia.kind==="noserub"?"armstretch"
          :ia.kind==="armstretch"?"backscratch"
          :ia.kind==="backscratch"?"handflick"
          :ia.kind==="handflick"?"blowfringe"
          :ia.kind==="blowfringe"?"sidebend"
          :ia.kind==="sidebend"?"legswing"
          :ia.kind==="legswing"?"temple"
          :ia.kind==="temple"?"quad"
          :ia.kind==="quad"?"belly"
          :ia.kind==="belly"?"fingertap"
          :ia.kind==="fingertap"?"waistband"
          :ia.kind==="waistband"?"browpinch"
          :ia.kind==="browpinch"?"fingercount"
          :ia.kind==="fingercount"?"earpick"
          :ia.kind==="earpick"?"neckrub"
          :ia.kind==="neckrub"?"shoeshake"
          :ia.kind==="shoeshake"?"rollsleeve"
          :ia.kind==="rollsleeve"?"lunge"
          :ia.kind==="lunge"?"kneehug"
          :ia.kind==="kneehug"?"armcircles"
          :ia.kind==="armcircles"?"highknee"
          :ia.kind==="highknee"?"handclap"
          :ia.kind==="handclap"?"wrist"
          :ia.kind==="lace"?"pocket"
          :(ia.kind==="phone"?"chat":"phone");   /* 不连着做同一套, 同族里换一套 (A405/A406/A408-A410) */
        if(ia.kind==="strap"&&!u.packG)ia.kind="pocket";   /* 没背书包不颠肩带 (A413) */
        if(ia.kind==="hairtie"&&!u.ponytail)ia.kind="pocket";   /* 没扎马尾不重扎 (A427) */
        if(ia.kind==="push"&&!u.lensM)ia.kind="pocket";   /* 没戴眼镜不推眼镜 (A435) */
        ia.t=0;
        ia.dur=ia.kind==="phone"?4+Math.random()*3:ia.kind==="chat"?3+Math.random()*2.2
              :ia.kind==="stretch"?2.3:ia.kind==="warm"?3.5+Math.random()*2.5
              :ia.kind==="hunch"?3.5+Math.random()*2.5
              :ia.kind==="fan"?3.5+Math.random()*2.5
              :ia.kind==="sweat"?2.2+Math.random()*.8
              :ia.kind==="yawn"?2.6
              :ia.kind==="rub"?2.2
              :ia.kind==="doze"?3.6
              :ia.kind==="blow"?3.5+Math.random()*2.5
              :ia.kind==="sneeze"?2.6
              :ia.kind==="lace"?3.6
              :ia.kind==="collar"?3.5+Math.random()*2.5
              :ia.kind==="visor"?3+Math.random()*2
              :ia.kind==="watch"?2.4
              :ia.kind==="strap"?2.2
              :ia.kind==="tiptoe"?2.8
              :ia.kind==="pat"?2.6
              :ia.kind==="neck"?3.0
              :ia.kind==="scratch"?2.6
              :ia.kind==="legshake"?3.4
              :ia.kind==="kick"?2.8
              :ia.kind==="twist"?3.0
              :ia.kind==="shrug"?2.6
              :ia.kind==="gaze"?3.4
              :ia.kind==="wave"?2.6
              :ia.kind==="pace"?3.6
              :ia.kind==="swing"?3.0
              :ia.kind==="squat"?4.4
              :ia.kind==="hairtie"?3.0
              :ia.kind==="sole"?2.8
              :ia.kind==="behind"?3.8+Math.random()*2
              :ia.kind==="earbud"?2.6
              :ia.kind==="ankle"?3.2
              :ia.kind==="wrist"?3.0
              :ia.kind==="chin"?4+Math.random()*2
              :ia.kind==="calf"?3.6
              :ia.kind==="push"?2.4
              :ia.kind==="selfie"?3.4
              :ia.kind==="lookback"?2.6
              :ia.kind==="zip"?2.6
              :ia.kind==="dust"?2.8
              :ia.kind==="sigh"?3.4
              :ia.kind==="shoulder"?3.0
              :ia.kind==="hop"?2.8
              :ia.kind==="cuff"?2.8
              :ia.kind==="facerub"?2.6
              :ia.kind==="thigh"?3.0
              :ia.kind==="backbend"?3.6
              :ia.kind==="palmstretch"?3.4
              :ia.kind==="toescuff"?3.0
              :ia.kind==="heelrock"?3.6
              :ia.kind==="knuckle"?2.8
              :ia.kind==="crossleg"?4.2
              :ia.kind==="nailpick"?3.2
              :ia.kind==="balance"?3.6
              :ia.kind==="noserub"?2.6
              :ia.kind==="armstretch"?3.4
              :ia.kind==="backscratch"?3.2
              :ia.kind==="handflick"?2.8
              :ia.kind==="blowfringe"?3.0
              :ia.kind==="sidebend"?3.6
              :ia.kind==="legswing"?3.2
              :ia.kind==="temple"?3.0
              :ia.kind==="quad"?3.4
              :ia.kind==="belly"?3.0
              :ia.kind==="fingertap"?3.2
              :ia.kind==="waistband"?2.6
              :ia.kind==="browpinch"?3.4
              :ia.kind==="fingercount"?3.6
              :ia.kind==="earpick"?2.8
              :ia.kind==="neckrub"?3.2
              :ia.kind==="shoeshake"?3.0
              :ia.kind==="rollsleeve"?3.4
              :ia.kind==="lunge"?3.8
              :ia.kind==="kneehug"?3.6
              :ia.kind==="armcircles"?3.4
              :ia.kind==="highknee"?3.0
              :ia.kind==="handclap"?2.6
              :5+Math.random()*3;
      }
    }
    var _amt=0;
    if(ia.kind){
      var _fi=Math.min(1,ia.t/.45), _fo=Math.min(1,(ia.dur-ia.t)/.5);
      _amt=(_fi*_fi*(3-2*_fi))*(_fo*_fo*(3-2*_fo));
      var _t=ia.t;
      if(ia.kind==="phone"){                 /* 低头看手机, 左手托着, 右手偶尔划一下 */
        I.headRx+=.44*_amt; I.headRy*=(1-_amt);
        I.armRx+=(-.52-I.armRx)*_amt; I.elbRx+=(-1.52+Math.sin(_t*6.3)*.035-I.elbRx)*_amt;
        I.armLx+=(-.38-I.armLx)*_amt; I.elbLx+=(-1.28-I.elbLx)*_amt;
        I.armLz+=(-.16-I.armLz)*_amt; I.armRz+=(.16-I.armRz)*_amt;
        I.torRx+=.07*_amt;
      }else if(ia.kind==="chat"){            /* 跟人说话: 右手比划, 头一点一点 */
        I.armRx+=(-.48+Math.sin(_t*3.1)*.3-I.armRx)*_amt;
        I.elbRx+=(-.72+Math.sin(_t*3.1+1.1)*.32-I.elbRx)*_amt;
        I.armLx+=(-.14+Math.sin(_t*2.3+2)*.12-I.armLx)*_amt;
        I.elbLx+=(-.5-I.elbLx)*_amt;
        I.headRx+=Math.sin(_t*2.2)*.075*_amt; I.headRy*=(1-.7*_amt);
        I.torRy+=.13*_amt; I.hipsY+=Math.abs(Math.sin(_t*2.2))*.008*_amt;
      }else if(ia.kind==="stretch"){         /* 双臂举过头伸懒腰, 微微后仰 */
        I.armLx+=(-2.88-I.armLx)*_amt; I.armRx+=(-2.88-I.armRx)*_amt;
        I.elbLx+=(-.22-I.elbLx)*_amt; I.elbRx+=(-.22-I.elbRx)*_amt;
        I.armLz+=(-.3-I.armLz)*_amt; I.armRz+=(.3-I.armRz)*_amt;
        I.headRx-=.2*_amt; I.torRx-=.07*_amt; I.hipsY+=.022*_amt;
        I.kneeLx*=(1-_amt); I.kneeRx*=(1-_amt);
      }else if(ia.kind==="wipe"){            /* 擦镜片 (A351): 低头, 右手抬到眼前来回擦, 雾散得快 */
        I.headRx+=.20*_amt; I.headRy*=(1-_amt);
        I.armRx+=(-.72-I.armRx)*_amt;
        I.elbRx+=(-2.28+Math.sin(_t*9)*.18-I.elbRx)*_amt;
        I.armRz+=(-.10+Math.sin(_t*9+1.2)*.05-I.armRz)*_amt;
        I.armLx+=(-.18-I.armLx)*_amt; I.elbLx+=(-.55-I.elbLx)*_amt;
        I.torRx+=.05*_amt;
        if(_amt>.25&&u.lensM&&typeof lensWipeStep==="function"){
          var _lw=lensWipeStep(u._lensFog||0,u._lensDrop||0,dt);
          u._lensFog=_lw[0]; u._lensDrop=_lw[1];
          u._lensShown=lensOpacity(_lw[0],_lw[1]);
          u.lensM.opacity=u._lensShown;
        }
      }else if(ia.kind==="warm"){            /* 雪天搓手哈气: 双手拢到嘴前来回搓, 两脚轮着跺 */
        var _rub=Math.sin(_t*11);
        I.armLx+=(-.58-I.armLx)*_amt; I.armRx+=(-.58-I.armRx)*_amt;
        I.elbLx+=(-1.95+_rub*.09-I.elbLx)*_amt;
        I.elbRx+=(-1.95-_rub*.09-I.elbRx)*_amt;
        I.armLz+=(.20+_rub*.055-I.armLz)*_amt;
        I.armRz+=(-.20+_rub*.055-I.armRz)*_amt;
        I.headRx+=.20*_amt; I.headRy*=(1-_amt); I.torRx+=.07*_amt;
        I.hipsY+=Math.abs(Math.sin(_t*5.5))*.014*_amt;   /* 跺脚带得整个人一颠一颠 */
        I.kneeLx+=Math.max(0,Math.sin(_t*5.5))*.16*_amt;
        I.kneeRx+=Math.max(0,-Math.sin(_t*5.5))*.16*_amt;
        I.ankLx-=Math.max(0,Math.sin(_t*5.5))*.1*_amt;
        I.ankRx-=Math.max(0,-Math.sin(_t*5.5))*.1*_amt;
      }else if(ia.kind==="blow"){             /* 哈气暖手 (A406): 双手拢成窝贴到嘴前, 低头哈热气, 肩缩着, 脚下轻跺 */
        var _tr=Math.sin(_t*23)*.012;         /* 冷得手微微发抖 */
        I.armLx+=(-.52-I.armLx)*_amt; I.armRx+=(-.52-I.armRx)*_amt;
        I.elbLx+=(-2.18+_tr-I.elbLx)*_amt;
        I.elbRx+=(-2.18-_tr-I.elbRx)*_amt;
        I.armLz+=(.13-I.armLz)*_amt;
        I.armRz+=(-.13-I.armRz)*_amt;
        I.headRx+=.30*_amt; I.headRy*=(1-_amt); I.torRx+=.10*_amt;
        I.hipsY+=Math.abs(Math.sin(_t*5.5))*.010*_amt;
        I.kneeLx+=Math.max(0,Math.sin(_t*5.5))*.12*_amt;
        I.kneeRx+=Math.max(0,-Math.sin(_t*5.5))*.12*_amt;
      }else if(ia.kind==="fan"){              /* 夏日扇风: 右手拢在脸侧快速扇, 左手叉腰, 头微微偏开 */
        var _fan=Math.sin(_t*13);
        I.armRx+=(-.34-I.armRx)*_amt;
        I.elbRx+=(-2.05+_fan*.34-I.elbRx)*_amt;
        I.armRz+=(.34+_fan*.05-I.armRz)*_amt;
        I.armLx+=(.10-I.armLx)*_amt; I.elbLx+=(-.92-I.elbLx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt;          /* 左手叉腰 */
        I.headRz+=.07*_amt; I.headRx+=.05*_amt; I.torRz-=.02*_amt;
        I.hipsX-=.02*_amt; I.kneeRx+=.06*_amt;
      }else if(ia.kind==="pant"){            /* 扶膝喘气 (A393): 弯腰双手撑膝, 胸口一起一伏 */
        var _pant=Math.sin(_t*5.2);
        I.torRx+=.42*_amt; I.headRx+=.16*_amt; I.headRy*=(1-_amt);
        I.armLx+=(-.30-I.armLx)*_amt; I.armRx+=(-.30-I.armRx)*_amt;
        I.elbLx+=(-.22-I.elbLx)*_amt; I.elbRx+=(-.22-I.elbRx)*_amt;
        I.armLz+=(-.14-I.armLz)*_amt; I.armRz+=(.14-I.armRz)*_amt;
        I.kneeLx+=.20*_amt; I.kneeRx+=.20*_amt;
        I.hipsY-=.035*_amt;
        I.chest+=_pant*.035*_amt;            /* 喘得胸口起伏比平时大 */
        I.hipsY+=_pant*.006*_amt;
      }else if(ia.kind==="sweat"){           /* 热天擦汗 (A394): 右前臂横过额头来回抹, 左手叉腰 */
        var _sw=Math.sin(_t*4.6);
        I.armRx+=(-.62-I.armRx)*_amt;
        I.elbRx+=(-2.42+_sw*.30-I.elbRx)*_amt;
        I.armRz+=(-.30+_sw*.22-I.armRz)*_amt;
        I.armLx+=(.10-I.armLx)*_amt; I.elbLx+=(-.92-I.elbLx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt;
        I.headRx-=.06*_amt; I.headRz+=_sw*.05*_amt;
        I.hipsX-=.02*_amt; I.kneeRx+=.06*_amt;
      }else if(ia.kind==="hunch"){           /* 淋雨缩脖抱臂 (A372): 双臂交叉抱住自己, 头低着, 重心来回倒 */
        I.headRx+=.30*_amt; I.headRy*=(1-.8*_amt);
        I.torRx+=.13*_amt;
        I.armLx+=(-.42-I.armLx)*_amt; I.armRx+=(-.42-I.armRx)*_amt;
        I.elbLx+=(-1.85-I.elbLx)*_amt; I.elbRx+=(-1.85-I.elbRx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt; I.armRz+=(-.30-I.armRz)*_amt;
        I.hipsX+=Math.sin(_t*1.1)*.03*_amt;
        I.kneeLx+=.10*_amt; I.kneeRx+=.10*_amt;
        I.hipsY-=.012*_amt;
      }else if(ia.kind==="yawn"){             /* 打哈欠 (A401): 右手捂嘴, 头微微后仰, 左臂垂着伸个懒腰 */
        I.armRx+=(-.55-I.armRx)*_amt;
        I.elbRx+=(-2.35-I.elbRx)*_amt;
        I.armRz+=(-.25-I.armRz)*_amt;
        I.armLx+=(.28-I.armLx)*_amt; I.elbLx+=(-.15-I.elbLx)*_amt;
        I.armLz+=(-.22-I.armLz)*_amt;
        I.headRx-=.15*_amt; I.headRy*=(1-_amt);
        I.torRx-=.045*_amt; I.chest+=.03*_amt;   /* 深吸一口气 */
        I.hipsY+=.01*_amt;
        I.kneeLx*=(1-_amt); I.kneeRx*=(1-_amt);
      }else if(ia.kind==="rub"){             /* 揉眼睛 (A402): 双手抬到眼前来回揉, 头低着 */
        var _rub2=Math.sin(_t*7);
        I.armLx+=(-.60-I.armLx)*_amt; I.armRx+=(-.60-I.armRx)*_amt;
        I.elbLx+=(-2.32+_rub2*.14-I.elbLx)*_amt;
        I.elbRx+=(-2.32-_rub2*.14-I.elbRx)*_amt;
        I.armLz+=(.16+_rub2*.04-I.armLz)*_amt;
        I.armRz+=(-.16+_rub2*.04-I.armRz)*_amt;
        I.headRx+=.20*_amt; I.headRy*=(1-_amt); I.torRx+=.05*_amt;
        I.hipsY-=.008*_amt;
      }else if(ia.kind==="doze"){             /* 打瞌睡点头 (A405): 头一点一点往下栽, 栽到底一惊抬起来, 胳膊垂着没劲 */
        var _dz=typeof dozeNodPose==="function"?dozeNodPose(_t):[0,0,0];
        I.headRx+=_dz[0]*_amt; I.headRy*=(1-_amt);
        I.torRx+=_dz[1]*_amt; I.hipsX+=_dz[2]*_amt;
        I.armLx+=(.10-I.armLx)*_amt; I.armRx+=(.10-I.armRx)*_amt;
        I.elbLx+=(-.18-I.elbLx)*_amt; I.elbRx+=(-.18-I.elbRx)*_amt;
        I.armLz+=(-.04-I.armLz)*_amt; I.armRz+=(.04-I.armRz)*_amt;
        I.kneeLx+=.07*_amt; I.kneeRx+=.07*_amt;
        I.hipsY-=.010*_amt;
      }else if(ia.kind==="sneeze"){           /* 打喷嚏 (A408): 右前臂捂住口鼻, 仰头酝酿猛地往前栽, 连打两个 */
        var _sz=typeof sneezePose==="function"?sneezePose(_t):[0,0,0,0];
        I.headRx+=_sz[0]*_amt; I.headRy*=(1-_amt);
        I.torRx+=_sz[1]*_amt; I.chest+=_sz[2]*_amt;
        I.armRx+=(-.58-I.armRx)*_amt;
        I.elbRx+=(-2.30-I.elbRx)*_amt;
        I.armRz+=(-.20-I.armRz)*_amt;
        I.armLx+=(.18-I.armLx)*_amt; I.elbLx+=(-.20-I.elbLx)*_amt;
        I.armLz+=(-.10-I.armLz)*_amt;
        I.hipsY-=.015*_sz[3]*_amt;            /* 打出来那一下整个人一沉 */
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
        u._sneezePuff=_sz[3]*_amt;
      }else if(ia.kind==="lace"){             /* 系鞋带 (A409): 一只脚往前探, 弯腰双手够到鞋面来回系 */
        var _fid=Math.sin(_t*6);
        I.torRx+=.72*_amt; I.headRx+=.28*_amt; I.headRy*=(1-_amt);
        I.hipsY-=.07*_amt;
        I.armLx+=(-.62+_fid*.06-I.armLx)*_amt;
        I.armRx+=(-.62-_fid*.06-I.armRx)*_amt;
        I.elbLx+=(-.18-_fid*.08-I.elbLx)*_amt;
        I.elbRx+=(-.18+_fid*.08-I.elbRx)*_amt;
        I.armLz+=(.10-I.armLz)*_amt; I.armRz+=(-.10-I.armRz)*_amt;
        I.legRx+=(-.30-I.legRx)*_amt;         /* 右脚往前探半步 */
        I.kneeRx+=.22*_amt; I.ankRx+=.08*_amt;
        I.kneeLx+=.06*_amt;
      }else if(ia.kind==="collar"){           /* 拽衣领扇风 (A410): 右手拽着衣领一扇一扇, 仰着下巴, 左手叉腰 */
        var _pull=.5+.5*Math.sin(_t*5.2);
        I.armRx+=(-.42-_pull*.12-I.armRx)*_amt;
        I.elbRx+=(-1.95+_pull*.25-I.elbRx)*_amt;
        I.armRz+=(-.28-I.armRz)*_amt;
        I.armLx+=(.10-I.armLx)*_amt; I.elbLx+=(-.92-I.elbLx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt;          /* 左手叉腰 */
        I.headRx-=.10*_amt; I.torRx-=.03*_amt;
        I.chest+=_pull*.012*_amt;
        I.hipsX-=.02*_amt; I.kneeRx+=.06*_amt;
      }else if(ia.kind==="visor"){           /* 手搭凉棚望远 (A411): 右手横在眉上遮阳, 头微微后仰左右扫视找人, 左手叉腰 */
        I.armRx+=(-.88-I.armRx)*_amt;
        I.elbRx+=(-2.02-I.elbRx)*_amt;
        I.armRz+=(-.34-I.armRz)*_amt;
        I.armLx+=(.10-I.armLx)*_amt; I.elbLx+=(-.92-I.elbLx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt;          /* 左手叉腰 */
        I.headRx-=.08*_amt;
        I.headRy+=(Math.sin(_t*1.15)*.34-I.headRy)*_amt;   /* 左右扫视 */
        I.torRy+=Math.sin(_t*1.15)*.06*_amt;
        I.hipsX-=.02*_amt; I.kneeRx+=.06*_amt;
      }else if(ia.kind==="watch"){           /* 抬腕看表 (A412): 左腕抬到眼前低头看, 右手揣兜, 右脚不耐烦轻点地 */
        I.armLx+=(-.56-I.armLx)*_amt;
        I.elbLx+=(-1.88-I.elbLx)*_amt;
        I.armLz+=(.24-I.armLz)*_amt;
        I.armRx+=(.14-I.armRx)*_amt; I.elbRx+=(-.58-I.elbRx)*_amt;
        I.armRz+=(-.05-I.armRz)*_amt;
        I.headRx+=.34*_amt; I.headRy*=(1-_amt); I.torRx+=.05*_amt;
        I.kneeRx+=Math.max(0,Math.sin(_t*7))*.13*_amt;   /* 点脚尖 */
        I.ankRx-=Math.max(0,Math.sin(_t*7))*.12*_amt;
        I.hipsX+=.025*_amt;
      }else if(ia.kind==="strap"){           /* 往上颠书包 (A413): 双手拽住肩带, 耸肩往上颠两下, 包身跟着抬 */
        var _hop=Math.max(0,Math.sin(_t*5.6));
        I.armLx+=(-.34-I.armLx)*_amt; I.armRx+=(-.34-I.armRx)*_amt;
        I.elbLx+=(-1.58-I.elbLx)*_amt; I.elbRx+=(-1.58-I.elbRx)*_amt;
        I.armLz+=(.20-I.armLz)*_amt; I.armRz+=(-.20-I.armRz)*_amt;
        I.headRx+=.10*_amt; I.torRx+=.06*_amt;
        I.hipsY+=_hop*.020*_amt;              /* 整个人跟着颠 */
        I.kneeLx+=_hop*.12*_amt; I.kneeRx+=_hop*.12*_amt;
        if(u.packG)u.packG.position.y+=_hop*.030*_amt;   /* 包往上蹿一截再落回 */
      }else if(ia.kind==="tiptoe"){           /* 踮脚张望 (A414): 踮起脚越过人头找人, 头左右扫, 胳膊微张保持平衡 */        var _up=Math.pow(.5+.5*Math.sin(_t*3.4-1.57),1.5);
        I.hipsY+=.048*_up*_amt;               /* 踮起来一截, 落下再踮 */
        I.ankLx-=.48*_up*_amt; I.ankRx-=.48*_up*_amt;
        I.kneeLx*=(1-_amt); I.kneeRx*=(1-_amt);
        I.headRx-=.10*_amt;
        I.headRy+=(Math.sin(_t*1.5)*.38-I.headRy)*_amt;   /* 左右扫视找人 */
        I.torRy+=Math.sin(_t*1.5)*.07*_amt;
        I.armLx+=(.16-I.armLx)*_amt; I.armRx+=(.16-I.armRx)*_amt;
        I.elbLx+=(-.30-I.elbLx)*_amt; I.elbRx+=(-.30-I.elbRx)*_amt;
        I.armLz+=(-.20-I.armLz)*_amt; I.armRz+=(.20-I.armRz)*_amt;
      }else if(ia.kind==="pat"){              /* 拍兜找东西 (A415): 低头双手轮着拍前兜后兜, 确认钥匙纸巾还在 */        var _pp=Math.sin(_t*7);
        I.headRx+=.40*_amt; I.headRy+=(Math.sin(_t*3.5)*.14-I.headRy)*_amt;
        I.torRx+=.10*_amt;
        I.armLx+=(-.16+_pp*.13-I.armLx)*_amt;
        I.armRx+=(-.16-_pp*.13-I.armRx)*_amt;
        I.elbLx+=(-.48-I.elbLx)*_amt; I.elbRx+=(-.48-I.elbRx)*_amt;
        I.armLz+=(.24-I.armLz)*_amt; I.armRz+=(-.24-I.armRz)*_amt;
        I.hipsX+=Math.sin(_t*3.5)*.02*_amt;
        I.hipsY-=.006*_amt;
      }else if(ia.kind==="neck"){             /* 活动脖子 (A416): 右手扶着脖子一侧, 头慢慢画圈, 肩跟着松 */        I.headRx+=(.20*Math.sin(_t*1.9)-.04)*_amt;
        I.headRz+=.30*Math.cos(_t*1.9)*_amt;
        I.headRy*=(1-.8*_amt);
        I.armRx+=(-.52-I.armRx)*_amt;
        I.elbRx+=(-2.42-I.elbRx)*_amt;
        I.armRz+=(.34-I.armRz)*_amt;          /* 右手搭到脖子边 */
        I.armLx+=(.12-I.armLx)*_amt; I.elbLx+=(-.24-I.elbLx)*_amt;
        I.armLz+=(-.08-I.armLz)*_amt;
        I.torRz+=.03*Math.cos(_t*1.9)*_amt;
        I.hipsY+=.006*Math.sin(_t*3.8)*_amt;
      }else if(ia.kind==="scratch"){          /* 挠头 (A417): 右手抬到头侧来回挠, 头歪着想事, 左手叉腰 */
        var _scr=Math.sin(_t*8);
        I.armRx+=(-2.35+_scr*.07-I.armRx)*_amt;
        I.elbRx+=(-.55+_scr*.13-I.elbRx)*_amt;
        I.armRz+=(.38+_scr*.05-I.armRz)*_amt;
        I.armLx+=(.10-I.armLx)*_amt; I.elbLx+=(-.92-I.elbLx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt;          /* 左手叉腰 */
        I.headRz-=.14*_amt; I.headRx+=.12*_amt;
        I.headRy+=(Math.sin(_t*1.3)*.10-I.headRy)*_amt;
        I.hipsX-=.02*_amt; I.kneeRx+=.06*_amt;
      }else if(ia.kind==="legshake"){         /* 抱臂抖腿 (A418): 双臂交叉抱住, 右脚尖点地脚跟高频抖, 头微微偏开不耐烦 */
        var _ls=typeof legShakePose==="function"?legShakePose(_t):[0,0,0];
        I.armLx+=(-.40-I.armLx)*_amt; I.armRx+=(-.40-I.armRx)*_amt;
        I.elbLx+=(-1.80-I.elbLx)*_amt; I.elbRx+=(-1.80-I.elbRx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt; I.armRz+=(-.30-I.armRz)*_amt;
        I.headRx+=.08*_amt;
        I.headRy+=(Math.sin(_t*.9)*.16-I.headRy)*_amt;   /* 左右瞟, 等得不耐烦 */
        I.hipsX+=.03*_amt; I.hipsY+=_ls[2]*_amt;
        I.kneeRx+=_ls[0]*_amt; I.ankRx+=_ls[1]*_amt;
        I.kneeLx+=.05*_amt;
      }else if(ia.kind==="kick"){             /* 低头踢石子 (A419): 头低着盯脚边, 右脚收回来再踢出去, 胳膊微张找平衡 */
        var _kp=typeof kickPebblePose==="function"?kickPebblePose(_t):[0,0,0];
        I.headRx+=.38*_amt; I.headRy*=(1-_amt); I.torRx+=.10*_amt;
        I.legRx+=(_kp[0]-I.legRx)*_amt;
        I.kneeRx+=_kp[1]*_amt; I.ankRx+=_kp[2]*_amt;
        I.kneeLx+=.06*_amt; I.hipsY-=.008*_amt;
        I.armLx+=(.14-I.armLx)*_amt; I.armRx+=(.14-I.armRx)*_amt;
        I.elbLx+=(-.34-I.elbLx)*_amt; I.elbRx+=(-.34-I.elbRx)*_amt;
        I.armLz+=(-.16-I.armLz)*_amt; I.armRz+=(.16-I.armRz)*_amt;
      }else if(ia.kind==="twist"){            /* 扭腰 (A420): 双手叉腰左右扭, 头慢半拍反向, 膝微弯 */
        var _tw=typeof waistTwistPose==="function"?waistTwistPose(_t):[0,0,0];
        I.armLx+=(.10-I.armLx)*_amt; I.armRx+=(.10-I.armRx)*_amt;
        I.elbLx+=(-.92-I.elbLx)*_amt; I.elbRx+=(-.92-I.elbRx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt; I.armRz+=(-.30-I.armRz)*_amt;
        I.torRy+=_tw[0]*_amt; I.hipsRy+=_tw[1]*_amt;
        I.headRy+=(_tw[2]-I.headRy)*_amt; I.headRx+=.04*_amt;
        I.kneeLx+=.08*_amt; I.kneeRx+=.08*_amt; I.hipsY-=.010*_amt;
      }else if(ia.kind==="shrug"){            /* 耸肩放松 (A421): 双肩一耸一落摊手, 头往肩里缩 */
        var _sh=typeof shoulderShrugPose==="function"?shoulderShrugPose(_t):[0,0];
        I.armLx+=(-.22-I.armLx)*_amt; I.armRx+=(-.22-I.armRx)*_amt;
        I.elbLx+=(-.75-_sh[1]-I.elbLx)*_amt;
        I.elbRx+=(-.75-_sh[1]-I.elbRx)*_amt;
        I.armLz+=(-.24-.14*_sh[0]-I.armLz)*_amt;
        I.armRz+=(.24+.14*_sh[0]-I.armRz)*_amt;
        I.headRx+=.10*_sh[0]*_amt; I.hipsY-=.012*_sh[0]*_amt;
        I.headRy*=(1-.7*_amt); I.torRx+=.03*_amt;
      }else if(ia.kind==="gaze"){             /* 仰头看天发呆 (A422): 叉腰仰头, 重心慢慢晃, 深呼吸 */
        I.armLx+=(.10-I.armLx)*_amt; I.armRx+=(.10-I.armRx)*_amt;
        I.elbLx+=(-.92-I.elbLx)*_amt; I.elbRx+=(-.92-I.elbRx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt; I.armRz+=(-.30-I.armRz)*_amt;
        I.headRx-=.34*_amt; I.torRx-=.05*_amt;
        I.headRy+=(Math.sin(_t*.5)*.14-I.headRy)*_amt;
        I.hipsX+=Math.sin(_t*.8)*.022*_amt;
        I.chest+=.02*Math.sin(_t*1.4)*_amt;
        I.kneeRx+=.05*_amt;
      }else if(ia.kind==="wave"){             /* 挥手打招呼 (A423): 右手举过头左右挥, 左手揣兜, 头一点一点 */
        var _wv=typeof wavePose==="function"?wavePose(_t):[0,0];
        I.armRx+=(-2.52-I.armRx)*_amt;
        I.elbRx+=(-.38+_wv[0]*.36-I.elbRx)*_amt;
        I.armRz+=(.34+_wv[0]*.16-I.armRz)*_amt;
        I.armLx+=(.14-I.armLx)*_amt; I.elbLx+=(-.58-I.elbLx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt;
        I.headRx+=(-.06+_wv[1])*_amt;
        I.headRy*=(1-.8*_amt); I.headRz-=.06*_amt;
        I.hipsY+=.010*_amt; I.kneeRx+=.04*_amt;
      }else if(ia.kind==="pace"){             /* 原地踱步 (A424): 双脚轮着探小步, 双手揣兜, 低头看着脚边等 */
        var _pc=typeof pacePose==="function"?pacePose(_t):[0,0,0,0,0,0,0];
        I.legLx+=(_pc[0]-I.legLx)*_amt;
        I.legRx+=(_pc[1]-I.legRx)*_amt;
        I.kneeLx+=_pc[2]*_amt; I.kneeRx+=_pc[3]*_amt;
        I.ankLx-=_pc[2]*.55*_amt; I.ankRx-=_pc[3]*.55*_amt;
        I.hipsX+=_pc[4]*_amt; I.hipsY+=_pc[5]*_amt;
        I.hipsRy+=_pc[6]*_amt; I.torRy-=_pc[6]*.6*_amt;
        I.armLx+=(.14-I.armLx)*_amt; I.armRx+=(.14-I.armRx)*_amt;
        I.elbLx+=(-.58-I.elbLx)*_amt; I.elbRx+=(-.58-I.elbRx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt; I.armRz+=(-.05-I.armRz)*_amt;
        I.headRx+=.22*_amt; I.headRy*=(1-.8*_amt);
      }else if(ia.kind==="swing"){            /* 甩胳膊活动肩 (A425): 双臂前后交替甩, 躯干跟着转, 膝盖微弹 */
        var _as=typeof armSwingPose==="function"?armSwingPose(_t):[0,0,0,0];
        I.armLx+=(_as[0]-I.armLx)*_amt;
        I.armRx+=(_as[1]-I.armRx)*_amt;
        I.elbLx+=(-.28-Math.max(0,-_as[0])*.35-I.elbLx)*_amt;
        I.elbRx+=(-.28-Math.max(0,-_as[1])*.35-I.elbRx)*_amt;
        I.armLz+=(-.10-I.armLz)*_amt; I.armRz+=(.10-I.armRz)*_amt;
        I.torRy+=_as[2]*_amt; I.hipsY+=_as[3]*_amt;
        I.kneeLx+=.07*_amt; I.kneeRx+=.07*_amt;
        I.headRx+=.03*_amt; I.headRy*=(1-.7*_amt);
      }else if(ia.kind==="squat"){            /* 蹲下等人 (A426): 蹲稳了前臂搭在膝盖上垂着, 头抬起来左右看人来没来 */
        var _sq=typeof squatPose==="function"?squatPose(_t):[0,0,0,0,0];
        I.hipsY-=_sq[0]*_amt; I.hipsX+=_sq[4]*_amt;
        I.legLx+=(_sq[1]-I.legLx)*_amt;
        I.legRx+=(_sq[1]-I.legRx)*_amt;
        I.legLz+=(-.17-I.legLz)*_amt; I.legRz+=(.17-I.legRz)*_amt;
        I.kneeLx+=_sq[2]*_amt; I.kneeRx+=_sq[2]*_amt;
        I.ankLx+=_sq[3]*_amt; I.ankRx+=_sq[3]*_amt;
        I.torRx+=.34*_amt;
        I.headRx-=.16*_amt;
        I.headRy+=(Math.sin(_t*.9)*.30-I.headRy)*_amt;   /* 左右看人 */
        I.armLx+=(-.58-I.armLx)*_amt; I.armRx+=(-.58-I.armRx)*_amt;
        I.elbLx+=(-.28-I.elbLx)*_amt; I.elbRx+=(-.28-I.elbRx)*_amt;
        I.armLz+=(-.30-I.armLz)*_amt; I.armRz+=(.30-I.armRz)*_amt;
      }else if(ia.kind==="hairtie"){          /* 重新扎马尾 (A427): 双手拢到脑后一下一下收紧, 马尾跟着抬起来, 头低着 */
        var _ht=typeof hairTiePose==="function"?hairTiePose(_t):[0,0,0];
        I.armLx+=(-2.72+_ht[0]*.06-I.armLx)*_amt;
        I.armRx+=(-2.72+_ht[0]*.06-I.armRx)*_amt;
        I.elbLx+=(-1.30+_ht[0]*.16-I.elbLx)*_amt;
        I.elbRx+=(-1.30+_ht[0]*.16-I.elbRx)*_amt;
        I.armLz+=(-.42-I.armLz)*_amt; I.armRz+=(.42-I.armRz)*_amt;
        I.headRx+=_ht[2]*_amt; I.headRy*=(1-.8*_amt);
        I.torRx+=.06*_amt; I.hipsY+=.012*_amt;
        I.kneeLx*=(1-_amt); I.kneeRx*=(1-_amt);
        if(u.ponytail){                       /* 马尾被拢起来 (风摆每帧先重设, 这里叠加) */
          u.ponytail.rotation.x-=_ht[1]*_amt;
          u.ponytail.rotation.z+=_ht[0]*.07*_amt;
        }
      }else if(ia.kind==="sole"){             /* 抬脚看鞋底 (A428): 右脚往后抬起来, 扭身低头看鞋底粘了什么, 脚尖抖两下 */
        var _so=typeof soleCheckPose==="function"?soleCheckPose(_t):[0,0,0,0];
        I.legRx+=(_so[0]-I.legRx)*_amt;
        I.kneeRx+=_so[1]*_amt; I.ankRx+=_so[2]*_amt;
        I.kneeLx+=.08*_amt; I.hipsX-=.035*_amt; I.hipsY-=.012*_amt;
        I.torRy+=_so[3]*_amt; I.torRx+=.10*_amt;
        I.headRy+=(.55-I.headRy)*_amt;        /* 扭头看向抬起的脚 */
        I.headRx+=.30*_amt;
        I.armLx+=(.16-I.armLx)*_amt; I.armRx+=(-.20-I.armRx)*_amt;
        I.elbLx+=(-.42-I.elbLx)*_amt; I.elbRx+=(-.42-I.elbRx)*_amt;
        I.armLz+=(-.34-I.armLz)*_amt; I.armRz+=(.20-I.armRz)*_amt;
      }else if(ia.kind==="behind"){           /* 背手等人 (A429): 双手背到身后, 轻轻晃着左右看人来没来 */
        var _bb=typeof behindBackPose==="function"?behindBackPose(_t):[0,0,0];
        I.armLx+=(.38-I.armLx)*_amt; I.armRx+=(.38-I.armRx)*_amt;
        I.elbLx+=(-.55-I.elbLx)*_amt; I.elbRx+=(-.55-I.elbRx)*_amt;
        I.armLz+=(.20-I.armLz)*_amt; I.armRz+=(-.20-I.armRz)*_amt;
        I.torRx-=.03*_amt; I.chest+=_bb[2]*_amt;
        I.headRy+=(_bb[1]-I.headRy)*_amt; I.headRx-=.04*_amt;
        I.hipsX+=_bb[0]*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="earbud"){           /* 戴耳机 (A430): 右手抬到耳边按一按, 头往手那边歪, 左手揣兜 */
        var _eb=typeof earbudPose==="function"?earbudPose(_t):[0,0];
        I.armRx+=(-.35-I.armRx)*_amt;
        I.elbRx+=(-2.45+_eb[0]*.18-I.elbRx)*_amt;
        I.armRz+=(.40-I.armRz)*_amt;
        I.armLx+=(.14-I.armLx)*_amt; I.elbLx+=(-.58-I.elbLx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt;
        I.headRz-=_eb[1]*_amt; I.headRx+=.08*_amt;
        I.headRy*=(1-.8*_amt); I.torRx+=.03*_amt;
      }else if(ia.kind==="ankle"){            /* 转脚踝 (A431): 右脚脚尖点地画圈, 低头看着, 胳膊微张找平衡 */
        var _an=typeof ankleCirclePose==="function"?ankleCirclePose(_t):[.2,-.38,.1];
        I.legRx+=(-.16-I.legRx)*_amt;
        I.kneeRx+=_an[0]*_amt; I.ankRx+=_an[1]*_amt;
        I.legRz+=(_an[2]-I.legRz)*_amt;
        I.kneeLx+=.06*_amt; I.hipsX-=.030*_amt; I.hipsY-=.008*_amt;
        I.headRx+=.28*_amt; I.headRy*=(1-.8*_amt);
        I.armLx+=(.10-I.armLx)*_amt; I.armRx+=(.10-I.armRx)*_amt;
        I.elbLx+=(-.40-I.elbLx)*_amt; I.elbRx+=(-.40-I.elbRx)*_amt;
        I.armLz+=(-.24-I.armLz)*_amt; I.armRz+=(.24-I.armRz)*_amt;
      }else if(ia.kind==="wrist"){            /* 转手腕 (A432): 右手握着左手腕, 左手慢慢转圈, 低头看着 */
        var _wr=typeof wristCirclePose==="function"?wristCirclePose(_t):[0,0,.22];
        I.armLx+=(-.55-I.armLx)*_amt; I.armRx+=(-.62-I.armRx)*_amt;
        I.elbLx+=(-1.15+_wr[1]-I.elbLx)*_amt;
        I.elbRx+=(-1.35-I.elbRx)*_amt;
        I.armLz+=(.18+_wr[0]*.07-I.armLz)*_amt;
        I.armRz+=(-.18+_wr[0]*.04-I.armRz)*_amt;
        I.headRx+=_wr[2]*_amt; I.headRy*=(1-.8*_amt);
        I.torRx+=.04*_amt;
      }else if(ia.kind==="chin"){             /* 托下巴想事 (A433): 右手托下巴, 左手抱着右肘, 头歪着出神 */
        var _ct=typeof chinThinkPose==="function"?chinThinkPose(_t):[0,.1,0];
        I.armRx+=(-.45-I.armRx)*_amt;
        I.elbRx+=(-2.35-I.elbRx)*_amt;
        I.armRz+=(-.08-I.armRz)*_amt;
        I.armLx+=(-.30-I.armLx)*_amt;
        I.elbLx+=(-1.55-I.elbLx)*_amt;
        I.armLz+=(.28-I.armLz)*_amt;
        I.headRx+=(.16+_ct[0])*_amt; I.headRz+=_ct[1]*_amt;
        I.headRy*=(1-.7*_amt); I.torRx+=.05*_amt;
        I.hipsX+=_ct[2]*_amt; I.kneeLx+=.10*_amt; I.ankLx-=.07*_amt;
      }else if(ia.kind==="calf"){             /* 压腿拉伸 (A434): 右脚后撤脚跟踩实, 双手撑左大腿, 轻轻弹着压小腿 */
        var _cf=typeof calfStretchPose==="function"?calfStretchPose(_t):[.48,.34,.16,-.052];
        I.legRx+=(_cf[0]-I.legRx)*_amt;
        I.kneeRx*=(1-_amt); I.ankRx+=(.38-I.ankRx)*_amt;
        I.legLx+=(-.22-I.legLx)*_amt;
        I.kneeLx+=_cf[1]*_amt; I.ankLx-=.14*_amt;
        I.hipsY+=_cf[3]*_amt; I.hipsX-=.02*_amt;
        I.torRx+=_cf[2]*_amt;
        I.armLx+=(-.52-I.armLx)*_amt; I.armRx+=(-.52-I.armRx)*_amt;
        I.elbLx+=(-.48-I.elbLx)*_amt; I.elbRx+=(-.48-I.elbRx)*_amt;
        I.armLz+=(-.10-I.armLz)*_amt; I.armRz+=(.10-I.armRz)*_amt;
        I.headRx+=.12*_amt; I.headRy*=(1-.8*_amt);
      }else if(ia.kind==="push"){             /* 推眼镜 (A435): 右手抬到鼻梁推两下, 滑下去的镜框真推回去 */
        var _gp=typeof glassesPushPose==="function"?glassesPushPose(_t):[0,.06];
        I.armRx+=(-.68-I.armRx)*_amt;
        I.elbRx+=(-2.42+_gp[0]*.14-I.elbRx)*_amt;
        I.armRz+=(-.06-I.armRz)*_amt;
        I.armLx+=(.10-I.armLx)*_amt; I.elbLx+=(-.45-I.elbLx)*_amt;
        I.armLz+=(-.08-I.armLz)*_amt;
        I.headRx+=_gp[1]*_amt; I.headRy*=(1-.85*_amt);
        I.torRx+=.03*_amt;
        if(_amt>.3&&u._gSlip)u._gSlip*=Math.exp(-dt*7);   /* 推的那下镜框回鼻梁 (A396) */
      }else if(ia.kind==="selfie"){           /* 举手机自拍 (A436): 右手举高找角度, 左手脸边比耶, 头歪着 */
        var _sf=typeof selfiePose==="function"?selfiePose(_t):[0,.14,0];
        I.armRx+=(-2.15+_sf[0]*.10-I.armRx)*_amt;
        I.elbRx+=(-.38+_sf[0]*.08-I.elbRx)*_amt;
        I.armRz+=(.34-I.armRz)*_amt;
        I.armLx+=(-.55-I.armLx)*_amt;
        I.elbLx+=(-2.30-I.elbLx)*_amt;
        I.armLz+=(-.30-I.armLz)*_amt;
        I.headRz-=_sf[1]*_amt; I.headRx-=.06*_amt;
        I.headRy+=(.18-I.headRy)*_amt; I.torRy-=.10*_amt;
        I.hipsY+=_sf[2]*_amt;
      }else if(ia.kind==="lookback"){         /* 扭头往后看 (A437): 听见有人喊, 上身头一起扭过去停一停 */
        var _lb=typeof lookBackPose==="function"?lookBackPose(_t):[0,0,0];
        I.torRy+=_lb[0]*_amt;
        I.headRy+=( _lb[1]-I.headRy)*_amt;
        I.headRx-=.04*_amt;
        I.hipsX+=_lb[2]*_amt; I.hipsRz+=.04*_amt;
        I.armLx+=(.12-I.armLx)*_amt; I.armRx+=(.18-I.armRx)*_amt;
        I.elbLx+=(-.50-I.elbLx)*_amt; I.elbRx+=(-.62-I.elbRx)*_amt;
        I.armLz+=(-.10-I.armLz)*_amt; I.armRz+=(.16-I.armRz)*_amt;
        I.kneeLx+=.08*_amt; I.ankLx-=.06*_amt;
      }else if(ia.kind==="zip"){              /* 整理拉链 (A438): 低头右手捏拉链头往上拉, 左手拽着下摆 */
        var _zp=typeof zipperTidyPose==="function"?zipperTidyPose(_t):[0,.30,0];
        I.armRx+=(-.35-_zp[0]*.25-I.armRx)*_amt;
        I.elbRx+=(-1.55+_zp[0]*.35-I.elbRx)*_amt;
        I.armRz+=(-.22-I.armRz)*_amt;
        I.armLx+=(-.30-I.armLx)*_amt;
        I.elbLx+=(-1.05-I.elbLx)*_amt;
        I.armLz+=(.22-I.armLz)*_amt;
        I.headRx+=_zp[1]*_amt; I.headRy*=(1-.85*_amt);
        I.torRx+=.06*_amt; I.chest+=_zp[2]*_amt;
      }else if(ia.kind==="dust"){             /* 拍裤腿灰 (A439): 弯腰双手轮着拍大腿裤腿, 头低着看拍干净没 */
        var _dp=typeof dustPantsPose==="function"?dustPantsPose(_t):[0,.42,.30];
        I.torRx+=_dp[1]*_amt; I.headRx+=_dp[2]*_amt;
        I.headRy*=(1-.8*_amt);
        I.hipsY-=.035*_amt; I.hipsX+=_dp[0]*.015*_amt;
        I.armLx+=(-.38+_dp[0]*.16-I.armLx)*_amt;
        I.armRx+=(-.38-_dp[0]*.16-I.armRx)*_amt;
        I.elbLx+=(-.25-I.elbLx)*_amt; I.elbRx+=(-.25-I.elbRx)*_amt;
        I.armLz+=(.14-I.armLz)*_amt; I.armRz+=(-.14-I.armRz)*_amt;
        I.kneeLx+=.16*_amt; I.kneeRx+=.16*_amt;
        I.ankLx-=.09*_amt; I.ankRx-=.09*_amt;
      }else if(ia.kind==="sigh"){             /* 叉腰叹气 (A440): 双手叉腰深吸一口气, 再垮肩低头长长叹出来 */
        var _sg=typeof sighPose==="function"?sighPose(_t):[0,0,0,0];
        I.armLx+=(.10-I.armLx)*_amt; I.armRx+=(.10-I.armRx)*_amt;
        I.elbLx+=(-.92-I.elbLx)*_amt; I.elbRx+=(-.92-I.elbRx)*_amt;
        I.armLz+=(.30+_sg[2]*.06-I.armLz)*_amt;
        I.armRz+=(-.30-_sg[2]*.06-I.armRz)*_amt;
        I.chest+=_sg[0]*_amt; I.headRx+=_sg[1]*_amt;
        I.headRy*=(1-.8*_amt); I.torRx+=_sg[3]*_amt;
        I.hipsY-=.020*_sg[2]*_amt;
        I.kneeLx+=.06*_amt; I.kneeRx+=.06*_amt;
      }else if(ia.kind==="shoulder"){         /* 揉肩膀 (A441): 右手搭到左肩一下一下捏, 头往那边歪, 左手揣兜 */
        var _sr=typeof shoulderRubPose==="function"?shoulderRubPose(_t):[0,0,.07];
        I.armRx+=(-.62+_sr[0]*.07-I.armRx)*_amt;
        I.elbRx+=(-2.05+_sr[1]*.16-I.elbRx)*_amt;
        I.armRz+=(-.42+_sr[0]*.05-I.armRz)*_amt;
        I.armLx+=(.14-I.armLx)*_amt; I.elbLx+=(-.58-I.elbLx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt;
        I.headRz+=_sr[2]*_amt; I.headRx+=.10*_amt;
        I.headRy*=(1-.8*_amt); I.torRy-=.08*_amt;
        I.hipsY-=.008*_sr[1]*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="hop"){              /* 原地小跳热身 (A442): 屈膝蓄势、双脚离地、落地缓冲, 胳膊跟着摆 */
        var _hp=typeof warmupHopPose==="function"?warmupHopPose(_t):[0,0,0,0];
        I.hipsY+=_hp[0]*_amt;
        I.kneeLx+=_hp[1]*_amt; I.kneeRx+=_hp[1]*_amt;
        I.ankLx+=_hp[2]*_amt; I.ankRx+=_hp[2]*_amt;
        I.legLz+=(-.05-I.legLz)*_amt; I.legRz+=(.05-I.legRz)*_amt;
        I.armLx+=(-.12-_hp[3]*.48-I.armLx)*_amt;
        I.armRx+=(-.12-_hp[3]*.48-I.armRx)*_amt;
        I.elbLx+=(-.34-Math.max(0,_hp[3])*.30-I.elbLx)*_amt;
        I.elbRx+=(-.34-Math.max(0,_hp[3])*.30-I.elbRx)*_amt;
        I.armLz+=(-.16-I.armLz)*_amt; I.armRz+=(.16-I.armRz)*_amt;
        I.torRx+=(.06+Math.max(0,-_hp[3])*.08)*_amt;
        I.headRx+=.05*_amt; I.headRy*=(1-.8*_amt);
      }else if(ia.kind==="cuff"){             /* 轮着拽袖口 (A443): 一只胳膊伸出来, 另一只手捏着袖口往下拽, 拽完换边 */
        var _ct2=typeof cuffTugPose==="function"?cuffTugPose(_t):[0,0,.30];
        var _wl=Math.max(0,_ct2[0]), _wr=Math.max(0,-_ct2[0]);
        I.armLx+=(-.46-.16*_wl+.04*_wr-I.armLx)*_amt;
        I.armRx+=(-.46-.16*_wr+.04*_wl-I.armRx)*_amt;
        I.elbLx+=(-1.18+.46*_wl+(-.37+_ct2[1]*.18)*_wr-I.elbLx)*_amt;
        I.elbRx+=(-1.18+.46*_wr+(-.37+_ct2[1]*.18)*_wl-I.elbRx)*_amt;
        I.armLz+=(.28-I.armLz)*_amt; I.armRz+=(-.28-I.armRz)*_amt;
        I.headRx+=_ct2[2]*_amt;
        I.headRy+=(_ct2[0]*.14-I.headRy)*_amt;
        I.torRx+=.07*_amt; I.hipsX+=_ct2[0]*.012*_amt;
        I.kneeRx+=.05*_amt;
      }else if(ia.kind==="facerub"){          /* 搓脸醒神 (A444): 双手捂住整张脸上下搓, 头跟着一点一点 */
        var _fr=typeof faceRubPose==="function"?faceRubPose(_t):[0,0,.14];
        I.armLx+=(-.68+_fr[0]*.10-I.armLx)*_amt;
        I.armRx+=(-.68+_fr[0]*.10-I.armRx)*_amt;
        I.elbLx+=(-2.08-_fr[0]*.16-I.elbLx)*_amt;
        I.elbRx+=(-2.08-_fr[0]*.16-I.elbRx)*_amt;
        I.armLz+=(.24-I.armLz)*_amt; I.armRz+=(-.24-I.armRz)*_amt;
        I.headRx+=_fr[2]*_amt; I.headRy*=(1-_amt);
        I.torRx+=.05*_amt; I.hipsY-=.006*_fr[1]*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="thigh"){            /* 捶大腿 (A445): 微微弯腰, 两只拳头轮着捶大腿, 头低着 */
        var _tp=typeof thighPoundPose==="function"?thighPoundPose(_t):[0,0,.17];
        var _pr=Math.max(0,_tp[0]), _pl=Math.max(0,-_tp[0]);
        I.torRx+=_tp[2]*_amt; I.headRx+=.24*_amt;
        I.headRy*=(1-.8*_amt);
        I.armRx+=(-.40+.22*_pr-.10*_pl-I.armRx)*_amt;
        I.armLx+=(-.40+.22*_pl-.10*_pr-I.armLx)*_amt;
        I.elbRx+=(-.30-.28*_pl-I.elbRx)*_amt;
        I.elbLx+=(-.30-.28*_pr-I.elbLx)*_amt;
        I.armRz+=(-.12-I.armRz)*_amt; I.armLz+=(.12-I.armLz)*_amt;
        I.hipsY-=(.014+.006*_tp[1])*_amt; I.hipsX+=_tp[0]*.010*_amt;
        I.kneeLx+=.11*_amt; I.kneeRx+=.11*_amt;
        I.ankLx-=.06*_amt; I.ankRx-=.06*_amt;
      }else if(ia.kind==="backbend"){         /* 扶腰后仰 (A446): 双手扶后腰慢慢往后仰, 挺胸抬头停一停再回来 */
        var _bb=typeof backBendPose==="function"?backBendPose(_t):[0,0,0];
        I.armLx+=(.36-I.armLx)*_amt; I.armRx+=(.36-I.armRx)*_amt;
        I.elbLx+=(-1.18-I.elbLx)*_amt; I.elbRx+=(-1.18-I.elbRx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt; I.armRz+=(-.30-I.armRz)*_amt;
        I.torRx-=.15*_bb[0]*_amt; I.chest+=_bb[1]*_amt;
        I.headRx+=_bb[2]*_amt; I.headRy*=(1-.8*_amt);
        I.hipsY+=.010*_bb[0]*_amt; I.hipsX+=.012*_bb[0]*_amt;
        I.kneeLx*=(1-.7*_amt); I.kneeRx*=(1-.7*_amt);
      }else if(ia.kind==="palmstretch"){     /* 十指交叉推掌 (A447): 双手在胸前十指交叉, 掌心朝外慢慢往前推开 */
        var _ps=typeof palmStretchPose==="function"?palmStretchPose(_t):[0,0,0];
        I.armLx+=(-.62-.58*_ps[0]-I.armLx)*_amt;
        I.armRx+=(-.62-.58*_ps[0]-I.armRx)*_amt;
        I.elbLx+=(-.95+.78*_ps[0]-I.elbLx)*_amt;
        I.elbRx+=(-.95+.78*_ps[0]-I.elbRx)*_amt;
        I.armLz+=(.20-.04*_ps[0]-I.armLz)*_amt;
        I.armRz+=(-.20+.04*_ps[0]-I.armRz)*_amt;
        I.headRx+=_ps[2]*_amt; I.headRy*=(1-.8*_amt);
        I.torRx+=.05*_ps[0]*_amt; I.chest+=_ps[1]*_amt;
        I.hipsY-=.006*_ps[0]*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="toescuff"){        /* 脚尖蹭地 (A448): 右脚尖点地左右蹭, 双手揣兜低头看着 */
        var _ts=typeof toeScuffPose==="function"?toeScuffPose(_t):[0,0,.30];
        I.legRx+=(-.20-I.legRx)*_amt;
        I.legRz+=(.10+_ts[0]*.11-I.legRz)*_amt;
        I.kneeRx+=(.30+.08*_ts[1])*_amt;
        I.ankRx+=(-.46+.05*_ts[1])*_amt;
        I.kneeLx+=.07*_amt; I.hipsX-=.032*_amt; I.hipsY-=.010*_amt;
        I.armLx+=(.14-I.armLx)*_amt; I.armRx+=(.14-I.armRx)*_amt;
        I.elbLx+=(-.58-I.elbLx)*_amt; I.elbRx+=(-.58-I.elbRx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt; I.armRz+=(-.05-I.armRz)*_amt;
        I.torRx+=.08*_amt; I.headRx+=_ts[2]*_amt;
        I.headRy+=(_ts[0]*.10-I.headRy)*_amt;
      }else if(ia.kind==="heelrock"){        /* 前后倒脚掌 (A449): 双手揣兜, 脚跟脚尖前后倒着晃, 左右看着等人 */
        var _hr=typeof heelToeRockPose==="function"?heelToeRockPose(_t):[0,-.10,0,0];
        I.armLx+=(.14-I.armLx)*_amt; I.armRx+=(.14-I.armRx)*_amt;
        I.elbLx+=(-.58-I.elbLx)*_amt; I.elbRx+=(-.58-I.elbRx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt; I.armRz+=(-.05-I.armRz)*_amt;
        I.ankLx+=_hr[1]*_amt; I.ankRx+=_hr[1]*_amt;
        I.kneeLx+=(.05+.025*Math.abs(_hr[0]))*_amt;
        I.kneeRx+=(.05+.025*Math.abs(_hr[0]))*_amt;
        I.hipsY+=_hr[2]*_amt; I.hipsX+=Math.sin(_t*.55)*.012*_amt;
        I.torRx+=_hr[3]*_amt; I.headRx+=(.05-.02*_hr[0])*_amt;
        I.headRy+=(Math.sin(_t*.7)*.18-I.headRy)*_amt;
      }else if(ia.kind==="knuckle"){          /* 掰手指 (A450): 双手胸前轮着压手指, 低头看着掰 */
        var _kc=typeof knuckleCrackPose==="function"?knuckleCrackPose(_t):[0,0,.26];
        var _kl=Math.max(0,_kc[0]), _kr=Math.max(0,-_kc[0]);
        I.armLx+=(-.58-.10*_kl+.06*_kr-I.armLx)*_amt;
        I.armRx+=(-.58-.10*_kr+.06*_kl-I.armRx)*_amt;
        I.elbLx+=(-1.32-.30*_kr+.18*_kl-I.elbLx)*_amt;
        I.elbRx+=(-1.32-.30*_kl+.18*_kr-I.elbRx)*_amt;
        I.armLz+=(.22-I.armLz)*_amt; I.armRz+=(-.22-I.armRz)*_amt;
        I.headRx+=_kc[2]*_amt;
        I.headRy+=(_kc[0]*.08-I.headRy)*_amt;
        I.torRx+=.06*_amt; I.hipsY-=.005*_kc[1]*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="crossleg"){         /* 交叉腿站 (A451): 右腿交叉到左腿前脚尖点地, 双手揣兜慢慢晃 */
        var _cl=typeof crossLegPose==="function"?crossLegPose(_t):[0,.010,0];
        I.armLx+=(.14-I.armLx)*_amt; I.armRx+=(.14-I.armRx)*_amt;
        I.elbLx+=(-.58-I.elbLx)*_amt; I.elbRx+=(-.58-I.elbRx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt; I.armRz+=(-.05-I.armRz)*_amt;
        I.legRx+=(-.14-I.legRx)*_amt;
        I.legRz+=(-.17-I.legRz)*_amt;         /* 右腿往左交叉过去 */
        I.kneeRx+=.20*_amt; I.ankRx-=.34*_amt;   /* 脚尖点地 */
        I.kneeLx+=.06*_amt; I.legLz+=.03*_amt;
        I.hipsX+=(-.040+_cl[0]*.014)*_amt;    /* 重心压在左腿上慢慢晃 */
        I.hipsY-=_cl[1]*_amt; I.hipsRz+=.045*_amt;
        I.torRz-=.02*_amt; I.headRx+=.04*_amt;
        I.headRy+=(_cl[2]-I.headRy)*_amt;     /* 左右扫着看来没来 */
      }else if(ia.kind==="nailpick"){         /* 抠指甲 (A452): 双手凑在身前低头抠倒刺, 肩缩着 */
        var _np=typeof nailPickPose==="function"?nailPickPose(_t):[0,0,.38];
        I.armLx+=(-.50-I.armLx)*_amt;
        I.armRx+=(-.50+_np[0]*.045-I.armRx)*_amt;
        I.elbLx+=(-1.18-I.elbLx)*_amt;
        I.elbRx+=(-1.24+_np[0]*.10-I.elbRx)*_amt;
        I.armLz+=(.20-I.armLz)*_amt; I.armRz+=(-.20-I.armRz)*_amt;
        I.headRx+=_np[2]*_amt; I.headRy*=(1-.85*_amt);
        I.torRx+=.09*_amt; I.hipsX+=.016*_amt;
        I.kneeLx+=.06*_amt; I.kneeRx+=.03*_amt;
      }else if(ia.kind==="balance"){          /* 单脚站 (A453): 右腿抬起来弯着, 双臂张开晃着找平衡, 头还左右看着等人 */
        var _bl=typeof balancePose==="function"?balancePose(_t):[0,0,0];
        I.legRx+=(-.55-I.legRx)*_amt;         /* 右大腿抬起来 */
        I.kneeRx+=.95*_amt; I.ankRx-=.30*_amt;   /* 小腿垂着、脚尖绷着 */
        I.kneeLx+=.08*_amt; I.legLz+=.02*_amt;
        I.hipsX+=(-.035+_bl[0]*.016)*_amt;    /* 重心压左腿上晃 */
        I.hipsRz+=.05*_amt; I.hipsY+=.008*_amt;
        I.armLz+=(.80+.16*_bl[0]-I.armLz)*_amt;   /* 双臂张开扑腾 */
        I.armRz+=(-.80+.16*_bl[0]-I.armRz)*_amt;
        I.armLx+=(-.15+.10*_bl[0]-I.armLx)*_amt;
        I.armRx+=(-.15-.10*_bl[0]-I.armRx)*_amt;
        I.elbLx+=(-.25-I.elbLx)*_amt; I.elbRx+=(-.25-I.elbRx)*_amt;
        I.torRz+=.06*_bl[0]*_amt; I.torRx+=.04*_amt;
        I.headRx+=.06*_amt;
        I.headRy+=(_bl[2]-I.headRy)*_amt;     /* 晃着还不忘看人来没来 */
      }else if(ia.kind==="noserub"){          /* 揉鼻子 (A454): 右手抬到鼻子前左右蹭, 低着头, 左手揣兜 */
        var _nr=typeof noseRubPose==="function"?noseRubPose(_t):[0,0,.30];
        I.armRx+=(-.48-I.armRx)*_amt;
        I.elbRx+=(-2.35-I.elbRx)*_amt;        /* 手够到鼻子 */
        I.armRz+=(-.12+.05*_nr[0]-I.armRz)*_amt;   /* 左右蹭 */
        I.armLx+=(.14-I.armLx)*_amt; I.elbLx+=(-.58-I.elbLx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt;
        I.headRx+=_nr[2]*_amt;
        I.headRy+=(.05*_nr[0]-I.headRy)*_amt;   /* 头跟着手蹭 */
        I.torRx+=.05*_amt; I.hipsY-=.004*_nr[1]*_amt;
        I.kneeLx+=.04*_amt; I.kneeRx+=.04*_amt;
      }else if(ia.kind==="armstretch"){       /* 抱肘拉伸 (A455): 右臂横过胸前, 左手抱着右肘往里拉, 身子跟着转一点 */
        var _as=typeof armStretchPose==="function"?armStretchPose(_t):[0,0,0];
        I.armRx+=(-.62-I.armRx)*_amt;
        I.elbRx+=(-.35-I.elbRx)*_amt;         /* 右臂基本伸直横在胸前 */
        I.armRz+=(.45+.18*_as[0]-I.armRz)*_amt;   /* 往左拉过胸口 */
        I.armLx+=(-.55-I.armLx)*_amt;
        I.elbLx+=(-1.15-.15*_as[0]-I.elbLx)*_amt;   /* 左手抱住右肘 */
        I.armLz+=(-.30-I.armLz)*_amt;
        I.torRy+=_as[1]*_amt; I.torRx+=.03*_amt;
        I.headRy+=(-.18-I.headRy)*_amt;       /* 头转向拉的那边 */
        I.headRz+=_as[2]*_amt; I.headRx+=.05*_amt;
        I.hipsX+=.02*_amt; I.kneeLx+=.05*_amt; I.kneeRx+=.03*_amt;
      }else if(ia.kind==="backscratch"){      /* 挠背 (A456): 右手反到背后上下挠, 身子跟着扭, 头偏过来看 */
        var _bs=typeof backScratchPose==="function"?backScratchPose(_t):[0,0,0];
        I.armRx+=(.55-I.armRx)*_amt;         /* 右臂绕到身后 */
        I.elbRx+=(-1.20+_bs[0]*.24-I.elbRx)*_amt;   /* 前臂贴着后背上下挠 */
        I.armRz+=(-.30-I.armRz)*_amt;
        I.armLx+=(.14-I.armLx)*_amt; I.elbLx+=(-.58-I.elbLx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt;         /* 左手揣兜 */
        I.torRy+=_bs[2]*_amt; I.torRx+=.06*_amt;
        I.headRy+=(.22-I.headRy)*_amt;       /* 头偏过去, 像在够痒处 */
        I.headRz-=.06*_amt; I.headRx+=.06*_amt;
        I.hipsX+=.02*_amt; I.hipsY-=.004*_bs[1]*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.04*_amt;
      }else if(ia.kind==="handflick"){        /* 甩手 (A457): 右手垂着快速甩几下活动开, 左手揣兜左右看着等人 */
        var _hf=typeof handFlickPose==="function"?handFlickPose(_t):[0,0,0];
        I.armRx+=(.06+_hf[0]*.15-I.armRx)*_amt;
        I.elbRx+=(-.16+_hf[0]*.32-I.elbRx)*_amt;   /* 手腕带着前臂甩 */
        I.armRz+=(-.32-I.armRz)*_amt;        /* 离身子远一点甩得开 */
        I.armLx+=(.14-I.armLx)*_amt; I.elbLx+=(-.58-I.elbLx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt;
        I.headRy+=(_hf[2]-I.headRy)*_amt;    /* 甩着还不忘看人来没来 */
        I.headRx+=.05*_amt; I.torRz+=.02*_hf[0]*_amt;
        I.hipsX+=(.03+_hf[0]*.005)*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.04*_amt;
      }else if(ia.kind==="blowfringe"){       /* 吹刘海 (A458): 双手揣兜仰起头一口一口吹, 刘海挡眼也懒得抬手 */
        var _bf=typeof blowFringePose==="function"?blowFringePose(_t):[0,0,0];
        I.armLx+=(.14-I.armLx)*_amt; I.armRx+=(.14-I.armRx)*_amt;
        I.elbLx+=(-.58-I.elbLx)*_amt; I.elbRx+=(-.58-I.elbRx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt; I.armRz+=(-.05-I.armRz)*_amt;
        I.headRx+=_bf[1]*_amt;               /* 仰头往上吹 */
        I.headRy+=(Math.sin(_t*.6)*.14-I.headRy)*_amt;
        I.chest+=_bf[2]*_amt; I.torRx-=.04*_bf[0]*_amt;
        I.hipsX+=.035*_amt; I.hipsRz+=.05*_amt;
        I.legLz+=.06*_amt; I.kneeLx+=.10*_amt; I.kneeRx+=.04*_amt;
      }else if(ia.kind==="sidebend"){         /* 侧弯腰 (A459): 左手叉腰, 右臂举过头往左边弯, 弯到底停一停再回来 */
        var _sb=typeof sideBendPose==="function"?sideBendPose(_t):[0,0,0];
        I.armRx+=(-2.72-I.armRx)*_amt;        /* 右臂举过头 */
        I.elbRx+=(-.18-I.elbRx)*_amt;
        I.armRz+=(.30+.35*_sb[0]-I.armRz)*_amt;   /* 往左边够过去 */
        I.armLx+=(.08-I.armLx)*_amt;
        I.elbLx+=(-.95-I.elbLx)*_amt;         /* 左手叉腰、肘往外支 */
        I.armLz+=(.55-I.armLz)*_amt;
        I.torRz+=_sb[1]*_amt; I.headRz+=_sb[2]*_amt;
        I.headRx+=.04*_amt;
        I.headRy+=(Math.sin(_t*.6)*.16-I.headRy)*_amt;   /* 弯着还左右看着等人 */
        I.hipsX-=.03*_sb[0]*_amt;             /* 胯往反方向顶出去 */
        I.legLz+=.05*_amt; I.kneeLx+=.06*_amt; I.kneeRx+=.04*_amt;
      }else if(ia.kind==="legswing"){         /* 摆腿 (A460): 双手扶胯, 右腿前后摆着活动髋, 低头看着腿 */
        var _ls=typeof legSwingPose==="function"?legSwingPose(_t):[0,.28,0];
        I.legRx+=(-.58*_ls[0]-I.legRx)*_amt;  /* 前摆后摆 */
        I.kneeRx+=_ls[1]*_amt;                /* 往后摆膝弯得多 */
        I.ankRx-=.18*_ls[0]*_amt;
        I.kneeLx+=.07*_amt; I.legLz+=.03*_amt;
        I.hipsX+=(-.04+_ls[2])*_amt;          /* 重心压左腿上跟着晃 */
        I.hipsRz+=.04*_amt; I.hipsY+=.006*Math.abs(_ls[0])*_amt;
        I.armLx+=(.06-I.armLx)*_amt; I.armRx+=(.06-I.armRx)*_amt;
        I.elbLx+=(-.85-I.elbLx)*_amt; I.elbRx+=(-.85-I.elbRx)*_amt;
        I.armLz+=(.50-I.armLz)*_amt; I.armRz+=(-.50-I.armRz)*_amt;   /* 双手扶胯、肘支开 */
        I.torRx+=.05*_amt;
        I.headRx+=(.20+.08*_ls[0]-I.headRx)*_amt;   /* 低头看着摆的腿 */
        I.headRy*=(1-.8*_amt);
      }else if(ia.kind==="temple"){           /* 揉太阳穴 (A461): 双手食指按着太阳穴画圈揉, 低着头, 肩缩着 */
        var _tm=typeof templeRubPose==="function"?templeRubPose(_t):[0,.5,.30];
        var _tc=Math.cos(_t*6.9);
        I.armLx+=(-.52+.035*_tm[0]-I.armLx)*_amt;   /* 手指画圈 */
        I.armRx+=(-.52-.035*_tm[0]-I.armRx)*_amt;
        I.elbLx+=(-2.18+.06*_tc-I.elbLx)*_amt;      /* 手够到太阳穴 */
        I.elbRx+=(-2.18-.06*_tc-I.elbRx)*_amt;
        I.armLz+=(.58-I.armLz)*_amt; I.armRz+=(-.58-I.armRz)*_amt;   /* 肘往外支开 */
        I.headRx+=_tm[2]*_amt;
        I.headRy+=(.03*_tm[0]-I.headRy)*_amt;       /* 头跟着揉的劲轻晃 */
        I.torRx+=.08*_amt; I.hipsY-=.005*_tm[1]*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="quad"){            /* 拉大腿 (A462): 右手反到身后抓右脚踝, 脚跟往屁股上拉, 左臂张开找平衡 */
        var _qd=typeof quadStretchPose==="function"?quadStretchPose(_t):[0,.5,0];
        I.legRx+=(.38+.06*_qd[0]-I.legRx)*_amt;   /* 大腿往后拉 */
        I.kneeRx+=(1.85+.12*_qd[0])*_amt;         /* 脚跟够向屁股 */
        I.ankRx-=.45*_amt;                        /* 脚尖绷着 */
        I.kneeLx+=.07*_amt; I.legLz+=.02*_amt;
        I.hipsX+=(-.035+_qd[2])*_amt;             /* 重心压左腿上晃 */
        I.hipsRz+=.05*_amt; I.hipsY-=.008*_qd[1]*_amt;
        I.armRx+=(.42-I.armRx)*_amt;              /* 右手反到身后抓脚踝 */
        I.elbRx+=(-.32-I.elbRx)*_amt;
        I.armRz+=(-.18-I.armRz)*_amt;
        I.armLz+=(.55-I.armLz)*_amt;              /* 左臂张开找平衡 */
        I.armLx+=(-.10-I.armLx)*_amt;
        I.elbLx+=(-.30-I.elbLx)*_amt;
        I.torRx+=.06*_amt; I.torRz+=.03*_qd[0]*_amt;
        I.headRx+=.05*_amt;
        I.headRy+=(Math.sin(_t*.6)*.18-I.headRy)*_amt;   /* 拉着还左右看着等人 */
      }else if(ia.kind==="belly"){           /* 摸肚子 (A463): 右手在肚子上画圈揉, 低着头, 左手揣兜, 饿了 */
        var _br=typeof bellyRubPose==="function"?bellyRubPose(_t):[0,.5,.26];
        var _bc=Math.cos(_t*5.0);
        I.armRx+=(-.34+.05*_br[0]-I.armRx)*_amt;   /* 手在肚子上画圈 */
        I.elbRx+=(-1.05+.10*_bc-I.elbRx)*_amt;
        I.armRz+=(-.10+.06*_br[0]-I.armRz)*_amt;
        I.armLx+=(.14-I.armLx)*_amt; I.elbLx+=(-.58-I.elbLx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt;
        I.headRx+=_br[2]*_amt;                    /* 低头看着肚子 */
        I.headRy+=(.04*_br[0]-I.headRy)*_amt;
        I.torRx+=.05*_amt; I.hipsX+=.03*_amt; I.hipsRz+=.045*_amt;
        I.legLz+=.05*_amt; I.kneeLx+=.08*_amt; I.kneeRx+=.04*_amt;
      }else if(ia.kind==="fingertap"){       /* 抱臂敲手指 (A464): 双臂抱在胸前, 右手手指在左胳膊上一下一下敲 */
        var _ft=typeof fingerTapPose==="function"?fingerTapPose(_t):[0,.4,0];
        I.armLx+=(-.42-I.armLx)*_amt;             /* 左臂横在胸前 */
        I.elbLx+=(-1.55-I.elbLx)*_amt;
        I.armLz+=(-.28-I.armLz)*_amt;
        I.armRx+=(-.46-I.armRx)*_amt;             /* 右臂抱过来 */
        I.elbRx+=(-1.62+.16*_ft[0]-I.elbRx)*_amt; /* 手指一下一下敲 */
        I.armRz+=(.30-I.armRz)*_amt;
        I.headRy+=(_ft[2]-I.headRy)*_amt;         /* 敲着还左右看着等人 */
        I.headRx+=.04*_amt; I.torRz+=.02*_ft[0]*_amt;
        I.hipsX+=.025*Math.sin(_t*.75)*_amt;      /* 重心跟着扫视倒 */
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="waistband"){       /* 提裤腰 (A465): 双手拽着裤腰两侧往上提, 低着头, 提一下身子跟着踮一下 */
        var _wb=typeof waistbandTugPose==="function"?waistbandTugPose(_t):[0,.35,.24];
        I.armLx+=(.10-I.armLx)*_amt; I.armRx+=(.10-I.armRx)*_amt;
        I.elbLx+=(-.72-.30*_wb[0]-I.elbLx)*_amt;   /* 往上提肘弯起来 */
        I.elbRx+=(-.72-.30*_wb[0]-I.elbRx)*_amt;
        I.armLz+=(.36-I.armLz)*_amt; I.armRz+=(-.36-I.armRz)*_amt;   /* 肘往外支 */
        I.headRx+=_wb[2]*_amt; I.headRy*=(1-.8*_amt);
        I.torRx+=.05*_amt; I.hipsY+=.010*_wb[0]*_amt;
        I.hipsX+=.02*Math.sin(_t*1.3)*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="browpinch"){       /* 捏眉心 (A466): 右手捏着眉心鼻梁慢慢捏, 左手抱肘, 低着头想事 */
        var _bp=typeof browPinchPose==="function"?browPinchPose(_t):[0,.5,.30];
        I.armRx+=(-.50-I.armRx)*_amt;
        I.elbRx+=(-2.42+.08*_bp[0]-I.elbRx)*_amt;   /* 手够到眉心、一捏一松 */
        I.armRz+=(-.10-I.armRz)*_amt;
        I.armLx+=(-.40-I.armLx)*_amt;               /* 左手抱右肘 */
        I.elbLx+=(-1.45-I.elbLx)*_amt;
        I.armLz+=(-.26-I.armLz)*_amt;
        I.headRx+=_bp[2]*_amt; I.headRy*=(1-.85*_amt);
        I.headRz+=.04*_amt; I.torRx+=.07*_amt;
        I.hipsY-=.005*_bp[1]*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="fingercount"){     /* 数手指 (A467): 左手摊在身前, 右手一根一根点着数, 头跟着点 */
        var _fc=typeof fingerCountPose==="function"?fingerCountPose(_t):[0,0,.30];
        I.armLx+=(-.55-I.armLx)*_amt;               /* 左手摊开 */
        I.elbLx+=(-1.15-I.elbLx)*_amt;
        I.armLz+=(.18-I.armLz)*_amt;
        I.armRx+=(-.58+.06*_fc[0]-I.armRx)*_amt;    /* 右手跟着数过去 */
        I.elbRx+=(-1.28+.22*_fc[1]-I.elbRx)*_amt;   /* 点一根压一下 */
        I.armRz+=(-.16+.10*_fc[0]-I.armRz)*_amt;
        I.headRx+=_fc[2]*_amt;
        I.headRy+=(.07*_fc[0]-I.headRy)*_amt;       /* 头跟着数到哪根 */
        I.torRx+=.07*_amt; I.hipsY-=.004*_fc[1]*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="earpick"){         /* 掏耳朵 (A468): 头往右歪, 右手抬到耳边转着掏, 左手叉腰 */
        var _ep=typeof earPickPose==="function"?earPickPose(_t):[0,.5,.20];
        I.armRx+=(-.30-I.armRx)*_amt;
        I.elbRx+=(-2.55+.14*_ep[0]-I.elbRx)*_amt;   /* 手够到耳朵、一转一转 */
        I.armRz+=(-.72-I.armRz)*_amt;               /* 肘往外支开 */
        I.armLx+=(.06-I.armLx)*_amt;                /* 左手叉腰 */
        I.elbLx+=(-.95-I.elbLx)*_amt;
        I.armLz+=(.62-I.armLz)*_amt;
        I.headRz-=_ep[2]*_amt;                      /* 头往掏的那边歪 */
        I.headRx+=.06*_amt; I.headRy*=(1-.8*_amt);
        I.torRz-=.04*_amt; I.hipsX+=.03*_amt; I.hipsRz+=.04*_amt;
        I.kneeLx+=.06*_amt; I.kneeRx+=.04*_amt;
      }else if(ia.kind==="neckrub"){         /* 揉后颈 (A469): 右手绕到脑后捏揉后颈, 低着头, 左手揣兜 */
        var _nr=typeof neckRubPose==="function"?neckRubPose(_t):[0,.5,.26];
        I.armRx+=(-.95-I.armRx)*_amt;               /* 右臂抬起来往脑后绕 */
        I.elbRx+=(-2.35+.18*_nr[0]-I.elbRx)*_amt;   /* 手在后颈一捏一松 */
        I.armRz+=(-.85-I.armRz)*_amt;               /* 肘支在头侧 */
        I.armLx+=(.14-I.armLx)*_amt; I.elbLx+=(-.58-I.elbLx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt;
        I.headRx+=_nr[2]*_amt;                      /* 低着头把后颈露出来 */
        I.headRy+=(.05*_nr[0]-I.headRy)*_amt;       /* 头跟着揉的劲轻晃 */
        I.torRx+=.06*_amt; I.hipsY-=.005*_nr[1]*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="shoeshake"){       /* 抖鞋 (A470): 右脚抬起来连抖几下抖沙子, 低头看着, 双臂微张找平衡 */
        var _ss=typeof shoeShakePose==="function"?shoeShakePose(_t):[0,.55,0];
        I.legRx+=(-.42-.10*_ss[0]-I.legRx)*_amt;    /* 右腿抬起来 */
        I.kneeRx+=(.85+.35*_ss[0])*_amt;            /* 膝盖跟着抖 */
        I.ankRx+=(.30-.55*_ss[0])*_amt;             /* 脚尖一抖一抖甩沙子 */
        I.kneeLx+=.08*_amt; I.legLz+=.02*_amt;
        I.hipsX+=(-.035+_ss[2])*_amt;               /* 重心压左腿上晃 */
        I.hipsRz+=.05*_amt; I.hipsY-=.006*_ss[1]*_amt;
        I.armLz+=(.42-I.armLz)*_amt; I.armRz+=(-.42-I.armRz)*_amt;
        I.armLx+=(-.08-I.armLx)*_amt; I.armRx+=(-.08-I.armRx)*_amt;
        I.elbLx+=(-.35-I.elbLx)*_amt; I.elbRx+=(-.35-I.elbRx)*_amt;
        I.torRx+=.09*_amt;
        I.headRx+=.34*_amt; I.headRy*=(1-.8*_amt);  /* 低头看着鞋 */
      }else if(ia.kind==="rollsleeve"){      /* 挽袖子 (A472): 一只胳膊伸出来, 另一只手捏着袖口往上挽, 挽完换边 */ 
        var _sr=typeof sleeveRollPose==="function"?sleeveRollPose(_t):[0,0,.28];
        var _sl=Math.max(0,_sr[0]), _srr=Math.max(0,-_sr[0]);
        I.armLx+=(-.50-.10*_sl+.06*_srr-I.armLx)*_amt;   /* 挽的那边胳膊伸直些 */
        I.armRx+=(-.50-.10*_srr+.06*_sl-I.armRx)*_amt;
        I.elbLx+=(-.38-.20*_sr[1]*_sl+(-1.35+.25*_sr[1])*_srr-I.elbLx)*_amt;
        I.elbRx+=(-.38-.20*_sr[1]*_srr+(-1.35+.25*_sr[1])*_sl-I.elbRx)*_amt;
        I.armLz+=(.30-.18*_srr-I.armLz)*_amt;   /* 挽的手往中间够 */
        I.armRz+=(-.30+.18*_sl-I.armRz)*_amt;
        I.headRx+=_sr[2]*_amt;
        I.headRy+=(_sr[0]*.14-I.headRy)*_amt;   /* 头跟着看挽哪边 */
        I.torRx+=.07*_amt; I.hipsX+=_sr[0]*.012*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
      }else if(ia.kind==="lunge"){           /* 弓步压腿 (A473): 左腿往前弓步, 右腿后蹬脚跟抬起, 双手撑左大腿轻轻弹压 */
        var _lg=typeof lungeStretchPose==="function"?lungeStretchPose(_t):[0,.105,.14];
        I.legLx+=(-.70-.06*_lg[0]-I.legLx)*_amt;   /* 前腿往前迈 */
        I.kneeLx+=(.90+.16*_lg[0])*_amt;           /* 膝盖压下去 */
        I.ankLx-=.20*_amt;
        I.legRx+=(.72-I.legRx)*_amt;               /* 后腿蹬直 */
        I.kneeRx+=(.32-I.kneeRx)*_amt; I.ankRx+=(.48-I.ankRx)*_amt;   /* 脚跟抬起脚尖点地, 双脚同高 (大腿小腿各 .42 米算) */
        I.hipsY-=_lg[1]*_amt; I.hipsX-=.015*_amt;
        I.torRx+=_lg[2]*_amt;
        I.armLx+=(-.58-I.armLx)*_amt; I.armRx+=(-.58-I.armRx)*_amt;   /* 双手撑前腿 */
        I.elbLx+=(-.42-I.elbLx)*_amt; I.elbRx+=(-.42-I.elbRx)*_amt;
        I.armLz+=(.14-I.armLz)*_amt; I.armRz+=(-.14-I.armRz)*_amt;
        I.headRx+=.10*_amt; I.headRy*=(1-.8*_amt);
      }else if(ia.kind==="kneehug"){         /* 抱膝抬腿 (A474): 右腿抱到胸前双手抱小腿, 左腿站着晃, 头还左右看着等人 */
        var _kh=typeof kneeHugPose==="function"?kneeHugPose(_t):[0,.5,0];
        I.legRx+=(-1.12-.10*_kh[1]-I.legRx)*_amt;   /* 大腿抱起来 */
        I.kneeRx+=(1.85+.15*_kh[1])*_amt;           /* 小腿折回来贴大腿 */
        I.ankRx-=.35*_amt;                          /* 脚尖绷着 */
        I.kneeLx+=.08*_amt; I.legLz+=.02*_amt;
        I.hipsX+=(-.035+_kh[0]*.016)*_amt;          /* 重心压左腿上晃 */
        I.hipsRz+=.05*_amt; I.hipsY-=.006*_kh[1]*_amt;
        I.armLx+=(-.78-I.armLx)*_amt; I.armRx+=(-.78-I.armRx)*_amt;   /* 双手抱小腿 */
        I.elbLx+=(-.55-.18*_kh[1]-I.elbLx)*_amt;
        I.elbRx+=(-.55-.18*_kh[1]-I.elbRx)*_amt;
        I.armLz+=(.20-I.armLz)*_amt; I.armRz+=(-.20-I.armRz)*_amt;
        I.torRx+=(.10+.05*_kh[1])*_amt; I.torRz+=.05*_kh[0]*_amt;
        I.headRx+=.16*_amt;
        I.headRy+=(_kh[2]-I.headRy)*_amt;           /* 抱着还不忘看人来没来 */
      }else if(ia.kind==="armcircles"){      /* 双臂画圈 (A475): 双臂伸直抡圆了画圈活动肩, 头还左右看着等人 */
        var _ac=typeof armCirclePose==="function"?armCirclePose(_t):[1,0,0];
        var _ax=-1.45+1.45*_ac[0];            /* 垂下→举过头→垂下, 一圈 */
        I.armLx+=(_ax-I.armLx)*_amt; I.armRx+=(_ax-I.armRx)*_amt;
        I.armLz+=(-.55*_ac[1]-I.armLz)*_amt;  /* 画到侧面时胳膊往外张 */
        I.armRz+=(.55*_ac[1]-I.armRz)*_amt;
        I.elbLx+=(-.12-I.elbLx)*_amt; I.elbRx+=(-.12-I.elbRx)*_amt;
        I.torRx+=(-.04*_ac[1])*_amt; I.hipsY+=.012*Math.max(0,-_ac[0])*_amt;
        I.kneeLx+=.06*_amt; I.kneeRx+=.06*_amt;
        I.headRy+=(_ac[2]-I.headRy)*_amt;     /* 画着圈不忘看人来没来 */
      }else if(ia.kind==="highknee"){        /* 原地高抬腿 (A476): 大腿轮着抬到腰高原地踏步, 胳膊反着摆 */
        var _hk=typeof highKneePose==="function"?highKneePose(_t):[0,0,1];
        I.legLx+=(-1.05*_hk[0]-I.legLx)*_amt; /* 左大腿抬到腰高 */
        I.legRx+=(-1.05*_hk[1]-I.legRx)*_amt;
        I.kneeLx+=(1.45*_hk[0])*_amt; I.kneeRx+=(1.45*_hk[1])*_amt;
        I.ankLx-=.30*_hk[0]*_amt; I.ankRx-=.30*_hk[1]*_amt;
        I.armRx+=(-.75*_hk[0]-I.armRx)*_amt;  /* 左腿起右臂往前摆 */
        I.armLx+=(-.75*_hk[1]-I.armLx)*_amt;
        I.elbLx+=(-.85-I.elbLx)*_amt; I.elbRx+=(-.85-I.elbRx)*_amt;
        I.hipsY+=.018*_hk[2]*_amt;            /* 踏步时重心一颠一颠 */
        I.hipsRz+=(.05*(_hk[0]-_hk[1]))*_amt;
        I.torRx+=.06*_amt; I.headRx+=.12*_amt;
        I.headRy*=(1-.8*_amt);
      }else if(ia.kind==="handclap"){        /* 拍手灰 (A477): 双手在身前对拍把灰拍掉, 低头看着手 */
        var _hc=typeof handClapPose==="function"?handClapPose(_t):[0,.30];
        I.armLx+=(-.72-I.armLx)*_amt; I.armRx+=(-.72-I.armRx)*_amt;
        I.elbLx+=(-.55-I.elbLx)*_amt; I.elbRx+=(-.55-I.elbRx)*_amt;
        I.armLz+=(.40-.34*_hc[0]-I.armLz)*_amt;   /* 两手往中间拍合 */
        I.armRz+=(-.40+.34*_hc[0]-I.armRz)*_amt;
        I.torRx+=(.08+.03*_hc[0])*_amt; I.hipsY-=.004*_hc[0]*_amt;
        I.kneeLx+=.05*_amt; I.kneeRx+=.05*_amt;
        I.headRx+=_hc[1]*_amt; I.headRy*=(1-.8*_amt);   /* 低头看着手上的灰 */
      }else{                                  /* 揣兜: 重心压一条腿, 另一条腿虚点地 */
        I.armLx+=(.14-I.armLx)*_amt; I.armRx+=(.14-I.armRx)*_amt;
        I.elbLx+=(-.58-I.elbLx)*_amt; I.elbRx+=(-.58-I.elbRx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt; I.armRz+=(-.05-I.armRz)*_amt;
        I.hipsX+=.038*_amt; I.hipsRz+=.055*_amt;
        I.legLz+=.075*_amt; I.kneeLx+=.14*_amt; I.ankLx-=.1*_amt;
      }
    }
    u._idleKind=ia.kind; u._idleAmt=_amt;   /* 手冻红认揣兜/抱臂/搓手 (A403) */
    u._pantAmt=ia.kind==="pant"?_amt:0;
    u._sweatAmt=ia.kind==="sweat"?_amt:0;   /* 擦汗时眼镜也滑 (A396) */
    if(u.phone)u.phone.visible=(ia.kind==="phone"||ia.kind==="selfie")&&_amt>.45;   /* 自拍也举着手机 (A436) */
    if(u.breath){                            /* 哈气: 一呼一团, 往前飘着散开 */
      var _bw=(ia.kind==="warm"||ia.kind==="blow")&&_amt>.25;
      /* 打喷嚏那一下也喷一小团 (A408): 只在栽下去那一瞬有,
         捂着口鼻只漏一点, 比哈气团小而快 */
      var _sp=ia.kind==="sneeze"?(u._sneezePuff||0):0;
      u._breathWarm=_bw||_sp>.05;
      u.breath.visible=_bw||_sp>.05;
      if(_sp>.05&&!_bw){
        u.breath.material.opacity=.34*_sp;
        u.breath.scale.set(.07+.10*_sp,.055+.07*_sp,1);
        u.breath.position.set(0,-.01,.15+.09*_sp);
      }else if(_bw){
        /* 哈气暖手 (A406) 哈得更久更浓: 热气全扑在手窝里 */
        var _bcyc=ia.kind==="blow"?2.3:1.7;
        var _bp=(ia.t%_bcyc)/_bcyc;
        u.breath.material.opacity=(ia.kind==="blow"?.52:.42)*
          Math.sin(_bp*Math.PI)*_amt;
        u.breath.scale.set(.1+.17*_bp,.075+.12*_bp,1);
        u.breath.position.set(0,.015+.035*_bp,.16+.11*_bp);
      }
    }
  }else{
    if(u.phone)u.phone.visible=false;
    u._breathWarm=false; u._pantAmt=0; u._sweatAmt=0;
    u._idleKind=null; u._idleAmt=0;
  }
  /* 眼镜往下滑 (A396): 扶膝喘头低着、擦汗额头有汗、冲刺
     跑久了, 镜框滑到鼻尖; 缓过来慢慢推回去 (平滑进出)。
     主角冲刺久了同理 (第三人称看得见) */
  if(u.glassesG&&typeof glassesSlip==="function"){
    var _gsT=glassesSlip(u._exertion||0,u._pantAmt||0,u._sweatAmt||0);
    u._gSlip=(u._gSlip||0)+(_gsT-(u._gSlip||0))*Math.min(1,dt*2.2);
    if(u._gSlip<.002)u._gSlip=0;
    u.glassesG.position.y=-.013*u._gSlip;
    u.glassesG.position.z=.007*u._gSlip;
    u.glassesG.rotation.x=.20*u._gSlip;
  }
  /* 鼻尖耳朵冻红+脸红 (A399/A400): 冷天在外头久了鼻尖
     耳朵冻红、两颊也跟着红, 进楼慢慢退; 跑累扶膝喘、
     热天擦汗、冲刺久了两颊泛红。主角同理 (第三人称
     看得见), 兜帽扣着耳朵遮住大半、耳红打折 */
  if(u.faceCold&&typeof coldRedStep==="function"&&
     typeof flushAmt==="function"){
    var _ckF=u.clothKey||(typeof window!=="undefined"&&window.__clothSeason);
    var _coldOut=(_ckF==="winter"||_ckF==="cold"||
        (typeof snow!=="undefined"&&snow))&&!u.indoorPerson&&
      !(typeof player!=="undefined"&&g===player&&
        typeof indoor!=="undefined"&&indoor);
    u._coldRed=coldRedStep(u._coldRed||0,_coldOut,dt);
    var _seF=(typeof currentSeason==="function")?currentSeason():null;
    var _hotF=(_seF?_seF.g==="summer":
        [5,6,7].indexOf(new Date().getMonth())>=0)&&
      typeof timeMin!=="undefined"&&timeMin>540&&timeMin<1140&&
      !(typeof snow!=="undefined"&&snow)&&
      !(typeof weather!=="undefined"&&weather==="rain")&&
      !u.indoorPerson;
    var _flush=flushAmt(u._exertion||0,u._pantAmt||0,
      u._sweatAmt||0,_hotF);
    u._flush=(u._flush||0)+(_flush-(u._flush||0))*Math.min(1,dt*1.6);
    if(u._flush<.01)u._flush=0;
    var _cr=u._coldRed,_fl=u._flush;
    u.faceCold.mat.opacity=.55*_cr;
    u.faceCold.meshes.forEach(function(m){m.visible=_cr>.03});
    u.faceEar.mat.opacity=.55*_cr*(1-.6*(u._hoodAmt||0));
    u.faceEar.meshes.forEach(function(m){m.visible=_cr>.03});
    u.faceFlush.mat.opacity=.42*Math.max(_fl,_cr*.7);
    u.faceFlush.meshes.forEach(function(m){
      m.visible=Math.max(_fl,_cr*.7)>.03});
    /* 手冻红 (A403): 跟鼻尖耳朵同一把冷账, 揣兜/抱臂/搓手
       的手护住了红得轻, 露在外头的手跟耳朵一个红法 */
    if(u.handCold&&typeof handRedAmt==="function"){
      var _cover=(u._idleKind==="pocket"?.85:
        u._idleKind==="blow"?.7:   /* 哈气暖手的手护得最严 (A406) */
        (u._idleKind==="hunch"||u._idleKind==="warm"||
         u._idleKind==="legshake")?.55:0)*   /* 抱臂抖腿的手也护住了 (A418) */
        (u._idleAmt||0);
      var _hr=handRedAmt(_cr,_cover);
      u.handCold.mat.opacity=.5*_hr;
      u.handCold.meshes.forEach(function(m){m.visible=_hr>.03});
    }
    /* 额头汗珠 (A404): 喘气擦汗冲刺久了额头冒珠, 夏日正午
       站着微微有, 平滑进出不闪 */
    if(u.faceSweat&&typeof sweatBeadAmt==="function"){
      var _sbT=sweatBeadAmt(u._exertion||0,u._pantAmt||0,
        u._sweatAmt||0,_hotF);
      u._sweatBead=(u._sweatBead||0)+
        (_sbT-(u._sweatBead||0))*Math.min(1,dt*1.8);
      if(u._sweatBead<.01)u._sweatBead=0;
      u.faceSweat.mat.opacity=.8*u._sweatBead;
      u.faceSweat.meshes.forEach(function(m){
        m.visible=u._sweatBead>.04;
        var _bs=.55+.65*u._sweatBead;
        m.scale.set(.0055*_bs,.0075*_bs,.0045*_bs)});
    }
    /* 腋下后背汗渍 (A407): 热天在外头/跑累了慢慢洇开,
       凉快下来歇过来慢慢干; 主角同理 (第三人称看得见) */
    if(u.sweatPatch&&typeof sweatPatchStep==="function"){
      var _spActive=(_hotF||(u._exertion||0)>.5)&&
        !(typeof snow!=="undefined"&&snow);
      u._sweatPatch=sweatPatchStep(u._sweatPatch||0,_spActive,dt);
      u.sweatPatch.mat.opacity=.34*u._sweatPatch;
      u.sweatPatch.meshes.forEach(function(m){
        m.visible=u._sweatPatch>.04;
        var _ps=.55+.55*u._sweatPatch, _b=m.userData.baseScale;
        if(_b)m.scale.set(_b.x*_ps,_b.y*_ps,_b.z)});
    }
  }
  /* 撑伞左手擦镜片 (A369): 右手举伞左手空着, 镜片蒙雾挂珠
     以前只能干等。站稳就左手抬起来擦 (姿势叠加在关节混合
     后), 走起来/收伞打断, 擦完冷却同没伞擦镜片 (A351) */
  if(u._umbLensWipeT>0){
    if(speed>.35||u.moveW>.3||u.umbAmt<.3){
      u._umbLensWipeT=0;
      u._lensWipeCd=Math.max(u._lensWipeCd||0,6);
    }else{
      u._umbLensWipeT-=dt;
      u._umbLensWipePhase=(u._umbLensWipePhase||0)+dt*9;
      if(u._umbLensWipeT<=0)u._lensWipeCd=18;
    }
  }else if(typeof player!=="undefined"&&g!==player&&u.lensM&&
      typeof umbrellaLensWipeWant==="function"&&
      umbrellaLensWipeWant(u._lensFog||0,u._lensDrop||0,u.umbAmt,
        speed,u.moveW,u._lensWipeCd||0)){
    u._umbLensWipeT=1.45; u._umbLensWipePhase=0;
  }
  u._umbLensWipeAmt=u._umbLensWipeT>0?
    Math.sin(Math.min(1,Math.max(0,1-u._umbLensWipeT/1.45))*Math.PI):0;
  if(u._umbLensWipeAmt>.25&&u.lensM&&
     typeof lensWipeStep==="function"){
    var _ulw=lensWipeStep(u._lensFog||0,u._lensDrop||0,dt);
    u._lensFog=_ulw[0]; u._lensDrop=_ulw[1];
    u._lensShown=lensOpacity(_ulw[0],_ulw[1]);
    u.lensM.opacity=u._lensShown;
  }
  /* 撑伞站雪里空手揣兜 (A366): 待机动作撑伞时全停, 冷天站着
     等人的同学左手干晾着。站稳左手揣兜、脚下轻跺 (姿势叠加
     在关节混合后), 走起来/收伞平滑收掉; 主角不做。
     左手在擦镜片 (A369) 时不揣兜, 一只手不干两件事 */
  var _umbColdWant=typeof player!=="undefined"&&g!==player&&
    !(u._umbLensWipeT>0)&&
    typeof umbrellaColdIdleWant==="function"&&
    umbrellaColdIdleWant(_umbSnowy||u.clothKey==="winter",
      u.indoorPerson,u.umbAmt,speed,u.moveW);
  u._umbColdAmt=(u._umbColdAmt||0)+
    ((_umbColdWant?1:0)-(u._umbColdAmt||0))*(1-Math.exp(-dt*3.5));
  if(u._umbColdAmt<.01)u._umbColdAmt=0;
  /* 撑伞站着左手看手机 (A373): 冷天揣兜 (A366)、擦镜片
     (A369) 都有了, 不冷的雨天撑伞等人左手还干晾着。站稳
     左手摸出手机低头看一阵, 走起来/收伞/左手要擦镜片就收 */
  if(u._umbPhoneCd==null)u._umbPhoneCd=2+Math.random()*6;
  u._umbPhoneCd=Math.max(0,u._umbPhoneCd-dt);
  if(u._umbPhoneT>0){
    if(speed>.35||u.moveW>.3||u.umbAmt<.3||!_umbRain||
       u._umbLensWipeT>0){
      u._umbPhoneT=0; u._umbPhoneCd=4+Math.random()*5;
    }else{
      u._umbPhoneT-=dt;
      if(u._umbPhoneT<=0)u._umbPhoneCd=6+Math.random()*7;
    }
  }else if(typeof player!=="undefined"&&g!==player&&
      !(u._umbLensWipeT>0)&&
      typeof umbrellaPhoneWant==="function"&&
      umbrellaPhoneWant(_umbRain,_umbSnowy||u.clothKey==="winter",
        u.indoorPerson,u.umbAmt,speed,u.moveW,u._umbPhoneCd)){
    u._umbPhoneT=4+Math.random()*3;
  }
  u._umbPhoneAmt=(u._umbPhoneAmt||0)+
    ((u._umbPhoneT>0?1:0)-(u._umbPhoneAmt||0))*(1-Math.exp(-dt*3.5));
  if(u._umbPhoneAmt<.01)u._umbPhoneAmt=0;
  if(u.phoneL)u.phoneL.visible=u._umbPhoneAmt>.45;
  /* 冷天哈气 (A39): 以前只有雪天站着搓手才冒白雾, 隆冬清晨走路的人
     嘴前干干净净。现在冬/冷季室外人人一呼一团 (主角第三人称也有,
     第一人称藏起免糊脸; 进楼不冒)。搓手待机那团更浓, 上面已处理。 */
  if(u.breath&&!u._breathWarm){
    var _ck=u.clothKey||window.__clothSeason;
    /* 下雪本身算冷空气 (A376): 以前只认冬/冷季穿衣, 雪夜版
       穿衣没跟上时雪里走的人嘴前干干净净 */
    var _coldAir=typeof breathWant==="function"?
      breathWant(_ck,typeof snow!=="undefined"&&snow,u.indoorPerson,
        typeof player!=="undefined"&&g===player&&
        ((typeof indoor!=="undefined"&&indoor)||
         (typeof firstPerson!=="undefined"&&firstPerson)))
      :((_ck==="winter"||_ck==="cold")&&!u.indoorPerson&&
      !(typeof player!=="undefined"&&g===player&&
        ((typeof indoor!=="undefined"&&indoor)||
         (typeof firstPerson!=="undefined"&&firstPerson))));
    if(_coldAir){
      /* 跑起来喘得快 (A380): 周期/浓淡/大小认速度, 慢走同旧版 */
      var _bSpeed=speed+Math.max(u._pantAmt||0,
        (speed<=.35&&(u._exertion||0)>.55)?.8:0)*3.6;   /* 扶膝喘/刚跑停哈气还急 (A393) */
      var _bc=typeof breathCycle==="function"?breathCycle(_bSpeed):[2.6,1,1];
      var _bt=(((typeof elapsed!=="undefined"?elapsed:0)+u.phase*1.7)%_bc[0])/_bc[0];
      if(_bt<.45){
        var _bf=_bt/.45;
        u.breath.visible=true;
        u.breath.material.opacity=Math.min(.6,.26*_bc[1]*Math.sin(_bf*Math.PI)*(speed>.35?.85:1));
        u.breath.scale.set((.085+.15*_bf)*_bc[2],(.065+.105*_bf)*_bc[2],1);
        u.breath.position.set(0,.012+.03*_bf,.155+.10*_bf);
      }else u.breath.visible=false;
    }else u.breath.visible=false;
  }
  var w=u.moveW;
  /* 关节平滑 (2026-12-23 用户反馈人物生硬): 地面姿势不再逐帧硬设角度,
     每关节按自身速率逼近目标 (腿臂快、躯干头慢一拍带重量感), 起停/转身/
     待机动作进出/落地收势全部连续。速率够快不拖步态, 只去掉机械感。 */
  if(!u._sm)u._sm={};
  var _sm=u._sm, _kFast=1-Math.exp(-dt*15), _kSlow=1-Math.exp(-dt*9.5);
  u.legL.rotation.x=__blendPose("legLx",_sm,w,_kFast,_kSlow); u.legR.rotation.x=__blendPose("legRx",_sm,w,_kFast,_kSlow);
  u.legL.rotation.z=__blendPose("legLz",_sm,w,_kFast,_kSlow); u.legR.rotation.z=__blendPose("legRz",_sm,w,_kFast,_kSlow);
  u.kneeL.rotation.x=__blendPose("kneeLx",_sm,w,_kFast,_kSlow); u.kneeR.rotation.x=__blendPose("kneeRx",_sm,w,_kFast,_kSlow);
  if(u.ankleL){u.ankleL.rotation.x=__blendPose("ankLx",_sm,w,_kFast,_kSlow); u.ankleR.rotation.x=__blendPose("ankRx",_sm,w,_kFast,_kSlow)}
  u.armL.rotation.x=__blendPose("armLx",_sm,w,_kFast,_kSlow); u.armR.rotation.x=__blendPose("armRx",_sm,w,_kFast,_kSlow);
  u.armL.rotation.z=__blendPose("armLz",_sm,w,_kFast,_kSlow); u.armR.rotation.z=__blendPose("armRz",_sm,w,_kFast,_kSlow);
  u.elbowL.rotation.x=__blendPose("elbLx",_sm,w,_kFast,_kSlow); u.elbowR.rotation.x=__blendPose("elbRx",_sm,w,_kFast,_kSlow);
  if(u.umbAmt>.01){   /* 举伞: 右上臂微前抬、肘弯起握柄在胸前, 左臂照常摆 */
    var _ua=u.umbAmt;
    /* 雪重手也沉 (A365): 伞顶雪越厚右臂垂得越低, 抖雪时跟着颤 */
    var _load=u._canopyLoad||0,_shake=u._canopyShakeAmt||0,
        _shakePh=u._canopyShakePhase||0,_rg=u._regripAmt||0;
    u.armR.rotation.x+=(-.22+.07*_load+.10*_rg+
      Math.sin(_shakePh)*.09*_shake-u.armR.rotation.x)*_ua;
    u.armR.rotation.z+=(.20+Math.cos(_shakePh)*.05*_shake-
      u.armR.rotation.z)*_ua;
    u.elbowR.rotation.x+=(-1.02+.13*_load+.24*_rg+
      Math.sin(_shakePh+1.1)*.14*_shake-u.elbowR.rotation.x)*_ua;
  }
  if(u._umbColdAmt>.01){   /* 撑伞冷天待机 (A366): 左手揣兜, 两脚轮着轻跺 */
    var _ca2=u._umbColdAmt,_stomp=Math.sin(u.idlePhase*4.2);
    u.armL.rotation.x+=(.14-u.armL.rotation.x)*_ca2;
    u.armL.rotation.z+=(.05-u.armL.rotation.z)*_ca2;
    u.elbowL.rotation.x+=(-.58-u.elbowL.rotation.x)*_ca2;
    u.kneeL.rotation.x+=Math.max(0,_stomp)*.13*_ca2;
    u.kneeR.rotation.x+=Math.max(0,-_stomp)*.13*_ca2;
  }
  if(u._umbLensWipeAmt>.01){   /* 撑伞左手擦镜片 (A369): 左手抬到眼前来回擦 */
    var _wa=u._umbLensWipeAmt,_wp=u._umbLensWipePhase||0;
    u.armL.rotation.x+=(-.72-u.armL.rotation.x)*_wa;
    u.armL.rotation.z+=(.10+Math.sin(_wp+1.2)*.05-u.armL.rotation.z)*_wa;
    u.elbowL.rotation.x+=(-2.28+Math.sin(_wp)*.18-u.elbowL.rotation.x)*_wa;
  }
  if(u._umbPhoneAmt>.01){   /* 撑伞左手看手机 (A373): 左手举到胸前, 头低下去 */
    var _pa=u._umbPhoneAmt;
    u.armL.rotation.x+=(-.55-u.armL.rotation.x)*_pa;
    u.armL.rotation.z+=(-.16-u.armL.rotation.z)*_pa;
    u.elbowL.rotation.x+=(-1.45+Math.sin(u.idlePhase*6.3)*.03-
      u.elbowL.rotation.x)*_pa;
  }
  if(u._snowBrushAmt>.01){   /* 抖雪 (A354): 右手抬起来拍肩头头顶, 边走边拍也行 */
    var _ba=u._snowBrushAmt, _bp2=u._snowBrushPhase||0;
    u.armR.rotation.x+=(-.88+Math.sin(_bp2)*.16-u.armR.rotation.x)*_ba;
    u.armR.rotation.z+=(-.38+Math.cos(_bp2)*.10-u.armR.rotation.z)*_ba;
    u.elbowR.rotation.x+=(-1.92+Math.sin(_bp2+1.1)*.22-u.elbowR.rotation.x)*_ba;
  }
  u.hips.position.y=__blendPose("hipsY",_sm,w,_kFast,_kSlow); u.hips.position.x=__blendPose("hipsX",_sm,w,_kFast,_kSlow);
  u.hips.rotation.x=__blendPose("hipsRx",_sm,w,_kFast,_kSlow); u.hips.rotation.y=__blendPose("hipsRy",_sm,w,_kFast,_kSlow); u.hips.rotation.z=__blendPose("hipsRz",_sm,w,_kFast,_kSlow);
  if(u.torso){u.torso.rotation.x=__blendPose("torRx",_sm,w,_kFast,_kSlow); u.torso.rotation.y=__blendPose("torRy",_sm,w,_kFast,_kSlow); u.torso.rotation.z=__blendPose("torRz",_sm,w,_kFast,_kSlow)}
  u.head.rotation.x=__blendPose("headRx",_sm,w,_kFast,_kSlow); u.head.rotation.y=__blendPose("headRy",_sm,w,_kFast,_kSlow); u.head.rotation.z=__blendPose("headRz",_sm,w,_kFast,_kSlow);
  if(u.chest){var _br=__blendPose("chest",_sm,w,_kFast,_kSlow); u.chest.scale.set(_br,1,.59*_br)}
  if(u._umbColdAmt>.01){   /* 跺脚带得整个人一颠+缩脖低头 (A366, 赋值后叠加) */
    u.hips.position.y+=Math.abs(Math.sin(u.idlePhase*4.2))*.010*u._umbColdAmt;
    u.head.rotation.x+=.06*u._umbColdAmt;
  }
  if(u._umbLensWipeAmt>.01){   /* 擦镜片低头 (A369, 赋值后叠加) */
    u.head.rotation.x+=.14*u._umbLensWipeAmt;
    u.head.rotation.y*=(1-.7*u._umbLensWipeAmt);
  }
  if(u._umbPhoneAmt>.01){   /* 看手机低头 (A373, 赋值后叠加) */
    u.head.rotation.x+=.34*u._umbPhoneAmt;
    u.head.rotation.y*=(1-.8*u._umbPhoneAmt);
  }
}

var player=person({detail:1,h:1.74,kind:"tee",jacket:0xf2f0ea,print:0x1d2026,pants:0x1d2026,flare:true,packC:0x22262c,shoe:0xf0ece0,hair:0x4a3220,face:0}); /* 白T黑微喇长裤, 棕发, 174cm */
player.position.set(129.5,0,8);   /* 大门内侧 */
/* 望远镜道具: 平时收起, 第三人称按住右键时举到眼前(位置/显隐由 binoAmt 驱动) */
var binoProp=(function(){
  var g=new THREE.Group(), body=mat(0x1d2126,.55), rim=mat(0x3a4048,.4);
  [-1,1].forEach(function(sd){
    var tube=new THREE.Mesh(new THREE.CylinderGeometry(.030,.036,.115,18),body);
    tube.rotation.x=Math.PI/2; tube.position.set(sd*.042,0,0); tube.castShadow=true; g.add(tube);
    var ring=new THREE.Mesh(new THREE.TorusGeometry(.034,.006,8,20),rim);
    ring.position.set(sd*.042,0,.058); g.add(ring);
    var lens=new THREE.Mesh(new THREE.CircleGeometry(.030,20),
      __stdMat({color:0x2c4a66,roughness:.12,metalness:.35,emissive:0x0e2438,emissiveIntensity:.7}));
    lens.position.set(sd*.042,0,.059); g.add(lens);
    var eye=new THREE.Mesh(new THREE.CylinderGeometry(.019,.023,.03,14),body);
    eye.rotation.x=Math.PI/2; eye.position.set(sd*.042,0,-.068); g.add(eye);
  });
  var bridge=new THREE.Mesh(new THREE.BoxGeometry(.055,.02,.07),body); g.add(bridge);
  g.position.set(0,-.3,.17); g.visible=false;
  player.userData.head.add(g); return g;
})();

/* NPC classmates on loops (generic names only) */
/* 路线逐段对实体碰撞采样过: 不穿楼、不贴墙走 (2026-12-22 自查实测改线) */
var npcRoutes=[
 [[122,12],[84,12],[70,12],[76,-6],[76,-44],[-18,-44],[-18,58],[57,58],[70,44],[70,20]],
 [[-18,-140],[-18,-44],[-30,-20],[-30,40],[-20,44],[-18,58],[-4,100],[-4,140],[-4,58],[-18,58]],
 [[-44,-80],[-44,-16],[-83,-6],[-122,-16],[-122,-144],[-83,-154],[-44,-144]],
 [[-14,84],[-14,58],[-30,45],[11,45],[11,58],[60,58],[60,96],[-8,96]],
 [[110,-44],[63,-44],[63,-56],[67,-66],[67,-110],[63,-124],[63,-150],[124,-150],[124,-52]],
 [[-56,46],[-104,46],[-104,104],[-54,104],[-54,84]],
 [[124,36],[124,100],[124,140],[57,140],[57,124],[57,58],[104,50]],
 [[28,-58],[60,-58],[60,-36],[8,-36],[8,-58]]
];
var npcNames=["同学A","同学B","值日生","校队队员","课代表","同学C","住校生","同学D","同学E","体育委员","同学F","班长"];
/* A726 NPC 差异拉满: 脸六变体/圆长脸/瘦壮体型/发型层次/黑发深棕/
   黄皮肤深浅/鞋色逐人不同, 便装无校服, 不再一个模子换色 */
var npcLooks=[
 {kind:"tee",jacket:0xf2f0ea,print:0x2c3138,pants:0x1d2026,packC:0x22262c,face:0,hairStyle:"crop",hair:0x1c1611,build:0,shoe:0xf0ece0},
 {kind:"tee",jacket:0xe8d8e2,print:0xc96a8a,pants:0x4a5a72,pony:true,packC:0xc96a8a,glasses:true,charm:0xe88ab0,face:5,faceShape:1,hair:0x241c18,skin:0xf0c8a4,build:-1,shoe:0xf6f2ea},
 {kind:"hoodie",jacket:0x2c3138,pants:0x3a4048,packC:0x1d2026,face:2,faceShape:2,hairStyle:"buzz",hair:0x14100c,skin:0xdfae82,build:1,shoe:0x2c3138},
 {kind:"tee",jacket:0xa03424,print:0xf2f0ea,pack:false,pants:0x22262c,shoe:0xd86a2a,face:4,hairStyle:"quiff",hair:0x1c1611,build:1},
 {kind:"hoodie",jacket:0xd8d2c4,pants:0x2c3138,packC:0x3c5a3c,charm:0xf2c94c,face:1,hairStyle:"halfup",h:1.66,hair:0x2e2018,build:0,shoe:0xe8e2d2},
 {kind:"jacket",jacket:0x35424e,inner:0xf2f0ea,pants:0x1d2026,packC:0xe8a13a,glasses:true,face:3,faceShape:2,hairStyle:"middle",hair:0x241c18,skin:0xf0c8a4,build:-1,shoe:0x3a4048},
 {kind:"tee",jacket:0x9ec0d8,print:0xf2f0ea,pants:0xe2ded2,packC:0x5a3c6e,charm:0x9ec0d8,face:1,faceShape:1,hairStyle:"twintail",h:1.64,hair:0x1c1611,build:-1,shoe:0xf6f2ea},
 {kind:"tee",jacket:0xf2f0ea,print:0xa03424,pants:0x5a6a82,packC:0x24365a,face:3,hairStyle:"sweep",hair:0x2e2018,skin:0xd8a276,build:0,shoe:0xa03424},
 {kind:"hoodie",jacket:0x5a6e4c,pants:0x2c2c30,packC:0xa03424,glasses:true,charm:0x5a8a4c,face:2,hairStyle:"curly",hair:0x14100c,build:1,shoe:0xe8e2d2},
 {kind:"tee",jacket:0x1e4a3c,print:0xf2c94c,pack:false,pants:0x1d2026,shoe:0xf2c94c,face:4,faceShape:1,hairStyle:"wolf",hair:0x241c18,skin:0xdfae82,build:0},
 {kind:"jacket",jacket:0xc4b49a,inner:0x2c3138,pants:0x3a3430,packC:0x2b5f9e,charm:0xe8a13a,face:5,hairStyle:"bob",h:1.68,hair:0x2e2018,build:0,shoe:0x8a5a3c},
 {kind:"tee",jacket:0x2c2c30,print:0xe8e2d2,pants:0x4a4a52,packC:0x8a4a38,glasses:true,charm:0xc96a2e,face:0,faceShape:2,hairStyle:"crop",hair:0x1c1611,skin:0xd8a276,build:-1,shoe:0x22262c}
];
var npcs=[];
npcNames.forEach(function(name,i){
  var route=npcRoutes[i%npcRoutes.length], start=i%route.length;
  var g=person(npcLooks[i]);
  g.position.set(route[start][0]+(i%3-1)*1.6,0,route[start][1]+(i%2)*1.6);
  var tag=nameSprite(name,1.05,"#e8e2d2"); tag.position.y=1.94; g.add(tag);
  npcs.push({g:g,tag:tag,present:true,route:route,idx:(start+1)%route.length,speed:i%4===3?4.6:1.7+Math.random()*.9,wait:0,name:name});
});

/* ============ medals ============ */
var medalDefs=[
 {x:129,z:17,n:"东校门",t:"灰石牌坊大门，金字「河南省新郑市第二中学」。进出三年，每次回头都一样。"},
 {x:92,z:17,n:"行政楼广场",t:"旗杆下的广场，周一早上站得笔直的地方。"},
 {x:28,z:-58,n:"立德楼",t:"行政楼北边第一栋，高三都在这儿。高一在这栋，高二搬去第二栋，高三又回来。不选班也不影响逛；想回自己班时选一下，亮着灯的那扇窗就是你们班。"},
 {x:70,z:-70,n:"艺术馆",t:"校门北边的亮蓝屋顶，卫星图上一眼能认出。"},
 {x:71,z:78,n:"体育馆",t:"行政楼东南的蓝顶体育馆，男生宿舍就在它南边。"},
 {x:-83,z:-80,n:"操场中圈",t:"红跑道绿草皮，大课间跑操的圈数都记在这儿。"},
 {x:-126,z:-80,n:"西看台",t:"青蓝座席看台，运动会时嗓子喊哑的位置。"},
 {x:-83,z:21,n:"篮球场",t:"操场正南一排五块蓝边球场，放学后总有人不肯走。"},
 {x:92,z:104,n:"男生宿舍",t:"东南角体育馆南边两栋，绿色车棚和一排自行车。"},
 {x:-56,z:80,n:"食堂",t:"西南角操场南边、白色屋顶，三层：一二层学生食堂，三层教师食堂。铃一响，全校往这儿冲。"},
 {x:2,z:-59,n:"特快办公室",t:"立德楼一楼西头，只有二中才有的名字。请假、签字、找人，都往这儿跑。"},
 {x:124.5,z:.5,n:"零食小山",t:"保安亭旁边堆得跟个小山一样。走读生进大门，先摸兜——查不查，看运气。"},
 {x:63.5,z:-53,n:"立德楼景观石",t:"立德楼前东侧的刻字景观石，木花箱和绿色垃圾桶都在旁边。"},
 {x:116,z:-13,n:"海棠花下",t:"白粉海棠配深红叶。春天路过的人都会慢两步。"}
];
var medals=[];
medalDefs.forEach(function(d,i){
  var g=new THREE.Group(); g.position.set(d.x,1.7,d.z); scene.add(g);
  var gold=__stdMat({color:0xf2c94c,roughness:.22,metalness:.85,emissive:0x7a5200,emissiveIntensity:.35});
  var ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.09,10,30),gold); ring.castShadow=true; g.add(ring);
  var disc=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.09,28),
    __stdMat({map:canvasTex(256,256,function(c){
      c.fillStyle="#a03424";c.beginPath();c.arc(128,128,126,0,7);c.fill();
      c.strokeStyle="#f2c94c";c.lineWidth=7;c.beginPath();c.arc(128,128,108,0,7);c.stroke();
      c.fillStyle="#f7ecd4";c.font="900 104px 'Songti SC','SimSun',serif";c.textAlign="center";c.textBaseline="middle";
      c.fillText("二",128,122); c.font="600 30px sans-serif"; c.fillStyle="#f2c94c"; c.fillText("新郑",128,200);
    }),roughness:.35,metalness:.3}));
  disc.rotation.x=Math.PI/2; g.add(disc);
  var glow=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,opacity:.75,depthWrite:false,blending:THREE.AdditiveBlending}));
  glow.scale.set(3.4,3.4,1); g.add(glow);
  var beam=new THREE.Mesh(new THREE.CylinderGeometry(.06,.16,13,10,1,true),
    new THREE.MeshBasicMaterial({color:0xf2c94c,transparent:true,opacity:.18,side:THREE.DoubleSide,depthWrite:false}));
  beam.position.y=7; g.add(beam);
  medals.push({g:g,def:d,got:false,i:i});
});
/* task marker */
var marker=new THREE.Group(); marker.visible=false; scene.add(marker);
(function(){
  var beam=new THREE.Mesh(new THREE.CylinderGeometry(.8,1.3,30,20,1,true),
    new THREE.MeshBasicMaterial({color:0x5ec8e8,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false}));
  beam.position.y=15; marker.add(beam);
  var ring=new THREE.Mesh(new THREE.TorusGeometry(2.6,.12,8,36),
    new THREE.MeshBasicMaterial({color:0x5ec8e8,transparent:true,opacity:.9}));
  ring.rotation.x=Math.PI/2; ring.position.y=.25; marker.add(ring); marker.userData.ring=ring;
})();
/* 大门光柱: 全校任何地方抬头都能找到大门 (同学反馈: 大门口没找着) */
(function(){
  var beam=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.7,46,16,1,true),
    new THREE.MeshBasicMaterial({color:0xf2c94c,transparent:true,opacity:.10,side:THREE.DoubleSide,depthWrite:false}));
  beam.position.set(136,23,8); scene.add(beam);
})();
/* snow */
var snowPts,snowVel;
(function(){
  var N=particleCountFor(IS_PHONE,2400),pos=new Float32Array(N*3); snowVel=new Float32Array(N);
  for(var i=0;i<N;i++){pos[i*3]=(Math.random()-.5)*150;pos[i*3+1]=Math.random()*46;pos[i*3+2]=(Math.random()-.5)*150;snowVel[i]=2.2+Math.random()*3.4}
  var g=new THREE.BufferGeometry(); g.setAttribute("position",new THREE.BufferAttribute(pos,3));
  snowPts=new THREE.Points(g,new THREE.PointsMaterial({size:.34,map:canvasTex(64,64,function(c){
    var gr=c.createRadialGradient(32,32,1,32,32,30);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(1,"rgba(255,255,255,0)");
    c.fillStyle=gr;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false,opacity:.95}));
  snowPts.visible=false; scene.add(snowPts);
})();

/* ============ game state ============ */
var mode="menu", paused=false, firstPerson=false, snow=false;
var timeMin=17*60+15, yaw=Math.PI/2, pitch=.27, camDist=9.5;
var velY=0, airborne=false, runToggle=false;
var stats={mood:72,sleep:76,fatigue:18,hunger:34,study:38,social:50,money:300};
/* 游戏分钟/真实秒。改前默认3分钟/秒: 6:00睁眼, 7秒就6:20, 同学跑30秒迟到到8:08 (2026-12-21试玩反馈)。
   改后默认0.22: 6:00→6:30(迟到线)有136真实秒; 实测路线宿舍/校门跑到立德楼约190m,
   跑7.4m/s≈26秒、快走2.7≈70秒, 新手绕路也够。想快进点时间+ (最高3分钟/秒) */
var speeds=[.1,.22,.5,1.2,3,6], speedIdx=1, timePaused=false;
/* 真实一日作息 (2026-12-21 用户提供): 6:20到班, 一天15节+早读, 午休25分钟, 22:20熄灯 */
var schedule=(function(){
  var C={p:"立德楼 · 高三教室",x:28,z:-59},
      F={p:"学生食堂（西南角 · 一二层）",x:-56,z:80},
      D={p:"男生宿舍",x:92,z:104}, out=[];
  function add(t,e,n,loc,fx,say,alt){
    out.push({t:t,e:e,n:n,p:loc.p,x:loc.x,z:loc.z,fx:fx,say:say,alt:alt||null,cls:loc===C});
  }
  var classSay=["粉笔灰、试卷，和窗外的红旗。","四十分钟，笔没停过。","讲台上翻卷子的声音，台下全是翻书声。",
    "这一节最熬人，靠意志撑着。","下课铃一响，走廊里全是接水的人。","黑板擦了一遍又一遍，题还是一道接一道。",
    "窗外的天慢慢变了颜色，教室里没人抬头。","同桌把错题本推过来：这道你会吗？"];
  var ci=0;
  /* 科目课表: 一天15节轮着上语数英+综合, 每科有自己的课堂味儿和学力效率。
     选科未知不乱编物化生/史地政, 综合统一叫「综合」。 */
  var SUBJ=[
    {n:"语文",k:1.0,say:"古诗文默写又错一个字。老师说：高考一分，千人一分。"},
    {n:"数学",k:1.25,say:"最后一道大题，黑板写满了，台下还有一半人没跟上。"},
    {n:"英语",k:1.05,say:"完形填空做到第三篇，单词全认识，连起来不认识。"},
    {n:"综合",k:1.2,say:"综合卷限时练，铃一响还有两道大题没写完。"},
    {n:"语文",k:1.0,say:"作文素材本翻烂了，老师说：别背模板，写你自己的。"},
    {n:"数学",k:1.25,say:"导数压轴，老师讲了三种解法，你一种都没听全。"},
    {n:"英语",k:1.05,say:"听力放第二遍，走廊里岳主任的脚步声比录音还清楚。"},
    {n:"综合",k:1.2,say:"实验题画图，标错一个单位，整道题白做。"},
    {n:"数学",k:1.25,say:"错题重做，同一道题错第三次。同桌把红笔递过来。"},
    {n:"语文",k:1.0,say:"现代文阅读，作者想表达什么——作者自己可能都没想这么多。"},
    {n:"英语",k:1.05,say:"作文背范文，背到第三段，窗外天都黑了。"},
    {n:"综合",k:1.2,say:"选择题连错四道，心态先崩一半，再一道道往回找。"},
    {n:"数学",k:1.25,say:"晚自习刷套卷，计时器滴答响，笔尖没停过。"},
    {n:"综合",k:1.2,say:"把今天的错题归类：粗心、不会、没时间——各占三分之一。"},
    {n:"英语",k:1.05,say:"睡前最后一节，单词表翻到第几页，自己都记不清了。"}];
  function lesson(t,e,n,hard){
    var sj=SUBJ[ci%SUBJ.length];
    add(t,e,n,C,{fatigue:hard?7:5,sleep:hard?-4:-3,hunger:3,mood:1},
        sj.say+" "+classSay[ci%classSay.length]);
    var node=out[out.length-1]; node.subj=sj.n; node.subjK=sj.k; node.baseSubj=sj.n; node.baseSubjK=sj.k;
    ci++;
  }
  add(380,430,"6:20到班 · 早读",C,{fatigue:5,sleep:-3,mood:3},"天刚蒙蒙亮，整栋楼已经是背书声了。");
  add(430,450,"早饭",F,{hunger:-42,mood:6},"二十分钟，跑去西南角、吃完、再跑回来。");
  add(450,470,"早饭间",C,{mood:2},"回班里缓口气，翻翻今天要交的作业。");
  lesson(470,510,"上午第一节"); lesson(520,560,"上午第二节");
  add(560,580,"大课间",{p:"操场 / 楼间院落",x:-70,z:-80},{mood:7,fatigue:4,hunger:4,social:3},
      "二十分钟放风，红跑道上整班一起活动。",{x:28,z:-58,p:"立德楼院落"});
  lesson(580,620,"上午第三节"); lesson(630,670,"上午第四节"); lesson(680,720,"上午第五节");
  add(720,740,"午饭",F,{hunger:-50,mood:7,social:2},"铃一响就往西南角冲，队伍排到食堂门口。");
  add(740,785,"午饭间",C,{mood:3,fatigue:2},"教室里有人写题，有人趴着发呆。");
  add(785,810,"午休",C,{sleep:14,fatigue:-10,mood:4},"只有二十五分钟。趴桌也好、回寝也好，眯一会儿是一会儿。",{x:D.x,z:D.z,p:D.p});
  lesson(820,860,"下午第一节",1); lesson(870,910,"下午第二节"); lesson(920,960,"下午第三节");
  lesson(970,1010,"下午第四节"); lesson(1020,1060,"下午第五节");
  add(1060,1080,"晚饭",F,{hunger:-48,mood:8,social:2},"粉紫色的黄昏，球场高杆灯刚亮。");
  lesson(1090,1130,"晚上第一节"); lesson(1140,1180,"晚上第二节",1); lesson(1190,1230,"晚上第三节",1);
  lesson(1240,1280,"晚上第四节",1); lesson(1280,1320,"晚上第五节",1);
  add(1320,1340,"回寝洗漱",D,{mood:6,fatigue:-5},"路灯下的人流，聊的全是今天的题。二十分钟洗漱完。");
  add(1340,1352,"熄灯",D,{sleep:24,mood:6},"22:20，灯一灭，卧谈会才刚刚开始。");
  return out;
})();
var taskIdx=0, doneCount=0, dayOver=false;
