import Baza from "../zajednicko/sqliteBaza.js";
import { kreirajSHA256 } from "../zajednicko/kodovi.js";
import crypto from "crypto";
export class KorisnikDAO {
    baza;
    constructor() {
        this.baza = new Baza("podaci/RWA2025astimac22.sqlite");
        this.baza.spoji();
    }
    async dajSve() {
        let sql = "SELECT * FROM korisnik;";
        var podaci = (await this.baza.dajPodatke(sql, []));
        let rezultat = new Array();
        for (let p of podaci) {
            let k = {
                korisnik_id: p["korisnik_id"],
                ime: p["ime"],
                prezime: p["prezime"],
                korime: p["korime"],
                lozinka: p["lozinka"],
                email: p["email"],
                sol: p["sol"],
                uloga_id: p["uloga_id"],
            };
            rezultat.push(k);
        }
        return rezultat;
    }
    async daj(korime) {
        let sql = "SELECT * FROM korisnik WHERE korime=?;";
        var podaci = (await this.baza.dajPodatke(sql, [
            korime,
        ]));
        if (podaci.length == 1 && podaci[0] != undefined) {
            let p = podaci[0];
            let k = {
                korisnik_id: p["korisnik_id"],
                ime: p["ime"],
                prezime: p["prezime"],
                korime: p["korime"],
                lozinka: p["lozinka"],
                email: p["email"],
                sol: p["sol"],
                uloga_id: p["uloga_id"],
            };
            console.log("kdao funkcija daj vraca: " + k.korisnik_id);
            return k;
        }
        return null;
    }
    async dajPoId(id) {
        let sql = "SELECT * FROM korisnik WHERE korisnik_id=?;";
        let podaci = (await this.baza.dajPodatke(sql, [id]));
        if (podaci && podaci.length === 1 && podaci[0]) {
            return podaci[0];
        }
        return null;
    }
    async dodaj(korisnik) {
        if (!korisnik) {
            throw new Error("Korisnik nije zadan");
        }
        const ime = (korisnik.ime ?? "").toString().trim();
        const prezime = (korisnik.prezime ?? "").toString().trim();
        const email = (korisnik.email ?? "").toString().trim();
        const korime = (korisnik.korime ?? "").toString().trim();
        const lozinka = (korisnik.lozinka ?? "").toString();
        const sol = crypto.randomBytes(16).toString("hex");
        const lozinka_hash = kreirajSHA256(lozinka, sol);
        const sql = `INSERT INTO korisnik (ime, prezime, lozinka, email, korime, sol, blokiran, uloga_id)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;
        const podaci = [ime, prezime, lozinka_hash, email, korime, sol, 0, 2];
        try {
            await this.baza.ubaciAzurirajPodatke(sql, podaci);
            return true;
        }
        catch (err) {
            const msg = String(err?.message || "");
            const code = String(err?.code || "");
            if (code === "SQLITE_CONSTRAINT" || msg.includes("SQLITE_CONSTRAINT")) {
                throw new Error("Korisnik s tim korisničkim imenom ili emailom već postoji");
            }
            throw err;
        }
    }
    async obrisi(korime) {
        if (!korime || typeof korime !== "string") {
            throw new Error("Neispravno korisničko ime");
        }
        const sql = "DELETE FROM korisnik WHERE korime=?";
        try {
            await this.baza.ubaciAzurirajPodatke(sql, [korime]);
            return true;
        }
        catch (err) {
            console.error("DAO DELETE GREŠKA:", err);
            throw new Error("Brisanje nije uspjelo");
        }
    }
    azuriraj(korime, korisnik) {
        let sql = `UPDATE korisnik SET ime=?, prezime=?, lozinka=?, email=? WHERE korime=?`;
        let podaci = [
            korisnik.ime,
            korisnik.prezime,
            korisnik.lozinka,
            korisnik.email,
            korime,
        ];
        this.baza.ubaciAzurirajPodatke(sql, podaci);
        return true;
    }
}
//# sourceMappingURL=korisnikDAO.js.map