export const wechatContact = `<dialog class="contact-dialog" id="wechat-contact" aria-labelledby="wechat-title" aria-describedby="wechat-instructions">
      <div class="contact-panel">
        <form method="dialog">
          <button type="submit" aria-label="关闭微信二维码" autofocus>×</button>
        </form>
        <h2 id="wechat-title">添加我的微信</h2>
        <p id="wechat-instructions">用微信扫一扫添加好友。手机上可保存二维码，再从微信扫一扫的相册中选取。</p>
        <img src="/wechat-qr.png" alt="Hresh 的微信好友二维码" width="430" height="430" loading="lazy">
        <a href="/wechat-qr.png" download="hresh-wechat.png">保存二维码 <span aria-hidden="true">↓</span></a>
      </div>
    </dialog>`;
