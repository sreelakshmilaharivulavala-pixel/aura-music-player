/* ==========================================================================
   AURA MUSIC PLAYER — ADVANCED CLIENT-SIDE MUSIC PLAYER LOGIC
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  // -------------------------------------------------------------------------
  // 1. DEMO MUSIC TRACKS DATA
  // -------------------------------------------------------------------------
  const tracks = [
    {
      id: 0,
      title: "Midnight City Lights",
      artist: "Neon Dreams ft. Synthia",
      category: "SYNTHWAVE • RETROWAVE",
      src: "assets/music/song1.mp3",
      cover: "assets/album1.png",
      genreTag: "Synthwave"
    },
    {
      id: 1,
      title: "Celestial Drift",
      artist: "Astral Waves",
      category: "AMBIENT • LO-FI CHILL",
      src: "assets/music/song2.mp3",
      cover: "assets/album2.png",
      genreTag: "Ambient Lofi"
    },
    {
      id: 2,
      title: "Cybernetic Pulse",
      artist: "Vektor 99",
      category: "CYBERPUNK • ELECTRO",
      src: "assets/music/song3.mp3",
      cover: "assets/album3.png",
      genreTag: "Cyberpunk"
    },
    {
      id: 3,
      title: "Solar Flares",
      artist: "Heliosphere",
      category: "DEEP HOUSE • MELODIC",
      src: "assets/music/song4.mp3",
      cover: "assets/album4.png",
      genreTag: "Deep House"
    },
    {
      id: 4,
      title: "Starlight Echoes",
      artist: "Luminance",
      category: "SYNTHPOP • RETRO COSMIC",
      src: "assets/music/song5.mp3",
      cover: "assets/album5.png",
      genreTag: "Synthpop"
    }
  ];

  // -------------------------------------------------------------------------
  // 2. APPLICATION STATE
  // -------------------------------------------------------------------------
  let currentTrackIndex = 0;
  let isPlaying       = false;
  let isMuted         = false;
  let previousVolume  = 0.8;
  let isShuffle       = false;
  let isSeeking       = false;
  let seekPercentage  = 0;

  // Repeat: 0 = off, 1 = repeat all, 2 = repeat one
  let repeatMode = 0;

  // Recently Played: array of track IDs in order (newest first, max 10)
  const recentlyPlayed = [];

  // Liked tracks set
  const likedTracks = new Set();

  // Mini-player pinned closed by user
  let miniPinned = false;

  // -------------------------------------------------------------------------
  // 3. DOM ELEMENTS — MAIN PLAYER
  // -------------------------------------------------------------------------
  const audio = document.getElementById('audioPlayer');

  const mainAlbumArt  = document.getElementById('mainAlbumArt');
  const categoryBadge = document.getElementById('categoryBadge');
  const songTitle     = document.getElementById('songTitle');
  const artistName    = document.getElementById('artistName');

  const currentTimeEl  = document.getElementById('currentTime');
  const remainingTimeEl= document.getElementById('remainingTime');
  const totalDurationEl= document.getElementById('totalDuration');
  const progressContainer = document.getElementById('progressContainer');
  const progressBarFill   = document.getElementById('progressBarFill');
  const progressHandle    = document.getElementById('progressHandle');

  const playPauseBtn = document.getElementById('playPauseBtn');
  const playIcon     = playPauseBtn.querySelector('.play-icon');
  const pauseIcon    = playPauseBtn.querySelector('.pause-icon');
  const prevBtn      = document.getElementById('prevBtn');
  const nextBtn      = document.getElementById('nextBtn');
  const shuffleBtn   = document.getElementById('shuffleBtn');
  const repeatBtn    = document.getElementById('repeatBtn');
  const favoriteBtn  = document.getElementById('favoriteBtn');

  const muteBtn  = document.getElementById('muteBtn');
  const volIcons = {
    muted : muteBtn.querySelector('.vol-muted'),
    low   : muteBtn.querySelector('.vol-low'),
    medium: muteBtn.querySelector('.vol-medium'),
    high  : muteBtn.querySelector('.vol-high')
  };
  const volumeRange = document.getElementById('volumeRange');
  const volumeFill  = document.getElementById('volumeFill');
  const volumeValue = document.getElementById('volumeValue');

  const equalizerVisualizer   = document.getElementById('equalizerVisualizer');
  const playlistItemsContainer= document.getElementById('playlistItems');
  const nowPlayingText        = document.getElementById('nowPlayingText');
  const searchInput           = document.getElementById('searchInput');

  // DOM — Recently Played
  const recentlyPlayedList  = document.getElementById('recentlyPlayedList');
  const recentlyClearBtn    = document.getElementById('recentlyClearBtn');

  // DOM — Mini Player
  const miniPlayer   = document.getElementById('miniPlayer');
  const miniArt      = document.getElementById('miniArt');
  const miniTitle    = document.getElementById('miniTitle');
  const miniArtist   = document.getElementById('miniArtist');
  const miniPlayBtn  = document.getElementById('miniPlay');
  const miniPrevBtn  = document.getElementById('miniPrev');
  const miniNextBtn  = document.getElementById('miniNext');
  const miniCloseBtn = document.getElementById('miniClose');
  const miniPlayIcon  = miniPlayBtn.querySelector('.play-icon');
  const miniPauseIcon = miniPlayBtn.querySelector('.pause-icon');

  // -------------------------------------------------------------------------
  // 4. UTILITY FUNCTIONS
  // -------------------------------------------------------------------------
  function formatTime(seconds) {
    if (isNaN(seconds) || seconds < 0) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m < 10 ? '0' : ''}${m}:${s < 10 ? '0' : ''}${s}`;
  }

  // -------------------------------------------------------------------------
  // 5. CORE PLAYER FUNCTIONS
  // -------------------------------------------------------------------------

  /** Load a track by index, optionally auto-play */
  function loadTrack(index, autoPlay = false) {
    currentTrackIndex = index;
    const track = tracks[currentTrackIndex];

    audio.src = track.src;
    audio.load();

    // Smooth artwork crossfade
    mainAlbumArt.style.opacity   = '0.4';
    mainAlbumArt.style.transform = 'scale(0.95)';
    setTimeout(() => {
      mainAlbumArt.src            = track.cover;
      categoryBadge.textContent   = track.category;
      songTitle.textContent       = track.title;
      artistName.textContent      = track.artist;
      mainAlbumArt.style.opacity  = '1';
      mainAlbumArt.style.transform= 'scale(1)';
    }, 150);

    // Reset progress
    currentTimeEl.textContent  = '00:00';
    remainingTimeEl.textContent= '-00:00';
    totalDurationEl.textContent= '00:00';
    progressBarFill.style.width= '0%';
    progressHandle.style.left  = '0%';

    // Sync favorite button state
    syncFavoriteBtn();

    // Update mini-player info
    updateMiniPlayer();

    updatePlaylistHighlight();
    updateNowPlayingText();

    if (autoPlay) {
      playAudio();
    } else {
      pauseAudio();
    }
  }

  /** Play audio */
  function playAudio() {
    audio.play().then(() => {
      isPlaying = true;
      setPlayIcons(true);
      equalizerVisualizer.classList.add('playing');
      updatePlaylistHighlight();
    }).catch(err => {
      console.warn('Autoplay blocked:', err);
      pauseAudio();
    });
  }

  /** Pause audio */
  function pauseAudio() {
    audio.pause();
    isPlaying = false;
    setPlayIcons(false);
    equalizerVisualizer.classList.remove('playing');
    updatePlaylistHighlight();
  }

  /** Toggle Play / Pause */
  function togglePlayPause() {
    isPlaying ? pauseAudio() : playAudio();
  }

  /** Sync both play/pause buttons (main + mini) */
  function setPlayIcons(playing) {
    if (playing) {
      playIcon.classList.add('hidden');
      pauseIcon.classList.remove('hidden');
      miniPlayIcon.classList.add('hidden');
      miniPauseIcon.classList.remove('hidden');
    } else {
      playIcon.classList.remove('hidden');
      pauseIcon.classList.add('hidden');
      miniPlayIcon.classList.remove('hidden');
      miniPauseIcon.classList.add('hidden');
    }
  }

  /** Next track — respects shuffle */
  function nextTrack(autoPlay = true) {
    if (isShuffle) {
      let r = Math.floor(Math.random() * tracks.length);
      if (r === currentTrackIndex && tracks.length > 1) r = (r + 1) % tracks.length;
      loadTrack(r, autoPlay);
    } else {
      loadTrack((currentTrackIndex + 1) % tracks.length, autoPlay);
    }
  }

  /** Previous track — if > 3s in, restart; otherwise go back */
  function prevTrack(autoPlay = true) {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      if (!isPlaying && autoPlay) playAudio();
      return;
    }
    loadTrack((currentTrackIndex - 1 + tracks.length) % tracks.length, autoPlay);
  }

  /** Update playlist highlight and auto-scroll */
  function updatePlaylistHighlight() {
    const items = playlistItemsContainer.querySelectorAll('.playlist-item');
    items.forEach((item, idx) => {
      if (idx === currentTrackIndex) {
        item.classList.add('active');
        const eqOverlay  = item.querySelector('.thumb-playing-overlay');
        const playOverlay= item.querySelector('.thumb-play-overlay');
        if (eqOverlay)   eqOverlay.style.opacity  = isPlaying ? '1' : '0.7';
        if (playOverlay) playOverlay.style.opacity = '0';
        item.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      } else {
        item.classList.remove('active');
        const eqOverlay = item.querySelector('.thumb-playing-overlay');
        if (eqOverlay) eqOverlay.style.opacity = '0';
      }
    });
  }

  function updateNowPlayingText() {
    if (nowPlayingText) {
      nowPlayingText.textContent = `Now Playing: Track ${currentTrackIndex + 1} of ${tracks.length}`;
    }
  }

  // -------------------------------------------------------------------------
  // 6. RECENTLY PLAYED
  // -------------------------------------------------------------------------
  function pushRecentlyPlayed(index) {
    // Remove existing entry if present
    const existing = recentlyPlayed.indexOf(index);
    if (existing !== -1) recentlyPlayed.splice(existing, 1);
    // Add to front
    recentlyPlayed.unshift(index);
    // Cap at 8
    if (recentlyPlayed.length > 8) recentlyPlayed.pop();
    renderRecentlyPlayed();
  }

  function renderRecentlyPlayed() {
    if (!recentlyPlayedList) return;
    recentlyPlayedList.innerHTML = '';

    if (recentlyPlayed.length === 0) {
      recentlyPlayedList.innerHTML = '<li class="recently-empty">Start playing music to build your history.</li>';
      return;
    }

    recentlyPlayed.forEach(idx => {
      const t  = tracks[idx];
      const li = document.createElement('li');
      li.className = 'recently-item';
      li.dataset.index = idx;
      li.innerHTML = `
        <img src="${t.cover}" alt="${t.title}">
        <div class="recently-info">
          <div class="recently-track-title">${t.title}</div>
          <div class="recently-track-artist">${t.artist}</div>
        </div>`;
      li.addEventListener('click', () => loadTrack(idx, true));
      recentlyPlayedList.appendChild(li);
    });
  }

  if (recentlyClearBtn) {
    recentlyClearBtn.addEventListener('click', () => {
      recentlyPlayed.length = 0;
      renderRecentlyPlayed();
    });
  }

  // -------------------------------------------------------------------------
  // 7. MINI PLAYER
  // -------------------------------------------------------------------------
  function updateMiniPlayer() {
    const t = tracks[currentTrackIndex];
    if (miniArt)    miniArt.src            = t.cover;
    if (miniTitle)  miniTitle.textContent  = t.title;
    if (miniArtist) miniArtist.textContent = t.artist;
  }

  // Show mini player when user scrolls down > 200px and it's not pinned closed
  window.addEventListener('scroll', () => {
    if (!miniPinned && window.scrollY > 200) {
      miniPlayer.classList.add('visible');
    } else if (window.scrollY <= 200) {
      miniPlayer.classList.remove('visible');
      // Allow it to reappear if user scrolls again
      if (window.scrollY <= 200) miniPinned = false;
    }
  }, { passive: true });

  if (miniPlayBtn)  miniPlayBtn.addEventListener('click', togglePlayPause);
  if (miniPrevBtn)  miniPrevBtn.addEventListener('click', () => prevTrack(isPlaying));
  if (miniNextBtn)  miniNextBtn.addEventListener('click', () => nextTrack(isPlaying));
  if (miniCloseBtn) {
    miniCloseBtn.addEventListener('click', () => {
      miniPinned = true;
      miniPlayer.classList.remove('visible');
    });
  }

  // -------------------------------------------------------------------------
  // 8. REPEAT MODE CYCLING
  // -------------------------------------------------------------------------
  /** Cycle: 0 (off) → 1 (repeat all) → 2 (repeat one) → 0 */
  function cycleRepeat() {
    repeatMode = (repeatMode + 1) % 3;
    repeatBtn.classList.remove('repeat-all', 'repeat-one');
    if (repeatMode === 1) repeatBtn.classList.add('repeat-all');
    if (repeatMode === 2) repeatBtn.classList.add('repeat-one');

    const labels = ['Off', 'Repeat All', 'Repeat One'];
    repeatBtn.title = `Repeat (R) — ${labels[repeatMode]}`;
  }

  // -------------------------------------------------------------------------
  // 9. FAVORITE / LIKE WITH ANIMATION
  // -------------------------------------------------------------------------
  function syncFavoriteBtn() {
    if (likedTracks.has(currentTrackIndex)) {
      favoriteBtn.classList.add('active');
    } else {
      favoriteBtn.classList.remove('active');
      favoriteBtn.classList.remove('liked');
    }
  }

  function triggerLikeAnimation() {
    favoriteBtn.classList.remove('liked');
    // Force reflow to restart animation
    void favoriteBtn.offsetWidth;
    favoriteBtn.classList.add('liked');
  }

  favoriteBtn.addEventListener('click', () => {
    if (likedTracks.has(currentTrackIndex)) {
      likedTracks.delete(currentTrackIndex);
      favoriteBtn.classList.remove('active', 'liked');
    } else {
      likedTracks.add(currentTrackIndex);
      favoriteBtn.classList.add('active');
      triggerLikeAnimation();
    }
  });

  // -------------------------------------------------------------------------
  // 10. AUDIO ELEMENT EVENTS
  // -------------------------------------------------------------------------
  audio.addEventListener('loadedmetadata', () => {
    totalDurationEl.textContent  = formatTime(audio.duration);
    remainingTimeEl.textContent  = '-' + formatTime(audio.duration - audio.currentTime);

    const durationEl = playlistItemsContainer.querySelector(
      `.playlist-item[data-index="${currentTrackIndex}"] .item-duration`);
    if (durationEl && !isNaN(audio.duration)) {
      durationEl.textContent = formatTime(audio.duration);
    }
  });

  audio.addEventListener('timeupdate', () => {
    if (!audio.duration || isSeeking) return;
    const ct  = audio.currentTime;
    const dur = audio.duration;
    const pct = (ct / dur) * 100;
    currentTimeEl.textContent   = formatTime(ct);
    remainingTimeEl.textContent = '-' + formatTime(dur - ct);
    progressBarFill.style.width = `${pct}%`;
    progressHandle.style.left   = `${pct}%`;
  });

  audio.addEventListener('play', () => {
    // Push to recently played each time a track starts
    pushRecentlyPlayed(currentTrackIndex);
  });

  audio.addEventListener('ended', () => {
    if (repeatMode === 2) {
      // Repeat One
      audio.currentTime = 0;
      playAudio();
    } else if (repeatMode === 1) {
      // Repeat All (autoplay next, wrapping)
      nextTrack(true);
    } else {
      // Repeat Off — autoplay to next, stop at end of list
      const nextIndex = currentTrackIndex + 1;
      if (nextIndex < tracks.length) {
        loadTrack(nextIndex, true);
      } else {
        // Reached end — stop playing
        audio.currentTime = 0;
        pauseAudio();
        loadTrack(0, false);
      }
    }
  });

  audio.addEventListener('error', e => {
    console.error('Audio error:', e);
  });

  // -------------------------------------------------------------------------
  // 11. PLAYBACK CONTROLS
  // -------------------------------------------------------------------------
  playPauseBtn.addEventListener('click', togglePlayPause);
  prevBtn.addEventListener('click', () => prevTrack(isPlaying));
  nextBtn.addEventListener('click', () => nextTrack(isPlaying));

  shuffleBtn.addEventListener('click', () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle('active', isShuffle);
  });

  repeatBtn.addEventListener('click', cycleRepeat);

  // -------------------------------------------------------------------------
  // 12. PROGRESS BAR — CLICK & DRAG
  // -------------------------------------------------------------------------
  progressContainer.addEventListener('click', e => {
    if (!audio.duration) return;
    const rect = progressContainer.getBoundingClientRect();
    const pct  = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    audio.currentTime = pct * audio.duration;
    currentTimeEl.textContent   = formatTime(audio.currentTime);
    remainingTimeEl.textContent = '-' + formatTime(audio.duration - audio.currentTime);
    progressBarFill.style.width = `${pct * 100}%`;
    progressHandle.style.left   = `${pct * 100}%`;
  });

  progressContainer.addEventListener('mousedown', e => {
    isSeeking = true;
    updateSeekPosition(e);
  });
  window.addEventListener('mousemove', e => {
    if (isSeeking) updateSeekPosition(e);
  });
  window.addEventListener('mouseup', () => {
    if (isSeeking) {
      isSeeking = false;
      if (audio.duration) audio.currentTime = seekPercentage * audio.duration;
    }
  });

  // Touch support for progress bar
  progressContainer.addEventListener('touchstart', e => {
    isSeeking = true;
    updateSeekPosition(e.touches[0]);
  }, { passive: true });
  window.addEventListener('touchmove', e => {
    if (isSeeking) updateSeekPosition(e.touches[0]);
  }, { passive: true });
  window.addEventListener('touchend', () => {
    if (isSeeking) {
      isSeeking = false;
      if (audio.duration) audio.currentTime = seekPercentage * audio.duration;
    }
  });

  function updateSeekPosition(e) {
    if (!audio.duration) return;
    const rect = progressContainer.getBoundingClientRect();
    const x    = Math.max(0, Math.min((e.clientX ?? e.pageX) - rect.left, rect.width));
    seekPercentage = x / rect.width;
    const dragTime = seekPercentage * audio.duration;
    currentTimeEl.textContent   = formatTime(dragTime);
    remainingTimeEl.textContent = '-' + formatTime(audio.duration - dragTime);
    progressBarFill.style.width = `${seekPercentage * 100}%`;
    progressHandle.style.left   = `${seekPercentage * 100}%`;
  }

  // -------------------------------------------------------------------------
  // 13. VOLUME CONTROLS
  // -------------------------------------------------------------------------
  function setVolume(valuePercent) {
    const val    = Math.max(0, Math.min(100, valuePercent));
    audio.volume = val / 100;
    volumeRange.value         = val;
    volumeFill.style.width    = `${val}%`;
    volumeValue.textContent   = `${val}%`;
    isMuted      = val === 0;
    audio.muted  = isMuted;

    const key = val === 0 ? 'muted' : val <= 20 ? 'low' : val <= 60 ? 'medium' : 'high';
    Object.keys(volIcons).forEach(k => {
      volIcons[k]?.classList.toggle('active', k === key);
    });
  }

  volumeRange.addEventListener('input', e => {
    const val = parseInt(e.target.value, 10);
    if (val > 0) previousVolume = val / 100;
    setVolume(val);
  });

  muteBtn.addEventListener('click', () => {
    if (isMuted) {
      setVolume(Math.round((previousVolume || 0.8) * 100));
    } else {
      previousVolume = audio.volume > 0 ? audio.volume : previousVolume;
      setVolume(0);
    }
  });

  // -------------------------------------------------------------------------
  // 14. PLAYLIST ITEM CLICKS
  // -------------------------------------------------------------------------
  playlistItemsContainer.addEventListener('click', e => {
    const item   = e.target.closest('.playlist-item');
    if (!item) return;

    const favBtn = e.target.closest('.item-favorite-btn');
    if (favBtn) { favBtn.classList.toggle('active'); return; }

    const idx = parseInt(item.getAttribute('data-index'), 10);
    if (!isNaN(idx)) {
      idx === currentTrackIndex ? togglePlayPause() : loadTrack(idx, true);
    }
  });

  // -------------------------------------------------------------------------
  // 15. KEYBOARD SHORTCUTS
  // -------------------------------------------------------------------------
  window.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

    switch (e.code) {
      case 'Space':
        e.preventDefault();
        togglePlayPause();
        break;
      case 'ArrowLeft':
        e.preventDefault();
        prevTrack(isPlaying);
        break;
      case 'ArrowRight':
        e.preventDefault();
        nextTrack(isPlaying);
        break;
      case 'KeyM':
        if (isMuted) {
          setVolume(Math.round((previousVolume || 0.8) * 100));
        } else {
          previousVolume = audio.volume > 0 ? audio.volume : previousVolume;
          setVolume(0);
        }
        break;
      case 'KeyS':
        isShuffle = !isShuffle;
        shuffleBtn.classList.toggle('active', isShuffle);
        break;
      case 'KeyR':
        cycleRepeat();
        break;
      case 'KeyF':
        favoriteBtn.click();
        break;
    }
  });

  // -------------------------------------------------------------------------
  // 16. PLAYLIST TABS
  // -------------------------------------------------------------------------
  const tabBtns = document.querySelectorAll('.playlist-tabs .tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // -------------------------------------------------------------------------
  // 17. SEARCH FILTER
  // -------------------------------------------------------------------------
  if (searchInput) {
    searchInput.addEventListener('input', e => {
      const q = e.target.value.toLowerCase().trim();
      playlistItemsContainer.querySelectorAll('.playlist-item').forEach((item, idx) => {
        const t = tracks[idx];
        const match = t.title.toLowerCase().includes(q)
                   || t.artist.toLowerCase().includes(q)
                   || t.genreTag.toLowerCase().includes(q);
        item.style.display = match ? 'flex' : 'none';
      });
    });
  }

  // -------------------------------------------------------------------------
  // 18. INITIALIZE
  // -------------------------------------------------------------------------
  loadTrack(0, false);
  setVolume(80);
});
