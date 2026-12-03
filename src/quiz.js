// "Pick the winner": one round per year that has a complete list.
export function quiz(host, rounds) {
  const el = (tag, text = '', cls = '') => Object.assign(document.createElement(tag), { textContent: text, className: cls });
  const shuffle = (xs) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  let order, at, score;

  function start() { order = shuffle(rounds); at = 0; score = 0; round(); }

  function round() {
    const r = order[at];
    const options = el('div', '', 'terms');
    options.setAttribute('role', 'group');
    options.setAttribute('aria-label', `Words listed in ${r.year}`);
    const verdict = el('p', '', 'verdict');
    verdict.setAttribute('aria-live', 'polite');
    const next = el('button', at + 1 < order.length ? 'Next year →' : 'See my score');
    next.hidden = true;
    next.addEventListener('click', () => { at++; at < order.length ? round() : done(); });
    const buttons = shuffle(r.words).map((w) => {
      const b = el('button', w.term, 'term');
      b.addEventListener('click', () => {
        const right = w.status === 'winner';
        score += right;
        b.classList.add('picked');
        for (const other of buttons) {
          other.disabled = true;
          if (other.winner) { other.classList.add('win'); other.textContent = `★ ${other.textContent}`; }
        }
        verdict.textContent = `${right ? 'Correct.' : `Not quite: ${r.winner} won.`} Score: ${score} of ${at + 1}.`;
        next.hidden = false;
        next.focus();
      });
      b.winner = w.status === 'winner';
      return b;
    });
    options.append(...buttons);
    const edition = r.edition === 'Joint' ? '' : ` (${r.edition} list)`;
    host.replaceChildren(el('p', `Round ${at + 1} of ${order.length}`, 'note'), el('p', `${r.year}${edition}`, 'quiz-year'), options, verdict, next);
  }

  function done() {
    const again = el('button', 'Play again');
    again.addEventListener('click', start);
    host.replaceChildren(el('p', `${score} of ${order.length}`, 'quiz-year'), el('p', 'That is your final score.'), again);
    again.focus();
  }

  start();
}
