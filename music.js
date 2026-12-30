// Background music for Block Drop
(() => {
    const overlay = document.querySelector('#overlay');
    const KEY = 'block-drop-music';
    let saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { }

    // One Audio object only, so two copies can never play together
    const music = new Audio('music.mp3');
    music.loop = true;
    music.volume = Number.isFinite(saved.volume) ? Math.min(1, Math.max(0, saved.volume)) : 0.4;
    music.muted = saved.muted === true;
    let started = false, failed = false;

    const panel = document.createElement('section');
    panel.className = 'panel';
    panel.innerHTML = `<h2>MUSIC · M</h2>
        <button type="button" tabindex="-1" style="width:100%;padding:6px;cursor:pointer"></button>
        <input type="range" min="0" max="1" step="0.05" tabindex="-1"
            aria-label="Music volume" style="width:100%;margin-top:8px">`;
    document.querySelector('aside').append(panel);
    const button = panel.querySelector('button');
    const slider = panel.querySelector('input');
    slider.value = music.volume;

    function label() {
        button.textContent = failed ? 'Music unavailable' : music.muted ? 'Turn music on' : music.paused ? 'Play music' : 'Turn music off';
        button.disabled = failed;
        button.setAttribute('aria-pressed', String(!failed && !music.muted));
    }

    function playMusic() {
        music.play().catch(error => {
            button.title = `Music playback failed: ${error.message}`;
            label();
        });
    }

    function save() {
        try {
            localStorage.setItem(KEY, JSON.stringify({ volume: music.volume, muted: music.muted }));
        } catch { }
    }

    // Play only while the game is running and the tab is visible
    function sync() {
        if (started && !failed && overlay.hidden && !document.hidden) playMusic();
        else music.pause();
    }

    function toggleMute() {
        music.muted = !music.muted;
        label();
        save();
        sync();
    }

    button.addEventListener('click', () => {
        if (music.muted) {
            music.muted = false;
            started = true;
            save();
            playMusic();
        } else if (music.paused) {
            started = true;
            playMusic();
        } else {
            toggleMute();
        }
        button.blur();
    });
    slider.addEventListener('input', () => { music.volume = Number(slider.value); save(); });
    // Give the keyboard back to the game
    slider.addEventListener('change', () => slider.blur());
    slider.addEventListener('pointerup', () => slider.blur());

    document.addEventListener('keydown', e => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        const key = e.key.toLowerCase();
        if (key === 'm' && !e.repeat) toggleMute();
        if (key === 'r' && !e.repeat) music.currentTime = 0;
        started = true;
        sync();
    });
    document.addEventListener('pointerup', () => { started = true; sync(); });
    document.addEventListener('visibilitychange', sync);
    // The game shows the overlay on pause and game over
    new MutationObserver(sync).observe(overlay, { attributes: true, attributeFilter: ['hidden'] });
    music.addEventListener('playing', () => { button.removeAttribute('title'); label(); });
    music.addEventListener('pause', label);
    music.addEventListener('error', () => {
        failed = true;
        button.title = 'The music file could not be loaded.';
        label();
    });
    document.querySelector('#overlay-action').addEventListener('click', () => {
        started = true;
        if (!music.muted && !failed) playMusic();
    });
    label();
})();