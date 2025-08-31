import { DatePipe, CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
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
import { EnvioService } from '../../services/envio.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { StorageService } from '../../services/storage.service';
import { firstValueFrom } from 'rxjs';


@Component({
  selector: 'app-envios',
  imports: [MatDialogModule, MatDatepickerModule , ReactiveFormsModule, MatDialogContent, MatDialogClose, MatDialogActions ,MatChipsModule, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatButtonModule, MatInputModule, MatIconModule, MatFormFieldModule, MatCardModule, MatCardContent, DatePipe, CommonModule],
  templateUrl: './envios.component.html',
  styleUrl: './envios.component.scss',
  providers: [provideNativeDateAdapter()],
})
export class EnviosComponent implements OnInit, AfterViewInit{
  
  token: string | null = null;
  envios: EnvioResponseDTO[] = [];

  // Columnas para mostrar datos de envios
  displayedColumns: string[] = [
    'id',
    'correoRealizador',
    'correoDestino',
    'fechaEnvio',
    'estadoEnvio',
    'idEvaluacion',
    'acciones'
  ];

  dataSource = new MatTableDataSource<EnvioResponseDTO>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('confirmDialog') confirmDialogTemplate!: TemplateRef<any>;
  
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
  
      if(this.token != null){
        this.envios = await firstValueFrom(this.envioService.obtenerTodosEnvios('Bearer '+this.token)) 
        // Actualizar el dataSource con los envios obtenidos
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


  confirmarEliminacion(envio: EnvioResponseDTO) {
    const dialogRef = this.dialog.open(this.confirmDialogTemplate, {
      width: '350px',
      autoFocus: false,
      data: { 
        id: envio.id
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.eliminarEnvio(envio.id)
      }
    });
  }

  async eliminarEnvio(id:number){
    try{
      await firstValueFrom(this.envioService.eliminarEnvio('Bearer '+this.token, id));
      
      // Actualizar la lista después de eliminar
      this.snackBar.open('Envío eliminado con éxito', 'Cerrar', {
        duration: 3000,
        panelClass: ['app-notification-success']
      });
      
      this.ngOnInit();

    }catch (error: any) {
      console.error('Error HTTP:', error.status);
      console.error('Mensaje del backend:', error.error?.mensaje);
      console.error('Timestamp:', error.error?.timestamp);

      this.snackBar.open(
        error.error?.mensaje || 'Error al eliminar un envío',
        'Cerrar',
        {
          duration: 5000,
          panelClass: ['app-notification-error']
        }
      );
    }
  }


  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }
}
