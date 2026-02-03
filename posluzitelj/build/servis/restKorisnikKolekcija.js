import { KolekcijaKorisnikDAO } from "./kolekcija-korisnikDAO.js";
export class RestKorisnikKolekcija {
    kolKorDao;
    constructor() {
        this.kolKorDao = new KolekcijaKorisnikDAO();
    }
    dodajKorisnikaUKolekciju(zahtjev, odgovor) {
        odgovor.type("application/json");
        const sesija = zahtjev.session;
        if (!sesija || !sesija.korisnik) {
            odgovor
                .status(401)
                .send(JSON.stringify({ greska: "Niste prijavljeni." }));
            return;
        }
        if (sesija.korisnik.uloga_id != 3) {
            odgovor.status(403);
            odgovor.send(JSON.stringify({ greska: "zabranjen pristup" }));
            return;
        }
        let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
        let korisnik_id = Number(zahtjev.params["korisnik_id"]);
        if (kolekcija_id == undefined || korisnik_id == undefined) {
            odgovor.status(400);
            odgovor.send(JSON.stringify({ greska: "Neispravan identifikator" }));
            return;
        }
        const uspjeh = this.kolKorDao.dodajKorisnikaUKolekciju(kolekcija_id, korisnik_id);
        if (!uspjeh) {
            odgovor.status(400);
            odgovor.send(JSON.stringify({ greska: "Neuspješno dodavanje korisnika u kolekciju" }));
            return;
        }
        odgovor.status(201);
        odgovor.send(JSON.stringify({ status: "uspjeh" }));
    }
    obrisiKorisnikaIzKolekcije(zahtjev, odgovor) {
        odgovor.type("application/json");
        const sesija = zahtjev.session;
        if (!sesija || !sesija.korisnik) {
            odgovor
                .status(401)
                .send(JSON.stringify({ greska: "Niste prijavljeni." }));
            return;
        }
        if (sesija.korisnik.uloga_id != 3) {
            odgovor.status(403);
            odgovor.send(JSON.stringify({ greska: "zabranjen pristup" }));
            return;
        }
        let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
        let korisnik_id = Number(zahtjev.params["korisnik_id"]);
        if (kolekcija_id == undefined || korisnik_id == undefined) {
            odgovor.status(400);
            odgovor.send(JSON.stringify({ greska: "Neispravan identifikator" }));
            return;
        }
        const uspjeh = this.kolKorDao.obrisiKorisnikaIzKolekcije(kolekcija_id, korisnik_id);
        if (!uspjeh) {
            odgovor.status(400);
            odgovor.send(JSON.stringify({ greska: "Neuspješno brisanje korisnika iz kolekcije" }));
            return;
        }
        odgovor.status(201);
        odgovor.send(JSON.stringify({ status: "uspjeh" }));
    }
    async dajKorisnikeKolekcije(zahtjev, odgovor) {
        odgovor.type("application/json");
        const sesija = zahtjev.session;
        if (!sesija || !sesija.korisnik) {
            odgovor
                .status(401)
                .send(JSON.stringify({ greska: "Niste prijavljeni." }));
            return;
        }
        if (sesija.korisnik.uloga_id != 3) {
            odgovor.status(403);
            odgovor.send(JSON.stringify({ greska: "zabranjen pristup" }));
            return;
        }
        let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
        if (kolekcija_id == undefined) {
            odgovor.status(400);
            odgovor.send(JSON.stringify({ greska: "Neispravan identifikator" }));
            return;
        }
        try {
            const korisnici = await this.kolKorDao.dajKorisnikeKolekcije(kolekcija_id);
            odgovor.status(200);
            odgovor.send(JSON.stringify(korisnici));
        }
        catch (e) {
            console.error("Greška u dajKorisnikeKolekcije:", e);
            odgovor.status(500);
            odgovor.send(JSON.stringify({ greska: "Greška na poslužitelju" }));
        }
    }
    async dajKolekcijeKorisnika(zahtjev, odgovor) {
        odgovor.type("application/json");
        const sesija = zahtjev.session;
        if (!sesija || !sesija.korisnik) {
            odgovor
                .status(401)
                .send(JSON.stringify({ greska: "Niste prijavljeni." }));
            return;
        }
        let korisnik_id = Number(sesija.korisnik.id);
        if (korisnik_id == undefined) {
            odgovor.status(400);
            odgovor.send(JSON.stringify({ greska: "Neispravan identifikator" }));
            return;
        }
        try {
            const kolekcije = await this.kolKorDao.dajKolekcijeKorisnika(korisnik_id);
            odgovor.status(200);
            odgovor.send(JSON.stringify(kolekcije));
        }
        catch (e) {
            console.error("Greška u dajKolekcijeKorisnika:", e);
            odgovor.status(500);
            odgovor.send(JSON.stringify({ greska: "Greška na poslužitelju" }));
        }
    }
}
//# sourceMappingURL=restKorisnikKolekcija.js.map