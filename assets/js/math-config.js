window.MathJax = {
  loader: { load: ['ui/safe'] },
  tex: {
    packages: { '[-]': ['autoload', 'require', 'html'] },
  },
  options: {
    safeOptions: {
      allow: { URLs: 'none', classes: 'none', cssIDs: 'none', styles: 'none' },
    },
  },
};
