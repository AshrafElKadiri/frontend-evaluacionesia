import { EvaluacionResponseDTO } from "./evaluacionresponsedto.model"

export interface EnvioResponseDTO {
  id: number
  correoDestino: string
  fechaEnvio: string
  estadoEnvio: string
  evaluacion: EvaluacionResponseDTO
}