const STATS_CONFIG = [
  { id: 'goals',      value: 976,  suffix: '+', label: 'Goals',             icon: '⚽' },
  { id: 'assists',    value: 304,  suffix: '+', label: 'Assists',           icon: '🎯' },
  { id: 'matches',    value: 1300, suffix: '+', label: 'Matches',           icon: '🏟️' },
  { id: 'trophies',   value: 36,   suffix: '',  label: 'Trophies',          icon: '🏆' },
  { id: 'ballondor',  value: 5,    suffix: '',  label: "Ballon d'Or",       icon: '🥇' },
  { id: 'ucl',        value: 5,    suffix: '',  label: 'Champions League',  icon: '🌟' },
];
class App {
  constructor() {
    this.scrollEngine = null;
    this.timeline = null;
    this.heroParticles = null;
    this.legacyParticles = null;
    this.audio = null;
    this.isAudioPlaying = false;
    this.statsAnimated = false;
    this.isMobile = window.innerWidth < 768;
  }
async init() {
    this._initPreloader();
  }
_initPreloader() {
    const preloader = document.querySelector('.preloader');
    const bar = document.querySelector('.preloader__bar');
    const counter = document.querySelector('.preloader__counter');

    if (!preloader) {
      this._startApp();
      return;
    }

    let progress = 0;
    const targetProgress = 100;
    const duration = 2500;
    const startTime = performance.now();

    const updateProgress = (currentTime) => {
      const elapsed = currentTime - startTime;
      progress = Math.min((elapsed / duration) * targetProgress, targetProgress);

      if (bar) bar.style.width = `${progress}%`;
      if (counter) counter.textContent = `${Math.floor(progress)}%`;

      if (progress < targetProgress) {
        requestAnimationFrame(updateProgress);
      } else {
        setTimeout(() => {
          preloader.classList.add('hidden');
          setTimeout(() => {
            this._startApp();
          }, 800);
        }, 400);
      }
    };

    requestAnimationFrame(updateProgress);
  }
_startApp() {
    const main = document.querySelector('.main-content');
    if (main) main.classList.add('visible');
    this.scrollEngine = new ScrollEngine();
    window.scrollEngine = this.scrollEngine;
    this.scrollEngine.init();
    this.timeline = new Timeline();
    this.timeline.init();
    this.scrollEngine.onSectionChange = (sectionId) => {
      this.timeline.setActive(sectionId);
    };
    ScrollTrigger.create({
      trigger: document.querySelector('[data-section="childhood"]'),
      start: 'top 90%',
      onEnter: () => this.timeline.show(),
      onLeaveBack: () => this.timeline.hide(),
    });
    this._initParticles();
    this._animateHeroEntry();
    this._initStatsObserver();
    this._initAudio();
    this._initFarewellVideo();
    this._initGrain();
  }
_animateHeroEntry() {
    const hero = document.querySelector('.hero');
    if (!hero) return;

    const titleLines = hero.querySelectorAll('.hero__title .line-inner');
    const subtitle = hero.querySelector('.hero__subtitle');
    const divider = hero.querySelector('.hero__divider');

    const tl = gsap.timeline({ delay: 0.5 });
    if (titleLines.length > 0) {
      tl.to(titleLines, {
        y: '0%',
        duration: 1.2,
        stagger: 0.15,
        ease: 'power4.out',
      }, 0);
    }
    if (divider) {
      tl.to(divider, {
        scaleX: 1,
        duration: 0.8,
        ease: 'power3.inOut',
      }, 0.8);
    }
    if (subtitle) {
      tl.to(subtitle, {
        opacity: 1,
        duration: 1,
        ease: 'power2.out',
      }, 1.0);
    }
  }
_initParticles() {
    const heroCanvas = document.getElementById('hero-particles');
    if (heroCanvas) {
      this.heroParticles = new ParticleSystem('hero-particles', {
        maxParticles: this.isMobile ? 30 : 70,
        spawnRate: 1,
        color: { r: 212, g: 175, b: 55 },
      });
      this.heroParticles.start();
      ScrollTrigger.create({
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        onLeave: () => this.heroParticles.stop(),
        onEnterBack: () => this.heroParticles.start(),
      });
    }
    const legacyCanvas = document.getElementById('legacy-particles');
    if (legacyCanvas) {
      this.legacyParticles = new ParticleSystem('legacy-particles', {
        maxParticles: this.isMobile ? 25 : 50,
        spawnRate: 1,
        color: { r: 212, g: 175, b: 55 },
      });

      ScrollTrigger.create({
        trigger: '.legacy',
        start: 'top 50%',
        onEnter: () => this.legacyParticles.start(),
        onLeaveBack: () => this.legacyParticles.stop(),
      });
    }
  }
_initStatsObserver() {
    const statsSection = document.querySelector('.stats');
    if (!statsSection) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !this.statsAnimated) {
          this.statsAnimated = true;
          this._animateCounters();
          observer.disconnect();
        }
      });
    }, { threshold: 0.3 });

    observer.observe(statsSection);
  }

  _animateCounters() {
    const counters = document.querySelectorAll('[data-stat-target]');
    counters.forEach(counter => {
      const target = parseInt(counter.getAttribute('data-stat-target'), 10);
      const duration = 2000;
      const startTime = performance.now();
      const startValue = 0;

      const updateCounter = (currentTime) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.floor(startValue + (target - startValue) * eased);

        counter.textContent = current.toLocaleString();

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        } else {
          counter.textContent = target.toLocaleString();
        }
      };

      requestAnimationFrame(updateCounter);
    });
  }
_initAudio() {
    const audioToggle = document.querySelector('.audio-toggle');
    const audioSource = document.getElementById('bg-audio');

    if (!audioToggle || !audioSource) return;

    this.audio = audioSource;
    this.audio.volume = 0.3;
    audioToggle.classList.add('visible');

    audioToggle.addEventListener('click', () => {
      if (this.isAudioPlaying) {
        this.audio.pause();
        audioToggle.classList.remove('playing');
      } else {
        this.audio.play().catch(() => {
          console.log('Audio autoplay prevented by browser');
        });
        audioToggle.classList.add('playing');
      }
      this.isAudioPlaying = !this.isAudioPlaying;
    });
  }
_initFarewellVideo() {
    const section = document.querySelector('.farewell');
    if (!section) return;

    const video = section.querySelector('.farewell__video');
    const playOverlay = document.getElementById('farewell-play-overlay');
    const playBtn = document.getElementById('farewell-play-btn');
    const controls = document.getElementById('farewell-controls');
    const progressBar = document.getElementById('farewell-progress-bar');
    const progressFill = document.getElementById('farewell-progress-fill');
    const wrapper = section.querySelector('.farewell__video-wrapper');
    const title = section.querySelector('.farewell__title');
    const subtitle = section.querySelector('.farewell__subtitle');

    if (!video) return;
    if (title) {
      gsap.to(title, {
        opacity: 1, y: 0, duration: 1, ease: 'power2.out',
        scrollTrigger: { trigger: section, start: 'top 75%', toggleActions: 'play none none reverse' }
      });
    }
    if (subtitle) {
      gsap.to(subtitle, {
        opacity: 1, y: 0, duration: 1, delay: 0.2, ease: 'power2.out',
        scrollTrigger: { trigger: section, start: 'top 65%', toggleActions: 'play none none reverse' }
      });
    }
    const togglePlay = () => {
      if (video.paused) {
        video.play();
        playOverlay.classList.add('hidden');
        wrapper.classList.add('playing');
        if (this.audio && this.isAudioPlaying) {
          this.audio.pause();
          const audioToggle = document.querySelector('.audio-toggle');
          if (audioToggle) audioToggle.classList.remove('playing');
        }
      } else {
        video.pause();
        playOverlay.classList.remove('hidden');
        wrapper.classList.remove('playing');
        if (this.audio && this.isAudioPlaying) {
          this.audio.play().catch(e => console.log('Audio resume prevented:', e));
          const audioToggle = document.querySelector('.audio-toggle');
          if (audioToggle) audioToggle.classList.add('playing');
        }
      }
    };

    playOverlay.addEventListener('click', togglePlay);
    video.addEventListener('click', togglePlay);
    video.addEventListener('ended', () => {
      playOverlay.classList.remove('hidden');
      wrapper.classList.remove('playing');
      progressFill.style.width = '0%';
      if (this.audio && this.isAudioPlaying) {
        this.audio.play().catch(e => console.log('Audio resume prevented:', e));
        const audioToggle = document.querySelector('.audio-toggle');
        if (audioToggle) audioToggle.classList.add('playing');
      }
    });
    video.addEventListener('timeupdate', () => {
      if (video.duration) {
        const pct = (video.currentTime / video.duration) * 100;
        progressFill.style.width = pct + '%';
      }
    });
    if (progressBar) {
      progressBar.addEventListener('click', (e) => {
        const rect = progressBar.getBoundingClientRect();
        const pct = (e.clientX - rect.left) / rect.width;
        video.currentTime = pct * video.duration;
      });
    }
  }
_initGrain() {
    if (this.isMobile) return;

    const grain = document.createElement('div');
    grain.className = 'grain-overlay';
    grain.setAttribute('aria-hidden', 'true');
    document.body.appendChild(grain);
  }
}
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
