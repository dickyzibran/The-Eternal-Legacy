class Timeline {
  constructor() {
    this.container = null;
    this.nodes = [];
    this.activeId = null;
    this.progressBar = null;
    this.isVisible = false;


    this.chapters = [
      { id: 'hero',             label: 'The Beginning',      year: '' },
      { id: 'childhood',        label: 'Madeira',            year: '1985' },
      { id: 'sporting',         label: 'Sporting CP',        year: '2002' },
      { id: 'manchester-united',label: 'Man United',         year: '2003' },
      { id: 'real-madrid',      label: 'Real Madrid',        year: '2009' },
      { id: 'juventus',         label: 'Juventus',           year: '2018' },
      { id: 'return-mu',        label: 'Return to MU',       year: '2021' },
      { id: 'portugal',         label: 'Portugal',           year: '2003' },
      { id: 'al-nassr',         label: 'Al Nassr',           year: '2023' },
      { id: 'statistics',       label: 'Statistics',         year: '' },
      { id: 'farewell',          label: 'Farewell',           year: '' },
      { id: 'legacy',           label: 'Legacy',             year: '' },
    ];
  }
init() {

    if (window.innerWidth < 768) return;

    this.container = document.createElement('nav');
    this.container.className = 'timeline';
    this.container.setAttribute('aria-label', 'Chapter Navigation');


    const line = document.createElement('div');
    line.className = 'timeline__line';
    this.container.appendChild(line);


    this.progressBar = document.createElement('div');
    this.progressBar.className = 'timeline__progress';
    this.container.appendChild(this.progressBar);


    this.chapters.forEach((chapter, index) => {
      const node = document.createElement('div');
      node.className = 'timeline__node';
      node.setAttribute('data-timeline-id', chapter.id);
      node.setAttribute('role', 'button');
      node.setAttribute('tabindex', '0');
      node.setAttribute('aria-label', `Navigate to ${chapter.label}`);

      const dot = document.createElement('div');
      dot.className = 'timeline__dot';

      const label = document.createElement('span');
      label.className = 'timeline__label';
      label.textContent = chapter.label;

      node.appendChild(dot);
      node.appendChild(label);


      node.addEventListener('click', () => {
        const target = document.querySelector(`[data-section="${chapter.id}"]`);
        if (target && window.scrollEngine) {
          window.scrollEngine.scrollTo(target);
        }
      });


      node.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          node.click();
        }
      });

      this.container.appendChild(node);
      this.nodes.push({ element: node, id: chapter.id, index });
    });

    document.body.appendChild(this.container);
  }
setActive(sectionId) {
    if (sectionId === this.activeId) return;
    this.activeId = sectionId;

    let activeIndex = -1;

    this.nodes.forEach((node, index) => {
      const isActive = node.id === sectionId;
      node.element.classList.toggle('active', isActive);
      if (isActive) activeIndex = index;
    });


    if (this.progressBar && activeIndex >= 0) {
      const totalNodes = this.nodes.length;
      const progress = (activeIndex / (totalNodes - 1)) * 100;
      this.progressBar.style.height = `${progress}%`;
    }
  }
show() {
    if (this.isVisible || !this.container) return;
    this.isVisible = true;
    this.container.classList.add('visible');
  }

  hide() {
    if (!this.isVisible || !this.container) return;
    this.isVisible = false;
    this.container.classList.remove('visible');
  }
destroy() {
    if (this.container) {
      this.container.remove();
    }
  }
}


window.Timeline = Timeline;
