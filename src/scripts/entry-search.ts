import { createWithBase } from '../utils/format';

type IndexItem = {
  slug: string;
  title: string;
  description: string;
  tags: string[];
  text: string;
  date: string | null;
};

const searchRoot = document.querySelector<HTMLElement>('[data-entry-search]');
if (searchRoot) {
  const input = searchRoot.querySelector<HTMLInputElement>('[data-entry-search-input]');
  const toggleBtn = searchRoot.querySelector<HTMLButtonElement>('[data-entry-search-toggle]');
  const panel = searchRoot.querySelector<HTMLElement>('[data-entry-search-panel]');
  const statusEl = document.querySelector<HTMLDivElement>('[data-entry-search-status]');
  const indexUrlRaw = (searchRoot.dataset.indexUrl ?? '').trim();
  const sectionSelector = (searchRoot.dataset.sectionSelector ?? '').trim();

  const base = import.meta.env.BASE_URL ?? '/';
  const withBase = createWithBase(base);
  const indexUrl = indexUrlRaw ? withBase(indexUrlRaw) : '';

  const items = Array.from(document.querySelectorAll<HTMLElement>('[data-entry-item]')).map((el) => ({
    el,
    slug: (el.getAttribute('data-slug') || '').trim()
  }));

  const sections = sectionSelector
    ? Array.from(document.querySelectorAll<HTMLElement>(sectionSelector))
    : [];

  // Store reference to the container that holds the archive sections
  const archiveContainer = sections[0]?.parentElement || document.querySelector('.list') || statusEl?.parentElement;

  // Store original pagination
  const pagination = document.querySelector<HTMLElement>('.pagination');

  let injectedContainer: HTMLElement | null = null;
  let isTagFiltered = false;

  const setStatus = (text: string) => {
    if (!statusEl) return;
    if (statusEl.textContent === text) return;
    statusEl.textContent = text;
  };

  const showAll = () => {
    for (const { el } of items) {
      el.style.display = '';
    }
  };

  const syncSections = (hasQuery: boolean) => {
    if (!sections.length) return;
    for (const section of sections) {
      const sectionItems = Array.from(section.querySelectorAll<HTMLElement>('[data-entry-item]'));
      const hasVisible = sectionItems.some((el) => el.style.display !== 'none');
      section.hidden = hasQuery && !hasVisible;
    }
  };

  const buildHay = (item: IndexItem) => {
    const tags = Array.isArray(item.tags) ? item.tags.join(' ') : '';
    return `${item.title ?? ''} ${item.description ?? ''} ${tags} ${item.text ?? ''}`.toLowerCase();
  };

  let indexPromise: Promise<IndexItem[] | null> | null = null;
  let indexCache: IndexItem[] | null = null;
  let indexHay: Map<string, string> | null = null;
  let indexFailed = false;

  const isOpen = () => searchRoot.classList.contains('is-open');

  const setOpen = (open: boolean) => {
    if (open) {
      searchRoot.classList.add('is-open');
    } else {
      searchRoot.classList.remove('is-open');
    }
    toggleBtn?.setAttribute('aria-expanded', open ? 'true' : 'false');
    panel?.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (input) input.tabIndex = open ? 0 : -1;
  };

  const setDegradedMode = () => {
    if (input) {
      input.placeholder = 'Error al cargar el índice';
      input.disabled = true;
      input.setAttribute('aria-disabled', 'true');
    }
    if (toggleBtn) {
      toggleBtn.disabled = true;
      toggleBtn.setAttribute('aria-disabled', 'true');
    }
    setStatus('Error al cargar el índice, búsqueda deshabilitada');
    showAll();
    syncSections(false);
  };

  const loadIndex = async () => {
    if (!indexUrl) return null;
    if (indexCache) return indexCache;
    if (indexFailed) return null;
    if (!indexPromise) {
      setStatus('Cargando índice...');
      indexPromise = fetch(indexUrl)
        .then((r) => {
          if (!r.ok) throw new Error('index fetch failed');
          return r.json();
        })
        .then((data) => {
          if (!Array.isArray(data)) throw new Error('index data invalid');
          indexCache = data as IndexItem[];
          indexHay = new Map(indexCache.map((item) => [item.slug, buildHay(item)]));
          setStatus('');
          return indexCache;
        })
        .catch(() => {
          indexFailed = true;
          setDegradedMode();
          return null;
        });
    }
    return indexPromise;
  };

  const formatDate = (dateStr: string | null): string => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${mm}-${dd}`;
  };

  const formatDateFull = (dateStr: string | null): string => {
    if (!dateStr) return '';
    return dateStr.slice(0, 10);
  };

  const showOriginalContent = () => {
    // Remove injected results
    if (injectedContainer) {
      injectedContainer.remove();
      injectedContainer = null;
    }
    // Show original sections
    for (const section of sections) {
      (section as HTMLElement).style.display = '';
      section.hidden = false;
    }
    // Show pagination
    if (pagination) pagination.style.display = '';
    isTagFiltered = false;
  };

  const hideOriginalContent = () => {
    for (const section of sections) {
      (section as HTMLElement).style.display = 'none';
    }
    if (pagination) pagination.style.display = 'none';
  };

  // Render all matching results from JSON index grouped by year
  const renderTagResults = (matchedItems: IndexItem[], tag: string) => {
    hideOriginalContent();

    if (injectedContainer) {
      injectedContainer.remove();
    }

    injectedContainer = document.createElement('div');
    injectedContainer.className = 'tag-results';

    // Group by year
    const byYear = new Map<number, IndexItem[]>();
    for (const item of matchedItems) {
      const year = item.date ? new Date(item.date).getFullYear() : 0;
      if (!byYear.has(year)) byYear.set(year, []);
      byYear.get(year)!.push(item);
    }

    // Sort years descending
    const years = Array.from(byYear.keys()).sort((a, b) => b - a);

    for (const year of years) {
      const yearItems = byYear.get(year)!;
      const section = document.createElement('section');

      const h2 = document.createElement('h2');
      h2.className = 'archive-year';
      h2.textContent = String(year);
      section.appendChild(h2);

      const list = document.createElement('div');
      list.className = 'archive-list';

      for (const item of yearItems) {
        const row = document.createElement('div');
        row.className = 'archive-row';

        const titleDiv = document.createElement('div');
        titleDiv.className = 'archive-title';
        const a = document.createElement('a');
        a.href = withBase(`/archive/${item.slug}/`);
        a.textContent = item.title;
        titleDiv.appendChild(a);

        const metaDiv = document.createElement('div');
        metaDiv.className = 'archive-meta';

        const dateDiv = document.createElement('div');
        dateDiv.className = 'archive-date';
        const dateMd = document.createElement('span');
        dateMd.className = 'archive-date-md';
        dateMd.textContent = formatDate(item.date);
        const dateFull = document.createElement('span');
        dateFull.className = 'archive-date-full';
        dateFull.textContent = formatDateFull(item.date);
        dateDiv.appendChild(dateMd);
        dateDiv.appendChild(dateFull);
        metaDiv.appendChild(dateDiv);

        const itemTag = item.tags?.[0];
        if (itemTag) {
          const tagDiv = document.createElement('div');
          tagDiv.className = 'archive-tag';
          tagDiv.textContent = `#${itemTag}`;
          metaDiv.appendChild(tagDiv);
        }

        row.appendChild(titleDiv);
        row.appendChild(metaDiv);
        list.appendChild(row);
      }

      section.appendChild(list);
      injectedContainer.appendChild(section);
    }

    // Insert after status element
    if (statusEl && statusEl.parentElement) {
      statusEl.parentElement.insertBefore(injectedContainer, statusEl.nextSibling);
    }

    setStatus(`${matchedItems.length} artículos en "${tag}"`);
    isTagFiltered = true;
  };

  // Filter by tag from URL parameter - renders ALL matching results
  const filterByTag = async (tag: string) => {
    const index = await loadIndex();
    if (!index) return;

    const tagLower = tag.toLowerCase();
    const matched: IndexItem[] = [];
    for (const item of index) {
      const itemTags = Array.isArray(item.tags) ? item.tags : [];
      if (itemTags.some((t) => t.toLowerCase() === tagLower)) {
        matched.push(item);
      }
    }

    if (matched.length === 0) {
      setStatus(`No se encontraron artículos en "${tag}"`);
      return;
    }

    // Sort by date descending
    matched.sort((a, b) => {
      const da = a.date ? new Date(a.date).getTime() : 0;
      const db = b.date ? new Date(b.date).getTime() : 0;
      return db - da;
    });

    renderTagResults(matched, tag);
  };

  const applyFilter = async () => {
    if (!input) return;
    const q = (input.value || '').trim().toLowerCase();
    if (!q) {
      if (isTagFiltered) {
        // Check if there's still a tag param
        const url = new URL(window.location.href);
        const tag = url.searchParams.get('tag');
        if (tag) {
          void filterByTag(tag);
          return;
        }
      }
      showOriginalContent();
      showAll();
      syncSections(false);
      setStatus('');
      return;
    }

    // If we were showing tag results, restore original first
    if (isTagFiltered) {
      showOriginalContent();
    }

    const index = await loadIndex();
    if (!index || !indexHay) {
      showAll();
      syncSections(false);
      return;
    }

    const matchedSlugs = new Set<string>();
    for (const item of index) {
      const hay = indexHay.get(item.slug) || '';
      if (hay.includes(q)) matchedSlugs.add(item.slug);
    }

    let visibleMatches = 0;
    for (const { el, slug } of items) {
      const matched = slug ? matchedSlugs.has(slug) : false;
      el.style.display = matched ? '' : 'none';
      if (matched) visibleMatches += 1;
    }

    syncSections(true);

    const totalMatches = matchedSlugs.size;
    if (totalMatches === 0) {
      setStatus('No se encontraron resultados');
      return;
    }
    if (visibleMatches === totalMatches) {
      setStatus(`${totalMatches} resultados`);
      return;
    }
    if (visibleMatches === 0) {
      setStatus(`${totalMatches} resultados en total (no hay en esta página, navegá a otras páginas)`);
      return;
    }
    setStatus(`${totalMatches} resultados en total (${visibleMatches} en esta página)`);
  };

  const resetFilter = () => {
    if (input) input.value = '';
    showOriginalContent();
    showAll();
    syncSections(false);
    setStatus('');
    // Clear tag from URL without reload
    const url = new URL(window.location.href);
    if (url.searchParams.has('tag')) {
      url.searchParams.delete('tag');
      window.history.replaceState({}, '', url.toString());
    }
  };

  const closeSearch = () => {
    setOpen(false);
  };

  setOpen(false);

  toggleBtn?.addEventListener('click', () => {
    const next = !isOpen();
    if (next) {
      setOpen(true);
      window.setTimeout(() => input?.focus(), 0);
      void loadIndex();
      return;
    }
    resetFilter();
    closeSearch();
  });

  input?.addEventListener('focus', () => {
    setOpen(true);
    void loadIndex();
  });
  input?.addEventListener('input', () => {
    void applyFilter();
  });
  input?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      resetFilter();
      closeSearch();
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      void applyFilter();
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target as Node | null;
    if (!target) return;
    if (!isOpen()) return;
    if (searchRoot.contains(target)) return;
    if (input?.value.trim()) return;
    closeSearch();
  });

  // On page load: check for ?tag= parameter and auto-filter
  const urlParams = new URLSearchParams(window.location.search);
  const tagParam = urlParams.get('tag');
  if (tagParam) {
    void filterByTag(tagParam);
  }
}
