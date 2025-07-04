import { fromRollup } from '@web/dev-server-rollup';
import replace from '@rollup/plugin-replace';

const replacePlugin = fromRollup(replace);

export default {
  plugins: [
    replacePlugin({
      'process.env.NODE_ENV': JSON.stringify('development'),
      preventAssignment: true,
    }),
  ],
};
