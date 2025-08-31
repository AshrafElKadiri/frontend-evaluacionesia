import { DatePipe, CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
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
import { EvaluacionResponseDTO } from '../../models/evaluacionresponsedto.model';
import { EvaluacionService } from '../../services/evaluacion.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { StorageService } from '../../services/storage.service';
import { firstValueFrom } from 'rxjs';
import { ParametroResponseDTO } from '../../models/parametroresponsedto.model';
import { ParametroService } from '../../services/parametro.service';
import { MatDividerModule } from '@angular/material/divider';

@Component({
  selector: 'app-evaluaciones',
  imports: [MatDividerModule, MatDialogModule, MatDatepickerModule , MatDialogContent, MatDialogClose, MatDialogActions , MatChipsModule, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatButtonModule, MatInputModule, MatIconModule, MatFormFieldModule, MatLabel, MatCardModule, MatCardContent, DatePipe, CommonModule],
  templateUrl: './evaluaciones.component.html',
  styleUrl: './evaluaciones.component.scss',
  providers: [provideNativeDateAdapter()],
})

export class EvaluacionesComponent implements OnInit, AfterViewInit {
  
  token: string | null = null;
  evaluaciones: EvaluacionResponseDTO[] = [];
  parametrosEvaluacion! : ParametroResponseDTO;
  
  // Columnas para mostrar datos de evaluaciones
  displayedColumns: string[] = [
    'id',
    'idUsuario',
    'fecha',
    'resultado',
    'acciones'
  ];
  
  dataSource = new MatTableDataSource<EvaluacionResponseDTO>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild('confirmDialog') confirmDialogTemplate!: TemplateRef<any>;
  @ViewChild('dataEvaluationDialog') dataEvaluationDialogTemplate!: TemplateRef<any>;
  
  constructor(
    private dialog: MatDialog,
    private parametroService: ParametroService,
    private evaluacionService: EvaluacionService,
    private storageService:StorageService,
    private snackBar: MatSnackBar,
    private router: Router) 
  {}

  async ngOnInit(): Promise<void> {
    console.log('Inicia el componente evaluaciones')
    try{
      this.token = await this.storageService.get('token');
    
      if(this.token != null){
        this.evaluaciones = await firstValueFrom(this.evaluacionService.obtenerTodasEvaluaciones('Bearer '+this.token)) 
        // Actualizar el dataSource con las evaluaciones obtenidas
        this.dataSource.data = this.evaluaciones;
      }
    
      console.log(this.evaluaciones);
    
    }catch (error: any) {
      console.error('Error HTTP:', error.status);
      console.error('Mensaje del backend:', error.error?.mensaje);
      console.error('Timestamp:', error.error?.timestamp);
    
      this.snackBar.open(
        error.error?.mensaje || 'Error al cargar las evaluaciones',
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

  confirmarEliminacion(evaluacion: EvaluacionResponseDTO) {
    const dialogRef = this.dialog.open(this.confirmDialogTemplate, {
      width: '350px',
      autoFocus: false,
      data: { 
        id: evaluacion.id
      }
    });
  
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.eliminarEvaluacion(evaluacion.id)
      }
  
    });
  }

  async eliminarEvaluacion(id:number){
    try{
      await firstValueFrom(this.evaluacionService.eliminarEvaluacion('Bearer '+this.token, id));
      
      // Actualizar la lista después de eliminar
      this.snackBar.open('Evaluación eliminada con éxito', 'Cerrar', {
        duration: 3000,
        panelClass: ['app-notification-success']
      });
      
      this.ngOnInit();

    }catch (error: any) {
      console.error('Error HTTP:', error.status);
      console.error('Mensaje del backend:', error.error?.mensaje);
      console.error('Timestamp:', error.error?.timestamp);

      this.snackBar.open(
        error.error?.mensaje || 'Error al eliminar una evaluacion',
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

  async obtenerParametrosEvaluacion(id:number){
    try{

      this.parametrosEvaluacion = await firstValueFrom(this.parametroService.obtenerParametrosPorIdEvaluacion('Bearer '+this.token, id));
      
    }catch (error: any) {
      console.error('Error HTTP:', error.status);
      console.error('Mensaje del backend:', error.error?.mensaje);
      console.error('Timestamp:', error.error?.timestamp);

      this.snackBar.open(
        error.error?.mensaje || 'Error al obtener los parametros de evaluacion',
        'Cerrar',
        {
          duration: 5000,
          panelClass: ['app-notification-error']
        }
      );
    }
  }

  async verDetallesEvaluacion(evaluacion: EvaluacionResponseDTO){
    
    await this.obtenerParametrosEvaluacion(evaluacion.id);

    console.log(this.parametrosEvaluacion)
    const dialogRef = this.dialog.open(this.dataEvaluationDialogTemplate, {
      width: '550px',
      autoFocus: false,
      data: { 
        evaluacion: evaluacion,
        parametros : this.parametrosEvaluacion 
      }
    });
  
    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        
      }
  
    });
  }



}
