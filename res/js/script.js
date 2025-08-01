document.addEventListener('DOMContentLoaded', () => {
    // Replace with your Google Fonts API key
    const API_KEY = 'AIzaSyBHDxEhlcQiBKv3GnZC71TaKgp40ZNXmBc';

    // DOM Elements
    const fontPreviewPanel = document.getElementById('font-preview-panel');
    const fontSearch = document.getElementById('font-search');
    const categoryFilters = document.querySelectorAll('#collapse-category .form-check-input');
    const sortBy = document.getElementById('sort-by');
    const prevPageBtn = document.getElementById('prev-page-btn');
    const nextPageBtn = document.getElementById('next-page-btn');
    const pageInfoSpan = document.getElementById('page-info');
    const themeToggle = document.getElementById('theme-toggle');
    const layoutToggle = document.getElementById('layout-toggle');
    const clearFiltersBtn = document.getElementById('clear-filters');
    const globalPreviewText = document.getElementById('global-preview-text');
    const loadingIndicator = document.getElementById('loading');
    const compareBtn = document.getElementById('compare-btn');
    const compareCount = document.getElementById('compare-count');
    const compareContainer = document.getElementById('compare-fonts-container');
    const previewElementGroup = document.getElementById('preview-element-group');
    const shareLinkBtn = document.getElementById('share-link-btn');
    const toastEl = document.getElementById('app-toast');
    const toast = new bootstrap.Toast(toastEl);
    const glyphModal = new bootstrap.Modal(document.getElementById('glyph-modal'));
    const glyphModalTitle = document.getElementById('glyph-modal-title');
    const glyphModalBody = document.getElementById('glyph-modal-body');
    const layoutDemoModal = new bootstrap.Modal(document.getElementById('layout-demo-modal'));
    const layoutDemoFontName = document.getElementById('layout-demo-font-name');
    const demoPageContainer = document.getElementById('demo-page-container');
    const exportFavoritesBtn = document.getElementById('export-favorites-json');
    const exportSettingsBtn = document.getElementById('export-settings-json');
    const importSettingsBtn = document.getElementById('import-settings-btn-label');
    const importSettingsFile = document.getElementById('import-settings-file');

    // Mobile Elements
    const fontSearchMobile = document.getElementById('font-search-mobile');
    const categoryFiltersMobile = document.querySelectorAll('#collapse-category-mobile .form-check-input');
    const sortByMobile = document.getElementById('sort-by-mobile');
    const clearFiltersBtnMobile = document.getElementById('clear-filters-mobile');

    // State Variables
    let allFonts = [];
    let favorites = [];
    let compareList = [];
    let currentTheme = 'warm-light';
    let currentLayout = 'grid';
    let currentPreviewElement = 'p';
    let isLoading = false;
    let debounceTimer;
    let currentPage = 1;
    const fontsPerPage = 12;
    let totalPages = 0;
    let filteredFontsCache = [];

    // Initialize app
    const init = () => {
        loadStateFromStorage();
        applyTheme(currentTheme);
        const initialLayout = window.innerWidth < 992 ? 'list' : (localStorage.getItem('layout') || 'grid');
        applyLayout(initialLayout, false);
        loadStateFromURL();
        addEventListeners();
        fetchFonts();
        const tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
        tooltipTriggerList.map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));
    };

    const loadStateFromStorage = () => {
        currentTheme = localStorage.getItem('theme') || 'warm-light';
        globalPreviewText.value = localStorage.getItem('previewText') || 'The quick brown fox jumps over the lazy dog.';
        favorites = JSON.parse(localStorage.getItem('favoriteFonts')) || [];
    };

    const applyTheme = (theme) => {
        document.documentElement.setAttribute('data-bs-theme', theme);
        themeToggle.innerHTML = theme === 'warm-light' ? '<i class="bi bi-moon-stars-fill fs-5"></i>' : '<i class="bi bi-sun-fill fs-5"></i>';
        currentTheme = theme;
    };

    const applyLayout = (layout, shouldRender = false) => {
        layoutToggle.innerHTML = layout === 'grid' ? '<i class="bi bi-list fs-5"></i>' : '<i class="bi bi-grid-3x3-gap-fill fs-5"></i>';
        currentLayout = layout;
        if (shouldRender) {
            renderFonts();
        }
    };

    /**
     * Fetches fonts from Google Fonts API and updates the UI
     * Handles loading states and error cases
     */
    const fetchFonts = async () => {
        if (isLoading) return;
        isLoading = true;
        loadingIndicator.style.display = 'block';
        fontPreviewPanel.style.display = 'none';

        if (API_KEY === 'YOUR_GOOGLE_FONTS_API_KEY' || !API_KEY.startsWith('AIza')) {
            loadingIndicator.innerHTML = `<div class="alert alert-danger" role="alert"><h4 class="alert-heading"><i class="bi bi-exclamation-triangle-fill me-2"></i>Configuration Required</h4><p>Please provide a valid Google Fonts API key in <strong>res/js/script.js</strong> to fetch and display fonts.</p></div>`;
            isLoading = false;
            return;
        }

        try {
            const sortMethod = sortBy.value;
            const response = await fetch(`https://www.googleapis.com/webfonts/v1/webfonts?key=${API_KEY}&sort=${sortMethod}`);
            if (!response.ok) throw new Error(`API Error: ${response.statusText}. Check your API key and network connection.`);
            const data = await response.json();
            allFonts = data.items;
            currentPage = 1;
            renderFonts();
        } catch (error) {
            console.error("Failed to fetch Google Fonts:", error);
            loadingIndicator.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
        } finally {
            isLoading = false;
            if (allFonts.length > 0) {
                loadingIndicator.style.display = 'none';
                fontPreviewPanel.style.display = 'flex';
                fontPreviewPanel.classList.add('row');
            }
        }
    };

    /**
     * Renders the filtered fonts in the preview panel
     * Handles pagination and layout modes
     */
    const renderFonts = () => {
        filteredFontsCache = getFilteredFonts();
        totalPages = Math.ceil(filteredFontsCache.length / fontsPerPage);
        if (currentPage > totalPages && totalPages > 0) currentPage = totalPages;
        if (currentPage < 1) currentPage = 1;

        const startIndex = (currentPage - 1) * fontsPerPage;
        const fontsToRender = filteredFontsCache.slice(startIndex, startIndex + fontsPerPage);

        fontPreviewPanel.innerHTML = '';
        fontPreviewPanel.className = 'row g-4'; // Reset classes
        if (currentLayout === 'list') {
            fontPreviewPanel.classList.add('row-cols-1');
        } else {
            fontPreviewPanel.classList.add('row-cols-1', 'row-cols-md-2', 'row-cols-lg-3');
        }

        if (fontsToRender.length === 0) {
            fontPreviewPanel.innerHTML = '<p class="text-center col-12 text-muted mt-4">No fonts match your criteria.</p>';
        } else {
            fontsToRender.forEach(font => {
                fontPreviewPanel.appendChild(createFontCard(font));
                loadFontStylesheet(font.family);
            });
        }
        updatePaginationControls();
        updateFavoritesUI();
        updateCompareUI();
    };

    /**
     * Filters fonts based on search term and selected categories
     * @returns {Array} Filtered array of font objects
     */
    const getFilteredFonts = () => {
        const searchTerm = fontSearch.value.toLowerCase();
        const selectedCategories = Array.from(categoryFilters).filter(cb => cb.checked).map(cb => cb.value);
        return allFonts.filter(font =>
            font.family.toLowerCase().includes(searchTerm) && selectedCategories.includes(font.category)
        );
    };

    /**
     * Creates a font preview card with controls
     * @param {Object} font Font object containing family and variants
     * @returns {HTMLElement} Card element
     */
    const createFontCard = (font) => {
        const col = document.createElement('div');
        col.className = 'col';
        const card = document.createElement('div');
        card.className = 'card h-100 shadow-sm';
        card.dataset.fontFamily = font.family;

        const fontSpecimenUrl = `https://fonts.google.com/specimen/${font.family.replace(/ /g, '+')}`;
        const previewText = escapeHtml(globalPreviewText.value);
        let previewHTML;
        switch (currentPreviewElement) {
            case 'h1':
                previewHTML = `<h1 class="font-card-preview" style="font-family:'${font.family}';">${previewText}</h1>`;
                break;
            case 'card':
                previewHTML = `<div class="p-3 bg-body-tertiary flex-grow-1 d-flex align-items-center justify-content-center"><div class="card" style="font-family:'${font.family}'; width: 100%;"><div class="card-body"><h5 class="card-title">${font.family}</h5><p class="card-text">${previewText.substring(0, 100)}</p><a href="#" class="btn btn-primary btn-sm" style="font-family:'${font.family}';">Button</a></div></div></div>`;
                break;
            default:
                previewHTML = `<div class="font-card-preview" style="font-family:'${font.family}';">${previewText}</div>`;
        }

        card.innerHTML = `
            <div class="card-body p-3 d-flex flex-column">
                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h6 class="fw-bold mb-0 text-truncate pe-2">${font.family}</h6>
                    <div class="controls d-flex">
                        <button class="btn btn-sm btn-outline-secondary favorite-btn border-0" title="Favorite"><i class="bi bi-star"></i></button>
                        <button class="btn btn-sm btn-outline-secondary compare-checkbox border-0" title="Compare"><i class="bi bi-check-circle"></i></button>
                    </div>
                </div>

                ${previewHTML}

                <div class="card-controls pt-3 mt-auto">
                    <div class="vstack gap-3">
                        <div class="d-flex align-items-center gap-3">
                            <input type="range" class="form-range font-size-slider" min="12" max="96" value="40" title="Font Size">
                            <select class="form-select form-select-sm font-weight-select w-auto" title="Font Weight">
                                ${font.variants.map(v => `<option value="${v === 'regular' || v === 'italic' ? 400 : v.replace('italic', '')}">${v}</option>`).join('')}
                            </select>
                        </div>
                        <div class="d-grid gap-2">
                            <a href="${fontSpecimenUrl}" target="_blank" class="btn btn-sm btn-primary">
                                <i class="bi bi-download me-2"></i>Download
                            </a>
                            <div class="btn-group" role="group">
                                <button class="btn btn-sm btn-outline-secondary layout-demo-btn" title="Layout Demo"><i class="bi bi-layout-text-window-reverse"></i></button>
                                <button class="btn btn-sm btn-outline-secondary copy-css-btn" title="Copy CSS"><i class="bi bi-clipboard"></i></button>
                                <!-- NEW BUTTON TO COPY @IMPORT TAG -->
                                <button class="btn btn-sm btn-outline-secondary copy-import-btn" title="Copy @import Rule"><i class="bi bi-code-slash"></i></button>
                                <button class="btn btn-sm btn-outline-secondary glyph-btn" title="View Glyphs"><i class="bi bi-grid-1x2"></i></button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;
        col.appendChild(card);
        return col;
    };

    /**
     * Loads font stylesheet from Google Fonts CDN
     * @param {string} fontFamily Name of the font to load
     */
    const loadFontStylesheet = (fontFamily) => {
        const fontId = `font-link-${fontFamily.replace(/ /g, '-')}`;
        if (document.getElementById(fontId)) return;
        const link = document.createElement('link');
        link.id = fontId;
        link.rel = 'stylesheet';
        link.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(/ /g, '+')}:ital,wght@0,100..900;1,100..900&display=swap`;
        document.head.appendChild(link);
    };

    /**
     * Synchronizes filter controls between desktop and mobile interfaces
     * @param {HTMLElement} sourceElement Source checkbox element
     * @param {NodeList} targetElements Target checkbox elements to sync
     */
    const syncFilterControls = (sourceElement, targetElements) => {
        targetElements.forEach(targetCb => {
            if (targetCb.value === sourceElement.value) {
                targetCb.checked = sourceElement.checked;
            }
        });
    };

    const addEventListeners = () => {
        // Theme and layout controls
        themeToggle.addEventListener('click', (e) => { e.preventDefault(); const newTheme = currentTheme === 'warm-light' ? 'warm-dark' : 'warm-light'; applyTheme(newTheme); localStorage.setItem('theme', newTheme); });
        layoutToggle.addEventListener('click', (e) => { e.preventDefault(); const newLayout = currentLayout === 'grid' ? 'list' : 'grid'; applyLayout(newLayout, true); localStorage.setItem('layout', newLayout); });

        // Quick search shortcut (press '/' to focus search)
        window.addEventListener('keydown', (e) => { if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); fontSearch.focus(); } });

        // Desktop filter controls with mobile sync
        fontSearch.addEventListener('input', () => { clearTimeout(debounceTimer); debounceTimer = setTimeout(() => { fontSearchMobile.value = fontSearch.value; currentPage = 1; renderFonts(); }, 300); });
        sortBy.addEventListener('change', () => { sortByMobile.value = sortBy.value; fetchFonts(); });
        categoryFilters.forEach(cb => cb.addEventListener('change', () => { syncFilterControls(cb, categoryFiltersMobile); currentPage = 1; renderFonts(); }));
        clearFiltersBtn.addEventListener('click', () => { fontSearch.value = ''; fontSearchMobile.value = ''; categoryFilters.forEach(cb => cb.checked = true); categoryFiltersMobile.forEach(cb => cb.checked = true); currentPage = 1; renderFonts(); });

        // Mobile filter controls with desktop sync
        fontSearchMobile.addEventListener('input', () => { clearTimeout(debounceTimer); debounceTimer = setTimeout(() => { fontSearch.value = fontSearchMobile.value; currentPage = 1; renderFonts(); }, 300); });
        sortByMobile.addEventListener('change', () => { sortBy.value = sortByMobile.value; fetchFonts(); });
        categoryFiltersMobile.forEach(cb => cb.addEventListener('change', () => { syncFilterControls(cb, categoryFilters); currentPage = 1; renderFonts(); }));
        clearFiltersBtnMobile.addEventListener('click', () => { clearFiltersBtn.click(); });

        // Preview text and element controls
        globalPreviewText.addEventListener('input', () => { document.querySelectorAll('.font-card-preview').forEach(p => p.textContent = globalPreviewText.value); localStorage.setItem('previewText', globalPreviewText.value); });
        previewElementGroup.addEventListener('change', (e) => { currentPreviewElement = e.target.value; renderFonts(); });

        // Font card interaction handlers
        fontPreviewPanel.addEventListener('input', handleCardInput);
        fontPreviewPanel.addEventListener('click', handleCardClick);

        // Pagination controls
        prevPageBtn.addEventListener('click', () => goToPage(currentPage - 1));
        nextPageBtn.addEventListener('click', () => goToPage(currentPage + 1));

        // Import/Export functionality
        exportFavoritesBtn.addEventListener('click', handleExportFavorites);
        exportSettingsBtn.addEventListener('click', handleExportSettings);
        importSettingsBtn.addEventListener('click', () => importSettingsFile.click());
        importSettingsFile.addEventListener('change', handleImportSettings);
    };

    // Handles font size and weight changes within font cards
    function handleCardInput(e) {
        const card = e.target.closest('.card'); if (!card) return;
        const previewEl = card.querySelector('.font-card-preview, .card-body > .card'); // Target both preview types
        if (!previewEl) return;

        if (e.target.classList.contains('font-size-slider')) {
            previewEl.style.fontSize = `${e.target.value}px`;
        }
        if (e.target.classList.contains('font-weight-select')) {
            const selectedOption = e.target.selectedOptions[0].text;
            previewEl.style.fontWeight = e.target.value;
            previewEl.style.fontStyle = selectedOption.includes('italic') ? 'italic' : 'normal';
        }
    }

    // Handles various button clicks within font cards
    function handleCardClick(e) {
        const btn = e.target.closest('button, a'); if (!btn) return;
        const card = btn.closest('.card'); if (!card) return;
        const fontFamily = card.dataset.fontFamily;

        if (btn.classList.contains('favorite-btn')) toggleFavorite(fontFamily);
        else if (btn.classList.contains('compare-checkbox')) toggleCompare(fontFamily);
        else if (btn.classList.contains('copy-css-btn')) {
            const weight = card.querySelector('.font-weight-select').value;
            const style = card.querySelector('.font-weight-select').selectedOptions[0].text.includes('italic') ? 'font-style: italic;' : '';
            const category = allFonts.find(f => f.family === fontFamily)?.category || 'sans-serif';
            const css = `font-family: '${fontFamily}', ${category};\nfont-weight: ${weight};\n${style}`.trim();
            navigator.clipboard.writeText(css).then(() => showToast('Copied!', 'CSS rule copied.'));
        } else if (btn.classList.contains('copy-import-btn')) {
            const encodedFontName = fontFamily.replace(/ /g, '+');
            const importUrl = `https://fonts.googleapis.com/css2?family=${encodedFontName}:ital,wght@0,100..900;1,100..900&display=swap`;
            const importRule = `@import url('${importUrl}');`;
            navigator.clipboard.writeText(importRule).then(() => showToast('Copied!', '@import rule copied.'));

        }
        else if (btn.classList.contains('glyph-btn')) showGlyphModal(fontFamily);
        else if (btn.classList.contains('layout-demo-btn')) {
            const fontSize = parseInt(card.querySelector('.font-size-slider').value);
            showLayoutDemoModal(fontFamily, globalPreviewText.value, fontSize);
        }
    }

    // Manages favorite fonts list
    const toggleFavorite = (fontFamily) => {
        const index = favorites.indexOf(fontFamily);
        if (index > -1) favorites.splice(index, 1);
        else favorites.push(fontFamily);
        localStorage.setItem('favoriteFonts', JSON.stringify(favorites));
        updateFavoritesUI();
    };

    // Updates UI elements for favorite fonts
    const updateFavoritesUI = () => {
        document.querySelectorAll('.favorite-btn').forEach(btn => {
            const card = btn.closest('.card');
            if (card) {
                const isFav = favorites.includes(card.dataset.fontFamily);
                btn.classList.toggle('active', isFav);
                btn.classList.toggle('btn-warning', isFav);
                btn.classList.toggle('btn-outline-secondary', !isFav);
                btn.innerHTML = isFav ? '<i class="bi bi-star-fill"></i>' : '<i class="bi bi-star"></i>';
            }
        });
    };

    // Manages font comparison list
    const toggleCompare = (fontFamily) => {
        const index = compareList.indexOf(fontFamily);
        if (index > -1) compareList.splice(index, 1);
        else compareList.push(fontFamily);
        updateCompareUI();
    };

    // Updates UI elements for font comparison
    const updateCompareUI = () => {
        compareCount.textContent = compareList.length;
        compareBtn.disabled = compareList.length < 2;
        document.querySelectorAll('.compare-checkbox').forEach(btn => {
            const card = btn.closest('.card');
            if (card) {
                const isComp = compareList.includes(card.dataset.fontFamily);
                btn.classList.toggle('active', isComp);
                btn.classList.toggle('btn-info', isComp);
                btn.classList.toggle('btn-outline-secondary', !isComp);
                btn.innerHTML = isComp ? '<i class="bi bi-check-circle-fill"></i>' : '<i class="bi bi-check-circle"></i>';
            }
        });
        renderCompareModal();
    };

    // Renders the font comparison modal
    const renderCompareModal = () => {
        compareContainer.innerHTML = '';
        if (compareList.length === 0) {
            compareContainer.innerHTML = '<p class="text-center col-12 text-muted">Select 2 or more fonts to compare them here.</p>';
            return;
        }
        compareList.forEach(fam => {
            const font = allFonts.find(f => f.family === fam);
            if (font) {
                const col = document.createElement('div');
                col.className = 'col-lg-6';
                col.innerHTML = `
                    <div class="card h-100">
                        <div class="card-header d-flex justify-content-between align-items-center">
                            ${font.family}
                            <button type="button" class="btn-close remove-from-compare" data-font="${font.family}" aria-label="Remove"></button>
                        </div>
                        <div class="card-body">
                            <p class="p-0" style="font-family: '${font.family}'; font-size: 2rem; overflow-wrap: break-word;">${globalPreviewText.value}</p>
                        </div>
                    </div>`;
                compareContainer.appendChild(col);
                loadFontStylesheet(fam);
            }
        });
        compareContainer.querySelectorAll('.remove-from-compare').forEach(btn => {
            btn.addEventListener('click', e => toggleCompare(e.target.dataset.font));
        });
    };

    /**
     * Shows a layout demo modal with the selected font applied to various UI elements
     * @param {string} fontFamily - The font family to demonstrate
     * @param {string} text - Preview text to display
     * @param {number} size - Base font size in pixels
     */
    const showLayoutDemoModal = (fontFamily, text, size) => {
        layoutDemoFontName.textContent = fontFamily;
        loadFontStylesheet(fontFamily);
        const content = `
            <div class="demo-navbar" style="font-family: '${fontFamily}';">
                <div class="fw-bold">Your Brand</div>
                <div class="d-flex gap-3"><a href="#" class="text-white">Home</a><a href="#" class="text-white">About</a></div>
            </div>
            <div class="demo-hero" style="font-family: '${fontFamily}';">
                <h1 style="font-size: ${Math.max(30, size * 1.5)}px;">${text.substring(0, 50)}</h1>
                <p style="font-size: ${Math.max(16, size * 0.75)}px;">This is a subtitle or a short description using the selected font.</p>
                <button class="btn btn-primary" style="font-family: '${fontFamily}';">Call to Action</button>
            </div>`;
        demoPageContainer.innerHTML = content;
        layoutDemoModal.show();
    };

    /**
     * Exports favorite fonts list as a JSON file
     */
    function handleExportFavorites() {
        if (favorites.length === 0) return showToast('Export Failed', 'No favorite fonts to export.');
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(favorites, null, 2));
        const dl = document.createElement('a');
        dl.setAttribute("href", dataStr);
        dl.setAttribute("download", `font_favorites_${new Date().toISOString().split('T')[0]}.json`);
        dl.click();
    }

    /**
     * Exports all app settings as a JSON file
     * Including theme, layout, favorites, and filter preferences
     */
    function handleExportSettings() {
        const settings = {
            version: 1.2,
            theme: currentTheme,
            layout: currentLayout,
            favorites,
            previewText: globalPreviewText.value,
            search: fontSearch.value,
            sortBy: sortBy.value,
            categories: Array.from(categoryFilters).filter(cb => cb.checked).map(cb => cb.value),
            previewElement: currentPreviewElement
        };
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings, null, 2));
        const dl = document.createElement('a');
        dl.setAttribute("href", dataStr);
        dl.setAttribute("download", `font_previewer_settings_${new Date().toISOString().split('T')[0]}.json`);
        dl.click();
    }

    /**
     * Imports settings from a JSON file and applies them
     * @param {Event} event - File input change event
     */
    function handleImportSettings(event) {
        const file = event.target.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onload = function (e) {
            try {
                const settings = JSON.parse(e.target.result);

                applyTheme(settings.theme || 'warm-light');
                applyLayout(settings.layout || 'grid', false); // Don't re-render yet

                favorites = settings.favorites || [];
                globalPreviewText.value = settings.previewText || 'The quick brown fox jumps over the lazy dog.';
                fontSearch.value = settings.search || '';
                sortBy.value = settings.sortBy || 'popularity';
                currentPreviewElement = settings.previewElement || 'p';

                // Sync all controls
                fontSearchMobile.value = fontSearch.value;
                sortByMobile.value = sortBy.value;
                document.querySelector(`input[name="preview-element"][value="${currentPreviewElement}"]`).checked = true;
                if (settings.categories) {
                    categoryFilters.forEach(cb => cb.checked = settings.categories.includes(cb.value));
                    categoryFiltersMobile.forEach(cb => cb.checked = settings.categories.includes(cb.value));
                }

                // Save to local storage
                localStorage.setItem('theme', currentTheme);
                localStorage.setItem('layout', currentLayout);

                showToast('Success!', 'Settings imported successfully. Refreshing font list...');
                fetchFonts(); // Now fetch and render with all new settings
            } catch (err) {
                showToast('Import Error', 'The selected file was not valid.');
                console.error(err);
            }
        };
        reader.readAsText(file);
        event.target.value = ''; // Reset file input
    }

    // --- Utility Functions ---
    /**
     * Updates pagination controls state and text
     */
    const updatePaginationControls = () => {
        pageInfoSpan.textContent = totalPages > 0 ? `Page ${currentPage} of ${totalPages}` : 'No pages';
        prevPageBtn.parentElement.classList.toggle('disabled', currentPage <= 1);
        nextPageBtn.parentElement.classList.toggle('disabled', currentPage >= totalPages);
    };

    /**
     * Navigates to specified page number
     * @param {number} page - Target page number
     */
    const goToPage = (page) => {
        if (page < 1 || page > totalPages || page === currentPage) return;
        currentPage = page;
        renderFonts();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    /**
     * Sanitizes HTML string to prevent XSS
     * @param {string} unsafe - Raw HTML string
     * @returns {string} Escaped HTML string
     */
    const escapeHtml = (unsafe) => unsafe.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");

    /**
     * Displays a toast notification
     * @param {string} title - Toast title
     * @param {string} message - Toast message
     */
    const showToast = (title, message) => {
        document.getElementById('toast-title').textContent = title;
        document.getElementById('toast-body').textContent = message;
        toast.show();
    };

    /**
     * Loads initial state from URL parameters
     */
    const loadStateFromURL = () => {
        const p = new URLSearchParams(window.location.search);
        if (p.has('text')) globalPreviewText.value = p.get('text');
        if (p.has('search')) {
            fontSearch.value = p.get('search');
            fontSearchMobile.value = p.get('search');
        }
        if (p.has('sort')) {
            sortBy.value = p.get('sort');
            sortByMobile.value = p.get('sort');
        }
    };

    /**
     * Shows modal with font glyph preview
     * @param {string} fontFamily - Font family to display glyphs for
     */
    const showGlyphModal = (fontFamily) => {
        glyphModalTitle.textContent = `Glyphs for ${fontFamily}`;
        glyphModalBody.style.fontFamily = `'${fontFamily}'`;
        glyphModalBody.textContent = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ\nabcdefghijklmnopqrstuvwxyz\n0123456789\n"!"(%)[#]{@}/&<-+÷×=>®©$€£¥¢:;,.*';
        glyphModal.show();
    };

    // Initialize application
    init();
});