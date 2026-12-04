import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);
  
  // Verificamos si existe el token en el navegador
  const token = localStorage.getItem('token_ruma');

  if (token) {
    return true; // ✅ Hay sesión activa, permitimos el acceso
  } else {
    // ❌ No hay token, redirigimos al login
    router.navigate(['/login']);
    return false;
  }
};