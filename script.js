const garden = document.querySelector("#garden");
const drawing = document.querySelector("#drawing");
const word = document.querySelector("#word");
const listen = document.querySelector("#listen");
const guide = document.querySelector("#guide");
const progress = document.querySelector("#progress");
const stars = document.querySelector("#stars");
const trail = document.querySelector("#trail");
const gift = document.querySelector("#gift");
const song = document.querySelector("#song");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const flowers = [
  [201, 94, 143, "#ff789e", "Te amo"],
  [89, 178, 128, "#ffb47f", "Te extraño"],
  [314, 177, 126, "#f7a9da", "Me haces falta"],
  [151, 268, 137, "#fa7097", "Eres mi vida"],
  [265, 274, 118, "#ffd1a4", "Princesa Hermosa"]
];

function path(d, stroke, width, fill = "none") {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round"/>`;
}

function repeat(count, draw) {
  return Array.from({length:count}, (_, i) => draw(i)).join("");
}

function flower(color, index) {
  const petals = repeat(9, i => `<g transform="rotate(${40*i})">
    ${path("M0 0 C-8 -15 -34 -47 -14 -58 Q-6 -65 0 -59 Q12 -67 18 -54 C28 -39 7 -12 0 0", color, .95, `url(#silk${index})`)}
    ${repeat(17, j => path(`M0 -3 Q${(j-8)*3.7} -38 ${(j-8)*1.92} ${-58+Math.sin(j)*2}`, color+"85", .47))}
  </g>`);
  return `<svg viewBox="-68 -68 136 136" aria-hidden="true">
    <defs><linearGradient id="silk${index}" x2="0" y2="1">
      <stop stop-color="${color}" stop-opacity=".55"/><stop offset=".5" stop-color="${color}" stop-opacity=".09"/><stop offset="1" stop-color="${color}" stop-opacity=".65"/>
    </linearGradient></defs>
    <g transform="rotate(${index*13})">${petals}</g>
    <g transform="rotate(${index*13+20}) scale(.68)">${petals}</g>
    <circle r="12" fill="#551e2c"/>
    ${repeat(62,i => `<circle cx="${Math.cos(i*2.4)*Math.sqrt(i)*1.9}" cy="${Math.sin(i*2.4)*Math.sqrt(i)*1.9}" r="${i%3 ? 1 : 1.6}" fill="${i%4 ? "#ffe19b" : "#f49159"}"/>`)}
  </svg>`;
}

function leaf(x,y,angle,size) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${size})">
    ${path("M0 0 Q-29 -40 0 -85 Q23 -47 0 0","#98d8b5",1,"#12392ec9")}
    ${repeat(13,i => path(`M0 0 Q${(i-6)*3.9} -40 0 -85`,"#90cda88a",.65))}
  </g>`;
}

function stem(x,y,dx=0,dy=0) {
  return `M${200+(200-x)*.22} 470 Q200 410 200 405 Q${x+dx*.35} ${y+80+dy*.35} ${x+dx} ${y+dy}`;
}

stars.innerHTML = repeat(128,i => `<i class="${i%12 ? "" : "cross"}" style="left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:-${Math.random()*6}s"></i>`);
drawing.innerHTML = flowers.map(([x,y]) => path(stem(x,y),"#85bc94",2)).join("") +
  repeat(6,i => {
    const x = [40,110,151,258,299,366][i];
    const y = [265,87,172,155,80,269][i];
    return path(`M200 405 Q${x} ${y+100} ${x} ${y}`,"#87ad8e",1) +
      repeat(8,j => `<circle cx="${x+Math.sin(j*4)*j*2}" cy="${y+j*6}" r="${1.5+j%3}" fill="#ffdbac"/>`);
  }) +
  [[202,388,-65,1.3],[208,379,58,1.4],[169,367,-37,1],[234,364,26,.93],[139,190,-18,1.1],[253,194,16,1.2],[113,307,-59,.92],[301,306,60,.95]].map(args=>leaf(...args)).join("") +
  path("M200 405 C116 350 117 442 200 405 C280 354 280 446 200 405 M200 405 Q165 423 152 456 M200 405 Q230 441 252 449","#f3b2ae",2);

const stems = drawing.querySelectorAll("path");
let active = -1;
let resetTimer;
const blooms = flowers.map(([x,y,size,color],i) => {
  const button = document.createElement("button");
  button.className = "flower";
  button.style.cssText = `left:${x/4}%;top:${y/5.1}%;width:${size/4}%;--delay:-${i}s`;
  button.setAttribute("aria-label",`Descubrir flor ${i+1}`);
  button.innerHTML = flower(color,i);
  button.onclick = event => {
    if (!event.detail) reveal(i);
  };
  garden.append(button);
  progress.append(document.createElement("i"));
  return button;
});

const bends = flowers.map(() => ({dx:0,dy:0}));
let frame;
let lastTime = 0;
let drift = 0;

function sway(time) {
  const dt = Math.min(40,time-lastTime);
  lastTime = time;
  frame = null;
  bends.forEach((bend,i) => {
    const [x,y,size] = flowers[i];
    const moving = i === active && !reduced.matches;
    const dx = moving ? drift + (x-200)*.08 : 0;
    const dy = moving ? size*(i === 1 || i === 2 ? -.36 : .36) : 0;
    const ease = 1-Math.exp(-dt/(moving ? 145 : 225));
    if (Math.hypot(dx-bend.dx,dy-bend.dy) > .1) {
      bend.dx += (dx-bend.dx)*ease;
      bend.dy += (dy-bend.dy)*ease;
      frame ??= requestAnimationFrame(sway);
    } else {
      bend.dx = dx;
      bend.dy = dy;
    }
    blooms[i].style.transform = `translate(${bend.dx*100/size}%,${bend.dy*100/size}%) rotate(${bend.dx*.45+bend.dy*.08}deg)`;
    stems[i].setAttribute("d",stem(x,y,bend.dx,bend.dy));
  });
}

function reveal(i,offset=0) {
  clearTimeout(resetTimer);
  drift = offset*.32;
  frame ??= requestAnimationFrame(sway);
  if (active !== i) {
    active = i;
    const [x,y,size,color,message] = flowers[i];
    const lift = size*(i === 1 || i === 2 ? .19 : -.19);
    word.style.cssText = `left:${x/4}%;top:${(y+lift)/5.1}%;color:${color};--glow:${color}55`;
    word.textContent = message;
    word.classList.add("show");
    if (!reduced.matches) word.animate([{opacity:0,transform:"translateY(5px)"},{opacity:1,transform:"none"}],350);
    progress.children[i].classList.add("lit");
    blooms[i].setAttribute("aria-label",message);
    if (progress.querySelectorAll(".lit").length === flowers.length) {
      guide.hidden = true;
      listen.hidden = false;
    }
  }
  resetTimer = setTimeout(() => {
    active = -1;
    word.classList.remove("show");
    frame ??= requestAnimationFrame(sway);
  },2200);
}

function touch(event) {
  const box = garden.getBoundingClientRect();
  const index = flowers.findIndex(([x,y,size]) =>
    Math.hypot((event.clientX-box.left)*400/box.width-x,(event.clientY-box.top)*510/box.height-y) < size*.48);
  if (index >= 0) reveal(index,(event.clientX-box.left)*400/box.width-flowers[index][0]);
}

garden.onpointerdown = touch;
garden.onpointermove = event => {
  if (event.buttons || event.pointerType === "touch") touch(event);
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
