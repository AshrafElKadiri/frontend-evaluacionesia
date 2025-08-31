import { Component, OnInit, TemplateRef } from '@angular/core';
import { MatGridList, MatGridTile } from '@angular/material/grid-list';
import { UsuarioResponseDTO } from '../../models/usuarioresponsedto.model';
import { Router } from '@angular/router';
import { UsuarioService } from '../../services/usuario.service';
import { StorageService } from '../../services/storage.service';
import { firstValueFrom } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { UsuarioRequestDTO } from '../../models/usuariorequestdto.model';
import { HttpErrorResponse } from '@angular/common/http';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatCardContent, MatCardModule } from '@angular/material/card';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import {AfterViewInit, ViewChild} from '@angular/core';
import {MatPaginator, MatPaginatorModule} from '@angular/material/paginator';
import {MatTableDataSource, MatTableModule} from '@angular/material/table';
import { DatePipe, CommonModule } from '@angular/common';
import {MatChipsModule} from '@angular/material/chips';
import { MatDialog, MatDialogActions, MatDialogClose, MatDialogContent, MatDialogModule } from '@angular/material/dialog';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { provideNativeDateAdapter } from '@angular/material/core';


@Component({
  selector: 'app-usuarios',
  imports: [MatDialogModule, MatDatepickerModule , ReactiveFormsModule, MatDialogContent, MatDialogClose, MatDialogActions ,MatChipsModule, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatButtonModule, MatInputModule, MatIconModule, MatFormFieldModule, MatLabel, MatCardModule, MatCardContent, DatePipe, CommonModule],
  templateUrl: './usuarios.component.html',
  styleUrl: './usuarios.component.scss',
  providers: [provideNativeDateAdapter()],
})
export class UsuariosComponent implements OnInit, AfterViewInit {
  
  token: string | null = null;
  usuarios: UsuarioResponseDTO[] = [];
  registerUserForm!: FormGroup;
  updateUserForm!: FormGroup;

  // Columnas para mostrar datos de usuarios
  displayedColumns: string[] = ['id', 'nombre', 'email', 'fechaNacimiento', 'rol', 'fechaRegistro', 'acciones'];
  dataSource = new MatTableDataSource<UsuarioResponseDTO>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('confirmDialog') confirmDialogTemplate!: TemplateRef<any>;
  @ViewChild('registerUserDialog') registerUserTemplate!: TemplateRef<any>;
  @ViewChild('updateUserDialog') updateUserTemplate!: TemplateRef<any>;

  constructor(
    private dialog: MatDialog,
    private usuarioService: UsuarioService,
    private storageService:StorageService,
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    private router: Router) 
    {
      this.registerUserForm = this.fb.group({
        nombre: ['', [Validators.required, Validators.maxLength(30)]],
        apellidos: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        pass: ['', [Validators.required, Validators.minLength(6)]],
        fecha_nacimiento: ['', [Validators.required, this.mayorDeEdadValidator(18)]], 
      })

      this.updateUserForm = this.fb.group({
        nombre: ['', [Validators.required, Validators.maxLength(30)]],
        apellidos: ['', [Validators.required]],
        email: ['', [Validators.required, Validators.email]],
        fecha_nacimiento: ['', [Validators.required, this.mayorDeEdadValidator(18)]], 
      })
    }

  async ngOnInit(): Promise<void> {
    console.log('Inicia el componente usuarios')

    try{
      this.token = await this.storageService.get('token');

      if(this.token != null){
        this.usuarios = await firstValueFrom(this.usuarioService.obtenerUsuariosDocentes('Bearer '+this.token)) 
        // Actualizar el dataSource con los usuarios obtenidos
        this.dataSource.data = this.usuarios;
      }

      console.log(this.usuarios);

    }catch (error: any) {
      console.error('Error HTTP:', error.status);
      console.error('Mensaje del backend:', error.error?.mensaje);
      console.error('Timestamp:', error.error?.timestamp);

      this.snackBar.open(
        error.error?.mensaje || 'Error al cargar los usuarios',
        'Cerrar',
        {
          duration: 5000,
          panelClass: ['app-notification-error']
        }
      );
    }
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginator;
  }

  nuevoUsuario(){
    const dialogRef = this.dialog.open(this.registerUserTemplate, {
      width: '500px',
      autoFocus: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.crearUsuario();
      }

      this.registerUserForm.reset();
    });
  }

  async actualizarUsuario(id: number){

    try{

      const usuario : UsuarioResponseDTO = await firstValueFrom(this.usuarioService.obtenerUsuarioPorId('Bearer '+ this.token, id ));
      this.updateUserForm.patchValue({
        nombre: usuario.nombre,
        apellidos: usuario.apellidos,
        email: usuario.correo,
        fecha_nacimiento: usuario.fechaNacimiento
      });
      
      const dialogRef = this.dialog.open(this.updateUserTemplate, {
        width: '500px',
        autoFocus: false
      });

    
      
      dialogRef.afterClosed().subscribe(result => {
        if (result) {
          this.modificarUsuario(id);
        }

        this.updateUserForm.reset();
      })

    } catch (error: any) {
      console.error('Error HTTP:', error.status);
      console.error('Mensaje del backend:', error.error?.mensaje);
      console.error('Timestamp:', error.error?.timestamp);
    }

  }

  async crearUsuario(){
    if (this.registerUserForm.invalid) {
      this.registerUserForm.markAllAsTouched();
      return
    }

    const usuario: UsuarioRequestDTO = {
      nombre: this.registerUserForm.value.nombre,
      apellidos: this.registerUserForm.value.apellidos,
      fechaNacimiento: this.procesarFecha(this.registerUserForm.value.fecha_nacimiento),
      correo: this.registerUserForm.value.email,
      rol: 'user',
      contrasena: this.registerUserForm.value.pass
    };

    this.usuarioService.crearUsuario(usuario).subscribe({
      next: (res : UsuarioResponseDTO) => {
        console.log('Usuario creado:', res);
        this.snackBar.open('Usuario creado con éxito', 'Cerrar', {
          duration: 3000,
          panelClass: ['app-notification-success']
        });

        // Actualizar la lista de usuarios después de crear uno nuevo
        this.ngOnInit();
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


  confirmarEliminacion(usuario: UsuarioResponseDTO) {
    const dialogRef = this.dialog.open(this.confirmDialogTemplate, {
      width: '350px',
      autoFocus: false,
      data: { 
        nombre: usuario.nombre,
        apellidos: usuario.apellidos
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.eliminarUsuario(usuario.id)
      }

    });
  }

  async eliminarUsuario(id:number){
    try{
      await firstValueFrom(this.usuarioService.eliminarUsuario('Bearer '+this.token, id));
      
      // Actualizar la lista después de eliminar
      this.snackBar.open('Usuario eliminado con éxito', 'Cerrar', {
        duration: 3000,
        panelClass: ['app-notification-success']
      });
      
      this.ngOnInit();

    }catch (error: any) {
      console.error('Error HTTP:', error.status);
      console.error('Mensaje del backend:', error.error?.mensaje);
      console.error('Timestamp:', error.error?.timestamp);

      this.snackBar.open(
        error.error?.mensaje || 'Error al eliminar un usuario',
        'Cerrar',
        {
          duration: 5000,
          panelClass: ['app-notification-error']
        }
      );
    }
  }

  private procesarFecha(fecha: Date): string {
    if (!fecha) return '';
    
    const fechaObj = new Date(fecha);
    const year = fechaObj.getFullYear();
    const month = String(fechaObj.getMonth() + 1).padStart(2, '0');
    const day = String(fechaObj.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  }

  async modificarUsuario(id:number){

    if (this.updateUserForm.invalid) {
      this.updateUserForm.markAllAsTouched();
      return
    }

    const usuario: UsuarioRequestDTO = {
      nombre: this.updateUserForm.value.nombre,
      apellidos: this.updateUserForm.value.apellidos,
      fechaNacimiento: this.procesarFecha(this.updateUserForm.value.fecha_nacimiento),
      correo: this.updateUserForm.value.email,
      rol: 'user',
      contrasena: 'editar'
    };

    this.usuarioService.actualizarUsuario('Bearer '+this.token, id, usuario).subscribe({
      next: (res : UsuarioResponseDTO) => {
        console.log('Usuario actualizado:', res);
        this.snackBar.open('Usuario actualizado con éxito', 'Cerrar', {
          duration: 3000,
          panelClass: ['app-notification-success']
        });

        // Actualizar la lista después de actualizar
        this.ngOnInit();
      },
      error: (error: HttpErrorResponse) => {
        console.error('Error HTTP:', error.status);       
        console.error('Mensaje del backend:', error.error.mensaje);
        console.error('Timestamp:', error.error.timestamp);
        this.snackBar.open(error.error.mensaje || 'Error al actualizar datos de usuario', 'Cerrar', {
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


  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

 


  
}