import { UsuarioResponseDTO } from "./usuarioresponsedto.model"

export interface EvaluacionResponseDTO {
  id: number,
  fecha: string
  resultado: string
  tipoEntradaTrabajo?: string
  nombreArchivoTrabajo?: string
  usuario : UsuarioResponseDTO
}