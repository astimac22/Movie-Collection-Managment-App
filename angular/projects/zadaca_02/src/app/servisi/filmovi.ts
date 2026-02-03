import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root',
})
export class FilmoviService {
  private readonly url = 'http://localhost:12222';

  constructor(private http: HttpClient) {}

  dohvatiFilmove(stranica: number, trazi: string) {
    return this.http.get<any>(
      this.url + '/api/tmdb/filmovi?stranica=' + stranica + '&trazi=' + trazi
    );
  }
}
