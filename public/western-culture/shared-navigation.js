(() => {
  const install = () => {
    if (!document.querySelector('link[data-shared-navigation],link[href*="shared-navigation.css"]')) {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = '/western-culture/shared-navigation.css';
      link.dataset.sharedNavigation = 'true';
      document.head.append(link);
    }

    const courseHeader = document.querySelector('[data-course-section]');
    if (courseHeader) {
      const links = [
        ['Home', 'index.html'], ['Greece', 'greece-rome.html#chapter-greece-1'],
        ['Rome', 'greece-rome.html#chapter-rome-3'], ['Terminology', 'greece.html#terms'],
        ['Question List', 'question-list.html'], ['Quizzes', 'quiz.html'], ['More', 'more/landing.html']
      ];
      const menu = document.createElement('nav');
      menu.className = 'glass-nav';
      menu.setAttribute('aria-label', 'Main navigation');
      for (const [label, path] of links) {
        const quizMenu = label === 'Quizzes' && document.getElementById('quiz-menu');
        const link = document.createElement(quizMenu ? 'button' : 'a');
        link.className = 'nav-item';
        if (quizMenu) {
          link.type = 'button';
          link.id = 'quiz-trigger';
          link.popoverTargetElement = quizMenu;
          const positionMenu = () => {
            if (!quizMenu.matches(':popover-open')) return;
            const rect = link.getBoundingClientRect();
            quizMenu.style.top = rect.bottom + 12 + 'px';
            quizMenu.style.left = Math.max(10, Math.min(rect.left + rect.width / 2 - quizMenu.offsetWidth / 2, innerWidth - quizMenu.offsetWidth - 10)) + 'px';
          };
          quizMenu.addEventListener('toggle', () => {
            link.setAttribute('aria-expanded', String(quizMenu.matches(':popover-open')));
            positionMenu();
          });
          window.addEventListener('resize', positionMenu);
          menu.addEventListener('scroll', positionMenu);
        } else link.href = '/western-culture/' + path;
        link.textContent = label;
        if (label === courseHeader.dataset.courseSection) link.setAttribute('aria-current', 'page');
        menu.append(link);
      }
      courseHeader.append(menu);
    }
    const nav = document.querySelector('nav.glass-nav');
    if (nav) {
      nav.classList.add('shared-glass-nav');
      const existingMore = nav.querySelector('a[href^="/western-culture/more/"]');
      if (existingMore) {
        existingMore.href = '/western-culture/more/landing.html';
        existingMore.setAttribute('aria-label', 'More: browse the book collection');
      } else {
        const more = document.createElement('a');
        more.className = 'nav-item';
        more.href = '/western-culture/more/landing.html';
        more.textContent = 'More';
        more.setAttribute('aria-label', 'More: browse the book collection');
        nav.append(more);
      }
      if (!nav.closest('.review-site-header') && !nav.querySelector('.shared-nav-brand')) {
        const brand = document.createElement('a');
        brand.className = 'shared-nav-brand';
        brand.href = '/';
        brand.setAttribute('aria-label', 'NegentropyLearning home');
        brand.innerHTML = '<img src="https://assets.negentropylearning.com.cn/media/brand/fat-cat-wordmark.png" alt=""><span>NegentropyLearning</span>';
        const highlight = nav.querySelector('.nav-highlight');
        if (highlight?.nextSibling) nav.insertBefore(brand, highlight.nextSibling);
        else nav.prepend(brand);
      }
    }

    const reviewHeader = document.querySelector('.review-site-header');
    const reviewBrand = reviewHeader?.querySelector('.review-brand');
    if (reviewHeader && reviewBrand && !reviewBrand.querySelector('img')) {
      reviewHeader.classList.add('shared-review-header');
      reviewBrand.setAttribute('aria-label', 'NegentropyLearning · Western Culture home');
      reviewBrand.innerHTML = '<img src="https://assets.negentropylearning.com.cn/media/brand/fat-cat-wordmark.png" alt=""><div>NegentropyLearning</div>';
    }
    if (courseHeader) {
      const current = nav.querySelector('[aria-current="page"]');
      if (current) nav.scrollLeft = Math.max(0, current.offsetLeft + current.offsetWidth - nav.clientWidth);
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install, { once: true });
  else install();
})();
