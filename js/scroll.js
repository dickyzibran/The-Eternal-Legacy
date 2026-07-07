class ScrollEngine {
  constructor() {
    this.lenis = null;
    this.sections = [];
    this.isMobile = window.innerWidth < 768;
    this.isTablet = window.innerWidth < 1024;
    this.activeSection = null;
    this.onSectionChange = null;
  }
init() {

    gsap.registerPlugin(ScrollTrigger);


    this.lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.8,
      touchMultiplier: 1.5,
      infinite: false,
    });


    this.lenis.on('scroll', ScrollTrigger.update);

    gsap.ticker.add((time) => {
      this.lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);


    this.sections = gsap.utils.toArray('[data-section]');


    this._setupHeroAnimations();
    this._setupChapterAnimations();
    this._setupStatsAnimations();
    this._setupLegacyAnimations();
    this._setupSectionTracking();


    window.addEventListener('load', () => {
      ScrollTrigger.refresh();
    });
  }
scrollTo(target, options = {}) {
    this.lenis?.scrollTo(target, {
      offset: options.offset || 0,
      duration: options.duration || 2,
      easing: options.easing || ((t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))),
    });
  }
_setupHeroAnimations() {
    const hero = document.querySelector('.hero');
    if (!hero) return;





    const heroBg = hero.querySelector('.hero__bg img, .hero__bg video');
    if (heroBg) {
      gsap.to(heroBg, {
        scale: 1.2,
        filter: 'brightness(0.3)',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        }
      });
    }


    const heroContent = hero.querySelector('.hero__content');
    if (heroContent) {
      gsap.to(heroContent, {
        opacity: 0,
        y: -80,
        scale: 0.95,
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: '60% top',
          scrub: 1,
        }
      });
    }
  }
_setupChapterAnimations() {
    const chapters = gsap.utils.toArray('.chapter');

    chapters.forEach((chapter, index) => {
      const content = chapter.querySelector('.chapter__content');
      const bgImage = chapter.querySelector('.chapter__bg-image img');
      const textEl = chapter.querySelector('.chapter__text');
      const imageContainer = chapter.querySelector('.chapter__image-container');
      const galleryImages = chapter.querySelectorAll('.chapter__gallery img');
      const era = chapter.querySelector('.chapter__era');
      const title = chapter.querySelector('.chapter__title');
      const subtitle = chapter.querySelector('.chapter__subtitle');
      const description = chapter.querySelector('.chapter__description');
      const quote = chapter.querySelector('.chapter__quote');
      const yearEl = chapter.querySelector('.chapter__year');
      const logo = chapter.querySelector('.chapter__club-logo');


      if (bgImage) {
        gsap.fromTo(bgImage, 
          { scale: 1.2 },
          {
            scale: 1.0,
            scrollTrigger: {
              trigger: chapter,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1,
            }
          }
        );
      }


      if (yearEl) {
        gsap.fromTo(yearEl,
          { y: 100, opacity: 0 },
          {
            y: -50,
            opacity: 0.08,
            scrollTrigger: {
              trigger: chapter,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 2,
            }
          }
        );
      }


      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: chapter,
          start: 'top 75%',
          end: 'top 25%',
          toggleActions: 'play none none reverse',
        }
      });


      if (logo) {
        tl.from(logo, {
          opacity: 0,
          scale: 0.5,
          duration: 0.6,
          ease: 'back.out(2)',
        }, 0);
      }


      if (era) {
        tl.from(era, {
          opacity: 0,
          x: -30,
          duration: 0.6,
          ease: 'power3.out',
        }, 0.1);
      }


      if (title) {
        tl.from(title, {
          opacity: 0,
          y: 50,
          duration: 0.8,
          ease: 'power3.out',
        }, 0.2);
      }


      if (subtitle) {
        tl.from(subtitle, {
          opacity: 0,
          y: 30,
          duration: 0.7,
          ease: 'power3.out',
        }, 0.35);
      }


      if (description) {
        tl.from(description, {
          opacity: 0,
          y: 30,
          duration: 0.7,
          ease: 'power3.out',
        }, 0.45);
      }


      if (quote) {
        tl.from(quote, {
          opacity: 0,
          x: -30,
          duration: 0.8,
          ease: 'power3.out',
        }, 0.5);
      }


      if (imageContainer) {
        const img = imageContainer.querySelector('img');
        
        if (!this.isMobile) {

          tl.fromTo(imageContainer,
            { clipPath: 'inset(0 100% 0 0)' },
            {
              clipPath: 'inset(0 0% 0 0)',
              duration: 1.2,
              ease: 'power4.inOut',
            }, 0.2
          );

          if (img) {
            tl.from(img, {
              scale: 1.3,
              duration: 1.4,
              ease: 'power3.out',
            }, 0.2);
          }
        } else {

          tl.from(imageContainer, {
            opacity: 0,
            y: 30,
            duration: 0.8,
            ease: 'power3.out',
          }, 0.3);
        }
      }


      if (galleryImages.length > 0) {
        tl.from(galleryImages, {
          opacity: 0,
          y: 40,
          scale: 0.95,
          stagger: 0.15,
          duration: 0.8,
          ease: 'power3.out',
        }, 0.3);
      }


      if (!this.isMobile) {
        gsap.to(content, {
          y: -50,
          opacity: 0.3,
          scrollTrigger: {
            trigger: chapter,
            start: 'bottom 80%',
            end: 'bottom top',
            scrub: 1,
          }
        });
      }
    });
  }
_setupStatsAnimations() {
    const stats = document.querySelector('.stats');
    if (!stats) return;

    const header = stats.querySelector('.stats__header');
    const cards = stats.querySelectorAll('.stat-card');


    if (header) {
      gsap.from(header, {
        opacity: 0,
        y: 50,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stats,
          start: 'top 70%',
          toggleActions: 'play none none reverse',
        }
      });
    }


    if (cards.length > 0) {
      gsap.from(cards, {
        opacity: 0,
        y: 60,
        scale: 0.9,
        stagger: 0.12,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: stats.querySelector('.stats__grid'),
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        }
      });
    }
  }
_setupLegacyAnimations() {
    const legacy = document.querySelector('.legacy');
    if (!legacy) return;

    const mainText = legacy.querySelector('.legacy__main-text');
    const subText = legacy.querySelector('.legacy__sub-text');




    if (mainText) {
      gsap.to(mainText, {
        opacity: 1,
        y: 0,
        duration: 1.0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: legacy,
          start: 'top 75%',
          toggleActions: 'play none none reverse',
        }
      });
    }


    if (subText) {
      gsap.to(subText, {
        opacity: 1,
        y: 0,
        duration: 1.0,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: legacy,
          start: 'top 60%',
          toggleActions: 'play none none reverse',
        }
      });
    }
  }
_setupSectionTracking() {
    this.sections.forEach((section) => {
      ScrollTrigger.create({
        trigger: section,
        start: 'top center',
        end: 'bottom center',
        onEnter: () => this._setActiveSection(section),
        onEnterBack: () => this._setActiveSection(section),
      });
    });
  }

  _setActiveSection(section) {
    const sectionId = section.getAttribute('data-section');
    if (sectionId !== this.activeSection) {
      this.activeSection = sectionId;
      if (this.onSectionChange) {
        this.onSectionChange(sectionId);
      }
    }
  }
destroy() {
    ScrollTrigger.getAll().forEach(st => st.kill());
    this.lenis?.destroy();
  }
}


window.ScrollEngine = ScrollEngine;
