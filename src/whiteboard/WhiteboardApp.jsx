import React from 'react';
import CardView from './CardView.jsx';
import MessageModal from './MessageModal.jsx';
import TemplatePicker from './TemplatePicker.jsx';
import CardModal from './CardModal.jsx';
import DoodleLayer from './DoodleLayer.jsx';
import { getTemplate, editableText, withEditedText } from './templates.jsx';
import { setupModalFocus } from '../lib/modalA11y.js';
import { seedCards } from './seedCards.js';
import {
  getMyToken,
  isAdmin,
  loadLocalCards,
  saveLocalCards,
  loadLocalStrokes,
  saveLocalStrokes,
  supabaseReady,
  WB_CONFIG,
  fetchPublicCards,
  fetchVoteCounts,
  submitCardForReview,
  submitVoteRemote,
  mergeVoteCounts,
  saveVoteSelection,
} from './data.js';

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const PEN_COLORS = ['#211E1A', '#756F64', '#2B7FD8', '#F4D758'];
const PEN_WIDTHS = [3, 6, 11];
const SEED_VOTES_KEY = 'hresh.wb.seedVotes.v1';
const SEED_OVERRIDES_KEY = 'hresh.wb.seedOverrides.v1';

function loadSeedVotes() {
  try {
    return JSON.parse(localStorage.getItem(SEED_VOTES_KEY)) || {};
  } catch {
    return {};
  }
}

// 管理员对种子卡的本地调整：位置 / 内容 / 删除
function loadSeedOverrides() {
  try {
    return JSON.parse(localStorage.getItem(SEED_OVERRIDES_KEY)) || {};
  } catch {
    return {};
  }
}

function saveSeedOverride(id, patch) {
  try {
    const ov = loadSeedOverrides();
    ov[id] = { ...ov[id], ...patch };
    localStorage.setItem(SEED_OVERRIDES_KEY, JSON.stringify(ov));
  } catch {
    /* ignore */
  }
}

function buildLocalCards() {
  const sv = loadSeedVotes();
  const ov = loadSeedOverrides();
  const seeds = seedCards
    .filter((s) => !ov[s.id]?.deleted)
    .map((s) => {
      const o = ov[s.id];
      let merged = o
        ? { ...s, x: o.x ?? s.x, y: o.y ?? s.y, data: o.data ? { ...s.data, ...o.data } : s.data }
        : s;
      if (sv[s.id]) merged = { ...merged, data: { ...merged.data, options: sv[s.id] } };
      return merged;
    });
  return [...seeds, ...loadLocalCards()];
}

const seedIds = new Set(seedCards.map((seed) => seed.id));

// 品牌和产品种子卡由代码维护；远程数据库只追加审核通过的访客卡。
function buildRemoteCards(cardRows) {
  return [...seedCards, ...cardRows.filter((card) => !seedIds.has(card.id))];
}

export default function WhiteboardApp() {
  const remoteMode = supabaseReady();
  const localToken = React.useMemo(getMyToken, []);
  const myToken = localToken;
  const admin = !remoteMode && isAdmin(localToken);

  const [cards, setCards] = React.useState(() => (remoteMode ? seedCards : buildLocalCards()));
  const [strokes, setStrokes] = React.useState(loadLocalStrokes);
  const [scale, setScale] = React.useState(0.8);
  const [pan, setPan] = React.useState({ x: 40, y: 10 });
  const [editing, setEditing] = React.useState(null); // { id, text }
  const [modalOpen, setModalOpen] = React.useState(false); // 留言
  const [modalStatus, setModalStatus] = React.useState('');
  const [pickerOpen, setPickerOpen] = React.useState(false);
  const [cardModal, setCardModal] = React.useState(null); // { mode, tpl, card }
  const [statusMsg, setStatusMsg] = React.useState('');
  const [qrSrc, setQrSrc] = React.useState(null); // 微信二维码弹窗
  const [cardNavOpen, setCardNavOpen] = React.useState(false);

  // 涂鸦
  const [drawMode, setDrawMode] = React.useState(false);
  const [pen, setPen] = React.useState({ color: PEN_COLORS[0], width: PEN_WIDTHS[1], eraser: false });
  const [curStroke, setCurStroke] = React.useState(null);

  const canvasRef = React.useRef(null);
  const dragRef = React.useRef(null);
  const strokeRef = React.useRef(null);
  const erasingRef = React.useRef(false);
  const movedRef = React.useRef(false); // 拖动后抑制点击（投票等）
  const zRef = React.useRef(10);
  const cardsRef = React.useRef(cards);
  cardsRef.current = cards;
  const statusTimer = React.useRef(null);
  const mobileViewInitializedRef = React.useRef(false);
  const qrRef = React.useRef(null);
  const cardDrawerRef = React.useRef(null);

  React.useEffect(() => {
    if (!cardNavOpen || !cardDrawerRef.current) return undefined;
    return setupModalFocus({
      container: cardDrawerRef.current,
      onEscape: () => setCardNavOpen(false),
    });
  }, [cardNavOpen]);

  React.useEffect(() => {
    if (!qrSrc || !qrRef.current) return undefined;
    return setupModalFocus({
      container: qrRef.current,
      initialFocus: qrRef,
      onEscape: () => setQrSrc(null),
    });
  }, [qrSrc]);

  // ---------- persistence ----------
  const persist = React.useCallback((nextCards) => {
    if (remoteMode) return;
    saveLocalCards(nextCards.filter((c) => c.kind === 'message'));
  }, [remoteMode]);

  const updateCard = React.useCallback(
    (id, patch) => {
      if (remoteMode) return;
      setCards((prev) => {
        const next = prev.map((c) => (c.id === id ? { ...c, ...patch } : c));
        const target = next.find((c) => c.id === id);
        persist(next);
        if (target?.kind === 'seed') {
          // 拖拽只存位置；只有真正改了数据才存 data，避免旧数据冻结卡片内容
          const ov = { x: target.x, y: target.y };
          if (patch.data) ov.data = target.data;
          saveSeedOverride(id, ov);
        }
        return next;
      });
    },
    [persist, remoteMode]
  );

  const deleteCard = React.useCallback(
    (card) => {
      if (remoteMode) return;
      if (!window.confirm('确定删除这张卡片？')) return;
      setCards((prev) => {
        const next = prev.filter((c) => c.id !== card.id);
        persist(next);
        return next;
      });
      if (card.kind === 'seed') {
        saveSeedOverride(card.id, { deleted: true });
      }
    },
    [persist, remoteMode]
  );

  // ---------- add message ----------
  const addMessage = React.useCallback(
    async (name, text, color, antiBot) => {
      const rect = canvasRef.current?.getBoundingClientRect();
      const cx = rect ? (rect.width / 2 - pan.x) / scale : 400;
      const cy = rect ? (rect.height / 2 - pan.y) / scale : 300;
      const spot = findSpot(cardsRef.current, 240, 96, cx, cy);
      const card = {
        id: `msg-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
        kind: 'message',
        owner: remoteMode ? 'visitor' : myToken,
        name: name || '匿名',
        text,
        color,
        x: spot.x,
        y: spot.y,
        w: 240,
        h: 96,
        createdAt: Date.now(),
      };
      if (remoteMode) {
        try {
          setModalStatus('');
          await submitCardForReview(card, antiBot);
          setModalOpen(false);
          flashStatus('留言已提交，审核通过后会出现在白板上 ✨');
          return true;
        } catch (error) {
          console.warn('submit message failed', error);
          setModalStatus(humanizeWriteError(error));
          return false;
        }
      }
      setCards((prev) => {
        const next = [...prev, card];
        persist(next);
        return next;
      });
      setModalOpen(false);
      flashStatus('留言已贴到白板 ✨');
      return true;
    },
    [myToken, persist, pan.x, pan.y, scale, remoteMode]
  );

  // ---------- templated cards (intro / sticker / polaroid / vote) ----------
  const openCreateModal = React.useCallback((tplId) => {
    setPickerOpen(false);
    setCardModal({ mode: 'create', tpl: tplId, card: null });
  }, []);

  const submitCardModal = React.useCallback(
    async (data, antiBot) => {
      if (!cardModal) return;
      if (cardModal.mode === 'edit') {
        updateCard(cardModal.card.id, { data });
        setCardModal(null);
        flashStatus('已保存 ✨');
        return true;
      }
      const tpl = getTemplate(cardModal.tpl);
      const rect = canvasRef.current?.getBoundingClientRect();
      const cx = rect ? (rect.width / 2 - pan.x) / scale : 400;
      const cy = rect ? (rect.height / 2 - pan.y) / scale : 300;
      const spot = findSpot(cardsRef.current, tpl.w || 240, tpl.h || 160, cx, cy);
      const card = {
        id: `note-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
        kind: 'message',
        owner: remoteMode ? 'visitor' : myToken,
        tpl: tpl.id,
        name: '',
        data,
        x: spot.x,
        y: spot.y,
        w: tpl.w,
        h: tpl.h,
        createdAt: Date.now(),
      };
      if (remoteMode) {
        try {
          await submitCardForReview(card, antiBot);
          setCardModal(null);
          flashStatus(`${tpl.icon} ${tpl.name}已提交审核 ✨`);
          return true;
        } catch (error) {
          console.warn('submit card failed', error);
          flashStatus(humanizeWriteError(error));
          return false;
        }
      }
      setCards((prev) => {
        const next = [...prev, card];
        persist(next);
        return next;
      });
      setCardModal(null);
      flashStatus(`${tpl.icon} ${tpl.name}已贴到白板 ✨`);
      return true;
    },
    [cardModal, myToken, persist, pan.x, pan.y, scale, updateCard, remoteMode]
  );

  // ---------- vote ----------
  const onVote = React.useCallback(
    async (card, idx) => {
      if (remoteMode) {
        try {
          const result = await submitVoteRemote(card.id, idx);
          saveVoteSelection(card.id, result.selectedOption);
          try {
            const counts = await fetchVoteCounts();
            setCards((prev) => mergeVoteCounts(prev, counts));
          } catch (refreshError) {
            console.warn('vote count refresh failed', refreshError);
          }
          flashStatus(result.selectedOption == null ? '已取消投票' : '投票成功 ✓');
        } catch (error) {
          console.warn('vote failed', error);
          flashStatus(humanizeWriteError(error));
        }
        return;
      }
      const options = (card.data?.options || []).map((op, i) => {
        const had = (op.votes || []).includes(myToken);
        const votes = (op.votes || []).filter((t) => t !== myToken);
        if (i === idx && !had) votes.push(myToken);
        return { ...op, votes };
      });
      if (card.kind === 'seed') {
        // 种子投票卡：票数单独存本地（不进入卡片存储）
        setCards((prev) =>
          prev.map((c) => (c.id === card.id ? { ...c, data: { ...c.data, options } } : c))
        );
        try {
          const sv = loadSeedVotes();
          sv[card.id] = options;
          localStorage.setItem(SEED_VOTES_KEY, JSON.stringify(sv));
        } catch {
          /* ignore */
        }
      } else {
        updateCard(card.id, { data: { ...card.data, options } });
      }
    },
    [myToken, updateCard, remoteMode]
  );

  // ---------- status toast ----------
  const flashStatus = React.useCallback((msg) => {
    setStatusMsg(msg);
    clearTimeout(statusTimer.current);
    statusTimer.current = setTimeout(() => setStatusMsg(''), 2600);
  }, []);

  // ---------- remote：只读公开内容，低频刷新替代全表 Realtime ----------
  React.useEffect(() => {
    if (!remoteMode) return undefined;
    let cancelled = false;
    const refresh = async (announce = false) => {
      try {
        const cardRows = await fetchPublicCards();
        let voteRows = [];
        try {
          voteRows = await fetchVoteCounts();
        } catch (voteError) {
          console.warn('vote counts unavailable', voteError);
        }
        if (cancelled) return;
        setCards(mergeVoteCounts(buildRemoteCards(cardRows), voteRows));
        if (announce) flashStatus('已刷新审核通过的公开内容');
      } catch (e) {
        console.warn('public wall refresh failed', e);
        if (!cancelled && announce) flashStatus('公开内容暂时无法刷新，请稍后重试');
      }
    };
    refresh();
    const timer = window.setInterval(refresh, WB_CONFIG.REFRESH_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [remoteMode, flashStatus]);

  // ---------- canvas: wheel zoom (non-passive) ----------
  React.useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      setScale((s) => {
        const ns = clamp(s * (e.deltaY < 0 ? 1.1 : 0.9), 0.2, 3);
        setPan((p) => {
          const wx = (mx - p.x) / s;
          const wy = (my - p.y) / s;
          return { x: mx - wx * ns, y: my - wy * ns };
        });
        return ns;
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const toWorld = React.useCallback(
    (e) => {
      const rect = canvasRef.current.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left - pan.x) / scale,
        y: (e.clientY - rect.top - pan.y) / scale,
      };
    },
    [pan.x, pan.y, scale]
  );

  // ---------- doodle: strokes ----------
  const eraseAt = React.useCallback(
    (wx, wy) => {
      const r = 26 / scale; // 约 26 屏幕像素的擦除半径
      setStrokes((prev) => {
        const removed = [];
        const next = prev.filter((s) => {
          const hit =
            (admin || s.owner === myToken) &&
            s.points.some(
              (v, i) => i % 2 === 0 && Math.hypot(v - wx, s.points[i + 1] - wy) < r + s.width / 2
            );
          if (hit) removed.push(s.id);
          return !hit;
        });
        if (removed.length) {
          saveLocalStrokes(next);
        }
        return next;
      });
    },
    [scale, admin, myToken]
  );

  const strokeStart = React.useCallback(
    (e) => {
      if (e.button !== 0) return;
      const { x, y } = toWorld(e);
      if (pen.eraser) {
        erasingRef.current = true;
        eraseAt(x, y);
        return;
      }
      strokeRef.current = {
        id: `stk-${Date.now()}-${Math.floor(Math.random() * 9999)}`,
        owner: myToken,
        color: pen.color,
        width: pen.width,
        points: [x, y],
        createdAt: Date.now(),
      };
      setCurStroke({ ...strokeRef.current });
    },
    [toWorld, pen, myToken, eraseAt]
  );

  React.useEffect(() => {
    if (!drawMode) return;
    const onMove = (e) => {
      if (erasingRef.current) {
        const { x, y } = toWorld(e);
        eraseAt(x, y);
        return;
      }
      const s = strokeRef.current;
      if (!s) return;
      const { x, y } = toWorld(e);
      const n = s.points.length;
      if (Math.hypot(x - s.points[n - 2], y - s.points[n - 1]) > 1.5) {
        s.points.push(x, y);
        setCurStroke({ ...s, points: [...s.points] });
      }
    };
    const onUp = () => {
      erasingRef.current = false;
      const s = strokeRef.current;
      if (!s) return;
      strokeRef.current = null;
      setCurStroke(null);
      if (s.points.length < 4) s.points.push(s.points[0] + 0.01, s.points[1] + 0.01); // 点
      setStrokes((prev) => {
        const next = [...prev, s];
        saveLocalStrokes(next);
        return next;
      });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [drawMode, toWorld, eraseAt]);

  const undoStroke = React.useCallback(() => {
    setStrokes((prev) => {
      const idxRev = [...prev].reverse().findIndex((s) => s.owner === myToken);
      if (idxRev === -1) return prev;
      const idx = prev.length - 1 - idxRev;
      const removed = prev[idx];
      const next = prev.filter((_, i) => i !== idx);
      saveLocalStrokes(next);
      return next;
    });
  }, [myToken]);

  // ---------- canvas: pan & card drag via pointer events ----------
  const startDrag = React.useCallback(
    (e, card) => {
      if (e.button !== 0) return;
      movedRef.current = false;
      if (card) {
        // 只有创建者（或管理员）能拖动卡片
        if (!admin && card.owner !== myToken) return;
        dragRef.current = {
          type: 'card',
          id: card.id,
          startX: e.clientX,
          startY: e.clientY,
          cardX: card.x,
          cardY: card.y,
          moved: false,
        };
        setCards((prev) =>
          prev.map((c) => (c.id === card.id ? { ...c, z: ++zRef.current } : c))
        );
      } else {
        dragRef.current = {
          type: 'pan',
          startX: e.clientX,
          startY: e.clientY,
          panX: pan.x,
          panY: pan.y,
          moved: false,
        };
      }
    },
    [pan.x, pan.y, admin, myToken]
  );

  React.useEffect(() => {
    const onMove = (e) => {
      const d = dragRef.current;
      if (!d) return;
      if (Math.abs(e.clientX - d.startX) + Math.abs(e.clientY - d.startY) > 4) d.moved = true;
      if (d.type === 'pan') {
        setPan({ x: d.panX + (e.clientX - d.startX), y: d.panY + (e.clientY - d.startY) });
      } else if (d.type === 'card') {
        const dx = (e.clientX - d.startX) / scale;
        const dy = (e.clientY - d.startY) / scale;
        updateCard(d.id, { x: Math.round(d.cardX + dx), y: Math.round(d.cardY + dy) });
      }
    };
    const onUp = () => {
      if (dragRef.current?.moved) {
        movedRef.current = true;
        setTimeout(() => {
          movedRef.current = false;
        }, 120);
      }
      dragRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [scale, updateCard]);

  // ---------- edit ----------
  const startEdit = React.useCallback((card) => {
    if (card.tpl) {
      const t = getTemplate(card.tpl);
      if (t.editModal) {
        setCardModal({ mode: 'edit', tpl: card.tpl, card });
        return;
      }
      if (!t.editField) return;
      setEditing({ id: card.id, text: editableText(card.tpl, card.data) || '' });
    } else {
      setEditing({ id: card.id, text: card.text || '' });
    }
  }, []);
  const saveEdit = React.useCallback(() => {
    if (!editing) return;
    const card = cardsRef.current.find((c) => c.id === editing.id);
    if (card) {
      if (card.tpl) {
        updateCard(editing.id, { data: withEditedText(card.tpl, card.data, editing.text) });
      } else {
        updateCard(editing.id, { text: editing.text });
      }
    }
    setEditing(null);
  }, [editing, updateCard]);
  const cancelEdit = React.useCallback(() => setEditing(null), []);

  // ---------- view helpers ----------
  const focusCard = React.useCallback((card) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    setScale(1);
    setPan({
      x: rect.width / 2 - (card.x + (card.w || 300) / 2),
      y: rect.height / 2 - (card.y + (card.h || 200) / 2),
    });
  }, []);

  const fitAll = React.useCallback(() => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const cs = cardsRef.current;
    if (!cs.length) return;
    const minX = Math.min(...cs.map((c) => c.x));
    const minY = Math.min(...cs.map((c) => c.y));
    const maxX = Math.max(...cs.map((c) => c.x + (c.w || 300)));
    const maxY = Math.max(...cs.map((c) => c.y + (c.h || 200)));
    const w = maxX - minX + 80;
    const h = maxY - minY + 80;
    const s = clamp(Math.min(rect.width / w, rect.height / h), 0.2, 1.4);
    setScale(s);
    setPan({
      x: (rect.width - w * s) / 2 - minX * s,
      y: (rect.height - h * s) / 2 - minY * s,
    });
  }, []);

  // 移动端首次打开时，优先让可读的欢迎卡进入视野，避免先看到空白画布。
  React.useEffect(() => {
    const mobileMedia = window.matchMedia('(max-width: 768px)');
    let frame;

    const focusInitialMobileCard = () => {
      if (!mobileMedia.matches || mobileViewInitializedRef.current) return;
      const rect = canvasRef.current?.getBoundingClientRect();
      const card = cardsRef.current.find((item) => item.id === 'seed-welcome') || cardsRef.current[0];
      if (!rect || !card || rect.width <= 0 || rect.height <= 0) {
        frame = window.requestAnimationFrame(focusInitialMobileCard);
        return;
      }

      const nextScale = Math.min(0.82, (rect.width - 32) / (card.w || 300));
      setScale(nextScale);
      setPan({
        x: rect.width / 2 - (card.x + (card.w || 300) / 2) * nextScale,
        y: rect.height * 0.3 - (card.y + (card.h || 200) / 2) * nextScale,
      });
      mobileViewInitializedRef.current = true;
    };

    frame = window.requestAnimationFrame(focusInitialMobileCard);
    mobileMedia.addEventListener('change', focusInitialMobileCard);
    return () => {
      window.cancelAnimationFrame(frame);
      mobileMedia.removeEventListener('change', focusInitialMobileCard);
    };
  }, []);

  const chooseCardFromNavigator = React.useCallback(
    (card) => {
      focusCard(card);
      setCardNavOpen(false);
    },
    [focusCard]
  );

  // ---------- render ----------
  const canEditCard = (card) => !remoteMode && (admin || card.owner === myToken);

  return (
    <div className="wb-app">
      <div className="wb-toolbar">
        <a className="wb-logo" href="/" target="_top" title="返回 Hresh赫什首页" aria-label="返回 Hresh赫什首页">
          <div className="wb-logo-icon" aria-hidden="true">赫</div>
          <span>Hresh赫什 · 产品工作台</span>
        </a>
        <button
          className="wb-tb-btn wb-tb-primary"
          onClick={() => {
            setModalStatus('');
            setModalOpen(true);
          }}
        >
          ✍️ {remoteMode ? '投稿' : '留言'}
        </button>
        <button
          className="wb-tb-btn"
          onClick={() => setPickerOpen(true)}
          title={remoteMode ? '投稿名片或贴纸' : '名片 / 贴纸 / 拍立得 / 投票'}
        >
          ＋ 贴一张
        </button>
        <button
          className={`wb-tb-btn wb-tb-doodle${drawMode ? ' active' : ''}`}
          onClick={() => {
            setDrawMode((d) => !d);
            setPen((p) => ({ ...p, eraser: false }));
          }}
          title={remoteMode ? '仅保存在当前浏览器，不会上传' : '在白板任意角落画画'}
        >
          🖌️ {remoteMode ? '本地涂鸦' : '涂鸦'}
        </button>
        <button
          className="wb-tb-btn wb-mobile-card-nav"
          type="button"
          aria-expanded={cardNavOpen}
          aria-controls="wb-mobile-card-drawer"
          onClick={() => setCardNavOpen(true)}
        >
          ▤ 卡片
        </button>
        {remoteMode && <span className="wb-review-badge">审核后展示</span>}
        <div className="wb-tb-spacer" />
        <span className="wb-zoom-pct">{Math.round(scale * 100)}%</span>
        <button className="wb-tb-btn" onClick={() => setScale((s) => clamp(s * 0.9, 0.2, 3))} title="缩小">
          −
        </button>
        <button className="wb-tb-btn" onClick={() => setScale((s) => clamp(s * 1.1, 0.2, 3))} title="放大">
          +
        </button>
        <button className="wb-tb-btn" onClick={fitAll} title="适应画布">
          ⊞
        </button>
      </div>

      <div className="wb-body">
        <div className="wb-left">
          <div className="wb-left-title">✦ 卡片列表</div>
          <div className="wb-layer-list">
            {cards.map((c) => (
              <button key={c.id} type="button" className="wb-layer-item" onClick={() => focusCard(c)}>
                <span className="wb-layer-dot" style={{ background: c.color || c.data?.color || '#F4D758' }} />
                <span className="wb-layer-name">{layerLabel(c)}</span>
                <span className="wb-layer-owner">
                  {c.owner === myToken ? '我' : c.kind === 'seed' ? 'Hresh赫什' : '访客'}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div
          className={`wb-canvas${drawMode ? ' drawing' : ''}`}
          ref={canvasRef}
          onPointerDown={(e) => (drawMode ? strokeStart(e) : startDrag(e, null))}
        >
          <div
            className="wb-transform"
            style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${scale})` }}
          >
            {cards.map((card) => (
              <CardView
                key={card.id}
                card={card}
                myToken={myToken}
                canEdit={canEditCard(card)}
                editing={editing && editing.id === card.id}
                editText={editing && editing.id === card.id ? editing.text : ''}
                onEditChange={(t) => setEditing((ed) => (ed ? { ...ed, text: t } : ed))}
                onSaveEdit={saveEdit}
                onCancelEdit={cancelEdit}
                onDelete={deleteCard}
                onPointerDown={(e, c) => startDrag(e, c)}
                onStartEdit={startEdit}
                onVote={onVote}
                onShowQr={setQrSrc}
                movedRef={movedRef}
                onBringFront={() => {
                  if (card.z < zRef.current - 1) {
                    setCards((prev) =>
                      prev.map((x) => (x.id === card.id ? { ...x, z: ++zRef.current } : x))
                    );
                  }
                }}
              />
            ))}
            <DoodleLayer strokes={strokes} current={curStroke} />
          </div>
        </div>
      </div>

      {cardNavOpen && (
        <div
          className="wb-card-drawer-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCardNavOpen(false);
          }}
        >
          <section ref={cardDrawerRef} id="wb-mobile-card-drawer" className="wb-card-drawer" aria-label="卡片导航" role="dialog" aria-modal="true" tabIndex={-1}>
            <div className="wb-card-drawer-head">
              <div>
                <span className="wb-card-drawer-kicker">工作台导航</span>
                <h2>卡片列表</h2>
              </div>
              <button className="wb-card-drawer-close" type="button" onClick={() => setCardNavOpen(false)} aria-label="关闭卡片列表">
                ×
              </button>
            </div>
            <div className="wb-card-drawer-list">
              {cards.map((card) => (
                <button key={card.id} type="button" className="wb-layer-item" onClick={() => chooseCardFromNavigator(card)}>
                  <span className="wb-layer-dot" style={{ background: card.color || card.data?.color || '#F4D758' }} />
                  <span className="wb-layer-name">{layerLabel(card)}</span>
                  <span className="wb-layer-owner">
                    {card.owner === myToken ? '我' : card.kind === 'seed' ? 'Hresh赫什' : '访客'}
                  </span>
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {drawMode && (
        <div className="wb-pen-bar">
          <span className="wb-pen-label">🖌️</span>
          {PEN_COLORS.map((c) => (
            <button
              key={c}
              className={`wb-color${pen.color === c && !pen.eraser ? ' active' : ''}`}
              style={{ background: c }}
              onClick={() => setPen((p) => ({ ...p, color: c, eraser: false }))}
              aria-label="画笔颜色"
            />
          ))}
          <span className="wb-pen-sep" />
          {PEN_WIDTHS.map((w) => (
            <button
              key={w}
              className={`wb-pen-width${pen.width === w && !pen.eraser ? ' active' : ''}`}
              onClick={() => setPen((p) => ({ ...p, width: w, eraser: false }))}
              aria-label="笔画粗细"
            >
              <span style={{ width: w + 2, height: w + 2 }} />
            </button>
          ))}
          <span className="wb-pen-sep" />
          <button
            className={`wb-pen-tool${pen.eraser ? ' active' : ''}`}
            onClick={() => setPen((p) => ({ ...p, eraser: !p.eraser }))}
            title="橡皮擦（只能擦自己的笔迹）"
          >
            🧽
          </button>
          <button className="wb-pen-tool" onClick={undoStroke} title="撤销我上一笔">
            ↩
          </button>
          <button className="wb-pen-done" onClick={() => setDrawMode(false)}>
            完成 ✓
          </button>
        </div>
      )}

      <MessageModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={addMessage}
        status={modalStatus}
        reviewMode={remoteMode}
      />
      <TemplatePicker
        open={pickerOpen}
        admin={admin}
        reviewMode={remoteMode}
        onClose={() => setPickerOpen(false)}
        onPick={openCreateModal}
      />
      <CardModal
        open={!!cardModal}
        mode={cardModal?.mode}
        tpl={cardModal?.tpl}
        card={cardModal?.card}
        onClose={() => setCardModal(null)}
        onSubmit={submitCardModal}
        reviewMode={remoteMode}
      />

      {qrSrc && (
        <div className="wb-modal-backdrop" onClick={() => setQrSrc(null)}>
          <div
            ref={qrRef}
            className="wb-modal wb-qr-modal"
            role="dialog"
            aria-modal="true"
            aria-label="微信二维码"
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="wb-modal-title">📮 来加个微信吧</div>
            <img className="wb-qr-img" src={qrSrc} alt="联系二维码" draggable={false} />
            <div className="wb-qr-tip">微信扫码或长按识别</div>
            <div className="wb-qr-note">⚠️ 添加时请一定备注来意，不然不通过哦～</div>
          </div>
        </div>
      )}

      {statusMsg && <div className="wb-toast">{statusMsg}</div>}
    </div>
  );
}

function layerLabel(c) {
  if (c.tpl === 'intro') return `🪪 ${c.data?.name || '名片'}`;
  if (c.tpl === 'sticker') return `${c.data?.emoji || '😆'} 贴纸`;
  if (c.tpl === 'polaroid') return `📸 ${c.data?.caption || '拍立得'}`;
  if (c.tpl === 'vote') return `🗳️ ${c.data?.question || '投票'}`;
  if (c.kind === 'seed') {
    const title = c.data?.title || c.data?.name;
    if (title) return title;
    const t = getTemplate(c.tpl);
    const text = String(c.data?.text || c.data?.body || c.data?.caption || '').replace(/\s+/g, ' ').trim();
    const excerpt = text.length > 16 ? `${text.slice(0, 16)}…` : text;
    return `${t.icon} ${t.name}${excerpt ? ` · ${excerpt}` : ''}`;
  }
  return c.name ? `💬 ${c.name}` : '💬 匿名';
}

function humanizeWriteError(error) {
  const message = String(error?.message || '');
  if (/429|rate|频繁/i.test(message)) return '操作太频繁，请稍后再试。';
  if (/queue|pending|review backlog/i.test(message)) return '待审核内容已满，投稿暂时关闭。';
  if (/rejected|invalid form|expired/i.test(message)) return '提交未通过安全检查，请重新填写后再试。';
  if (/disabled|关闭|503/i.test(message)) return '投稿通道暂时关闭，请稍后再来。';
  return '提交失败，请稍后再试。';
}

// 从 (cx, cy) 附近向外环形搜索一个不覆盖任何现有卡片的空位
function findSpot(cards, w, h, cx, cy) {
  const gap = 24;
  const hits = (x, y) =>
    cards.some(
      (c) =>
        !(
          x + w + gap <= c.x ||
          c.x + (c.w || 300) + gap <= x ||
          y + h + gap <= c.y ||
          c.y + (c.h || 200) + gap <= y
        )
    );
  if (!hits(cx - w / 2, cy - h / 2)) return { x: Math.round(cx - w / 2), y: Math.round(cy - h / 2) };
  const step = 70;
  for (let ring = 1; ring < 40; ring++) {
    const n = ring * 8;
    for (let i = 0; i < n; i++) {
      const angle = (i / n) * Math.PI * 2;
      const x = cx - w / 2 + Math.cos(angle) * ring * step * 1.5; // 横向扩散更快
      const y = cy - h / 2 + Math.sin(angle) * ring * step;
      if (!hits(x, y)) return { x: Math.round(x), y: Math.round(y) };
    }
  }
  return { x: Math.round(cx - w / 2), y: Math.round(cy - h / 2) };
}
