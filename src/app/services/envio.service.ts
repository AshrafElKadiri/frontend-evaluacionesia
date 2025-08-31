import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { EnvioResponseDTO } from '../models/envioresponsedto.model';
import { Observable } from 'rxjs';
import { EnvioRequestDTO } from '../models/enviorequestdto.model';

@Injectable({
  providedIn: 'root'
})
export class EnvioService {

  private readonly HS_API_URL = 'http://localhost:8081/api';
  private headers = new HttpHeaders;
  
  constructor(
    private http: HttpClient){}

  public obtenerTodosEnvios(token: string): Observable<EnvioResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<EnvioResponseDTO[]>(`${this.HS_API_URL}/Envio/ObtenerEnvios`, { headers: this.headers });
  }

  public obtenerEnviosPaginados(token: string, page: number, size: number): Observable<EnvioResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<EnvioResponseDTO[]>(`${this.HS_API_URL}/Envio/ObtenerEnviosPaginados?page=${page}&size=${size}`, { headers: this.headers });
  }

  public obtenerEnvioPorId(token: string, idEnvio: number): Observable<EnvioResponseDTO> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<EnvioResponseDTO>(`${this.HS_API_URL}/Envio/ObtenerEnvioPorId/${idEnvio}`, { headers: this.headers });
  }

  public obtenerEnviosPorIdEvaluacion(token: string, idEvaluacion: number, page: number, size: number): Observable<EnvioResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<EnvioResponseDTO[]>(`${this.HS_API_URL}/Envio/ObtenerEnviosPorEvaluacionId/${idEvaluacion}?page=${page}&size=${size}`, { headers: this.headers });
  }

  public obtenerEnviosPorIdUsuario(token: string, idUsuario: number): Observable<EnvioResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<EnvioResponseDTO[]>(`${this.HS_API_URL}/Envio/ObtenerEnviosPorUsuarioId/${idUsuario}`, { headers: this.headers });
  }

  public eliminarEnvio(token: string, idEnvio: number): Observable<any> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.delete<any>(`${this.HS_API_URL}/Envio/EliminarEnvio/${idEnvio}`, { headers: this.headers });
  }

  public crearEnvio(token:string, envio: EnvioRequestDTO ): Observable<EnvioResponseDTO>{
    this.headers = new HttpHeaders({ 'Authorization': token, 'Content-Type': 'application/json' });
    return this.http.post<EnvioResponseDTO>(`${this.HS_API_URL}/Envio/GuardarEnvio`, envio, {headers: this.headers});
  }

  public actualizarEnvio(token:string, idEnvio:number, envio: EnvioRequestDTO): Observable<EnvioResponseDTO>{
    this.headers = new HttpHeaders({ 'Authorization': token, 'Content-Type': 'application/json' });
    return this.http.put<EnvioResponseDTO>(`${this.HS_API_URL}/Envio/ActualizarEnvio/${idEnvio}`, envio, {headers: this.headers});
  }
}
