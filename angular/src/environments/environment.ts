export const environment = {
  production: false,
  application: {
    baseUrl: 'http://localhost:4200/',
    name: 'Sastra-Invoices'
  },
  remoteEndpoint: 'https://localhost:44391', // ✅ MUST MATCH BACKEND
  apis: {
    default: {
      url: 'https://localhost:44391'
    }
  }
};

