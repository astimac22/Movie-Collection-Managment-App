import dsPromise from "fs/promises";
export class Konfiguracija {
    konf;
    constructor() {
        this.konf = this.initKonf();
    }
    initKonf() {
        return {
            tajniKljucSesija: "",
            stranicaLimit: "",
            tmdbApiKeyV3: "",
            tmdbApiKeyV4: "",
        };
    }
    dajKonf() {
        return this.konf;
    }
    async ucitajKonfiguraciju() {
        if (process.argv[2] == undefined) {
            throw new Error("Nedostaje putanja do konfiguracijske datoteke!");
        }
        const putanja = "podaci/" + process.argv[2];
        const podaci = await dsPromise.readFile(putanja, {
            encoding: "utf-8",
        });
        this.pretvoriCSVKonfig(podaci);
        this.provjeriPodatkeKonfiguracije();
    }
    pretvoriCSVKonfig(podaci) {
        const konf = {};
        const nizPodataka = podaci.split("\n");
        for (let red of nizPodataka) {
            red = red.trim();
            if (red === "")
                continue;
            const podatakNiz = red.split("$");
            const naziv = podatakNiz[0];
            if (typeof naziv !== "string" || naziv.trim() === "")
                continue;
            const vrijednost = (podatakNiz[1] ?? "").trim();
            konf[naziv] = vrijednost;
        }
        this.konf = konf;
    }
    provjeriPodatkeKonfiguracije() {
        //console.log("Konfiguracija: ", this.konf);
        if (this.konf.tajniKljucSesija === undefined ||
            this.konf.tajniKljucSesija.trim() === "") {
            throw new Error("Nedostaje konfiguracijski podatak: tajniKljucSesija");
        }
        const kljuc = this.konf.tajniKljucSesija;
        if (kljuc.length < 100 || kljuc.length > 200) {
            throw new Error("tajniKljucSesija mora imati između 100 i 200 znakova");
        }
        if (!/^[a-z0-9!%$]+$/.test(kljuc)) {
            throw new Error("tajniKljucSesija smije sadržavati samo mala slova, brojke i znakove ! % $");
        }
        if (this.konf.stranicaLimit === undefined ||
            this.konf.stranicaLimit.trim() === "") {
            throw new Error("Nedostaje konfiguracijski podatak: stranicaLimit");
        }
        const limit = parseInt(this.konf.stranicaLimit, 10);
        if (Number.isNaN(limit) || limit < 10 || limit > 50) {
            throw new Error("stranicaLimit mora biti broj između 10 i 50");
        }
        if (this.konf.tmdbApiKeyV3 === undefined ||
            this.konf.tmdbApiKeyV3.trim() === "") {
            throw new Error("Fali TMDB API ključ u tmdbApiKeyV3");
        }
        if (this.konf.tmdbApiKeyV4 === undefined ||
            this.konf.tmdbApiKeyV4.trim() === "") {
            throw new Error("Fali TMDB API ključ u tmdbApiKeyV4");
        }
    }
}
//# sourceMappingURL=konfiguracija.js.map