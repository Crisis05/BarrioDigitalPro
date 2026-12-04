import { IPublicClientApplication, PublicClientApplication, InteractionType, BrowserCacheLocation, LogLevel } from '@azure/msal-browser';
import { MsalGuardConfiguration, MsalInterceptorConfiguration, ProtectedResourceScopes } from '@azure/msal-angular';
import { environment } from '../../environments/environment';

export function isMsalCryptoAvailable(): boolean {
  return typeof window !== 'undefined' && !!window.crypto && !!window.crypto.subtle;
}

function createFallbackMsalInstance(): IPublicClientApplication {
  const stubLogger = {
    info: () => {},
    infoPii: () => {},
    warning: () => {},
    warningPii: () => {},
    error: () => {},
    errorPii: () => {},
    verbose: () => {},
    verbosePii: () => {},
    trace: () => {},
    tracePii: () => {},
    isPiiLoggingEnabled: () => false,
    clone: () => stubLogger
  };

  const insecureContextError = () =>
    Promise.reject(
      new Error('Microsoft Entra ID requiere HTTPS (o localhost). Abre la aplicación usando https:// en la barra de direcciones.')
    );

  const fallback: Record<string, any> = {
    initialize: () => Promise.resolve(),
    acquireTokenPopup: insecureContextError,
    acquireTokenRedirect: insecureContextError,
    acquireTokenSilent: insecureContextError,
    acquireTokenByCode: insecureContextError,
    addEventCallback: () => null,
    removeEventCallback: () => {},
    addPerformanceCallback: () => '',
    removePerformanceCallback: () => false,
    enableAccountStorageEvents: () => {},
    disableAccountStorageEvents: () => {},
    getAccount: () => null,
    getAccountByHomeId: () => null,
    getAccountByLocalId: () => null,
    getAccountByUsername: () => null,
    getAllAccounts: () => [],
    handleRedirectPromise: () => Promise.resolve(null),
    loginPopup: insecureContextError,
    loginRedirect: insecureContextError,
    logout: () => Promise.resolve(),
    logoutRedirect: () => Promise.resolve(),
    logoutPopup: () => Promise.resolve(),
    ssoSilent: insecureContextError,
    getTokenCache: () => ({}),
    getLogger: () => stubLogger,
    setLogger: () => {},
    setActiveAccount: () => {},
    getActiveAccount: () => null,
    initializeWrapperLibrary: () => {},
    setNavigationClient: () => {},
    getConfiguration: () => ({
      auth: { clientId: environment.azure.clientId },
      system: {},
      cache: {}
    }),
    hydrateCache: () => Promise.resolve(),
    clearCache: () => Promise.resolve()
  };

  return fallback as unknown as IPublicClientApplication;
}

export function MSALInstanceFactory(): IPublicClientApplication {
  if (!isMsalCryptoAvailable()) {
    console.warn('[MSAL] WebCrypto (window.crypto.subtle) no está disponible en HTTP sin localhost. Usando modo seguro sin bloqueo.');
    return createFallbackMsalInstance();
  }

  return new PublicClientApplication({
    auth: {
      clientId: environment.azure.clientId,
      authority: environment.azure.authority,
      redirectUri: environment.azure.redirectUri,
      postLogoutRedirectUri: environment.azure.postLogoutRedirectUri
    },
    cache: {
      cacheLocation: BrowserCacheLocation.LocalStorage
    },
    system: {
      loggerOptions: {
        loggerCallback: (level, message, containsPii) => {
          if (!containsPii) {
            console.log(`[MSAL ${LogLevel[level]}]: ${message}`);
          }
        },
        logLevel: LogLevel.Warning
      }
    }
  });
}

export function MSALGuardConfigFactory(): MsalGuardConfiguration {
  return {
    interactionType: InteractionType.Redirect,
    authRequest: {
      scopes: environment.azure.scopes
    },
    loginFailedRoute: '/login'
  };
}

export function MSALInterceptorConfigFactory(): MsalInterceptorConfiguration {
  const protectedResourceMap = new Map<string, Array<string | ProtectedResourceScopes> | null>();
  // Cualquier llamada al backend BFF incluirá el Bearer access token
  protectedResourceMap.set(environment.apiUrl, environment.azure.scopes);
  protectedResourceMap.set('http://localhost:8080/api', environment.azure.scopes);

  return {
    interactionType: InteractionType.Redirect,
    protectedResourceMap
  };
}
