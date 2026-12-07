(() => {
  'use strict';

  function normalize(text) {
    return text.normalize('NFKD').replace(/\p{Mark}/gu, '').toLowerCase().replace(/ß/g, 'ss').trim();
  }

  function matches(text, query) {
    const normalized = normalize(text);
    return normalize(query).split(/\s+/).every((term) => normalized.includes(term));
  }

  function initSearch() {
    const dialog = document.querySelector('[data-search-dialog]');
    const trigger = document.querySelector('[data-search-open]');
    const input = dialog.querySelector('[data-search-input]');
    const results = dialog.querySelector('[data-search-results]');
    const status = dialog.querySelector('[data-search-status]');
    let index;
    let pending;

    function render() {
      const query = input.value.trim();
      results.replaceChildren();
      status.textContent = '';
      if (!query || !index) return;

      function score(item) {
        if (normalize(item.title) === normalize(query)) return 3;
        return matches(item.title, query) ? 2 : 1;
      }

      const hits = index.filter((item) => matches(item.title + ' ' + item.description + ' ' + item.text, query))
        .sort((a, b) => score(b) - score(a)).slice(0, 14);
      if (!hits.length) status.textContent = dialog.dataset.empty;

      for (const item of hits) {
        const row = document.createElement('li');
        const link = document.createElement('a');
        link.href = document.body.dataset.baseUrl + item.url;
        link.textContent = item.title;
        link.lang = item.lang;
        const description = document.createElement('p');
        description.textContent = item.description;
        description.lang = item.lang;
        row.append(link, description);
        results.append(row);
      }
    }

    async function openSearch() {
      if (!dialog.open) dialog.showModal();
      input.focus();
      if (index) return;
      pending ||= fetch(dialog.dataset.url).then((response) => {
        if (!response.ok) throw new Error('Search index is unavailable');
        return response.json();
      });
      try {
        index = await pending;
        render();
      } catch {
        pending = undefined;
        status.textContent = dialog.dataset.error;
      }
    }

    trigger.addEventListener('click', openSearch);
    input.addEventListener('input', render);
    dialog.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      dialog.close();
    });
    dialog.addEventListener('close', () => trigger.focus());
    document.addEventListener('keydown', (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        openSearch();
      }
    });
  }

  function initPublicationFilters() {
    const filters = document.querySelector('[data-publication-filters]');
    if (!filters) return;

    const search = filters.querySelector('[data-publication-search]');
    const kind = filters.querySelector('[data-publication-kind]');
    const year = filters.querySelector('[data-publication-year]');
    const groups = [...document.querySelectorAll('[data-publication-group]')];
    const empty = document.querySelector('[data-publication-empty]');

    function filter() {
      for (const group of groups) {
        for (const item of group.querySelectorAll('[data-publication]')) {
          item.hidden = !matches(item.dataset.search, search.value)
            || (kind.value !== '' && item.dataset.kind !== kind.value)
            || (year.value !== '' && item.dataset.year !== year.value);
        }
        group.hidden = !group.querySelector('[data-publication]:not([hidden])');
      }
      empty.hidden = groups.some((group) => !group.hidden);
    }

    search.addEventListener('input', filter);
    kind.addEventListener('change', filter);
    year.addEventListener('change', filter);
  }

  function initBlogFilter() {
    const search = document.querySelector('[data-blog-search]');
    if (!search) return;
    const entries = [...document.querySelectorAll('[data-blog-entry]')];
    const empty = document.querySelector('[data-blog-empty]');
    const filter = () => {
      for (const entry of entries) entry.hidden = !matches(entry.dataset.search, search.value);
      empty.hidden = entries.some((entry) => !entry.hidden);
    };
    search.addEventListener('input', filter);
    for (const button of document.querySelectorAll('[data-blog-term]')) {
      button.addEventListener('click', () => {
        search.value = button.dataset.blogTerm === search.value ? '' : button.dataset.blogTerm;
        filter();
      });
    }
  }

  function initContents() {
    const toc = document.querySelector('[data-toc]');
    if (!toc) return;
    const headings = [...document.querySelectorAll('[data-post-body] h2[id], [data-post-body] h3[id]')];
    if (!headings.length) return;

    const list = toc.querySelector('ol');
    for (const heading of headings) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      if (heading.tagName === 'H3') item.classList.add('toc-subheading');
      link.href = '#' + encodeURIComponent(heading.id);
      link.textContent = heading.textContent;
      item.append(link);
      list.append(item);
    }
    toc.hidden = false;
  }

  for (const link of document.querySelectorAll('[data-language]')) {
    link.addEventListener('click', () => {
      try { localStorage.setItem('academic-language', link.dataset.language); } catch {}
    });
  }
  initSearch();
  initPublicationFilters();
  initBlogFilter();
  initContents();
})();
