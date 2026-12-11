/*
 * Ninja Pane — a Dynamics 365 / model-driven app helper that runs as a bookmarklet (no extension needed).
 * https://thepowerappsninja.com/dynamics-365-ninja-pane/
 *
 * Runs inside the Dynamics 365 tab, with the signed-in user's own permissions. It only reads data the
 * user can already see; "Unlock fields" changes the form on screen only, saving still follows security.
 * Build: node bookmarklet/build.mjs  ->  bookmarklet/dist/ninja-pane.bookmarklet.txt
 */
(function () {
  'use strict';
  var ID = '__ninja_pane';
  var BRAND = '#742774';

  // ---------- find Xrm (Unified Interface: top window; legacy web client: content iframe) ----------
  function findXrm() {
    var wins = [window];
    try { for (var i = 0; i < window.frames.length; i++) wins.push(window.frames[i]); } catch (e) { /* cross-origin frame */ }
    for (var j = 0; j < wins.length; j++) {
      try { if (wins[j].Xrm && wins[j].Xrm.Utility) return wins[j].Xrm; } catch (e) { /* ignore */ }
    }
    return null;
  }
  var Xrm = findXrm();
  if (!Xrm) {
    alert('Ninja Pane: open a Dynamics 365 / model-driven app page first (no Xrm object found on this page).');
    return;
  }
  var old = document.getElementById(ID);
  if (old) { old.remove(); return; } // click again to close

  var gc = Xrm.Utility.getGlobalContext();
  var clientUrl = gc.getClientUrl();
  var api = clientUrl + '/api/data/v9.2/';
  function form() {
    try { return Xrm.Page && Xrm.Page.data && Xrm.Page.data.entity ? Xrm.Page : null; } catch (e) { return null; }
  }
  function entityName() {
    var f = form();
    if (f) return f.data.entity.getEntityName();
    try { var pc = Xrm.Utility.getPageContext().input; return pc.entityName || ''; } catch (e) { return ''; }
  }
  function recordId() {
    var f = form();
    return f ? (f.data.entity.getId() || '').replace(/[{}]/g, '').toLowerCase() : '';
  }

  // ---------- tiny DOM helpers (styles via CSSOM so a strict style CSP cannot block them) ----------
  function el(tag, styles, text) {
    var e = document.createElement(tag);
    if (styles) for (var k in styles) e.style[k] = styles[k];
    if (text != null) e.textContent = String(text);
    return e;
  }
  function copy(text, what) {
    var done = function () { toast((what || 'Value') + ' copied'); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var t = el('textarea', { position: 'fixed', top: '-1000px' });
    t.value = text; document.body.appendChild(t); t.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    t.remove();
  }
  var toastTimer;
  function toast(msg) {
    status.textContent = msg;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { status.textContent = ''; }, 2500);
  }
  function getJson(url) {
    return fetch(url, { credentials: 'include', headers: { Accept: 'application/json', 'OData-MaxVersion': '4.0', 'OData-Version': '4.0', Prefer: 'odata.include-annotations="*"' } })
      .then(function (r) {
        if (!r.ok) return r.text().then(function (t) { throw new Error(r.status + ' ' + t.slice(0, 200)); });
        return r.json();
      });
  }
  function label(lbl) {
    try { return (lbl && lbl.UserLocalizedLabel && lbl.UserLocalizedLabel.Label) || ''; } catch (e) { return ''; }
  }

  // ---------- panel ----------
  var panel = el('div', { position: 'fixed', top: '64px', right: '16px', width: '420px', maxWidth: 'calc(100vw - 32px)', maxHeight: 'calc(100vh - 80px)',
    display: 'flex', flexDirection: 'column', background: '#fff', color: '#1d1220', border: '1px solid #e6dce9', borderRadius: '14px',
    boxShadow: '0 12px 40px rgba(29,18,32,.25)', zIndex: '2147483646', font: '13px/1.45 "Segoe UI",system-ui,sans-serif', overflow: 'hidden' });
  panel.id = ID;
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', 'Ninja Pane');

  var head = el('div', { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', background: BRAND, color: '#fff', cursor: 'move' });
  head.appendChild(el('strong', { fontSize: '14px' }, 'Ninja Pane'));
  var sub = el('span', { opacity: '.85', fontSize: '12px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: '1' });
  head.appendChild(sub);
  var close = el('button', { background: 'transparent', border: '0', color: '#fff', fontSize: '18px', cursor: 'pointer', lineHeight: '1' }, '×');
  close.title = 'Close';
  close.onclick = function () { panel.remove(); };
  head.appendChild(close);
  panel.appendChild(head);

  var btns = el('div', { display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '6px', padding: '10px 12px', borderBottom: '1px solid #e6dce9' });
  panel.appendChild(btns);
  var status = el('div', { padding: '0 12px', minHeight: '18px', color: BRAND, fontSize: '12px' });
  panel.appendChild(status);
  var out = el('div', { overflow: 'auto', padding: '4px 12px 12px', flex: '1' });
  panel.appendChild(out);

  function button(text, title, fn) {
    var b = el('button', { padding: '7px 8px', border: '1px solid #e6dce9', borderRadius: '9px', background: '#faf7fb', color: '#1d1220',
      cursor: 'pointer', textAlign: 'left', font: 'inherit' }, text);
    b.title = title;
    b.onclick = function () {
      try { fn(b); } catch (e) { show('Error', [[String(e && e.message || e)]], ['Message']); }
    };
    btns.appendChild(b);
    return b;
  }

  // Renders a searchable table (all text, escaped by textContent) with copy as CSV.
  function show(title, rows, cols, copyCol) {
    copyCol = copyCol || 0;
    out.textContent = '';
    var bar = el('div', { display: 'flex', gap: '6px', alignItems: 'center', margin: '6px 0' });
    bar.appendChild(el('strong', { flex: '1' }, title + ' (' + rows.length + ')'));
    var csvBtn = el('button', { padding: '4px 8px', border: '1px solid #e6dce9', borderRadius: '8px', background: '#fff', cursor: 'pointer', font: 'inherit' }, 'Copy CSV');
    csvBtn.onclick = function () {
      var esc = function (v) { v = String(v == null ? '' : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
      copy([cols].concat(rows).map(function (r) { return r.map(esc).join(','); }).join('\n'), 'Table');
    };
    bar.appendChild(csvBtn);
    out.appendChild(bar);
    var search = el('input', { width: '100%', boxSizing: 'border-box', padding: '6px 8px', border: '1px solid #e6dce9', borderRadius: '8px', margin: '0 0 6px', font: 'inherit' });
    search.placeholder = 'Search…';
    out.appendChild(search);
    var table = el('table', { width: '100%', borderCollapse: 'collapse', fontSize: '12px' });
    var thead = el('tr');
    cols.forEach(function (c) { thead.appendChild(el('th', { textAlign: 'left', borderBottom: '2px solid ' + BRAND, padding: '4px', position: 'sticky', top: '0', background: '#fff' }, c)); });
    table.appendChild(thead);
    var trs = rows.map(function (r) {
      var tr = el('tr');
      r.forEach(function (v, i) {
        var td = el('td', { borderBottom: '1px solid #eee', padding: '4px', verticalAlign: 'top', wordBreak: 'break-word', cursor: i === copyCol ? 'copy' : 'auto' }, v == null ? '' : v);
        if (i === copyCol) { td.title = 'Click to copy'; td.onclick = function () { copy(String(v), String(v).slice(0, 40)); }; }
        tr.appendChild(td);
      });
      tr._text = r.join(' ').toLowerCase();
      table.appendChild(tr);
      return tr;
    });
    out.appendChild(table);
    search.oninput = function () {
      var q = search.value.toLowerCase();
      trs.forEach(function (tr) { tr.style.display = !q || tr._text.indexOf(q) >= 0 ? '' : 'none'; });
    };
    search.focus();
  }

  function need(f) {
    if (!f) { toast('Open a record form first'); return false; }
    return true;
  }
  function fmt(v) {
    if (v == null) return '';
    if (Array.isArray(v)) return v.map(function (x) { return x && x.name ? x.name + ' (' + x.entityType + ': ' + String(x.id).replace(/[{}]/g, '') + ')' : String(x); }).join('; ');
    if (v instanceof Date) return v.toISOString();
    return String(v);
  }

  // ---------- actions ----------
  var namesOn = false;
  var saved = {};
  button('Logical names', 'Show the logical name of every field, section and tab on the form (click again to restore)', function (b) {
    var f = form();
    if (!need(f)) return;
    namesOn = !namesOn;
    f.ui.controls.forEach(function (c) {
      try {
        var name = c.getName();
        if (namesOn) {
          if (!(name in saved)) saved[name] = c.getLabel();
          var attr = c.getAttribute ? c.getAttribute() : null;
          c.setLabel(attr ? attr.getName() : name);
        } else if (name in saved) {
          c.setLabel(saved[name]);
        }
      } catch (e) { /* some controls have no label */ }
    });
    f.ui.tabs.forEach(function (t) {
      var key = 'tab:' + t.getName();
      if (namesOn) { if (!(key in saved)) saved[key] = t.getLabel(); t.setLabel(t.getName()); } else if (key in saved) t.setLabel(saved[key]);
      t.sections.forEach(function (s) {
        var sk = 'sec:' + s.getName();
        try {
          if (namesOn) { if (!(sk in saved)) saved[sk] = s.getLabel(); s.setLabel(s.getName()); } else if (sk in saved) s.setLabel(saved[sk]);
        } catch (e) { /* ignore */ }
      });
    });
    b.textContent = namesOn ? 'Display names' : 'Logical names';
    toast(namesOn ? 'Showing logical names' : 'Labels restored');
  });

  button('Form fields', 'Every field on this form: logical name, label, type, value, required level', function () {
    var f = form();
    if (!need(f)) return;
    var rows = f.data.entity.attributes.get().map(function (a) {
      var ctrl = a.controls.get(0);
      var lbl = saved[ctrl && ctrl.getName()] || (ctrl ? ctrl.getLabel() : '');
      var t = a.getAttributeType();
      var val = a.getValue();
      if ((t === 'optionset' || t === 'multioptionset') && a.getText) val = fmt(a.getText()) + (val != null ? ' = ' + fmt(val) : '');
      return [a.getName(), lbl, t, fmt(val), a.getRequiredLevel()];
    }).sort(function (x, y) { return x[0] < y[0] ? -1 : 1; });
    show('Form fields', rows, ['Logical name', 'Label', 'Type', 'Value', 'Required']);
  });

  button('Table columns', 'All columns of this table from metadata (not only the ones on the form): schema name, type, custom or not', function () {
    var en = entityName();
    if (!en) { toast('No table on this page'); return; }
    toast('Loading columns of ' + en + '…');
    getJson(api + "EntityDefinitions(LogicalName='" + encodeURIComponent(en) + "')/Attributes?$select=LogicalName,SchemaName,AttributeType,DisplayName,IsCustomAttribute,RequiredLevel,AttributeOf&$filter=AttributeOf eq null")
      .then(function (d) {
        var rows = d.value.map(function (a) {
          return [a.LogicalName, a.SchemaName, label(a.DisplayName), a.AttributeType, a.IsCustomAttribute ? 'custom' : 'system', a.RequiredLevel && a.RequiredLevel.Value];
        }).sort(function (x, y) { return x[0] < y[0] ? -1 : 1; });
        show(en + ' columns', rows, ['Logical name', 'Schema name', 'Display name', 'Type', 'Custom', 'Required']);
        toast('');
      }).catch(function (e) { show('Error', [[String(e.message)]], ['Message']); });
  });

  button('Choice values', 'Every choice (option set) column of this table with its numeric values', function () {
    var en = entityName();
    if (!en) { toast('No table on this page'); return; }
    toast('Loading choices…');
    var base = api + "EntityDefinitions(LogicalName='" + encodeURIComponent(en) + "')/Attributes/";
    var sel = '?$select=LogicalName&$expand=OptionSet($select=Options),GlobalOptionSet($select=Options)';
    Promise.all([
      getJson(base + 'Microsoft.Dynamics.CRM.PicklistAttributeMetadata' + sel),
      getJson(base + 'Microsoft.Dynamics.CRM.MultiSelectPicklistAttributeMetadata' + sel).catch(function () { return { value: [] }; }),
      getJson(base + 'Microsoft.Dynamics.CRM.StatusAttributeMetadata' + sel.replace(',GlobalOptionSet($select=Options)', '')).catch(function () { return { value: [] }; })
    ]).then(function (res) {
      var rows = [];
      res.forEach(function (d) {
        d.value.forEach(function (a) {
          var os = a.OptionSet || a.GlobalOptionSet || { Options: [] };
          (os.Options || []).forEach(function (o) { rows.push([a.LogicalName, o.Value, label(o.Label)]); });
        });
      });
      show(en + ' choice values', rows, ['Column', 'Value', 'Label']);
      toast('');
    }).catch(function (e) { show('Error', [[String(e.message)]], ['Message']); });
  });

  button('Copy record ID', 'Copy the GUID of this record', function () {
    var id = recordId();
    if (!id) { toast('No saved record on this page'); return; }
    copy(id, 'Record ID');
  });

  button('Copy record URL', 'Copy a link that opens this record', function () {
    var id = recordId();
    if (!id) { toast('No saved record on this page'); return; }
    var appId = '';
    try { appId = (window.location.search.match(/appid=([^&]+)/i) || [])[1] || ''; } catch (e) { /* ignore */ }
    copy(clientUrl + '/main.aspx?' + (appId ? 'appid=' + appId + '&' : '') + 'pagetype=entityrecord&etn=' + entityName() + '&id=' + id, 'Record URL');
  });

  button('Open in Web API', 'Open this record (or table) as JSON from the Dataverse Web API in a new tab', function () {
    var en = entityName();
    if (!en) { toast('No table on this page'); return; }
    Xrm.Utility.getEntityMetadata(en, []).then(function (m) {
      var id = recordId();
      window.open(api + m.EntitySetName + (id ? '(' + id + ')' : '?$top=10'), '_blank', 'noopener');
    });
  });

  button('Show hidden', 'Make every hidden tab, section and field visible on screen', function () {
    var f = form();
    if (!need(f)) return;
    var n = 0;
    f.ui.tabs.forEach(function (t) {
      if (!t.getVisible()) { t.setVisible(true); n++; }
      t.sections.forEach(function (s) { if (!s.getVisible()) { s.setVisible(true); n++; } });
    });
    f.ui.controls.forEach(function (c) { try { if (c.getVisible && !c.getVisible()) { c.setVisible(true); n++; } } catch (e) { /* ignore */ } });
    toast(n + ' hidden items shown');
  });

  button('Unlock fields', 'Enable read-only fields on screen. Saving still follows your security roles and field security.', function () {
    var f = form();
    if (!need(f)) return;
    var n = 0;
    f.ui.controls.forEach(function (c) { try { if (c.getDisabled && c.getDisabled()) { c.setDisabled(false); n++; } } catch (e) { /* ignore */ } });
    toast(n + ' fields unlocked on screen');
  });

  button('Changed fields', 'Fields changed since the form was loaded (dirty fields)', function () {
    var f = form();
    if (!need(f)) return;
    var rows = f.data.entity.attributes.get().filter(function (a) { return a.getIsDirty(); }).map(function (a) { return [a.getName(), a.getAttributeType(), fmt(a.getValue())]; });
    show('Changed fields', rows, ['Logical name', 'Type', 'New value']);
  });

  button('Environment', 'Organization, user, security roles and version', function () {
    var us = gc.userSettings, os = gc.organizationSettings;
    var roles = '';
    try { roles = us.roles.get().map(function (r) { return r.name; }).join(', '); } catch (e) { roles = (us.securityRoles || []).join(', '); }
    var rows = [
      ['Org URL', clientUrl], ['Org unique name', os.uniqueName], ['Org ID', String(os.organizationId).replace(/[{}]/g, '')],
      ['Version', gc.getVersion ? gc.getVersion() : ''], ['User', us.userName], ['User ID', String(us.userId).replace(/[{}]/g, '')],
      ['Security roles', roles], ['Language', us.languageId], ['Table', entityName()], ['Record ID', recordId()]
    ];
    show('Environment', rows.map(function (r) { return [r[0], r[1] == null ? '' : r[1]]; }), ['Item', 'Value'], 1);
  });

  sub.textContent = [entityName(), recordId()].filter(Boolean).join(' · ') || clientUrl.replace(/^https?:\/\//, '');

  // drag the panel by its header
  head.onmousedown = function (e) {
    if (e.target === close) return;
    var sx = e.clientX, sy = e.clientY, r = panel.getBoundingClientRect();
    function mv(ev) { panel.style.left = Math.max(0, r.left + ev.clientX - sx) + 'px'; panel.style.top = Math.max(0, r.top + ev.clientY - sy) + 'px'; panel.style.right = 'auto'; }
    function up() { document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); }
    document.addEventListener('mousemove', mv);
    document.addEventListener('mouseup', up);
  };
  document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape' && document.getElementById(ID)) { panel.remove(); document.removeEventListener('keydown', esc); } });

  document.body.appendChild(panel);
  toast('Ready. Click a value in the first column to copy it.');
})();
