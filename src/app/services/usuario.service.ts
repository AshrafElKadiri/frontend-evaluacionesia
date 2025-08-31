import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { UsuarioResponseDTO } from '../models/usuarioresponsedto.model';
import { Observable } from 'rxjs';
import { UsuarioRequestDTO } from '../models/usuariorequestdto.model';

@Injectable({
  providedIn: 'root'
})
export class UsuarioService {

  private readonly HS_API_URL = 'http://localhost:8081/api';
  private headers = new HttpHeaders;
  
  constructor(
    private http: HttpClient){}

  public obtenerTodosUsuarios(token: string): Observable<UsuarioResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<UsuarioResponseDTO[]>(`${this.HS_API_URL}/Usuario/ObtenerUsuarios`, { headers: this.headers });
  }

  public obtenerUsuariosDocentes(token: string): Observable<UsuarioResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<UsuarioResponseDTO[]>(`${this.HS_API_URL}/Usuario/ObtenerUsuariosDocentes`, { headers: this.headers });
  }

  public obtenerUsuariosAdministradores(token: string): Observable<UsuarioResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<UsuarioResponseDTO[]>(`${this.HS_API_URL}/Usuario/ObtenerUsuariosAdministradores`, { headers: this.headers });
  }

  public obtenerTodosUsuariosPaginados(token: string, page: number, size: number): Observable<UsuarioResponseDTO[]> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<UsuarioResponseDTO[]>(`${this.HS_API_URL}/Usuario/ObtenerUsuariosPaginados?page=${page}&size=${size}`, { headers: this.headers });
  }

  public obtenerUsuarioPorId(token: string, idUsuario: number): Observable<UsuarioResponseDTO> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<UsuarioResponseDTO>(`${this.HS_API_URL}/Usuario/ObtenerUsuarioPorId/${idUsuario}`, { headers: this.headers });
  }

  public obtenerUsuarioPorCorreo(token: string, correo: string): Observable<UsuarioResponseDTO> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.get<UsuarioResponseDTO>(`${this.HS_API_URL}/Usuario/ObtenerUsuarioPorCorreo/${correo}`, { headers: this.headers });
  }

  public eliminarUsuario(token: string, idUsuario: number): Observable<any> {
    this.headers = new HttpHeaders({ 'Authorization': token });
    return this.http.delete<any>(`${this.HS_API_URL}/Usuario/EliminarUsuario/${idUsuario}`, { headers: this.headers });
  }

  public crearUsuario(usuario: UsuarioRequestDTO): Observable<UsuarioResponseDTO>{
    this.headers = new HttpHeaders({'Content-Type': 'application/json' });
    return this.http.post<UsuarioResponseDTO>(`${this.HS_API_URL}/Usuario/GuardarUsuario`, usuario, {headers: this.headers});
  }

  public actualizarUsuario(token:string, idUsuario:number, usuario: UsuarioRequestDTO): Observable<UsuarioResponseDTO>{
    this.headers = new HttpHeaders({ 'Authorization': token, 'Content-Type': 'application/json' });
    return this.http.put<UsuarioResponseDTO>(`${this.HS_API_URL}/Usuario/ActualizarUsuario/${idUsuario}`, usuario, {headers: this.headers});
  }


}
