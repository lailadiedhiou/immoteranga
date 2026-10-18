import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
    // Public routes
    {
        path: '',
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent)
    },
    {
        path: 'auth/login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent)
    },
    {
        path: 'auth/register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent)
    },
    {
        path: 'search',
        loadComponent: () => import('./features/search/search.component').then(m => m.SearchComponent)
    },
    {
        path: 'property/:id',
        loadComponent: () => import('./features/property/property-detail/property-detail.component').then(m => m.PropertyDetailComponent)
    },
    {
        path: 'map',
        loadComponent: () => import('./features/map/map.component').then(m => m.MapComponent)
    },

    // Authenticated routes
    {
        path: 'favorites',
        loadComponent: () => import('./features/favorites/favorites.component').then(m => m.FavoritesComponent),
        canActivate: [authGuard, roleGuard(['CLIENT'])]
    },
    {
        path: 'my-announcements',
        loadComponent: () => import('./features/property/my-announcements/my-announcements.component').then(m => m.MyAnnouncementsComponent),
        canActivate: [authGuard, roleGuard(['PROPRIETAIRE', 'AGENCE'])]
    },
    {
        path: 'create-announcement',
        loadComponent: () => import('./features/property/create-announcement/create-announcement.component').then(m => m.CreateAnnouncementComponent),
        canActivate: [authGuard, roleGuard(['PROPRIETAIRE', 'AGENCE'])]
    },
    {
        path: 'edit-announcement/:id',
        loadComponent: () => import('./features/property/create-announcement/create-announcement.component').then(m => m.CreateAnnouncementComponent),
        canActivate: [authGuard, roleGuard(['PROPRIETAIRE', 'AGENCE'])]
    },
    {
        path: 'visits',
        loadComponent: () => import('./features/visits/visits.component').then(m => m.VisitsComponent),
        canActivate: [authGuard]
    },
    {
        path: 'reports',
        loadComponent: () => import('./features/reports/reports.component').then(m => m.ReportsComponent),
        canActivate: [authGuard, roleGuard(['CLIENT'])]
    },
    {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent),
        canActivate: [authGuard]
    },

    // Admin routes
    {
        path: 'admin',
        loadComponent: () => import('./features/admin/admin-dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
        canActivate: [authGuard, roleGuard(['ADMIN'])]
    },
    {
        path: 'admin/users',
        loadComponent: () => import('./features/admin/admin-users/admin-users.component').then(m => m.AdminUsersComponent),
        canActivate: [authGuard, roleGuard(['ADMIN'])]
    },
    {
        path: 'admin/moderation',
        loadComponent: () => import('./features/admin/admin-moderation/admin-moderation.component').then(m => m.AdminModerationComponent),
        canActivate: [authGuard, roleGuard(['ADMIN'])]
    },
    {
        path: 'admin/categories',
        loadComponent: () => import('./features/admin/admin-categories/admin-categories.component').then(m => m.AdminCategoriesComponent),
        canActivate: [authGuard, roleGuard(['ADMIN'])]
    },
    {
        path: 'admin/reports',
        loadComponent: () => import('./features/admin/admin-reports/admin-reports.component').then(m => m.AdminReportsComponent),
        canActivate: [authGuard, roleGuard(['ADMIN'])]
    },

    // 404 fallback
    {
        path: '**',
        redirectTo: '/'
    }
];