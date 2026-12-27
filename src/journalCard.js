const styles = {
  day: { title: '值得记住的一天', ink: '#215da2', paper: '#fff9e9', tape: '#ffd659', label: 'DAY BY DAY' },
  pet: { ink: '#1c5e9c', paper: '#eaf4ff', tape: '#ffda62', label: 'TOGETHER' },
  milestone: { title: '我的人生节点', ink: '#196154', paper: '#edf7ea', tape: '#8fd6b6', label: 'MILESTONE' },
};

function linesOf(ctx, text, size) {
  const width = ctx.measureText(text).width;
  const target = Math.min(860, width / Math.max(1, Math.ceil(width / 838)) + size * .7);
  const chars = typeof Intl.Segmenter === 'function'
    ? Array.from(new Intl.Segmenter('zh-CN').segment(text), part => part.segment)
    : Array.from(text);
  const lines = [];
  let line = '';
  for (const char of chars) {
    const next = ctx.measureText(line + char).width;
    const pause = /[，。？！、…」]$/u.test(line) && next > target - size;
    if (next > 912 || ((pause || next > target) && !/^[，。？！、…」]/u.test(char))) {
      lines.push(line);
      line = '';
    }
    line += char;
  }
  if (line) lines.push(line);
  return lines;
}

function stamp(ctx, theme, color) {
  ctx.save();
  ctx.translate(918, 134);
  ctx.rotate(.18);
  ctx.fillStyle = color;
  if (theme === 'pet') {
    for (const [x, y] of [[-40, -6], [-15, -33], [15, -33], [40, -6]]) {
      ctx.beginPath();
      ctx.ellipse(x, y, 12, 17, x / 90, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.fill(new Path2D('M0 -6 C18 -6 51 39 25 47 Q13 49 0 43 Q-13 49 -25 47 C-51 39 -18 -6 0 -6'));
  } else if (theme === 'milestone') {
    ctx.fill(new Path2D('M-29 42V-46L50 -17L-22 4V42Z'));
  } else {
    ctx.fill(new Path2D('M0 -60Q4 -4 54 0Q4 4 0 60Q-4 4 -54 0Q-4 -4 0 -60'));
  }
  ctx.restore();
}

export function paintCard(ctx, { theme, day, today, pet, story, picture, credit }) {
  const { ink, paper, tape, title, label } = styles[theme];
  const date = day.replaceAll('-', '.');
  const days = Math.round((Date.parse(today) - Date.parse(day)) / 86400000) + 1;
  const heading = theme === 'pet' ? `我和${pet || '毛孩子'}的第 ${days} 天` : title;
  const text = (value, x, y, size, color, maxWidth, weight = 600) => {
    ctx.font = `${weight} ${size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
    ctx.fillStyle = color;
    ctx.fillText(value, x, y, maxWidth);
  };

  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = ink + '1a';
  for (let i = 0; i < 1350; i += 42) {
    ctx.fillRect(0, i, 1080, 1.6);
    if (theme !== 'day') ctx.fillRect(i, 0, 1.6, 1350);
  }
  const dark = '#1d3049';
  text(label, 84, 105, 32, ink);
  ctx.font = '750 64px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.fillStyle = tape;
  ctx.fillRect(80, 180, Math.min(770, ctx.measureText(heading).width) + 6, 23);
  text(heading, 80, 200, 64, dark, 770, 750);
  stamp(ctx, theme, ink);
  if (picture) {
    const scale = Math.min(870 / picture.width, 601 / picture.height);
    const w = picture.width * scale, h = picture.height * scale;
    ctx.save();
    ctx.translate(540, 582);
    ctx.rotate(-.025);
    ctx.fillStyle = '#fff';
    ctx.shadowColor = '#23395533';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 9;
    ctx.fillRect(-w/2 - 16, -h/2 - 16, w + 32, h + 42);
    ctx.shadowColor = 'transparent';
    ctx.drawImage(picture, -w/2, -h/2, w, h);
    ctx.translate(0, -h/2 - 13);
    ctx.rotate(-.065);
    ctx.fillStyle = tape + 'df';
    ctx.fillRect(-123, -25, 246, 50);
    ctx.fillStyle = '#ffffff52';
    for (let x = -119; x < 121; x += 13) ctx.fillRect(x, -25, 3, 50);
    ctx.restore();
  }

  const size = picture ? 42 : 59;
  ctx.font = `500 ${size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
  const lines = linesOf(ctx, story || '想把这一天记下来。', size);
  const step = Math.min(size * 1.65, (picture ? 280 : 815) / lines.length);
  lines.forEach((line, index) => {
    const y = (picture ? 1082 : 690) + (index - (lines.length - 1) / 2) * step;
    text(line, 84, y, size, dark, 912, 500);
    ctx.fillStyle = ink + '40';
    ctx.fillRect(84, y + 14, 912, 2);
  });
  text(theme === 'pet' ? date + ' — ' + today.replaceAll('-', '.') : date, 84, 1279, 34, ink, 610);
  if (credit) {
    ctx.textAlign = 'right';
    text('hreshhao.com', 996, 1279, 31, ink);
    ctx.textAlign = 'left';
  }
}
