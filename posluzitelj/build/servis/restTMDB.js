import { TMDBklijent } from "./klijentTMDB.js";
export class RestTMDB {
    tmdbKlijent;
    limit;
    constructor(api_kljuc, limit) {
        this.tmdbKlijent = new TMDBklijent(api_kljuc);
        this.limit = limit;
    }
    getZanr(zahtjev, odgovor) {
        //console.log(this);
        this.tmdbKlijent
            .dohvatiZanrove()
            .then((zanrovi) => {
            //console.log(zanrovi);
            odgovor.type("application/json");
            odgovor.json(zanrovi);
        })
            .catch((greska) => {
            odgovor.json(greska);
        });
    }
    getFilmovi(zahtjev, odgovor) {
        //console.log(this);
        odgovor.type("application/json");
        let stranica = zahtjev.query["stranica"];
        let trazi = zahtjev.query["trazi"];
        if (stranica == null ||
            trazi == null ||
            typeof stranica != "string" ||
            typeof trazi != "string") {
            odgovor.status(417);
            odgovor.send({ greska: "neocekivani podaci" });
            return;
        }
        this.tmdbKlijent
            .pretraziFilmovePoNazivu(trazi, parseInt(stranica), this.limit)
            .then((filmovi) => {
            //console.log(filmovi);
            odgovor.send(filmovi);
        })
            .catch((greska) => {
            odgovor.json(greska);
        });
    }
}
//# sourceMappingURL=restTMDB.js.map