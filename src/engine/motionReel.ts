import type { SceneItem } from '@/types/gerakin';

const reels: Record<string, string[]> = {
  scribble3d: [
    'Jangan tunggu motivasi.',
    'Mulai dari langkah kecil.',
    'Dorong sedikit dulu.',
    'Satu langkah hari ini.',
    'Satu persen juga cukup.',
    'Ulangi besok dan seterusnya.',
    'Sekarang, gas!',
  ],
  crayon: [
    'Satu benih kecil.',
    'Tiap malam ia tumbuh.',
    'Akarnya mencari jalan.',
    'Tunas pertama muncul.',
    'Rawat setiap hari.',
    'Beri air dan waktu.',
    'Lihat, akhirnya mekar!',
  ],
  modern: [
    'Satu langkah setiap hari.',
    'Naik sedikit demi sedikit.',
    'Pilih satu tujuan.',
    'Tuntaskan yang penting.',
    'Sisihkan waktu untuk fokus.',
    'Catat ide yang muncul.',
    'Rayakan progres hari ini.',
  ],
  futuristik: [
    'Masa depan dimulai sekarang.',
    'Bangun hari ini.',
    'Tentukan arahmu.',
    'Naik satu tingkat.',
    'Waktu terus berjalan.',
    'Kemajuanmu tersimpan.',
    'Siap ke level berikutnya?',
  ],
  popart: [
    'Menabung mulai sekarang?',
    'Nggak perlu jumlah besar.',
    'Cukup sepuluh ribu.',
    'Sisihkan tiap hari.',
    'Lihat hasilnya bertambah.',
    'Pasang pengingat.',
    'Besok mulai lagi!',
  ],
  kolase: [
    'Lihat puncak di sana.',
    'Jangan ukur jauhnya.',
    'Cari pijakan terdekat.',
    'Satu batu demi satu.',
    'Lewati malam yang panjang.',
    'Ikuti arah angin.',
    'Akhirnya sampai juga.',
  ],
};

const drawings: Record<string, string> = {
  scribble3d: `
  if(i===0){
    ctx.translate(360,480);ctx.rotate(-.28+.5*Math.sin(t*2));ctx.scale(p,p);
    const yaw=.31*Math.sin(t*2.7);
    s.box(0,0,302,480,45,{rx:-.15,ry:yaw,round:.19,fill:'#655888',stroke:'#fff3de'});
    s.box(-20*yaw,-4,266,430,8,{rx:-.15,ry:yaw,round:.12,fill:'#332b51',stroke:'#f9e6ce'});
    if(t<=1.25)poly([-55,-80,86,0,-55,80],'#ffd252');ctx.translate(0,-325);
    s.text3d('MOTIVASI',0,0,{size:89,side:'#a84f2e',color:'#ffc447',depth:18});
    if(t>1.25){ctx.save();ctx.translate(0,325);ctx.rotate(2.2*(t-1.25));poly([-75,-165,75,-165,0,-46],'#fbebcc');poly([-75,165,75,165,0,46],'#fbebcc');ctx.restore()}
    for(let j=0;j<10;j++){ctx.rotate(.628);line(310,0,330+q*70,0,'#fff2af',4)}
  }else if(i===4){
    for(let j=0;j<12;j++){ctx.save();ctx.translate(360,510);ctx.rotate(j*.524+t*.2);line(220,0,220+80*q,0,'#ffc344',5);ctx.restore()}
    s.text3d('1%',355,500,{size:225*p+1,color:'#ffad39'});
    s.box(585,640-160*q,60,320*q+1,45,'#479664');
  }else if(i===3){
    s.person(345,887,{size:470,pose:'stand',shirt:'#5fbdb7'});
    s.text3d('1',360,300,{size:130*p+1,color:'#ffad39'});
    poly([470,877,500,824,530,877],'#55bdba');
  }else{
    if(i===5){panel(80,205,395,335,'#fffdf3',22);panel(80,205,395,76,'#e74b52',16);label('14',277,413,130,'#253452');line(215,464,260,501,'#41ae76',18);line(260,501,343,435,'#41ae76',18)}
    line(-60,893,780,893,'#483849',5);
    const x=i===1?400+380*(1-p):i===2?217+t*95:i===5?650-t*65:-60+300*t;
    if(i===2)s.person(x-212,882,{size:355,pose:'push',view:'side',stride:true,shirt:'#50c5bb'});
    if(i===6){s.person(x-38,824,{size:410,pose:'ride',view:'side',shirt:'#50c5bb'});s.text3d('GAS!',410,285,{size:120*p+1,color:'#ffbc38'})}
    ctx.translate(x,785+Math.sin(12*t)*3);
    for(const d of [-124,125]){dot(d,56,46,'#26253b');dot(d,56,24,'#f7eadc');line(d,56,d+20*Math.sin(t*11),56+20*Math.cos(t*11),'#22273b',6)}
    const body={rx:-.18,ry:-.19,stroke:'#3f2b21',fill:'#ef8d37',round:.65};
    s.box(-79,-5,192,99,69,body);
    s.box(9,25,263,35,65,{...body,fill:'#f4aa43'});
    s.box(111,-78,57,222,48,body);s.box(-76,-61,161,32,55,{...body,fill:'#663b2b'});line(112,-184,97,-252,'#343140',12);line(47,-251,150,-251,'#303138',13);dot(145,-184,22,'#fff2a0')
  }`,
  crayon: `
  const night=i===1||i===6;
  if(i===2){
    ctx.fillStyle='#674330';ctx.fillRect(0,340,720,940);
    for(let j=0;j<8;j++){let y=340+j*61*p;line(360,y,360+Math.sin(j)*25,y+70*p,'#fff1c2',7);line(360,y,360+(j%2?1:-1)*152*q,y+85*q,'#fff1c2',5)}
  }else{
    if(i===1){dot(255,474,156,'#bd5731');dot(255,474,142,'#fff9de');for(let j=0;j<12;j++){const a=j*.5236;dot(255+122*Math.cos(a),474+122*Math.sin(a),6,'#644234')}line(255,474,255+114*Math.sin(4*t),474-114*Math.cos(4*t),'#353649',9);line(255,474,255-85*Math.cos(t),474-85*Math.sin(t),'#633236',14)}
    if(night){dot(564,218,72,'#fff2be');for(let j=0;j<34;j++)dot(j*117%720,j*43%610,3+Math.sin(j+t*3),'#fffbe6')}
    if(i===4){panel(135,150,450,340,'#fff9ea',15);panel(135,150,450,58,'#c84848',8);for(let j=0;j<28;j++)label(j<t*12?'✓':String(j+1),181+j%7*60,253+Math.floor(j/7)*60,28,j<t*12?'#57a968':'#735336')}
    const h=i<3?0:i===3?170*p:i===4?180:i===5?170+110*q:325;
    line(360,730,360,730-h,'#44804a',12);
    if(h>5){for(let j=0;j<4;j++){ctx.save();ctx.translate(360,716-h*(j+1)/5);ctx.scale(j%2?-1:1,1);poly([0,0,36,-46,104,-49,65,-8],'#78b54b');ctx.restore()}}
    if(i===6){for(let j=0;j<10;j++){const a=j*.628+t*.15;dot(360+74*p*Math.cos(a),405+74*p*Math.sin(a),38*p,'#f9b438')}dot(360,405,47*p,'#9b5e33')}
    if(i===0||i===5){ctx.save();ctx.translate(557,300);ctx.rotate(-.64*q);panel(-72,-40,150,114,'#629cd3',15);poly([-62,17,-200,-46,-200,-12,-66,55],'#659de4');ctx.restore();for(let j=0;j<8;j++)dot(370+12*Math.sin(j),375+((t*315+j*44)%330),7,'#5faedc')}
    poly([220,714,500,714,465,932,255,932],'#c96634');panel(202,689,316,55,'#df8441',16);panel(222,686,276,25,'#65452e',10)
  }
  for(let j=0;j<680;j++){const x=j*93.8%720,y=j*j*7.37%1280;line(x,y,x+32,y-24,'#ffffff30',2)}`,
  modern: `
  if(i<3||i===6){
    if(i===6)for(let j=0;j<45;j++){const x=(123*j+t*27)%720,y=(147*j+t*233)%810;line(x,y,x+18*Math.sin(j+t*5),y+16,['#f96858','#ffbd44','#42be94'][j%3],8)}
    for(let j=0;j<6;j++){const h=(106+j*100)*ease(t-j*.11);panel(24+j*114,905-h,106,h+1,j===2?'#ff775d':'#4068e7',9)}
    if(i===1||i===6){const a=Math.min(5,t*2);dot(76+a*114,745-a*100-62*Math.abs(Math.sin(a*Math.PI)),44,'#ffce45')}
    if(i===2){line(640,320,640,121,'white',7);poly([640,121,716,153,640,186],'#ff6758')}
  }else if(i===3){
    for(let j=0;j<3;j++){panel(90,245+j*183,530,153,['#ffd360','#9ba9fb','#ff6959'][j],27);dot(160,315+j*183,28,'#fff');line(222,315+j*183,222+280*ease(t-j*.25),315+j*183,'#fff',14)}
    dot(496,698,88*q,'#36c597');label('✓',496,732,100*q+1,'white')
  }else{
    if(i===5){for(let j=0;j<20;j++){ctx.save();ctx.translate(360,402);ctx.rotate(j*.314+t*.2);line(115,0,115+220*p,0,['#ee754b','#ffcd58','#4ba490'][j%3],17);ctx.restore()}dot(360,402,92,'#ffda46')}
    panel(97,560,526,315,'#354466',21);panel(117,579,486,266,'#fff',15);panel(46,870,628,33,'#99aec5',12);panel(156,685,406,48,'#f1f0e9',20);panel(156,685,1+403*q,48,'#fa6a58',20)
  }`,
  futuristik: `
  const cyan='#63f6ff',pink='#ff6bdf';ctx.shadowColor=cyan;ctx.shadowBlur=12;
  for(let j=0;j<22;j++)line(0,180+j*32,720,180+j*32,'#37d2eb20',1);
  if(i===3||i===6){
    for(let j=0;j<12;j++){const x=30+j*56,y=878-j*45;line(x,y,x+55,y,j<=t*5?cyan:'#41548e',6);line(x+55,y,x+55,y-45,pink,2)}
    label(i===3?'LVL 03':'NEXT LEVEL',310,288,63,cyan)
  }else{
    for(let j=0;j<6;j++){ctx.beginPath();ctx.arc(360,493,158+j*24,t*(j%2?-1:1)+j,t*(j%2?-1:1)+j+5.4*p);ctx.strokeStyle=j%2?cyan:pink;ctx.lineWidth=j%3+1;ctx.stroke()}
    for(let j=0;j<64;j++){const a=j*.09817;line(360+230*Math.cos(a),493+230*Math.sin(a),360+241*Math.cos(a),493+241*Math.sin(a),cyan,2)}
    label([Math.floor(100*q)+'%','HARI INI','TARGET','','23:'+String(59-Math.floor(t*12)), 'LVL 05'][i],360,520,63,cyan);
    line(49,240+520*(t%1),671,240+520*(t%1),'#ff57cd80',4)
  }`,
  popart: `
  for(let j=0;j<24;j++){ctx.save();ctx.translate(360,570);ctx.rotate(j*Math.PI/12+t*.08);poly([0,0,960,-40,960,40],'#ffffff25',0);ctx.restore()}
  function coin(x,y,r){dot(x,y,r,'#392439');dot(x,y,r*.9,'#ffd459');label('Rp',x,y+r*.25,r*.62,'#95512b')}
  if(i===1){panel(155,328,410,310,'#f5548b',32);line(184,272,548,687,'#382337',82);line(548,272,184,687,'#382337',82);line(184,272,548,687,'white',50);line(548,272,184,687,'white',50)}
  else if(i>=5){dot(360,556,206,'#492d65');dot(360,556,178,'white');line(360,556,360,416,'#362845',16);line(360,556,360+105*Math.cos(t*7),556+105*Math.sin(t*7),'#ff5f73',13);label(i===6?'BESOK!':'06:00',360,236,86,'#fff')}
  else{
    ctx.translate(0,14*Math.sin(t*5));panel(178,685,71,112,'#54dbb8',22);panel(466,685,71,112,'#54dbb8',22);panel(93,402,516,332,'#63dfbc',153);panel(500,533,141,97,'#84efca',45);
    line(283,427,423,427,'#35243b',14);
    for(let j=0;j<(i===4?36:3);j++){const y=80+(t*490+j*154)%609;if(y<407||i===4)coin(i===4?160+j%6*76:354,y,36)}
    if(i>0)label(i===2?'10 RIBU':String(1+Math.floor(t*4))+' HARI',360,229,79,'#ffed63')
  }`,
  kolase: `
  dot(536-36*t,235,78,i===4?'#fffbdd':'#ffbc51');
  for(let j=0;j<4;j++){const y=484+115*j;ctx.save();ctx.translate(-t*9*(j+1),0);
    for(let m=-1;m<4;m++){const x=315*m;poly([x-216,1280,x+149,y-145*Math.sin(m+j),x+540,1280],['#bbc3d2','#969eb5','#626b89','#444e6f'][j],0)}
    ctx.restore()}
  if(i===0||i===1||i===6){line(360,487,360,216,'#403851',8);poly([360,216,508,244+9*Math.sin(t*6),360,292],'#ef6343',0);poly([30,944,360,460,688,944],'#303958',0);poly([360,460,459,606,369,567,306,618,269,594],'#fff9ef',0)}
  else if(i===5){ctx.translate(536-t*146,345+55*Math.sin(t*3));poly([-220,0,-12,-50,159,-203,77,-19,201,10,46,44,-19,149,-70,36],'#fffdf3',0)}
  else for(let j=0;j<8;j++){const x=345+191*Math.sin(j*.73+t*.26),y=884-j*87,r=58-j*4;panel(x-r,y,2*r,r,'#303956',12);panel(x-r,y-14,r*2,r,j<t*3?'#ffc949':'#7c87a6',14)}
  `,
};

export function motionReel(id: string): SceneItem[] | undefined {
  if (!Object.prototype.hasOwnProperty.call(reels, id)) return;
  return reels[id].map((narration, i) => {
    const theme =
      id === 'futuristik' ||
      (id === 'scribble3d' && [0, 4].includes(i)) ||
      (id === 'crayon' && [1, 6].includes(i)) ||
      (id === 'modern' && [2, 5].includes(i)) ||
      (id === 'kolase' && i === 4) ||
      (id === 'popart' && [0, 3, 4].includes(i))
        ? 'night'
        : id === 'popart' || (id === 'kolase' && i % 2)
          ? 'dusk'
          : 'paper';
    const cues = [
      ['swish', 'pop', 'step', 'tap', 'ding', 'pageflip', 'rocket'],
      ['drop', 'tock', 'scratch', 'pop', 'pageflip', 'drop', 'sparkle'],
      ['pop', 'boing', 'ding', 'correct', 'type', 'magic', 'tada'],
      ['beep', 'glitch', 'blip', 'beep', 'tock', 'notify', 'laser'],
      ['coin', 'buzzer', 'coin', 'coin', 'cash', 'tock', 'ding'],
      ['swish', 'paper', 'tap', 'step', 'sparkle', 'whoosh', 'ding'],
    ][Object.keys(reels).indexOf(id)];
    return {
      id: 'reel-' + id + '-' + i,
      narration,
      visual: narration,
      theme,
      emphasis: narration.split(' ').at(-1)!.replace(/[.!?]/g, ''),
      duration: 3,
      codeDuration: 3,
      camera: 'static',
      code: `// @advanced
      const i=${i},t=s.t,ease=x=>1-(1-Math.max(0,Math.min(1,x/.72)))**3,p=ease(t),q=ease(t-.34);
      const ink='${id === 'popart' ? '#312039' : id === 'modern' ? 'transparent' : id === 'scribble3d' && theme === 'night' ? '#fff4d3' : '#4b3e46'}';
      ctx.lineJoin=ctx.lineCap='round';
      function panel(x,y,w,h,c,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fillStyle=c;ctx.fill();ctx.lineWidth=5;ctx.strokeStyle=ink;ctx.stroke()}
      function line(x,y,u,v,c,w){ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke()}
      function dot(x,y,r,c){ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle=c;ctx.fill()}
      function label(v,x,y,r,c){ctx.font='900 '+r+'px Arial';ctx.textAlign='center';ctx.fillStyle=c;ctx.fillText(v,x,y)}
      function poly(a,c,w=5){ctx.beginPath();for(let n=0;n<a.length;n+=2)ctx.lineTo(a[n],a[n+1]);ctx.closePath();ctx.fillStyle=c;ctx.fill();if(w){ctx.strokeStyle=ink;ctx.lineWidth=w;ctx.stroke()}}
      s.sfx('${cues[i]}',.15,.64);
      if(['step','coin','beep','drop','tap','type','tock'].includes('${cues[i]}'))for(let j=1;j<4;j++)s.sfx('${cues[i]}',.15+j*.43,.46);
      ${id === 'scribble3d' && i === 0 ? "s.sfx('whoosh',0,.78);s.sfx('impact',.51,.74);s.sfx('swish',1.24,.8);s.sfx('tock',1.56,.44);s.sfx('tock',2.06,.44);" : ''}
      ${id === 'modern' && [0, 2, 6].includes(i) ? "for(let j=0;j<6;j++)s.sfx('pop',.11*j+.19,.63);s.sfx('ding',.95,.74);" : ''}
      ${id === 'popart' && i === 0 ? "s.sfx('boing',.47,.77);s.sfx('cash',1.18,.57);" : ''}
      ${id === 'kolase' ? "s.sfx('swish',.45,.81);s.sfx('paper',1.19,.56);" : ''}
      ${id === 'futuristik' ? "s.sfx('blip',.86,.33);s.sfx('beep',1.45,.32);" : ''}
      ctx.translate(360,510);ctx.scale(.94+.065*p+.012*t,.94+.065*p+.012*t);ctx.translate(-360,-510);
      ${drawings[id]}`,
    };
  });
}
