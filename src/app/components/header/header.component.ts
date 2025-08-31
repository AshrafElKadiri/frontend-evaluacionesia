import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatSidenav } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatMenuModule } from '@angular/material/menu';

import { SidenavService } from '../../services/sidenav.service';
import { StorageService } from '../../services/storage.service';
import { UsuarioResponseDTO } from '../../models/usuarioresponsedto.model';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [
    CommonModule,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatMenuModule
  ],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {

  @Input() sidenav!: MatSidenav;
  sideNavState: boolean = true;
  usuario: UsuarioResponseDTO | null = null;

  constructor(
    private _sidenavService: SidenavService,
    private storageService: StorageService,
    private router : Router
  ) {
    // Suscripción al estado del sidenav
    this._sidenavService.sideNavState$.subscribe(state => {
      this.sideNavState = state;
    });
  }

  async ngOnInit(): Promise<void> {
    // Recuperar usuario del storage al inicializar
    this.usuario = await this.storageService.get('usuarioLogueado');
  }

  onSidenavToggle(): void {
    this.sidenav.toggle();

    if (this._sidenavService.getSideNavState() === false) {
      this._sidenavService.setSideNavState(true);
    } else {
      this._sidenavService.setSideNavState(false);
    }

    console.log('En el header ' + this._sidenavService.getSideNavState());
  }

  cerrarSesion(): void {
    this.storageService.clear();
    this.router.navigate(['/login']);
  }

  irAHome(){
    if(this.usuario!.rol === 'admin'){
      this.router.navigate(['/dashboard/general']);
    }else{
      this.router.navigate(['/docentes/home']);
    }
  }
}


