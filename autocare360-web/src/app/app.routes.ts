import { Routes } from '@angular/router';
import { authGuard, invitadoGuard, rolGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'servicios' },

  // ===== Publicas =====
  {
    path: 'login',
    title: 'Ingresar | Auto Care 360',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./features/auth/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'registro',
    title: 'Registro | Auto Care 360',
    canActivate: [invitadoGuard],
    loadComponent: () => import('./features/auth/registro.page').then((m) => m.RegistroPage),
  },
  {
    path: 'servicios',
    title: 'Servicios | Auto Care 360',
    loadComponent: () => import('./features/servicios/catalogo.page').then((m) => m.CatalogoPage),
  },

  // ===== Cliente autenticado =====
  {
    path: 'mis-vehiculos',
    title: 'Mis vehículos | Auto Care 360',
    canActivate: [authGuard],
    loadComponent: () => import('./features/vehiculos/mis-vehiculos.page').then((m) => m.MisVehiculosPage),
  },
  {
    path: 'agendar',
    title: 'Agendar cita | Auto Care 360',
    canActivate: [authGuard],
    loadComponent: () => import('./features/citas/agendar.page').then((m) => m.AgendarPage),
  },
  {
    path: 'mis-citas',
    title: 'Mis citas | Auto Care 360',
    canActivate: [authGuard],
    loadComponent: () => import('./features/citas/mis-citas.page').then((m) => m.MisCitasPage),
  },
  {
    path: 'citas/:codigo',
    title: 'Constancia de cita | Auto Care 360',
    canActivate: [authGuard],
    loadComponent: () => import('./features/citas/constancia.page').then((m) => m.ConstanciaPage),
  },

  // ===== Personal del taller =====
  {
    path: 'recepcion',
    title: 'Panel de recepción | Auto Care 360',
    canActivate: [authGuard, rolGuard('RECEPCIONISTA', 'ADMINISTRADOR')],
    loadComponent: () => import('./features/recepcion/panel-recepcion.page').then((m) => m.PanelRecepcionPage),
  },
  {
    path: 'admin',
    canActivate: [authGuard, rolGuard('ADMINISTRADOR')],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'servicios' },
      {
        path: 'servicios',
        title: 'Administrar servicios | Auto Care 360',
        loadComponent: () => import('./features/admin/servicios-admin.page').then((m) => m.ServiciosAdminPage),
      },
      {
        path: 'bahias',
        title: 'Administrar bahías | Auto Care 360',
        loadComponent: () => import('./features/admin/bahias-admin.page').then((m) => m.BahiasAdminPage),
      },
      {
        path: 'usuarios',
        title: 'Administrar usuarios | Auto Care 360',
        loadComponent: () => import('./features/admin/usuarios-admin.page').then((m) => m.UsuariosAdminPage),
      },
    ],
  },

  { path: '**', redirectTo: 'servicios' },
];