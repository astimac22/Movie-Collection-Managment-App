import Baza from "../zajednicko/sqliteBaza.js";
export class SadrzajDAO {
    baza;
    constructor() {
        this.baza = new Baza("podaci/RWA2025astimac22.sqlite");
        this.baza.spoji();
    }
    async dajSadrzajeIzKolekcije(kolekcija_id) {
        let sql = `
    SELECT s.*
    FROM sadrzaj s
    JOIN kolekcija_sadrzaj ks ON s.sadrzaj_id = ks.sadrzaj_id
    WHERE ks.kolekcija_id = ?
  `;
        let rezultat = await this.baza.dajPodatke(sql, [kolekcija_id]);
        return rezultat;
    }
    async dodajTMDBSadrzaj(s) {
        let sql = `
      INSERT INTO sadrzaj
      (naziv_sadrzaja, opis, tip, izvor, putanja, datum_dodavanja, javni, autor_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;
        let podaci = [
            s.naziv_sadrzaja,
            s.opis,
            s.tip,
            s.izvor,
            s.putanja,
            s.datum_dodavanja,
            s.javni,
            s.autor_id,
        ];
        await this.baza.ubaciAzurirajPodatke(sql, podaci);
        let red = await this.baza.dajPodatke("SELECT last_insert_rowid() AS id;", []);
        return red[0].id;
    }
    async dodajSadrzajUKolekciju(kolekcija_id, sadrzaj_id, datum) {
        let sql = `
    INSERT INTO kolekcija_sadrzaj
    (kolekcija_id, sadrzaj_id, datum_dodavanja_u_kolekciju)
    VALUES (?, ?, ?)
  `;
        let podaci = [kolekcija_id, sadrzaj_id, datum];
        await this.baza.ubaciAzurirajPodatke(sql, podaci);
        return true;
    }
    async dodajUploadaniSadrzaj(s) {
        let sql = `
    INSERT INTO sadrzaj
    (naziv_sadrzaja, opis, tip, izvor, putanja, velicina, datum_dodavanja, javni, autor_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;
        let podaci = [
            s.naziv_sadrzaja,
            s.opis,
            s.tip,
            s.izvor,
            s.putanja,
            s.velicina,
            s.datum_dodavanja,
            s.javni,
            s.autor_id,
        ];
        await this.baza.ubaciAzurirajPodatke(sql, podaci);
        let red = await this.baza.dajPodatke("SELECT last_insert_rowid() AS id;", []);
        return red[0].id;
    }
    obrisiSadrzajIzKolekcije(kolekcija_id, sadrzaj_id) {
        let sql = `
    DELETE FROM kolekcija_sadrzaj
    WHERE kolekcija_id = ? AND sadrzaj_id = ?
  `;
        this.baza.ubaciAzurirajPodatke(sql, [kolekcija_id, sadrzaj_id]);
        return true;
    }
}
//# sourceMappingURL=sadrzajDAO.js.map