import Baza from "../zajednicko/sqliteBaza.js";
export class KolekcijaDAO {
    baza;
    constructor() {
        this.baza = new Baza("podaci/RWA2025astimac22.sqlite");
        this.baza.spoji();
    }
    async dajSve() {
        let sql = "SELECT * FROM kolekcija;";
        var podaci = (await this.baza.dajPodatke(sql, []));
        let rezultat = new Array();
        for (let p of podaci) {
            let k = {
                kolekcija_id: Number(p["kolekcija_id"]),
                naziv_kolekcije: p["naziv_kolekcije"],
                opis: p["opis"],
                javna: Number(p["javna"]),
                putanja_istaknute_slike: p["putanja_istaknute_slike"],
                datum_kreiranja: new Date(p["datum_kreiranja"]),
                moderator_id: p["moderator_id"] ?? 0,
            };
            rezultat.push(k);
        }
        //console.log("Rezultat u DAO: " + rezultat);
        return rezultat;
    }
    async daj(kolekcija_id) {
        let sql = "SELECT * FROM kolekcija WHERE kolekcija_id=?;";
        let podaci = (await this.baza.dajPodatke(sql, [
            kolekcija_id,
        ]));
        let rezultat = new Array();
        for (let p of podaci) {
            let k = {
                kolekcija_id: p["kolekcija_id"],
                naziv_kolekcije: p["naziv_kolekcije"],
                opis: p["opis"],
                javna: p["javna"],
                putanja_istaknute_slike: p["putanja_istaknute_slike"],
                datum_kreiranja: p["datum_kreiranja"],
                moderator_id: p["moderator_id"],
            };
            rezultat.push(k);
        }
        return rezultat;
    }
    async dajPublic() {
        let sql = "SELECT * FROM kolekcija WHERE javna=?;";
        let podaci = (await this.baza.dajPodatke(sql, [1]));
        let rezultat = new Array();
        for (let p of podaci) {
            let k = {
                kolekcija_id: p["kolekcija_id"],
                naziv_kolekcije: p["naziv_kolekcije"],
                opis: p["opis"],
                javna: p["javna"],
                putanja_istaknute_slike: p["putanja_istaknute_slike"],
                datum_kreiranja: p["datum_kreiranja"],
                moderator_id: p["moderator_id"],
            };
            rezultat.push(k);
        }
        return rezultat;
    }
    async dajPretraguJavnih(naziv_kolekcije) {
        const sql = `
    SELECT
      kolekcija_id,
      naziv_kolekcije,
      opis,
      putanja_istaknute_slike
    FROM kolekcija
    WHERE javna = 1
      AND LOWER(naziv_kolekcije) LIKE LOWER(?);
  `;
        return (await this.baza.dajPodatke(sql, [
            "%" + naziv_kolekcije + "%",
        ]));
    }
    async dajModeratorove(moderator_id) {
        let sql = "SELECT * FROM kolekcija WHERE moderator_id=?;";
        let podaci = (await this.baza.dajPodatke(sql, [
            moderator_id,
        ]));
        let rezultat = new Array();
        for (let p of podaci) {
            let k = {
                kolekcija_id: p["kolekcija_id"],
                naziv_kolekcije: p["naziv_kolekcije"],
                opis: p["opis"],
                javna: p["javna"],
                putanja_istaknute_slike: p["putanja_istaknute_slike"],
                datum_kreiranja: p["datum_kreiranja"],
                moderator_id: p["moderator_id"],
            };
            rezultat.push(k);
        }
        return rezultat;
    }
    dodaj(kolekcija) {
        let sql = `INSERT INTO kolekcija(naziv_kolekcije,opis,javna,putanja_istaknute_slike,datum_kreiranja,moderator_id) 
    VALUES(?,?,?,?,?,?)`;
        let podaci = [
            kolekcija.naziv_kolekcije,
            kolekcija.opis ?? null,
            kolekcija.javna,
            kolekcija.putanja_istaknute_slike ?? null,
            kolekcija.datum_kreiranja.toISOString(),
            kolekcija.moderator_id,
        ];
        this.baza.ubaciAzurirajPodatke(sql, podaci);
        return true;
    }
    azuriraj(kolekcija_id, kolekcija) {
        let sql = "UPDATE kolekcija SET naziv_kolekcije=?, opis=?, javna=?, putanja_istaknute_slike=? WHERE kolekcija_id=?;";
        let podaci = [
            kolekcija.naziv_kolekcije,
            kolekcija.opis,
            kolekcija.javna,
            kolekcija.putanja_istaknute_slike,
            kolekcija_id,
        ];
        this.baza.ubaciAzurirajPodatke(sql, podaci);
        return true;
    }
    obrisi(kolekcija_id) {
        let sql = "DELETE FROM kolekcija WHERE kolekcija_id=?;";
        this.baza.ubaciAzurirajPodatke(sql, [kolekcija_id]);
        return true;
    }
    async azurirajPutanjuSlike(kolekcija_id, putanja_istaknute_slike) {
        const sql = "UPDATE kolekcija SET putanja_istaknute_slike=? WHERE kolekcija_id=?;";
        const rezultat = await this.baza.ubaciAzurirajPodatke(sql, [
            putanja_istaknute_slike,
            kolekcija_id,
        ]);
        return rezultat !== null;
    }
    async azurirajJavnostKolekcije(kolekcija_id, javna) {
        const sql = "UPDATE kolekcija SET javna=? WHERE kolekcija_id=?;";
        await this.baza.ubaciAzurirajPodatke(sql, [javna, kolekcija_id]);
        return true;
    }
}
//# sourceMappingURL=kolekcijaDAO.js.map