import { Component, OnInit, computed, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { KolekcijaI, KorisnikI, ModeratorService } from '../servisi/moderator';

@Component({
  selector: 'app-moderator',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './moderator.html',
  styleUrl: './moderator.scss',
})
export class Moderator implements OnInit {
  moderatorService = inject(ModeratorService);

  readonly poruka = signal<string>('');
  readonly jeGreska = signal<boolean>(false);

  naziv = '';
  opis = '';
  javna = false;

  readonly urediPanel = signal<boolean>(false);
  urediId: number | null = null;
  urediNaziv = '';
  urediOpis = '';
  urediJavna = false;

  readonly korisniciPanel = signal<boolean>(false);
  aktivnaKolekcijaId: number | null = null;
  naslovKorisnici = 'Upravljanje korisnicima kolekcije';
  korimeDodaj = '';

  readonly kolekcije = computed(() => this.moderatorService.kolekcije());
  readonly korisnici = computed(() => this.moderatorService.korisniciKolekcije());

  async ngOnInit(): Promise<void> {
    await this.osvjeziKolekcije();
  }

  private prikaziPoruku(tekst: string, greska: boolean): void {
    this.poruka.set(tekst);
    this.jeGreska.set(greska);
  }

  async osvjeziKolekcije(): Promise<void> {
    try {
      await this.moderatorService.dohvatiModeratoroveKolekcije();
    } catch (e) {
      this.prikaziPoruku('Greška pri dohvaćanju kolekcija.', true);
    }
  }

  async kreiraj(): Promise<void> {
    const n = this.naziv.trim();
    const o = this.opis.trim();
    const j = this.javna ? 1 : 0;

    if (!n) {
      this.prikaziPoruku('Naziv kolekcije je obavezan.', true);
      return;
    }

    try {
      await this.moderatorService.kreirajKolekciju({
        naziv_kolekcije: n,
        opis: o,
        javna: j,
      });
      this.prikaziPoruku('Kolekcija uspješno kreirana!', false);

      this.naziv = '';
      this.opis = '';
      this.javna = false;

      await this.osvjeziKolekcije();
    } catch (e) {
      this.prikaziPoruku('Greška pri kreiranju kolekcije.', true);
    }
  }

  otvoriUredi(k: KolekcijaI): void {
    this.urediId = k.kolekcija_id;
    this.urediNaziv = k.naziv_kolekcije ?? '';
    this.urediOpis = k.opis ?? '';
    this.urediJavna = (k.javna ?? 0) === 1;
    this.urediPanel.set(true);
  }

  zatvoriUredi(): void {
    this.urediPanel.set(false);
    this.urediId = null;
  }

  async spremiUredi(): Promise<void> {
    if (!this.urediId) {
      this.prikaziPoruku('Nije odabrana kolekcija za uređivanje.', true);
      return;
    }

    const n = this.urediNaziv.trim();
    const o = this.urediOpis.trim();
    const j = this.urediJavna ? 1 : 0;

    if (!n) {
      this.prikaziPoruku('Naziv kolekcije je obavezan.', true);
      return;
    }

    try {
      await this.moderatorService.azurirajKolekciju(this.urediId, {
        naziv_kolekcije: n,
        opis: o,
        javna: j,
      });
      this.prikaziPoruku('Kolekcija je uspješno ažurirana.', false);
      this.zatvoriUredi();
      await this.osvjeziKolekcije();
    } catch (e) {
      this.prikaziPoruku('Greška pri ažuriranju kolekcije.', true);
    }
  }

  async obrisi(id: number): Promise<void> {
    const ok = confirm('Jesi siguran da želiš obrisati kolekciju ID ' + id + '?');
    if (!ok) return;

    try {
      await this.moderatorService.obrisiKolekciju(id);
      this.prikaziPoruku('Kolekcija je uspješno obrisana.', false);

      if (this.urediId === id) this.zatvoriUredi();
      if (this.aktivnaKolekcijaId === id) this.zatvoriKorisnike();

      await this.osvjeziKolekcije();
    } catch (e) {
      this.prikaziPoruku('Greška pri brisanju kolekcije.', true);
    }
  }

  async otvoriKorisnike(k: KolekcijaI): Promise<void> {
    this.aktivnaKolekcijaId = k.kolekcija_id;
    this.naslovKorisnici = 'Upravljanje korisnicima kolekcije: ' + (k.naziv_kolekcije ?? '');
    this.korisniciPanel.set(true);

    try {
      await this.moderatorService.dohvatiKorisnikeKolekcije(k.kolekcija_id);
    } catch (e) {
      this.prikaziPoruku('Greška pri dohvaćanju korisnika kolekcije.', true);
    }
  }

  zatvoriKorisnike(): void {
    this.korisniciPanel.set(false);
    this.aktivnaKolekcijaId = null;
    this.korimeDodaj = '';
    this.moderatorService.korisniciKolekcije.set([]);
  }

  private extractKorisnikId(k: KorisnikI): number | null {
    const id = (k.korisnik_id ?? k.id) as number | undefined;
    return typeof id === 'number' && id > 0 ? id : null;
  }

  async dodajKorisnika(): Promise<void> {
    if (!this.aktivnaKolekcijaId) {
      this.prikaziPoruku('Nije odabrana kolekcija.', true);
      return;
    }

    const q = this.korimeDodaj.trim();
    if (!q) {
      this.prikaziPoruku('Unesi korisničko ime ili email.', true);
      return;
    }

    try {
      const korisnik = await this.moderatorService.dohvatiKorisnikaPoKorimeIliEmail(q);
      const korisnikId = this.extractKorisnikId(korisnik);

      if (!korisnikId) {
        this.prikaziPoruku('Neispravan korisnik.', true);
        return;
      }

      await this.moderatorService.dodajKorisnikaUKolekciju(this.aktivnaKolekcijaId, korisnikId);
      this.prikaziPoruku('Korisnik dodan u kolekciju.', false);
      this.korimeDodaj = '';

      await this.moderatorService.dohvatiKorisnikeKolekcije(this.aktivnaKolekcijaId);
    } catch (e) {
      const msg = (e as Error)?.message ?? 'Greška pri dodavanju korisnika.';
      this.prikaziPoruku(msg, true);
    }
  }

  async ukloniKorisnika(korisnik: KorisnikI): Promise<void> {
    if (!this.aktivnaKolekcijaId) {
      this.prikaziPoruku('Nije odabrana kolekcija.', true);
      return;
    }

    const korisnikId = this.extractKorisnikId(korisnik);
    if (!korisnikId) {
      this.prikaziPoruku('Neispravan korisnik.', true);
      return;
    }

    const ok = confirm('Ukloniti korisnika iz kolekcije?');
    if (!ok) return;

    try {
      await this.moderatorService.ukloniKorisnikaIzKolekcije(this.aktivnaKolekcijaId, korisnikId);
      this.prikaziPoruku('Korisnik uklonjen iz kolekcije.', false);
      await this.moderatorService.dohvatiKorisnikeKolekcije(this.aktivnaKolekcijaId);
    } catch (e) {
      this.prikaziPoruku('Greška pri uklanjanju korisnika iz kolekcije.', true);
    }
  }
}
