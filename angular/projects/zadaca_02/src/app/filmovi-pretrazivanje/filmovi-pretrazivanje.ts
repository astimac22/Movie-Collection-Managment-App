import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FilmoviService } from '../servisi/filmovi';
import { KolekcijeService } from '../servisi/kolekcije';

@Component({
  selector: 'app-filmovi-pretrazivanje',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './filmovi-pretrazivanje.html',
  styleUrl: './filmovi-pretrazivanje.scss',
})
export class FilmoviPretrazivanje implements OnInit {
  filter = '';
  poruka = '';

  kolekcije: any[] = [];
  odabranaKolekcija = '';

  filmovi: any[] = [];
  stranica = 1;
  ukupnoStranica = 0;

  constructor(private filmoviService: FilmoviService, private kolekcijeService: KolekcijeService) {}

  ngOnInit() {
    this.ucitajKolekcije();
    this.dohvatiFilmove(1);
  }

  ucitajKolekcije() {
    this.kolekcijeService.mojeKolekcije().subscribe({
      next: (data: any[]) => {
        this.kolekcije = data;
      },
      error: (err: { status: number }) => {
        this.poruka =
          err.status === 401
            ? 'Neautorizirani pristup! Prijavite se!'
            : 'Greška u dohvatu kolekcija!';
      },
    });
  }

  dohvatiFilmove(str: number) {
    this.stranica = str;
    this.filmoviService.dohvatiFilmove(str, this.filter).subscribe({
      next: (data) => {
        this.filmovi = data.results;
        this.ukupnoStranica = data.total_pages;
      },
      error: (err) => {
        this.filmovi = [];
        this.poruka =
          err.status === 401
            ? 'Neautorizirani pristup! Prijavite se!'
            : 'Greška u dohvatu filmova!';
      },
    });
  }

  dodajUKolekciju(film: any) {
    if (!this.odabranaKolekcija) {
      this.poruka = 'Molim odaberite kolekciju prije dodavanja.';
      return;
    }

    const tijelo = {
      naziv_sadrzaja: film.title,
      opis: film.overview,
      tip: 'film',
      putanja: 'https://image.tmdb.org/t/p/w600_and_h900_bestv2/' + film.poster_path,
      javni: 1,
    };

    this.kolekcijeService.dodajTmdbSadrzaj(this.odabranaKolekcija, tijelo).subscribe({
      next: () => (this.poruka = 'Sadržaj dodan u kolekciju.'),
      error: (err: { status: number }) =>
        (this.poruka =
          err.status === 401
            ? 'Neautorizirani pristup! Prijavite se!'
            : 'Greška pri dodavanju sadržaja u kolekciju.'),
    });
  }
}
