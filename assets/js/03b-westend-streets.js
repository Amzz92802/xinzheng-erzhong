/* 重生之我在新郑二中上高三 · 03b-westend-streets.js
   教学楼西端连廊厕所/路网铺装/街景校准
   2026-12-23 继续拆分: index.html 按序加载的经典脚本, 全局共享, 顺序勿改。 */
/* ---- 教学楼西端: 西楼梯间 + 开敞连廊 + 连廊男女厕 (步行连通三栋) ---- */
function buildTeachWest(b){
  var g=buildingG, W=bState.W, D=bState.D, links=TEACH_LINKS[b.id];
  var bridgeX=-W/2-2.3, stairX=-W/2-4.6, west=stairX-bState.stair.len;
  var T=bState.teach={bridgeX:bridgeX,stairX:stairX,west:west,links:links,end:17.8,
    wc:[{t:9.4},{t:13.0}]};   /* 男女按方位定: teachWcGender(s,t), 左(南)男右(北)女 */
  var wallM=mat(0xefe9da,.96), lowM=mat(0xb9a888,.95), colM=mat(0xf6f0de,.88),
      brownM=mat(0x8a5a44,.92), greyC=mat(0x9a9c98,.8), darkM=mat(0x2c2c30,.7);
  var snowing=(typeof snow!=="undefined"&&snow);
  /* 连廊两头院落: 硬化/积雪 + 方形树池 + 绿篱 (开敞走廊望出去) */
  links.forEach(function(lk){
    var s=lk.s;
    var yd=new THREE.Mesh(new THREE.PlaneGeometry(56,20),
      snowing?__stdMat({color:0xdfe5ec,roughness:.95}):floorMat("tile",56,20));
    yd.rotation.x=-Math.PI/2; yd.position.set(bridgeX+10,-.05,s*13); yd.receiveShadow=true; g.add(yd);
    for(var ti=0;ti<5;ti++){
      var tx=bridgeX+7+ti*8.4, tz=s*(9+(ti%2)*4.5), tg=new THREE.Group();
      tg.position.set(tx,0,tz); g.add(tg);
      box(2.7,.42,2.7,mat(0x8d8880,1),0,.21,0,tg);
      if(snowing)box(2.5,.16,2.5,mat(0xe9edf2,.95),0,.5,0,tg);
      __placeTree(makeTree("broad",__posSeed(tx-13,tz+5),snowing),0,0,.9,tg);
    }
    box(30,.8,1.1,__stdMat({color:snowing?0xcfd8dc:0x33502c,roughness:1,flatShading:true}),
      bridgeX+20,.4,s*5.2,g);
    /* 对面那栋的走廊立面 (连廊尽头, 雪夜亮灯) */
    var dest=BUILDINGS.filter(function(q){return q.id===lk.to})[0];
    (function(){ /* 对面楼实体: 灰首层/粉红砖/米白顶层/白柱栏板/深窗。
       连廊轴线 (u=-8) 每层开真洞口 3.9m 宽 3.0m 高: 中间不许有墙/窗/栏板挡路,
       洞后是真小厅+东走廊, 中轴对面同宽开口继续通下一段连廊/院落,
       人走进小厅才接力到对面楼同一层小厅 (teachThreshold)。 */
      var og=new THREE.Group(); og.position.set(bridgeX+8,0,s*(T.end+2.2)); g.add(og);
      var B=geoBatch(og), HB=geoBatch(g), FH2=3.7;
      var bandM=[photoMat("block-grey",1.9,0xbfc2c4),photoMat("brick-pink",1.35),
                 photoMat("brick-pink",1.35),photoMat("brick-pink",1.35),
                 photoMat("brick-cream",1.5)];
      var glass=__stdMat({color:0x40586c,roughness:.16,metalness:.3});
      for(var f=0;f<5;f++){
        var Y2=f*FH2;
        /* 墙体分段: 连廊中轴全程无墙无窗 (2026-12-22 用户截图: 远端红墙+
           两扇黑窗挡视线)。洞口放宽到连廊全宽 4.7m, 左右墙体退到轴线
           ±2.35 以外, 中间只有洞上过梁, 一眼望穿小厅到下一段连廊。 */
        box(4.65,FH2,3,bandM[f],-12.68,Y2+FH2/2,0,og);
        box(20.65,FH2,3,bandM[f],4.68,Y2+FH2/2,0,og);
        box(4.7,FH2-3.0,3,bandM[f],-8,Y2+3.0+(FH2-3.0)/2,0,og);
        /* 洞口白框柱 + 梁 (柱在洞口两边, 不进中轴) */
        [-10.35,-5.65].forEach(function(uu){
          B.box(mat(0xf6f0de,.88),.36,3.0,.4,uu,Y2+1.5,-s*1.55)});
        B.box(mat(0xf6f0de,.88),5.1,.34,.42,-8,Y2+3.02,-s*1.55);
        /* 洞后真小厅+东走廊 (2026-12-22 用户实测: 旧版洞后远墙+大黑窗+门挡路, 全拆):
           中轴全程开敞——穿洞进厅, 厅东边就是走廊 (北墙教室门窗/南栏板白柱),
           厅对面同宽开口继续通下一段连廊或院落, 中间不许有墙/窗/门。 */
        var hz=s*(T.end+5.9), farLink=(TEACH_LINKS[lk.to]||[]).some(function(q){return q.s===s});
        slabMesh(g,4.4,3.7,bridgeX,Y2,s*(T.end+1.85));                 /* 洞口进深地面 */
        slabMesh(g,21.6,4.4,bridgeX+6.4,Y2,hz);                        /* 小厅+走廊地面 */
        if(f===4){HB.box(mat(0xf6f0de,.9),4.4,.16,3.7,bridgeX,Y2+FH2+.02,s*(T.end+1.85));
                  HB.box(mat(0xf6f0de,.9),21.6,.16,4.4,bridgeX+6.4,Y2+FH2+.02,hz)}
        [-2.1,2.1].forEach(function(off){                               /* 进深两侧墙 (不挡中轴) */
          HB.box(mat(0xefe9da,.96),.18,FH2,2.8,bridgeX+off,Y2+FH2/2,s*(T.end+1.9))});
        /* 北墙教室面 (厅+走廊): 中轴开口留空, 东段门窗真开洞, 门后真教室
           (旧版门窗是贴在整墙上的实心盒/深色玻璃, 和教室门口穿模同类) */
        HB.box(mat(0xf1ebdc,.96),2.05,FH2,.26,bridgeX-3.38,Y2+FH2/2,hz-2.2);
        HB.box(mat(0xb7c0b2,.55),2.05,1.15,.3,bridgeX-3.38,Y2+.575,hz-2.2);
        var _segX1=bridgeX+2.35,_segX2=bridgeX+17.2;
        var _hops=[5.6,11.2,16.4].map(function(o){return [bridgeX+o-.6,bridgeX+o+.6,0,2.42]})
          .concat([8.4,13.8].map(function(o){return [bridgeX+o-1.3,bridgeX+o+1.3,1.12,2.84]}));
        wallWithHoles(_segX2-_segX1,FH2,_hops.map(function(r){
          return [r[0]-_segX1,r[1]-_segX1,r[2],r[3]]}),function(uC,yC,uL,yL){
          HB.box(mat(0xf1ebdc,.96),uL,yL,.26,_segX1+uC,Y2+yC,hz-2.2);
          if(yC-yL/2<1.15)HB.box(mat(0xb7c0b2,.55),uL,Math.min(yL,1.15-(yC-yL/2)),.3,
            _segX1+uC,Y2+(yC-yL/2)+Math.min(yL,1.15-(yC-yL/2))/2,hz-2.2);
        });
        /* 门后教室带: 地面/后墙北窗/隔墙/课桌/黑板 */
        slabMesh(g,14.85,4.4,bridgeX+9.78,Y2,hz-4.4);
        HB.box(mat(0xf1ebdc,.96),14.85,FH2,.24,bridgeX+9.78,Y2+FH2/2,hz-6.6);
        [5.6,11.2].forEach(function(off){
          HB.box(__stdMat({color:0x8fb0c0,roughness:.15,metalness:.2}),
            3.2,1.9,.1,bridgeX+off+2.8,Y2+1.95,hz-6.44)});
        [2.35,8.4,13.8,17.2].forEach(function(off){
          HB.box(mat(0xf1ebdc,.96),.18,FH2,4.4,bridgeX+off,Y2+FH2/2,hz-4.4)});
        [[5.6,2.35,8.4],[11.2,8.4,13.8],[16.4,13.8,17.2]].forEach(function(rm){
          var off=rm[0];
          /* 黑板贴东隔墙内侧, 课桌阵列收进本间开间 (东端间窄, 不能越墙) */
          HB.box(mat(0x274d3d,.6),.08,1.35,3.2,bridgeX+rm[2]-.16,Y2+1.95,hz-4.4);
          for(var _dx2=bridgeX+rm[1]+.95;_dx2<bridgeX+rm[2]-1.15;_dx2+=1.14)
            for(var _dz2=hz-3.3;_dz2>hz-5.9;_dz2-=1.2){
              HB.box(mat(0xdec294,.55),.46,.05,.66,_dx2,Y2+.74,_dz2);
              HB.box(mat(0xb4ac9c,.6),.4,.6,.56,_dx2,Y2+.4,_dz2);
              HB.box(mat(0x5a6068,.5),.42,.05,.42,_dx2-.52,Y2+.46,_dz2);
              HB.box(mat(0x5a6068,.5),.05,.52,.42,_dx2-.73,Y2+.74,_dz2);
            }
        });
        [5.6,11.2,16.4].forEach(function(off){                          /* 教室门: 分段门扇+真玻璃 */
          HB.box(mat(0x3d2c22,.55),1.18,1.34,.08,bridgeX+off,Y2+.67,hz-2.2);
          HB.box(mat(0x3d2c22,.55),1.18,.28,.08,bridgeX+off,Y2+2.28,hz-2.2);
          HB.box(mat(0x3d2c22,.55),.16,.8,.08,bridgeX+off-.51,Y2+1.74,hz-2.2);
          HB.box(mat(0x3d2c22,.55),.16,.8,.08,bridgeX+off+.51,Y2+1.74,hz-2.2);
          HB.box(__stdMat({color:0xaecad8,transparent:true,opacity:.25,
            roughness:.1,metalness:.2,side:THREE.DoubleSide}),.86,.8,.03,bridgeX+off,Y2+1.74,hz-2.2);
          HB.box(mat(0x4a3426,.8),1.42,.13,.34,bridgeX+off,Y2+2.48,hz-2.2);
        });
        [8.4,13.8].forEach(function(off){                               /* 走廊窗: 真洞口+玻璃 */
          HB.box(__stdMat({color:0xbdd4e2,transparent:true,opacity:.16,
            roughness:.08,metalness:.2,side:THREE.DoubleSide}),2.6,1.72,.03,bridgeX+off,Y2+1.98,hz-2.2);
          HB.box(mat(0x2e3a36,.5),2.74,.1,.3,bridgeX+off,Y2+2.87,hz-2.2);
          HB.box(mat(0xe8e0cc,.8),2.8,.08,.4,bridgeX+off,Y2+1.08,hz-2.15);
          [-1.32,0,1.32].forEach(function(o){
            HB.box(mat(0x2e3a36,.5),.08,1.72,.08,bridgeX+off+o,Y2+1.98,hz-2.2)});
        });
        /* 南栏板 (厅+走廊): 中轴开口留空, 其余深棕栏板+白柱 */
        [[bridgeX-4.4,bridgeX-2.35],[bridgeX+2.35,bridgeX+17.2]].forEach(function(seg){
          HB.box(mat(0x6e4a3a,.9),seg[1]-seg[0],1.08,.17,(seg[0]+seg[1])/2,Y2+.62,hz+2.2);
          HB.box(mat(0xf6f0de,.88),seg[1]-seg[0],.12,.32,(seg[0]+seg[1])/2,Y2+1.22,hz+2.2)});
        for(var cx2=bridgeX-4.4;cx2<=bridgeX+17.21;cx2+=4.3){
          if(Math.abs(cx2-bridgeX)<2.2)continue;                        /* 中轴开口不立柱 */
          HB.box(mat(0xf6f0de,.88),.42,FH2,.42,cx2,Y2+FH2/2,hz+2.2)}
        /* 中轴两端开口: 双柱+梁, 无墙无窗无门 (近端进厅/远端继续通) */
        [-2.45,2.45].forEach(function(off){
          HB.box(mat(0xf6f0de,.88),.4,3.1,.4,bridgeX+off,Y2+1.55,hz+s*2.2);
          HB.box(mat(0xf6f0de,.88),.4,3.1,.4,bridgeX+off,Y2+1.55,hz-s*2.2)});
        HB.box(mat(0xf6f0de,.88),5.3,.36,.42,bridgeX,Y2+3.12,hz+s*2.2);
        HB.box(mat(0xf6f0de,.88),5.3,.36,.42,bridgeX,Y2+3.12,hz-s*2.2);
        /* 东西两端开口 (楼梯间/走廊尽头): 柱+梁, 不封墙 */
        [bridgeX-4.4,bridgeX+17.2].forEach(function(ex){
          HB.box(mat(0xf6f0de,.88),.42,FH2,.42,ex,Y2+FH2/2,hz-2.2);
          HB.box(mat(0xeae2cf,.92),.36,.42,4.8,ex,Y2+FH2-.45,hz)});
        if(farLink){ /* 下一段连廊继续: 楼板/栏板/灰柱, 一眼望到再下一栋 */
          slabMesh(g,4.5,9.5,bridgeX,Y2,hz+s*6.95);
          [-2.05,2.05].forEach(function(off){
            HB.box(mat(0x6e4a3a,.9),.17,1.08,9.5,bridgeX+off,Y2+.62,hz+s*6.95);
            HB.box(mat(0xf6f0de,.88),.34,.12,9.5,bridgeX+off,Y2+1.22,hz+s*6.95);
            [4.6,8.2,11.4].forEach(function(tt){
              HB.box(mat(0x9a9c98,.8),.38,FH2,.38,bridgeX+off,Y2+FH2/2,hz+s*tt)})});
        }else if(f===0){ /* 尽头栋对面是院落: 绿篱树池全让开中轴, 视线出楼 */
          box(13,.8,1.1,__stdMat({color:snowing?0xcfd8dc:0x33502c,roughness:1,flatShading:true}),
            bridgeX+9.5,.4,hz+s*9.5,g);
          [-7.5,7,13].forEach(function(off){
            var tg2=new THREE.Group(); tg2.position.set(bridgeX+off,0,hz+s*12.5); g.add(tg2);
            box(2.7,.42,2.7,mat(0x8d8880,1),0,.21,0,tg2);
            __placeTree(makeTree("broad",__posSeed(bridgeX+off-13,hz+s*12.5+5),snowing),0,0,.95,tg2)});
        }
        /* 厅内灯带 */
        var lampM=__stdMat({color:0xffffff,emissive:0xfff0d0,emissiveIntensity:1.5});
        HB.box(lampM,1.5,.07,.3,bridgeX,Y2+FH2-.42,s*(T.end+3.2));
        [4.5,10.5,15.5].forEach(function(off){
          HB.box(lampM,1.7,.07,.3,bridgeX+off,Y2+FH2-.42,hz)});
        B.box(mat(0xf2ecdd,.9),30.4,.3,3.6,0,(f+1)*FH2-.12,-s*.3);
        for(var c=0;c<6;c++){ var u=-12.5+c*5;
          if(Math.abs(u+8)<3.4)continue;   /* 中轴那跨: 无窗无栏板, 视线步行全通 */
          B.box(mat(0x3a3e44,.7),3.4,2.0,.12,u,f*FH2+1.95,-s*1.56);
          B.box(glass,3.2,1.84,.14,u,f*FH2+1.95,-s*1.6);
          if(f>0)B.box(mat(0xa86a58,.92),4.5,1.08,.16,u,f*FH2+.6,-s*2.2);
        }
        for(var c2=0;c2<=6;c2++){ if(Math.abs(-15+c2*5+8)<3.2)continue;   /* 中轴不立柱 */
          B.box(mat(0xf2ecdd,.9),.42,FH2,.42,-15+c2*5,f*FH2+FH2/2,-s*2.2)}
      }
      B.flush(); HB.flush();
    })();
    var orf=gableRoof(30,4,2.6,ROOF); orf.position.set(bridgeX+8,17.7,s*(T.end+2.2)); g.add(orf);
    if(snowing||(typeof timeMin!=="undefined"&&(timeMin>1080||timeMin<380))){
      var litT=canvasTex(760,440,function(c,W2,H2){
        c.clearRect(0,0,W2,H2);
        for(var f=0;f<5;f++)for(var q=0;q<9;q++){
          if((f*5+q*3)%4===1)continue;
          var x=34+q*82,y=30+f*86;
          c.fillStyle=(f+q)%3?"rgba(255,224,168,.96)":"rgba(205,228,250,.94)";
          c.fillRect(x,y,52,42);
          c.fillStyle="rgba(60,44,28,.85)";c.fillRect(x+24,y,4,42);c.fillRect(x,y+19,52,4);
        }
      });
      [[bridgeX-4.2,3.6,-6],[bridgeX+12.2,19.6,2.4]].forEach(function(seg){
        var lt=litT.clone(); lt.needsUpdate=true;
        lt.repeat.set(seg[1]/28,1); lt.offset.set((seg[2]+6)/28,0);
        var litP=new THREE.Mesh(new THREE.PlaneGeometry(seg[1],16.4),
          new THREE.MeshBasicMaterial({map:lt,transparent:true}));
        litP.position.set(seg[0],8.6,s*(T.end+.55)); if(s>0)litP.rotation.y=Math.PI; g.add(litP);
      });
    }
    var dp=plateMesh(dest?dest.n.replace("（高三）",""):"教学楼",false);
    dp.scale.set(1.4,1.1,1); dp.position.set(bridgeX+5.6,3.3,s*(T.end+.66));   /* 贴对面楼首层墙面, 不压中轴洞口 */
    if(s>0)dp.rotation.y=Math.PI; g.add(dp);
  });
  b.floors.forEach(function(fl,fi){
    var Y=fi*FLOOR_H;
    /* 西端小厅 (4.6m): 连廊口在这里, 再往西是西楼梯间 */
    slabMesh(g,4.6,D,-W/2-2.3,Y,0);
    [-1,1].forEach(function(s){
      var has=links.some(function(l){return l.s===s});
      var segs=has?[[stairX,bridgeX-1.95],[bridgeX+1.95,-W/2]]:[[stairX,-W/2]];
      segs.forEach(function(seg){
        var l=seg[1]-seg[0]; if(l<.08)return;
        if(s<0){ box(l,FLOOR_H,.26,wallM,(seg[0]+seg[1])/2,Y+FLOOR_H/2,-D/2,g).castShadow=false;
                 box(l,1.15,.32,lowM,(seg[0]+seg[1])/2,Y+.575,-D/2,g).castShadow=false; }
        else{ box(l,1.1,.17,mat(0x6e4a3a,.9),(seg[0]+seg[1])/2,Y+.55,D/2,g);
              box(l,.09,.3,colM,(seg[0]+seg[1])/2,Y+1.14,D/2,g); }
      });
      if(s>0&&!has)box(.42,FLOOR_H,.42,colM,bridgeX,Y+FLOOR_H/2,D/2,g);
      if(has){ /* 连廊口: 梁 + 双柱 + 牌子, 口上墙体封死不漏天 */
        box(3.9,FLOOR_H-3.0,.26,wallM,bridgeX,Y+3.0+(FLOOR_H-3.0)/2,s*D/2,g).castShadow=false;
        box(4.3,.34,.42,colM,bridgeX,Y+3.02,s*D/2,g);
        [-2.0,2.0].forEach(function(o){box(.4,3.1,.4,colM,bridgeX+o,Y+1.55,s*D/2,g)});
        var bp=plateMesh(s<0?"西侧连廊 →":"← 西侧连廊",false);
        bp.position.set(bridgeX,Y+3.02,s*(D/2-.23)); if(s>0)bp.rotation.y=Math.PI; g.add(bp);   /* 贴连廊口梁面 */
      }
    });
    box(.3,.46,D,mat(0xeae2cf,.92),bridgeX,Y+FLOOR_H-.45,0,g).castShadow=false;
    /* ---- 连廊本体 (每层): 楼板/灰柱/深棕栏板/厕所/绿顶只在顶层 ---- */
    links.forEach(function(lk){
      var s=lk.s, zc=function(t){return s*t};
      slabMesh(g,4.5,T.end-1.9,bridgeX,Y,zc((T.end+1.9)/2));
      box(4.7,.18,T.end-1.9,colM,bridgeX,Y-.3,zc((T.end+1.9)/2),g);
      if(snowing)box(1.1,.07,T.end-4,mat(0xe9edf2,.95),bridgeX+1.55,Y+.05,zc((T.end+3)/2),g); /* 栏板边飘雪 */
      /* 东栏板整段开敞: 只有栏板, 无玻璃, 俯瞰院落 */
      box(.17,1.08,T.end-3.2,brownM,bridgeX+2.05,Y+.62,zc((T.end+3.2)/2),g);
      box(.34,.13,T.end-3.2,colM,bridgeX+2.05,Y+1.22,zc((T.end+3.2)/2),g);
      if(snowing)box(.36,.12,T.end-3.2,mat(0xe9edf2,.95),bridgeX+2.05,Y+1.34,zc((T.end+3.2)/2),g);
      [[3.4,7.4],[15.0,T.end]].forEach(function(seg){
        box(.17,1.08,seg[1]-seg[0],brownM,bridgeX-2.05,Y+.62,zc((seg[0]+seg[1])/2),g);
        box(.34,.13,seg[1]-seg[0],colM,bridgeX-2.05,Y+1.22,zc((seg[0]+seg[1])/2),g);
      });
      for(var t=4.2;t<T.end;t+=3.4){
        box(.38,FLOOR_H,.38,greyC,bridgeX+2.05,Y+FLOOR_H/2,zc(t),g);
        box(.38,FLOOR_H,.38,greyC,bridgeX-2.05,Y+FLOOR_H/2,zc(t),g);
        box(4.5,.34,.3,colM,bridgeX,Y+FLOOR_H-.3,zc(t),g);       /* 连廊梁 */
        box(.24,.07,1.15,__stdMat({color:0xffffff,emissive:0xfff0d0,emissiveIntensity:1.7}),
          bridgeX,Y+FLOOR_H-.55,zc(t+1.6),g).castShadow=false;   /* 连廊灯一排 */
        box(.04,.5,.04,mat(0x8a8e94,.5),bridgeX,Y+FLOOR_H-.3,zc(t+1.6),g).castShadow=false;   /* 灯吊杆连梁 */
      }
      /* 厕所间 (西侧, 男女分开): 白瓷砖墙 + 蓝门 + 标识牌 + 高小窗 */
      var wcG=new THREE.Group(); wcG.position.set(bridgeX-4.1,Y,zc(11.2)); g.add(wcG);
      /* 厕所间真空腔 (旧版实心盒+门洞深色矩形): 西/南北墙+东墙门洞+隔断洗手台,
         蓝门半开看得见里面, 步行进去才换富交互厕所 */
      box(.24,FLOOR_H,7.6,mat(0xe8e2d2,.9),-2.3,FLOOR_H/2,0,wcG).castShadow=false;
      [-3.8,3.8].forEach(function(wz){
        box(4.2,FLOOR_H,.24,mat(0xe8e2d2,.9),-.2,FLOOR_H/2,wz,wcG).castShadow=false;});
      box(4.2,.14,7.6,mat(0xd8d2c2,.9),-.2,-.07,0,wcG).castShadow=false;
      (function(){
        var _dzs=T.wc.map(function(wq){return s*(wq.t-11.2)}).sort(function(a,b){return a-b});
        var _edges=[-3.8];
        _dzs.forEach(function(dz){_edges.push(dz-.62);_edges.push(dz+.62)});
        _edges.push(3.8);
        for(var _e=0;_e<_edges.length;_e+=2){
          var _l=_edges[_e+1]-_edges[_e]; if(_l<.05)continue;
          box(.24,FLOOR_H,_l,mat(0xe8e2d2,.9),1.9,FLOOR_H/2,(_edges[_e]+_edges[_e+1])/2,wcG).castShadow=false;
        }
        _dzs.forEach(function(dz){
          box(.24,FLOOR_H-2.35,1.24,mat(0xe8e2d2,.9),1.9,2.35+(FLOOR_H-2.35)/2,dz,wcG).castShadow=false;
          /* 门内: 蓝隔断蹲位 + 洗手台镜子 */
          for(var _st=0;_st<3;_st++){
            var _sz=dz-1.1+_st*1.1;
            box(1.5,1.95,.06,mat(0x2c5a8a,.45),-1.35,1.12,_sz-.52,wcG).castShadow=false;
            box(.5,.1,.62,mat(0xf4f6f6,.2),-1.75,.2,_sz,wcG).castShadow=false;
            box(.16,.5,.44,mat(0xe8eeee,.3),-2.05,.82,_sz,wcG).castShadow=false;
          }
          box(.6,.86,1.7,mat(0xdde2e4,.3),1.35,.43,dz+1.25,wcG).castShadow=false;
          box(.04,1.0,1.6,mat(0xbdd0de,.15),1.72,1.9,dz+1.25,wcG).castShadow=false;
        });
        box(.06,2.1,7.6,mat(0xdfe9ec,.3),-2.15,1.05,0,wcG).castShadow=false; /* 西墙瓷砖内衬高2.1 */
      })();
      box(4.4,.34,7.8,mat(0xe0cfa8,.9),-.2,FLOOR_H-.2,0,wcG);
      /* 东墙瓷砖面已拆: 整面瓷砖板会封死门洞, 墙体本身分段留洞 */
      T.wc.forEach(function(wq){
        var dz=s*(wq.t-11.2);
        box(.08,2.2,1.1,mat(0x2c5a8a,.45),1.62,1.1,dz-.78,wcG);   /* 蓝门半开, 门后真隔断 */
        box(.2,.18,1.44,colM,1.95,2.45,dz,wcG);
        var sn=wcSignMesh(teachWcGender(s,wq.t)); sn.rotation.y=Math.PI/2;
        sn.position.set(1.94,2.95,dz); wcG.add(sn);   /* 贴厕所瓷砖墙 */
        box(.5,.1,1.3,mat(0x9a958c,.9),2.15,.05,dz,wcG);         /* 门口台阶 */
      });
      [-2.6,0,2.6].forEach(function(dz){box(.1,.66,1.0,darkM,1.94,3.05,dz,wcG)});
      if(fi===b.floors.length-1){                                  /* 绿顶棚 */
        var greenM=__stdMat({color:0x1f6a5e,roughness:.42,metalness:.25,side:THREE.DoubleSide});
        [-1,1].forEach(function(sd){
          var sl=box(3.6,.13,T.end-1.6,greenM,bridgeX+sd*1.5,Y+FLOOR_H+.55,zc((T.end+1.6)/2),g);
          sl.rotation.z=-sd*.24;
        });
        box(.42,.3,T.end-1.6,mat(0x175048,.5),bridgeX,Y+FLOOR_H+1.02,zc((T.end+1.6)/2),g);
        box(4.6,.5,7.9,greenM,bridgeX-4.3,Y+FLOOR_H+.3,zc(11.2),g);
        if(snowing)box(6.2,.12,T.end-2,mat(0xe9edf2,.95),bridgeX,Y+FLOOR_H+.86,zc((T.end+1.6)/2),g);
      }
    });
  });
  /* 西楼梯: 与东楼梯同一套真实双跑模板 */
  bState.stairs.push(buildStairwell({x0:stairX,dir:-1,label:"西楼梯"}));
  /* 小厅顶板 */
  slabMesh(g,4.6,D,-W/2-2.3,b.floors.length*FLOOR_H+.22,0);
  return T;
}
function teachBridgeAt(lx,lz){
  if(!bState||!bState.teach)return null;
  var T=bState.teach;
  for(var i=0;i<T.links.length;i++){
    var lk=T.links[i];
    /* 东界只到桥面边 (bridgeX+2.05): 旧版 ±3.4 把西端教室后门
       (x=-21.95, 离桥轴 3.35) 也罩进去, 推门进教室瞬间被连廊
       钳制拽到桥面东缘卡住 (2026-12-23 实走模拟复现)。
       西界放宽到厕所门前 (bridgeX-3.4), 进厕所判定靠它。 */
    if(lk.s*lz>bState.D/2+.05&&lx<T.bridgeX+2.05&&lx>T.bridgeX-3.4)return lk;
  }
  return null;
}
function teachCollide(p){
  var lx=p.x-IN.x, lz=p.z-IN.z, W=bState.W, D=bState.D, T=bState.teach;
  if(noclip){
    lx=Math.max(bState.xMin,Math.min(bState.xMax,lx));
    lz=Math.max(-(T.end+4.8),Math.min(T.end+4.8,lz));
    p.x=IN.x+lx; p.z=IN.z+lz; return;
  }
  var lk=teachBridgeAt(lx,lz);
  if(lk){
    var t=lk.s*lz;
    var atDoor=T.wc.some(function(wq){return Math.abs(t-wq.t)<.58});
    lx=Math.max(T.bridgeX-(atDoor?2.9:1.68),Math.min(T.bridgeX+1.68,lx));   /* 中轴净宽, 不蹭洞口柱/栏板 */
    t=Math.max(2.15,Math.min(T.end+4.8,t)); lz=lk.s*t;   /* 能真走穿洞口进小厅, 厅里才接力换栋 */
  }else{
    lx=Math.max(bState.xMin+.26,Math.min(bState.xMax-.26,lx));
    var _sc=stairCollide(lx,lz,p.y); lx=_sc[0]; lz=_sc[1];
    var lv=currentLevel(), doors=bState.doors[lv]||[];
    var inDoor=doors.some(function(dr){return Math.abs(lx-dr.x)<.62});
    var openN=T.links.some(function(l){return l.s<0})&&Math.abs(lx-T.bridgeX)<1.7;
    var openS=T.links.some(function(l){return l.s>0})&&Math.abs(lx-T.bridgeX)<1.7;
    if(lz<-D/2+.26&&!inDoor&&!openN&&lz>-D/2-1.0)lz=-D/2+.26;  /* 北墙只挡门窗, 已进房间不 yank 回走廊 */
    var inEntry=lv===0&&Math.abs(lx-bState.entranceX)<2.35;
    /* 栏杆柱内侧面在 D/2-.26 (教学楼柱宽.52), 人体+书包半径约.30:
       中心离 D/2 至少 .56 才不卡进柱子/栏板 (旧值.26 实测穿模) */
    if(lz>D/2-.56&&!inEntry&&!openS)lz=D/2-.56;
    /* 立德楼一楼栏杆下桶装水: 贴栏板走会撞桶, 中心线退到桶前 (不穿桶) */
    if(bState.b.id==="lide"&&lv===0&&lz>D/2-1.18&&
       [-10.5,-6.2,-1.8,2.6,7.1,11.6,16.2,20.4].some(function(bx){return lx>bx-.55&&lx<bx+1.0}))
      lz=D/2-1.18;
    var _rc=roomCollide(lx,lz,lv,p.y); lx=_rc[0]; lz=_rc[1];
    lz=Math.max(openN?-T.end:-D/2-bState.roomDepth-.2,Math.min(openS?T.end:D/2+1.4,lz));
  }
  p.x=IN.x+lx; p.z=IN.z+lz;
}
function crossTeachBridge(lk,lv){
  var b=BUILDINGS.filter(function(q){return q.id===lk.to})[0];
  if(!b)return;
  buildBuildingInterior(b);
  buildingG.visible=true; interiorG.visible=false;
  indoor={b:b,mode:"building",floor:b.floors[lv],room:{n:b.floors[lv].n+"西小厅"},
    w:bState.W+bState.stairW,d:bState.D,
    anchor:{x:b.x,z:b.z}};   /* 锚点=楼栋真实坐标 (A225): 连廊穿回立德楼也一样, 旧特例离教室作息点 25 米 */
  onRoof=null; pose=null;
  /* 落点在对方西小厅中央, 朝向/镜头都沿行进方向: 前方是小厅开口+走廊, 不是回头看墙 */
  player.position.set(IN.x+bState.teach.bridgeX,lv*FLOOR_H,IN.z);
  player.rotation.y=lk.s<0?Math.PI:0;
  yaw=lk.s>0?Math.PI:0; pitch=.14; camDist=5.4;
  camera.position.set(player.position.x+Math.sin(yaw)*5,player.position.y+3,
    player.position.z+Math.cos(yaw)*5);
  toast(b.n,"沿西侧连廊走过来了——同一层，没下楼。厕所就在连廊西边，东西两头都有楼梯。");
  chime([523,659]);
}
function teachThreshold(lx,lz,lv){
  var lk=teachBridgeAt(lx,lz), T=bState.teach;
  bState._onBridge=!!lk;
  if(!lk)return false;
  indoor.room={n:bState.b.floors[lv].n+"西侧连廊"};
  var t=lk.s*lz;
  if(lx<T.bridgeX-2.25){
    for(var i=0;i<T.wc.length;i++){
      if(Math.abs(t-T.wc[i].t)<.7){
        var b2=bState.b, fl=b2.floors[lv], gd=teachWcGender(lk.s,T.wc[i].t);
        buildingG.visible=false;
        enterRoom(b2,fl,{n:fl.n+"连廊"+(gd==="f"?"女厕所":"男厕所"),type:"wc",gender:gd});
        indoor.mode="room";
        indoor.ret={fi:lv,x:T.bridgeX-.4,z:lz,bridge:true};
        return true;
      }
    }
  }
  if(t>T.end+4.5){crossTeachBridge(lk,lv); return true}   /* 走穿洞口进小厅 (厅心 t=23.7 前) 才换栋 */
  return false;
}


/* ---- 路网/分区铺装 (卫星图): 教学楼东路、宿舍环路、食堂前场、操场周边硬化 ---- */
(function(){
  flat(7,118,roadMat,66,-101,.062);                 /* 教学楼与实验楼/艺术馆之间的南北路 */
  flat(6.5,104,roadMat,60.5,109,.062);              /* 宿舍区中路 (女生/男生楼间) */
  flat(210,7,roadMat,16,100,.058);                  /* 宿舍中横路 */
  flat(7,58,roadMat,-66,128,.058);                  /* 食堂西侧南北路 */
flat(15,38,paveMat,-55.5,80,.066); /* 食堂东侧前场 (铃响冲刺终点, 东边是浴室) */
flat(30,9,paveMat,-35,81.5,.064); /* 浴室南门前硬化 (浴室北移后南墙z=76) */
flat(5,22,roadMat,-18.5,73,.06); /* 浴室东侧南北小路 */
  flat(112,176,photoMat("concrete",3.2,0xc4b498,1),-83,-80,.026);       /* 操场周边土色硬化, 不是草皮 */
  flat(72,18,concreteMat,28,-88,.072);          /* 教学楼间院落水泥 */
  flat(72,18,concreteMat,28,-120,.072);
  flat(76,15,concreteMat,28,-56,.06);
  /* 路缘石 + 白线 */
  function trim(x,z,len,vert){
    [-1,1].forEach(function(sd){
      if(vert)box(.4,.16,len,mat(0xc9c5ba,1),x+sd*4.3,.08,z).castShadow=false;
      else box(len,.16,.4,mat(0xc9c5ba,1),x,.08,z+sd*4.1).castShadow=false;
    });
    for(var d=-len/2+4;d<len/2-2;d+=8){
      if(vert)flat(.26,3.2,mat(0xe9e6da,1),x,z+d,.075); else flat(3.2,.26,mat(0xe9e6da,1),x+d,z,.072);
    }
  }
  trim(66,-101,118,true); trim(60.5,109,104,true);
  /* 行道树阵列: 东路两侧 / 宿舍路 / 食堂前 (照片密度) */
  for(var i=0;i<9;i++){ tree(61.8,-150+i*13,1.0); }
  for(i=0;i<8;i++)tree(-100+i*18,51.5,1.0);
  for(i=0;i<5;i++)tree(-58+i*9,52,.95);
  /* 绿篱带: 教学楼院落边 / 宿舍楼前 / 广场 */
  function hedge2(x,z,w,d){
    var m=box(w,.85,d,__stdMat({color:0x3d5c33,roughness:1,flatShading:true}),x,.42,z);
    if(window.__hedges)__hedges.push(m);
    colliders.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2,h:.88});
  }
  hedge2(32,-81.5,44,1.2); hedge2(32,-113.5,44,1.2); hedge2(32,-145.5,44,1.2);
  hedge2(9,71.5,20,1.2); hedge2(43,71.5,20,1.2); hedge2(76,107.5,18,1.2); hedge2(108,107.5,18,1.2);
  hedge2(94,-50,36,1.2); hedge2(-48,51,30,1.2);
  /* 路灯补齐新路 (2026-12-23 修: 此前只登记点位、实例从没建, 这 12 盏灯一直缺席) */
  var extraLamps=[[66,-140],[66,-100],[66,-60],[60.5,80],[60.5,130],[-18,-100],[-18,-20],[-18,30],[10,58],[90,58],[-58,62],[-40,83]]
    .map(function(q){return [q[0]+4.8,q[1]]});
  extraLamps.forEach(function(q){lamp(q[0],q[1])});
  buildLampInstances(extraLamps);
  /* 非机动车棚 (图纸多处): 教学楼西 / 宿舍旁青绿斜顶 */
  [[-12,-88],[-12,76],[124,112]].forEach(function(q){
    var g=new THREE.Group(); g.position.set(q[0],0,q[1]); scene.add(g);
    var rf=box(16,.22,5.2,mat(0x22706a,.5),0,2.7,0,g); rf.rotation.x=.1;
    for(var i2=-3;i2<=3;i2++)[-2.2,2.2].forEach(function(z){
      var c=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.7,6),mat(0x6a7076,.5));
      c.position.set(i2*2.4,1.35,z); g.add(c)});
    for(var b=0;b<11;b++){
      var bx=-7+b*1.35;
      [-.5,.5].forEach(function(o){var w=new THREE.Mesh(new THREE.TorusGeometry(.32,.03,5,12),mat(0x1c1f24,.7));
        w.position.set(bx,.33,o); w.rotation.y=Math.PI/2; g.add(w)});
      box(.06,.06,1.0,mat([0x22262c,0x2c4a72,0x7a2c20][b%3],.6),bx,.74,0,g).castShadow=false;
    }
    /* 车棚实体 (A280): 这三处以前整排自行车+14 根棚柱全无碰撞, 人车球都能穿;
       车排同 01b 车棚一把尺, 棚底前后照常能走 */
    colliders.push({x1:q[0]-7.6,x2:q[0]+7.6,z1:q[1]-.75,z2:q[1]+.75});
    for(var pi2=-3;pi2<=3;pi2++)[-2.2,2.2].forEach(function(z){
      colliders.push({x1:q[0]+pi2*2.4-.14,x2:q[0]+pi2*2.4+.14,z1:q[1]+z-.14,z2:q[1]+z+.14})});
    flat(18,7,mat(0x9d9a92,1),q[0],q[1],.055);
  });
})();

/* ============ 地面分区 + 街景校准 (新校区照片/短视频画面, 空地默认硬化) ============ */
(function(){
  function texMat(fn,rx,ry,rough){
    var t=canvasTex(256,256,fn); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx||6,ry||6);
    return __stdMat({map:t,roughness:rough==null,.97:rough});
  }
  function speckle(c,W,H,n,cols){for(var i=0;i<n;i++){c.fillStyle=cols[i%cols.length];
    c.fillRect((i*73)%W,(i*149)%H,2.4,2.4)}}
  var concrete=texMat(function(c,W,H){           /* 校内空地/院落水泥硬化 */
    c.fillStyle="#a8a49c";c.fillRect(0,0,W,H);
    for(var y=0;y<2;y++)for(var x=0;x<2;x++){c.fillStyle=(x+y)%2?"#a29e96":"#aca89f";c.fillRect(x*128,y*128,128,128)}
    c.strokeStyle="rgba(104,100,92,.75)";c.lineWidth=2.4;
    for(var i=0;i<=2;i++){c.beginPath();c.moveTo(i*128,0);c.lineTo(i*128,H);c.stroke();
      c.beginPath();c.moveTo(0,i*128);c.lineTo(W,i*128);c.stroke()}
    speckle(c,W,H,420,["rgba(140,136,128,.28)","rgba(196,192,182,.25)"]);
  },26,24);
  var apronM=texMat(function(c,W,H){             /* 建筑散水 */
    c.fillStyle="#97938b";c.fillRect(0,0,W,H); c.strokeStyle="rgba(90,86,78,.8)";c.lineWidth=2;
    for(var i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,H);c.stroke();
      c.beginPath();c.moveTo(0,i*64);c.lineTo(W,i*64);c.stroke()}
    speckle(c,W,H,900,["rgba(120,116,108,.5)","rgba(180,176,168,.4)"]);
  },5,3);
 /* 只有明确绿化带才是草; 草纹走全局 __grassMat (斑驳草叶, 按米重复) */
  var stripePave=texMat(function(c,W,H){         /* 体育馆前灰色条纹铺装 */
    c.fillStyle="#aaa9a4";c.fillRect(0,0,W,H);
    for(var y=0;y<H;y+=32){c.fillStyle=(y/32)%2?"#9d9c97":"#b2b1ab";c.fillRect(0,y,W,30);
      c.fillStyle="#7c7b76";c.fillRect(0,y+30,W,2.4)}
    c.strokeStyle="rgba(110,109,104,.6)";c.lineWidth=1.6;
    for(var x=0;x<=W;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}
    speckle(c,W,H,800,["rgba(140,139,134,.5)","rgba(200,199,193,.4)"]);
  },7,5);
  /* 校外大地: 土色原野, 不是绿草原 (农田贴片压在上面) */
  ground.material=texMat(function(c,W,H){
    c.fillStyle="#8a7c5c";c.fillRect(0,0,W,H);
    for(var i=0;i<60;i++){c.fillStyle=["rgba(122,106,72,.55)","rgba(140,128,88,.5)","rgba(104,98,66,.5)"][i%3];
      c.fillRect((i*97)%W,(i*57)%H,44,26)}
    speckle(c,W,H,1200,["rgba(110,96,66,.6)","rgba(160,146,104,.5)"]);
  },34,32,1);
  /* 校园整体硬化基底 (按围墙多边形, 西南斜边不伸出墙外) */
  (function(){
    var pts=[[136,-168],[-148,-168],[-148,56],[-114,128],[-44,168],[136,168]];
    var sh=new THREE.Shape();
    pts.forEach(function(q,i){ i?sh.lineTo(q[0],-q[1]):sh.moveTo(q[0],-q[1]) });
    var geo=new THREE.ShapeGeometry(sh), uv=geo.attributes.uv;
    for(var i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/300,uv.getY(i)/340);
    var m=new THREE.Mesh(geo,concrete);
    m.rotation.x=-Math.PI/2; m.position.y=.018; m.receiveShadow=true; scene.add(m);
  })();
  /* 建筑周边一圈散水 */
  mapRects.forEach(function(r){
    if(r.oval||r.name==="篮球场")return;
    flat(r.w+5,r.d+5,apronM,r.x,r.z,.034);
  });
  /* 明确绿化区: 楼间草坪/绿化带/操场外圈/广场边缘 */
  [[-25,-152,4,8],[24,-152,74,8],[76.5,-152,13,8],[97,-150,54,8],   /* 北草坪带在南北路/教学楼东路处断开, 路贯通 */
   [-40,52,30,6],
   [36,48,20,7],[86,42,36,6],[-33,-36,20,6]].forEach(function(g){  /* 只留照片里真有的绿化带, 空地不填草; 操场边草坪不压南北路 */
    if(g[2]){flat(g[2],g[3],__grassMat(g[2],g[3]),g[0],g[1],.045); (window.__lawnAreas=window.__lawnAreas||[]).push(g)}
  });
  /* 宿舍楼间硬化院子 + 车棚地面 */
  [[26,100,64,20],[92,135,64,18],[-36,100,60,20],[26,68,64,10],[92,104,58,10],
   [2,143,108,30],[-81,103,48,10]].forEach(function(g){  /* 南排西侧卫星图是硬化大院, 不填草 */
    flat(g[2],g[3],apronM,g[0],g[1],.07);
  });
  /* 体育馆/艺术馆前条纹铺装广场 + 草坪绿篱边缘
     (2026-12-23 用户截图: 教学楼东路一直贯通, 中间没有草——旧版草坪绿篱带
     x54..70 横断东路 x62.5..69.5, 条纹铺装也压在路面上。现绿化带只留路西段,
     铺装退到路东, 路面全程贯通; 宿舍中路同理分段避让) */
  flat(9,38,stripePave,69.5,78,.076); flat(7,40,stripePave,73.5,-70,.076);
  [[53.5,60,5,3],[67,60,4,3],[53.5,96,5,3],[67,96,4,3],
   [57.5,-90,7,3],[57.5,-50,7,3]].forEach(function(g){
    flat(g[2],g[3],__grassMat(g[2],g[3]),g[0],g[1],.088);
    var h=box(g[2],.85,1.1,__stdMat({color:0x3d5c33,roughness:1,flatShading:true}),g[0],.43,g[1]);
    __hedges.push(h);
  });
  /* 立体草丛: 草坪上真长着一簇簇草 (交叉卡片+手绘草叶, 一次实例化画完不卡),
近看有高度、挡得住脚面, 不再是贴在地上的绿纸。雪天整片藏起来。 */
(function(){
var areas=(window.__lawnAreas||[]).concat([[53.5,60,5,3],[67,60,4,3],[53.5,96,5,3],[67,96,4,3],[57.5,-90,7,3],[57.5,-50,7,3]]);   /* 与上面绿化带同分段, 草丛不长到路上 */
var tuftTex=canvasTex(128,128,function(c,W,H){
c.clearRect(0,0,W,H); var sd=4177; function R(){sd=(sd*16807)%2147483647;return sd/2147483647}
c.lineCap="round";
for(var i=0;i<130;i++){
var bx=14+R()*(W-28), lean=(bx-W/2)*.55+(R()-.5)*26, h=44+R()*76;
c.strokeStyle=["#334e26","#3e5f2e","#4c7038","#5a8044","#6b9052","#7d9c5c"][(R()*6)|0];
c.lineWidth=1.6+R()*1.8;
c.beginPath(); c.moveTo(bx,H);
c.quadraticCurveTo(bx+lean*.25,H-h*.62,bx+lean,H-h); c.stroke();
}
for(i=0;i<10;i++){var x2=16+R()*(W-32),h2=50+R()*60; /* 几根枯黄的 */
c.strokeStyle="rgba(170,152,98,.9)"; c.lineWidth=1.4;
c.beginPath(); c.moveTo(x2,H); c.quadraticCurveTo(x2+6,H-h2*.6,x2+16,H-h2); c.stroke()}
});
var geo=new THREE.PlaneGeometry(.62,.34); geo.translate(0,.15,0);
var mat2=__stdMat({map:tuftTex,alphaTest:.32,side:THREE.DoubleSide,roughness:1});
var spots=[], sd2=20261; function R2(){sd2=(sd2*16807)%2147483647;return sd2/2147483647}
areas.forEach(function(a){
var n=Math.round(a[2]*a[3]*(typeof LOWGPU!=="undefined"&&LOWGPU?.7:1.7));
for(var i=0;i<n;i++)spots.push([a[0]+(R2()-.5)*Math.max(1,a[2]-1.8),a[1]+(R2()-.5)*Math.max(.6,a[3]-1.4)]);
});
window.__grassMats=window.__grassMats||[];   /* 草丛跟草坪一起枯荣 (A38) */
window.__grassMats.push({m:mat2,base:[1,1,1]});
var inst=new THREE.InstancedMesh(geo,mat2,spots.length*2);
var m4=new THREE.Matrix4(), q=new THREE.Quaternion(), e=new THREE.Euler(), v=new THREE.Vector3(), sc=new THREE.Vector3();
spots.forEach(function(sp,i){
var ry=R2()*Math.PI, s=.75+R2()*.9;
[0,Math.PI/2].forEach(function(off,k){
e.set((R2()-.5)*.16,ry+off,(R2()-.5)*.16); q.setFromEuler(e);
v.set(sp[0],.02,sp[1]); sc.set(s,s*(.8+R2()*.55),s);
m4.compose(v,q,sc); inst.setMatrixAt(i*2+k,m4);
});
});
inst.instanceMatrix.needsUpdate=true; inst.receiveShadow=true;
scene.add(inst); window.__grassTufts=inst;
})();
/* 行政楼广场矩形嵌线 (画面里的大方格深色分缝) */
  var inlayM=mat(0x5c5d5a,1);
  for(var ix=0;ix<6;ix++)flat(.42,70,inlayM,70+ix*11.5,8,.092);
  for(var iz=0;iz<6;iz++)flat(60,.42,inlayM,97,-24+iz*13,.092);
  flat(22,.5,inlayM,92,8,.096); flat(.5,22,inlayM,92,8,.096);
  /* 主路/支路: 路缘石 + 白色标线 */
  var curbM=mat(0xc9c5ba,1), lineM=mat(0xe9e6da,1);
  function roadTrim(x,z,len,vertical,w){
    [-1,1].forEach(function(sd){
      if(vertical)box(.42,.16,len,curbM,x+sd*w/2,.08,z).castShadow=false;
      else box(len,.16,.42,curbM,x,.08,z+sd*w/2).castShadow=false;
    });
    for(var d=-len/2+4;d<len/2-2;d+=8){
      if(vertical)flat(.28,3.4,lineM,x,z+d,.072); else flat(3.4,.28,lineM,x+d,z,.072);
    }
  }
  roadTrim(-18,0,322,true,9); roadTrim(49,-44,168,false,8.5); roadTrim(-2,58,268,false,8.5);
  roadTrim(127,0,322,true,7.5); roadTrim(52,-158,166,false,8); roadTrim(15,160,226,false,8);
  /* 停车场硬化 + 车位线 (行政楼西侧) */
  var park2=__stdMat({map:canvasTex(640,400,function(c,W,H){
    c.fillStyle="#5e6064";c.fillRect(0,0,W,H);
    for(var i=0;i<2600;i++){c.fillStyle=i%2?"rgba(84,86,90,.7)":"rgba(120,122,126,.55)";
      c.fillRect((i*73)%W,(i*151)%H,2.6,2.6)}
    c.strokeStyle="rgba(245,245,240,.95)";c.lineWidth=5;
    for(var q=0;q<=8;q++){c.beginPath();c.moveTo(24+q*74,10);c.lineTo(24+q*74,150);c.stroke();
      c.beginPath();c.moveTo(24+q*74,250);c.lineTo(24+q*74,390);c.stroke()}
    c.strokeStyle="rgba(242,201,76,.9)";c.setLineDash([26,20]);
    c.beginPath();c.moveTo(0,200);c.lineTo(W,200);c.stroke();
  }),roughness:1});
  flat(24,14,park2,32,32,.09);
  /* 凤台路人行道 + 路缘 + 非机动车道 */
  flat(5,620,stripePave,141.5,0,.055); flat(5,620,stripePave,168.5,0,.055);
  flat(.35,620,lineM,147.5,0,.07); flat(.35,620,lineM,162.5,0,.07);
  box(.5,.2,620,curbM,144.2,.1,0).castShadow=false; box(.5,.2,620,curbM,165.8,.1,0).castShadow=false;
  /* 黑石金字墙见校门段 (视频帧校准的斜墙), 旧东南三面假墙已删 */
  /* 行政楼立面红字 */
  var redWords=new THREE.Mesh(new THREE.PlaneGeometry(21,3.4),
    __stdMat({transparent:true,roughness:.6,
      map:canvasTex(1400,230,function(c,W,H){
        c.clearRect(0,0,W,H); c.fillStyle="#b81f14";
        c.font="900 88px 'Songti SC','SimSun',serif"; c.textAlign="center"; c.textBaseline="middle";
        c.shadowColor="rgba(90,10,4,.55)"; c.shadowBlur=3; c.shadowOffsetY=3;
        c.fillText("新 时 代   新 思 想",W/2,58);
        c.fillText("新 目 标   新 征 程",W/2,172);
      })}));
  redWords.rotation.y=Math.PI/2; redWords.position.set(59.18,24.5,8); scene.add(redWords);
  /* 旗台低台基台阶 */
  box(9,.28,9,0x9a958c,92,.14,8); box(7.2,.28,7.2,0xa8a39a,92,.42,8); box(5.4,.3,5.4,0xb4b2a8,92,.7,8);
  /* 主路红底竖牌 (文字看不清: 只做红底金边牌形) */
  var signTex=canvasTex(110,400,function(c,W,H){
    c.fillStyle="#a81c12";c.fillRect(0,0,W,H);
    c.strokeStyle="#e8c07a";c.lineWidth=5;c.strokeRect(7,7,W-14,H-14);
    c.fillStyle="rgba(255,226,160,.92)";
    for(var i=0;i<7;i++){var y=38+i*52;
      c.fillRect(30,y,50,7); c.fillRect(50,y-12,8,36); c.fillRect(34,y+18,42,6);}
  });
  function roadSign(x,z,ry){
    colliders.push({x1:x-.16,x2:x+.16,z1:z-.16,z2:z+.16});   /* 竖牌杆实体 (A280): a175 补的是另一批标语灯杆, 这 12 根漏了 */
    /* 牌面实体 (A284, A280 记的尾巴): 两块牌下沿 2.2 米, 地面走
       过去头够不着, 跳起来头顶约 2.59 米正好从牌面里穿过去。
       带底高 yb 登记, 地面不挡、跳起挡、球砸牌面反弹。 */
    [-.58,.58].forEach(function(o){
      if(Math.abs(ry||0)>.1)colliders.push({x1:x-.07,x2:x+.07,z1:z+o-.46,z2:z+o+.46,yb:2.2,h:5.4});
      else colliders.push({x1:x+o-.46,x2:x+o+.46,z1:z-.07,z2:z+.07,yb:2.2,h:5.4});
    });
    var g=new THREE.Group(); g.position.set(x,0,z); g.rotation.y=ry||0; scene.add(g);
    var pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.09,5.6,8),mat(0xc9ced4,.4));
    pole.position.y=2.8; pole.castShadow=true; g.add(pole);
    [-.58,.58].forEach(function(o){
      var b=new THREE.Mesh(new THREE.PlaneGeometry(.92,3.2),
        __stdMat({map:signTex,side:THREE.DoubleSide,roughness:.75}));
      b.position.set(o,3.8,0); b.castShadow=true; g.add(b);
      box(.98,.05,.05,mat(0x8d9299,.45),o,5.42,0,g);           /* 横担连杆 */
      box(.98,.05,.05,mat(0x8d9299,.45),o,2.18,0,g);
    });
  }
  [[-12,-30,0],[-12,24,0],[-12,84,0],[-12,140,0],[-40,-50,1.57],[80,-50,1.57],[-60,52,1.57],[84,52,1.57],
   [120,-24,0],[120,48,0],[-44,8,0],[40,52,1.57]].forEach(function(p){roadSign(p[0],p[1],p[2])});
  /* 灰柱有顶连廊 (连接红砖教学楼) */
  function coveredWalk(x,z1,z2,green){
    var len=Math.abs(z2-z1), g=new THREE.Group();
    g.position.set(x,0,(z1+z2)/2); scene.add(g);
    var roofM=green?__stdMat({color:0x22706a,roughness:.5,metalness:.2,transparent:true,opacity:.92})
                   :mat(0x46536a,.7);
    var r=box(3.6,.22,len+1.4,roofM,0,3.6,0,g); r.rotation.z=.045;
    box(3.9,.14,len+1.7,green?0x17605a:0x333f52,0,3.82,0,g);
    var n=Math.max(2,Math.round(len/4.5));
    for(var i=0;i<=n;i++)[-1.55,1.55].forEach(function(o){
      box(.34,3.6,.34,green?0x3d5a50:0x9a9c98,o,1.8,-len/2+i*(len/n),g);
    });
    if(green)for(var q=0;q<Math.round(len*1.6);q++){   /* 棚架藤蔓 */
      var v=new THREE.Mesh(new THREE.IcosahedronGeometry(.55+((q*37)%10)/22,0),
        __stdMat({color:q%2?0x3d5c33:0x4a6b3a,roughness:1,flatShading:true}));
      v.position.set(((q*53)%30)/10-1.5,3.95,-len/2+ (q*.83)%len); v.scale.y=.55; g.add(v);
    }
    flat(4.2,len+2,apronM,x,(z1+z2)/2,.068);
  }
  teachBridgeExt(-97.3,-78.8,-88); teachBridgeExt(-129.3,-110.8,-120);   /* 西侧连廊, 每层+厕所 */
  /* 绿顶棚架连廊无新校区画面依据, 不做; 行政楼南青绿车棚在航拍里, 见车棚阵列 */
  /* 第二尊古人石像与校门白色雕像疑为同一尊重复, 已删, 只留校门那尊 */
  /* 看台棚/南小看台: 航拍正射帧里都没有 (露天青蓝座席, 南边是篮球场), 已删 */
  /* 凤台路东侧 (环评+航拍): 联华商贸仓库一带蓝顶低层厂房 + 空地, 不是门面街 */
  (function(){
    [[238,-130,50,24],[246,-66,42,20],[242,58,52,24],[250,128,44,20],[236,192,38,18]].forEach(function(q,qi){
      var b=new THREE.Group(); b.position.set(q[0],0,q[1]); scene.add(b);
      box(q[2],7,q[3],qi%2?0xc9c4b8:0xb9bcba,0,3.5,0,b);
      var rf=gableRoof(q[2],q[3],2.4,ROOF); rf.position.y=7.2; b.add(rf);
      for(var i=0;i<6;i++)box(.25,3.6,3.4,mat(0x6d7278,.6),-q[2]/2-.1,1.8,-q[3]/2+3+i*(q[3]-6)/5,b);
      colliders.push({x1:q[0]-q[2]/2,x2:q[0]+q[2]/2,z1:q[1]-q[3]/2,z2:q[1]+q[3]/2});
    });
    flat(60,420,mat(0x8a9078,1),178,10,.02);                  /* 路东空地草荒 */
  })();
})();


