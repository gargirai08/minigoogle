// ========================================================
// MiniGoogle - Main Application Controller
// ========================================================

const App = {
  currentView: 'home', // 'home' | 'results' | 'images' | 'about'
  currentQuery: '',
  activeTab: 'all',    // 'all' | 'images' | 'about'
  isSearching: false,
  speechRecognition: null,
  isListening: false,

  init() {
    this.initTheme();
    this.initAudio();
    this.initSpeechRecognition();
    this.initDailyFact();
    this.initBackgroundSparkles();
    this.initEventListeners();
    this.handleInitialRoute();
  },

  // 1. Theme (Light Pastel / Lavender Dark)
  initTheme() {
    const savedTheme = localStorage.getItem('minigoogle_theme') || 'light';
    this.setTheme(savedTheme);

    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const current = document.documentElement.getAttribute('data-theme') || 'light';
        const next = current === 'dark' ? 'light' : 'dark';
        this.setTheme(next);
        CuteAudio.playClick();
      });
    }
  },

  setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('minigoogle_theme', theme);
    const themeBtn = document.getElementById('theme-toggle-btn');
    if (themeBtn) {
      themeBtn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
      themeBtn.setAttribute('title', theme === 'dark' ? 'Switch to Cute Light Mode' : 'Switch to Lavender Dark Mode');
    }
  },

  // 2. Audio Effects
  initAudio() {
    CuteAudio.init();
    const soundBtn = document.getElementById('sound-toggle-btn');
    if (soundBtn) {
      this.updateSoundButtonUI();
      soundBtn.addEventListener('click', () => {
        CuteAudio.toggle();
        this.updateSoundButtonUI();
      });
    }
  },

  updateSoundButtonUI() {
    const soundBtn = document.getElementById('sound-toggle-btn');
    if (!soundBtn) return;
    soundBtn.innerHTML = CuteAudio.enabled ? '🔔' : '🔕';
    soundBtn.setAttribute('title', CuteAudio.enabled ? 'Mute Sound Effects' : 'Enable Cute Sound Effects');
  },

  // 3. Web Speech Recognition for Voice Search
  initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      this.speechRecognition = new SpeechRecognition();
      this.speechRecognition.continuous = false;
      this.speechRecognition.interimResults = false;
      this.speechRecognition.lang = 'en-US';

      this.speechRecognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          CuteAudio.playPop();
          const mainInput = document.getElementById('main-search-input');
          const headerInput = document.getElementById('header-search-input');
          if (mainInput) mainInput.value = transcript;
          if (headerInput) headerInput.value = transcript;
          this.executeSearch(transcript, this.activeTab === 'images' ? 'images' : 'all');
        }
      };

      this.speechRecognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);
        this.stopListening();
      };

      this.speechRecognition.onend = () => {
        this.stopListening();
      };
    }
  },

  toggleVoiceSearch() {
    if (!this.speechRecognition) {
      alert('Voice Search is supported on modern Chrome, Edge, and Safari browsers with microphone permissions!');
      return;
    }

    if (this.isListening) {
      this.stopListening();
    } else {
      try {
        this.speechRecognition.start();
        this.isListening = true;
        CuteAudio.playPop();
        const micBtns = document.querySelectorAll('.mic-btn');
        micBtns.forEach(btn => btn.classList.add('listening-pulse'));
      } catch (err) {
        console.warn('Could not start speech recognition:', err);
        this.stopListening();
      }
    }
  },

  stopListening() {
    this.isListening = false;
    const micBtns = document.querySelectorAll('.mic-btn');
    micBtns.forEach(btn => btn.classList.remove('listening-pulse'));
    try {
      if (this.speechRecognition) this.speechRecognition.stop();
    } catch (e) {}
  },

  // 4. Daily Discovery Fact
  initDailyFact() {
    const fact = getDailyFact();
    this.renderDailyFact(fact);

    const shuffleBtn = document.getElementById('btn-shuffle-fact');
    if (shuffleBtn) {
      shuffleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        CuteAudio.playPop();
        const newFact = getRandomFact();
        this.renderDailyFact(newFact);
      });
    }

    const searchTopicBtn = document.getElementById('btn-search-daily-topic');
    if (searchTopicBtn) {
      searchTopicBtn.addEventListener('click', () => {
        CuteAudio.playPop();
        const query = searchTopicBtn.getAttribute('data-query');
        if (query) {
          this.executeSearch(query, 'all');
        }
      });
    }
  },

  renderDailyFact(fact) {
    const topicEl = document.getElementById('daily-topic');
    const textEl = document.getElementById('daily-text');
    const tagEl = document.getElementById('daily-tag');
    const searchTopicBtn = document.getElementById('btn-search-daily-topic');

    if (topicEl) topicEl.textContent = `${fact.emoji} ${fact.topic}`;
    if (textEl) textEl.textContent = fact.fact;
    if (tagEl) tagEl.textContent = fact.tag;
    if (searchTopicBtn) searchTopicBtn.setAttribute('data-query', fact.query);
  },

  // 5. Floating Background Stars and Sparkles
  initBackgroundSparkles() {
    const container = document.getElementById('floating-sparkles-container');
    if (!container) return;

    const sparkleIcons = ['✦', '★', '✧', '⋆', '✨', '🌸', '♡'];
    const colors = ['#f472b6', '#c084fc', '#38bdf8', '#fb923c', '#a78bfa', '#fbcfe8'];
    const count = 16;

    for (let i = 0; i < count; i++) {
      const el = document.createElement('div');
      el.className = 'floating-sparkle';
      el.textContent = sparkleIcons[Math.floor(Math.random() * sparkleIcons.length)];
      el.style.left = `${Math.random() * 95}%`;
      el.style.top = `${Math.random() * 92}%`;
      el.style.fontSize = `${14 + Math.random() * 16}px`;
      el.style.color = colors[Math.floor(Math.random() * colors.length)];
      el.style.animationDelay = `${(Math.random() * 5).toFixed(1)}s`;
      el.style.animationDuration = `${5 + Math.random() * 4}s`;
      container.appendChild(el);
    }
  },

  // 6. Event Listeners for search, buttons, tabs
  initEventListeners() {
    // Main Homepage Search Input
    const mainInput = document.getElementById('main-search-input');
    const mainClearBtn = document.getElementById('main-clear-btn');
    const mainMicBtn = document.getElementById('main-mic-btn');
    const mainSearchBtn = document.getElementById('btn-main-search');
    const mainLuckyBtn = document.getElementById('btn-main-lucky');
    const mainSearchBar = document.querySelector('.main-search-bar');
    const dropdown = document.getElementById('search-dropdown');

    if (mainInput) {
      mainInput.addEventListener('input', (e) => {
        const val = e.target.value;
        if (mainClearBtn) {
          mainClearBtn.classList.toggle('visible', val.length > 0);
        }
        this.handleSuggestions(val, dropdown, mainInput);
      });

      mainInput.addEventListener('focus', () => {
        if (mainSearchBar) mainSearchBar.classList.add('focused');
        this.showRecentSearchesDropdown(dropdown, mainInput);
      });

      mainInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.closeDropdown(dropdown);
          this.executeSearch(mainInput.value, 'all');
        } else if (e.key === 'Escape') {
          this.closeDropdown(dropdown);
        }
      });
    }

    if (mainClearBtn && mainInput) {
      mainClearBtn.addEventListener('click', () => {
        CuteAudio.playPop();
        mainInput.value = '';
        mainClearBtn.classList.remove('visible');
        mainInput.focus();
        this.closeDropdown(dropdown);
      });
    }

    if (mainMicBtn) {
      mainMicBtn.addEventListener('click', () => this.toggleVoiceSearch());
    }

    if (mainSearchBtn && mainInput) {
      mainSearchBtn.addEventListener('click', () => {
        CuteAudio.playPop();
        this.closeDropdown(dropdown);
        this.executeSearch(mainInput.value, 'all');
      });
    }

    if (mainLuckyBtn && mainInput) {
      mainLuckyBtn.addEventListener('click', () => {
        CuteAudio.playChime();
        this.closeDropdown(dropdown);
        SearchService.feelingLucky(mainInput.value);
      });
    }

    // Header Search Bar (Results & Images views)
    const headerInput = document.getElementById('header-search-input');
    const headerClearBtn = document.getElementById('header-clear-btn');
    const headerMicBtn = document.getElementById('header-mic-btn');
    const headerSearchBtn = document.getElementById('header-search-btn');

    if (headerInput) {
      headerInput.addEventListener('input', (e) => {
        if (headerClearBtn) {
          headerClearBtn.classList.toggle('visible', e.target.value.length > 0);
        }
      });

      headerInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.executeSearch(headerInput.value, this.activeTab === 'images' ? 'images' : 'all');
        }
      });
    }

    if (headerClearBtn && headerInput) {
      headerClearBtn.addEventListener('click', () => {
        CuteAudio.playPop();
        headerInput.value = '';
        headerClearBtn.classList.remove('visible');
        headerInput.focus();
      });
    }

    if (headerMicBtn) {
      headerMicBtn.addEventListener('click', () => this.toggleVoiceSearch());
    }

    if (headerSearchBtn && headerInput) {
      headerSearchBtn.addEventListener('click', () => {
        CuteAudio.playPop();
        this.executeSearch(headerInput.value, this.activeTab === 'images' ? 'images' : 'all');
      });
    }

    // Popular Search Chips
    const chips = document.querySelectorAll('.chip');
    chips.forEach(chip => {
      chip.addEventListener('click', () => {
        CuteAudio.playPop();
        const query = chip.getAttribute('data-query') || chip.textContent.trim();
        this.executeSearch(query, 'all');
      });
    });

    // Navigation Links
    document.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', (e) => {
        e.preventDefault();
        CuteAudio.playClick();
        const targetView = el.getAttribute('data-nav');
        this.navigateTo(targetView);
      });
    });

    // Subnav Tabs in Results Page (All, Images, About)
    document.querySelectorAll('.subnav-tab[data-tab]').forEach(tab => {
      tab.addEventListener('click', (e) => {
        e.preventDefault();
        CuteAudio.playClick();
        const targetTab = tab.getAttribute('data-tab');
        if (targetTab === 'all') {
          this.switchTab('all');
        } else if (targetTab === 'images') {
          this.switchTab('images');
        } else if (targetTab === 'about') {
          this.navigateTo('about');
        }
      });
    });

    // Search History Drawer Controls
    const historyBtn = document.getElementById('history-toggle-btn');
    const historyBackdrop = document.getElementById('history-modal-backdrop');
    const historyCloseBtn = document.getElementById('history-close-btn');
    const historyClearAllBtn = document.getElementById('history-clear-all-btn');

    if (historyBtn && historyBackdrop) {
      historyBtn.addEventListener('click', () => {
        CuteAudio.playPop();
        this.openHistoryDrawer();
      });
    }

    if (historyCloseBtn && historyBackdrop) {
      historyCloseBtn.addEventListener('click', () => {
        historyBackdrop.classList.remove('open');
      });
    }

    if (historyBackdrop) {
      historyBackdrop.addEventListener('click', (e) => {
        if (e.target === historyBackdrop) {
          historyBackdrop.classList.remove('open');
        }
      });
    }

    if (historyClearAllBtn) {
      historyClearAllBtn.addEventListener('click', () => {
        CuteAudio.playPop();
        if (confirm('Clear your entire MiniGoogle search history? ♡')) {
          SearchHistory.clear();
          this.renderHistoryList();
        }
      });
    }

    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.main-search-wrapper')) {
        this.closeDropdown(dropdown);
        if (mainSearchBar) mainSearchBar.classList.remove('focused');
      }
    });

    // Global keyboard shortcut '/' to focus search
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
        e.preventDefault();
        const activeInput = this.currentView === 'home' ? mainInput : headerInput;
        if (activeInput) {
          activeInput.focus();
          activeInput.select();
        }
      }
    });

    // Lightbox Modal Close
    const lightboxModal = document.getElementById('lightbox-modal');
    const lightboxClose = document.getElementById('lightbox-close-btn');
    if (lightboxClose && lightboxModal) {
      lightboxClose.addEventListener('click', () => {
        lightboxModal.classList.remove('open');
      });
      lightboxModal.addEventListener('click', (e) => {
        if (e.target === lightboxModal) {
          lightboxModal.classList.remove('open');
        }
      });
    }
  },

  // Suggestions & History Dropdown
  showRecentSearchesDropdown(dropdown, inputEl) {
    if (!dropdown) return;
    const history = SearchHistory.getHistory();
    if (history.length === 0) {
      dropdown.classList.remove('open');
      return;
    }

    let html = `<div class="dropdown-section-title">🕒 Recent Searches</div>`;
    history.slice(0, 5).forEach(item => {
      html += `
        <div class="dropdown-item" data-query="${escapeHtml(item.query)}">
          <div class="dropdown-item-left">
            <span class="dropdown-item-icon">🕒</span>
            <span>${escapeHtml(item.query)}</span>
          </div>
          <button class="dropdown-item-remove" title="Remove" data-remove="${escapeHtml(item.query)}">✕</button>
        </div>
      `;
    });

    dropdown.innerHTML = html;
    dropdown.classList.add('open');

    // Attach click handlers to dropdown items
    dropdown.querySelectorAll('.dropdown-item').forEach(item => {
      item.addEventListener('click', (e) => {
        if (e.target.closest('.dropdown-item-remove')) {
          e.stopPropagation();
          const toRemove = e.target.getAttribute('data-remove');
          SearchHistory.remove(toRemove);
          this.showRecentSearchesDropdown(dropdown, inputEl);
          return;
        }
        const q = item.getAttribute('data-query');
        inputEl.value = q;
        this.closeDropdown(dropdown);
        this.executeSearch(q, 'all');
      });
    });
  },

  async handleSuggestions(query, dropdown, inputEl) {
    if (!dropdown) return;
    const clean = query.trim();
    if (clean.length < 2) {
      this.showRecentSearchesDropdown(dropdown, inputEl);
      return;
    }

    const suggestions = await SearchService.getSuggestions(clean);
    if (suggestions.length === 0) {
      dropdown.classList.remove('open');
      return;
    }

    let html = `<div class="dropdown-section-title">✨ Suggestions</div>`;
    suggestions.slice(0, 5).forEach(s => {
      html += `
        <div class="dropdown-item" data-query="${escapeHtml(s)}">
          <div class="dropdown-item-left">
            <span class="dropdown-item-icon">🔍</span>
            <span>${escapeHtml(s)}</span>
          </div>
        </div>
      `;
    });

    dropdown.innerHTML = html;
    dropdown.classList.add('open');

    dropdown.querySelectorAll('.dropdown-item').forEach(item => {
      item.addEventListener('click', () => {
        const q = item.getAttribute('data-query');
        inputEl.value = q;
        this.closeDropdown(dropdown);
        this.executeSearch(q, 'all');
      });
    });
  },

  closeDropdown(dropdown) {
    if (dropdown) dropdown.classList.remove('open');
  },

  // 7. Navigation Routing
  navigateTo(view, pushState = true) {
    this.currentView = view;

    // Toggle active view containers
    document.querySelectorAll('.view-container').forEach(el => el.classList.remove('active-view'));
    const targetEl = document.getElementById(`${view}-view`);
    if (targetEl) targetEl.classList.add('active-view');

    // Update Nav Pills in Header
    document.querySelectorAll('.nav-pill-btn').forEach(btn => {
      const navTarget = btn.getAttribute('data-nav');
      btn.classList.toggle('active', navTarget === view);
    });

    // Show/hide Header Search Bar based on view
    const headerSearchWrap = document.getElementById('header-search-wrap');
    if (headerSearchWrap) {
      headerSearchWrap.style.display = view === 'home' ? 'none' : 'block';
    }

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update browser URL
    if (pushState) {
      const url = new URL(window.location);
      if (view === 'home') {
        url.search = '';
      } else {
        url.searchParams.set('tab', view);
        if (this.currentQuery) url.searchParams.set('q', this.currentQuery);
      }
      window.history.pushState({ view, query: this.currentQuery }, '', url);
    }
  },

  handleInitialRoute() {
    const params = new URLSearchParams(window.location.search);
    const query = params.get('q');
    const tab = params.get('tab') || 'home';

    if (query) {
      const mode = tab === 'images' ? 'images' : 'all';
      this.executeSearch(query, mode, false);
    } else if (tab === 'images') {
      this.navigateTo('images', false);
    } else if (tab === 'about') {
      this.navigateTo('about', false);
    } else {
      this.navigateTo('home', false);
    }

    window.addEventListener('popstate', (e) => {
      if (e.state) {
        if (e.state.query) {
          this.executeSearch(e.state.query, e.state.view === 'images' ? 'images' : 'all', false);
        } else {
          this.navigateTo(e.state.view || 'home', false);
        }
      } else {
        this.navigateTo('home', false);
      }
    });
  },

  switchTab(tab) {
    this.activeTab = tab;
    if (tab === 'all') {
      this.navigateTo('results');
      if (this.currentQuery) {
        this.executeSearch(this.currentQuery, 'all');
      }
    } else if (tab === 'images') {
      this.navigateTo('images');
      if (this.currentQuery) {
        this.executeImageSearch(this.currentQuery);
      }
    }
  },

  // 8. Main Execution for Search
  async executeSearch(query, tab = 'all', pushState = true) {
    const cleanQuery = query ? query.trim() : '';
    if (!cleanQuery) return;

    this.currentQuery = cleanQuery;
    this.activeTab = tab;
    SearchHistory.add(cleanQuery);

    // Sync input fields
    const mainInput = document.getElementById('main-search-input');
    const headerInput = document.getElementById('header-search-input');
    const imgInput = document.getElementById('images-search-input');
    if (mainInput) mainInput.value = cleanQuery;
    if (headerInput) headerInput.value = cleanQuery;
    if (imgInput) imgInput.value = cleanQuery;

    if (tab === 'images') {
      await this.executeImageSearch(cleanQuery, pushState);
    } else {
      await this.executeTextSearch(cleanQuery, pushState);
    }
  },

  async executeTextSearch(query, pushState = true) {
    this.navigateTo('results', pushState);

    // Set Subnav Tab states
    document.querySelectorAll('.subnav-tab').forEach(tab => {
      const t = tab.getAttribute('data-tab');
      tab.classList.toggle('active', t === 'all');
    });

    const googleTabLink = document.getElementById('google-external-tab');
    if (googleTabLink) {
      googleTabLink.href = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
    }

    // Show custom bouncing star loader
    const resultsContainer = document.getElementById('results-cards-container');
    const sideCol = document.getElementById('results-side-col');
    const statsEl = document.getElementById('results-stats-text');

    if (statsEl) statsEl.textContent = `Discovering curious things for "${query}"... ♡`;
    if (sideCol) sideCol.innerHTML = '';

    if (resultsContainer) {
      resultsContainer.innerHTML = `
        <div class="loader-stars-container animate-fade-in">
          <span class="star-dot">★</span>
          <span class="star-dot">✦</span>
          <span class="star-dot">★</span>
          <span class="star-dot">✧</span>
        </div>
        <p style="text-align: center; color: var(--color-text-muted); font-family: var(--font-heading); font-weight: 600;">
          Gathering live discoveries from across knowledge bases...
        </p>
      `;
    }

    const data = await SearchService.search(query);
    CuteAudio.playPop();

    // Render Stats
    if (statsEl) {
      statsEl.innerHTML = `About <strong>${data.results.length}</strong> discoveries found (${data.duration}s) • Live Knowledge & Web`;
    }

    // Render Main Results
    this.renderTextResults(data, resultsContainer);

    // Render Knowledge Panel if Instant Answer exists or top article has photo
    if (sideCol) {
      this.renderKnowledgePanel(data, sideCol);
    }
  },

  renderTextResults(data, container) {
    if (!container) return;

    if (data.results.length === 0) {
      container.innerHTML = `
        <div class="animate-fade-in" style="text-align: center; padding: 40px 20px; background: var(--bg-card); border: 1.5px dashed var(--card-border); border-radius: var(--radius-lg); margin-top: 10px;">
          <div style="font-size: 3rem; margin-bottom: 12px;">🌸</div>
          <h3 style="font-family: var(--font-heading); font-size: 1.4rem; color: var(--color-text-primary); margin-bottom: 8px;">
            No direct encyclopedia results for "${escapeHtml(data.query)}"
          </h3>
          <p style="color: var(--color-text-secondary); max-width: 480px; margin: 0 auto 24px auto; line-height: 1.55;">
            MiniGoogle's free live knowledge index didn't find an exact match, but you can explore the entire web on Google Search!
          </p>
          <a href="${data.googleFallbackUrl}" target="_blank" rel="noopener noreferrer" class="btn-primary-search cute-btn" style="text-decoration: none; display: inline-flex;">
            🔍 Search on Google for "${escapeHtml(data.query)}" ↗
          </a>
        </div>
      `;
      return;
    }

    let html = '';

    data.results.forEach((item, index) => {
      const delay = (index * 0.05).toFixed(2);
      html += `
        <article class="result-card animate-fade-in" style="animation-delay: ${delay}s;">
          <div class="result-card-main">
            <div class="result-source-row">
              <img class="result-favicon" src="${item.favicon}" alt="" onerror="this.outerHTML='<span class=\\'result-favicon-fallback\\'>🌐</span>'">
              <div class="result-domain-info">
                <span class="result-site-name">${escapeHtml(item.source)}</span>
                <span class="result-url-breadcrumb">${escapeHtml(item.displayUrl)}</span>
              </div>
            </div>
            <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="result-title-link">
              ${escapeHtml(item.title)}
            </a>
            <p class="result-snippet">${escapeHtml(item.snippet)}</p>
            <div class="result-actions-row">
              <a href="${item.url}" target="_blank" rel="noopener noreferrer" class="btn-result-action">
                Visit Website ↗
              </a>
              <button class="btn-result-action" onclick="App.copyToClipboard('${escapeJsString(item.url)}')">
                Copy Link 📋
              </button>
            </div>
          </div>
          ${item.thumbnail ? `
            <div class="result-thumbnail-wrap">
              <img src="${item.thumbnail}" alt="${escapeHtml(item.title)}" loading="lazy">
            </div>
          ` : ''}
        </article>
      `;
    });

    // Fallback Card to Google Web Search at bottom
    html += `
      <div class="google-fallback-card animate-fade-in">
        <div class="fallback-text">
          <h4>Looking for commercial sites, blogs, or forums?</h4>
          <p>Instantly continue your search across the wider web with Google's full web index.</p>
        </div>
        <a href="${data.googleFallbackUrl}" target="_blank" rel="noopener noreferrer" class="btn-google-fallback cute-btn">
          Google Search ↗
        </a>
      </div>
    `;

    container.innerHTML = html;
  },

  renderKnowledgePanel(data, sideCol) {
    if (!sideCol) return;

    // Use instantAnswer or first result with thumbnail
    let panelData = null;

    if (data.instantAnswer) {
      panelData = {
        title: data.instantAnswer.heading,
        subtitle: 'Quick Definition & Answer',
        text: data.instantAnswer.text,
        url: data.instantAnswer.url,
        image: data.instantAnswer.image
      };
    } else if (data.results.length > 0 && data.results[0].thumbnail) {
      panelData = {
        title: data.results[0].title,
        subtitle: 'Featured Discovery',
        text: data.results[0].snippet,
        url: data.results[0].url,
        image: data.results[0].thumbnail
      };
    }

    if (!panelData) {
      sideCol.innerHTML = '';
      return;
    }

    sideCol.innerHTML = `
      <div class="knowledge-panel-card animate-fade-in">
        ${panelData.image ? `<img class="kp-image" src="${panelData.image}" alt="${escapeHtml(panelData.title)}">` : ''}
        <div class="kp-subtitle">✨ ${panelData.subtitle}</div>
        <h3 class="kp-title">${escapeHtml(panelData.title)}</h3>
        <p class="kp-text">${escapeHtml(panelData.text)}</p>
        <a href="${panelData.url}" target="_blank" rel="noopener noreferrer" class="kp-link">
          Read Full Article on Wikipedia ↗
        </a>
      </div>
    `;
  },

  // 9. Real Image Search Execution
  async executeImageSearch(query, pushState = true) {
    this.navigateTo('images', pushState);

    // Set Subnav Tab states
    document.querySelectorAll('.subnav-tab').forEach(tab => {
      const t = tab.getAttribute('data-tab');
      tab.classList.toggle('active', t === 'images');
    });

    const grid = document.getElementById('images-grid');
    const headerTitle = document.getElementById('images-query-title');
    const googleImgBtn = document.getElementById('btn-google-images-fallback');

    if (headerTitle) {
      headerTitle.textContent = `Image Discoveries for "${query}"`;
    }

    if (googleImgBtn) {
      googleImgBtn.href = `https://www.google.com/search?tbm=isch&q=${encodeURIComponent(query)}`;
    }

    if (grid) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 40px 0;">
          <div class="loader-stars-container">
            <span class="star-dot">★</span>
            <span class="star-dot">✦</span>
            <span class="star-dot">★</span>
            <span class="star-dot">✧</span>
          </div>
          <p style="color: var(--color-text-muted); font-family: var(--font-heading); font-weight: 600;">
            Curating aesthetic visual discoveries from Wikimedia & Media libraries...
          </p>
        </div>
      `;
    }

    const data = await ImageService.searchImages(query);
    CuteAudio.playPop();

    if (!grid) return;

    if (data.results.length === 0) {
      grid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 50px 20px; background: var(--bg-card); border-radius: var(--radius-lg); border: 1.5px dashed var(--card-border);">
          <div style="font-size: 3rem; margin-bottom: 12px;">🖼️</div>
          <h3 style="font-family: var(--font-heading); font-size: 1.4rem; margin-bottom: 8px;">
            No direct open-license photos found for "${escapeHtml(query)}"
          </h3>
          <p style="color: var(--color-text-secondary); margin-bottom: 20px;">
            You can find millions of web photos directly on Google Images:
          </p>
          <a href="${data.googleImagesUrl}" target="_blank" rel="noopener noreferrer" class="btn-primary-search cute-btn" style="text-decoration: none; display: inline-flex;">
            Open in Google Images ↗
          </a>
        </div>
      `;
      return;
    }

    let html = '';
    data.results.forEach((img, idx) => {
      html += `
        <div class="image-card animate-fade-in" style="animation-delay: ${(idx * 0.04).toFixed(2)}s;" onclick="App.openLightbox('${escapeJsString(img.imageUrl)}', '${escapeJsString(img.title)}', '${escapeJsString(img.sourceUrl)}', '${escapeJsString(img.sourceTitle)}')">
          <div class="image-card-img-wrap">
            <img src="${img.imageUrl}" alt="${escapeHtml(img.title)}" loading="lazy">
            <div class="image-card-overlay">
              <div class="image-card-title">${escapeHtml(img.title)}</div>
              <div class="image-card-source">
                <span>${escapeHtml(img.sourceDomain)}</span>
                <span>Click to view ↗</span>
              </div>
            </div>
          </div>
          <div class="image-card-info-bar">
            <span class="image-card-desc-text">${escapeHtml(img.title)}</span>
            <a href="${img.sourceUrl}" target="_blank" rel="noopener noreferrer" class="btn-open-src" onclick="event.stopPropagation()">
              Source ↗
            </a>
          </div>
        </div>
      `;
    });

    grid.innerHTML = html;
  },

  openLightbox(imgUrl, title, srcUrl, srcTitle) {
    const modal = document.getElementById('lightbox-modal');
    const imgEl = document.getElementById('lightbox-img');
    const titleEl = document.getElementById('lightbox-title');
    const srcLink = document.getElementById('lightbox-source-link');

    if (!modal) return;

    if (imgEl) imgEl.src = imgUrl;
    if (titleEl) titleEl.textContent = title;
    if (srcLink) {
      srcLink.href = srcUrl;
      srcLink.textContent = `Open Original Source (${srcTitle}) ↗`;
    }

    CuteAudio.playPop();
    modal.classList.add('open');
  },

  // 10. History Drawer
  openHistoryDrawer() {
    const backdrop = document.getElementById('history-modal-backdrop');
    if (!backdrop) return;
    this.renderHistoryList();
    backdrop.classList.add('open');
  },

  renderHistoryList() {
    const listEl = document.getElementById('history-list');
    if (!listEl) return;

    const history = SearchHistory.getHistory();
    if (history.length === 0) {
      listEl.innerHTML = `
        <div class="history-empty-state">
          <div style="font-size: 2.2rem; margin-bottom: 8px;">🌸</div>
          <p>No recent searches yet!</p>
          <p style="font-size: 0.85rem; margin-top: 4px;">Searches you perform will be saved here on your device.</p>
        </div>
      `;
      return;
    }

    let html = '';
    history.forEach(item => {
      html += `
        <div class="history-list-item" onclick="App.searchFromHistory('${escapeJsString(item.query)}')">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="color: var(--color-lilac-accent);">🕒</span>
            <div>
              <div style="font-weight: 600; font-size: 0.95rem;">${escapeHtml(item.query)}</div>
              <div style="font-size: 0.75rem; color: var(--color-text-muted);">${escapeHtml(item.dateStr)}</div>
            </div>
          </div>
          <button class="dropdown-item-remove" onclick="event.stopPropagation(); App.removeFromHistory('${escapeJsString(item.query)}')">
            ✕
          </button>
        </div>
      `;
    });

    listEl.innerHTML = html;
  },

  searchFromHistory(query) {
    CuteAudio.playPop();
    const backdrop = document.getElementById('history-modal-backdrop');
    if (backdrop) backdrop.classList.remove('open');
    this.executeSearch(query, 'all');
  },

  removeFromHistory(query) {
    CuteAudio.playPop();
    SearchHistory.remove(query);
    this.renderHistoryList();
  },

  copyToClipboard(text) {
    CuteAudio.playPop();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      this.showToast('Link copied to clipboard! 📋');
    }
  },

  showToast(msg) {
    let toast = document.getElementById('app-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'app-toast';
      toast.style.cssText = `
        position: fixed;
        bottom: 24px;
        right: 24px;
        background: var(--bg-card-solid);
        color: var(--color-text-primary);
        border: 1.5px solid var(--color-lavender-accent);
        border-radius: var(--radius-full);
        padding: 10px 22px;
        box-shadow: var(--shadow-lg);
        font-family: var(--font-heading);
        font-weight: 700;
        font-size: 0.95rem;
        z-index: 999;
        transition: all 0.3s ease;
      `;
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.style.opacity = '1';
    toast.style.transform = 'translateY(0)';
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
    }, 2400);
  }
};

// Utilities
function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsString(str) {
  if (!str) return '';
  return String(str).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"');
}

// Initialize on DOM Ready
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});

