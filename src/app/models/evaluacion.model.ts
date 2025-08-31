import { Criterio } from "./criterio.model"

export interface Evaluacion {
    texto : string | null
    modelo :string
    temperatura: number
    maxTokens : number
    topP : number
    criterios : Criterio[]
}