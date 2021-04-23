const Dotenv = require('dotenv-webpack')

const COMMON_MODULES = [
  'react',
  'react-dom',
  'react-router',
  'redux',
  'react-redux',
  'redux-thunk',
  'redux-logger',
  'antd',
  'lodash',
  'moment',
  'ag-grid-react',
  'axios',
  'ag-grid-community',
  'ag-grid-enterprise',
  '@ant-design',
  'core-js'
];

const COMMON_REGEX = '[\\\\/]node_modules[\\\\/](' + COMMON_MODULES.join('|') + ')[\\\\/]';

module.exports = {
  output: {
    filename: '[name].[chunkhash].js',
  },
  optimization: {
    splitChunks: {
      cacheGroups: {
        vendor: {
          test: new RegExp(COMMON_REGEX),
          name: 'vendor',
          chunks: 'all'
        }
      }
    }
  },
  plugins: [
    new Dotenv()
  ]
}
