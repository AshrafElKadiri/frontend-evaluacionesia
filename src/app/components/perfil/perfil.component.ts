import { Component, OnInit } from '@angular/core';
import { MatCardContent, MatCardModule } from '@angular/material/card';
import { UsuarioResponseDTO } from '../../models/usuarioresponsedto.model';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { StorageService } from '../../services/storage.service';
import { UsuarioService } from '../../services/usuario.service';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { CommonModule } from '@angular/common';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatIconModule } from '@angular/material/icon';
import { UsuarioRequestDTO } from '../../models/usuariorequestdto.model';

@Component({
  selector: 'app-perfil',
  imports: [MatSnackBarModule,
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
  templateUrl: './perfil.component.html',
  styleUrl: './perfil.component.scss',
  providers: [provideNativeDateAdapter()],
})
export class PerfilComponent implements OnInit{

  token: string | null = null;
  usuario: UsuarioResponseDTO | null = null;
  userForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private usuarioService: UsuarioService,
    private storageService:StorageService,
    private snackBar: MatSnackBar,
    private router: Router) 
  {
    this.userForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(30)]],
      apellidos: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      fecha_nacimiento: ['', [Validators.required]],
      fecha_registro: ['', [Validators.required]], 

    })

  }

  async ngOnInit(): Promise<void> {
    try {
      this.token = await this.storageService.get('token');
      this.usuario = await this.storageService.get('usuarioLogueado');

      if (this.usuario) {
        this.userForm.patchValue({
          nombre: this.usuario.nombre,
          apellidos: this.usuario.apellidos,
          email: this.usuario.correo,
          fecha_nacimiento: this.usuario.fechaNacimiento,
          fecha_registro: this.usuario.fechaRegistro
        });
      }
    } catch (error: any) {
      console.error('Error HTTP:', error.status);
      this.snackBar.open(
        error.error?.mensaje || 'Error al cargar perfil',
        'Cerrar',
        { duration: 5000, panelClass: ['app-notification-error'] }
      );
    }
  }

  guardarPerfil() {
    if (this.userForm.valid && this.token) {
      
      const usuarioActualizar : UsuarioRequestDTO = {
        nombre: this.userForm.value.nombre,
        apellidos: this.userForm.value.apellidos,
        fechaNacimiento: this.usuario!.fechaNacimiento,
        correo:  this.usuario!.correo,
        contrasena: 'editar',
        rol: this.usuario!.rol
      }

      console.log(usuarioActualizar)

      this.usuarioService.actualizarUsuario('Bearer ' + this.token, this.usuario!.id, usuarioActualizar)
        .subscribe({
          next: (res : UsuarioResponseDTO) => {
            this.usuario = res;
            this.storageService.set('usuarioLogueado', this.usuario);
            this.snackBar.open('Perfil actualizado con éxito', 'Cerrar', { duration: 3000 });
          },
          error: (err) => {
            console.error(err);
            this.snackBar.open('Error al actualizar perfil', 'Cerrar', { duration: 3000 });
          }
      });
    }
  }


}
