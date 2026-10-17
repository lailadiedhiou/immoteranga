import { Routes } from '@angular/router';
// import { authGuard } from './core/guards/auth.guard';
// import { roleGuard } from './core/guards/role.guard';

// Routes de l'application ImmoTeranga.
// Version simplifiée pour le commit #17 — les routes complètes (avec lazy loading
// et guards) seront mises en place dans les commits #23 à #28, au fur et à mesure
// de la création des composants et des guards.
//
// Structure finale prévue (cf. architecture technique section 13) :
//
// Routes publiques :
//   /                          -> HomeComponent
//   /auth/login               -> LoginComponent
//   /auth/register            -> RegisterComponent
//   /search                   -> SearchComponent
//   /property/:id             -> PropertyDetailComponent
//   /map                      -> MapComponent
//
// Routes authentifiées (authGuard) :
//   /favorites                -> FavoritesComponent (CLIENT)
//   /my-announcements         -> MyAnnouncementsComponent (PROPRIETAIRE, AGENCE)
//   /create-announcement      -> CreateAnnouncementComponent (PROPRIETAIRE, AGENCE)
//   /edit-announcement/:id    -> CreateAnnouncementComponent (PROPRIETAIRE, AGENCE)
//   /visits                   -> VisitsComponent (tout utilisateur authentifié)
//   /reports                  -> ReportsComponent (CLIENT)
//   /profile                  -> ProfileComponent (tout utilisateur authentifié)
//
// Routes admin (authGuard + roleGuard ADMIN) :
//   /admin                    -> AdminDashboardComponent
//   /admin/users              -> AdminUsersComponent
//   /admin/moderation         -> AdminModerationComponent
//   /admin/categories         -> AdminCategoriesComponent
//   /admin/reports            -> AdminReportsComponent

export const routes: Routes = [
    {
        path: '',
        redirectTo: 'home',
        pathMatch: 'full',
    },
    {
        path: '**',
        redirectTo: 'home',
    },
];