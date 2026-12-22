const video = document.querySelector("#video");
const audio = document.querySelector("audio");
const english = document.querySelector("#english");
const spanish = document.querySelector("#spanish");
const file = document.querySelector("#file");
const chorus = [
  "Porque todas esas pequeñas cosas que haces",
  "me recuerdan por qué me enamoré de ti.",
  "Y cuando estamos lejos y te extraño,",
  "cierro los ojos y solo te veo a ti",
  "y esas pequeñas cosas que haces."
];
const bridge = ["Cuando terminamos de hacer el amor", "y alzas la mirada y me miras con esos ojos."];
const translation = [
  "Cuando estamos entre la gente, riéndonos a carcajadas",
  "y nadie sabe por qué.",
  "Cuando nos perdemos en una discoteca, emborrachándonos",
  "y me regalas esa sonrisa.",
  "De vuelta a casa, en el asiento trasero de un coche,",
  "tu mano roza la mía.",
  ...bridge, ...chorus,
  "Cuando me llamas de noche mientras estás fuera,",
  "colocándote con tus amigos (con tus amigos).",
  "Cada «hola», cada «adiós», cada «te amo» que me has dicho.",
  "(Que me has dicho).",
  ...chorus, ...bridge, ...chorus,
  "Todas esas pequeñas cosas que haces."
];

let lines = [];
let player;
let timer;
let current;

async function loadLyrics() {
  spanish.textContent = "Buscando la letra…";
  try {
    const response = await fetch("https://lrclib.net/api/get?artist_name=New%20West&track_name=Those%20Eyes&album_name=Based%20On%20A%20True%20Story...&duration=221", {signal:AbortSignal.timeout(12000)});
    const {syncedLyrics} = await response.json();
    let index = 0;
    const cues = Array.from(syncedLyrics.matchAll(/^\[(\d+):([\d.]+)\](.*)$/gm), ([,minutes,seconds,text]) => ({
      time:Number(minutes)*60 + Number(seconds),
      text:text.trim(),
      translated:text.trim() ? translation[index++] : ""
    }));
    if (index !== translation.length) throw new Error();
    lines = cues;
    if (!video.hidden || !audio.hidden) spanish.textContent = "Pulsa reproducir para ver la letra";
  } catch {
    spanish.textContent = "No se pudo cargar la letra. Revisa tu conexión y vuelve a abrir la canción.";
  }
}

function sync() {
  const time = audio.hidden ? player?.getCurrentTime?.() : audio.currentTime;
  if (!lines.length || time == null) return;
  const line = lines.findLast(cue => cue.time <= time);
  if (current === line) return;
  current = line;
  english.textContent = line?.text || "";
  spanish.textContent = line?.translated || "✧";
}

function mountPlayer() {
  if (song.hidden || !audio.hidden || player) return;
  video.replaceChildren(document.createElement("div"));
  player = new YT.Player(video.firstChild, {
    videoId:"GDND88fqt1o",
    playerVars:{playsinline:1, origin:location.origin},
    events:{onError:() => {
      video.hidden = true;
      spanish.textContent = "Este vídeo no está disponible aquí. Elige un audio local o abre YouTube.";
    }}
  });
}

function connectVideo() {
  if (song.hidden || !audio.hidden) return;
  if (location.protocol === "file:") {
    video.textContent = "Para escuchar aquí, elige el audio de Those Eyes en tu dispositivo.";
  } else if (window.YT?.Player) {
    mountPlayer();
  } else {
    window.onYouTubeIframeAPIReady = mountPlayer;
    const api = document.createElement("script");
    api.src = "https://www.youtube.com/iframe_api";
    api.onerror = () => { video.textContent = "No se pudo conectar con YouTube."; };
    document.head.append(api);
  }
}

song.addEventListener("open", () => {
  if (!lines.length) loadLyrics();
  timer = setInterval(sync,150);
  if (!audio.hidden || player) return;
  if (audio.src) {
    connectVideo();
    return;
  }
  audio.onloadedmetadata = () => {
    video.hidden = true;
    audio.hidden = false;
  };
  audio.onerror = connectVideo;
  audio.src = "those-eyes.mp3";
});

document.querySelector("#choose").onclick = () => file.click();
file.onchange = () => {
  if (!file.files.length) return;
  player?.destroy();
  player = null;
  video.hidden = true;
  if (audio.src.startsWith("blob:")) URL.revokeObjectURL(audio.src);
  audio.onerror = null;
  audio.src = URL.createObjectURL(file.files[0]);
  audio.hidden = false;
  audio.play().catch(() => { spanish.textContent = "Pulsa reproducir o elige otro audio."; });
};

song.addEventListener("close", () => {
  clearInterval(timer);
  audio.pause();
  player?.pauseVideo?.();
});
