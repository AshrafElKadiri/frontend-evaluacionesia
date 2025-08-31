import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { EvaluacionResponseDTO } from '../models/evaluacionresponsedto.model';
import { Observable } from 'rxjs';
import { EvaluacionRequestDTO } from '../models/evaluacionrequestdto.model';
import { Evaluacion } from '../models/evaluacion.model';
import { Resultados } from '../models/resultados.model';

@Injectable({
  providedIn: 'root'
})
export class EvaluacionService {

  private readonly HS_API_URL = 'http://localhost:8081/api';
  private headers = new HttpHeaders;
  
  constructor(
    private http: HttpClient){}

  public obtenerTodasEvaluaciones(token: string): Observable<EvaluacionResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<EvaluacionResponseDTO[]>(`${this.HS_API_URL}/Evaluacion/ObtenerEvaluaciones`, { headers: this.headers });
  }

  public obtenerEvaluacionesPaginadas(token: string, page: number, size: number): Observable<EvaluacionResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<EvaluacionResponseDTO[]>(`${this.HS_API_URL}/Evaluacion/ObtenerEvaluacionesPaginadas?page=${page}&size=${size}`, { headers: this.headers });
  }

  public obtenerEvaluacionPorId(token: string, idEvaluacion: number): Observable<EvaluacionResponseDTO> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<EvaluacionResponseDTO>(`${this.HS_API_URL}/Evaluacion/ObtenerEvaluacionPorId/${idEvaluacion}`, { headers: this.headers });
  }

  public obtenerEvaluacionesPorIdUsuario(token: string, idUsuario: number): Observable<EvaluacionResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<EvaluacionResponseDTO[]>(`${this.HS_API_URL}/Evaluacion/ObtenerEvaluacionesPorUsuarioId/${idUsuario}`, { headers: this.headers });
  }

  public eliminarEvaluacion(token: string, idEvaluacion: number): Observable<any> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.delete<any>(`${this.HS_API_URL}/Evaluacion/EliminarEvaluacion/${idEvaluacion}`, { headers: this.headers });
  }

  public crearEvaluacion(token:string, evaluacion: EvaluacionRequestDTO ): Observable<EvaluacionResponseDTO>{
    this.headers = new HttpHeaders({ 'Authorization': token, 'Content-Type': 'application/json' });
    return this.http.post<EvaluacionResponseDTO>(`${this.HS_API_URL}/Evaluacion/GuardarEvaluacion`, evaluacion, {headers: this.headers});
  }

  public actualizarEvaluacion(token:string, idEvaluacion:number, evaluacion: EvaluacionRequestDTO): Observable<EvaluacionResponseDTO>{
    this.headers = new HttpHeaders({ 'Authorization': token, 'Content-Type': 'application/json' });
    return this.http.put<EvaluacionResponseDTO>(`${this.HS_API_URL}/Evaluacion/ActualizarEvaluacion/${idEvaluacion}`, evaluacion, {headers: this.headers});
  }

  public evaluarArchivo(token: string,  evaluacion : Evaluacion, pdfFile?: File ): Observable<Resultados[]> { 
    this.headers = new HttpHeaders({ 'Authorization': token });
            
    const formData = new FormData();
    if (pdfFile) {
      formData.append('pdf', pdfFile, pdfFile.name);
    }
  
    formData.append('evaluacion', new Blob([JSON.stringify(evaluacion)], { type: 'application/json' } ));
  
    return this.http.post<Resultados[]>(`${this.HS_API_URL}/Evaluacion/EvaluarArchivo`, formData, { headers: this.headers });
  }
  
  public evaluarTexto(token: string,  evaluacion : Evaluacion): Observable<Resultados[]> { 
    this.headers = new HttpHeaders({ 'Authorization': token });
  
    return this.http.post<Resultados[]>(`${this.HS_API_URL}/Evaluacion/EvaluarTexto`, evaluacion , { headers: this.headers });
  }

}
