const path = require('path');

const { DefinePlugin } = require('webpack');
const { VueLoaderPlugin } = require('vue-loader');
const WebpackBeforeBuildPlugin = require('before-build-webpack');
const HtmlWebpackPlugin = require('html-webpack-plugin');

const generateFlags = require('../scripts/generateFlags');
const getCommitHash = require('../scripts/getCommitHash');

module.exports = {
  mode: 'development',
  devServer: {
    historyApiFallback: true,
    open: true,
    proxy: [
      {
        context: ['/api', '/swagger'],
        target: 'http://localhost:1242',
        ws: true,
      },
    ],
    static: {
      directory: './src/static',
    },
  },
  devtool: 'inline-source-map',
  entry: {
    main: './src/index.js',
  },
  output: {
    clean: true,
    filename: 'scripts/[name].[contenthash:7].bundle.js',
    chunkFilename: 'scripts/[id].[contenthash:7].chunk.js',
    path: path.resolve(__dirname, '../dist'),
    publicPath: '/',
    crossOriginLoading: 'anonymous',
  },
  module: {
    rules: [
      {
        test: /\.vue$/,
        loader: 'vue-loader',
      },
      {
        test: /\.jsx?$/,
        exclude: /node_modules/,
        use: {
          loader: 'babel-loader',
          options: {
            presets: [
              ['@babel/preset-env', {
                targets: { browsers: ['> 1%', 'not ie <= 11'] },
                modules: false,
              }],
            ],
            plugins: ['@babel/plugin-syntax-dynamic-import'],
          },
        },
      },
      {
        test: /\.scss$/,
        use: [
          'vue-style-loader',
          {
            loader: 'css-loader',
            options: {
              esModule: false,
            },
          },
          'sass-loader',
        ],
      },
      {
        test: /\.css$/,
        use: [
          'vue-style-loader',
          {
            loader: 'css-loader',
            options: {
              esModule: false,
            },
          },
        ],
      },
      {
        test: /\.(mp4|webm|ogg|mp3|wav|flac|aac|woff2?|eot|ttf|otf|png|jpe?g|gif|svg)(\?.*)?$/,
        use: {
          loader: 'url-loader',
          options: {
            limit: 8192,
            name: 'media/[name].[contenthash:7][ext]',
          },
        },
      },
    ],
  },
  plugins: [
    new WebpackBeforeBuildPlugin((stats, callback) => {
      generateFlags();
      callback();
    }),
    new VueLoaderPlugin(),
    new DefinePlugin(({
      APP_HASH: JSON.stringify(getCommitHash()),
    })),
    new HtmlWebpackPlugin({
      template: './src/index.html',
    }),
  ],
  // vue-loader 15 default-imports every style block, but vue-style-loader has no default export
  ignoreWarnings: [/export 'default' \(imported as 'style\d+'\) was not found in '[^']*\?vue&type=style/],
  watchOptions: {
    ignored: /generated/,
  },
};
