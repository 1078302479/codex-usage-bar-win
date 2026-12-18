// Self-contained functions: serialized into the existing renderer module.
// Credit details use the client's own read-only query hook and account context.
export function nativeWindowData(usage, observedAt, now) {
  const raw = usage?.rate_limit;
  const windows = [raw?.primary_window, raw?.secondary_window].filter(Boolean);
  const invalid = () => ({ label: '--', remaining: null, resetsAt: null, expired: false });
  const normalize = (value, fallback) => {
    if (!value) return { ...invalid(), label: fallback };
    const seconds = value.limit_window_seconds;
    const label = Number.isInteger(seconds) && seconds > 0
      ? seconds === 604800 ? '周' : seconds % 86400 === 0 ? `${seconds / 86400}d`
        : seconds % 3600 === 0 ? `${seconds / 3600}h` : `${Math.round(seconds / 60)}m` : fallback;
    const used = value.used_percent;
    const remaining = typeof used === 'number' && Number.isFinite(used) && used >= 0 && used <= 100
      ? Math.floor(100 - used) : null;
    // Native wham data reset_at is an epoch timestamp in seconds, not a duration.
    const reset = value.reset_at;
    const resetsAt = typeof reset === 'number' && Number.isFinite(reset) && reset > 0 && reset <= 253402300799
      ? reset * 1000 : null;
    return { label, remaining, resetsAt, expired: resetsAt !== null && resetsAt <= now };
  };
  // Preserve native primary/secondary semantics for nonstandard server windows.
  // Weekly-only plans must not accidentally put weekly quota in the short row.
  const weeklyOnly = windows.length === 1 && windows[0].limit_window_seconds === 604800;
  return {
    windows: weeklyOnly ? [normalize(null, '短期'), normalize(windows[0], '周')]
      : [normalize(raw?.primary_window, '短期'), normalize(raw?.secondary_window, '长期')],
    stale: !Number.isFinite(observedAt) || now - observedAt > 300000,
    available: Boolean(raw),
  };
}

export function createSidebarQuota(React, jsx, Popover, model, loadResetCreditsHook = null, ResetCreditView = null, display = null, pin = null) {
  const h = jsx.jsx;
  const showShort = display?.showShort !== false;
  const showWeekly = display?.showWeekly !== false;
  const hasQuota = showShort || showWeekly;
  const showResetTimes = hasQuota && display?.showResetTimes !== false;
  const showCredits = display?.showResetCredits !== false && Boolean(ResetCreditView);
  if (!hasQuota && !showCredits) return function HiddenUsageBar() { return null; };
  function pinFrameName(surface, event) {
    const bounds = surface.getBoundingClientRect();
    const panel = event.currentTarget.closest('[data-usagebar-quota-panel]');
    const lastRow = panel.querySelector('[data-usagebar-last-quota]');
    const padding = parseFloat(getComputedStyle(panel).paddingBottom) || 0;
    const height = lastRow.getBoundingClientRect().bottom - panel.getBoundingClientRect().top + padding;
    // Screen coordinates include the WebContentsView inset. The offsets and
    // size are CSS pixels, which the main process converts using the page zoom.
    const geometry = [
      event.detail ? event.screenX : window.screenX,
      event.detail ? event.screenY : window.screenY,
      bounds.left - (event.detail ? event.clientX : 0),
      bounds.top - (event.detail ? event.clientY : 0),
      Math.max(1, Math.min(480, bounds.width)),
      Math.max(1, Math.min(400, height)),
    ];
    return `${pin.name}:${geometry.map(value => value.toFixed(2)).join(':')}`;
  }
  function locateResetHeading(title) {
    const labels = new Set([title, '使用限额重置', 'Usage limit resets'].filter(Boolean));
    let attempts = 0;
    const timer = setInterval(() => {
      const heading = [...document.querySelectorAll('span[tabindex="-1"]')].find(element =>
        labels.has(element.textContent?.trim()) && element.getClientRects().length > 0);
      if (heading || ++attempts >= 50) clearInterval(timer);
      if (heading) {
        heading.scrollIntoView({ block: 'center' });
        heading.focus({ preventScroll: true });
      }
    }, 100);
  }
  const creditProps = (usage, now) => ({
    summaryCount: usage?.rate_limit_reset_credits?.available_count, now, expandCards: display?.expandCards !== false,
  });
  const makeCreditsQuery = () => showCredits && loadResetCreditsHook ? React.lazy(async () => {
    try {
      const useCredits = await loadResetCreditsHook();
      if (typeof useCredits !== 'function') throw new Error('Reset-credit query unavailable');
      return { default: function NativeResetCredits({ usage, now, onRetry, onUseReset }) {
        const query = useCredits();
        const { data, fetchStatus, isEnabled, isFetchedAfterMount, isError, isPlaceholderData, refetch } = query;
        React.useEffect(() => {
          if (data && !isFetchedAfterMount && !isError && isEnabled !== false && fetchStatus === 'idle')
            void refetch?.({ cancelRefetch: false });
        }, [data, isFetchedAfterMount, isError, isEnabled, fetchStatus, refetch]);
        const ready = isFetchedAfterMount === true && !isPlaceholderData && !isError;
        const status = query.error?.status ?? query.error?.statusCode ?? query.error?.response?.status;
        const paused = fetchStatus === 'paused';
        const failed = paused || (isError && fetchStatus !== 'fetching');
        return h(ResetCreditView, { ...creditProps(usage, now), response: ready ? data : null,
          loading: !ready && !failed, failed: Boolean(failed), failureReason: paused ? 'paused' : 'query',
          errorStatus: Number.isInteger(status) && status >= 400 && status <= 599 ? status : null,
          onRetry: refetch ? () => void refetch({ cancelRefetch: false }) : onRetry, onUseReset });
      } };
    } catch (error) {
      const failureReason = error?.message === 'reset-credit-runtime-dependency' ? 'runtime-dependency' : 'module-load';
      return { default: function UnavailableResetCredits({ usage, now, onRetry, onUseReset }) {
        return h(ResetCreditView, { ...creditProps(usage, now), response: null, failed: true, failureReason, onRetry, onUseReset });
      } };
    }
  }) : null;
  const initialCreditsQuery = makeCreditsQuery();
  return function UsageBarSidebar({ usage, footer = false, onManageUsage, resetHeading }) {
    const [now, setNow] = React.useState(() => Date.now());
    const [open, setOpen] = React.useState(false);
    const [pinned, setPinned] = React.useState(null);
    const [pinError, setPinError] = React.useState(null);
    const [update, setUpdate] = React.useState('');
    React.useEffect(() => {
      if (!open || !pin || pinned) return;
      const receive = event => setUpdate(typeof event.detail === 'string' ? event.detail : '');
      window.addEventListener('usagebar-update', receive);
      window.open('about:blank', 'usagebar-check');
      return () => window.removeEventListener('usagebar-update', receive);
    }, [open, pinned]);
    const pinWindow = React.useRef(null);
    const clearPin = popup => {
      if (pinWindow.current !== popup) return;
      pinWindow.current = null;
      setPinned(null);
      setOpen(false);
    };
    React.useEffect(() => () => {
      const popup = pinWindow.current;
      pinWindow.current = null;
      popup?.close();
    }, []);
    React.useEffect(() => {
      if (pinned) return () => pinned.popup.close();
    }, [pinned]);
    const togglePin = async event => {
      event.stopPropagation();
      if (pinWindow.current && !pinWindow.current.closed) {
        const popup = pinWindow.current;
        clearPin(popup);
        if (!pinned) popup.close();
        return;
      }
      setPinError(null);
      let popup;
      let opening = false;
      let phase = '无法创建置顶小窗';
      try {
        const surface = event.currentTarget.closest('[role="dialog"]')
          ?? event.currentTarget.closest('[data-usagebar-quota-panel]');
        const color = getComputedStyle(surface).backgroundColor;
        popup = window.open('about:blank', pinFrameName(surface, event), 'popup=yes');
        if (!popup || popup.closed) throw new Error('Unable to open the quota window');
        pinWindow.current = popup;
        opening = true;
        phase = '无法初始化置顶小窗';
        popup.addEventListener('pagehide', () => clearPin(popup), { once: true });
        if (!popup.document.body) {
          await new Promise((resolve, reject) => {
            const deadline = setTimeout(() => reject(new Error('Quota window document did not load')), 3000);
            popup.addEventListener('DOMContentLoaded', () => {
              clearTimeout(deadline);
              resolve();
            }, { once: true });
          });
        }
        if (pinWindow.current !== popup || popup.closed) return;
        const child = popup.document;
        child.title = 'Codex 剩余额度';
        for (const attribute of document.documentElement.attributes) {
          if (attribute.name === 'class' || attribute.name === 'style' || attribute.name.startsWith('data-'))
            child.documentElement.setAttribute(attribute.name, attribute.value);
        }
        for (const sheet of document.querySelectorAll('link[rel="stylesheet"],style')) {
          const copy = child.importNode(sheet, true);
          if (sheet.tagName === 'LINK') copy.href = sheet.href;
          child.head.append(copy);
        }
        child.body.className = 'text-default';
        Object.assign(child.body.style, {
          margin: '0', minHeight: '100vh', overflow: 'auto',
          fontFamily: getComputedStyle(document.body).fontFamily,
          background: color && color !== 'rgba(0, 0, 0, 0)' ? color : 'var(--color-surface-primary, Canvas)',
        });
        phase = '无法加载置顶内容';
        const portal = await pin.portal();
        if (pinWindow.current !== popup || popup.closed) return;
        if (typeof portal !== 'function') throw new Error('Unable to load the quota panel');
        setOpen(false);
        setPinned({ popup, portal, container: child.body });
      } catch {
        if (opening && pinWindow.current !== popup) return;
        if (opening) pinWindow.current = null;
        popup?.close();
        setPinned(null);
        setOpen(true);
        setPinError(phase);
      }
    };
    const onUseReset = typeof onManageUsage === 'function' ? () => {
      setOpen(false);
      onManageUsage();
      locateResetHeading(resetHeading);
    } : undefined;
    const [, setRetryGeneration] = React.useState(0);
    const creditComponent = React.useRef(initialCreditsQuery);
    const CreditsQuery = creditComponent.current;
    const retryCredits = () => {
      creditComponent.current = makeCreditsQuery();
      setRetryGeneration(value => value + 1);
    };
    const seen = React.useRef({ usage, at: Date.now() });
    // Treat a changed native snapshot as newly observed, not a verified network read.
    if (seen.current.usage !== usage) seen.current = { usage, at: Date.now() };
    React.useEffect(() => {
      const timer = setInterval(() => {
        if (pinWindow.current?.closed) clearPin(pinWindow.current);
        setNow(Date.now());
      }, 1000);
      return () => clearInterval(timer);
    }, []);
    const data = model(usage, seen.current.at, now);
    const windows = data.windows.map((window, index) => ({ ...window, index }))
      .filter(window => window.index === 0 ? showShort : showWeekly);
    const text = window => window.remaining === null || window.expired ? '--'
      : `${window.remaining}%${data.stale ? '*' : ''}`;
    const tone = (window, index) => window.remaining !== null && window.remaining <= 5 ? 'rgb(201 69 69)'
      : window.remaining !== null && window.remaining <= 20 ? 'rgb(175 119 17)'
        : index === 0 ? 'light-dark(rgb(6 150 126),rgb(73 216 188))' : 'light-dark(rgb(50 95 237),rgb(138 170 255))';
    const resetParts = window => {
      if (window.expired) return ['已到重置时间，等待客户端更新'];
      if (!window.resetsAt) return ['重置时间未知'];
      const date = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai',
        month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(window.resetsAt);
      const minutes = Math.max(0, Math.ceil((window.resetsAt - now) / 60000));
      const remaining = minutes >= 1440 ? `${Math.floor(minutes / 1440)}天${Math.floor(minutes % 1440 / 60)}小时`
        : `${Math.floor(minutes / 60)}小时${minutes % 60}分`;
      return [`重置于 ${date}`, `还剩${remaining}`];
    };
    const details = h('div', { 'data-usagebar-quota-panel': '', className: 'text-sm text-default text-start',
      style: { padding: '17px 21px 20px', boxSizing: 'border-box', width: '100%' },
      children: [h('div', { key: 'heading', className: 'mb-4 flex items-center justify-between gap-3',
        style: pinned ? { appRegion: 'drag', cursor: 'move' } : undefined, children: [
        h('span', { key: 'title', id: 'usagebar-quota-heading', style: { fontSize: 16, fontWeight: 600 }, children: hasQuota ? '剩余额度' : '额度重置' }),
        h('div', { key: 'actions', className: 'flex items-center gap-2', children: [
          showResetTimes || (!pinned && showCredits) ? h('span', { key: 'zone', className: 'text-xs text-secondary', children: '北京时间' }) : null,
          pin && hasQuota ? h('button', { key: 'pin', type: 'button', title: pinned ? '取消置顶并关闭' : '置顶额度弹框',
            'aria-label': pinned ? '取消置顶并关闭' : '置顶额度弹框', 'aria-pressed': Boolean(pinned),
            className: 'shrink-0 rounded-lg p-1 text-secondary hover:bg-surface-secondary',
            style: { appRegion: 'no-drag', cursor: 'pointer', padding: 7, color: pinned ? tone({}, 1) : undefined }, onClick: togglePin,
            children: h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: pinned ? 'currentColor' : 'none',
              stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
              children: h('path', { d: 'M16 9V4l1-1H7l1 1v5l-3 3v2h14v-2l-3-3ZM12 14v7' }) }) }) : null,
        ] }),
      ] }),
        pinError ? h('p', { key: 'pin-error', className: 'mb-3 text-xs text-secondary', role: 'status',
          children: `${pinError}，请重试。` }) : null,
        ...windows.map((window, index) => h('div', { key: window.index,
          'data-usagebar-last-quota': index === windows.length - 1 ? '' : undefined,
          className: pinned && index === windows.length - 1 ? undefined : 'mb-4', children: [
          h('div', { key: 'row', className: 'mb-1.5 flex items-center justify-between gap-3', children: [
            h('span', { key: 'label', style: { fontWeight: 550 }, children: [
              h('i', { key: 'dot', style: { display: 'inline-block', width: 8, height: 8, marginRight: 8, borderRadius: 3, background: tone(window, window.index) } }),
              (window.label === '5h' ? '5 小时' : window.label === '周' ? '每周' : window.label) + '额度'] }),
            h('span', { key: 'remaining', style: { fontSize: 23, lineHeight: 1.2, fontWeight: 650 }, className: 'font-medium tabular-nums', children: text(window) }),
          ] }),
          window.remaining !== null && !window.expired ? h('div', { key: 'track', className: 'bg-surface-secondary',
            style: { height: 10, margin: '8px 0', borderRadius: 3, overflow: 'hidden',
              maskImage: 'repeating-linear-gradient(90deg, black 0 calc(4% - 2px), transparent calc(4% - 2px) 4%)' }, children:
            h('div', { className: 'h-full bg-text', style: { background: tone(window, window.index), width: `${window.remaining}%` } }) }) : null,
          showResetTimes ? h('div', { key: 'reset', className: 'flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-secondary leading-relaxed',
            children: resetParts(window).map((part, index) => h('span', { key: index, style: { whiteSpace: 'nowrap' }, children: part })) }) : null,
        ] })),
        !pinned && CreditsQuery ? h(React.Suspense, { key: 'credits', fallback: h(ResetCreditView, { ...creditProps(usage, now), response: null, loading: true, onUseReset }),
          children: h(CreditsQuery, { key: usage?.account_id ?? usage?.user_id ?? 'current', usage, now, onRetry: retryCredits, onUseReset }) })
          : !pinned && showCredits ? h(ResetCreditView, { key: 'credits', ...creditProps(usage, now), response: null, onUseReset }) : null,
        !pinned && update ? h('button', { key: 'update', type: 'button',
          className: 'flex items-center justify-between rounded-lg bg-surface-secondary',
          style: { width: '100%', padding: '10px 12px', marginTop: 12, fontSize: 13, color: tone({}, 1) },
          onClick: () => { window.open('about:blank', 'usagebar-show'); setOpen(false); },
          children: ['发现新版本 v' + update, h('span', { key: 'go', children: '查看并更新 ›' })] }) : null,
        !pinned && hasQuota && (!data.available || data.stale) ? h('div', { key: 'footer', className: 'border-t border-default pt-2 text-xs text-secondary',
          children: !data.available ? '客户端尚未提供额度数据' : '数据超过5分钟未更新 · * 标记旧值' }) : null,
      ] });
    const trigger = h('button', { type: 'button', 'data-usagebar-sidebar': '1',
      'aria-label': hasQuota ? `Codex 剩余额度：${windows.map(w => `${w.label} ${text(w)}`).join('，')}。悬停查看详情` : 'Codex 重置卡，悬停查看详情',
        style: { display: 'flex', flexDirection: 'column', alignItems: footer ? 'stretch' : 'center', gap: footer ? 1 : 7,
          width: footer ? 'max-content' : 44, whiteSpace: 'nowrap',
          padding: footer ? '2px 5px' : '7px 2px', border: 0, borderRadius: 10, background: 'var(--color-surface-hover, #9099a310)',
          cursor: 'default', lineHeight: 1.2, fontFamily: 'inherit', fontVariantNumeric: 'tabular-nums', flexShrink: 0 },
        children: hasQuota ? windows.map(window => h('span', { key: window.index, style: { display: 'flex', flexDirection: footer ? 'row' : 'column',
            justifyContent: 'space-between', alignItems: 'center', gap: footer ? 5 : 2 }, children: [
          h('span', { key: 'label', style: { fontSize: 9, color: 'var(--color-text-secondary, #888)' }, children: window.label }),
          h('span', { key: 'value', style: { fontSize: 12, fontWeight: 600, color: tone(window, window.index) }, children: text(window) }),
        ] })) : h('span', { style: { fontSize: 9, color: 'var(--color-text-secondary, #888)' }, children: '重置卡' }),
      });
    // Match the existing rail menu's surface, width, spacing and theme. The
    // native hover implementation handles pointer travel and keyboard dismissal.
    const menu = h(Popover, { triggerButton: trigger, open: !pinned && open, disabled: Boolean(pinned),
      onOpenChange: value => { if (!pinWindow.current) setOpen(value); }, openOnHover: true, modal: false,
      align: footer ? 'start' : 'end', side: footer ? 'top' : 'right', contentWidth: 'menuReadout', size: 'compact', surface: 'menu',
      contentStyle: { width: 350, padding: 0, borderRadius: 19, overflowY: 'auto', maxHeight: 'calc(100vh - 24px)', maxWidth: 'min(400px, calc(100vw - 88px), var(--radix-dropdown-menu-content-available-width, 400px))' },
      contentRole: 'dialog', contentAriaLabelledBy: 'usagebar-quota-heading',
      onOpenAutoFocus: event => event.preventDefault(),
      children: details,
    });
    return pin && hasQuota ? h(React.Fragment, { children: [menu, pinned?.portal(details, pinned.container)] }) : menu;
  };
}
