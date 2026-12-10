const rollup = require('rollup');
const resolve = require('@rollup/plugin-node-resolve');
const babel = require('@rollup/plugin-babel');
const scss = require('rollup-plugin-scss');

rollup.watch({
  input: 'app/index.jsx',
  output: {dir: 'public'},
  plugins: [
    scss({
      fileName: 'index.css',
      indentedSyntax: true,
      watch: 'sass'
    }),
    babel.babel({
      presets: [['babel-preset-solid']],
      exclude: 'node_modules/**'
    }),
    resolve.nodeResolve()
  ]
}).on('event', ({code, error, input, duration}) => {
  if (code === 'ERROR')
    console.error(error);
  if (code === 'BUNDLE_END')
    console.log(`Done building ${input} after ${duration} ms`);
});
