const config = require('./config');

config.devServer.onListening = function stopDevServer(devServer) {
  if (!devServer) {
    throw new Error('webpack-dev-server is not defined');
  }

  // Stopping only the server would leave webpack watching, so the process would never exit
  devServer.compiler.close(err => {
    if (err) throw err;
    console.log('Stopped dev server');
  });
};

module.exports = config;
