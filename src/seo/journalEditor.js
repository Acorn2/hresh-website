export const journalEditor = `<dialog class="paper-dialog" id="editor" aria-labelledby="editor-title">
  <form method="dialog"><button aria-label="关闭手账" autofocus>×</button></form>
  <h2 id="editor-title">
    <span>我的第一页</span>
    <svg aria-hidden="true" viewBox="0 0 36 32" fill="#ffda62" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round">
      <path d="M13 4Q15 16 25 17Q15 19 13 30Q11 19 1 17Q11 15 13 4Z"/>
      <path d="M29 1Q30 7 35 8Q30 9 29 15Q28 9 23 8Q28 7 29 1Z" fill="#fff"/>
    </svg>
  </h2>
  <div class="editor-grid">
    <form id="draft">
      <fieldset>
        <legend>选一种纪念卡</legend>
        <label><input type="radio" name="theme" value="day" checked><span>日常一刻</span></label>
        <label><input type="radio" name="theme" value="pet"><span>宠物陪伴</span></label>
        <label><input type="radio" name="theme" value="milestone"><span>人生节点</span></label>
      </fieldset>
      <div class="date-row">
        <label hidden id="pet-field">它的名字<input name="pet" maxlength="10" placeholder="毛孩子"></label>
        <label><span id="day-label">哪一天？</span><input name="day" type="date" required></label>
      </div>
      <label><span class="story-label">想记住什么？<span id="story-count" aria-hidden="true"></span></span>
        <textarea name="story" rows="3" maxlength="80" required></textarea>
      </label>
      <div class="photo-row">
        <label class="photo-picker">
          <svg class="photo-icon" aria-hidden="true" viewBox="0 0 52 52" fill="none">
            <g transform="rotate(-8 26 26)" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
              <rect x="5" y="7" width="42" height="40" rx="3" fill="white"/>
              <rect x="10" y="12" width="32" height="26" rx="1" fill="#eaf4ff"/>
              <path d="m10 32 10-10 8 8 5-5 9 9v4H10Z" fill="#b5d8fb"/>
              <circle cx="33" cy="19" r="3.5" fill="#f4d758" stroke="none"/>
            </g>
            <path d="M15 3h19l-1 4 1 4H15l1-4Z" fill="#f4d758" opacity=".92"/>
          </svg>
          <canvas id="photo-thumb" width="104" height="104" aria-hidden="true" hidden></canvas>
          <span class="photo-info">
            <span id="photo-action">添加照片</span><small class="photo-optional">可选</small>
            <small id="photo-detail">JPG、PNG、WebP、HEIC</small>
          </span>
          <svg class="photo-plus" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M5 12h14M12 5v14"/>
          </svg>
          <input name="photo" type="file" aria-labelledby="photo-action" aria-describedby="photo-detail" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,.heic,.heif">
        </label>
        <button id="remove-photo" type="button" aria-label="移除照片" hidden>移除</button>
      </div>
      <p role="status"></p>
      <label class="signature"><input type="checkbox" name="credit">在卡片角落附上 hreshhao.com</label>
      <button class="action" type="submit">预览完整卡片 →</button>
      <p class="privacy">只在本机制作，不会上传。离开前请保存图片。</p>
    </form>
    <canvas width="1080" height="1350" aria-label="纪念卡实时预览"></canvas>
  </div>
  <div class="finished" hidden>
    <img alt="纪念卡完整预览" width="1080" height="1350">
    <div class="card-actions">
      <button type="button" id="edit-again" aria-label="返回修改">
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1Z M14 5l5 5 M13 21h8"/></svg>
        修改
      </button>
      <a class="action" download>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/></svg>
        保存图片
      </a>
      <button type="button" id="send-card" aria-label="分享图片" hidden>
        <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 15V2M7 7l5-5 5 5M7 10H5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1h-2"/></svg>
        分享
      </button>
    </div>
    <p role="status"></p>
  </div>
</dialog>`;
