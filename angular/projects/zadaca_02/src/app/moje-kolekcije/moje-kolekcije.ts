import { Component, inject, signal } from '@angular/core';
import { KolekcijaI, MojeKolekcijeService } from '../servisi/moje-kolekcije';
import { Router } from '@angular/router';

@Component({
  selector: 'app-moje-kolekcije',
  imports: [],
  templateUrl: './moje-kolekcije.html',
  styleUrl: './moje-kolekcije.scss',
})
export class MojeKolekcije {
  private service = inject(MojeKolekcijeService);
  private router = inject(Router);

  readonly kolekcije = this.service.kolekcije;
  readonly aktivnaKolekcijaId = signal<number | null>(null);

  ngOnInit() {
    this.service.ucitajMojeKolekcije();
  }

  otvoriKolekciju(id: number) {
    this.router.navigate(['/kolekcija', id]);
  }

  toggleJavnost(k: KolekcijaI, event: Event) {
    event.stopPropagation();

    const jeJavna = k.javna === 1 || k.javna === true;
    const nova = jeJavna ? 0 : 1;

    this.service.promijeniJavnost(k.kolekcija_id, nova).subscribe(() => {
      this.service.kolekcije.set(
        this.kolekcije().map((x) => (x.kolekcija_id === k.kolekcija_id ? { ...x, javna: nova } : x))
      );
    });
  }

  pokreniUpload(id: number, event: Event) {
    event.stopPropagation();
    this.aktivnaKolekcijaId.set(id);
    document.getElementById('upload-slika')?.click();
  }

  handleUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    if (!input.files || !this.aktivnaKolekcijaId()) return;

    const file = input.files[0];
    const kolekcijaId = this.aktivnaKolekcijaId()!;

    this.service.uploadSlike(file).subscribe((res) => {
      const putanja = res.putanja_istaknute_slike;

      this.service.promijeniPutanjuSlike(kolekcijaId, putanja).subscribe(() => {
        this.service.kolekcije.set(
          this.kolekcije().map((k: KolekcijaI) =>
            k.kolekcija_id === kolekcijaId ? { ...k, putanja_istaknute_slike: putanja } : k
          )
        );
      });
    });

    input.value = '';
    this.aktivnaKolekcijaId.set(null);
  }

  formatirajDatum(v: string) {
    return new Date(v).toLocaleString('hr-HR');
  }

  uploadSadrzaj(id: number, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/kolekcija', id, 'upload']);
  }
}
