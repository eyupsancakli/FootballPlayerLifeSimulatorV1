// @ts-nocheck
/* FPS 27: European club cups. One file, no other library.
   Champions Tournament (EU1), European Tournament (EU2), Confederation League (EU3).

   const cups = EuropeanCups.create({
     year: 2026,                     // season 2026/27
     clubs: [{id, country, level}],  // first-division clubs of the 12 European countries. level = your team strength, about 10 to 20
     order: {Ireland: [id, id, ...]},// last season's table, best club first, with the national cup winner already moved up
     holders: {EU1: id, EU2: id, EU3: id},   // last season's winners, leave out in the first season
     blocked: [["2026-09-21", "2026-10-06"]], // national team dates
     mine: id,                       // the user's club. advance() stops before its matches
     seed: 12345,                    // the career's number
     squad: id => [{id, name, g, a}],// attackers of a club, g and a = chance to score and to assist
     play: m => ({hg, ag, goals})    // optional: your own match engine. Without it, a simple one is used
   });
   cups.advance("2026-11-14") -> {played: [match...], stop: match or null}
   cups.result(match, {hg, ag, goals})   // after the user's own match. goals = [{min, side: 0 home or 1 away, id, name, assist}]
   cups.setMine(id)                      // after a transfer
   cups.save() -> plain object           // EuropeanCups.load(object, {squad, play})
   Everything the pages need: matches(), rounds(), table(), bracket(), scorers(), status(), next(), money(), places(), winner()          */

"use strict";
const DAY = 864e5,
  D = (y, m, d) => Date.UTC(y, m - 1, d),
  iso = (t) => new Date(t).toISOString().slice(0, 10),
  ts = (x) => (typeof x === "number" ? x : Date.parse(x));
/* money in million euros: start, win, draw, each knockout round, winner. These are game numbers */
const CUPS = {
  EU1: { name: "Champions Tournament", days: 8, money: [18, 3.2, 1.1, 9, 18] },
  EU2: {
    name: "European Tournament",
    days: 8,
    money: [5, 0.7, 0.25, 2.4, 4.8],
  },
  EU3: {
    name: "Confederation League",
    days: 6,
    money: [3, 0.4, 0.15, 1.2, 2.4],
  },
};
const KEYS = Object.keys(CUPS);
/* places per country: straight to EU1, play-off for EU1, EU2, EU3 (Update 2, League ranking) */
const PLACES = {
  England: [5, 0, 2, 1],
  Italy: [4, 0, 2, 1],
  Spain: [5, 0, 2, 1],
  Germany: [4, 0, 2, 1],
  France: [3, 1, 2, 1],
  Netherlands: [2, 1, 2, 1],
  Portugal: [1, 1, 2, 1],
  Belgium: [1, 1, 2, 1],
  Turkey: [1, 1, 2, 1],
  Scotland: [0, 2, 1, 2],
  Croatia: [0, 1, 1, 2],
  Ireland: [0, 1, 1, 2],
};
/* part of the prize money that clubs of a small league get */
const SHARE = { Ireland: 0.6 };
const GUESTS = [
  {
    name: "Slawia Praha",
    safe_name: "Praha Red-White",
    city: "Praha",
    code: "SLA",
    colors: ["#d8232f", "#f7f9fb"],
    pattern: "halves",
    shape: 5,
    country: "Czechia",
    level: 14.4,
    id: -101,
  },
  {
    name: "Bodo Glint",
    safe_name: "Bodø Yellow-Black",
    city: "Bodø",
    code: "BOD",
    colors: ["#ffd52e", "#16181d"],
    pattern: "plain",
    shape: 1,
    country: "Norway",
    level: 14.2,
    id: -102,
  },
  {
    name: "Olimpiakos Piraeus",
    safe_name: "Piraeus Red-White",
    city: "Piraeus",
    code: "OLI",
    colors: ["#d8232f", "#f7f9fb"],
    pattern: "stripes",
    shape: 4,
    country: "Greece",
    level: 14.4,
    id: -103,
  },
  {
    name: "Salsburg Bulls",
    safe_name: "Salzburg White-Red",
    city: "Salzburg",
    code: "SAL",
    colors: ["#f7f9fb", "#d8232f"],
    pattern: "plain",
    shape: 4,
    country: "Austria",
    level: 13.8,
    id: -104,
  },
  {
    name: "Leh Poznan",
    safe_name: "Poznań Blue-White",
    city: "Poznań",
    code: "LEH",
    colors: ["#1f57c3", "#f7f9fb"],
    pattern: "plain",
    shape: 3,
    country: "Poland",
    level: 13.6,
    id: -105,
  },
  {
    name: "Kopenhagen",
    safe_name: "København White-Blue",
    city: "København",
    code: "KOP",
    colors: ["#f7f9fb", "#1f57c3"],
    pattern: "plain",
    shape: 5,
    country: "Denmark",
    level: 13.9,
    id: -106,
  },
  {
    name: "Sparta Prahha",
    safe_name: "Praha Claret-White",
    city: "Praha",
    code: "SPA",
    colors: ["#7c1f3f", "#f7f9fb"],
    pattern: "plain",
    shape: 0,
    country: "Czechia",
    level: 13.7,
    id: -107,
  },
  {
    name: "Brannn Bergen",
    safe_name: "Bergen Red-White",
    city: "Bergen",
    code: "BRA",
    colors: ["#d8232f", "#f7f9fb"],
    pattern: "plain",
    shape: 6,
    country: "Norway",
    level: 13.5,
    id: -108,
  },
  {
    name: "Panathinaiko",
    safe_name: "Athens Green-White",
    city: "Athens",
    code: "PAN",
    colors: ["#16934a", "#f7f9fb"],
    pattern: "plain",
    shape: 6,
    country: "Greece",
    level: 13.7,
    id: -109,
  },
  {
    name: "Sturm Gratz",
    safe_name: "Graz Black-White",
    city: "Graz",
    code: "STU",
    colors: ["#16181d", "#f7f9fb"],
    pattern: "plain",
    shape: 5,
    country: "Austria",
    level: 13.1,
    id: -110,
  },
  {
    name: "Legja Warszawa",
    safe_name: "Warszawa Green-White",
    city: "Warszawa",
    code: "LEG",
    colors: ["#16934a", "#f7f9fb"],
    pattern: "plain",
    shape: 6,
    country: "Poland",
    level: 12.9,
    id: -111,
  },
  {
    name: "Midtyland",
    safe_name: "Herning Black-Red",
    city: "Herning",
    code: "MID",
    colors: ["#16181d", "#d8232f"],
    pattern: "plain",
    shape: 5,
    country: "Denmark",
    level: 13.2,
    id: -112,
  },
  {
    name: "Bazel",
    safe_name: "Basel Red-Blue",
    city: "Basel",
    code: "BAZ",
    colors: ["#d8232f", "#1f57c3"],
    pattern: "halves",
    shape: 2,
    country: "Switzerland",
    level: 13.6,
    id: -113,
  },
  {
    name: "Makabi Tel Aviv",
    safe_name: "Tel Aviv Yellow-Blue",
    city: "Tel Aviv",
    code: "MAK",
    colors: ["#ffd52e", "#1f57c3"],
    pattern: "plain",
    shape: 5,
    country: "Israel",
    level: 12.8,
    id: -114,
  },
  {
    name: "Malmo Bla",
    safe_name: "Malmö Sky-White",
    city: "Malmö",
    code: "MAL",
    colors: ["#7cc0ee", "#f7f9fb"],
    pattern: "plain",
    shape: 6,
    country: "Sweden",
    level: 12.9,
    id: -115,
  },
  {
    name: "Crvena Zvesda",
    safe_name: "Beograd Red-White",
    city: "Beograd",
    code: "CRV",
    colors: ["#d8232f", "#f7f9fb"],
    pattern: "stripes",
    shape: 0,
    country: "Serbia",
    level: 13.4,
    id: -116,
  },
  {
    name: "Dinama Kyiv",
    safe_name: "Kyiv White-Blue",
    city: "Kyiv",
    code: "KYI",
    colors: ["#f7f9fb", "#1f57c3"],
    pattern: "plain",
    shape: 1,
    country: "Ukraine",
    level: 13.3,
    id: -117,
  },
  {
    name: "Ferencwaros",
    safe_name: "Budapest Green-White",
    city: "Budapest",
    code: "FER",
    colors: ["#16934a", "#f7f9fb"],
    pattern: "stripes",
    shape: 4,
    country: "Hungary",
    level: 12.8,
    id: -118,
  },
  {
    name: "Steaua Bucurest",
    safe_name: "București Red-Blue",
    city: "București",
    code: "STE",
    colors: ["#d8232f", "#1f57c3"],
    pattern: "plain",
    shape: 1,
    country: "Romania",
    level: 12.7,
    id: -119,
  },
  {
    name: "Karabakh Baku",
    safe_name: "Baku Black-Grey",
    city: "Baku",
    code: "KAR",
    colors: ["#16181d", "#a5adb6"],
    pattern: "stripes",
    shape: 2,
    country: "Azerbaijan",
    level: 12.5,
    id: -120,
  },
  {
    name: "Slavan Bratislawa",
    safe_name: "Bratislava Sky-White",
    city: "Bratislava",
    code: "BRT",
    colors: ["#7cc0ee", "#f7f9fb"],
    pattern: "halves",
    shape: 3,
    country: "Slovakia",
    level: 12.6,
    id: -121,
  },
  {
    name: "Olimpya Lubljana",
    safe_name: "Ljubljana Green-Black",
    city: "Ljubljana",
    code: "LJU",
    colors: ["#16934a", "#16181d"],
    pattern: "stripes",
    shape: 2,
    country: "Slovenia",
    level: 12.4,
    id: -122,
  },
  {
    name: "Ludogoretz",
    safe_name: "Razgrad Green-Blue",
    city: "Razgrad",
    code: "RAZ",
    colors: ["#16934a", "#1f57c3"],
    pattern: "edge",
    shape: 5,
    country: "Bulgaria",
    level: 12.7,
    id: -123,
  },
  {
    name: "Vikinger Reykjavik",
    safe_name: "Reykjavík Red-Black",
    city: "Reykjavík",
    code: "REY",
    colors: ["#d8232f", "#16181d"],
    pattern: "band",
    shape: 6,
    country: "Iceland",
    level: 11.6,
    id: -124,
  },
  {
    name: "Kalmarr",
    safe_name: "Kalmar Red-White",
    city: "Kalmar",
    code: "KLM",
    colors: ["#d8232f", "#f7f9fb"],
    pattern: "sash",
    shape: 1,
    country: "Sweden",
    level: 12.3,
    id: -125,
  },
  {
    name: "Rosenburg Trondheim",
    safe_name: "Trondheim White-Black",
    city: "Trondheim",
    code: "TRO",
    colors: ["#f7f9fb", "#16181d"],
    pattern: "chevron",
    shape: 4,
    country: "Norway",
    level: 12.8,
    id: -126,
  },
  {
    name: "Aarhuus",
    safe_name: "Aarhus White-Blue",
    city: "Aarhus",
    code: "AAR",
    colors: ["#f7f9fb", "#1f57c3"],
    pattern: "chevron",
    shape: 0,
    country: "Denmark",
    level: 12.7,
    id: -127,
  },
  {
    name: "Viktorya Plzen",
    safe_name: "Plzeň Blue-Red",
    city: "Plzeň",
    code: "PLZ",
    colors: ["#1f57c3", "#d8232f"],
    pattern: "stripes",
    shape: 2,
    country: "Czechia",
    level: 13.2,
    id: -128,
  },
  {
    name: "Rapit Wien",
    safe_name: "Wien Green-White",
    city: "Wien",
    code: "WIE",
    colors: ["#16934a", "#f7f9fb"],
    pattern: "cross",
    shape: 5,
    country: "Austria",
    level: 13.0,
    id: -129,
  },
  {
    name: "Jagielonia",
    safe_name: "Białystok Yellow-Red",
    city: "Białystok",
    code: "BIA",
    colors: ["#ffd52e", "#d8232f"],
    pattern: "stripes",
    shape: 6,
    country: "Poland",
    level: 12.9,
    id: -130,
  },
  {
    name: "Paok Tesaloniki",
    safe_name: "Thessaloniki Black-White",
    city: "Thessaloniki",
    code: "THE",
    colors: ["#16181d", "#f7f9fb"],
    pattern: "stripes",
    shape: 3,
    country: "Greece",
    level: 13.4,
    id: -131,
  },
  {
    name: "Young Boyz Bern",
    safe_name: "Bern Yellow-Black",
    city: "Bern",
    code: "BER",
    colors: ["#ffd52e", "#16181d"],
    pattern: "halves",
    shape: 4,
    country: "Switzerland",
    level: 13.1,
    id: -132,
  },
  {
    name: "Partizani Beograd",
    safe_name: "Beograd Black-White",
    city: "Beograd",
    code: "PAR",
    colors: ["#16181d", "#f7f9fb"],
    pattern: "stripes",
    shape: 5,
    country: "Serbia",
    level: 12.6,
    id: -133,
  },
  {
    name: "Shaktar Donesk",
    safe_name: "Donetsk Orange-Black",
    city: "Donetsk",
    code: "DON",
    colors: ["#f47b20", "#16181d"],
    pattern: "stripes",
    shape: 1,
    country: "Ukraine",
    level: 13.5,
    id: -134,
  },
  {
    name: "Astanna",
    safe_name: "Astana Yellow-Sky",
    city: "Astana",
    code: "AST",
    colors: ["#ffd52e", "#7cc0ee"],
    pattern: "plain",
    shape: 2,
    country: "Kazakhstan",
    level: 12.0,
    id: -135,
  },
  {
    name: "Shkendya Tetovo",
    safe_name: "Tetovo Red-Black",
    city: "Tetovo",
    code: "TET",
    colors: ["#d8232f", "#16181d"],
    pattern: "halves",
    shape: 0,
    country: "North Macedonia",
    level: 11.7,
    id: -136,
  },
  {
    name: "New Saintz",
    safe_name: "Oswestry Green-White",
    city: "Oswestry",
    code: "OSW",
    colors: ["#16934a", "#f7f9fb"],
    pattern: "hoops",
    shape: 3,
    country: "Wales",
    level: 11.4,
    id: -137,
  },
];
for (const guest of GUESTS) guest.id -= 1000; // Reserve -1..-1000 for local academies
export const guestNames = {
  Czechia: [
    "Jakub Tomáš Lukáš Ondřej Matěj Vojtěch Adam Filip",
    "Novák Dvořák Kučera Veselý Horák Němec Pokorný Marek Hájek Jelínek",
  ],
  Norway: [
    "Sander Jonas Henrik Magnus Eirik Sindre Mats Kristian",
    "Hansen Berg Haugen Solberg Moen Lund Bakke Strand Dahl Nygård",
  ],
  Greece: [
    "Giorgos Dimitris Kostas Nikos Vasilis Panagiotis Christos Thanasis",
    "Papadakis Nikolaou Georgiou Makris Ioannou Vlachos Pappas Samaras Kanellis Lekkas",
  ],
  Austria: [
    "Lukas David Florian Tobias Fabian Stefan Matthias Raphael",
    "Gruber Huber Wagner Steiner Moser Pichler Leitner Fuchs Eder Reiter",
  ],
  Poland: [
    "Kacper Szymon Bartosz Mateusz Piotr Wojciech Dawid Kamil",
    "Kowalski Wiśniewski Zieliński Mazur Krawczyk Grabowski Pawlak Sikora Baran Duda",
  ],
  Denmark: [
    "Mikkel Rasmus Frederik Emil Oliver Mathias Anders Jeppe",
    "Nielsen Jensen Møller Kristensen Holm Lauritsen Skov Bech Winther Friis",
  ],
  Switzerland: [
    "Noah Luca Nico Fabian Marco Joel Silvan Dario",
    "Meier Keller Baumann Frei Brunner Gerber Widmer Zürcher Bieri Roth",
  ],
  Israel: [
    "Omer Idan Eitan Yonatan Noam Daniel Roi Amit",
    "Cohen Levi Mizrahi Peretz Biton Azoulay Dahan Friedman Shapira Malka",
  ],
  Sweden: [
    "Viktor Oscar Elias Axel Isak Gustav Linus Hugo",
    "Andersson Johansson Lindqvist Nyström Sandberg Ekström Holmgren Åkesson Wallin Forsberg",
  ],
  Serbia: [
    "Nikola Stefan Marko Luka Miloš Filip Aleksa Uroš",
    "Jovanović Petrović Nikolić Marković Ilić Savić Kostić Pavlović Živković Lazić",
  ],
  Ukraine: [
    "Oleksandr Andriy Dmytro Artem Bohdan Maksym Taras Vitaliy",
    "Shevchuk Kovalenko Bondar Tkachenko Kravets Melnyk Savchuk Lysenko Moroz Petrenko",
  ],
  Hungary: [
    "Bence Dániel Máté Ádám Balázs Zoltán Gergő Levente",
    "Nagy Kovács Tóth Szabó Horváth Varga Kiss Molnár Németh Farkas",
  ],
  Romania: [
    "Andrei Alexandru Mihai Ionuț Florin Răzvan Cristian Darius",
    "Popescu Ionescu Stan Dumitru Marin Radu Munteanu Matei Ciobanu Rusu",
  ],
  Azerbaijan: [
    "Elvin Rashad Tural Emin Kamran Ramil Orkhan Murad",
    "Aliyev Mammadov Huseynov Guliyev Hasanov Ismayilov Abbasov Rzayev Karimov Safarov",
  ],
  Slovakia: [
    "Martin Peter Samuel Dominik Patrik Michal Juraj Dávid",
    "Horváth Kováč Varga Baláž Hudák Šimko Polák Krajčí Oravec Sloboda",
  ],
  Slovenia: [
    "Žan Luka Jan Tilen Rok Aljaž Matic Blaž",
    "Novak Horvat Kovačič Zupan Potočnik Kralj Vidmar Golob Turk Hribar",
  ],
  Bulgaria: [
    "Ivan Georgi Dimitar Kiril Stoyan Todor Martin Nikolay",
    "Ivanov Dimitrov Petrov Stoyanov Todorov Iliev Kolev Hristov Angelov Marinov",
  ],
  Iceland: [
    "Aron Birkir Jón Arnór Kári Viðar Hörður Ísak",
    "Sigurðsson Jónsson Gunnarsson Einarsson Ólafsson Magnússon Guðmundsson Kristjánsson Helgason Árnason",
  ],
  Kazakhstan: [
    "Askhat Nurlan Timur Bauyrzhan Serik Aibek Yerkebulan Islam",
    "Akhmetov Suleimenov Omarov Nurgaliev Zhumabayev Kairatov Tulegenov Seitkali Abdrakhman Ospanov",
  ],
  "North Macedonia": [
    "Bojan Stefan Aleksandar Darko Filip Goran Besart Arben",
    "Stojanovski Trajkovski Nikolovski Petrovski Ristovski Dimovski Ademi Selimi Ibraimi Jovanovski",
  ],
  Wales: [
    "Rhys Dylan Owen Gethin Ieuan Callum Morgan Harri",
    "Davies Evans Griffiths Llewellyn Price Hughes Powell Vaughan Bowen Morris",
  ],
};
/* who plays whom: two letters = one match, home and away. Every club gets half of its matches at home.
   8 matchdays: two clubs from each of 4 strength groups. 6 matchdays: one club from each of 6 groups */
const T8 = [
  "1zim6v2b5ushjewrlg4do7tqx3n9p80yackf",
  "m5v1gk7n8xyt3jcpdfas94eiw2qlhzu0b6ro",
  "9bs7ewgy3cz56mkouani8h4txdpv02fj1qlr",
  "d86f7gms13wcpkix5evboajn2rt9y4zuq0hl",
  "txidkzsp35fh81vjanl4g2bor6c79me0qwuy",
  "xs681advrgzf5lh34kpbntoj2i097wmqcuye",
  "i1egqcoua570mhlpn6vzjy9r24bdfxt8wk3s",
  "uicezn57ymbt8oha46g9rvdqf10pxlj2k3sw",
];
const T6 = [
  "7ajcfmd80uxtkns3rhbo25wi964yq1gvlpez",
  "c46lpfajm7r2oe1vuxyktqng5d30z98bishw",
  "pswzqg2mh69e41linrvbkofu3x7cat08dyj5",
  "zpswmq19ih64elg20korvnb3uaxj57tdcfy8",
  "rvbg8n3he02w6pfa5zl1dkyocx7q9sjt4ium",
  "p0n3w6he8r1fzlvykbgdo5a2t4x7qui9scmj",
];
const CH = "0123456789abcdefghijklmnopqrstuvwxyz",
  ROUNDS = ["Extra round", "Last 16", "Quarter-final", "Semi-final", "Final"];
const LEAD = [
  [1, 8],
  [4, 5],
  [3, 6],
  [2, 7],
];
const zero = () => [0, 0, 0, 0, 0, 0],
  sig = (g) => 1 / (1 + Math.exp(-g));

class Cups {
  r() {
    this.rs = (this.rs + 0x6d2b79f5) | 0;
    let t = Math.imul(this.rs ^ (this.rs >>> 15), 1 | this.rs);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  mix(a) {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  club(id) {
    return this.c[id];
  }

  /* ---------- who plays where ---------- */
  start(o) {
    this.reserved = o.reserved || {};
    this.year = o.year;
    this.rs = (o.seed || 1) ^ (o.year * 7919);
    this.mine = o.mine || 0;
    this.now = 0;
    this.blocked = (o.blocked || []).map((x) => x.map(ts));
    this.P = o.places || PLACES;
    this.c = {};
    for (const g of GUESTS)
      this.c[g.id] = { id: g.id, country: g.country, level: g.level, guest: 1 };
    for (const x of o.clubs)
      if (this.P[x.country])
        this.c[x.id] = { id: x.id, country: x.country, level: x.level };
    this.from = {};
    this.how = {};
    const L = { EU1: [], PO: [], EU2: [], EU3: [] };
    for (const n in this.P) {
      const own = o.clubs.filter((x) => x.country === n),
        q = (
          (o.order || {})[n] ||
          own
            .slice()
            .sort((a, b) => b.level - a.level)
            .map((x) => x.id)
        ).filter((i) => this.c[i]);
      let at = 0;
      ["EU1", "PO", "EU2", "EU3"].forEach((k, j) => {
        for (let i = 0; i < this.P[n][j]; i++) {
          const id = q[at++];
          if (id == null) throw Error("Not enough clubs in " + n);
          L[k].push(id);
          this.how[id] = "place " + at;
        }
      });
    }
    const g = GUESTS.map((x) => [x.id, x.level + this.r() * 0.8])
        .sort((a, b) => b[1] - a[1])
        .map((x) => x[0]),
      need = {
        EU1: 36 - 7 - L.EU1.length,
        PO: 14 - L.PO.length,
        EU2: 36 - 7 - L.EU2.length,
        EU3: 36 - L.EU3.length,
      };
    for (const k in need) {
      if (need[k] < 0) throw Error("Too many clubs in " + k);
      for (let i = 0; i < need[k]; i++) L[k].push(g.shift());
    }
    if (L.EU1.concat(L.PO, L.EU2, L.EU3).some((x) => x == null))
      throw Error("Not enough guest clubs");
    /* last season's winners: EU1 and EU2 winners play EU1, the EU3 winner plays EU2. They change places with a guest club */
    const h = o.holders || {},
      up = (id, to, ok) => {
        if (!id || !this.c[id] || ok.some((k) => L[k].includes(id))) return;
        const out = [...L[to]]
          .reverse()
          .find(
            (x) => this.c[x].guest && x !== h.EU1 && x !== h.EU2 && x !== h.EU3,
          );
        if (out == null) return;
        L[to][L[to].indexOf(out)] = id;
        for (const k in L)
          if (k !== to) {
            const i = L[k].indexOf(id);
            if (i >= 0) L[k][i] = out;
          }
        this.how[id] = "holder";
      };
    up(h.EU1, "EU1", ["EU1"]);
    up(h.EU2, "EU1", ["EU1"]);
    up(h.EU3, "EU2", ["EU1", "PO", "EU2"]);
    this.L = L;
    this.m = [];
    this.k = {};
    for (const k of KEYS)
      this.k[k] = { ids: null, t: null, ko: [], drawn: 0, win: 0, city: 0 };
    /* the final is in the city of one of the big clubs */
    const top = Object.values(this.c)
      .filter((x) => !x.guest)
      .sort((a, b) => b.level - a.level)
      .slice(0, 24);
    for (const k of KEYS)
      this.k[k].city = top.splice(Math.floor(this.r() * top.length), 1)[0].id;
    this.dates();
    this.playoffs();
    if (L.EU3.length === 36) this.phase("EU3", L.EU3);
  }

  /* ---------- calendar ---------- */
  dates() {
    const tue = (y) => {
        let t = D(y, 9, 1);
        while (new Date(t).getUTCDay() !== 2) t += DAY;
        return t;
      },
      b = tue(this.year),
      hit = (t) => this.blocked.some(([x, y]) => t + 3 * DAY >= x && t <= y);
    const list = (w) => {
      let last = -1;
      return w.map((x) => {
        let i = Math.max(x, last + 1);
        while (hit(b + i * 7 * DAY)) i++;
        last = i;
        return b + i * 7 * DAY;
      });
    };
    let f = D(this.year + 1, 5, 31);
    while (new Date(f).getUTCDay() !== 6) f -= DAY;
    this.d = {
      po: [b - 14 * DAY, b - 7 * DAY],
      EU1: list([1, 2, 6, 7, 9, 12, 14, 20]),
      EU2: list([1, 2, 6, 7, 9, 12, 14, 20]),
      EU3: list([6, 7, 9, 12, 14, 15]),
      ko: [
        [102, 95],
        [81, 74],
        [53, 46],
        [32, 25],
      ].map((x) => x.map((n) => f - n * DAY)),
      fin: { EU1: f, EU2: f - 10 * DAY, EU3: f - 3 * DAY },
    };
  }
  date(k, t, i, n, last) {
    return k === "EU1" ? t + (last ? 1 : i < n / 2 ? 0 : 1) * DAY : t + 2 * DAY;
  }
  add(k, round, leg, date, h, a, tie) {
    // A domestic round takes precedence. Move a conflicting midweek tie to Tuesday.
    const busy = this.reserved[date / DAY];
    if (
      busy &&
      (busy.includes(this.c[h].country) || busy.includes(this.c[a].country))
    )
      date -= DAY;
    const m = {
      id: k + "-" + round + "-" + this.m.length,
      cup: k,
      round,
      leg,
      date: iso(date),
      h,
      a,
      hg: null,
      ag: null,
      goals: [],
    };
    if (tie != null) m.tie = tie;
    this.m.push(m);
    return m;
  }

  /* ---------- draws ---------- */
  playoffs() {
    const s = [...this.L.PO].sort((a, b) => this.c[b].level - this.c[a].level),
      A = s.slice(0, 7);
    let B,
      n = 0;
    do {
      B = this.mix(s.slice(7));
    } while (
      n++ < 200 &&
      A.some((x, i) => this.c[x].country === this.c[B[i]].country)
    );
    this.po = A.map((x, i) => ({ a: x, b: B[i], win: 0 }));
    this.po.forEach((t, i) => {
      this.add(
        "EU1",
        "PO",
        1,
        this.date("EU1", this.d.po[0], i, 7),
        t.b,
        t.a,
        i,
      );
      this.add(
        "EU1",
        "PO",
        2,
        this.date("EU1", this.d.po[1], i, 7),
        t.a,
        t.b,
        i,
      );
    });
  }
  phase(k, ids) {
    const n = CUPS[k].days,
      T = n === 8 ? T8 : T6,
      g = n === 8 ? 9 : 6,
      s = [...ids].sort((a, b) => this.c[b].level - this.c[a].level),
      V = [];
    /* strength groups, with at most three clubs of one country in a group */ const G =
      Array.from({ length: 36 / g }, () => []);
    for (const i of s) {
      const c = this.c[i].country,
        q =
          G.find(
            (z) =>
              z.length < g &&
              z.filter((j) => this.c[j].country === c).length < 3,
          ) || G.find((z) => z.length < g);
      q.push(i);
    }
    for (const z of G) V.push(...this.mix(z));
    const nb = Array.from({ length: 36 }, () => []);
    for (const d of T)
      for (let i = 0; i < 36; i += 2) {
        const x = CH.indexOf(d[i]),
          y = CH.indexOf(d[i + 1]);
        nb[x].push(y);
        nb[y].push(x);
      }
    /* never a match between clubs of one country, and at most two opponents from the same country (sometimes three) */
    const id = {},
      C = V.map((i) => {
        const c = this.c[i].country;
        return c in id ? id[c] : (id[c] = Object.keys(id).length);
      }),
      q = new Uint8Array(64),
      cost = (x) => {
        const me = C[x],
          L = nb[x];
        let s = 0;
        for (const y of L) {
          if (C[y] === me) s += 200;
          const z = ++q[C[y]];
          if (z > 2) s += z > 3 ? 60 : 10;
        }
        for (const y of L) q[C[y]] = 0;
        return s;
      };
    let best = 0;
    for (let i = 0; i < 36; i++) best += cost(i);
    let keep = V.slice(),
      low = best;
    for (let n = 0; (n < 16000 && low) || (n < 200000 && low >= 200); n++) {
      const p = Math.floor(this.r() * 36),
        r = Math.floor(p / g) * g + Math.floor(this.r() * g);
      if (C[p] === C[r]) continue;
      const S = [...new Set([p, r, ...nb[p], ...nb[r]])],
        sum = () => {
          let t = 0;
          for (const x of S) t += cost(x);
          return t;
        },
        sw = () => {
          [V[p], V[r]] = [V[r], V[p]];
          [C[p], C[r]] = [C[r], C[p]];
        },
        was = sum();
      sw();
      const c = best + sum() - was;
      if (
        c <= best ||
        this.r() < Math.exp((best - c) / (14 - (12 * (n % 4000)) / 4000))
      ) {
        best = c;
        if (c < low) {
          low = c;
          keep = V.slice();
        }
      } else sw();
    }
    V.splice(0, 36, ...keep);
    best = low;
    const K = this.k[k];
    K.clash = best >= 200 ? 1 : 0;
    K.ids = V;
    K.t = Object.fromEntries(V.map((i) => [i, zero()]));
    K.group = Object.fromEntries(V.map((id, i) => [id, Math.floor(i / g) + 1]));
    T.forEach((d, r) => {
      for (let i = 0; i < 18; i++)
        this.add(
          k,
          r + 1,
          0,
          this.date(k, this.d[k][r], i, 18, r === n - 1),
          V[CH.indexOf(d[2 * i])],
          V[CH.indexOf(d[2 * i + 1])],
        );
    });
  }
  /* after the league phase: the whole way to the final is fixed, so the page can show it */
  knock(k) {
    const K = this.k[k],
      T = this.table(k).map((x) => x.id);
    K.place = Object.fromEntries(T.map((id, i) => [id, i + 1]));
    const flip = [0, 0, 0, 0].map(() => this.r() < 0.5),
      side = [[], []];
    /* pairs of places: 1/2 meets 15/16 or 17/18, 3/4 meets 13/14 or 19/20, and so on. One of each pair goes to each half */
    [
      [1, 2, 15, 16, 17, 18],
      [7, 8, 9, 10, 23, 24],
      [5, 6, 11, 12, 21, 22],
      [3, 4, 13, 14, 19, 20],
    ].forEach(([a, b, c, d, e, f], i) => {
      const x = flip[i] ? [a, b] : [b, a],
        y = this.r() < 0.5 ? [c, d] : [d, c],
        z = this.r() < 0.5 ? [e, f] : [f, e];
      side[0].push([x[0], y[0], z[0]]);
      side[1].push([x[1], y[1], z[1]]);
    });
    const S = side[0].concat(side[1]).map((q) => q.map((p) => T[p - 1]));
    K.ko = [
      S.map((q) => ({ a: q[1], b: q[2], win: 0 })),
      S.map((q) => ({ a: q[0], b: 0, win: 0 })),
      ...[4, 2, 1].map((n) =>
        Array.from({ length: n }, () => ({ a: 0, b: 0, win: 0 })),
      ),
    ];
    K.drawn = 1;
    this.legs(k, 0);
  }
  legs(k, r) {
    const K = this.k[k],
      n = K.ko[r].length;
    K.ko[r].forEach((t, i) => {
      if (!t.a || !t.b) return;
      if (r && K.place[t.b] < K.place[t.a]) [t.a, t.b] = [t.b, t.a];
      if (r === 4) return this.add(k, "K4", 0, this.d.fin[k], t.a, t.b, i);
      const d = this.d.ko[r];
      this.add(k, "K" + r, 1, this.date(k, d[0], i, n), t.b, t.a, i);
      this.add(k, "K" + r, 2, this.date(k, d[1], i, n), t.a, t.b, i);
    });
  }

  /* ---------- one match ---------- */
  pois(l) {
    const L = Math.exp(-l);
    let n = 0,
      x = this.r();
    while (x > L) {
      n++;
      x *= this.r();
    }
    return n;
  }
  rate(a, b, h) {
    const g = (a - b) * 0.075 + h / 2,
      s = sig(g);
    return 50 * s * s * sig(g - 2.16);
  }
  squad(id) {
    if (this.hook.squad && id > 0) {
      const s = this.hook.squad(id);
      if (s && s.length) return s;
    }
    if (this.sq[id]) return this.sq[id];
    const c = this.c[id],
      N = guestNames[c.country];
    if (!N) return [];
    const F = N[0].split(" "),
      S = N[1].split(" "),
      h = (n) => {
        let x = Math.imul(id * 131 + n * 7919, 2654435761) >>> 0;
        return (x ^ (x >>> 15)) >>> 0;
      },
      u = new Set(),
      o = [];
    for (let i = 0; o.length < 7; i++) {
      const s = S[h(i) % S.length];
      if (u.has(s)) continue;
      u.add(s);
      const j = o.length;
      o.push({
        id: "g" + -id + "-" + j,
        name: F[h(i + 50) % F.length] + " " + s,
        g: [5, 3.4, 2.4, 1.6, 1, 0.6, 0.4][j],
        a: [1.4, 1.6, 3, 3.4, 2, 1.2, 0.6][j],
      });
    }
    return (this.sq[id] = o);
  }
  who(S, k, not) {
    let t = 0;
    for (const p of S) if (p !== not) t += p[k];
    t *= this.r();
    for (const p of S) if (p !== not && (t -= p[k]) <= 0) return p;
    return S[0];
  }
  make(m, from = 1, to = 90, neutral = 0) {
    const H = this.c[m.h],
      A = this.c[m.a],
      f = (to - from + 1) / 90,
      n = [
        this.pois(this.rate(H.level, A.level, neutral ? 0 : 0.12) * f),
        this.pois(this.rate(A.level, H.level, neutral ? 0 : -0.12) * f),
      ],
      goals = [];
    n.forEach((x, side) => {
      const S = this.squad(side ? m.a : m.h);
      for (let i = 0; i < x; i++) {
        const g = { min: from + Math.floor(this.r() * (to - from + 1)), side };
        if (S.length) {
          const p = this.who(S, "g");
          g.id = p.id;
          g.name = p.name;
          if (this.r() < 0.74) {
            const q = this.who(S, "a", p);
            g.assist = q.name;
            g.aid = q.id;
          }
        }
        goals.push(g);
      }
    });
    return { hg: n[0], ag: n[1], goals: goals.sort((a, b) => a.min - b.min) };
  }
  tieOf(m) {
    return m.round === "PO"
      ? this.po[m.tie]
      : this.k[m.cup].ko[+m.round[1]][m.tie];
  }
  /* goals of tie.a and tie.b over the matches that are played */
  sum(k, round, i) {
    const t = round === "PO" ? this.po[i] : this.k[k].ko[+round[1]][i];
    let a = 0,
      b = 0,
      n = 0;
    for (const m of this.m)
      if (m.cup === k && m.round === round && m.tie === i && m.hg != null) {
        n++;
        if (m.h === t.a) {
          a += m.hg;
          b += m.ag;
        } else {
          a += m.ag;
          b += m.hg;
        }
      }
    return { a, b, n };
  }
  /* true when the match must go on after 90 minutes: ask this before you end the user's own match */
  needsExtra(m, hg, ag) {
    if (m.leg === 1 || typeof m.round === "number") return false;
    if (m.round === "K4") return hg === ag;
    const f = this.m.find(
      (x) =>
        x.cup === m.cup &&
        x.round === m.round &&
        x.tie === m.tie &&
        x.leg === 1,
    );
    return f.ag + hg === f.hg + ag;
  }
  /* writes a result. For the user's own match: {hg, ag, goals, et: 1 after extra time, pen: [4, 3]}. Without et and pen the file plays them */
  result(m, r) {
    if (typeof m === "string") m = this.m.find((x) => x.id === m);
    if (m.hg != null) throw Error("This match already has a result: " + m.id);
    let { hg, ag } = r,
      goals = (r.goals || []).slice(),
      et = r.et || 0,
      pen = r.pen || null;
    if (this.needsExtra(m, hg, ag)) {
      if (!et) {
        const x = this.make(m, 91, 120, m.round === "K4");
        hg += x.hg;
        ag += x.ag;
        goals = goals.concat(x.goals);
        et = 1;
      }
      if (this.needsExtra(m, hg, ag) && !pen) {
        let a = 0,
          b = 0,
          i = 0;
        const q = () => this.r() < 0.75;
        for (;;) {
          i++;
          a += q();
          if (i <= 5 && (a > b + 6 - i || b > a + 5 - i)) break;
          b += q();
          if (i <= 5 ? a > b + 5 - i || b > a + 5 - i : a !== b) break;
        }
        pen = [a, b];
      }
    }
    m.hg = hg;
    m.ag = ag;
    m.goals = goals;
    if (et) m.et = 1;
    if (pen) m.pen = pen;
    const K = this.k[m.cup];
    if (typeof m.round === "number") {
      const add = (i, f, g) => {
        const t = K.t[i];
        t[0]++;
        t[f > g ? 1 : f === g ? 2 : 3]++;
        t[4] += f;
        t[5] += g;
      };
      add(m.h, hg, ag);
      add(m.a, ag, hg);
      if (
        this.m.every(
          (x) => x.cup !== m.cup || typeof x.round !== "number" || x.hg != null,
        )
      )
        this.knock(m.cup);
    } else if (m.leg !== 1) {
      const t = this.tieOf(m),
        s = this.sum(m.cup, m.round, m.tie);
      t.win = pen ? (pen[0] > pen[1] ? m.h : m.a) : s.a > s.b ? t.a : t.b;
      if (m.round === "PO") {
        if (this.po.every((x) => x.win)) {
          this.phase("EU1", this.L.EU1.concat(this.po.map((x) => x.win)));
          const out = this.po.map((x) => (x.win === x.a ? x.b : x.a));
          for (const i of out) this.from[i] = "PO";
          this.phase("EU2", this.L.EU2.concat(out));
        }
      } else {
        const n = +m.round[1];
        if (n === 4) K.win = t.win;
        else {
          if (n === 0) K.ko[1][m.tie].b = t.win;
          else {
            const u = K.ko[n + 1][m.tie >> 1];
            u[m.tie % 2 ? "b" : "a"] = t.win;
          }
          if (K.ko[n].every((x) => x.win)) this.legs(m.cup, n + 1);
        }
      }
    }
    return m;
  }
  advance(to) {
    const lim = iso(ts(to)),
      played = [];
    for (;;) {
      let m = null;
      for (const x of this.m)
        if (x.hg == null && x.date <= lim && (!m || x.date < m.date)) m = x;
      if (!m) break;
      if (this.mine && (m.h === this.mine || m.a === this.mine)) {
        /* the other matches of this day first */ const o = this.m.filter(
          (x) =>
            x.hg == null &&
            x.date === m.date &&
            x.h !== this.mine &&
            x.a !== this.mine,
        );
        if (!o.length)
          return {
            played,
            stop: this.m.find(
              (x) =>
                x.hg == null &&
                x.date === m.date &&
                (x.h === this.mine || x.a === this.mine),
            ),
          };
        m = o[0];
      }
      played.push(
        this.result(
          m,
          (this.hook.play && this.hook.play(m)) ||
            this.make(m, 1, 90, m.round === "K4"),
        ),
      );
    }
    this.now = Math.max(this.now, ts(lim));
    return { played, stop: null };
  }
  setMine(id) {
    this.mine = id || 0;
  }

  /* ---------- for the pages ---------- */
  name(k) {
    return CUPS[k].name;
  }
  /* all rounds in order, for the arrows: {round, name, from, to, done} */
  rounds(k) {
    const o = [],
      q = k === "EU1" ? ["PO"] : [];
    for (let i = 1; i <= CUPS[k].days; i++) q.push(i);
    for (let i = 0; i < 5; i++) q.push("K" + i);
    for (const x of q) {
      const m = this.m.filter((y) => y.cup === k && y.round === x),
        name =
          x === "PO"
            ? "Play-off"
            : typeof x === "number"
              ? "Matchday " + x + " of " + CUPS[k].days
              : ROUNDS[+x[1]];
      let d = m.map((y) => y.date).sort();
      if (!d.length)
        d =
          typeof x === "number"
            ? [
                iso(this.date(k, this.d[k][x - 1], 0, 18, x === CUPS[k].days)),
                iso(this.date(k, this.d[k][x - 1], 17, 18, x === CUPS[k].days)),
              ]
            : x === "K4"
              ? [iso(this.d.fin[k])]
              : [
                  iso(this.date(k, this.d.ko[+x[1]][0], 0, 8)),
                  iso(this.date(k, this.d.ko[+x[1]][1], 7, 8)),
                ];
      o.push({
        round: x,
        name,
        from: d[0],
        to: d[d.length - 1],
        known: m.length > 0,
        done: m.length > 0 && m.every((y) => y.hg != null),
      });
    }
    return o;
  }
  matches(q = {}) {
    return this.m
      .filter(
        (m) =>
          (!q.cup || m.cup === q.cup) &&
          (q.round == null || m.round === q.round) &&
          (!q.club || m.h === q.club || m.a === q.club) &&
          (!q.country ||
            this.c[m.h].country === q.country ||
            this.c[m.a].country === q.country),
      )
      .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  }
  table(k) {
    const K = this.k[k];
    if (!K.t) return [];
    return Object.entries(K.t)
      .map(([i, t]) => ({
        id: +i,
        p: t[0],
        w: t[1],
        d: t[2],
        l: t[3],
        f: t[4],
        a: t[5],
        pts: 3 * t[1] + t[2],
      }))
      .sort(
        (x, y) =>
          y.pts - x.pts ||
          y.f - y.a - (x.f - x.a) ||
          y.f - x.f ||
          y.w - x.w ||
          this.c[y.id].level - this.c[x.id].level,
      )
      .map((x, i) => ({
        ...x,
        place: i + 1,
        zone: i < 8 ? "last16" : i < 24 ? "extra" : "out",
      }));
  }
  /* five rounds of ties: {a, b, win, sa, sb, played, legs} */
  bracket(k) {
    const K = this.k[k];
    return K.ko.map((L, r) => ({
      round: "K" + r,
      name: ROUNDS[r],
      ties: L.map((t, i) => {
        const s = this.sum(k, "K" + r, i),
          legs = this.m.filter(
            (m) => m.cup === k && m.round === "K" + r && m.tie === i,
          );
        return {
          ...t,
          sa: s.a,
          sb: s.b,
          played: s.n,
          legs,
          pen: (legs.find((m) => m.pen) || {}).pen,
        };
      }),
    }));
  }
  scorers(k, what = "goals", n = 20) {
    const o = {};
    for (const m of this.m)
      if (m.cup === k && m.hg != null && m.round !== "PO")
        for (const g of m.goals) {
          const id = what === "goals" ? g.id : g.aid,
            name = what === "goals" ? g.name : g.assist;
          if (!name) continue;
          const q =
            o[id || name] ||
            (o[id || name] = { id, name, club: g.side ? m.a : m.h, n: 0 });
          q.n++;
          q.club = g.side ? m.a : m.h;
        }
    return Object.values(o)
      .sort((a, b) => b.n - a.n || (a.name < b.name ? -1 : 1))
      .slice(0, n);
  }
  next(id) {
    return this.matches({ club: id }).find((m) => m.hg == null) || null;
  }
  /* where is a club now: {cup, stage: "none"|"play-off"|"league"|"knockout"|"out"|"winner"|"runner-up", place, round, dropped, reach} */
  status(id) {
    const none = { cup: null, stage: "none" };
    const P = this.po.find((t) => t.a === id || t.b === id);
    for (const k of KEYS) {
      const K = this.k[k];
      if (!K.t || !(id in K.t)) continue;
      const row = this.table(k).find((x) => x.id === id),
        o = {
          cup: k,
          stage: "league",
          place: row.place,
          zone: row.zone,
          dropped: this.from[id] === "PO",
        };
      if (!K.drawn) return o;
      o.place = K.place[id];
      let last = -1,
        won = 0;
      K.ko.forEach((L, r) =>
        L.forEach((t) => {
          if (t.a === id || t.b === id) {
            last = r;
            won = t.win === id;
          }
        }),
      );
      o.reach = last;
      if (last < 0) return { ...o, stage: "out", round: "League phase" };
      o.round = ROUNDS[last];
      if (K.win === id) return { ...o, stage: "winner" };
      const t = K.ko[last].find((t) => t.a === id || t.b === id);
      if (t.win && t.win !== id)
        return { ...o, stage: last === 4 ? "runner-up" : "out" };
      return { ...o, stage: "knockout" };
    }
    if (P) return { cup: "EU1", stage: "play-off" };
    return none;
  }
  /* prize money in euros */
  money(id) {
    let m = 0;
    for (const k of KEYS) {
      const K = this.k[k],
        q = CUPS[k].money;
      if (!K.t || !(id in K.t)) continue;
      const t = K.t[id];
      m += q[0] + t[1] * q[1] + t[2] * q[2];
      K.ko.forEach((L) => {
        for (const x of L) if (x.a === id || x.b === id) m += q[3];
      });
      if (K.win === id) m += q[4];
    }
    return Math.round(m * 1e6 * this.share(this.c[id].country));
  }
  share(country) {
    return SHARE[country] || 1;
  }
  /* what each place of a national league gives: [{place, cup, playoff}] */
  places(country) {
    const o = [];
    let n = 0;
    (this.P[country] || [0, 0, 0, 0]).forEach((x, j) => {
      for (let i = 0; i < x; i++)
        o.push({
          place: ++n,
          cup: ["EU1", "EU1", "EU2", "EU3"][j],
          playoff: j === 1,
        });
    });
    return o;
  }
  winner(k) {
    return this.k[k].win;
  }
  holders() {
    return Object.fromEntries(KEYS.map((k) => [k, this.k[k].win]));
  }
  save() {
    const o = { v: 1 };
    for (const k of [
      "reserved",
      "year",
      "rs",
      "mine",
      "now",
      "blocked",
      "P",
      "c",
      "from",
      "how",
      "L",
      "m",
      "k",
      "po",
      "d",
    ])
      o[k] = this[k];
    return o;
  }
}
const make = (hook) => {
  const w = new Cups();
  w.hook = hook || {};
  w.sq = {};
  return w;
};
export const EuropeanCups: any = {
  create(o) {
    const w = make({ squad: o.squad, play: o.play });
    w.start(o);
    return w;
  },
  load(s, hook) {
    const w = make(hook);
    Object.assign(w, s);
    return w;
  },
  CUPS,
  PLACES,
  GUESTS,
  ROUNDS,
};
