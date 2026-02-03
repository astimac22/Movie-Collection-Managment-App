import { KorisnikDAO } from "./korisnikDAO.js";
import { kreirajSHA256 } from "../zajednicko/kodovi.js";
export class RestKorisnik {
    kdao;
    constructor() {
        this.kdao = new KorisnikDAO();
    }
    getKorisnici(zahtjev, odgovor) {
        odgovor.type("application/json");
        this.kdao.dajSve().then((korisnici) => {
            //console.log(korisnici);
            odgovor.send(JSON.stringify(korisnici));
        });
    }
    async dajSesiju(zahtjev, odgovor) {
        odgovor.type("application/json");
        const sesija = zahtjev.session;
        if (!sesija?.korisnik) {
            odgovor.send(JSON.stringify({ prijavljen: false }));
            return;
        }
        const korisnik_id = Number(sesija.korisnik.id);
        const korisnik = (await this.kdao.dajPoId(korisnik_id));
        odgovor.send(JSON.stringify({
            prijavljen: true,
            korisnik_id: korisnik_id,
            uloga_id: korisnik.uloga_id,
        }));
    }
    async postKorisnici(zahtjev, odgovor) {
        odgovor.type("application/json");
        try {
            const podaci = zahtjev.body;
            const rezultat = await this.kdao.dodaj(podaci);
            odgovor.status(200).send(JSON.stringify({ uspjeh: rezultat }));
        }
        catch (err) {
            console.error("DAO SQL GREŠKA:", err);
            odgovor.status(409).send(JSON.stringify({
                greska: err.message || "Greška pri dodavanju korisnika",
            }));
        }
    }
    putKorisnici(zahtjev, odgovor) {
        odgovor.type("application/json");
        odgovor.status(501);
        let poruka = { greska: "metoda nije implementirana" };
        odgovor.send(JSON.stringify(poruka));
    }
    async getKorisnik(zahtjev, odgovor) {
        odgovor.type("application/json");
        let korime = zahtjev.params["korime"];
        if (korime == undefined) {
            odgovor.send({ greska: "Nepostojeće korime" });
            return;
        }
        let korisnik = await this.kdao.daj(korime);
        //console.log(korisnik);
        odgovor.send(JSON.stringify(korisnik));
    }
    getKorisnikPrijava(zahtjev, odgovor) {
        odgovor.type("application/json");
        const korime = zahtjev.params["korime"];
        const lozinka = zahtjev.body?.lozinka;
        if (!korime || !lozinka) {
            odgovor.status(401).send(JSON.stringify({ greska: "Krivi podaci!" }));
            return;
        }
        this.kdao
            .daj(korime)
            .then((korisnik) => {
            if (!korisnik) {
                odgovor.status(401).send(JSON.stringify({ greska: "Krivi podaci!" }));
                return;
            }
            const hashirana_lozinka = kreirajSHA256(lozinka, korisnik.sol);
            if (hashirana_lozinka === korisnik.lozinka) {
                const sesija = zahtjev.session;
                sesija.korisnik = {
                    id: korisnik.korisnik_id,
                    korime: korisnik.korime,
                    email: korisnik.email,
                    ime: korisnik.ime,
                    prezime: korisnik.prezime,
                    uloga_id: korisnik.uloga_id,
                };
                console.log("Sesija korisnik: " + sesija.korisnik.id);
                korisnik.lozinka = null;
                odgovor.send(JSON.stringify(korisnik));
            }
            else {
                odgovor.status(401).send(JSON.stringify({ greska: "Krivi podaci!" }));
            }
        })
            .catch((err) => {
            console.error(err);
            odgovor
                .status(500)
                .send(JSON.stringify({ greska: "Greška na serveru" }));
        });
    }
    async odjava(zahtjev, odgovor) {
        let sesija = zahtjev.session;
        if (sesija) {
            sesija.korisnik = null;
            zahtjev.session.destroy(() => { });
        }
        odgovor.status(200).json({ ok: true });
    }
    async deleteKorisnik(zahtjev, odgovor) {
        odgovor.type("application/json");
        const korime = zahtjev.params["korime"];
        if (!korime) {
            odgovor.status(400).json({ greska: "Nedostaje korisničko ime" });
            return;
        }
        try {
            const uspjeh = await this.kdao.obrisi(korime);
            if (uspjeh) {
                odgovor.json({ ok: "obrisan" });
            }
            else {
                odgovor.status(404).json({ greska: "Korisnik nije pronađen" });
            }
        }
        catch (err) {
            console.error("REST DELETE GREŠKA:", err);
            odgovor
                .status(500)
                .json({ greska: err.message || "Greška na poslužitelju" });
        }
    }
    putKorisnik(zahtjev, odgovor) {
        odgovor.type("application/json");
        let korime = zahtjev.params["korime"];
        if (korime == undefined) {
            odgovor.status(401);
            odgovor.send(JSON.stringify({ greska: "Krivi podaci!" }));
            return;
        }
        let podaci = zahtjev.body;
        let poruka = this.kdao.azuriraj(korime, podaci);
        odgovor.send(JSON.stringify(poruka));
    }
}
//# sourceMappingURL=restKorisnik.js.map