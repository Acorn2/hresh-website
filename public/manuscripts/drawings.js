import { drawArchive } from './archive.js';

const mix = (a, b, t) => a + (b - a) * t;
function ramp(a, b, x) {
  const t = Math.max(0, Math.min(1, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}
const notes = [
  { title: 'B站高分悬疑剧片单整理', domain: 'bilibili.com', icon: 'tv', x: 225, y: 151, angle: -.13 },
  { title: '微博热帖：这季最上头的韩剧', domain: 'weibo.com', icon: 'eye', x: 375, y: 278, angle: .085 },
  { title: '小红书：平价耳机测评汇总', domain: 'xiaohongshu.com', icon: 'book', x: 268, y: 398, angle: -.065 },
];
const ink = '#e7f1f5', blue = '#79f3d3';
const device = { x: 185, y: 9, w: 270, h: 536 };

export function createManuscriptDrawing(canvas, onReady) {
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  const styles = getComputedStyle(canvas);
  const cn = styles.getPropertyValue('--sans').trim();
  const mono = styles.getPropertyValue('--mono').trim();
  const script = cn;
  const phone = new Image();
  phone.onload = onReady;
  phone.src = new URL('./linkbox-home.webp', import.meta.url).href;

  function text(value, x, y, font, color = ink) {
    pen.fillStyle = color; pen.font = font; pen.fillText(value, x, y);
  }
  function line(points, color = ink, weight = 1, dash = []) {
    pen.beginPath(); pen.strokeStyle = color; pen.lineWidth = weight; pen.setLineDash(dash);
    points.forEach(([x,y],i) => i ? pen.lineTo(x,y) : pen.moveTo(x,y));
    pen.stroke(); pen.setLineDash([]);
  }
  function rounded(x,y,w,h,r,fill,stroke) {
    pen.beginPath(); pen.roundRect(x,y,w,h,r);
    if(fill){pen.fillStyle=fill;pen.fill();}
    if(stroke){pen.strokeStyle=stroke;pen.lineWidth=1.2;pen.stroke();}
  }
  function curve(points, color=blue, weight=1.6) {
    pen.beginPath(); pen.moveTo(points[0],points[1]); pen.bezierCurveTo(...points.slice(2));
    pen.lineWidth=weight;pen.strokeStyle=color;pen.stroke();
  }
  function circle(x,y,r,fill,stroke) {
    pen.beginPath();pen.arc(x,y,r,0,Math.PI*2);
    if(fill){pen.fillStyle=fill;pen.fill();}if(stroke){pen.strokeStyle=stroke;pen.lineWidth=1;pen.stroke();}
  }
  function icon(kind,x,y,size) {
    pen.save();pen.translate(x,y);pen.scale(size/32,size/32);pen.lineJoin='round';
    if(kind==='tv'){
      rounded(2,7,28,21,5,null,ink);line([[9,2],[14,7],[19,2]]);line([[9,14],[9,19]],ink,2);line([[22,14],[22,19]],ink,2);
    }else if(kind==='eye'){
      curve([1,20,6,6,25,6,31,15],ink,2);curve([31,15,25,30,8,31,1,20],ink,2);circle(16,18,5,ink);circle(18,16,1.6,'#fff');
      curve([22,4,27,3,29,6,30,8],ink);
    }else{
      line([[2,5],[15,8],[15,29],[2,24],[2,5]],ink,1.7);line([[15,8],[30,4],[29,24],[15,29]],ink,1.7);
      line([[19,12],[26,10]]);line([[19,16],[25,14]]);
    }
    pen.restore();
  }
  // All three loose slips retain their identity as their shapes converge on the screenshot rows.
  function drawSlip(note,index,p) {
    const t = ramp(.09+index*.038,.79+index*.032,p);
    const rowX = device.x+device.w*.503;
    const rowY = device.y+device.h*([.34,.412,.482][index]);
    const x=mix(note.x,rowX,t), y=mix(note.y,rowY,t);
    const w=mix(330,device.w*.80,t), h=mix(114,device.h*.069,t);
    const surface=['#152e37','#172637','#162d32'][index];
    pen.save();pen.globalAlpha=1-ramp(.72,.96,p);
    pen.translate(x-w/2,y-h/2);
    rounded(0,0,w,h,6,surface,'#46606c');
    pen.save();pen.globalAlpha*=1-t;
    line([[15,31],[w-15,31]],'#39545e',1);
    text('LINK / 0'+(index+1),15,20,'11px '+mono,blue);
    pen.restore();
    const ico=mix(30,19,t), ix=mix(17,5,t), iy=mix(48,8,t);
    icon(note.icon,ix,iy,ico);
    const labelX=mix(61,31,t);
    text(note.title,labelX,mix(65,16,t),'600 '+mix(19,9,t)+'px '+cn);
    text(note.domain,labelX,mix(86,29,t),mix(12,7.7,t)+'px '+mono,'#acbec8');
    pen.restore();
  }
  function drawFrame(p){
    pen.save();pen.globalAlpha=ramp(.13,.49,p)*(1-ramp(.67,.90,p));
    const {x,y,w,h}=device;
    rounded(x,y,w,h,36,'#142331','#75c8c4');
    rounded(x+6,y+6,w-12,h-12,32,null,'#344957');
    rounded(x+96,y+10,76,13,7,ink);
    text('收链',x+116,y+57,'600 16px '+cn);
    rounded(x+22,y+73,w-44,64,10,null,'#365260');
    ['全部链接','待处理','标签'].forEach((label,i)=>{
      text(['28','7','14'][i],x+34+i*74,y+104,'bold 20px '+cn);
      text(label,x+34+i*74,y+121,'9px '+cn);
    });
    text('最近打开',x+24,y+153,'bold 13px '+cn);
    text('最近保存',x+24,y+302,'bold 13px '+cn);
    for(let i=0;i<3;i++){const yy=y+316+39*i;rounded(x+23,yy,w-46,36,5,null,'#334959');line([[x+40,yy+12],[x+143,yy+12]],'#567280');line([[x+40,yy+21],[x+105,yy+21]],'#49616e');}
    pen.restore();
  }
  function drawNotes(p) {
    pen.save();pen.globalAlpha=1-ramp(.12,.40,p);
    pen.translate(435,76);pen.rotate(.04);text('先留下来源',0,0,'italic 22px '+script,blue);
    curve([5,10,-4,26,-27,33,-58,31]);line([[-50,26],[-59,31],[-51,36]],blue,1.5);pen.restore();
    pen.save();pen.globalAlpha=ramp(.20,.42,p)*(1-ramp(.63,.83,p));
    line([[50,device.y+device.h*.34],[584,device.y+device.h*.34]],blue,.8,[5,6]);
    line([[device.x+25,72],[device.x+25,484]],blue,.8,[5,6]);
    text('对齐列表',468,167,'italic 19px '+script,blue);
    curve([502,176,503,193,483,204,460,202]);line([[466,198],[459,202],[467,206]],blue);pen.restore();
  }
  function drawLinkBox(p, width, height) {
    const availableWidth=mix(600,350,ramp(.59,.98,p));
    const scale=Math.min(width/availableWidth,height/574,1.26);
    pen.translate(width/2-320*scale,height/2-278*scale);pen.scale(scale,scale);
    pen.lineCap='round';
    const gridAlpha = .30*(1-ramp(.58,.95,p));
    if (gridAlpha > .005) {
      pen.save();pen.globalAlpha=gridAlpha;pen.fillStyle='#6f7682';pen.beginPath();
      for(let x=60;x<607;x+=18)for(let y=65;y<516;y+=18){pen.moveTo(x+.72,y);pen.arc(x,y,.72,0,Math.PI*2);}
      pen.fill();pen.restore();
    }
    drawFrame(p);
    if(phone.naturalWidth){
      pen.save();pen.globalAlpha=ramp(.58,.95,p);
      const {x,y,w,h}=device;
      pen.shadowColor='rgba(36,34,25,.15)';pen.shadowBlur=18;pen.shadowOffsetY=7;
      rounded(x+5,y+3,w-10,h-7,36,'#16242c');pen.shadowColor='transparent';
      pen.beginPath();pen.roundRect(x,y,w,h,38);pen.clip();pen.drawImage(phone,x,y,w,h);pen.restore();
    }
    notes.forEach((note,i)=>drawSlip(note,i,p));
    drawNotes(p);
    if (p > .78 && width / scale > 615 && phone.naturalWidth) {
      // The two marginal notes point back to the lists in the actual screen.
      pen.save();
      pen.globalAlpha = ramp(.78, .98, p);
      pen.translate(0, mix(8, 0, pen.globalAlpha));
      text('最近打开', 28, 190, 'italic 23px ' + script, blue);
      curve([30,201,79,210,136,193,205,194], blue, 1.25);
      circle(205,194,2.2,blue);
      text('最近保存', 499, 366, 'italic 23px ' + script, blue);
      curve([590,377,527,391,493,351,439,346], blue, 1.25);
      circle(439,346,2.2,blue);
      pen.restore();
    }
  }
  const drawingTools = { pen, ramp, mix, circle, line, rounded, text, cn, script, curve };
  let width = canvas.clientWidth || 640;
  let height = canvas.clientHeight || 480;
  new ResizeObserver(([entry]) => {
    if (entry.contentRect.width) {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
    }
  }).observe(canvas);
  return function paint({ linkProgress = 0, archiveProgress = 0, turnProgress = 0 }) {
    const turn = ramp(0, 1, turnProgress);
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    const w=Math.round(width*ratio),h=Math.round(height*ratio);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
    pen.setTransform(ratio,0,0,ratio,0,0);
    pen.clearRect(0,0,width,height);
    if(turn<1){
      pen.save();
      pen.translate(-turn*width,0);
      drawLinkBox(linkProgress, width, height);
      pen.restore();
    }
    if(turn>0){
      pen.save();
      const edge=(1-turn)*width;
      pen.translate(edge,0);
      if(turn<1){
        const fold=pen.createLinearGradient(-22,0,10,0);
        fold.addColorStop(0,'rgba(80,75,52,0)');
        fold.addColorStop(.68,'rgba(80,75,52,.14)');
        fold.addColorStop(1,'rgba(80,75,52,0)');
        pen.fillStyle=fold;
        pen.fillRect(-22,0,32,height);
      }
      drawArchive(archiveProgress, width, height, drawingTools);
      pen.restore();
    }
  };
}
