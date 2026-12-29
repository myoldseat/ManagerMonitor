/* Renders a match report from window.REPORT. Shared by every page in /matches. */
(function () {
  const R = window.REPORT, $ = id => document.getElementById(id);
  const esc = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  const VAR = s => String(s).replace(/\bArsenal\b/g, 'Varsenal');

  $('r-kick').textContent = R.when;
  $('r-board').innerHTML = `<span class="t">${esc(VAR(R.home))}</span><span class="sc ${R.res}">${esc(R.score)}</span><span class="t r">${esc(VAR(R.away))}</span>`;
  $('r-res').textContent = R.headline || '';
  $('r-res').style.color = R.res === 'W' ? 'var(--green)' : R.res === 'L' ? 'var(--red)' : 'var(--amber)';

  const MD = R.matchday;
  $('md-title').textContent = MD.title;
  $('md-lede').innerHTML = MD.lede;
  const pitch = list => '<span class="bx"></span>' + list.map(p => `<div class="md-p ${p.c || ''}" style="left:${Math.min(87, Math.max(13, p.x))}%;top:${p.y}%"><i>${esc(p.n)}</i><b>${esc(p.name)}</b>${p.note ? `<small>${esc(p.note)}</small>` : ''}</div>`).join('');
  if (MD.pitches === false || !MD.his) { const pw = document.querySelector('.md-pitches'); if (pw) pw.remove(); }
  else { $('md-his').innerHTML = pitch(MD.his); $('md-ours').innerHTML = pitch(MD.ours); }
  $('md-bench').innerHTML = MD.bench || '';
  if (MD.duel) {
    const side = p => `<div class="side${p.win ? ' win' : ''}"><div class="nm">${esc(p.name)}</div><div class="nt">${esc(p.note)}</div><div class="g">${p.goals}</div><div class="gl">goal${p.goals === 1 ? '' : 's'}</div><div class="balls">${p.goals ? '<i></i>'.repeat(p.goals) : '<em>—</em>'}</div></div>`;
    $('md-duel').innerHTML = side(MD.duel.a) + `<div class="vs">v<small>${esc(MD.duel.label || '')}</small></div>` + side(MD.duel.b);
  } else $('md-duel').remove();
  $('md-facts').innerHTML = (MD.facts || []).map(f => `<div class="num${f.hot ? ' hot' : ''}"><div class="v">${esc(f.v)}</div><div class="k">${f.k}</div></div>`).join('');

  $('r-events').innerHTML = R.events.map(([t, e]) => `<li><span class="min">${esc(t)}</span><span>${esc(e)}</span></li>`).join('');
  $('r-opp').textContent = R.opp;
  $('r-stats').innerHTML = R.stats.map(([lab, a, b, na, nb]) => {
    const A = na ?? parseFloat(a), B = nb ?? parseFloat(b), tot = (A + B) || 1;
    return `<li><span class="lab">${esc(lab)}</span><span class="a">${esc(a)}</span><span class="bar"><i style="width:${(A / tot * 100).toFixed(1)}%"></i><em style="width:${(B / tot * 100).toFixed(1)}%"></em></span><span class="b">${esc(b)}</span></li>`;
  }).join('');
  $('r-src').textContent = R.source || '';
  $('r-url').innerHTML = `hasxabialonsobeensackedyet.com/matches/<b>${esc(R.slug)}</b>`;
})();
