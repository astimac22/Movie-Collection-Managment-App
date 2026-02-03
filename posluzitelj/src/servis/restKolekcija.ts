import { KolekcijaI } from "../servisI/kolekcijeI";
import { KolekcijaDAO } from "./kolekcijaDAO.js";
import { KolekcijaKorisnikDAO } from "./kolekcija-korisnikDAO.js";
import { Request, Response } from "express";
import { RWASession } from "../servisI/korisniciI";

export class RestKolekcija {
  private kolDAO;
  private kolKorDAO;

  constructor() {
    this.kolDAO = new KolekcijaDAO();
    this.kolKorDAO = new KolekcijaKorisnikDAO();
  }

  getKolekcije(zahtjev: Request, odgovor: Response) {
    odgovor.type("application/json");
    this.kolDAO.dajSve().then((kolekcije: Array<KolekcijaI>) => {
      //console.log(kolekcije);
      odgovor.send(JSON.stringify(kolekcije));
    });
  }

  async getKolekcijaPoId(zahtjev: Request, odgovor: Response) {
    odgovor.type("application/json");
    let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
    if (kolekcija_id == undefined) {
      odgovor.send({ greska: "Nepostojece kolekcija" });
      return;
    }
    let kolekcija = await this.kolDAO.daj(kolekcija_id);
    //console.log(kolekcija);
    odgovor.send(JSON.stringify(kolekcija));
  }

  async getKolekcijaPretragaJavnih(zahtjev: Request, odgovor: Response) {
    odgovor.type("application/json");

    const sesija = zahtjev.session as RWASession;
    if (!sesija?.korisnik) {
      odgovor.status(401).send({ greska: "Niste prijavljeni" });
      return;
    }

    const naziv_kolekcije = zahtjev.params["naziv_kolekcije"];

    if (!naziv_kolekcije || naziv_kolekcije.trim().length < 3) {
      odgovor.send([]);
      return;
    }

    const kolekcije = await this.kolDAO.dajPretraguJavnih(
      naziv_kolekcije.trim()
    );

    odgovor.send(JSON.stringify(kolekcije));
  }

  async getPublicKolekcije(zahtjev: Request, odgovor: Response) {
    odgovor.type("application/json");
    let kolekcije = await this.kolDAO.dajPublic();
    //console.log(kolekcije);
    odgovor.send(JSON.stringify(kolekcije));
  }

  async getModeratoroveKolekcije(zahtjev: Request, odgovor: Response) {
    odgovor.type("application/json");
    let sesija = zahtjev.session as RWASession;
    if (!sesija || !sesija.korisnik) {
      odgovor
        .status(401)
        .send(JSON.stringify({ greska: "Niste prijavljeni." }));
      return;
    }
    let moderator_id = Number(sesija.korisnik.id);
    if (moderator_id == undefined) {
      odgovor.send({ greska: "Nepostojeci moderator" });
      return;
    }
    let kolekcije = await this.kolDAO.dajModeratorove(moderator_id);
    odgovor.send(JSON.stringify(kolekcije));
  }

  postKolekcija(zahtjev: Request, odgovor: Response) {
    odgovor.type("application/json");
    let sesija = zahtjev.session as RWASession;
    if (!sesija || !sesija.korisnik) {
      odgovor
        .status(401)
        .send(JSON.stringify({ greska: "Niste prijavljeni." }));
      return;
    }

    let podaci = zahtjev.body;
    podaci.moderator_id = sesija.korisnik.id;
    podaci.putanja_istaknute_slike = null;
    podaci.datum_kreiranja = new Date();
    console.log("Ovo su podaci koji se salju u kolDAO.dodaj: " + podaci);
    let poruka = this.kolDAO.dodaj(podaci);
    odgovor.send(JSON.stringify(poruka));
  }

  putKolekcija(zahtjev: Request, odgovor: Response) {
    odgovor.type("application/json");
    let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
    if (kolekcija_id == undefined) {
      odgovor.send({ greska: "Krivi podaci" });
      return;
    }
    let podaci = zahtjev.body;
    let poruka = this.kolDAO.azuriraj(kolekcija_id, podaci);
    odgovor.send(JSON.stringify(poruka));
  }

  deleteKolekcija(zahtjev: Request, odgovor: Response) {
    odgovor.type("application/json");
    let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
    if (kolekcija_id == undefined) {
      odgovor.send({ greska: "Krivi podaci" });
      return;
    }
    let poruka = this.kolDAO.obrisi(kolekcija_id);
    odgovor.send(JSON.stringify(poruka));
  }

  async azurirajPutanjuKolekcije(zahtjev: Request, odgovor: Response) {
    odgovor.type("application/json");

    let kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
    if (!kolekcija_id) {
      odgovor.send({ greska: "Krivi podaci" });
      return;
    }

    let nova_putanja = zahtjev.body.putanja_istaknute_slike;
    if (!nova_putanja) {
      odgovor.send({ greska: "Nedostaje putanja slike" });
      return;
    }

    let sesija = zahtjev.session as RWASession;
    let korisnik = sesija.korisnik;
    if (!korisnik) {
      odgovor.send({ greska: "Niste prijavljeni" });
      return;
    }

    let korisnikoveKolekcije = await this.kolKorDAO.dajKolekcijeKorisnika(
      Number(korisnik.id)
    );
    let korisnikJeVlasnik = korisnikoveKolekcije.some(
      (k) => k.kolekcija_id === kolekcija_id
    );

    if (!korisnikJeVlasnik) {
      odgovor.send({ greska: "Nemate ovlasti za uređivanje ove kolekcije" });
      return;
    }

    let rezultat = await this.kolDAO.azurirajPutanjuSlike(
      kolekcija_id,
      nova_putanja
    );
    odgovor.send(JSON.stringify(rezultat));
  }

  async azurirajJavnostKolekcije(zahtjev: Request, odgovor: Response) {
    odgovor.type("application/json");

    const kolekcija_id = Number(zahtjev.params["kolekcija_id"]);
    if (!kolekcija_id) {
      odgovor.send({ greska: "Krivi podaci" });
      return;
    }

    const novaVrijednost = zahtjev.body.javna;
    if (novaVrijednost === undefined) {
      odgovor.send({ greska: "Nedostaje atribut javna" });
      return;
    }

    const sesija = zahtjev.session as RWASession;
    const korisnik = sesija.korisnik;
    if (!korisnik) {
      odgovor.send({ greska: "Niste prijavljeni" });
      return;
    }

    const korisnikoveKolekcije = await this.kolKorDAO.dajKolekcijeKorisnika(
      Number(korisnik.id)
    );
    const korisnikJeVlasnik = korisnikoveKolekcije.some(
      (k) => k.kolekcija_id === kolekcija_id
    );

    if (!korisnikJeVlasnik) {
      odgovor.send({ greska: "Nemate ovlasti" });
      return;
    }

    const rezultat = await this.kolDAO.azurirajJavnostKolekcije(
      kolekcija_id,
      Number(novaVrijednost)
    );

    odgovor.send(JSON.stringify(rezultat));
  }
}
