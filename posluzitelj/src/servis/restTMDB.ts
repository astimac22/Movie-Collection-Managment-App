import { FilmoviTmdbI, ZanrTmdbI } from "../servisI/tmdbI.js";
import { Request, Response } from "express";
import { TMDBklijent } from "./klijentTMDB.js";

export class RestTMDB {
  private tmdbKlijent: TMDBklijent;
  private limit: number;

  constructor(api_kljuc: string, limit: number) {
    this.tmdbKlijent = new TMDBklijent(api_kljuc);
    this.limit = limit;
  }

  getZanr(zahtjev: Request, odgovor: Response) {
    //console.log(this);
    this.tmdbKlijent
      .dohvatiZanrove()
      .then((zanrovi: Array<ZanrTmdbI>) => {
        //console.log(zanrovi);
        odgovor.type("application/json");
        odgovor.json(zanrovi);
      })
      .catch((greska) => {
        odgovor.json(greska);
      });
  }

  getFilmovi(zahtjev: Request, odgovor: Response) {
    //console.log(this);
    odgovor.type("application/json");

    let stranica = zahtjev.query["stranica"];
    let trazi = zahtjev.query["trazi"];

    if (
      stranica == null ||
      trazi == null ||
      typeof stranica != "string" ||
      typeof trazi != "string"
    ) {
      odgovor.status(417);
      odgovor.send({ greska: "neocekivani podaci" });
      return;
    }

    this.tmdbKlijent
      .pretraziFilmovePoNazivu(trazi, parseInt(stranica), this.limit)
      .then((filmovi: FilmoviTmdbI) => {
        //console.log(filmovi);
        odgovor.send(filmovi);
      })
      .catch((greska) => {
        odgovor.json(greska);
      });
  }
}
