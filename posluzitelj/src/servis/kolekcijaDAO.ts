//import { KorisnikI } from "../servisI/korisniciI";
import { KolekcijaI } from "../servisI/kolekcijeI";
import Baza from "../zajednicko/sqliteBaza.js";

export class KolekcijaDAO {
  private baza: Baza;

  constructor() {
    this.baza = new Baza("podaci/RWA2025astimac22.sqlite");
    this.baza.spoji();
  }

  async dajSve(): Promise<Array<KolekcijaI>> {
    let sql = "SELECT * FROM kolekcija;";
    var podaci = (await this.baza.dajPodatke(sql, [])) as Array<KolekcijaI>;
    let rezultat = new Array<KolekcijaI>();
    for (let p of podaci) {
      let k: KolekcijaI = {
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

  async daj(kolekcija_id: number): Promise<Array<KolekcijaI>> {
    let sql = "SELECT * FROM kolekcija WHERE kolekcija_id=?;";
    let podaci = (await this.baza.dajPodatke(sql, [
      kolekcija_id,
    ])) as Array<KolekcijaI>;
    let rezultat = new Array<KolekcijaI>();
    for (let p of podaci) {
      let k: KolekcijaI = {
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

  async dajPublic(): Promise<Array<KolekcijaI>> {
    let sql = "SELECT * FROM kolekcija WHERE javna=?;";
    let podaci = (await this.baza.dajPodatke(sql, [1])) as Array<KolekcijaI>;
    let rezultat = new Array<KolekcijaI>();
    for (let p of podaci) {
      let k: KolekcijaI = {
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

  async dajPretraguJavnih(naziv_kolekcije: string): Promise<Array<KolekcijaI>> {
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
    ])) as Array<KolekcijaI>;
  }

  async dajModeratorove(moderator_id: number): Promise<Array<KolekcijaI>> {
    let sql = "SELECT * FROM kolekcija WHERE moderator_id=?;";
    let podaci = (await this.baza.dajPodatke(sql, [
      moderator_id,
    ])) as Array<KolekcijaI>;
    let rezultat = new Array<KolekcijaI>();
    for (let p of podaci) {
      let k: KolekcijaI = {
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

  dodaj(kolekcija: KolekcijaI) {
    let sql = `INSERT INTO kolekcija(naziv_kolekcije,opis,javna,putanja_istaknute_slike,datum_kreiranja,moderator_id) 
    VALUES(?,?,?,?,?,?)`;
    let podaci: (string | number | null)[] = [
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

  azuriraj(kolekcija_id: number, kolekcija: KolekcijaI) {
    let sql =
      "UPDATE kolekcija SET naziv_kolekcije=?, opis=?, javna=?, putanja_istaknute_slike=? WHERE kolekcija_id=?;";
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

  obrisi(kolekcija_id: number) {
    let sql = "DELETE FROM kolekcija WHERE kolekcija_id=?;";
    this.baza.ubaciAzurirajPodatke(sql, [kolekcija_id]);
    return true;
  }

  async azurirajPutanjuSlike(
    kolekcija_id: number,
    putanja_istaknute_slike: string
  ): Promise<boolean> {
    const sql =
      "UPDATE kolekcija SET putanja_istaknute_slike=? WHERE kolekcija_id=?;";
    const rezultat = await this.baza.ubaciAzurirajPodatke(sql, [
      putanja_istaknute_slike,
      kolekcija_id,
    ]);
    return rezultat !== null;
  }

  async azurirajJavnostKolekcije(
    kolekcija_id: number,
    javna: number
  ): Promise<boolean> {
    const sql = "UPDATE kolekcija SET javna=? WHERE kolekcija_id=?;";
    await this.baza.ubaciAzurirajPodatke(sql, [javna, kolekcija_id]);
    return true;
  }
}
