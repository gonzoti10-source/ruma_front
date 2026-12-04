
import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { firstValueFrom } from 'rxjs';

import {
  FinanzasServices,
  RentaFinanciera,
  GastoFinanciero
} from '../../services/finanzas/finanzas-services';

type FiltroRenta = 'TODOS' | 'ACTIVO' | 'POR_VENCER' | 'VENCIDO';

@Component({
  selector: 'app-control-financiero',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './control-financiero.html',
  styleUrl: './control-financiero.css'
})
export class ControlFinanciero implements OnInit {

  rentas = signal<RentaFinanciera[]>([]);
  gastos = signal<GastoFinanciero[]>([]);

  cargando = signal(false);
  error = signal('');

  filtroRenta = signal<FiltroRenta>('TODOS');
  mesSeleccionado = signal(this.obtenerMesActual());

  mostrarFormularioGasto = signal(false);

  categoriasGasto = [
    'Mantenimiento y reparaciones',
    'Refacciones',
    'Combustible',
    'Compra de maquinaria',
    'Herramientas y accesorios',
    'Administrativos',
    'Otros'
  ];

  nuevoGasto: GastoFinanciero = this.formularioVacio();

  constructor(
    private finanzasServices: FinanzasServices
  ) {}

  ngOnInit(): void {
    this.cargarInformacion();
  }

  // ==========================================
  // CARGA DE INFORMACIÓN
  // ==========================================

  async cargarInformacion(): Promise<void> {
    this.cargando.set(true);
    this.error.set('');

    try {
      const rentas = await firstValueFrom(
        this.finanzasServices.obtenerRentas()
      );

      this.rentas.set(rentas);
      this.gastos.set(this.finanzasServices.obtenerGastos());

    } catch (error) {
      console.error('Error al cargar finanzas:', error);

      this.error.set(
        'No fue posible cargar las rentas. Verifica la conexión con el servidor.'
      );
    } finally {
      this.cargando.set(false);
    }
  }

  // ==========================================
  // CLASIFICACIÓN DE RENTAS
  // ==========================================

  rentasActivas = computed(() =>
    this.rentas().filter(r => r.estatusRenta === 'ACTIVO')
  );

  rentasPorVencer = computed(() =>
    this.rentas().filter(r => r.estatusRenta === 'POR_VENCER')
  );

  rentasVencidas = computed(() =>
    this.rentas().filter(r => r.estatusRenta === 'VENCIDO')
  );

  rentasFiltradas = computed(() => {
    const filtro = this.filtroRenta();

    if (filtro === 'TODOS') {
      return this.rentas();
    }

    return this.rentas().filter(
      renta => renta.estatusRenta === filtro
    );
  });

  // ==========================================
  // INDICADORES GENERALES
  // ==========================================

  ingresosAcumulados = computed(() =>
    this.calcularIngresosHasta(new Date())
  );

  gastosAcumulados = computed(() => {
    const hoy = this.obtenerFechaTexto(new Date());

    return this.gastos()
      .filter(g => g.fecha <= hoy)
      .reduce(
        (total, gasto) => total + Number(gasto.importe),
        0
      );
  });

  utilidadAcumulada = computed(() =>
    this.ingresosAcumulados() - this.gastosAcumulados()
  );

  // ==========================================
  // RESULTADO DEL MES SELECCIONADO
  // ==========================================

  ingresosMesSeleccionado = computed(() =>
    this.calcularIngresosMes(this.mesSeleccionado())
  );

  gastosMesSeleccionado = computed(() => {
    const mes = this.mesSeleccionado();

    return this.gastos()
      .filter(g => g.fecha?.substring(0, 7) === mes)
      .reduce(
        (total, gasto) => total + Number(gasto.importe),
        0
      );
  });

  utilidadMesSeleccionado = computed(() =>
    this.ingresosMesSeleccionado() -
    this.gastosMesSeleccionado()
  );

  // ==========================================
  // CÁLCULO DE INGRESOS
  // ==========================================

  /**
   * Distribuye el ingreso de cada renta entre
   * los meses correspondientes.
   *
   * Cuenta los días desde el inicio de la renta
   * hasta la fecha final o hasta hoy.
   *
   * No contabiliza días futuros.
   */
  private calcularIngresosMes(mes: string): number {

    const hoy = this.obtenerFechaLocal(new Date());

    return this.rentas().reduce((total, renta) => {

      const inicio = this.parsearFecha(renta.fechaInicio);
      const final = this.parsearFecha(renta.fechaFinal);

      if (!inicio || !final || final < inicio) {
        return total;
      }

      const limite = final < hoy ? final : hoy;

      if (inicio > limite) {
        return total;
      }

      let subtotal = 0;
      const fecha = new Date(inicio);

      while (fecha <= limite) {

        if (this.obtenerMesActual(fecha) === mes) {
          subtotal += Number(renta.cobroPorDia) || 0;
        }

        fecha.setDate(fecha.getDate() + 1);
      }

      return total + subtotal;

    }, 0);
  }

  /**
   * Calcula todos los ingresos generados hasta hoy.
   */
  private calcularIngresosHasta(fechaLimite: Date): number {

    const hoy = this.obtenerFechaLocal(fechaLimite);

    return this.rentas().reduce((total, renta) => {

      const inicio = this.parsearFecha(renta.fechaInicio);
      const final = this.parsearFecha(renta.fechaFinal);

      if (!inicio || !final || final < inicio) {
        return total;
      }

      const limite = final < hoy ? final : hoy;

      if (inicio > limite) {
        return total;
      }

      const dias =
        Math.floor(
          (limite.getTime() - inicio.getTime()) / 86400000
        ) + 1;

      return total +
        dias * (Number(renta.cobroPorDia) || 0);

    }, 0);
  }

  // ==========================================
  // HISTORIAL MENSUAL
  // ==========================================

  mesesDisponibles = computed(() => {

    const meses: {
      valor: string;
      nombre: string;
    }[] = [];

    const fecha = new Date();

    for (let i = 0; i < 24; i++) {

      const actual = new Date(
        fecha.getFullYear(),
        fecha.getMonth() - i,
        1
      );

      meses.push({
        valor: this.obtenerMesActual(actual),
        nombre: actual.toLocaleDateString('es-MX', {
          month: 'long',
          year: 'numeric'
        })
      });
    }

    return meses;
  });

  historialMensual = computed(() => {

    return this.mesesDisponibles().map(mes => {

      const ingresos = this.calcularIngresosMes(mes.valor);

      const gastos = this.gastos()
        .filter(g => g.fecha?.substring(0, 7) === mes.valor)
        .reduce(
          (total, gasto) => total + Number(gasto.importe),
          0
        );

      return {
        ...mes,
        ingresos,
        gastos,
        utilidad: ingresos - gastos
      };
    });
  });

  ingresosUltimosSeisMeses = computed(() =>
    this.historialMensual().slice(0, 6).reverse()
  );

  maximoGrafica = computed(() => {

    const valores = this.ingresosUltimosSeisMeses()
      .map(m => Math.max(m.ingresos, m.gastos, 0));

    return Math.max(...valores, 1);
  });

  // ==========================================
  // REGISTRO DE GASTOS
  // ==========================================

  abrirFormularioGasto(): void {
    this.nuevoGasto = this.formularioVacio();
    this.mostrarFormularioGasto.set(true);
  }

  cerrarFormularioGasto(): void {
    this.mostrarFormularioGasto.set(false);
  }

  guardarGasto(): void {

    const gasto = this.nuevoGasto;

    if (
      !gasto.concepto.trim() ||
      !gasto.categoria ||
      !gasto.fecha ||
      !gasto.importe ||
      Number(gasto.importe) <= 0
    ) {
      return;
    }

    const nuevo: GastoFinanciero = {
      ...gasto,
      id: this.generarId(),
      importe: Number(gasto.importe),
      concepto: gasto.concepto.trim(),
      descripcion: gasto.descripcion?.trim() ?? ''
    };

    this.finanzasServices.registrarGasto(nuevo);

    this.gastos.set(
      this.finanzasServices.obtenerGastos()
    );

    this.cerrarFormularioGasto();
  }

  eliminarGasto(gasto: GastoFinanciero): void {

    const confirmar = confirm(
      `¿Eliminar el gasto "${gasto.concepto}"?`
    );

    if (!confirmar) return;

    this.finanzasServices.eliminarGasto(gasto.id);

    this.gastos.set(
      this.finanzasServices.obtenerGastos()
    );
  }

  // ==========================================
  // FILTROS Y ESTATUS
  // ==========================================

  cambiarFiltro(filtro: FiltroRenta): void {
    this.filtroRenta.set(filtro);
  }

  obtenerEstatusTexto(estatus: string): string {

    const textos: Record<string, string> = {
      ACTIVO: 'ACTIVA',
      POR_VENCER: 'POR VENCER',
      VENCIDO: 'VENCIDA'
    };

    return textos[estatus] ?? estatus;
  }

  // ==========================================
  // UTILIDADES DE FECHAS
  // ==========================================

  private obtenerFechaLocal(fecha: Date): Date {
    return new Date(
      fecha.getFullYear(),
      fecha.getMonth(),
      fecha.getDate()
    );
  }

  /**
   * Convierte una fecha al formato YYYY-MM-DD.
   * Permite comparar fechas como cadenas.
   */
  private obtenerFechaTexto(fecha: Date): string {
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');

    return `${anio}-${mes}-${dia}`;
  }

  private parsearFecha(valor: string): Date | null {

    if (!valor) return null;

    const fechaTexto = valor.substring(0, 10);
    const partes = fechaTexto.split('-');

    if (partes.length !== 3) return null;

    const [anio, mes, dia] = partes.map(Number);

    if (!anio || !mes || !dia) return null;

    return new Date(anio, mes - 1, dia);
  }

  private obtenerMesActual(fecha: Date = new Date()): string {

    const anio = fecha.getFullYear();
    const mes = String(
      fecha.getMonth() + 1
    ).padStart(2, '0');

    return `${anio}-${mes}`;
  }

  private formularioVacio(): GastoFinanciero {

    const hoy = new Date();

    return {
      id: '',
      concepto: '',
      categoria: '',
      maquinaria: '',
      fecha: this.obtenerFechaTexto(hoy),
      importe: 0,
      descripcion: ''
    };
  }

  private generarId(): string {
    return `GAS-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }
}
