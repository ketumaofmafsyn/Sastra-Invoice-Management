import { Environment } from '@abp/ng.core';

const baseUrl = 'http://localhost:4200';

export const environment = {
  production: true,
  application: {
    baseUrl,
    name: 'CustomerInvoiceApp',
    logoUrl: '',
  },
  oAuthConfig: {
    issuer: 'https://localhost:44391/',
    redirectUri: baseUrl,
    clientId: 'CustomerInvoiceApp_App',
    responseType: 'code',
    scope: 'offline_access CustomerInvoiceApp',
    requireHttps: true
  },
  apis: {
    default: {
      url: 'https://localhost:44391',
      rootNamespace: 'CustomerInvoiceApp',
    },
  },
} as Environment;
