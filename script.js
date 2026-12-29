const garden = document.querySelector("#garden");
const word = document.querySelector("#word");
const listen = document.querySelector("#listen");
const guide = document.querySelector("#guide");
const progress = document.querySelector("#progress");
const stars = document.querySelector("#stars");
const trail = document.querySelector("#trail");
const gift = document.querySelector("#gift");
const song = document.querySelector("#song");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const colors = ["#e4acff","#ff8eb3","#ffd2a0","#b69cff","#ffb9d7"];
const messages = [
  "Te amo", "Mi cielo", "Adoro tu risa", "Mi alegría", "Te pienso",
  "Mi princesa", "Me encantas", "Mi sol", "Qué linda eres", "Mi corazón",
  "Tu mirada", "Mi vida", "Te extraño", "Mi ternura", "Mi lugar feliz",
  "Tus ojitos", "Mi estrella", "Tú y yo", "Mi bonita", "Mi luz",
  "Tus abrazos", "Mi amor", "Dulce tú", "Mi calma", "Siempre tú"
];
const flowers = [
  [199,111,46],[157,78,61],[100,66,65],[50,94,51],[39,145,58],
  [55,202,66],[84,254,55],[123,296,64],[163,339,49],[200,379,59],
  [239,343,54],[280,298,65],[321,251,55],[353,201,64],[362,141,55],
  [349,91,57],[295,62,66],[241,78,54],[112,126,61],[148,158,39],
  [281,121,58],[250,157,44],[136,254,41],[259,256,40],[201,300,54]
];

function path(d, stroke, width, fill = "none") {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;
}

function repeat(count, draw) {
  return Array.from({length:count}, (_, i) => draw(i)).join("");
}

function flower(color, index) {
  const count = 6 + index%4;
  const petals = repeat(count, i => `<g transform="rotate(${360*i/count})">
    ${path("M0 0 C-8 -15 -34 -47 -14 -58 Q-6 -65 0 -59 Q12 -67 18 -54 C28 -39 7 -12 0 0", color, .95, `url(#silk${index})`)}
    ${repeat(7, j => path(`M0 -3 Q${(j-3)*9} -38 ${(j-3)*5} ${-56+Math.sin(j)*2}`, color+"99", 1))}
  </g>`);
  return `<svg viewBox="-68 -68 136 136" aria-hidden="true">
    <defs><linearGradient id="silk${index}" x2="0" y2="1">
      <stop stop-color="${color}" stop-opacity=".55"/><stop offset=".5" stop-color="${color}" stop-opacity=".09"/><stop offset="1" stop-color="${color}" stop-opacity=".65"/>
    </linearGradient></defs>
    <g transform="rotate(${index*13})">${petals}</g>
    <g transform="rotate(${index*13+180/count}) scale(.68)">${petals}</g>
    <circle r="15" fill="#9c543f"/>
    ${repeat(21,i => `<circle cx="${Math.cos(i*2.4)*Math.sqrt(i)*3}" cy="${Math.sin(i*2.4)*Math.sqrt(i)*3}" r="2.6" fill="${i%4 ? "#ffe19b" : "#f49159"}"/>`)}
  </svg>`;
}

stars.innerHTML = repeat(128,i => `<i class="${i%12 ? "" : "cross"}" style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*6}s"></i>`);
progress.innerHTML = repeat(5,() => "<i></i>");
const discovered = new Set();
const blooms = flowers.map(([x,y,size],i) => {
  const button = document.createElement("button");
  button.className = "flower";
  button.style.cssText = `left:${x/4}%;top:${y/4.4}%;width:${size/4}%;--delay:-${i*.7}s`;
  button.setAttribute("aria-label",`Descubrir flor ${i+1}`);
  button.innerHTML = flower(colors[i%colors.length],i);
  button.onclick = event => {
    if (!event.detail) reveal(i);
  };
  garden.append(button);
  return button;
});

function reveal(i) {
  word.style.color = colors[i%colors.length];
  word.textContent = messages[i];
  if (!reduced.matches) word.animate([{opacity:.25,transform:"translateY(4px)"},{opacity:1,transform:"none"}],280);
  blooms[i].setAttribute("aria-label",messages[i]);
  discovered.add(i);
  if (discovered.size <= progress.childElementCount) progress.children[discovered.size-1].classList.add("lit");
  if (discovered.size === progress.childElementCount) {
    guide.hidden = true;
    listen.hidden = false;
  }
}

let drag;
garden.onpointerdown = event => {
  if (!event.isPrimary || event.button !== 0) return;
  const button = event.target.closest(".flower");
  if (!button) return;
  garden.setPointerCapture(event.pointerId);
  const box = garden.getBoundingClientRect();
  drag = {button,box,id:event.pointerId};
  button.classList.add("held");
  reveal(blooms.indexOf(button));
};
garden.onpointermove = event => {
  if (event.pointerId !== drag?.id) return;
  const {button,box} = drag;
  const [x,y,size] = flowers[blooms.indexOf(button)];
  const left = Math.max(size/2,Math.min(400-size/2,(event.clientX-box.left)*400/box.width));
  const top = Math.max(size/2,Math.min(440-size/2,(event.clientY-box.top)*440/box.height));
  button.style.transform = `translate(${(left-x)*100/size}%,${(top-y)*100/size}%) rotate(${(left-x)*.12}deg)`;
};
garden.onlostpointercapture = event => {
  if (event.pointerId !== drag?.id) return;
  drag.button.classList.remove("held");
  drag.button.style.transform = "";
  drag = null;
};

listen.onclick = () => {
  gift.inert = true;
  gift.classList.add("leaving");
  if (!reduced.matches) {
    trail.innerHTML = repeat(56,() => "<i></i>");
    Array.from(trail.children).forEach((light,i) => {
      const phase = i*2.4;
      const route = Array.from({length:61},(_,step) => {
        const t = step/60;
        const x = Math.sin(t*2*Math.PI)*21 + Math.sin(phase+t*13)*5;
        const y = 92-80*t + Math.cos(phase+t*9)*2;
        const glow = .7+.3*Math.sin(phase+t*17);
        return {transform:`translate(${x}vw,${y}vh) scale(${glow*1.5})`,opacity:glow*Math.min(1,t*7,(1-t)*5)};
      });
      light.animate(route,{duration:3500+400*Math.sin(phase),delay:i*30,easing:"ease-in-out"});
    });
  }
  setTimeout(() => {
    gift.hidden = true;
    song.hidden = false;
    document.querySelector("#back").focus({preventScroll:true});
    song.dispatchEvent(new Event("open"));
  }, reduced.matches ? 0 : 4400);
};

document.querySelector("#back").onclick = () => {
  song.dispatchEvent(new Event("close"));
  song.hidden = true;
  trail.replaceChildren();
  gift.hidden = false;
  gift.inert = false;
  gift.classList.remove("leaving");
  listen.focus();
};
