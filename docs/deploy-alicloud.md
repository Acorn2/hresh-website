# 阿里云部署说明

本文用于将当前 Hresh 个人网站部署到阿里云 ECS。当前项目是 Vite + React 的纯前端静态站点，生产环境只需要提供 `dist/` 中的文件，不需要运行 Node.js 常驻进程。

## 1. 当前项目的部署事实

- 构建命令：`NODE_OPTIONS=--max-old-space-size=512 npm run build`
- 构建产物：`/my/projects/hresh-website/dist/`
- 主站入口：`dist/index.html`
- 产品目录为 `dist/products/index.html`，独立产品介绍页位于 `dist/products/<slug>/index.html`。
- `public/` 下的产品插图、小程序码、字体和其他静态资源会原样复制到 `dist/`
- 已移除的私人页面和历史实验页面保存在本地 `archive/`，不会进入构建产物，也不应提交回仓库。
- 页面字体已自托管在 `public/fonts/`（Latin 子集），中文使用系统字体栈；不依赖 Google Fonts 或其他第三方字体 CDN

推荐架构：

```text
浏览器 → 阿里云 ECS（Nginx） → dist/ 静态文件
                         └── 可选：HTTPS 证书
```

## 2. 准备阿里云资源

### 2.1 ECS

建议准备一台 Linux ECS，系统可选 Ubuntu 22.04/24.04 或 Alibaba Cloud Linux。这个站点是静态站点，低流量场景不需要较高配置。

需要记录：

- ECS 公网 IPv4
- SSH 登录用户名和方式
- 服务器系统版本
- 计划绑定的域名：`hreshhao.com`（当前 HTTP 会跳转到 `www.hreshhao.com`）

### 2.2 安全组

在 ECS 安全组中放行：

- `22/TCP`：仅用于 SSH，建议把来源限制为自己的固定 IP；如果暂时无法限制，部署后应尽快收紧
- `80/TCP`：HTTP，用于访问网站和申请/续期证书
- `443/TCP`：HTTPS，正式访问网站

不要为了部署开放不必要的端口。Nginx 只需要监听 `80` 和 `443`。

### 2.3 域名解析

在域名 DNS 控制台添加：

| 类型 | 主机记录 | 记录值 |
| --- | --- | --- |
| A | `@` | ECS 公网 IPv4 |
| A | `www` | ECS 公网 IPv4 |

如果只使用一个域名，另一个记录可以不配，但 Nginx 的 `server_name` 应与实际访问域名一致。DNS 生效时间取决于 TTL 和本地缓存，部署时可以先直接用公网 IP 验证。

## 3. 第一次部署：在服务器构建

以下以 Ubuntu/Debian 为例。Alibaba Cloud Linux 的包管理器通常使用 `dnf` 或 `yum`，将对应命令替换即可。

### 3.1 安装基础工具和 Node.js

```bash
sudo apt update
sudo apt install -y git nginx
```

Node.js 建议使用当前项目要求的兼容版本。先查看本地开发环境版本：

```bash
node --version
npm --version
```

服务器上安装相同的大版本后，再继续部署。若服务器尚未安装 Node.js，可以使用 NodeSource、nvm 或系统软件源安装；不要在项目中提交 Node.js 安装脚本或服务器密钥。

### 3.2 获取项目代码

项目已经放在服务器目录 `/my/projects/hresh-website`，不需要另建 `/var/www` 目录：

```bash
cd /my/projects/hresh-website
git status
```

如果仓库是私有仓库，建议使用服务器专用的只读 Deploy Key 或在本地构建后上传 `dist/`，不要把个人 GitHub Token 写进命令、脚本或仓库。

### 3.3 安装依赖并构建

```bash
cd /my/projects/hresh-website
npm ci
NODE_OPTIONS=--max-old-space-size=512 npm run build
```

构建成功后，确认关键文件存在：

```bash
test -f dist/index.html
test -f dist/products/index.html
test -f dist/products/readcover/index.html
test -f dist/products/better-gathering/index.html
test -f dist/products/pets-care-assistant/index.html
```

若 `npm ci` 报 lockfile 或 Node.js 版本错误，先统一服务器 Node.js 版本，不要直接删除 `package-lock.json`。

## 4. 配置 Nginx

当前站点配置文件为 `hreshhao.conf`，默认静态根目录为 `/my/projects/hresh-website/dist`。

```bash
sudo nano /etc/nginx/conf.d/hreshhao.conf
```

以 [scripts/hreshhao.conf](../scripts/hreshhao.conf) 为准，先和服务器配置逐段对比。这个域名还提供独立项目、API 和 WebSocket，合并时保留服务器上的证书、代理和各项目路径。静态页面保留 `try_files $uri $uri/ =404`，不要让所有不存在的地址都回到首页。

### 4.1 合并目录页的永久跳转

- 将文件开头的 `map` 放在 `http` 上下文，与两个 `server` 同级。通常 `conf.d/*.conf` 已包含在 `http` 中。两个站点块都应指向同一份 `dist`，同时切换发布目录。
- 合并 80 和 443 的 `if (-f $hresh_index_file)` 及 `/products` 的查询参数处理。80 的判断要放在原有无条件跳转之前。只上传 `dist` 不会改变 Nginx 规则。
- 仅对浏览器以 GET 或 HEAD 明确访问的公开目录页 `index.html` 做一次 301，保留原查询串。使用原始 `$request_uri` 区分用户请求与 Nginx 内部索引查找，避免访问 `/` 时循环跳转。新建一级目录或修改文章、作品路径格式时，同步核对 `map`。
- 原有 `/desktop/index.html`、`/prototypes/linkbox-manuscript/index.html` 和 `/manuscripts/demo.html` 保留原入口。旧原型页需要一同发布相邻的 `redirect.js`，以便在现有脚本策略下保留参数和锚点。
- 上线前备份原配置。若验收发现异常，恢复备份并重新执行 `nginx -t`，通过后再重载。301 可能被浏览器缓存，复测使用 curl 或新会话。

启用配置并检查：

```bash
sudo nginx -t
sudo systemctl reload nginx
```

如果使用本地配置，可先上传到服务器临时目录。检查差异并备份后，只合并本次需要的规则，避免覆盖同域的其他项目。

```bash
scp /本地路径/hreshhao.conf 用户名@服务器IP:/tmp/hreshhao.conf
ssh 用户名@服务器IP
sudo diff -u /etc/nginx/conf.d/hreshhao.conf /tmp/hreshhao.conf
sudo cp /etc/nginx/conf.d/hreshhao.conf /etc/nginx/conf.d/hreshhao.conf.$(date +%Y%m%d-%H%M%S).bak
sudo nano /etc/nginx/conf.d/hreshhao.conf
sudo nginx -t && sudo systemctl reload nginx
```

如果系统启用了默认站点，访问 IP 时仍显示 Nginx 欢迎页，可以停用默认站点后重新检查：

```bash
sudo rm /etc/nginx/sites-enabled/default
sudo nginx -t
sudo systemctl reload nginx
```

只有确认默认站点路径确实是 `/etc/nginx/sites-enabled/default` 时才执行删除；不要使用通配符批量删除 Nginx 配置。

## 5. 部署后的验收

先在本地构建，再运行 `npm run check:redirects`。默认使用临时 Vite 预览，检查所有公开目录的跳转、参数和目标页 canonical。正式部署后在项目根目录执行以下检查，验证实际生效的 Nginx 规则。

```bash
npm run check:redirects -- https://www.hreshhao.com
curl -sSI 'http://hreshhao.com/products/linkbox/index.html?utm_source=share'
curl -sSI 'https://www.hreshhao.com/products/linkbox/?utm_source=share'
curl -sSI 'https://www.hreshhao.com/products/not-a-real-product/index.html'
```

第一条 curl 应直接返回 301，Location 为 `https://www.hreshhao.com/products/linkbox/?utm_source=share`。后两条应分别返回 200 和 404。浏览器另测 `/index.html?from=card#journal` 是否落到「书桌与字迹」，以及 `/products/linkbox/index.html#faq-heading` 的问答能否展开。

在桌面和手机浏览器各走一遍以下路径。

1. 从首页进入产品目录，确认能看到作品介绍和未上线状态。
2. 从目录打开 ReadCover，展开 FAQ，再用带分享参数的地址刷新。
3. 从产品目录分别打开「组局记」和「宠物照护助手」，确认显示对应的小程序码。
4. 查看浏览器 Network，确认头像、封面、字体和两个小程序码均能加载。

## 6. 配置 HTTPS

正式上线建议使用 HTTPS。证书可以使用阿里云证书服务申请/下载，也可以在服务器上使用 Certbot 申请 Let’s Encrypt 证书。无论使用哪种方式，流程都是：

1. 确认域名 A 记录已经指向 ECS。
2. 确认安全组放行 `80` 和 `443`。
3. 为实际使用的域名申请证书：`hreshhao.com` 和 `www.hreshhao.com`。
4. 将证书配置到 Nginx 的 `443` server 中。
5. 将 `80` 的请求重定向到 HTTPS。
6. 用浏览器和 `curl -I https://你的域名/` 验证。

证书私钥只能保留在服务器证书目录，不能提交到 Git、上传到 `public/` 或写入文档。

80 端口使用 [站点配置中的 HTTP 跳转规则](../scripts/hreshhao.conf)。普通 HTTP 请求仍跳转至 HTTPS 的 www 主站，公开目录的 `index.html` 请求直接跳转到最终目录地址。

配置完成后：

```bash
sudo nginx -t
sudo systemctl reload nginx
```

## 7. 后续更新和回滚

### 7.1 服务器构建并发布

先备份当前可用产物，再拉取代码和构建：

```bash
cd /my/projects/hresh-website
mkdir -p /my/projects/backups
tar -czf /my/projects/backups/hresh-website-dist-$(date +%Y%m%d-%H%M%S).tar.gz dist
git pull --ff-only
npm ci
NODE_OPTIONS=--max-old-space-size=512 npm run build
sudo nginx -t
sudo systemctl reload nginx
```

`git pull --ff-only` 不会自动制造合并提交；如果工作区有未提交改动或远端发生分叉，应先停下处理，不要在服务器上强制覆盖代码。

### 7.2 本地构建后上传

也可以在本地完成验证后，只上传构建产物。建议使用带时间戳的临时目录，确认完整后再切换 Nginx 的 `root`：

```bash
npm ci
NODE_OPTIONS=--max-old-space-size=512 npm run build
rsync -avz --delete dist/ <用户名>@<服务器IP>:/my/projects/releases/hresh-website-<版本号>/
```

然后将 Nginx 的 `root` 改为对应 release 目录，检查并 reload：

```bash
sudo nginx -t
sudo systemctl reload nginx
```

不要在用户未确认前执行 `rsync --delete` 指向当前线上目录；它会删除目标目录中本地没有的文件。更稳妥的做法是保留最近几个 release，出现问题时把 `root` 切回上一版。

## 8. 常见问题

### 页面 403 或 404

检查目录权限和 Nginx root：

```bash
namei -l /my/projects/hresh-website/dist/index.html
sudo nginx -T | sed -n '/server_name hreshhao.com/,/^[[:space:]]*}/p'
```

### 页面打开但图片 404

本项目使用以 `/` 开头的绝对资源路径。应从域名根路径部署，不要把站点直接挂在 `/hresh/` 子目录下，除非同时修改 Vite 的 `base` 和代码中的资源路径。

### 产品链接打开后显示首页

检查对应的 `dist/products/<slug>/index.html` 是否存在，以及 Nginx 是否先匹配静态目录。核对目标页的 canonical 和 H1，避免首页回退掩盖错误。

### 修改后浏览器仍显示旧页面

先确认服务器上的 `dist/` 时间和文件内容，再检查浏览器缓存、CDN 缓存和 Nginx 的 `Cache-Control`。HTML 不建议设置很长的缓存时间；带 hash 的 JS/CSS 可以长缓存。

### HTTPS 证书申请失败

检查 DNS 是否已生效、域名是否解析到当前 ECS、`80` 端口是否放行，以及 Nginx 是否能直接响应 ACME 验证请求。

## 9. 部署前清单

- [ ] ECS 公网 IP 已确认
- [ ] 项目目录为 `/my/projects/hresh-website`
- [ ] 安全组已放行 `22`、`80`、`443`
- [ ] 域名 A 记录已指向 ECS
- [ ] 服务器 Node.js 版本与本地兼容
- [ ] `npm ci` 成功
- [ ] `NODE_OPTIONS=--max-old-space-size=512 npm run build` 成功
- [ ] 首页、产品目录和独立产品介绍页均已生成
- [ ] Nginx `root` 指向 `/my/projects/hresh-website/dist`
- [ ] `hreshhao.com` 和 `www.hreshhao.com` 的 DNS 已配置
- [ ] `nginx -t` 通过
- [ ] 首页、目录、产品分享链接和小程序码已检查
- [ ] HTTPS 已配置并验证
- [ ] 已保留上一版产物，能够回滚
- [ ] 未把密码、Token或证书私钥 放入仓库
