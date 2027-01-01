import { createHmac } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

function parseArgs(argv) {
  const args = { env: '.env.local', start: 1, dryRun: false, isPrivate: false, files: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') args.dryRun = true;
    else if (arg === '--private') args.isPrivate = true;
    else if (arg === '--slug') args.slug = argv[++i];
    else if (arg === '--date') args.date = argv[++i];
    else if (arg === '--env') args.env = argv[++i];
    else if (arg === '--start') args.start = Number(argv[++i]);
    else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else args.files.push(arg);
  }
  if (!args.slug || !/^[a-z0-9-]+$/.test(args.slug)) {
    throw new Error('请提供合法的 --slug（仅小写字母、数字和连字符）');
  }
  if (args.date && !/^\d{4}-\d{2}-\d{2}$/.test(args.date)) {
    throw new Error('请提供 YYYY-MM-DD 格式的 --date');
  }
  if (!Number.isInteger(args.start) || args.start < 1) {
    throw new Error('--start 必须是大于等于 1 的整数');
  }
  if (!args.files.length) {
    throw new Error('用法：node scripts/upload-diary-image.mjs --slug <slug> [--date YYYY-MM-DD] [--start 1] [--private] [--env .env.local] [--dry-run] <图片路径...>');
  }
  if (!args.date) {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    args.date = `${y}-${m}-${d}`;
  }
  return args;
}

function loadEnv(envPath) {
  const env = {};
  const text = readFileSync(resolve(envPath), 'utf8');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#') || !line.includes('=')) continue;
    const eq = line.indexOf('=');
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    env[key] = value;
  }
  const required = [
    'QINIU_ACCESS_KEY',
    'QINIU_SECRET_KEY',
    'QINIU_BUCKET',
    'QINIU_DOMAIN',
    'QINIU_UPLOAD_HOST',
    'QINIU_DIARY_FOLDER',
  ];
  for (const key of required) {
    if (!env[key]) throw new Error(`环境文件缺少必需配置：${key}`);
  }
  return {
    accessKey: env.QINIU_ACCESS_KEY,
    secretKey: env.QINIU_SECRET_KEY,
    bucket: env.QINIU_BUCKET,
    domain: env.QINIU_DOMAIN.replace(/\/+$/, ''),
    uploadHost: env.QINIU_UPLOAD_HOST.replace(/\/+$/, ''),
    folder: `${env.QINIU_DIARY_FOLDER.replace(/^\/+|\/+$/g, '')}/`,
  };
}

function preprocessImages(files, workDir, startIndex) {
  const pythonScript = `
import json, pathlib, subprocess, sys
from PIL import Image, ImageOps

files = json.loads(sys.argv[1])
work_dir = pathlib.Path(sys.argv[2])
start_index = int(sys.argv[3])

def open_image(src_path, idx):
    try:
        return Image.open(src_path)
    except Exception:
        converted = work_dir / f"converted-{idx}.png"
        subprocess.run(["sips", "-s", "format", "png", str(src_path), "--out", str(converted)], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return Image.open(converted)

def save_clean(im, max_edge, quality, out_path):
    copy = im.copy()
    copy.thumbnail((max_edge, max_edge), Image.Resampling.LANCZOS)
    if copy.mode in ("RGBA", "LA") or (copy.mode == "P" and "transparency" in copy.info):
        copy = copy.convert("RGBA")
    else:
        copy = copy.convert("RGB")
    copy.save(out_path, format="WEBP", quality=quality, method=6)
    with Image.open(out_path) as check:
        if len(check.getexif()) != 0:
            raise RuntimeError(f"EXIF metadata remained in {out_path}")
        return check.width, check.height, out_path.stat().st_size

results = []
for offset, raw in enumerate(files):
    src = pathlib.Path(raw).expanduser().resolve()
    if not src.is_file():
        raise FileNotFoundError(f"找不到图片：{src}")
    num = f"{start_index + offset:02d}"
    with open_image(src, offset) as opened:
        oriented = ImageOps.exif_transpose(opened)
        full_path = work_dir / f"{num}.webp"
        w, h, full_bytes = save_clean(oriented, 1600, 84, full_path)
        preview_info = None
        if max(w, h) > 800:
            preview_path = work_dir / f"{num}-preview.webp"
            pw, ph, pbytes = save_clean(oriented, 800, 78, preview_path)
            preview_info = {"path": str(preview_path), "width": pw, "height": ph, "bytes": pbytes, "name": f"{num}-preview.webp"}
        results.append({
            "num": num,
            "full": {"path": str(full_path), "width": w, "height": h, "bytes": full_bytes, "name": f"{num}.webp"},
            "preview": preview_info,
        })

print(json.dumps(results))
`;
  const raw = execFileSync('python3', ['-c', pythonScript, JSON.stringify(files), workDir, String(startIndex)], {
    encoding: 'utf8',
  });
  return JSON.parse(raw);
}

function urlSafeBase64(buffer) {
  // 七牛云要求 URL 安全 Base64 保留末尾 '=' 填充，不能直接用 Node 的 base64url。
  return buffer.toString('base64').replaceAll('+', '-').replaceAll('/', '_');
}

function createUploadToken(cfg, key) {
  const deadline = Math.floor(Date.now() / 1000) + 600;
  const policy = JSON.stringify({
    scope: `${cfg.bucket}:${key}`,
    deadline,
    insertOnly: 1,
  });
  const encodedPolicy = urlSafeBase64(Buffer.from(policy, 'utf8'));
  const encodedSign = urlSafeBase64(createHmac('sha1', cfg.secretKey).update(encodedPolicy).digest());
  return `${cfg.accessKey}:${encodedSign}:${encodedPolicy}`;
}

async function uploadFile(cfg, key, filePath) {
  const form = new FormData();
  form.append('token', createUploadToken(cfg, key));
  form.append('key', key);
  form.append('file', new Blob([readFileSync(filePath)], { type: 'image/webp' }), key.split('/').pop());

  const response = await fetch(cfg.uploadHost, { method: 'POST', body: form });
  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(`上传失败（HTTP ${response.status}）：${key} ${detail.slice(0, 200)}`);
  }
  const url = `${cfg.domain}/${key}`;
  await verifyPublicUrl(url);
  return url;
}

async function verifyPublicUrl(url) {
  const head = await fetch(url, { method: 'HEAD' });
  if (head.ok) return;
  const rangeGet = await fetch(url, { method: 'GET', headers: { Range: 'bytes=0-0' } });
  if (!rangeGet.ok) {
    throw new Error(`上传后回读校验失败（HTTP ${rangeGet.status}）：${url}`);
  }
}

function savePrivateFile(relKey, srcPath) {
  const dest = resolve('.private-diary/media', relKey);
  if (existsSync(dest)) {
    throw new Error(`本机私密图片已存在，拒绝覆盖：${dest}`);
  }
  mkdirSync(resolve(dest, '..'), { recursive: true });
  copyFileSync(srcPath, dest);
  return `/private-diary/${relKey}`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const cfg = args.isPrivate ? null : loadEnv(args.env);
  const [year, month] = args.date.split('-');
  const relativeDir = `${year}/${month}/${args.slug}/`;
  const keyPrefix = args.isPrivate ? relativeDir : `${cfg.folder}${relativeDir}`;
  const workDir = mkdtempSync(join(tmpdir(), 'hresh-diary-'));

  try {
    const processed = preprocessImages(args.files, workDir, args.start);
    const entries = [];
    for (const item of processed) {
      const fullKey = `${keyPrefix}${item.full.name}`;
      const previewKey = item.preview ? `${keyPrefix}${item.preview.name}` : null;
      let srcUrl;
      let previewUrl;
      if (args.isPrivate) {
        srcUrl = args.dryRun ? `/private-diary/${fullKey}` : savePrivateFile(fullKey, item.full.path);
        previewUrl = previewKey
          ? (args.dryRun ? `/private-diary/${previewKey}` : savePrivateFile(previewKey, item.preview.path))
          : srcUrl;
      } else {
        srcUrl = args.dryRun ? `${cfg.domain}/${fullKey}` : await uploadFile(cfg, fullKey, item.full.path);
        previewUrl = previewKey
          ? (args.dryRun ? `${cfg.domain}/${previewKey}` : await uploadFile(cfg, previewKey, item.preview.path))
          : srcUrl;
      }
      entries.push({
        src: srcUrl,
        preview: previewUrl,
        alt: '',
        caption: '',
        width: item.full.width,
        height: item.full.height,
        ...(args.dryRun ? {
          _dryRun: {
            fullBytes: item.full.bytes,
            previewBytes: item.preview?.bytes ?? item.full.bytes,
          },
        } : {}),
      });
    }
    console.log(JSON.stringify(entries, null, 2));
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
