import { Routes } from '@angular/router';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { NotFoundComponent } from './components/not-found/not-found.component';
import { AuthGuard } from './services/auth.guard';
import { MainlayoutComponent } from './layout/mainlayout/mainlayout.component';
import { BlanklayoutComponent } from './layout/blanklayout/blanklayout.component';
import { UsuariosComponent } from './components/usuarios/usuarios.component';
import { EvaluacionesComponent } from './components/evaluaciones/evaluaciones.component';
import { EnviosComponent } from './components/envios/envios.component';
import { GeneralComponent } from './components/general/general.component';
import { EvaluacionesDocenteComponent } from './components/evaluaciones-docente/evaluaciones-docente.component';
import { EnviosDocenteComponent } from './components/envios-docente/envios-docente.component';
import { EvaluartrabajoComponent } from './components/evaluartrabajo/evaluartrabajo.component';
import { PerfilComponent } from './components/perfil/perfil.component';

export const routes: Routes = [
  // Layout con sidenav
  {
    path: 'dashboard',
    component: MainlayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'general', component: GeneralComponent },
      { path: 'evaluaciones', component: EvaluacionesComponent },
      { path: 'usuarios', component: UsuariosComponent },
      { path: 'envios', component: EnviosComponent },
      { path: 'perfil', component: PerfilComponent },
    ]
  },
  {
    path: 'docentes',
    component: MainlayoutComponent,
    canActivate: [AuthGuard],
    children: [
      { path: 'home', component: HomeComponent },
      { path: 'mis-evaluaciones', component: EvaluacionesDocenteComponent },
      { path: 'mis-envios', component: EnviosDocenteComponent },
      { path: 'evaluar-trabajo', component: EvaluartrabajoComponent },
      { path: 'perfil', component: PerfilComponent },
  
    ]
  },
  
  // Layout sin sidenav
  {
    path: '',
    component: BlanklayoutComponent,
    children: [
      { path: 'login', component: LoginComponent },
      { path: 'registro', component: RegisterComponent }
    ]
  },

  // Redirecciones y página no encontrada
  { path: '', redirectTo: 'home', pathMatch: 'full' },
  { path: '**', component: NotFoundComponent }
];
