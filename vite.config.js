export default {
  oxc: {jsx: {importSource: 'preact'}},
  publicDir: false,
  build: {
    outDir: 'public',
    emptyOutDir: false,
    cssTarget: 'esnext',
    rolldownOptions: {
      input: 'app/index.jsx',
      output: {entryFileNames: '[name].js', assetFileNames: '[name][extname]', chunkFileNames: '[name].js'}
    }
  }
};
