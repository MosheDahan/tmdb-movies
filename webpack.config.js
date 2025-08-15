const path = require('path');
const webpack = require('webpack');
require('dotenv').config();

module.exports = {
  entry: './src/main.js',
  output: {
    filename: 'bundle.js',
    path: path.resolve(__dirname, 'public'),
    clean: false // שלא ימחק styles.css וכד'
  },
  mode: 'development',
  devtool: 'source-map',
  plugins: [
    new webpack.DefinePlugin({ TMDB_API_KEY: JSON.stringify(process.env.TMDB_API_KEY || '') })
  ]
};