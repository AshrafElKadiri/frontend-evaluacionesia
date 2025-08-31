export interface Criterio {
  nombre: string;
  peso: number; 
  niveles: {
    [key: number]: string;
  };
}