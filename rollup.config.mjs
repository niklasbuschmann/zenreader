import {nodeResolve} from '@rollup/plugin-node-resolve';
import {babel} from '@rollup/plugin-babel';
import scss from 'rollup-plugin-scss';

export default {
  input: 'app/index.jsx',
  output: {dir: 'public'},
  plugins: [
    scss({fileName: 'index.css', indentedSyntax: true}),
    babel({presets: ['babel-preset-solid'], exclude: 'node_modules/**', babelHelpers: 'bundled'}),
    nodeResolve()
  ]
};
