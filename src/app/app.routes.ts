import { Routes } from '@angular/router';
import { Login } from './components/login/login';
import { Home } from './components/home/home';

// Importa tus componentes para los submódulos de Home
import { RedClientes } from './components/red-clientes/red-clientes';
import { Inventario } from './components/inventario/inventario';
import { GestionRenta } from './components/gestion-renta/gestion-renta'; 
import { ControlFinanciero } from './components/control-financiero/control-financiero';

// 1. IMPORTA TU GUARD DE AUTENTICACIÓN
import { authGuard } from './components/shared/auth.guard';

export const routes: Routes = [
  // 1. Ruta de Autenticación (Pública)
  { path: 'login', component: Login },

  // 2. Ruta principal Home protegida con el Guard
  { 
    path: 'home', 
    component: Home,
    canActivate: [authGuard],      // 🛡️ Protege la ruta principal 'home'
    canActivateChild: [authGuard], // 🛡️ Protege automáticamente a todas las rutas hijas (RedClientes, Inventario, etc.)
    children: [
      { path: '', redirectTo: 'red-clientes', pathMatch: 'full' },
      { path: 'red-clientes', component: RedClientes },
      { path: 'inventario', component: Inventario },
      { path: 'gestion-renta', component: GestionRenta },
      { path: 'control-financiero', component: ControlFinanciero }
    ]
  },

  // 3. Ruta raíz redirige al login
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // 4. Comodín de rutas no encontradas (SIEMPRE al final)
  { path: '**', redirectTo: 'login' }
];