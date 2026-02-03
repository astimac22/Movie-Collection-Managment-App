import { Component, effect, inject, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { KolekcijeService } from '../servisi/kolekcije';

@Component({
  selector: 'app-home-page',
  imports: [RouterModule],
  templateUrl: './home-page.html',
  styleUrl: './home-page.scss',
})
export class HomePage {
  kolekcijeService = inject(KolekcijeService);
  router = inject(Router);

  pretraga = signal('');

  constructor() {
    effect(() => {
      this.kolekcijeService.ucitajSesiju();
      this.kolekcijeService.load();
    });
  }

  promjenaPretrage(vrijednost: string) {
    this.pretraga.set(vrijednost);
    this.kolekcijeService.pretraziJavne(vrijednost.trim());
  }

  idiNaKolekciju(id: number) {
    this.router.navigate(['/kolekcija', id]);
  }
}
