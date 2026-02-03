import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { KolekcijeService } from './kolekcije';

export interface KolekcijaI {
  kolekcija_id: number;
  naziv_kolekcije: string;
  opis: string;
  datum_kreiranja: string;
  javna: number | boolean;
  putanja_istaknute_slike?: string;
}

@Injectable({ providedIn: 'root' })
export class MojeKolekcijeService {
  private http = inject(HttpClient);
  private baseUrl = 'http://localhost:12222/api';

  readonly kolekcije = signal<KolekcijaI[]>([]);
  kolekcijeService = inject(KolekcijeService);

  ucitajMojeKolekcije() {
    this.http.get<KolekcijaI[]>(`${this.baseUrl}/kolekcije/moje`).subscribe({
      next: (k) => this.kolekcije.set(k ?? []),
      error: () => this.kolekcije.set([]),
    });
  }

  promijeniJavnost(id: number, novaVrijednost: number) {
    this.kolekcijeService.kolekcijePromjena.update((v) => v + 1);
    return this.http.put(`${this.baseUrl}/kolekcije/${id}/javnost`, { javna: novaVrijednost });
  }

  promijeniPutanjuSlike(id: number, putanja: string) {
    return this.http.put(`${this.baseUrl}/kolekcije/${id}/putanja`, {
      putanja_istaknute_slike: putanja,
    });
  }

  uploadSlike(file: File) {
    const formData = new FormData();
    formData.append('slika', file);

    return this.http.post<any>(`${this.baseUrl}/upload/slika-kolekcije`, formData);
  }
}
