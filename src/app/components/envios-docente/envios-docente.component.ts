import { DatePipe, CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule, MatCardContent } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogContent, MatDialogClose, MatDialogActions, MatDialog } from '@angular/material/dialog';
import { MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { EnvioResponseDTO } from '../../models/envioresponsedto.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { EnvioService } from '../../services/envio.service';
import { StorageService } from '../../services/storage.service';
import { firstValueFrom } from 'rxjs';
import { UsuarioResponseDTO } from '../../models/usuarioresponsedto.model';

@Component({
  selector: 'app-envios-docente',
  imports: [MatDialogModule, MatDatepickerModule , ReactiveFormsModule  ,MatChipsModule, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatButtonModule, MatInputModule, MatIconModule, MatFormFieldModule, MatCardModule, MatCardContent, DatePipe, CommonModule],
  templateUrl: './envios-docente.component.html',
  styleUrl: './envios-docente.component.scss',
  providers: [provideNativeDateAdapter()],
})


export class EnviosDocenteComponent implements OnInit, AfterViewInit{

  token: string | null = null;
  envios: EnvioResponseDTO[] = [];
  usuario: UsuarioResponseDTO | null = null;

  // Columnas para mostrar datos de envios
  displayedColumns: string[] = [
    'id',
    'correoRealizador',
    'correoDestino',
    'fechaEnvio',
    'estadoEnvio',
    'idEvaluacion',
  ];

  dataSource = new MatTableDataSource<EnvioResponseDTO>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  
  constructor(
    private dialog: MatDialog,
    private envioService: EnvioService,
    private storageService:StorageService,
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    private router: Router) 
  {
  }
  
  async ngOnInit(): Promise<void> {
  
    console.log('Inicia el componente envíos')
  
    try{
      this.token = await this.storageService.get('token');

      this.usuario = await this.storageService.get('usuarioLogueado');

    
      if(this.token != null && this.usuario != null){
        this.envios = await firstValueFrom(this.envioService.obtenerEnviosPorIdUsuario('Bearer '+this.token, this.usuario.id)) 
          
        this.dataSource.data = this.envios;
      }
      
      console.log(this.envios);
      
    }catch (error: any) {
      console.error('Error HTTP:', error.status);
      console.error('Mensaje del backend:', error.error?.mensaje);
      console.error('Timestamp:', error.error?.timestamp);
      
      this.snackBar.open(
         error.error?.mensaje || 'Error al cargar los envios',
        'Cerrar',
        {
          duration: 5000,
          panelClass: ['app-notification-error']
        }
      );
    }
  }
  
  ngAfterViewInit(): void {
     this.dataSource.paginator = this.paginator;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

}

