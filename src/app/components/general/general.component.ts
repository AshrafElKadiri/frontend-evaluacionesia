import { Component, OnInit } from '@angular/core';
import { MatCardContent, MatCardModule } from '@angular/material/card';
import { NgApexchartsModule, ApexAxisChartSeries, ApexChart, ApexTitleSubtitle} from 'ng-apexcharts';
import { UsuarioResponseDTO } from '../../models/usuarioresponsedto.model';
import { UsuarioService } from '../../services/usuario.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { StorageService } from '../../services/storage.service';
import { firstValueFrom } from 'rxjs';
import { EnvioService } from '../../services/envio.service';
import { EvaluacionService } from '../../services/evaluacion.service';
import { EvaluacionResponseDTO } from '../../models/evaluacionresponsedto.model';
import { EnvioResponseDTO } from '../../models/envioresponsedto.model';
import { CommonModule } from '@angular/common';


@Component({
  selector: 'app-general',
  imports: [NgApexchartsModule, MatCardContent, MatCardModule, CommonModule],
  templateUrl: './general.component.html',
  styleUrl: './general.component.scss'
})

export class GeneralComponent implements OnInit {
  
  gredientChartOptionsUsers: any;
  gredientChartOptionsEvaluations: any;
  gredientChartOptionsSends: any;
  token: string | null = null;
  usuarios: UsuarioResponseDTO[] = [];
  evaluaciones:EvaluacionResponseDTO[] = []
  envios:EnvioResponseDTO[] = []
  
  constructor(
    private usuarioService: UsuarioService,
    private envioService: EnvioService,
    private evaluacionService: EvaluacionService,
    private storageService:StorageService,
    private snackBar: MatSnackBar,
    private router: Router) 
  {

  }

  async ngOnInit(): Promise<void> {
    console.log('inicia el componente general');

    try {
      this.token = await this.storageService.get('token');

      if (this.token) {

        this.usuarios = await firstValueFrom(this.usuarioService.obtenerUsuariosDocentes('Bearer ' + this.token));
        this.evaluaciones = await firstValueFrom(this.evaluacionService.obtenerTodasEvaluaciones('Bearer ' + this.token));
        this.envios = await firstValueFrom(this.envioService.obtenerTodosEnvios('Bearer ' + this.token));
        

      }

      this.cargarEstadisticaUsuarios();
      this.cargarEstadisticaEnvios();
      this.cargarEstadisticaEvaluaciones();
      

    } catch (error: any) {
      console.error('Error HTTP:', error.status);
      console.error('Mensaje del backend:', error.error?.mensaje);
      console.error('Timestamp:', error.error?.timestamp);

      this.snackBar.open(
        error.error?.mensaje || 'Error detectado',
        'Cerrar',
        {
          duration: 5000,
          panelClass: ['app-notification-error']
        }
      );
    }
  }

  // Helper para nombre de mes
  private getNombreMes(mes: number): string {
    const nombres = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];
    return nombres[mes - 1];
  }

  cargarEstadisticaUsuarios(){
    const registrosPorMes: { [mes: string]: number } = {};
      
      const yearActual = new Date().getFullYear();

      for (let mes = 1; mes <= 12; mes++) {
        const clave = `${yearActual}-${mes.toString().padStart(2, '0')}`;
        registrosPorMes[clave] = 0;
      }

      this.usuarios.forEach(user => {
        if (user.fechaRegistro) {
          const fechaObj = new Date(user.fechaRegistro);
          const mesClave = `${fechaObj.getFullYear()}-${(fechaObj.getMonth() + 1).toString().padStart(2, '0')}`;
          registrosPorMes[mesClave] = (registrosPorMes[mesClave] || 0) + 1;
        }
      });

      const mesesOrdenados = Object.keys(registrosPorMes).sort();

      const nombresMeses = mesesOrdenados.map(mesClave => {
      const [year, mes] = mesClave.split('-');
        return `${this.getNombreMes(+mes)} ${year}`;
      });

      const valores = mesesOrdenados.map(mesClave => registrosPorMes[mesClave]);
      
      this.gredientChartOptionsUsers = {
        series: [{
          name:'Usuarios registrados',
          data:valores
        }],
        chart: {
          height: 350,
          type: 'line',

          fontFamily: "'Poppins', sans-serif",
          foreColor: '#adb0bb',
          toolbar: { show: false }
        },
        stroke: { width: 7, curve: 'smooth' },
        xaxis: { categories: nombresMeses },
        fill: {
          type: 'gradient',
          gradient: {
            shade: 'dark',
            gradientToColors: ['#5D87FF'],
            shadeIntensity: 1,
            type: 'horizontal',
            opacityFrom: 1,
            opacityTo: 0.9,
            stops: [0, 100, 100, 100],
          },
        },
        markers: { size: 4, opacity: 0.9, colors: ['#5D87FF'], strokeColor: '#fff', strokeWidth: 2 },
        yaxis: { min: 0 },
        tooltip: { theme: 'dark' },
        grid: { show: false }
      };
  }

  cargarEstadisticaEvaluaciones(){
    const registrosPorMes: { [mes: string]: number } = {};
      
      const yearActual = new Date().getFullYear();

      for (let mes = 1; mes <= 12; mes++) {
        const clave = `${yearActual}-${mes.toString().padStart(2, '0')}`;
        registrosPorMes[clave] = 0;
      }

      this.evaluaciones.forEach(evaluacion => {
        if (evaluacion.fecha) {
          const fechaObj = new Date(evaluacion.fecha);
          const mesClave = `${fechaObj.getFullYear()}-${(fechaObj.getMonth() + 1).toString().padStart(2, '0')}`;
          registrosPorMes[mesClave] = (registrosPorMes[mesClave] || 0) + 1;
        }
      });

      const mesesOrdenados = Object.keys(registrosPorMes).sort();

      const nombresMeses = mesesOrdenados.map(mesClave => {
      const [year, mes] = mesClave.split('-');
        return `${this.getNombreMes(+mes)} ${year}`;
      });

      const valores = mesesOrdenados.map(mesClave => registrosPorMes[mesClave]);
      
      this.gredientChartOptionsEvaluations = {
        series: [{
          name:'Evaluaciones realizadas',
          data:valores
        }],
        chart: {
          height: 350,
          type: 'line',
          zoom: { enabled: false },
          fontFamily: "'Poppins', sans-serif",
          foreColor: '#adb0bb',
          toolbar: { show: false }
        },
        stroke: { width: 7, curve: 'smooth', colors: ['#13DEB9'] },
        xaxis: { categories: nombresMeses },
        fill: {
          type: 'gradient',
          gradient: {
            shade: 'dark',
            gradientToColors: ['#13DEB9'],
            shadeIntensity: 1,
            type: 'horizontal',
            opacityFrom: 1,
            opacityTo: 0.9,
            stops: [0, 100, 100, 100],
          },
        },
        markers: { size: 4, opacity: 0.9, colors: ['#13DEB9'], strokeColor: '#fff', strokeWidth: 2 },
        yaxis: { min: 0 },
        tooltip: { theme: 'dark' },
        grid: { show: false }
      };
  }

  cargarEstadisticaEnvios(){
    const registrosPorMes: { [mes: string]: number } = {};
      
      const yearActual = new Date().getFullYear();

      for (let mes = 1; mes <= 12; mes++) {
        const clave = `${yearActual}-${mes.toString().padStart(2, '0')}`;
        registrosPorMes[clave] = 0;
      }

      this.envios.forEach(envio => {
        if (envio.fechaEnvio) {
          const fechaObj = new Date(envio.fechaEnvio);
          const mesClave = `${fechaObj.getFullYear()}-${(fechaObj.getMonth() + 1).toString().padStart(2, '0')}`;
          registrosPorMes[mesClave] = (registrosPorMes[mesClave] || 0) + 1;
        }
      });

      const mesesOrdenados = Object.keys(registrosPorMes).sort();

      const nombresMeses = mesesOrdenados.map(mesClave => {
      const [year, mes] = mesClave.split('-');
        return `${this.getNombreMes(+mes)} ${year}`;
      });

      const valores = mesesOrdenados.map(mesClave => registrosPorMes[mesClave]);
      
      this.gredientChartOptionsSends = {
        series: [{
          name:'Envíos realizados',
          data:valores
        }],
        chart: {
          height: 350,
          type: 'line',
          zoom: { enabled: false },
          fontFamily: "'Poppins', sans-serif",
          foreColor: '#adb0bb',
          toolbar: { show: false }
        },
        stroke: { width: 7, curve: 'smooth', colors: ['#FFAE1F']  },
        xaxis: { categories: nombresMeses },
        fill: {
          type: 'gradient',
          gradient: {
            shade: 'dark',
            gradientToColors: ['#FFAE1F'],
            shadeIntensity: 1,
            type: 'horizontal',
            opacityFrom: 1,
            opacityTo: 0.9,
            stops: [0, 100, 100, 100],
          },
        },
        markers: { size: 4, opacity: 0.9, colors: ['#FFAE1F'], strokeColor: '#fff', strokeWidth: 2 },
        yaxis: { min: 0 },
        tooltip: { theme: 'dark' },
        grid: { show: false }
      };
  }

  
}