const CONFIG = {
  name: "Ashu Bhaiya",
  date: "7 December 2026",
  from: "Shubham",
  photo: "photo/image.jpeg",
  photoCaption: "With blessings and love",
  candles: 5,
  message:
    "Happy Birthday Bhaiya! Wishing you a year full of big wins, good food and zero tension. " +
    "Thank you for always helping for me. Party is on me when we meet!"
};

const $ = s => document.querySelector(s);
const params = new URLSearchParams(location.search);
const name = params.get("name") || CONFIG.name;

document.querySelectorAll(".nm").forEach(e => e.textContent = name);
$("#date").textContent = CONFIG.date;
document.title = "Happy Birthday, " + name + "!";

const st = $("#stars");

for (let i = 0; i < 40; i++) {
  const s = document.createElement("i");
  s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;animation-delay:${Math.random()*3}s`;
  st.appendChild(s);
}

function show(id){
  document.querySelectorAll(".stage").forEach(s => s.classList.remove("on"));
  $(id).classList.add("on");
}

$("#gift").addEventListener("click", function(){
  this.classList.add("open");
  burst(80);
  setTimeout(() => { show("#s2"); buildCandles(); }, 1100);
});

function buildCandles(){
  const box = $("#candles");
  box.innerHTML = "";

  for (let i = 0; i < CONFIG.candles; i++){
    const c = document.createElement("div");
    c.className = "candle";
    c.innerHTML = '<div class="flame"></div>';
    c.addEventListener("click", () => blow(c));
    box.appendChild(c);
  }
}

function blow(c){
  c.classList.add("out");

  if (!document.querySelector(".candle:not(.out)")) finish();
}

$("#all").addEventListener("click", () => document.querySelectorAll(".candle").forEach(blow));

function finish(){
  setTimeout(startReel, 700);
}

const PLACEHOLDER = "data:image/svg+xml;utf8," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500"><rect width="400" height="500" fill="#d9d4f2"/>' +
  '<circle cx="200" cy="190" r="70" fill="#9d93d6"/><path d="M60 500c0-110 62-170 140-170s140 60 140 170z" fill="#9d93d6"/>' +
  '<text x="200" y="470" text-anchor="middle" font-family="sans-serif" font-size="22" fill="#5b4fa8">Add image.jpg</text></svg>'
);

const photo = $("#photo");
photo.onerror = () => {
  photo.onerror = null;
  photo.src = PLACEHOLDER;
};
photo.src = CONFIG.photo;
$("#cap").textContent = CONFIG.photoCaption;

let reelAnim = null;

function startReel(){
  document.querySelectorAll(".stage").forEach(x => x.classList.remove("on"));

  const reel = $("#reel");
  const pol = $("#polaroid");

  reel.classList.remove("glow");
  reel.classList.add("on");

  playSong();

  const D = 9000;

  reelAnim = pol.animate([
    { transform:"translateY(115vh) rotate(-4deg) scale(.9)", offset:0, easing:"cubic-bezier(.2,.8,.2,1)" },
    { transform:"translateY(0) rotate(-1deg) scale(1)", offset:.30, easing:"linear" },
    { transform:"translateY(-6px) rotate(1deg) scale(1.04)", offset:.66, easing:"cubic-bezier(.6,0,.9,.4)" },
    { transform:"translateY(-125vh) rotate(3deg) scale(.95)", offset:1 }
  ], { duration:D, fill:"forwards" });

  setTimeout(() => {
    reel.classList.add("glow");
    burst(90);
  }, D*0.30);

  reelAnim.onfinish = () => {
    reel.classList.remove("on","glow");
    show("#s3");
    burst(220);
    balloons();
    typeMsg();
  };
}

const NOTES = {
  G4:392,
  A4:440,
  B4:493.88,
  C5:523.25,
  D5:587.33,
  E5:659.25,
  F5:698.46,
  G5:783.99
};

const TUNE = [
  ["G4",.75],["G4",.25],["A4",1],["G4",1],["C5",1],["B4",2],
  ["G4",.75],["G4",.25],["A4",1],["G4",1],["D5",1],["C5",2],
  ["G4",.75],["G4",.25],["G5",1],["E5",1],["C5",1],["B4",1],["A4",1],
  ["F5",.75],["F5",.25],["E5",1],["C5",1],["D5",1],["C5",2]
];

let actx = null;
let songNodes = [];

function playSong(){
  stopSong();

  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();

    if (actx.state === "suspended") actx.resume();

    const out = actx.createGain();
    out.gain.value = 0.9;

    const lp = actx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 3200;

    const dl = actx.createDelay();
    dl.delayTime.value = 0.18;

    const fb = actx.createGain();
    fb.gain.value = 0.28;

    const wet = actx.createGain();
    wet.gain.value = 0.3;

    out.connect(lp);
    lp.connect(actx.destination);
    lp.connect(dl);
    dl.connect(fb);
    fb.connect(dl);
    dl.connect(wet);
    wet.connect(actx.destination);

    const beat = 0.62;
    let t = actx.currentTime + 0.3;

    function key(freq, when, len){
      const ring = Math.max(len * 1.6, 1.4);

      [[1,0.6],[2,0.28],[3,0.14],[4,0.07]].forEach(([mult, amp]) => {
        const o = actx.createOscillator();
        const v = actx.createGain();

        o.type = "sine";
        o.frequency.value = freq * mult;

        v.gain.setValueAtTime(0.0001, when);
        v.gain.exponentialRampToValueAtTime(amp * 0.5, when + 0.008);
        v.gain.exponentialRampToValueAtTime(amp * 0.15, when + 0.25);
        v.gain.exponentialRampToValueAtTime(0.0001, when + ring / mult ** 0.3);

        o.connect(v);
        v.connect(out);

        o.start(when);
        o.stop(when + ring + 0.1);

        songNodes.push(o);
      });
    }

    let i = 0;

    TUNE.forEach(([n, d]) => {
      const len = d * beat;

      key(NOTES[n], t, len);

      if (i === 0 || i === 6 || i === 12 || i === 19) {
        const root = i === 12 ? 130.81 : (i === 6 ? 98.0 : (i === 19 ? 174.61 : 130.81));
        key(root, t, beat * 3);
      }

      t += len;
      i++;
    });

  } catch (e) {}
}

function stopSong(){
  songNodes.forEach(o => {
    try {
      o.stop();
    } catch (e) {}
  });

  songNodes = [];
}

function typeMsg(){
  const m = $("#msg");
  const sg = $("#sig");

  m.textContent = "";
  sg.textContent = "";

  let i = 0;

  const t = setInterval(() => {
    m.textContent += CONFIG.message[i++];

    if (i >= CONFIG.message.length){
      clearInterval(t);
      sg.textContent = CONFIG.from;
    }
  }, 35);
}

$("#again").addEventListener("click", () => {
  $("#gift").classList.remove("open");
  $("#balloons").innerHTML = "";

  stopSong();

  if (reelAnim) reelAnim.cancel();

  $("#reel").classList.remove("on","glow");
  show("#s1");
});

$("#replay").addEventListener("click", playSong);

function balloons(){
  const cols = ["#ff6fa5","#ffc233","#5eead4","#8f7bff","#ff8a5c"];
  const wrap = $("#balloons");

  for (let i = 0; i < 14; i++){
    const b = document.createElement("span");

    b.style.cssText =
      `left:${Math.random()*95}%;background:${cols[i%cols.length]};` +
      `animation-duration:${6+Math.random()*5}s;animation-delay:${Math.random()*2}s;--dx:${(Math.random()-.5)*80}px`;

    wrap.appendChild(b);
  }
}

const cv = $("#c");
const g = cv.getContext("2d");

let bits = [];
let running = false;

function size(){
  cv.width = innerWidth;
  cv.height = innerHeight;
}

addEventListener("resize", size);
size();

function burst(n){
  const cols = ["#ff6fa5","#ffc233","#5eead4","#8f7bff","#fff8ee"];

  for (let i = 0; i < n; i++){
    bits.push({
      x: innerWidth/2,
      y: innerHeight*0.45,
      vx: (Math.random()-.5)*14,
      vy: -Math.random()*14-3,
      w: 6+Math.random()*6,
      h: 4+Math.random()*5,
      r: Math.random()*6,
      vr: (Math.random()-.5)*.4,
      c: cols[Math.floor(Math.random()*cols.length)]
    });
  }

  if (!running){
    running = true;
    loop();
  }
}

function loop(){
  g.clearRect(0,0,cv.width,cv.height);

  bits.forEach(p => {
    p.vy += .35;
    p.x += p.vx;
    p.y += p.vy;
    p.vx *= .99;
    p.r += p.vr;

    g.save();
    g.translate(p.x,p.y);
    g.rotate(p.r);
    g.fillStyle = p.c;
    g.fillRect(-p.w/2,-p.h/2,p.w,p.h);
    g.restore();
  });

  bits = bits.filter(p => p.y < cv.height + 20);

  if (bits.length){
    requestAnimationFrame(loop);
  } else {
    running = false;
  }
}