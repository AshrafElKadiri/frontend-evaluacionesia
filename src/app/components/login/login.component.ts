import { ChangeDetectionStrategy, Component, OnInit, signal } from '@angular/core';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { AuthRequestDTO } from '../../models/authrequestdto.model';
import { AuthResponseDTO } from '../../models/authresponsedto.model';
import { StorageService } from '../../services/storage.service';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioResponseDTO } from '../../models/usuarioresponsedto.model';
import { firstValueFrom, switchMap } from 'rxjs';

@Component({
  selector: 'app-login',
  imports: [
    MatSnackBarModule,
    ReactiveFormsModule,
    MatFormFieldModule, 
    MatDatepickerModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatGridListModule,
    CommonModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
  providers: [provideNativeDateAdapter()],
})
export class LoginComponent implements OnInit {
  
  isMobile: boolean = false;
  cols: number = 10;
  rowspan: number = 10;
  cols1: number = 6;
  cols2: number = 4;
  loginForm!: FormGroup;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private fb: FormBuilder,
    private authService: AuthService,
    private usuarioService: UsuarioService,
    private snackBar: MatSnackBar,
    private router: Router,
    private storage: StorageService) {
    this.breakpointObserver.observe([Breakpoints.XSmall, Breakpoints.Small])
    .subscribe(result => {
      if (result.matches) {
        // Pantallas pequeñas
        this.isMobile = true;
        this.cols = 1;
        this.rowspan = 9;
        this.cols1 = 1;
        this.cols2 = 1;
      } else {
        // Pantallas grandes
        this.isMobile = false;
        this.cols = 10;
        this.rowspan = 10;
        this.cols1 = 6;
        this.cols2 = 4;
      }
    });

    this.loginForm = this.fb.group({
    
      email: ['', [Validators.required, Validators.email]],
      pass: ['', [Validators.required]],

    })
  }

  ngOnInit(): void {
    console.log('inicia inicio de sesión');
  }

  async onSubmit() {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const usuario: AuthRequestDTO = {
      correo: this.loginForm.value.email,
      contrasena: this.loginForm.value.pass
    };

    try {
      const res: AuthResponseDTO = await firstValueFrom(this.authService.login(usuario));

      console.log('Usuario logueado');
      this.storage.set('token', res.token);
      this.snackBar.open('Usuario logueado', 'Cerrar', {
        duration: 3000,
        panelClass: ['app-notification-success']
      });

      const usuarioData: UsuarioResponseDTO = await firstValueFrom(
        this.usuarioService.obtenerUsuarioPorCorreo('Bearer '+res.token, usuario.correo)
      );

      console.log('Usuario obtenido', usuarioData);
      this.storage.set('usuarioLogueado', usuarioData);

      if(usuarioData.rol === 'admin'){
        this.router.navigate(['/dashboard/general']);

      }else{
      this.router.navigate(['/docentes/home']);

      }

    } catch (error: any) {
      console.error('Error HTTP:', error.status);
      console.error('Mensaje del backend:', error.error?.mensaje);
      console.error('Timestamp:', error.error?.timestamp);

      this.snackBar.open(
        error.error?.mensaje || 'Error al iniciar sesión',
        'Cerrar',
        {
          duration: 5000,
          panelClass: ['app-notification-error']
        }
      );
    }
  }


}
