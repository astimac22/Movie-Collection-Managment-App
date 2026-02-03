import Baza from "../zajednicko/sqliteBaza.js";
export class KolekcijaKorisnikDAO {
    baza;
    constructor() {
        this.baza = new Baza("podaci/RWA2025astimac22.sqlite");
        this.baza.spoji();
    }
    dodajKorisnikaUKolekciju(kolekcija_id, korisnik_id) {
        const sql = `
    INSERT INTO korisnik_kolekcija (korisnik_id, kolekcija_id)
    VALUES (?, ?);
  `;
        try {
            this.baza.ubaciAzurirajPodatke(sql, [korisnik_id, kolekcija_id]);
            return true;
        }
        catch (e) {
            console.error("Greška pri dodavanju korisnika u kolekciju:", e);
            return false;
        }
    }
    obrisiKorisnikaIzKolekcije(kolekcija_id, korisnik_id) {
        const sql = "DELETE FROM korisnik_kolekcija WHERE korisnik_id = ? AND kolekcija_id = ?;";
        try {
            this.baza.ubaciAzurirajPodatke(sql, [korisnik_id, kolekcija_id]);
            return true;
        }
        catch (e) {
            console.error("Greška pri brisanju korisnika iz kolekcije:", e);
            return false;
        }
    }
    async dajKorisnikeKolekcije(kolekcija_id) {
        const sql = `
    SELECT k.*
    FROM korisnik_kolekcija kk
    JOIN korisnik k ON kk.korisnik_id = k.korisnik_id
    WHERE kk.kolekcija_id = ?;
  `;
        try {
            const podaci = await this.baza.dajPodatke(sql, [kolekcija_id]);
            return podaci;
        }
        catch (e) {
            console.error("Greška pri dohvaćanju korisnika kolekcije:", e);
            return [];
        }
    }
    async dajKolekcijeKorisnika(korisnik_id) {
        const sql = `
    SELECT c.*
    FROM korisnik_kolekcija kk
    JOIN kolekcija c ON kk.kolekcija_id = c.kolekcija_id
    WHERE kk.korisnik_id = ?;
  `;
        try {
            const podaci = await this.baza.dajPodatke(sql, [korisnik_id]);
            return podaci;
        }
        catch (e) {
            console.error("Greška pri dohvaćanju korisničkih kolekcija:", e);
            return [];
        }
    }
}
//# sourceMappingURL=kolekcija-korisnikDAO.js.map