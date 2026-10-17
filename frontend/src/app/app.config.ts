import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withPreloading, NoPreloading } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
// import { authInterceptor } from './core/interceptors/auth.interceptor';
import { routes } from './app.routes';

// Configuration racine de l'application Angular ImmoTeranga.
// - provideBrowserGlobalErrorListeners : capture globale des erreurs frontend
// - provideRouter + withComponentInputBinding : binding automatique des params d'URL vers les @Input du composant
// - provideRouter + withPreloading(NoPreloading) : pas de pré-chargement des lazy modules (lazy loading strict)
// - provideAnimationsAsync : animations Angular Material chargées de façon asynchrone
// - provideHttpClient + withInterceptors : client HTTP Angular avec intercepteurs fonctionnels
//   (authInterceptor sera ajouté dans le commit #20 une fois le fichier cree)
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding(), withPreloading(NoPreloading)),
    provideAnimationsAsync(),
    provideHttpClient(
      withInterceptors([
        // authInterceptor,  // ← sera décommenté dans le commit #20
      ])
    )
  ]
};