import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';
import { UsuarioService } from '../../services/usuario.service';
import { UsuarioRequestDTO } from '../../models/usuariorequestdto.model';
import { UsuarioResponseDTO } from '../../models/usuarioresponsedto.model';
import { HttpErrorResponse } from '@angular/common/http';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-register',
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
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss',
  providers: [provideNativeDateAdapter()],
})
export class RegisterComponent implements OnInit{

  isMobile: boolean = false;
  cols: number = 10;
  rowspan: number = 10;
  cols1: number = 6;
  cols2: number = 4;
  registerForm!: FormGroup;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private snackBar: MatSnackBar,
    private router: Router) {
    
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

    this.registerForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(30)]],
      apellidos: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      pass: ['', [Validators.required, Validators.minLength(6)]],
      fecha_nacimiento: ['', [Validators.required, this.mayorDeEdadValidator(18)]],  // <-- validador síncrono aquí

    })

  }

  ngOnInit(): void {
    console.log('inicia el componente registro');
  }

  async onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return
    }

    const usuario: UsuarioRequestDTO = {
      nombre: this.registerForm.value.nombre,
      apellidos: this.registerForm.value.apellidos,
      fechaNacimiento: this.procesarFecha(this.registerForm.value.fecha_nacimiento), 
      correo: this.registerForm.value.email,
      rol: 'user',
      contrasena: this.registerForm.value.pass
    };

    this.usuarioService.crearUsuario(usuario).subscribe({
      next: (res : UsuarioResponseDTO) => {
        console.log('Usuario creado:', res);
        this.snackBar.open('Usuario creado con éxito', 'Cerrar', {
          duration: 3000,
          panelClass: ['app-notification-success']
        });

        this.router.navigate(['/login']);
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error HTTP:', error.status);       
        console.error('Mensaje del backend:', error.error.mensaje);
        console.error('Timestamp:', error.error.timestamp);
        this.snackBar.open(error.error.mensaje || 'Error al crear usuario', 'Cerrar', {
          duration: 5000,
          panelClass: ['app-notification-error']
        });
      }
    });


  }

  mayorDeEdadValidator(minEdad: number = 18): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const fechaNacimiento = new Date(control.value);
      if (!control.value) {
        return null;
      }

      const hoy = new Date();
      let edad = hoy.getFullYear() - fechaNacimiento.getFullYear();
      const mes = hoy.getMonth() - fechaNacimiento.getMonth();
      if (mes < 0 || (mes === 0 && hoy.getDate() < fechaNacimiento.getDate())) {
        edad--;
      }

      return edad >= minEdad ? null : { menorDeEdad: { edadActual: edad } };
    };
  }

  private procesarFecha(fecha: Date): string {
    if (!fecha) return '';
    
    const fechaObj = new Date(fecha);
    const year = fechaObj.getFullYear();
    const month = String(fechaObj.getMonth() + 1).padStart(2, '0');
    const day = String(fechaObj.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }


}
