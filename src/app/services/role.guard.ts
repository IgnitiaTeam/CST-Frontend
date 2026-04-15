  import { CanActivateFn, Router, ActivatedRouteSnapshot } from '@angular/router';
  import { inject } from '@angular/core';
  import { AuthService } from './auth.service';

  export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    const expectedRoles = route.data['role']; // can be string OR array
    const userRole = auth.getUserRole();

    // ✅ 1. Not logged in
    if (!auth.isLoggedIn()) {
      router.navigate(['/login']);
      return false;
    }

    // ✅ 2. If no role defined → allow
    if (!expectedRoles) {
      return true;
    }

    // ✅ 3. Handle multiple roles
    if (Array.isArray(expectedRoles)) {
      if (expectedRoles.includes(userRole)) {
        return true;
      }
    } else {
      if (userRole === expectedRoles) {
        return true;
      }
    }

    // ❌ 4. Role mismatch
    router.navigate(['/unauthorized']);
    return false;
  };