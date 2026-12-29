const video = document.querySelector("#video");
const cover = document.querySelector("#cover");
const videoId = new URL(document.querySelector("#watch").href).searchParams.get("v");
let player;

function mountPlayer() {
  if (song.hidden || player) return;
  video.replaceChildren(document.createElement("div"));
  player = new YT.Player(video.firstChild, {
    videoId,
    playerVars:{playsinline:1},
    events:{
      onReady:() => {
        cover.hidden = true;
        video.hidden = false;
      },
      onError:() => {
        video.hidden = true;
        cover.hidden = false;
      }
    }
  });
}

song.addEventListener("open", () => {
  cover.src = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  if (window.YT?.Player) {
    mountPlayer();
  } else if (!window.onYouTubeIframeAPIReady) {
    window.onYouTubeIframeAPIReady = mountPlayer;
    const api = document.createElement("script");
    api.src = "https://www.youtube.com/iframe_api";
    document.head.append(api);
  }
});

song.addEventListener("close", () => {
  player?.destroy();
  player = null;
  video.hidden = true;
  cover.hidden = false;
});
