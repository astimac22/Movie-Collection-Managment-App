import { SadrzajDAO } from "./sadrzajDAO.js";
export class RestSadrzaj {
    sadrzajDAO;
    constructor() {
        this.sadrzajDAO = new SadrzajDAO();
    }
    postTMDBSadrzaj(zahtjev, odgovor) {
        odgovor.type("application/json");
        let sesija = zahtjev.session;
        if (!sesija || !sesija.korisnik) {
            odgovor
                .status(401)
                .send(JSON.stringify({ greska: "Niste prijavljeni." }));
            return;
        }
        let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
        if (!kolekcija_id) {
            odgovor
                .status(400)
                .send(JSON.stringify({ greska: "Nedostaje kolekcija_id." }));
            return;
        }
        let podaci = zahtjev.body;
        podaci.izvor = "tmdb";
        podaci.autor_id = Number(sesija.korisnik.id);
        podaci.datum_dodavanja = new Date().toISOString();
        this.sadrzajDAO
            .dodajTMDBSadrzaj(podaci)
            .then((sadrzaj_id) => {
            return this.sadrzajDAO.dodajSadrzajUKolekciju(kolekcija_id, sadrzaj_id, new Date().toISOString());
        })
            .then(() => {
            odgovor.send(JSON.stringify({ poruka: "Sadrzaj dodan u kolekciju." }));
        })
            .catch((greska) => {
            console.log(greska);
            odgovor
                .status(500)
                .send(JSON.stringify({ greska: "Greska pri dodavanju sadrzaja." }));
        });
    }
    /*postUploadSadrzaj(zahtjev: Request, odgovor: Response) {
      odgovor.type("application/json");
      let sesija = zahtjev.session as RWASession;
      if (!sesija || !sesija.korisnik) {
        odgovor
          .status(401)
          .send(JSON.stringify({ greska: "Niste prijavljeni." }));
        return;
      }
  
      let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
      if (!kolekcija_id) {
        odgovor
          .status(400)
          .send(JSON.stringify({ greska: "Nedostaje kolekcija_id." }));
        return;
      }
  
      let podaci = zahtjev.body;
      podaci.izvor = "local";
      podaci.autor_id = Number(sesija.korisnik.id);
      podaci.datum_dodavanja = new Date().toISOString();
      if (podaci.velicina === undefined) {
        podaci.velicina = null;
      }
  
      this.sadrzajDAO
        .dodajUploadaniSadrzaj(podaci)
        .then((sadrzaj_id: number) => {
          return this.sadrzajDAO.dodajSadrzajUKolekciju(
            kolekcija_id,
            sadrzaj_id,
            new Date().toISOString()
          );
        })
        .then(() => {
          odgovor.send(JSON.stringify({ poruka: "Uploadani sadrzaj dodan." }));
        })
        .catch((greska: any) => {
          console.log(greska);
          odgovor
            .status(500)
            .send(JSON.stringify({ greska: "Greska pri uploadu sadrzaja." }));
        });
    }*/
    async getSadrzajIzKolekcije(zahtjev, odgovor) {
        odgovor.type("application/json");
        let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
        if (!kolekcija_id) {
            odgovor
                .status(400)
                .send(JSON.stringify({ greska: "Nedostaje kolekcija_id." }));
            return;
        }
        try {
            let sadrzaji = await this.sadrzajDAO.dajSadrzajeIzKolekcije(kolekcija_id);
            odgovor.send(JSON.stringify(sadrzaji));
        }
        catch (greska) {
            console.log(greska);
            odgovor
                .status(500)
                .send(JSON.stringify({ greska: "Greska pri dohvatu sadrzaja." }));
        }
    }
    deleteSadrzajIzKolekcije(zahtjev, odgovor) {
        odgovor.type("application/json");
        let sesija = zahtjev.session;
        if (!sesija || !sesija.korisnik) {
            odgovor
                .status(401)
                .send(JSON.stringify({ greska: "Niste prijavljeni." }));
            return;
        }
        let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
        let sadrzaj_id = Number(zahtjev.params["sadrzaj_id"]);
        if (!kolekcija_id || !sadrzaj_id) {
            odgovor
                .status(400)
                .send(JSON.stringify({ greska: "Nedostaju ID-jevi." }));
            return;
        }
        try {
            this.sadrzajDAO.obrisiSadrzajIzKolekcije(kolekcija_id, sadrzaj_id);
            odgovor.send(JSON.stringify({ poruka: "Sadrzaj obrisan iz kolekcije." }));
        }
        catch (greska) {
            console.log(greska);
            odgovor
                .status(500)
                .send(JSON.stringify({ greska: "Greska pri brisanju sadrzaja." }));
        }
    }
}
//# sourceMappingURL=restSadrzaj.js.map