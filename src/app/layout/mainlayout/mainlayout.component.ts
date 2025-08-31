import { Component, OnInit } from '@angular/core';
import { MatSidenavModule } from '@angular/material/sidenav';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from '../../components/header/header.component';
import { MatIconModule } from '@angular/material/icon';
import { MatListItem, MatNavList } from '@angular/material/list';
import { MatMenuModule } from '@angular/material/menu';
import { NgScrollbarModule } from 'ngx-scrollbar';
import { MatDividerModule } from '@angular/material/divider';
import { SidenavService } from '../../services/sidenav.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { UsuarioResponseDTO } from '../../models/usuarioresponsedto.model';
import { UsuarioService } from '../../services/usuario.service';
import { StorageService } from '../../services/storage.service';

interface Page {
  link: string;
  name: string;
  icon: string;
}

@Component({
  selector: 'app-mainlayout',
  imports: [CommonModule, RouterModule, CommonModule, RouterOutlet, MatSidenavModule, HeaderComponent, MatIconModule, MatListItem, MatNavList, MatMenuModule, NgScrollbarModule, MatDividerModule ],
  templateUrl: './mainlayout.component.html',
  styleUrl: './mainlayout.component.scss'
})
export class MainlayoutComponent implements OnInit{

  public sideNavState: boolean = false;
  public usuario!: UsuarioResponseDTO | null;


  constructor(
    private _sidenavService: SidenavService,
    private usuarioService: UsuarioService,
    private storageService: StorageService
  ) { 
    this._sidenavService.sideNavState$.subscribe(state => {
      this.sideNavState = state
      console.log('En el mainlayout '+state);
    })
  }

  async ngOnInit() {

    console.log('Se ha iniciado el main layout')
    this.usuario = await this.storageService.get('usuarioLogueado');
  }


}
