import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { KolekcijeService } from '../servisi/kolekcije';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-upload-sadrzaja',
  imports: [FormsModule],
  templateUrl: './upload-sadrzaja.html',
  styleUrls: ['./upload-sadrzaja.scss'],
})
export class UploadSadrzajaComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private kolekcijeService = inject(KolekcijeService);

  kolekcijaId = Number(this.route.snapshot.paramMap.get('id'));
  poruka = signal('');
  datoteka?: File;

  naziv = '';
  opis = '';
  tip = 'slika';
  javan = '1';

  onFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.datoteka = input.files[0];
    }
  }

  submit() {
    if (!this.kolekcijaId || !this.datoteka) {
      this.poruka.set('Molim odaberite datoteku.');
      return;
    }

    const formData = new FormData();
    formData.append('datoteka', this.datoteka);
    formData.append('naziv_sadrzaja', this.naziv.trim() || this.datoteka.name);
    formData.append('opis', this.opis);
    formData.append('tip', this.tip);
    formData.append('javan', this.javan);

    this.kolekcijeService.uploadSadrzajUKolekciju(this.kolekcijaId, formData).subscribe({
      next: () => {
        this.poruka.set('Sadržaj je uspješno dodan u kolekciju.');
      },
      error: (err) => {
        if (err.status === 401) {
          this.poruka.set('Neautorizirani pristup!');
        } else {
          this.poruka.set('Greška pri uploadu sadržaja.');
        }
      },
    });
  }

  nazad() {
    this.router.navigate(['/kolekcija', this.kolekcijaId]);
  }
}
