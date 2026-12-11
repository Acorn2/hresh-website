// The labels below follow the knowledge base's Comoros entry.
// https://www.tongliaouniverse.cn/country/union-of-the-comoros/
const archiveNotes = [
  { name:'印度洋', type:'海域', relation:'位于', start:[127,99,-.13], end:[142,100], label:[174,164] },
  { name:'莫罗尼', type:'城市', relation:'首都', start:[457,171,.08], end:[464,100], label:[432,164] },
  { name:'阿卜杜拉', type:'人物', relation:'首任总统', start:[151,346,.07], end:[142,343], label:[174,276] },
  { name:'乔哈尔', type:'人物', relation:'曾任总统', start:[449,401,-.095], end:[464,343], label:[432,276] },
];

export function drawArchive(p, w, h, { pen, ramp, mix, circle, line, rounded, text, cn, script, curve }) {
  // A single sheet of index cards. Keep positions deterministic so reverse scroll retraces each edge.
  const rust = '#8bd0ff', graphite = '#ecf6fb', faint = '#496473';
  const narrow = w < 430 && h > w;
  const spreadX = x => narrow ? 302+(x-302)*.65 : x;
  const scale = Math.min(w / (narrow ? 392 : 572), h / 484, 1.3);
  pen.save();
  pen.translate(w/2 - 302*scale, h/2 - 240*scale);
  pen.scale(scale, scale);
  pen.lineJoin = 'round';
  pen.lineCap = 'round';

  // Light register marks from the drafting paper carry over from the LinkBox alignment guides.
  pen.save();
  pen.globalAlpha = .36;
  for (let x=46; x<570; x+=24) for (let y=32; y<458; y+=24) circle(x,y,.8,faint);
  pen.restore();

  const assembled = ramp(.04,.66,p);
  const origin = [302,221];
  const positions = archiveNotes.map((node,i)=>{
    const t = ramp(.045+i*.028,.60+i*.028,p);
    return [spreadX(mix(node.start[0],node.end[0],t)), mix(node.start[1],node.end[1],t)];
  });

  // Draw each thread as a partial path, then set its printed relationship directly on the thread.
  archiveNotes.forEach((node,i)=>{
    const point = positions[i];
    const progress = ramp(.19+i*.074,.46+i*.083,p);
    if (!progress) return;
    const dx=point[0]-origin[0], dy=point[1]-origin[1];
    const elbow=[origin[0]+dx*.34,origin[1]+dy*.49];
    const bend=[spreadX(node.label[0]),elbow[1]];
    const route=[origin,elbow,bend,point];
    const lengths=route.slice(1).map((b,j)=>Math.hypot(b[0]-route[j][0],b[1]-route[j][1]));
    let remaining=progress*lengths.reduce((a,b)=>a+b,0);
    for(let j=0;j<lengths.length && remaining>0;j++){
      const fraction=Math.min(1,remaining/lengths[j]);
      line([route[j],[mix(route[j][0],route[j+1][0],fraction),mix(route[j][1],route[j+1][1],fraction)]],rust,1.7);
      remaining-=lengths[j];
    }
    pen.save();
    pen.globalAlpha=ramp(.62,1,progress);
    const lx=(elbow[0]+bend[0])/2, ly=elbow[1];
    pen.font='15px '+cn;
    const len=pen.measureText(node.relation).width;
    rounded(lx-len/2-4,ly-10,len+8,19,2,'#0f1e27');
    text(node.relation,lx-len/2,ly+5,'15px '+cn,rust);
    pen.restore();
  });

  // Country card is revealed by the links, with the catalogue reference pinned below it.
  pen.save();
  pen.globalAlpha=ramp(.12,.43,p);
  pen.translate(...origin);
  rounded(-69,-34,138,68,3,'#136b60');
  text('国家档案',-52,-10,'12px '+cn,'#b7f1e2');
  text('科摩罗',-52,20,'bold 29px '+cn,'#f2fffc');
  pen.restore();

  archiveNotes.forEach((node,i)=>{
    const [x,y]=positions[i];
    pen.save();pen.translate(x,y);pen.rotate(node.start[2]*(1-assembled));
    pen.shadowColor='rgba(46,42,34,.12)';pen.shadowOffsetY=3;pen.shadowBlur=6;
    rounded(-65,-32,130,64,2,i<2?'#162a39':'#152e30');pen.shadowColor='transparent';
    rounded(-65,-32,130,64,2,null,'#436474');
    text(node.type,-50,-12,'12px '+cn,'#a4c0cb');
    line([[-50,-6],[48,-6]],'#395662',.65);
    text(node.name,-50,21,'600 25px '+cn,graphite);
    circle(53,-20,2.5,'#74f4d1');
    pen.restore();
  });

  // Before the reveal the question sits where the country card will land.
  pen.save();pen.globalAlpha=1-ramp(.05,.25,p);
  pen.translate(251,231);pen.rotate(-.08);
  text('哪一期？',0,0,'italic 24px '+script,rust);
  curve([-1,7,18,12,60,4,72,7],rust,1);
  pen.restore();

  const source=ramp(.68,.94,p);
  if(source>0){
    pen.save();pen.globalAlpha=source;
    line([[302,256],[302,404]],rust,1,[3,5]);
    pen.translate(302,mix(451,426,source));
    rounded(-135,-21,270,42,2,'#172b35','#40636d');
    text('视频出处',-120,5,'13px '+cn,rust);
    line([[-51,-10],[-51,9]],faint,.8);
    text('奇葩小国  ·  第三集',-36,6,'bold 16px '+cn,graphite);
    pen.restore();
  }
  pen.restore();
}
