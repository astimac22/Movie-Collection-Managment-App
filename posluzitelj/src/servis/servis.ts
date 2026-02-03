import { RestKorisnik } from "./restKorisnik.js";
import { RestTMDB } from "./restTMDB.js";
import { RestKolekcija } from "./restKolekcija.js";
import { Konfiguracija } from "../zajednicko/konfiguracija.js";
import { Application } from "express";
import express from "express";
import { RestKorisnikKolekcija } from "./restKorisnikKolekcija.js";
import { RestSadrzaj } from "./restSadrzaj.js";
import { SadrzajDAO } from "./sadrzajDAO.js";
import { IncomingForm } from "formidable";
import fs from "fs";
import path from "path";
import { __dirname as getDirname } from "../zajednicko/esmPomocnik.js";
import { Request, Response } from "express";
import { RWASession } from "../servisI/korisniciI.js";

export function pripremiPutanjeAngular(server: Application) {
  const angularDir = path.join(getDirname(), "..", "..", "angular");
  server.use("/", express.static(angularDir));

  server.use((req, res) => {
    res.sendFile(path.join(angularDir, "index.html"));
  });
}

const direktorijSlika = path.join(getDirname(), "..", "..", "podaci", "slike");
const direktorijMultimedija = path.join(
  getDirname(),
  "..",
  "..",
  "podaci",
  "multimedija"
);

export function pripremiUploadSlika(server: Application) {
  server.use("/slike", express.static(direktorijSlika));
  server.post("/api/upload/slika-kolekcije", (zahtjev, odgovor) => {
    const obrazac = new IncomingForm();

    obrazac.parse(zahtjev, (greska, polja, datoteke) => {
      odgovor.type("application/json");

      if (greska) {
        odgovor
          .status(400)
          .send(JSON.stringify({ greska: "Greška pri prijenosu datoteke" }));
        return;
      }

      const slikaPolje = datoteke["slika"];
      const slika = Array.isArray(slikaPolje) ? slikaPolje[0] : slikaPolje;

      if (!slika) {
        odgovor
          .status(400)
          .send(JSON.stringify({ greska: "Datoteka nije poslana" }));
        return;
      }

      if (!fs.existsSync(direktorijSlika)) {
        fs.mkdirSync(direktorijSlika, { recursive: true });
      }

      const privremenaPutanja = slika.filepath;
      const ekstenzija = path.extname(slika.originalFilename || "");
      const novoIme = Date.now().toString() + ekstenzija;
      const odredistePutanja = path.join(direktorijSlika, novoIme);
      fs.copyFileSync(privremenaPutanja, odredistePutanja);

      const putanjaZaBazu = "/slike/" + novoIme;
      odgovor.send(JSON.stringify({ putanja_istaknute_slike: putanjaZaBazu }));
    });
  });
}

function poljeString(polja: any, kljuc: string): string | undefined {
  const vrijednost = polja[kljuc];
  if (!vrijednost) return undefined;
  if (Array.isArray(vrijednost)) {
    return vrijednost[0] !== undefined ? String(vrijednost[0]) : undefined;
  }
  return String(vrijednost);
}

export function pripremiUploadSadrzaja(server: Application) {
  const sadrzajDAO = new SadrzajDAO();

  server.use("/multimedija", express.static(direktorijMultimedija));

  server.post(
    "/api/kolekcije/:kolekcija_id/sadrzaj/upload",
    (zahtjev: Request, odgovor: Response) => {
      odgovor.type("application/json");

      const sesija = zahtjev.session as RWASession | undefined;
      if (!sesija || !sesija.korisnik) {
        odgovor
          .status(401)
          .send(JSON.stringify({ greska: "Niste prijavljeni." }));
        return;
      }

      const kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
      if (!kolekcija_id) {
        odgovor
          .status(400)
          .send(JSON.stringify({ greska: "Nedostaje kolekcija_id." }));
        return;
      }

      const obrazac = new IncomingForm();

      obrazac.parse(zahtjev, async (greska, polja, datoteke) => {
        if (greska) {
          odgovor
            .status(400)
            .send(JSON.stringify({ greska: "Greška pri prijenosu datoteke." }));
          return;
        }

        const datPolje = datoteke["datoteka"];
        const dat = Array.isArray(datPolje) ? datPolje[0] : datPolje;

        if (!dat) {
          odgovor
            .status(400)
            .send(JSON.stringify({ greska: "Datoteka nije poslana." }));
          return;
        }

        if (!fs.existsSync(direktorijMultimedija)) {
          fs.mkdirSync(direktorijMultimedija, { recursive: true });
        }

        const privremenaPutanja = dat.filepath;
        const ekstenzija = path.extname(dat.originalFilename || "");
        const novoIme = Date.now().toString() + ekstenzija;

        const odredistePutanja = path.join(direktorijMultimedija, novoIme);
        fs.copyFileSync(privremenaPutanja, odredistePutanja);

        const putanjaZaBazu = "/multimedija/" + novoIme;
        const fileSize = dat.size ?? null;

        const rawNaziv = poljeString(polja, "naziv_sadrzaja");
        let naziv =
          (rawNaziv && rawNaziv.trim()) || dat.originalFilename || "Bez naziva";

        const rawOpis = poljeString(polja, "opis");
        let opis: string | null =
          rawOpis && rawOpis.trim().length > 0 ? rawOpis.trim() : null;

        const rawTip = poljeString(polja, "tip");
        const tip =
          rawTip && rawTip.trim().length > 0 ? rawTip.trim() : "ostalo";

        const rawJavan = poljeString(polja, "javan");
        const javan = rawJavan === "0" ? 0 : 1;

        const datum = new Date().toISOString();

        if (!sesija || !sesija.korisnik) {
          odgovor
            .status(401)
            .send(JSON.stringify({ greska: "Niste prijavljeni." }));
          return;
        }
        const autor_id = Number(sesija.korisnik.id);

        try {
          const sadrzaj_id = await sadrzajDAO.dodajUploadaniSadrzaj({
            naziv_sadrzaja: naziv,
            opis: opis,
            tip: tip,
            izvor: "local",
            putanja: putanjaZaBazu,
            velicina: fileSize,
            datum_dodavanja: datum,
            autor_id: autor_id,
            javni: javan,
          });

          await sadrzajDAO.dodajSadrzajUKolekciju(
            kolekcija_id,
            sadrzaj_id,
            datum
          );

          odgovor.send(
            JSON.stringify({
              poruka: "Sadržaj je dodan u kolekciju.",
              putanja: putanjaZaBazu,
            })
          );
        } catch (err) {
          console.log(err);
          odgovor.status(500).send(
            JSON.stringify({
              greska: "Greška pri spremanju sadržaja u bazu.",
            })
          );
        }
      });
    }
  );
}

export function pripremiPutanjeResursTMDB(
  server: Application,
  konf: Konfiguracija
) {
  let limit = Number(konf.dajKonf()["stranicaLimit"]);
  let restTMDB = new RestTMDB(konf.dajKonf()["tmdbApiKeyV3"], limit);

  server.get("/api/tmdb/zanr", restTMDB.getZanr.bind(restTMDB));
  server.get("/api/tmdb/filmovi", restTMDB.getFilmovi.bind(restTMDB));
}

export function pripremiPutanjeResursKorisnika(
  server: Application,
  konf: Konfiguracija
) {
  let restKorisnik = new RestKorisnik();
  server.get("/api/korisnici", restKorisnik.getKorisnici.bind(restKorisnik));
  server.post("/api/korisnici", restKorisnik.postKorisnici.bind(restKorisnik));
  server.put("/api/korisnici", restKorisnik.putKorisnici.bind(restKorisnik));
  server.delete(
    "/api/korisnici",
    restKorisnik.deleteKorisnik.bind(restKorisnik)
  );

  server.get(
    "/api/korisnici/:korime",
    restKorisnik.getKorisnik.bind(restKorisnik)
  );

  server.get("/api/sesija", restKorisnik.dajSesiju.bind(restKorisnik));

  server.post(
    "/api/korisnici/:korime/prijava",
    restKorisnik.getKorisnikPrijava.bind(restKorisnik)
  );
  server.post("/api/korisnici/odjava", restKorisnik.odjava.bind(restKorisnik));
  server.put(
    "/api/korisnici/:korime",
    restKorisnik.putKorisnik.bind(restKorisnik)
  );
  server.delete(
    "/api/korisnici/:korime",
    restKorisnik.deleteKorisnik.bind(restKorisnik)
  );
}

export function pripremiPutanjeKolekcija(
  server: Application,
  konf: Konfiguracija
) {
  let restKolekcija = new RestKolekcija();
  server.get("/api/kolekcije", restKolekcija.getKolekcije.bind(restKolekcija));
  server.post(
    "/api/kolekcije",
    restKolekcija.postKolekcija.bind(restKolekcija)
  );
  server.put(
    "/api/kolekcije/:kolekcija_id",
    restKolekcija.putKolekcija.bind(restKolekcija)
  );
  server.get(
    "/api/kolekcije:kolekcija_id",
    restKolekcija.getKolekcijaPoId.bind(restKolekcija)
  );
  server.get(
    "/api/kolekcije/pretraga/:naziv_kolekcije",
    restKolekcija.getKolekcijaPretragaJavnih.bind(restKolekcija)
  );
  server.get(
    "/api/kolekcije/javne",
    restKolekcija.getPublicKolekcije.bind(restKolekcija)
  );
  server.get(
    "/api/kolekcije/moderatorove",
    restKolekcija.getModeratoroveKolekcije.bind(restKolekcija)
  );
  server.delete(
    "/api/kolekcije/:kolekcija_id",
    restKolekcija.deleteKolekcija.bind(restKolekcija)
  );
  server.put(
    "/api/kolekcije/:kolekcija_id/putanja",
    restKolekcija.azurirajPutanjuKolekcije.bind(restKolekcija)
  );
  server.put(
    "/api/kolekcije/:kolekcija_id/javnost",
    restKolekcija.azurirajJavnostKolekcije.bind(restKolekcija)
  );
}

export function pripremiPutanjeKorisnikKolekcija(
  server: Application,
  konf: Konfiguracija
) {
  let restKorisnikKolekcija = new RestKorisnikKolekcija();
  server.post(
    "/api/kolekcije/:kolekcija_id/korisnici/:korisnik_id",
    restKorisnikKolekcija.dodajKorisnikaUKolekciju.bind(restKorisnikKolekcija)
  );

  server.delete(
    "/api/kolekcije/:kolekcija_id/korisnici/:korisnik_id",
    restKorisnikKolekcija.obrisiKorisnikaIzKolekcije.bind(restKorisnikKolekcija)
  );

  server.get(
    "/api/kolekcije/:kolekcija_id/korisnici",
    restKorisnikKolekcija.dajKorisnikeKolekcije.bind(restKorisnikKolekcija)
  );

  server.get(
    "/api/kolekcije/moje",
    restKorisnikKolekcija.dajKolekcijeKorisnika.bind(restKorisnikKolekcija)
  );
}

export function pripremiPutanjeSadrzaja(
  server: Application,
  konf: Konfiguracija
) {
  let restSadrzaj = new RestSadrzaj();
  server.post(
    "/api/kolekcije/:kolekcija_id/sadrzaj/tmdb",
    restSadrzaj.postTMDBSadrzaj.bind(restSadrzaj)
  );

  server.get(
    "/api/kolekcije/:kolekcija_id/sadrzaj",
    restSadrzaj.getSadrzajIzKolekcije.bind(restSadrzaj)
  );

  server.delete(
    "/api/kolekcije/:kolekcija_id/sadrzaj/:sadrzaj_id",
    restSadrzaj.deleteSadrzajIzKolekcije.bind(restSadrzaj)
  );
}
