import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })

export class SidenavService {
  // Estado inicial: abierto (true) o cerrado (false)
  private _sideNavState = new BehaviorSubject<boolean>(true);

  // Observable para suscribirse
  public sideNavState$ = this._sideNavState.asObservable();

  // Método para actualizar el estado
  setSideNavState(state: boolean) {
    this._sideNavState.next(state);
  }

  // Método para obtener el valor actual sin suscribirse
  getSideNavState(): boolean {
    return this._sideNavState.value;
  }
}
