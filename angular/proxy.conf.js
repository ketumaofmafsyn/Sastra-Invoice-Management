const PROXY_CONFIG = [
  {
    context: ['/api', '/abp', '/connect', '/Account'],
    target: 'https://localhost:44391',
    secure: false,
    changeOrigin: true,
    logLevel: 'debug'
  }
];
module.exports = PROXY_CONFIG;
