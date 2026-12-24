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
  var wetTopMats=[], wetLegMats=[], lensM=null; /* lensM 进 userData 字面量 (A347) */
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
  cyl(torso,jacket,0,.045,0,.17,.175,.075,.62);                      /* 衣摆 */
  cyl(torso,skin,0,.585,.005,.044,.05,.12);                          /* 脖子 */
  if(detail){
    var hem=new THREE.Mesh(new THREE.TorusGeometry(.168,.009,7,24),jacketD);
    hem.rotation.x=Math.PI/2; hem.position.y=.018; hem.scale.set(1,.62,1); torso.add(hem); /* 衣摆罗纹 */
    [-1,1].forEach(function(sd){ /* 上衣侧缝 + 裤子斜插袋 + 裤袢 */
      box(.008,.4,.01,jacketD,sd*.17,.3,0,torso).castShadow=false;
      var pk=box(.012,.11,.02,pantsD,sd*.145,.02,.082,hips); pk.rotation.z=sd*.5; pk.castShadow=false;
      box(.02,.055,.012,pantsD,sd*.09,.085,.1,hips).castShadow=false;
    });
    box(.055,.04,.014,mat(0x8a8f96,.35),0,.085,.104,hips).castShadow=false;  /* 皮带扣 */
    box(.014,.09,.01,pantsD,0,-.01,.102,hips).castShadow=false;             /* 门襟线 */
  }
  var collar=new THREE.Mesh(new THREE.TorusGeometry(.06,.017,8,18),jacket);
  collar.rotation.x=Math.PI/2; collar.position.y=.562; torso.add(collar);
  var tee=(opt.kind==="tee"||!opt.kind);
  var summerHide=[];   /* 夏日收起的卫衣兜帽/外套门襟 (A39) */
  if(opt.kind==="hoodie"){
    summerHide.push(ball(torso,jacket,0,.545,-.095,.115,.085,.06,.35)); /* 兜帽堆在背后 */
    summerHide.push(ball(torso,jacket,0,.105,.088,.105,.062,.032));     /* 袋鼠兜 */
    [-.045,.045].forEach(function(x){
      var ds=cyl(torso,mat(0xe8e2d2,.8),x,.43,.108,.008,.008,.17); ds.rotation.x=.06;
      summerHide.push(ds);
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
  if(opt.pack!==false){                                              /* 双肩包: 圆角包身+前兜+提手+肩带 */
    var packM=mat(opt.packC||0xa03424,.92), strapM=mat(0x2c2c30,.9);
    regWet(wetTopMats,packM,opt.packC||0xa03424,.30);
    ball(torso,packM,0,.295,-.178,.152,.222,.082);
    ball(torso,packM,0,.205,-.248,.102,.125,.042);
    box(.19,.018,.012,strapM,0,.335,-.288,torso).castShadow=false;   /* 前兜拉链 */
    var handle=new THREE.Mesh(new THREE.TorusGeometry(.045,.011,7,14,Math.PI),strapM);
    handle.position.set(0,.515,-.17); torso.add(handle);
    [-1,1].forEach(function(sd){
      var strap=new THREE.Mesh(new THREE.TorusGeometry(.155,.021,7,16,Math.PI*.92),strapM);
      strap.position.set(sd*.115,.40,-.01); strap.rotation.y=Math.PI/2;
      strap.rotation.z=.12; strap.scale.set(1,1.18,1); torso.add(strap);
    });
  }
  /* 头: 颅骨+下颌+鼻+耳, 脸曲面贴合 */
  var head=new THREE.Group(); head.position.y=.60; torso.add(head);
  ball(head,skin,0,.105,0,.082,.112,.094);
  ball(head,skin,0,.032,.014,.06,.054,.068);                         /* 下颌/下巴 */
  ball(head,skin,0,.082,.093,.015,.027,.02,.25);                     /* 鼻子 */
  [-1,1].forEach(function(sd){
    ball(head,skin,sd*.08,.098,-.004,.014,.026,.02);                 /* 耳朵 */
    ball(head,skin,sd*.052,.062,.062,.03,.026,.03);                  /* 颧骨 */
  });
  ball(head,skin,0,.128,.07,.058,.02,.032);                          /* 眉骨 */
  ball(head,skin,0,.018,.052,.026,.02,.03);                          /* 下巴 */
  var _fv=opt.face!=null?opt.face:Math.floor(Math.random()*3);
  window.__faces=window.__faces||[0,1,2].map(function(v){return canvasTex(256,288,function(c,W,H){
    c.clearRect(0,0,W,H); c.lineCap="round";
    /* 眼窝/鼻侧/下巴的柔和阴影, 让脸有体积 */
    [74,182].forEach(function(x){
      var gr=c.createRadialGradient(x,112,4,x,112,34);
      gr.addColorStop(0,"rgba(150,100,70,.20)"); gr.addColorStop(1,"rgba(150,100,70,0)");
      c.fillStyle=gr; c.beginPath(); c.arc(x,112,34,0,7); c.fill();
    });
    [74,182].forEach(function(x,ei){
      /* 眉毛: 一根根短线, 内高外低 */
      c.strokeStyle="rgba(52,40,32,.88)";
      for(var i=0;i<16;i++){var t=i/15,bx=x-26+t*52,by=82-Math.sin(t*Math.PI)*7+(v===2?3:0);
        c.lineWidth=2.6-t*1.1; c.beginPath(); c.moveTo(bx,by+3);
        c.lineTo(bx+5,by-2-Math.sin(t*Math.PI)*2); c.stroke()}
      /* 眼睛: 杏仁眼白+棕虹膜+瞳孔+高光+上眼睑线+双眼皮褶 */
      c.fillStyle="#f4efe8"; c.beginPath();
      c.moveTo(x-21,116); c.quadraticCurveTo(x,103,x+21,116);
      c.quadraticCurveTo(x,126,x-21,116); c.fill();
      c.save(); c.beginPath();
      c.moveTo(x-21,116); c.quadraticCurveTo(x,103,x+21,116);
      c.quadraticCurveTo(x,126,x-21,116); c.clip();
      c.fillStyle="#4a3220"; c.beginPath(); c.arc(x,115,9.5,0,7); c.fill();
      c.fillStyle="#17100b"; c.beginPath(); c.arc(x,115,4.6,0,7); c.fill();
      c.fillStyle="rgba(255,255,255,.95)"; c.beginPath(); c.arc(x+3,111,2.2,0,7); c.fill();
      c.restore();
      c.strokeStyle="rgba(38,28,22,.92)"; c.lineWidth=3.2;
      c.beginPath(); c.moveTo(x-21,116); c.quadraticCurveTo(x,102,x+21,116); c.stroke();
      c.strokeStyle="rgba(120,84,60,.55)"; c.lineWidth=2;
      c.beginPath(); c.moveTo(x-17,106); c.quadraticCurveTo(x,95,x+17,106); c.stroke(); /* 双眼皮 */
      c.strokeStyle="rgba(120,84,60,.4)"; c.lineWidth=1.8;
      c.beginPath(); c.moveTo(x-15,124); c.quadraticCurveTo(x,130,x+15,124); c.stroke(); /* 卧蚕 */
    });
    /* 鼻侧阴影 + 鼻孔 (3D 鼻梁在中间) */
    c.strokeStyle="rgba(150,102,72,.5)"; c.lineWidth=3;
    [-13,13].forEach(function(dx){c.beginPath();c.moveTo(128+dx*.55,124);
      c.quadraticCurveTo(128+dx,150,128+dx,164);c.stroke()});
    c.fillStyle="rgba(110,70,50,.65)";
    [-8,8].forEach(function(dx){c.beginPath();c.ellipse(128+dx,170,3.4,2.4,0,0,7);c.fill()});
    /* 嘴唇: 上下唇分色, 嘴角微收 */
    var my=v===2?208:204, smile=v===1?7:v===0?3:0;
    c.fillStyle=v===1?"#b96a5e":"#a95f52";
    c.beginPath(); c.moveTo(102,my);
    c.quadraticCurveTo(118,my-7,128,my-3); c.quadraticCurveTo(138,my-7,154,my);
    c.quadraticCurveTo(140,my+11+smile,128,my+11+smile);
    c.quadraticCurveTo(116,my+11+smile,102,my); c.fill();
    c.strokeStyle="rgba(110,52,44,.8)"; c.lineWidth=2.4;
    c.beginPath(); c.moveTo(102,my); c.quadraticCurveTo(128,my+3+smile*.5,154,my); c.stroke();
    c.fillStyle="rgba(255,255,255,.28)";
    c.beginPath(); c.ellipse(128,my+7,13,3.4,0,0,7); c.fill();      /* 下唇高光 */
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
  if(opt.hairStyle!=="buzz"&&opt.hairStyle!=="middle"){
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
  }
  if(opt.glasses){
    var gm=mat(0x22262c,.35);
    /* 镜片 (A347): 以前只有镜框, 镜片是空的——隆冬进楼起雾、
       淋雨挂雨珠都无处落。两片薄圆盘, 平时一层淡淡反光,
       雾/雨珠量驱动不透明度 (animatePerson), 一人一份材质 */
    lensM=__stdMat({color:0xdfe9f2,roughness:.15,transparent:true,
      opacity:.08,depthWrite:false});
    [-1,1].forEach(function(sd){
      var rim=new THREE.Mesh(new THREE.TorusGeometry(.033,.0042,7,20),gm);
      rim.position.set(sd*.038,.116,.094); rim.scale.set(1.12,.92,1); head.add(rim);
      var lens=new THREE.Mesh(new THREE.CircleGeometry(.031,18),lensM);
      lens.position.set(sd*.038,.116,.093); lens.scale.set(1.12,.92,1);
      lens.castShadow=false; head.add(lens);
      box(.005,.005,.085,gm,sd*.079,.126,.052,head);
    });
    box(.026,.005,.005,gm,0,.124,.096,head);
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
    return {hip:hip,knee:knee,ankle:shoe};
  }
  var aL=arm(-1), aR=arm(1), lL=leg(-1), lR=leg(1);
  var H=opt.h||(opt.pony?1.63+Math.random()*.09:1.68+Math.random()*.12);
  g.scale.setScalar(H/1.74);
  g.userData={hips:hips,torso:torso,chest:chest,head:head,
    armL:aL.sh,armR:aR.sh,elbowL:aL.elbow,elbowR:aR.elbow,
    legL:lL.hip,legR:lR.hip,kneeL:lL.knee,kneeR:lR.knee,
    ankleL:lL.ankle,ankleR:lR.ankle,
    wetTopMats:wetTopMats,wetLegMats:wetLegMats,lensM:lensM,
    wetTop:0,wetLegs:0,snowAmt:0,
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
  g.userData.canopyC=umbC; g.userData.canopyWet=0; /* 伞面挂水变深 (A348) */
  g.userData.hasUmb=opt.umb!=null?opt.umb:Math.random()<.68;
  g.userData.umbAmt=0;
  /* 肩头头顶积雪 (A344): 雪里走一会儿肩上头上落一层白, 进屋
     慢慢化、雨一冲就没。两片扁球, 积雪量驱动缩放, 平时隐藏
     不占绘制; 材质全校共用一份 */
  if(!window.__snowCapMat)window.__snowCapMat=__stdMat({color:0xf4f8fc,roughness:.95});
  var snowCapHead=ball(head,window.__snowCapMat,0,.212,-.008,.072,.026,.082);
  var snowCapSh=ball(torso,window.__snowCapMat,0,.595,-.006,.16,.032,.09);
  snowCapHead.castShadow=snowCapSh.castShadow=false;
  snowCapHead.visible=snowCapSh.visible=false;
  g.userData.snowCaps=[[snowCapHead,.072,.026,.082],[snowCapSh,.16,.032,.09]];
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
    [phone,umb].forEach(function(p){p.traverse(function(m){keep.add(m)})});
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
  W.armLx=-s*swing*.8;
  W.armRx=s*swing*.8;
  W.armLz=-.065-Math.max(0,-s)*.03-aS*.13;
  W.armRz=.065+Math.max(0,s)*.03+aS*.13;
  W.elbLx=-__lerpRf(.34,.98,rf)-Math.max(0,s)*amp*.5*aF;
  W.elbRx=-__lerpRf(.34,.98,rf)-Math.max(0,-s)*amp*.5*aF;
  W.hipsY=.915+Math.abs(c)*__lerpRf(.032,.075,rf);
  W.hipsX=-dS*.03*s;
  W.hipsRx=__lerpRf(.04,.13,rf)*Math.max(dF,-.35);
  W.hipsRy=s*.07*aF;
  W.hipsRz=c*__lerpRf(.06,.045,rf)+dS*.04;
  W.torRx=__lerpRf(.015,.1,rf)*Math.max(dF,-.3);
  W.torRy=-s*.11*aF;
  W.torRz=-c*.035+dS*.08;
  W.headRx=__lerpRf(-.01,.06,rf);
  W.headRy=s*.04*aF;
  W.headRz=-c*.02;
  W.chest=1;
  W.ankLx-=W.kneeLx*.32; W.ankRx-=W.kneeRx*.32; /* 脚掌滚动跟膝走 */
  var I=__poseI;   /* scratch 复用逐字段覆盖 (A172) */
  I.legLx=0;
  I.legRx=0;
  I.legLz=0;
  I.legRz=0;
  I.kneeLx=.02;
  I.kneeRx=.02;
  I.ankLx=0;
  I.ankRx=0;
  I.armLx=0;
  I.armRx=0;
  I.armLz=-.065;
  I.armRz=.065;
  I.elbLx=-.18;
  I.elbRx=-.18;
  I.hipsY=.92+Math.sin(ip)*.006;
  I.hipsX=Math.sin(ip*.45)*.012;
  I.hipsRx=0;
  I.hipsRy=0;
  I.hipsRz=Math.sin(ip*.45)*.018;
  I.torRx=0;
  I.torRy=Math.sin(ip*.45)*-.02;
  I.torRz=Math.sin(ip*.45)*-.012;
  I.headRx=Math.sin(ip*.5)*.045;
  I.headRy=Math.sin(ip*.37)*.2;
  I.headRz=Math.sin(ip*.45)*-.01;
  I.chest=1+Math.sin(ip*1.15)*.015;
  /* 雨伞开合 (A305): 按每个人自己的位置——下雨+带了伞+不是室内人+
     头顶没遮蔽才撑, 约半秒展开/收起; 走进连廊/雨棚/车棚/牌坊底下
     收伞, 出来再撑。主角与手电手不撑。以前只看玩家在不在室内,
     教室里的人也撑伞、玩家进楼室外伞全收。 */
  var _umbRain=(typeof weather!=="undefined"&&weather==="rain");
  var _umbUnder=_umbRain&&typeof shelters!=="undefined"&&
    groundUnderShelter(g.position.y,
      shelterTopAt(g.position.x,g.position.z,shelters));
  var _umbWant=(typeof player!=="undefined"&&g!==player)?
    umbrellaWant(_umbRain,u.hasUmb,u.noUmb,u.indoorPerson,_umbUnder):0;
  u.umbAmt+=(_umbWant-u.umbAmt)*(1-Math.exp(-dt*5));
  if(u.umbrella){
    u.umbrella.visible=u.umbAmt>.03;
    if(u.umbrella.visible){
      var _us=.12+.88*u.umbAmt;                 /* 伞面从收拢展开, 不是凭空出现 */
      u.canopy.scale.set(_us,.55+.45*u.umbAmt,_us);
      u.umbrella.rotation.z=Math.sin(u.idlePhase*.7)*.035*u.umbAmt;   /* 手持微晃 */
    }
    /* 伞面挂水变深+伞沿滴水 (A348): 以前撑着伞走在雨里伞面
       颜色不变、伞沿一滴不滴, 水像被伞面吃掉。撑开淋雨伞面
       按衣服一把尺变深, 伞沿约半秒一滴顺边落进湿印池;
       收起/进棚慢慢干透还原 */
    if(typeof clothWetStep==="function"&&u.canopy){
      var _cwT=(_umbRain&&u.umbAmt>.6)?1:0;
      u.canopyWet=clothWetStep(u.canopyWet||0,_cwT,dt);
      if(Math.abs(u.canopyWet-(u._canopyWetShown==null?-1:u._canopyWetShown))>.004){
        u._canopyWetShown=u.canopyWet;
        u.canopy.material.color.setHex(u.canopyC)
          .multiplyScalar(clothWetShade(u.canopyWet,.34));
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
    var _underW=_umbUnder||(_snowyW&&typeof shelters!=="undefined"&&
      groundUnderShelter(g.position.y,
        shelterTopAt(g.position.x,g.position.z,shelters)));
    var _exposedW=!_indoorW&&!_underW;
    var _wt=clothWetTargets(_umbRain,u.umbAmt,_exposedW);
    u.wetTop=clothWetStep(u.wetTop||0,_wt[0],dt);
    u.wetLegs=clothWetStep(u.wetLegs||0,_wt[1],dt);
    if(Math.abs(u.wetTop-(u._wetTopShown==null?-1:u._wetTopShown))>.004){
      u._wetTopShown=u.wetTop;
      u.wetTopMats.forEach(function(r){
        r[0].color.setHex(r[1]).multiplyScalar(clothWetShade(u.wetTop,r[2]))});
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
          r[0].color.setHex(r[1]).multiplyScalar(clothWetShade(u.wetTop,.32))});
      }
    }
    if(Math.abs(u.wetLegs-(u._wetLegsShown==null?-1:u._wetLegsShown))>.004){
      u._wetLegsShown=u.wetLegs;
      u.wetLegMats.forEach(function(r){
        r[0].color.setHex(r[1]).multiplyScalar(clothWetShade(u.wetLegs,r[2]))});
    }
    u.snowAmt=snowCapStep(u.snowAmt||0,_snowyW&&_exposedW,_umbRain,dt);
    if(u.snowCaps){
      var _capOn=u.snowAmt>.04;
      u.snowCaps.forEach(function(c){
        c[0].visible=_capOn;
        if(_capOn){var _cs=.55+.45*u.snowAmt;
          c[0].scale.set(c[1]*_cs,c[2]*(.3+.7*u.snowAmt),c[3]*_cs)}});
    }
    if(typeof clothDripTick==="function"&&typeof wetPrints!=="undefined"&&speed<.6){
      var _cd=clothDripTick(u.wetTop,!_umbRain||!_exposedW,u._clothDripT||0,dt);
      u._clothDripT=_cd[0];
      if(_cd[1]&&(_isPlayerW||Math.hypot(g.position.x-player.position.x,
          g.position.z-player.position.z)<55))
        wetPrints.add(g.position.x,g.position.z,g.rotation.y,
          (Math.random()-.5)*1.6,.8,g.position.y,.5,1.05);
    }
    /* 镜片起雾/挂雨珠 (A347): 隆冬室外镜片冻凉, 进暖楼蒙雾
       再慢慢散; 没伞淋雨挂雨珠。按本人位置判 (同伞 A305),
       棚下连廊半室外不起雾, 只有真进楼才算暖 */
    if(u.lensM&&typeof lensFogStep==="function"){
      var _ckW=u.clothKey||(typeof window!=="undefined"&&window.__clothSeason);
      var _envW=_indoorW?"warm":
        (_umbRain&&_exposedW&&u.umbAmt<.5)?"rain":
        ((_ckW==="winter"||_ckW==="cold"||_snowyW)&&_exposedW)?"cold":"mild";
      var _lf=lensFogStep(u._lensFog||0,u._lensChill||0,u._lensDrop||0,_envW,dt);
      u._lensFog=_lf[0];u._lensChill=_lf[1];u._lensDrop=_lf[2];
      var _lo=lensOpacity(_lf[0],_lf[2]);
      if(Math.abs(_lo-(u._lensShown==null?-1:u._lensShown))>.004){
        u._lensShown=_lo; u.lensM.opacity=_lo;
      }
    }
  }
  /* 待机生活动作 (2026-12-23 继续做): 同学停下时不再干站着——看手机/比划聊天/
     伸懒腰/揣兜轮换, 雪天室外改搓手哈气跺脚; 每套平滑进出, 只叠在站立姿势上,
     一走动就随 moveW 淡掉;
     主角不做 (玩家站着就是站着)。只动姿势, 不改路线作息。撑伞时右手占着, 不做。 */
  if(typeof player!=="undefined"&&g!==player&&!u.noIdle&&u.umbAmt<.3){
    var ia=u.idleAct||(u.idleAct={kind:null,t:0,dur:0,next:1+Math.random()*3.5,last:null});
    if(speed>.35||u.moveW>.3){ia.kind=null;ia.next=Math.max(ia.next,2.5+Math.random()*4)}
    else if(ia.kind){
      ia.t+=dt;
      if(ia.t>=ia.dur){ia.last=ia.kind;ia.kind=null;ia.next=4+Math.random()*6}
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
        ia.kind=_cold&&_roll<.45?"warm"
              :_hot&&_roll<.42?"fan"
              :_roll<.3?"phone":_roll<.58?"chat":_roll<.74?"stretch":"pocket";
        if(ia.kind===ia.last)ia.kind=ia.kind==="phone"?"chat":"phone";   /* 不连着做同一套 */
        ia.t=0;
        ia.dur=ia.kind==="phone"?4+Math.random()*3:ia.kind==="chat"?3+Math.random()*2.2
              :ia.kind==="stretch"?2.3:ia.kind==="warm"?3.5+Math.random()*2.5
              :ia.kind==="fan"?3.5+Math.random()*2.5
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
      }else if(ia.kind==="fan"){              /* 夏日扇风: 右手拢在脸侧快速扇, 左手叉腰, 头微微偏开 */
        var _fan=Math.sin(_t*13);
        I.armRx+=(-.34-I.armRx)*_amt;
        I.elbRx+=(-2.05+_fan*.34-I.elbRx)*_amt;
        I.armRz+=(.34+_fan*.05-I.armRz)*_amt;
        I.armLx+=(.10-I.armLx)*_amt; I.elbLx+=(-.92-I.elbLx)*_amt;
        I.armLz+=(.30-I.armLz)*_amt;          /* 左手叉腰 */
        I.headRz+=.07*_amt; I.headRx+=.05*_amt; I.torRz-=.02*_amt;
        I.hipsX-=.02*_amt; I.kneeRx+=.06*_amt;
      }else{                                  /* 揣兜: 重心压一条腿, 另一条腿虚点地 */
        I.armLx+=(.14-I.armLx)*_amt; I.armRx+=(.14-I.armRx)*_amt;
        I.elbLx+=(-.58-I.elbLx)*_amt; I.elbRx+=(-.58-I.elbRx)*_amt;
        I.armLz+=(.05-I.armLz)*_amt; I.armRz+=(-.05-I.armRz)*_amt;
        I.hipsX+=.038*_amt; I.hipsRz+=.055*_amt;
        I.legLz+=.075*_amt; I.kneeLx+=.14*_amt; I.ankLx-=.1*_amt;
      }
    }
    if(u.phone)u.phone.visible=ia.kind==="phone"&&_amt>.45;
    if(u.breath){                            /* 哈气: 一呼一团, 往前飘着散开 */
      var _bw=ia.kind==="warm"&&_amt>.25;
      u._breathWarm=_bw;
      u.breath.visible=_bw;
      if(_bw){
        var _bp=(ia.t%1.7)/1.7;
        u.breath.material.opacity=.42*Math.sin(_bp*Math.PI)*_amt;
        u.breath.scale.set(.1+.17*_bp,.075+.12*_bp,1);
        u.breath.position.set(0,.015+.035*_bp,.16+.11*_bp);
      }
    }
  }else{
    if(u.phone)u.phone.visible=false;
    u._breathWarm=false;
  }
  /* 冷天哈气 (A39): 以前只有雪天站着搓手才冒白雾, 隆冬清晨走路的人
     嘴前干干净净。现在冬/冷季室外人人一呼一团 (主角第三人称也有,
     第一人称藏起免糊脸; 进楼不冒)。搓手待机那团更浓, 上面已处理。 */
  if(u.breath&&!u._breathWarm){
    var _ck=u.clothKey||window.__clothSeason;
    var _coldAir=(_ck==="winter"||_ck==="cold")&&!u.indoorPerson&&
      !(typeof player!=="undefined"&&g===player&&
        ((typeof indoor!=="undefined"&&indoor)||
         (typeof firstPerson!=="undefined"&&firstPerson)));
    if(_coldAir){
      var _bt=(((typeof elapsed!=="undefined"?elapsed:0)+u.phase*1.7)%2.6)/2.6;
      if(_bt<.45){
        var _bf=_bt/.45;
        u.breath.visible=true;
        u.breath.material.opacity=.26*Math.sin(_bf*Math.PI)*(speed>.35?.85:1);
        u.breath.scale.set(.085+.15*_bf,.065+.105*_bf,1);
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
    u.armR.rotation.x+=(-.22-u.armR.rotation.x)*_ua;
    u.armR.rotation.z+=(.20-u.armR.rotation.z)*_ua;
    u.elbowR.rotation.x+=(-1.02-u.elbowR.rotation.x)*_ua;
  }
  u.hips.position.y=__blendPose("hipsY",_sm,w,_kFast,_kSlow); u.hips.position.x=__blendPose("hipsX",_sm,w,_kFast,_kSlow);
  u.hips.rotation.x=__blendPose("hipsRx",_sm,w,_kFast,_kSlow); u.hips.rotation.y=__blendPose("hipsRy",_sm,w,_kFast,_kSlow); u.hips.rotation.z=__blendPose("hipsRz",_sm,w,_kFast,_kSlow);
  if(u.torso){u.torso.rotation.x=__blendPose("torRx",_sm,w,_kFast,_kSlow); u.torso.rotation.y=__blendPose("torRy",_sm,w,_kFast,_kSlow); u.torso.rotation.z=__blendPose("torRz",_sm,w,_kFast,_kSlow)}
  u.head.rotation.x=__blendPose("headRx",_sm,w,_kFast,_kSlow); u.head.rotation.y=__blendPose("headRy",_sm,w,_kFast,_kSlow); u.head.rotation.z=__blendPose("headRz",_sm,w,_kFast,_kSlow);
  if(u.chest){var _br=__blendPose("chest",_sm,w,_kFast,_kSlow); u.chest.scale.set(_br,1,.59*_br)}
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
var npcLooks=[
 {kind:"tee",jacket:0xf2f0ea,print:0x2c3138,pants:0x1d2026,packC:0x22262c},
 {kind:"tee",jacket:0xe8d8e2,print:0xc96a8a,pants:0x4a5a72,pony:true,packC:0xc96a8a,glasses:true},
 {kind:"hoodie",jacket:0x2c3138,pants:0x3a4048,packC:0x1d2026},
 {kind:"tee",jacket:0xa03424,print:0xf2f0ea,pack:false,pants:0x22262c,shoe:0xd86a2a},
 {kind:"hoodie",jacket:0xd8d2c4,pants:0x2c3138,pony:true,packC:0x3c5a3c},
 {kind:"jacket",jacket:0x35424e,inner:0xf2f0ea,pants:0x1d2026,packC:0xe8a13a,glasses:true},
 {kind:"tee",jacket:0x9ec0d8,print:0xf2f0ea,pants:0xe2ded2,pony:true,packC:0x5a3c6e},
 {kind:"tee",jacket:0xf2f0ea,print:0xa03424,pants:0x5a6a82,packC:0x24365a},
 {kind:"hoodie",jacket:0x5a6e4c,pants:0x2c2c30,packC:0xa03424,glasses:true},
 {kind:"tee",jacket:0x1e4a3c,print:0xf2c94c,pack:false,pants:0x1d2026,shoe:0xf2c94c},
 {kind:"jacket",jacket:0xc4b49a,inner:0x2c3138,pants:0x3a3430,pony:true,packC:0x2b5f9e},
 {kind:"tee",jacket:0x2c2c30,print:0xe8e2d2,pants:0x4a4a52,packC:0x8a4a38,glasses:true}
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
