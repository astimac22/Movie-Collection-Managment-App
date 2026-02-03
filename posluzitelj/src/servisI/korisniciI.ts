import { Session } from "express-session";

export interface KorisnikI {
  korisnik_id: string;
  ime: string;
  prezime: string;
  email: string;
  korime: string;
  lozinka: string | null;
  sol: string;
  uloga_id: number;
}

export interface RWASession extends Session {
  korisnik?: {
    id: string;
    korime: string;
    email: string;
    ime: string;
    prezime: string;
    uloga_id: number;
  } | null;
}
