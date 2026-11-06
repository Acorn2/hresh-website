import React from 'react';
import { TEMPLATES } from './templates.jsx';
import { setupModalFocus } from '../lib/modalA11y.js';

// 模板选择器：访客只能选 visitor 模板，管理员可选全部（含预制装饰卡）
// HIDDEN：不在菜单里出现（但已有卡片仍正常渲染）
const HIDDEN_TPLS = ['profile', 'sticky', 'darkquote'];

export default function TemplatePicker({ open, admin, reviewMode, onClose, onPick }) {
  const dialogRef = React.useRef(null);
  const closeRef = React.useRef(onClose);

  React.useEffect(() => {
    closeRef.current = onClose;
  });

  React.useEffect(() => {
    if (!open || !dialogRef.current) return undefined;
    return setupModalFocus({
      container: dialogRef.current,
      onEscape: () => closeRef.current(),
    });
  }, [open]);

  if (!open) return null;
  const list = (
    reviewMode
      ? TEMPLATES.filter((t) => ['intro', 'sticker'].includes(t.id))
      : admin
        ? TEMPLATES
        : TEMPLATES.filter((t) => t.visitor)
  ).filter(
    (t) => !HIDDEN_TPLS.includes(t.id)
  );

  return (
    <div className="wb-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        className="wb-modal wb-picker"
        role="dialog"
        aria-modal="true"
        aria-labelledby="wb-picker-title"
        tabIndex={-1}
      >
        <div className="wb-modal-title" id="wb-picker-title">✦ 想贴点什么？</div>
        <div className="wb-template-grid">
          {list.map((t) => (
            <button key={t.id} className="wb-template-item" onClick={() => onPick(t.id)}>
              <div className="wb-template-icon">{t.icon}</div>
              <div className="wb-template-name">{t.name}</div>
            </button>
          ))}
        </div>
        {reviewMode ? (
          <div className="wb-picker-note">名片和贴纸会先进入审核区；本地涂鸦不会上传。</div>
        ) : !admin && (
          <div className="wb-picker-note">创建后只有你能编辑/删除它 ✏️ 想随便画？点工具栏的 🖌️ 涂鸦</div>
        )}
        <div className="wb-modal-actions">
          <button className="wb-modal-cancel" onClick={onClose}>
            取消
          </button>
        </div>
      </div>
    </div>
  );
}
