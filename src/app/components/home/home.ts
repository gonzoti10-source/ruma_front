import { Component, signal, computed, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, RouterModule, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

export interface CyberModule {
  id: string;
  title: string;
  path: string;
  fullPath: string;
  icon: string;
  badge: string;
  accentColor: 'cyan' | 'green' | 'amber' | 'magenta';
  summary: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterModule],
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit {

  readonly modules: CyberModule[] = [
    {
      id: 'red-clientes',
      title: 'RED DE CLIENTES',
      path: 'red-clientes',
      fullPath: '/home/red-clientes',
      icon: '🌐',
      badge: 'CLIENTES v2.0',
      accentColor: 'cyan',
      summary: 'Gestión centralizada de constructoras, contactos clave y contratos activos.'
    },
    {
      id: 'inventario',
      title: 'INVENTARIO DE EQUIPO',
      path: 'inventario',
      fullPath: '/home/inventario',
      icon: '🚜',
      badge: 'FLOTA RUMA',
      accentColor: 'green',
      summary: 'Control en tiempo real de maquinaria pesada, estatus y mantenimiento.'
    },
    {
      id: 'gestion-renta',
      title: 'GESTIÓN DE RENTA',
      path: 'gestion-renta',
      fullPath: '/home/gestion-renta',
      icon: '📋',
      badge: 'LOGÍSTICA HUB',
      accentColor: 'amber',
      summary: 'Despachos de equipo, entregas en obra, retornos y lecturas de horómetro.'
    },
    {
      id: 'control-financiero',
      title: 'CONTROL FINANCIERO',
      path: 'control-financiero',
      fullPath: '/home/control-financiero',
      icon: '📈',
      badge: 'MÉTRICAS & ROI',
      accentColor: 'magenta',
      summary: 'Facturación, flujo de caja por máquina y rendimiento de la flota.'
    }
  ];

  activeModuleIndex = signal<number>(0);
  activeModule = computed(() => this.modules[this.activeModuleIndex()]);
  
  // ⚡ Controla si el módulo hijo está abierto a pantalla completa / panel activo
  isModuleOpen = signal<boolean>(false);

  constructor(private router: Router) {}

  ngOnInit() {
    this.syncIndexWithUrl(this.router.url);
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      const url = event.urlAfterRedirects || event.url;
      this.syncIndexWithUrl(url);
      // Si el usuario navega a una subruta directamente, abrimos el panel
      if (url.includes('/home/')) {
        this.isModuleOpen.set(true);
      }
    });
  }

  nextSlide() {
    if (this.isModuleOpen()) return; // Bloquea si el módulo está abierto
    const nextIdx = (this.activeModuleIndex() + 1) % this.modules.length;
    this.activeModuleIndex.set(nextIdx);
  }

  prevSlide() {
    if (this.isModuleOpen()) return;
    const prevIdx = (this.activeModuleIndex() - 1 + this.modules.length) % this.modules.length;
    this.activeModuleIndex.set(prevIdx);
  }

  // Al hacer clic en una tarjeta o botón, abrimos el módulo y navegamos
  openModule(index?: number) {
    if (index !== undefined) {
      this.activeModuleIndex.set(index);
    }
    const selected = this.modules[this.activeModuleIndex()];
    this.isModuleOpen.set(true);
    this.router.navigate(['/home', selected.path]);
  }

  // Botón para regresar al carrusel principal
// Botón para regresar al carrusel manteniendo la ruta base de home
  closeModule() {
    this.isModuleOpen.set(false);
    // Redirige a la sub-ruta por defecto dentro de home para que el router-outlet no quede vacío
    const current = this.activeModule();
    this.router.navigate(['/home', current.path]);
  }

  private syncIndexWithUrl(url: string) {
    const foundIdx = this.modules.findIndex(m => url.includes(m.path));
    if (foundIdx !== -1) {
      this.activeModuleIndex.set(foundIdx);
    }
  }

  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (this.isModuleOpen()) return; // Ignora flechas si el módulo está abierto
    if (event.key === 'ArrowLeft') this.prevSlide();
    if (event.key === 'ArrowRight') this.nextSlide();
  }

  getCardTransform(index: number): string {
    const total = this.modules.length;
    let diff = index - this.activeModuleIndex();
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;

    if (diff === 0) {
      return 'transform: translate3d(0, 0, 120px) scale(1); z-index: 20; opacity: 1; filter: brightness(1.1); pointer-events: auto;';
    } else if (diff === 1) {
      return 'transform: translate3d(260px, 0, -60px) rotateY(-28deg) scale(0.85); z-index: 10; opacity: 0.7; filter: brightness(0.65); pointer-events: auto;';
    } else if (diff === -1) {
      return 'transform: translate3d(-260px, 0, -60px) rotateY(28deg) scale(0.85); z-index: 10; opacity: 0.7; filter: brightness(0.65); pointer-events: auto;';
    } else {
      return 'transform: translate3d(0, 0, -220px) scale(0.5); z-index: 1; opacity: 0; pointer-events: none;';
    }
  }
}