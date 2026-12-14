/* Chelsea 3–0 Liverpool, 5 Dec 2026. Step-by-step board. Positions are % of the pitch. */
Tactics.register('liverpool-home', {
  kick: 'How it worked',
  title: 'Palmer in. Barcola follows. <span>Palestra runs.</span>',
  lead: 'Press the steps. First half, before the red card.',
  aria: 'Chelsea against Liverpool, step by step',
  steps: [
    { b:'Start',           h:'Man for man',     p:'Liverpool go man-to-man. Jacquet steps up onto Rogers, the man between the lines. Van Dijk covers behind.' },
    { b:'Palmer in',       h:'Palmer in',       p:'Palmer leaves the right wing and joins Rogers. Two 10s. One centre-back can follow one of them. Not both.' },
    { b:'Barcola follows', h:'Barcola follows', p:'Someone has to pick up Palmer. It ends up being Barcola, Liverpool’s winger, now defending in midfield. The wing behind him is empty.' },
    { b:'Palestra runs',   h:'Palestra runs',   p:'Palestra goes from right-back into the space Barcola left. Barcola is too far away to track him, and Liverpool’s best counter-attacker is nowhere near their attack.' }
  ],
  actors: [
    { id:'wel', team:'c', name:'Welbeck',    num:'18', pos:[[46,9]], lab:'l' },
    { id:'net', team:'c', name:'Neto',       num:'7',  pos:[[12,30]] },
    { id:'rog', team:'c', name:'Rogers',     num:'17', pos:[[42,35],[40,36]] },
    { id:'pal', team:'c', name:'Palmer',     num:'10', pos:[[82,31],[60,36]], hl:1 },
    { id:'pls', team:'c', name:'Palestra',   num:'2',  pos:[[88,73],[88,73],[88,73],[92,18]], hl:3 },
    { id:'lav', team:'c', name:'Lavia',      num:'45', pos:[[37,57]] },
    { id:'cai', team:'c', name:'Caicedo',    num:'25', pos:[[60,57]] },
    { id:'cha', team:'c', name:'Chavarría',  num:'29', pos:[[22,73]] },
    { id:'col', team:'c', name:'Colwill',    num:'6',  pos:[[46,77]] },
    { id:'ach', team:'c', name:'Acheampong', num:'34', pos:[[68,75]] },
    { id:'jac', team:'l', name:'Jacquet',  pos:[[42,27],[40,27]] },
    { id:'vvd', team:'l', name:'Van Dijk', pos:[[60,18]] },
    { id:'ker', team:'l', name:'Kerkez',   pos:[[77,15]] },
    { id:'bar', team:'l', name:'Barcola',  pos:[[85,50],[85,50],[70,45]], lab:'l', hl:2 }
  ],
  trails: [
    { id:'pal', s:1, c:[72,29] },
    { id:'bar', s:2, c:[80,44], col:'r' },
    { id:'pls', s:3, c:[97,50] }
  ],
  spaces: [ { s:2, x:87, y:40, rx:52, ry:120 } ],
  note: 'Simplified illustration based on a tactical video breakdown of the first half. Positions are approximate, not tracking data. White: Chelsea. Red rings: Liverpool.'
});
