
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface RentaFinanciera {
  id: string;
  maquinariaNombre: string;
  clienteEmpresa: string;
  fechaInicio: string;
  fechaFinal: string;
  cobroPorDia: number;
  estatusRenta: 'ACTIVO' | 'POR_VENCER' | 'VENCIDO';
}

export interface GastoFinanciero {
  id: string;
  concepto: string;
  categoria: string;
  maquinaria: string;
  fecha: string;
  importe: number;
  descripcion: string;
}

@Injectable({
  providedIn: 'root'
})
export class FinanzasServices {

  private readonly API_URL = 'http://localhost:4000/ruma/api';
  private readonly STORAGE_KEY = 'ruma_gastos_financieros';

  constructor(private http: HttpClient) {}

  /**
   * Obtiene las rentas registradas en Gestión de Rentas.
   */
  public obtenerRentas(): Observable<RentaFinanciera[]> {
    return this.http
      .get<any>(`${this.API_URL}/gestion-renta/obtenerRentas`)
      .pipe(
        map(response => {
          const rows = Array.isArray(response)
            ? response
            : response?.rows ?? response?.data ?? [];

          return rows.map((item: any) => ({
            id: String(item.id),
            maquinariaNombre:
              item.maquinariaNombre ?? item.maquinaria_nombre ?? '',
            clienteEmpresa:
              item.clienteEmpresa ?? item.cliente_empresa ?? '',
            fechaInicio:
              item.fechaInicio ?? item.fecha_inicio ?? '',
            fechaFinal:
              item.fechaFinal ?? item.fecha_final ?? '',
            cobroPorDia: Number(
              item.cobroPorDia ?? item.cobro_por_dia ?? 0
            ),
            estatusRenta: (
              item.estatusRenta ??
              item.estatus_renta ??
              'ACTIVO'
            ).toUpperCase() as RentaFinanciera['estatusRenta']
          }));
        })
      );
  }

  /**
   * Obtiene los gastos guardados.
   */
  public obtenerGastos(): GastoFinanciero[] {
    if (typeof localStorage === 'undefined') {
      return [];
    }

    try {
      const datos = localStorage.getItem(this.STORAGE_KEY);
      return datos ? JSON.parse(datos) : [];
    } catch (error) {
      console.error('Error al obtener gastos:', error);
      return [];
    }
  }

  /**
   * Registra un gasto.
   */
  public registrarGasto(gasto: GastoFinanciero): void {
    const gastos = this.obtenerGastos();
    gastos.push(gasto);
    this.guardarGastos(gastos);
  }

  /**
   * Elimina un gasto.
   */
  public eliminarGasto(id: string): void {
    const gastos = this.obtenerGastos()
      .filter(gasto => gasto.id !== id);

    this.guardarGastos(gastos);
  }

  /**
   * Guarda todos los gastos.
   */
  private guardarGastos(gastos: GastoFinanciero[]): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(
        this.STORAGE_KEY,
        JSON.stringify(gastos)
      );
    }
  }
}
