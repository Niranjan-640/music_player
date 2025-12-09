// UnifiedMentor Music Player
// Features: play/pause, seek, volume, playlist add/remove, responsive

const audio = document.getElementById('audio');
const playBtn = document.getElementById('play');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const progressBar = document.getElementById('progressBar');
const progressFilled = document.getElementById('progressFilled');
const currentTimeEl = document.getElementById('currentTime');
const durationEl = document.getElementById('duration');
const volumeEl = document.getElementById('volume');
const muteBtn = document.getElementById('mute');
const titleEl = document.getElementById('title');
const metaEl = document.getElementById('meta');
const coverImg = document.getElementById('coverImg');
const playlistEl = document.getElementById('playlist');
const fileInput = document.getElementById('fileInput');

let playlist = [
  {
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    title: 'SoundHelix Song 1',
    artist: 'SoundHelix',
    cover: ''
  },
  {
    src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    title: 'SoundHelix Song 2',
    artist: 'SoundHelix',
    cover: ''
  }
];

let currentIndex = 0;
let isPlaying = false;

function loadTrack(index){
  const track = playlist[index];
  if(!track) return;
  audio.src = track.src;
  titleEl.textContent = track.title || 'Unknown Title';
  metaEl.textContent = track.artist || 'Unknown Artist';
  coverImg.src = track.cover || '';
  coverImg.alt = track.title || 'cover';
  // reset progress display until metadata loaded
  currentTimeEl.textContent = '0:00';
  durationEl.textContent = '0:00';
  progressFilled.style.width = '0%';
}

function play(){
  audio.play();
  isPlaying = true;
  playBtn.textContent = '⏸️';
}

function pause(){
  audio.pause();
  isPlaying = false;
  playBtn.textContent = '▶️';
}

playBtn.addEventListener('click', ()=>{
  if(isPlaying) pause(); else play();
});

prevBtn.addEventListener('click', ()=>{
  currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
  loadTrack(currentIndex);
  play();
  renderPlaylist();
});

nextBtn.addEventListener('click', ()=>{
  currentIndex = (currentIndex + 1) % playlist.length;
  loadTrack(currentIndex);
  play();
  renderPlaylist();
});

audio.addEventListener('loadedmetadata', ()=>{
  durationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('timeupdate', ()=>{
  if(audio.duration){
    const percent = (audio.currentTime / audio.duration) * 100;
    progressFilled.style.width = percent + '%';
    currentTimeEl.textContent = formatTime(audio.currentTime);
  }
});

progressBar.addEventListener('click', (e)=>{
  const rect = progressBar.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const pct = x / rect.width;
  if(audio.duration) audio.currentTime = pct * audio.duration;
});

function formatTime(sec){
  if(!sec || isNaN(sec)) return '0:00';
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2,'0');
  return `${m}:${s}`;
}

volumeEl.addEventListener('input', ()=>{
  audio.volume = parseFloat(volumeEl.value);
});

muteBtn.addEventListener('click', ()=>{
  audio.muted = !audio.muted;
  muteBtn.textContent = audio.muted ? 'Unmute' : 'Mute';
});

audio.addEventListener('ended', ()=>{
  // auto next
  nextBtn.click();
});

function renderPlaylist(){
  playlistEl.innerHTML = '';
  playlist.forEach((t,i)=>{
    const li = document.createElement('li');
    const left = document.createElement('div');
    left.className = 'track-left';
    const title = document.createElement('div');
    title.className = 'track-title';
    title.textContent = t.title || `Track ${i+1}`;
    const meta = document.createElement('div');
    meta.className = 'track-meta';
    meta.textContent = t.artist || '';
    left.appendChild(title);
    left.appendChild(meta);

    const right = document.createElement('div');
    right.className = 'track-right';
    const playTrackBtn = document.createElement('button');
    playTrackBtn.textContent = (i===currentIndex && isPlaying) ? 'Playing' : 'Play';
    playTrackBtn.addEventListener('click', ()=>{
      currentIndex = i;
      loadTrack(currentIndex);
      play();
      renderPlaylist();
    });

    const removeBtn = document.createElement('button');
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', ()=>{
      const wasPlayingCurrent = (i === currentIndex);
      playlist.splice(i,1);
      if(playlist.length===0){
        audio.pause();
        audio.src = '';
        titleEl.textContent = '--';
        metaEl.textContent = '--';
        renderPlaylist();
        return;
      }
      if(wasPlayingCurrent){
        currentIndex = i % playlist.length;
        loadTrack(currentIndex);
        play();
      } else if(i < currentIndex){
        currentIndex -= 1;
      }
      renderPlaylist();
    });

    right.appendChild(playTrackBtn);
    right.appendChild(removeBtn);

    li.appendChild(left);
    li.appendChild(right);
    if(i===currentIndex) li.style.border = '1px solid rgba(110,231,183,0.12)';
    playlistEl.appendChild(li);
  });
}

fileInput.addEventListener('change', (e)=>{
  const files = Array.from(e.target.files || []);
  files.forEach(f=>{
    const url = URL.createObjectURL(f);
    playlist.push({src:url, title: f.name, artist: 'Local file', cover: ''});
  });
  // auto-select first added if nothing else
  if(!audio.src && playlist.length>0){
    currentIndex = 0;
    loadTrack(currentIndex);
  }
  renderPlaylist();
});

// Initial load
loadTrack(currentIndex);
renderPlaylist();
