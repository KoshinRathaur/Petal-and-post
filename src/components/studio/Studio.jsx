// The bouquet studio (Phase 2).
//
// Data flow, in one breath: the arrangement lives in useHistory (so it can be
// undone). Every child gets the arrangement plus small functions that change
// it. Nothing else holds a copy, so the canvas, inspector and preview can
// never disagree.

import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Steps from './Steps.jsx';
import useHistory from './useHistory.js';
import StudioCanvas from './StudioCanvas.jsx';
import Palette from './Palette.jsx';
import Inspector from './Inspector.jsx';
import TemplateStrip from './TemplateStrip.jsx';
import PreviewDialog from './PreviewDialog.jsx';
import SavedDialog from './SavedDialog.jsx';
import { EyeIcon, FolderIcon, RedoIcon, ResetIcon, SaveIcon, UndoIcon } from './Icons.jsx';
import { EMPTY_ARRANGEMENT, deleteSaved, listSaved, loadDraft, saveBouquet, saveDraft, saveLetterDraft } from './storage.js';
import { arrangementFromStems, newId } from '../flowers/Bouquet.jsx';
import { GATHER } from '../flowers/BouquetScene.jsx';
import { getItemDef } from '../../data/catalog';
import { getTemplate } from '../../data/templates';
import { useAuth } from '../../auth/AuthProvider.jsx';
import { deleteFromCloud, listMyBouquets, saveToCloud } from '../../lib/cloudBouquets';
import { friendlyError } from '../../lib/supabase';
import './Studio.css';

const MAX_ITEMS = 40;
const rand = (lo, hi) => lo + Math.random() * (hi - lo);
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export default function Studio() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const startTemplate = getTemplate(params.get('template'));

  const history = useHistory(() =>
    startTemplate ? arrangementFromStems(startTemplate) : loadDraft() ?? EMPTY_ARRANGEMENT,
  );
  const arr = history.present;

  const [mode, setMode] = useState(startTemplate ? 'template' : 'free');
  const [templateId, setTemplateId] = useState(startTemplate?.id ?? null);
  const [selectedId, setSelectedId] = useState(null);
  const [panel, setPanel] = useState('add'); // which bottom panel shows on phones
  const [previewOpen, setPreviewOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const { user } = useAuth();
  const [saved, setSaved] = useState(() => listSaved());
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  const selected = arr.items.find((it) => it.id === selectedId) ?? null;

  /* ---------- small helpers ---------- */

  const notify = useCallback((text, action) => {
    clearTimeout(toastTimer.current);
    setToast({ text, action, id: Date.now() });
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }, []);

  const select = (id) => {
    setSelectedId(id);
    if (id) setPanel('edit');
  };

  const updateItem = (id, patch) =>
    history.set((a) => ({ ...a, items: a.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) }));

  const updateItemCoalesced = (key, id, patch) =>
    history.setCoalesced(`${key}-${id}`, (a) => ({ ...a, items: a.items.map((it) => (it.id === id ? { ...it, ...patch } : it)) }));

  /* ---------- actions ---------- */

  const addItem = (type, variant, at) => {
    if (arr.items.length >= MAX_ITEMS) {
      notify(`A bouquet can hold up to ${MAX_ITEMS} pieces. Remove one to add another.`);
      return;
    }
    const def = getItemDef(type);
    const centred = def.anchor === 'center';
    let scale = centred ? 1.1 : def.group === 'flowers' ? rand(1.5, 1.9) : 1.9;
    let x;
    let y;
    let rotation;

    if (centred) {
      x = at ? at.x : rand(160, 440);
      y = at ? at.y : rand(120, 230);
      rotation = rand(-15, 15);
    } else if (at && arr.paper !== 'none' && at.y < GATHER.y - 60) {
      // Dropped above the wrapping: lean the stem so it meets the others.
      const dx = at.x - GATHER.x;
      const dy = at.y - GATHER.y;
      scale = clamp(Math.hypot(dx, dy) / 138, 1.1, 2.3);
      rotation = (Math.atan2(dx, -dy) * 180) / Math.PI;
      const a = (rotation * Math.PI) / 180;
      x = at.x - 138 * scale * Math.sin(a);
      y = at.y + 138 * scale * Math.cos(a);
    } else if (at) {
      // Dropped elsewhere: stand it up with its head where you let go.
      x = at.x;
      y = at.y + 138 * scale;
      rotation = 0;
    } else {
      // Tapped: slot it into the bouquet at a random lean.
      x = GATHER.x + rand(-8, 8);
      y = GATHER.y;
      rotation = rand(-34, 34);
    }

    const item = { id: newId(), type, variant, x: Math.round(x), y: Math.round(y), rotation: Math.round(rotation), scale: +scale.toFixed(2) };
    history.set((a) => ({ ...a, items: [...a.items, item] }));
    select(item.id);
  };

  const removeItem = (id) => {
    history.set((a) => ({ ...a, items: a.items.filter((it) => it.id !== id) }));
    setSelectedId(null);
    setPanel('add');
  };

  const duplicateItem = (id) => {
    const src = arr.items.find((it) => it.id === id);
    if (!src || arr.items.length >= MAX_ITEMS) return;
    const copy = { ...src, id: newId(), x: src.x + 26, rotation: src.rotation + 8 };
    history.set((a) => ({ ...a, items: [...a.items, copy] }));
    setSelectedId(copy.id);
  };

  const moveLayer = (id, dir) =>
    history.set((a) => {
      const i = a.items.findIndex((it) => it.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= a.items.length) return a;
      const items = [...a.items];
      [items[i], items[j]] = [items[j], items[i]];
      return { ...a, items };
    });

  const loadTemplate = (t) => {
    history.set(arrangementFromStems(t));
    setTemplateId(t.id);
    setSelectedId(null);
    setPanel('add');
    notify(`“${t.title}” is on your table. Make it yours.`);
  };

  const reset = () => {
    if (!arr.items.length) return;
    history.set((a) => ({ ...EMPTY_ARRANGEMENT, paper: a.paper, ribbon: a.ribbon }));
    setSelectedId(null);
    setTemplateId(null);
    notify('Cleared.', { label: 'Undo', fn: history.undo });
  };

  // Signed in: saved bouquets live in your account. Signed out: in this browser.
  const refreshSaved = useCallback(async () => {
    if (!user) {
      setSaved(listSaved());
      return;
    }
    try {
      setSaved(await listMyBouquets());
    } catch (err) {
      notify(`Couldn't load your saved bouquets. ${friendlyError(err)}`);
    }
  }, [user, notify]);

  useEffect(() => {
    refreshSaved();
  }, [refreshSaved]);

  const save = async () => {
    if (!arr.items.length) {
      notify('Add at least one flower before saving.');
      return;
    }
    if (user) {
      setSaving(true);
      try {
        await saveToCloud(arr);
        await refreshSaved();
        setPreviewOpen(false);
        notify('Bouquet saved to your account.', { label: 'See saved', fn: () => setSavedOpen(true) });
      } catch (err) {
        notify(`Couldn't save. ${friendlyError(err)}`);
      } finally {
        setSaving(false);
      }
      return;
    }
    const entry = saveBouquet(arr);
    if (!entry) {
      notify('This browser would not let us save. Check that storage is allowed for this site.');
      return;
    }
    setSaved(listSaved());
    setPreviewOpen(false);
    notify('Saved on this device. Sign in to keep bouquets in your account.', { label: 'See saved', fn: () => setSavedOpen(true) });
  };

  const goWrite = () => {
    if (!arr.items.length) {
      notify('Add at least one flower first. The letter travels with a bouquet.');
      return;
    }
    saveDraft(arr); // make sure the letter page sees the latest version
    navigate('/create/letter');
  };

  const switchMode = (next) => {
    setMode(next);
    if (next === 'free' && params.has('template')) setParams({}, { replace: true });
  };

  /* ---------- autosave the work in progress ---------- */

  useEffect(() => {
    const t = setTimeout(() => saveDraft(arr), 400);
    return () => clearTimeout(t);
  }, [arr]);

  /* ---------- keyboard shortcuts ---------- */

  const latest = useRef({});
  latest.current = { arr, selected, history, removeItem, updateItemCoalesced, previewOpen, savedOpen };

  useEffect(() => {
    const onKey = (e) => {
      const L = latest.current;
      if (L.previewOpen || L.savedOpen) return;
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.target.isContentEditable) return;

      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) L.history.redo();
        else L.history.undo();
        return;
      }
      if (mod && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        L.history.redo();
        return;
      }

      const it = L.selected;
      if (!it) return;
      const step = e.shiftKey ? 20 : 5;
      const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
      if (moves[e.key]) {
        e.preventDefault();
        const [dx, dy] = moves[e.key];
        L.updateItemCoalesced('nudge', it.id, { x: it.x + dx, y: it.y + dy });
      } else if (e.key === '[' || e.key === ']') {
        L.updateItemCoalesced('rotate', it.id, { rotation: Math.max(-180, Math.min(180, it.rotation + (e.key === ']' ? 5 : -5))) });
      } else if (e.key === '-' || e.key === '=' || e.key === '+') {
        const next = clamp(it.scale + (e.key === '-' ? -0.05 : 0.05), 0.5, 2.8);
        L.updateItemCoalesced('scale', it.id, { scale: +next.toFixed(2) });
      } else if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault();
        L.removeItem(it.id);
      } else if (e.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // If an undo removes the selected item, drop the selection.
  useEffect(() => {
    if (selectedId && !selected) setSelectedId(null);
  }, [selectedId, selected]);

  /* ---------- layout ---------- */

  return (
    <div className="studio container" data-panel={panel}>
      <Steps />
      <header className="studio__head">
        <h1>The studio</h1>
        <div className="segmented" role="radiogroup" aria-label="How to start">
          <button role="radio" aria-checked={mode === 'free'} onClick={() => switchMode('free')}>
            Arrange freely
          </button>
          <button role="radio" aria-checked={mode === 'template'} onClick={() => switchMode('template')}>
            Start from a template
          </button>
        </div>
      </header>

      <div className="toolbar" role="toolbar" aria-label="Bouquet actions">
        <div className="toolbar__group">
          <button className="tool" onClick={history.undo} disabled={!history.canUndo} aria-label="Undo">
            <UndoIcon /> <span>Undo</span>
          </button>
          <button className="tool" onClick={history.redo} disabled={!history.canRedo} aria-label="Redo">
            <RedoIcon /> <span>Redo</span>
          </button>
          <button className="tool" onClick={reset} disabled={!arr.items.length} aria-label="Clear the arrangement">
            <ResetIcon /> <span>Clear</span>
          </button>
        </div>
        <div className="toolbar__group">
          <button className="tool" onClick={() => setSavedOpen(true)} aria-label={`Saved bouquets (${saved.length})`}>
            <FolderIcon /> <span>Saved ({saved.length})</span>
          </button>
          <button className="tool" onClick={() => setPreviewOpen(true)} disabled={!arr.items.length} aria-label="Preview">
            <EyeIcon /> <span>Preview</span>
          </button>
          <button className="tool" onClick={save} disabled={saving} aria-label="Save bouquet">
            <SaveIcon /> <span>Save</span>
          </button>
          <button className="btn btn--primary tool--save" onClick={goWrite}>
            <span className="tool__long">Next: write the letter</span>
            <span className="tool__short">Next</span>
          </button>
        </div>
      </div>

      <div className="studio__body">
        <aside className="studio__left" aria-label="Flowers and wrapping">
          <Palette
            arrangement={arr}
            onAdd={(type, variant) => addItem(type, variant)}
            onPaper={(paper) => history.set((a) => ({ ...a, paper }))}
            onRibbon={(patch) => history.set((a) => ({ ...a, ribbon: { ...a.ribbon, ...patch } }))}
          />
        </aside>

        <section className={`studio__centre ${mode === 'template' ? 'has-templates' : ''}`} aria-label="Arrangement">
          {mode === 'template' && <TemplateStrip activeId={templateId} onPick={loadTemplate} />}
          <StudioCanvas
            arrangement={arr}
            selectedId={selectedId}
            onSelect={select}
            transient={history.transient}
            checkpoint={history.checkpoint}
            onDropItem={addItem}
            onEmptyTemplate={mode === 'free' ? () => switchMode('template') : null}
          />
        </section>

        <aside className="studio__right" aria-label="Details">
          <Inspector
            item={selected}
            items={arr.items}
            onChange={(patch) => updateItem(selected.id, patch)}
            onChangeCoalesced={(key, patch) => updateItemCoalesced(key, selected.id, patch)}
            onLayer={(dir) => moveLayer(selected.id, dir)}
            onDuplicate={() => duplicateItem(selected.id)}
            onRemove={() => removeItem(selected.id)}
            onDone={() => {
              setSelectedId(null);
              setPanel('add');
            }}
            onPick={(id) => select(id)}
          />
        </aside>
      </div>

      {/* phones: switch between adding and editing */}
      <div className="studio__switch" role="tablist" aria-label="Panel">
        <button role="tab" aria-selected={panel === 'add'} onClick={() => setPanel('add')}>
          Add
        </button>
        <button role="tab" aria-selected={panel === 'edit'} onClick={() => setPanel('edit')}>
          {selected ? 'Edit flower' : 'Meanings'}
        </button>
      </div>

      <div className="toast-region" aria-live="polite">
        {toast && (
          <div className="toast" key={toast.id}>
            <span>{toast.text}</span>
            {toast.action && (
              <button
                onClick={() => {
                  toast.action.fn();
                  setToast(null);
                }}
              >
                {toast.action.label}
              </button>
            )}
          </div>
        )}
      </div>

      <PreviewDialog open={previewOpen} onClose={() => setPreviewOpen(false)} arrangement={arr} onSave={save} />
      <SavedDialog
        open={savedOpen}
        onClose={() => setSavedOpen(false)}
        saved={saved}
        inAccount={Boolean(user)}
        onOpen={(entry) => {
          history.set(entry.arrangement);
          if (entry.letter) saveLetterDraft(entry.letter);
          setSelectedId(null);
          setSavedOpen(false);
          notify('Saved bouquet opened.');
        }}
        onDelete={async (id) => {
          if (user) {
            try {
              await deleteFromCloud(id);
            } catch (err) {
              notify(`Couldn't delete. ${friendlyError(err)}`);
            }
          } else {
            deleteSaved(id);
          }
          refreshSaved();
        }}
      />
    </div>
  );
}
