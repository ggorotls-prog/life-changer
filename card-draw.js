// 1단계 운동방 카드를 고르고 그리는 코드. 관리자 화면(index.html)과 마이 라이프 앱(개인 기록 「조」 → 카드뉴스 보내기)이 이 파일 하나를 같이 쓴다.
// 2026-12-27 룡 「마이라이프앱에서 카드뉴스 보내기하면 계속 예전게 나와」: 두 곳이 따로 그려서 한쪽만 바뀌었다. 모양은 여기서만 고친다.
// 쓰는 법: CardNews.make(자리, 날짜) → 카드 사진(canvas). cards.js와 html2canvas를 먼저 부른다.
(() => {
// 그림과 글꼴은 늘 이 주소에서 받는다(다른 주소에서 이 파일을 불러도 되게). 내 컴퓨터에서 시험할 때만 그 자리 것을 쓴다.
const BASE = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) ? new URL('.', document.currentScript.src).href : 'https://ggorotls-prog.github.io/life-changer/';
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
const css = document.createElement('style');
css.textContent = `
@font-face { font-family: 'Noto KR Card'; src: url(${BASE}card/noto-kr.woff2) format('woff2'); font-weight: 100 900; }
/* 2026-12-27 룡: 그림은 오른쪽 위에 작게, 위 연분홍 → 아래 흰색(검은 제목 위에서 끝남). html2canvas가 못 그리는 mask·blend는 쓰지 않는다 */
  .ck { width: 540px; height: 675px; box-sizing: border-box; position: relative; overflow: hidden; background: #fff; color: #2b1a16;
        font-family: 'Noto KR Card', 'Noto Sans KR', sans-serif; letter-spacing: -.03em; line-height: 1.5; word-break: keep-all; text-align: left; }
  .ck-dot { display: inline-block; font-style: normal; }
  .ck-im { position: absolute; right: 10px; top: 24px; width: 265px; height: 265px; }
  .ck-top { position: absolute; left: 36px; top: 30px; font-size: 14px; font-weight: 700; color: #b5523f; }
  .ck-big { position: absolute; left: 34px; top: 35px; height: 275px; display: flex; align-items: center; font-size: 59px; font-weight: 900; line-height: 1.16; color: #d7263d; letter-spacing: -.05em; white-space: nowrap; }
  .ck-t { position: absolute; left: 36px; right: 36px; top: 326px; font-size: 27px; font-weight: 900; line-height: 1.32; text-wrap: balance; }
  .ck-b { position: absolute; left: 36px; font-size: 17px; font-weight: 500; line-height: 1.78; color: #4a352d; }
  .ck-b .ln { display: block; white-space: nowrap; } /* 한 문장 = 한 줄(2026-11-27 룡) */
  .ck-do { position: absolute; left: 36px; right: 36px; top: 548px; height: 68px; box-sizing: border-box; background: #d7263d; color: #fff; border-radius: 17px; padding: 0 18px; display: flex; gap: 14px; align-items: center; }
  .ck-box { flex: none; width: 29px; height: 29px; box-sizing: border-box; border: 2.5px solid #fff; border-radius: 7.5px; }
  .ck-do b { display: block; font-size: 12.5px; font-weight: 700; color: #ffe4dc; }
  .ck-do .ck-m { display: inline-block; font-size: 20px; font-weight: 900; line-height: 1.3; white-space: nowrap; }
  .ck-s { position: absolute; left: 36px; right: 36px; top: 628px; font-size: 10.5px; font-weight: 500; line-height: 1.45; color: #8a6a5e; }
`;
document.head.appendChild(css);
// 줄을 세워 두고 하루에 한 장씩 꺼내 맨 뒤로 보낸다. 쉬는 날에는 회사 그림(o)이 아닌 첫 장을 꺼낸다(2026-12-27 룡).
// 날짜만으로 정해지므로 누가 언제 열어도 같은 카드다. 12/26까지는 옛 방식(날짜 순서대로). 12/27(일)은 회사 그림(7번)이 이미 나가서 7번을 맨 뒤로 보내고 다음 장부터 줄을 세웠다.
function todayCard(today) {
  const list = window.CARDS1 || [], off = window.CARD_HOLIDAYS || [];
  if (!list.length) return null;
  const day = s => { const p = s.split('-').map(Number); return Date.UTC(p[0], p[1] - 1, p[2]) / 864e5; };
  const n = day(today), start = day('2026-12-27'), at = d => (((d - day('2026-11-15')) % list.length) + list.length) % list.length;
  if (n < start) return list[at(n)];
  const line = list.map((_, i) => list[(at(start) + 1 + i) % list.length]);
  let c;
  for (let d = start; d <= n; d++) {
    const t = new Date(d * 864e5), rest = t.getUTCDay() % 6 === 0 || off.includes(t.toISOString().slice(0, 10));
    const k = rest ? Math.max(0, line.findIndex(x => !x.o)) : 0;
    c = line.splice(k, 1)[0]; line.push(c);
  }
  return c;
}
// 근거 줄: 「학술지 연도 · 저자 · 대상 · PubMed 번호」 — 이 연구에서 나온 숫자임을 분명히(2026-11-14 룡)
function srcLine(c) {
  const parts = (c.s || '').split(' · '), cite = parts.pop();
  return cite + (parts.length ? ' · ' + parts.join(' · ') : '') + (c.p ? ' · PubMed ' + c.p : '');
}
// 여러 방에 같은 카드가 가므로 방 이름은 넣지 않는다
function cardNewsHtml(c) {
  // 가운뎃점을 따로 감싸지 않으면 사진으로 만들 때 점 뒤가 벌어진다
  const dot = x => x.replace(/·/g, '<i class="ck-dot">·</i>');
  return dot(`<div class="ck" style="background:linear-gradient(180deg, ${c.c || '#fdebe3'} 0px, ${c.c || '#fdebe3'} 272px, #ffffff 317px, #ffffff 675px)">
    ${c.i ? `<img class="ck-im" src="${esc(BASE + c.i)}" crossorigin="anonymous" alt="">` : ''}
    <div class="ck-top">💪 운동방 · 오늘의 한 장</div>
    <div class="ck-big"><div>${esc(c.h || c.n).split('\n').join('<br>')}</div></div>
    <div class="ck-t">${esc(c.t)}</div>
    <div class="ck-b">${esc(c.b).split('\n').map(x => '<span class="ln">' + x + '</span>').join('')}</div>
    <div class="ck-do"><i class="ck-box"></i><div><b>오늘 오후 미션 · 끝내면 오운완 인증 ✅</b><span class="ck-m">${esc(c.d)}</span></div></div>
    <div class="ck-s">📚 ${esc(srcLine(c))}</div>
    </div>`);
}
// 카드 그림과 글꼴을 다 받은 뒤에 폭을 잰다. 그림을 못 받으면 그림만 빼고 카드는 그대로 나간다.
function cardReady(el, c) {
  const im = el.querySelector('.ck-im'), all = c.n + c.t + c.b + c.d;
  return Promise.all([
    im ? im.decode().catch(() => im.remove()) : 0,
    ...['500 17px', '700 14px', '900 59px'].map(f => document.fonts.load(f + ' "Noto KR Card"', all + '운동방오늘의한장오후미션끝내면오운완인증').catch(() => {})),
  ]).then(() => document.fonts.ready);
}
// 넘치는 글자만 조금씩 줄인다: 큰 글자는 그림에 안 닿게, 제목은 두 줄까지, 설명은 한 문장 = 한 줄, 미션은 한 줄
function fitCard(el) {
  if (!el) return;
  const q = s => el.querySelector(s), b = q('.ck-b'), t = q('.ck-t'), g = q('.ck-big'), m = q('.ck-m');
  const shrink = (x, from, to, over) => { for (let f = from; f > to && over(); ) x.style.fontSize = (f -= .5) + 'px'; };
  shrink(g, 59, 35, () => g.offsetWidth > 216);
  shrink(t, 27, 20, () => t.offsetHeight > 75);
  b.style.top = t.offsetTop + t.offsetHeight + 12 + 'px';
  shrink(b, 17, 12, () => b.offsetWidth > 468 || b.offsetTop + b.offsetHeight > 542);
  shrink(m, 20, 14, () => m.offsetWidth > 385);
}
window.CardNews = {
  pick: todayCard,
  // 자리(화면 밖 칸)에 카드를 그려 사진으로 만든다. 카드가 없으면 null
  async make(box, today) {
    const c = todayCard(today);
    if (!c) return null;
    box.innerHTML = cardNewsHtml(c);
    const el = box.firstElementChild;
    await cardReady(el, c); fitCard(el);
    return html2canvas(el, { scale: 2, backgroundColor: null, useCORS: true });
  },
};
})();
