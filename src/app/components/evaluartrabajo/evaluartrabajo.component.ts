import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule, MatCardContent } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatDialogModule, MatDialogContent, MatDialogClose, MatDialogActions, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule, MatLabel } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core'; // para mat-option
import { MatSliderModule } from '@angular/material/slider';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { StorageService } from '../../services/storage.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { EmailService } from '../../services/email.service';
import { EnvioService } from '../../services/envio.service';
import { EnvioRequestDTO } from '../../models/enviorequestdto.model';
import { Criterio } from '../../models/criterio.model';
import { Resultados } from '../../models/resultados.model';
import { EvaluacionService } from '../../services/evaluacion.service';
import { Evaluacion } from '../../models/evaluacion.model';
import { EvaluacionRequestDTO } from '../../models/evaluacionrequestdto.model';
import { UsuarioResponseDTO } from '../../models/usuarioresponsedto.model';
import { EvaluacionResponseDTO } from '../../models/evaluacionresponsedto.model';
import { lastValueFrom } from 'rxjs';
import { ParametroRequestDTO } from '../../models/parametrorequestdto.model';
import { ParametroService } from '../../services/parametro.service';


@Component({
  selector: 'app-evaluartrabajo',
  imports: [MatSelectModule, MatOptionModule, MatSliderModule, FormsModule,  CommonModule, MatDialogModule, MatDatepickerModule , ReactiveFormsModule, MatDialogContent, MatDialogClose, MatDialogActions ,MatChipsModule, MatTableModule, MatPaginatorModule, MatFormFieldModule, MatButtonModule, MatInputModule, MatIconModule, MatFormFieldModule, MatLabel, MatCardModule, MatCardContent, CommonModule],
  templateUrl: './evaluartrabajo.component.html',
  styleUrl: './evaluartrabajo.component.scss'
})

export class EvaluartrabajoComponent implements OnInit, AfterViewInit{

  token: string | null = null;
  attachedFile: File | null = null; 
  dragOver = false;
  evaluating: boolean = false;
  sending: boolean = false;
  modelo = 'gpt-4';
  temperatura = 0.5;
  maxTokens = 1024;
  top_p = 0.5;
  sendForm!: FormGroup;
  registerCriteriarForm!: FormGroup;
  editCriteriarForm!: FormGroup;
  criterios: Criterio[] = [];
  ponderacionRubrica: number = 0;
  archivoSubido: File | null = null;
  trabajo!: string;
  dialogRef: MatDialogRef<any> | null = null;
  resultado : Resultados[] = [];
  usuario: UsuarioResponseDTO | null = null;
  evaluacionGuardada: EvaluacionResponseDTO | null = null;


  // Columnas para mostrar datos de usuarios
  displayedColumns: string[] = ['nombre', 'peso', 'nivel1', 'nivel2', 'nivel3', 'nivel4', 'nivel5', 'acciones'];
  displayedColumnsResultados: string[] = ['nombre', 'nota', 'observacion'];
  dataSource = new MatTableDataSource<Criterio>([]);
  dataSourceResultados = new MatTableDataSource<Resultados>([]);

  @ViewChild('paginatorCriterios') paginatorCriterios!: MatPaginator;
  @ViewChild('paginatorResultados') paginatorResultados!: MatPaginator;

  @ViewChild('registerCriteriaDialog') registerCriteriaTemplate!: TemplateRef<any>;
  @ViewChild('editCriteriaDialog') editCriteriaTemplate!: TemplateRef<any>;
  @ViewChild('confirmDialog') confirmDialogTemplate!: TemplateRef<any>;
  @ViewChild('sendDialog') sendDialogTemplate!: TemplateRef<any>;

  constructor(
    private parametroService :ParametroService,
    private emailService: EmailService,
    private envioService:EnvioService,
    private evaluacionService: EvaluacionService,
    private dialog: MatDialog,
    private storageService:StorageService,
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    private router: Router,
    
  ){
    this.registerCriteriarForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(50)]],
      peso: [null, [Validators.required, Validators.min(0), Validators.max(100)]],
      nivel5: ['', Validators.required],
      nivel4: ['', Validators.required],
      nivel3: ['', Validators.required],
      nivel2: ['', Validators.required],
      nivel1: ['', Validators.required]
    });

    this.editCriteriarForm = this.fb.group({
      nombre: ['', [Validators.required, Validators.maxLength(50)]],
      peso: [null, [Validators.required, Validators.min(0), Validators.max(100)]],
      nivel5: ['', Validators.required],
      nivel4: ['', Validators.required],
      nivel3: ['', Validators.required],
      nivel2: ['', Validators.required],
      nivel1: ['', Validators.required]
    });

    this.sendForm = this.fb.group({
      to: ['', [Validators.required, Validators.email]],
      subject: ['', [Validators.required, Validators.minLength(3)]],
      message: ['', [Validators.maxLength(500)]],
    });
  }


  async ngOnInit() {

    this.token = await this.storageService.get('token');
    const res = await this.storageService.get('criterios');
    this.usuario = await this.storageService.get('usuarioLogueado');
    if (!res) {
      this.criterios = [];
    } else {
      this.criterios = res as Criterio[];
      this.dataSource.data = [...this.criterios];
      this.dataSourceResultados.data = [...this.resultado];
    }
  }



  onTrabajoFileSelected(event: Event) {
    const file = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.archivoSubido = file;

    if (this.archivoSubido) {
      this.trabajo='';
      console.log('Trabajo académico seleccionado:', this.archivoSubido.name);
    }
  }

  eliminarTrabajo() {
    this.archivoSubido  = null;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  ngAfterViewInit() {
    this.dataSource.paginator = this.paginatorCriterios;
    this.dataSourceResultados.paginator = this.paginatorResultados;
  }

  nuevoCriterio() {
    const dialogRef = this.dialog.open(this.registerCriteriaTemplate, {
      width: '500px',
      autoFocus: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const nuevo: Criterio = {
          nombre: this.registerCriteriarForm.value.nombre,
          peso: this.registerCriteriarForm.value.peso,
          niveles: {
            5: this.registerCriteriarForm.value.nivel5,
            4: this.registerCriteriarForm.value.nivel4,
            3: this.registerCriteriarForm.value.nivel3,
            2: this.registerCriteriarForm.value.nivel2,
            1: this.registerCriteriarForm.value.nivel1
          }
        };

        if(this.sumaDePonderaciones(nuevo.peso) == true){
          this.criterios.push(nuevo);
          this.dataSource.data = [...this.criterios];
          this.storageService.set('criterios', this.criterios);
          this.snackBar.open('Criterio agregado', 'Cerrar', { duration: 2000 });
        }else{
          this.snackBar.open('La ponderación total no puede ser mayor a 100', 'Cerrar', 
             {  duration: 5000,
              panelClass: ['app-notification-error'] 
          });
        }
      
      }
      this.registerCriteriarForm.reset();
    });
  }

  

  eliminarCriterio(criterio: Criterio) {

    const dialogRef = this.dialog.open(this.confirmDialogTemplate, {
      width: '350px',
      autoFocus: false,
      data: { 
        nombre:criterio.nombre,
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        const index = this.criterios.indexOf(criterio);
        if (index >= 0) {
          this.criterios.splice(index, 1);
          this.dataSource.data = [...this.criterios];
          this.storageService.set('criterios', this.criterios);
          this.snackBar.open('Criterio eliminado', 'Cerrar', 
          {  duration: 5000,
              panelClass: ['app-notification-error'] 
          });
        }
      }

    });
    
  }

  sumaDePonderaciones(peso: number): boolean {
    let suma = peso; 
    this.criterios.forEach((criterio) => {
      suma += criterio.peso;
    });

    return suma <= 100;
  }

  editarCriterio(criterio: Criterio) {
    
    this.editCriteriarForm.patchValue({
      nombre: criterio.nombre,
      peso: criterio.peso,
      nivel5: criterio.niveles[5],
      nivel4: criterio.niveles[4],
      nivel3: criterio.niveles[3],
      nivel2: criterio.niveles[2],
      nivel1: criterio.niveles[1]
    });

    const dialogRef = this.dialog.open(this.editCriteriaTemplate, {
      width: '500px',
      autoFocus: false
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {

         if(this.sumaDePonderaciones(this.editCriteriarForm.value.peso) == true){
          criterio.nombre = this.editCriteriarForm.value.nombre;
          criterio.peso = this.editCriteriarForm.value.peso;
          criterio.niveles = {
            5: this.editCriteriarForm.value.nivel5,
            4: this.editCriteriarForm.value.nivel4,
            3: this.editCriteriarForm.value.nivel3,
            2: this.editCriteriarForm.value.nivel2,
            1: this.editCriteriarForm.value.nivel1
          };
          this.dataSource.data = [...this.criterios];
          this.storageService.set('criterios', this.criterios);
          this.snackBar.open('Criterio actualizado', 'Cerrar', { duration: 2000 });
         }else{
           this.snackBar.open('La ponderación total no puede ser mayor a 100', 'Cerrar', 
             {  duration: 5000,
              panelClass: ['app-notification-error'] 
          });
        }

        
        
      }
      this.editCriteriarForm.reset();
    });
  }



  async evaluar() {
    this.evaluating = true;
    console.log(this.trabajo);

    if (!this.criterios.length) {
      this.snackBar.open('Debes definir al menos un criterio en la rúbrica.', 'Cerrar', { duration: 3000 });
      this.evaluating = false;
      return;
    }

    const totalPeso = this.criterios.reduce((sum, c) => sum + c.peso, 0);
    if (totalPeso !== 100) {
      this.snackBar.open(`La ponderación total debe ser 100%. Actualmente es ${totalPeso}%.`, 'Cerrar', { duration: 3000 });
      this.evaluating = false;
      return;
    }

    for (const criterio of this.criterios) {
      for (let nivel = 1; nivel <= 5; nivel++) {
        if (!criterio.niveles[nivel] || criterio.niveles[nivel].trim() === '') {
          this.snackBar.open(`El criterio "${criterio.nombre}" no tiene definido el nivel ${nivel}.`, 'Cerrar', { duration: 3000 });
          this.evaluating = false;
          return;
        }
      }
    }

    if (!this.archivoSubido && (!this.trabajo || this.trabajo.trim() === '')) {
      this.snackBar.open('Debes subir un archivo de trabajo o escribir el trabajo antes de evaluar.', 'Cerrar', { duration: 3000 });
      this.evaluating = false;
      return;
    }

    try {
      if (this.archivoSubido) {
        const evaluacion: Evaluacion = {
          texto: null,
          modelo: this.modelo,
          temperatura: this.temperatura,
          maxTokens: this.maxTokens,
          topP: this.top_p,
          criterios: this.criterios
        };

        const res = await lastValueFrom(
          this.evaluacionService.evaluarArchivo(
            'Bearer ' + this.token,
            evaluacion,
            this.archivoSubido
          )
        );

        console.log('Respuesta:', res);
        this.resultado = res;
        this.dataSourceResultados.data = res;

        const evalureq: EvaluacionRequestDTO = {
          resultado: this.totalNotas().toString(),
          tipoEntradaTrabajo: 'Archivo',
          nombreArchivoTrabajo: this.archivoSubido.name,
          idUsuario: this.usuario!.id
        };

        this.evaluacionGuardada = await lastValueFrom(
          this.evaluacionService.crearEvaluacion('Bearer ' + this.token, evalureq)
        );

        const parametro : ParametroRequestDTO = {
          modeloLenguaje: this.modelo,
          temperatura: this.temperatura,
          maxTokens: this.maxTokens,
          idEvaluacion: this.evaluacionGuardada.id,
          topP: this.top_p
        }

         await lastValueFrom(
          this.parametroService.crearParametro('Bearer ' + this.token, parametro)
        );

      } else if (this.trabajo && this.trabajo.trim() !== '') {
        const evaluacion: Evaluacion = {
          texto: this.trabajo,
          modelo: this.modelo,
          temperatura: this.temperatura,
          maxTokens: this.maxTokens,
          topP: this.top_p,
          criterios: this.criterios
        };

        const res = await lastValueFrom(
          this.evaluacionService.evaluarTexto('Bearer ' + this.token, evaluacion)
        );

        console.log('Respuesta:', res);
        this.resultado = res;
        this.dataSourceResultados.data = res;

        const evalureq: EvaluacionRequestDTO = {
          resultado: this.totalNotas().toString(),
          tipoEntradaTrabajo: 'Texto',
          nombreArchivoTrabajo: '',
          idUsuario: this.usuario!.id
        };

        this.evaluacionGuardada = await lastValueFrom(
          this.evaluacionService.crearEvaluacion('Bearer ' + this.token, evalureq)
        );

        const parametro : ParametroRequestDTO = {
          modeloLenguaje: this.modelo,
          temperatura: this.temperatura,
          maxTokens: this.maxTokens,
          idEvaluacion: this.evaluacionGuardada.id,
          topP: this.top_p
        }

         await lastValueFrom(
          this.parametroService.crearParametro('Bearer ' + this.token, parametro)
        );
      }
    } catch (err) {
      console.error('Error:', err);
      this.snackBar.open('Error al procesar la evaluación.', 'Cerrar', { duration: 3000 });
    } finally {
      this.evaluating = false;
    }
  }


  limpiarResultados() {
    this.dataSourceResultados.data = [];
  }

  descargarResultados() {
    console.log("Descargando resultados...");
    const doc = new jsPDF();
    doc.text('Resultados de la Evaluación', 14, 10);

    const data = this.dataSourceResultados.data.map(r => [
      r.nombre_criterio,
      r.nota_ponderada_criterio,
      r.observaciones_criterio
    ]);

    const total = this.dataSourceResultados.data
      .map(r => r.nota_ponderada_criterio)
      .reduce((acc, val) => acc + Number(val), 0);

    data.push(['TOTAL', total, '']);

    autoTable(doc, {
      head: [['Criterio', 'Nota', 'Observaciones']],
      body: data,
      startY: 20,
      didParseCell: function (data) {
        if (data.row.index === data.table.body.length - 1) {
          data.cell.styles.fontStyle = 'bold';
          data.cell.styles.fillColor = [220, 220, 220];
        }
      }
    });

    doc.save(`Resultados_${new Date().toISOString().slice(0, 10)}.pdf`);
  }



  abrirDialogo() {
    this.dialogRef = this.dialog.open(this.sendDialogTemplate, { width: '450px', autoFocus: false });
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = false;
  }

  onFileDropped(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver = false;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]);
    }
  }

  onFileSelected(event: any) {
    const files = event.target.files;
    if (files && files.length > 0) {
      this.handleFile(files[0]); 
    }
    
    event.target.value = '';
  }

 
  private handleFile(file: File) {
    const maxSize = 10 * 1024 * 1024; 
    const allowedTypes = [
      'application/pdf', 
      'application/msword', 
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
      'text/plain', 
    ];

    if (file.size > maxSize) {
      alert(`El archivo ${file.name} excede el tamaño máximo de 10MB`);
      return;
    }


    if (!allowedTypes.includes(file.type)) {
      alert(`Tipo de archivo no permitido: ${file.name}`);
      return;
    }
  
    this.attachedFile = file;
  }


  removeFile() {
    this.attachedFile = null;
  }


  getFileIcon(fileType: string): string {
    if (fileType.includes('pdf')) return 'picture_as_pdf';
    if (fileType.includes('word') || fileType.includes('document')) return 'description';
    if (fileType.includes('text')) return 'text_snippet';
    if (fileType.includes('image')) return 'image';
    return 'attach_file';
  }

 
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  async enviarEmail() {
    if (this.sendForm.valid) {
      this.sending = true;

    if (!this.token) {
      console.error('No hay token disponible');
      return; 
    }

    try {

      const formValue = this.sendForm.value;
      this.emailService.enviarEmail(
        'Bearer '+this.token,
        formValue.to,
        formValue.subject,
        formValue.message,
        this.attachedFile ? this.attachedFile : undefined

    ).subscribe({
        next: (res) => {
          this.snackBar.open('Correo enviado exitosamente', 'Cerrar', { duration: 3000 });
          this.sendForm.reset;
          
          if (this.dialogRef) {
            this.dialogRef.close();
          }

          const envio : EnvioRequestDTO = {
            correoDestino: this.sendForm.value.to,
            estadoEnvio: 'Enviado',
            idEvaluacion: this.evaluacionGuardada!.id          
          }
          
          this.envioService.crearEnvio('Bearer '+this.token, envio).subscribe({
            next: (res) => console.log('Envio guardado:', res),
            error: (err) => console.error('Error guardando envio:', err)
          });
        },
        error: (err) => {
          console.error('Error enviando email:', err);
          this.snackBar.open('Error al enviar correo', 'Cerrar', { duration: 3000 });
        },
        complete: () => {
          this.sending = false;
        }
      });

      } catch (error) {
        console.error('Error inesperado:', error);
        this.snackBar.open('Ocurrió un error inesperado', 'Cerrar', { duration: 3000 });
        this.sending = false;
      }
    }
  }

  totalNotas(): number {
    if (!this.dataSourceResultados || !this.dataSourceResultados.data) {
      return 0;
    }

    return this.dataSourceResultados.data.reduce(
      (sum, item) => sum + parseFloat(item.nota_ponderada_criterio as any) || 0,
      0
    );

  }


  




}
