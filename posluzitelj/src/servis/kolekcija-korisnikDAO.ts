import Baza from "../zajednicko/sqliteBaza.js";
import { KorisnikI } from "../servisI/korisniciI.js";
import { KolekcijaI } from "../servisI/kolekcijeI.js";

export class KolekcijaKorisnikDAO {
  private baza: Baza;

  constructor() {
    this.baza = new Baza("podaci/RWA2025astimac22.sqlite");
    this.baza.spoji();
  }

  dodajKorisnikaUKolekciju(kolekcija_id: number, korisnik_id: number) {
    const sql = `
    INSERT INTO korisnik_kolekcija (korisnik_id, kolekcija_id)
    VALUES (?, ?);
  `;

    try {
      this.baza.ubaciAzurirajPodatke(sql, [korisnik_id, kolekcija_id]);
      return true;
    } catch (e) {
      console.error("Greška pri dodavanju korisnika u kolekciju:", e);
      return false;
    }
  }

  obrisiKorisnikaIzKolekcije(kolekcija_id: number, korisnik_id: number) {
    const sql =
      "DELETE FROM korisnik_kolekcija WHERE korisnik_id = ? AND kolekcija_id = ?;";

    try {
      this.baza.ubaciAzurirajPodatke(sql, [korisnik_id, kolekcija_id]);
      return true;
    } catch (e) {
      console.error("Greška pri brisanju korisnika iz kolekcije:", e);
      return false;
    }
  }

  async dajKorisnikeKolekcije(kolekcija_id: number): Promise<Array<KorisnikI>> {
    const sql = `
    SELECT k.*
    FROM korisnik_kolekcija kk
    JOIN korisnik k ON kk.korisnik_id = k.korisnik_id
    WHERE kk.kolekcija_id = ?;
  `;

    try {
      const podaci = await this.baza.dajPodatke(sql, [kolekcija_id]);
      return podaci as Array<KorisnikI>;
    } catch (e) {
      console.error("Greška pri dohvaćanju korisnika kolekcije:", e);
      return [];
    }
  }

  async dajKolekcijeKorisnika(korisnik_id: number): Promise<Array<KolekcijaI>> {
    const sql = `
    SELECT c.*
    FROM korisnik_kolekcija kk
    JOIN kolekcija c ON kk.kolekcija_id = c.kolekcija_id
    WHERE kk.korisnik_id = ?;
  `;

    try {
      const podaci = await this.baza.dajPodatke(sql, [korisnik_id]);
      return podaci as Array<KolekcijaI>;
    } catch (e) {
      console.error("Greška pri dohvaćanju korisničkih kolekcija:", e);
      return [];
    }
  }
}
