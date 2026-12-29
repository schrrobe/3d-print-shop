# Changelog

## [0.32.4](https://github.com/schrrobe/3d-print-shop/compare/api-v0.32.3...api-v0.32.4) (2026-12-29)


### Bug Fixes

* **shop:** Versand in die USA einstellen ([#213](https://github.com/schrrobe/3d-print-shop/issues/213)) ([354dde3](https://github.com/schrrobe/3d-print-shop/commit/354dde3513fc5579d749d57cca479dce5b4dfdab))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.5.2
    * @print-shop/utils bumped to 0.15.1
    * @print-shop/validators bumped to 0.20.2

## [0.32.3](https://github.com/schrrobe/3d-print-shop/compare/api-v0.32.2...api-v0.32.3) (2026-12-22)


### Bug Fixes

* **api:** eigene Tracking-Events mit Origin null annehmen ([#204](https://github.com/schrrobe/3d-print-shop/issues/204)) ([5679008](https://github.com/schrrobe/3d-print-shop/commit/56790080188c95142093a1635dba9b21e3db794f))

## [0.32.2](https://github.com/schrrobe/3d-print-shop/compare/api-v0.32.1...api-v0.32.2) (2026-12-21)


### Bug Fixes

* **admin:** Kunden-E-Mail nachträglich korrigieren und Tippfehler in der Domain ablehnen ([#202](https://github.com/schrrobe/3d-print-shop/issues/202)) ([c6475a5](https://github.com/schrrobe/3d-print-shop/commit/c6475a562073c905582771a2f44ccc2d884cfddb))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/validators bumped to 0.20.1

## [0.32.1](https://github.com/schrrobe/3d-print-shop/compare/api-v0.32.0...api-v0.32.1) (2026-12-21)


### Bug Fixes

* **api:** Herkunft abgelehnter Tracking-Events im Fehlerprotokoll zeigen ([#194](https://github.com/schrrobe/3d-print-shop/issues/194)) ([866c37e](https://github.com/schrrobe/3d-print-shop/commit/866c37ee6e695e02d482a600a7da66966f63d35b))
* **api:** Herkunfts-Header abgelehnter Tracking-Events vor dem Protokollieren bereinigen ([#198](https://github.com/schrrobe/3d-print-shop/issues/198)) ([3209a61](https://github.com/schrrobe/3d-print-shop/commit/3209a61a88133df461d0620b864de946e32d1485))

## [0.32.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.31.0...api-v0.32.0) (2026-12-19)


### Features

* **admin:** Entwurfsnachrichten für Support-Tickets ([#191](https://github.com/schrrobe/3d-print-shop/issues/191)) ([2bccc3f](https://github.com/schrrobe/3d-print-shop/commit/2bccc3f690b002e8a8d118351cdf038c28b40b9a))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/validators bumped to 0.20.0

## [0.31.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.30.0...api-v0.31.0) (2026-12-17)


### Features

* **shop:** Versand in die USA für pauschal 50 € ([#184](https://github.com/schrrobe/3d-print-shop/issues/184)) ([1720de7](https://github.com/schrrobe/3d-print-shop/commit/1720de7869fd172dedf1446a52951d77e4f23eb6))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.5.1
    * @print-shop/utils bumped to 0.15.0
    * @print-shop/validators bumped to 0.19.0

## [0.30.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.29.0...api-v0.30.0) (2026-12-12)


### Features

* **colors:** Farbe pro Zone als nicht verfügbar markieren ([#173](https://github.com/schrrobe/3d-print-shop/issues/173)) ([0f88198](https://github.com/schrrobe/3d-print-shop/commit/0f88198520cb89ef70ba866caef91a957c5931f7))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/validators bumped to 0.18.0

## [0.29.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.28.1...api-v0.29.0) (2026-12-10)


### Features

* **admin:** Aktivität nach Uhrzeit, gespeicherter Zeitraum, wiederkehrende Besucher ([#100](https://github.com/schrrobe/3d-print-shop/issues/100)) ([8d308f7](https://github.com/schrrobe/3d-print-shop/commit/8d308f71b5d716cefc3b75187c706cf524ca5804))
* **admin:** Bestellbestätigung aus der Bestellung erneut senden ([#79](https://github.com/schrrobe/3d-print-shop/issues/79)) ([959dae5](https://github.com/schrrobe/3d-print-shop/commit/959dae56ddb906a66bc33b833b948526563be547))
* **admin:** Bestellte Farben und Aufdruck in allen Admin-Ansichten ([#96](https://github.com/schrrobe/3d-print-shop/issues/96)) ([6cf49b5](https://github.com/schrrobe/3d-print-shop/commit/6cf49b58420ad48adbc400a37f8bf820fbf7749f))
* **admin:** Bestellungen an externe Druckanbieter vergeben ([#119](https://github.com/schrrobe/3d-print-shop/issues/119)) ([0c2b70c](https://github.com/schrrobe/3d-print-shop/commit/0c2b70cf650e599bec76a1897b91dcf751afc045))
* **admin:** company and bank details in the settings ([#36](https://github.com/schrrobe/3d-print-shop/issues/36)) ([f2d17de](https://github.com/schrrobe/3d-print-shop/commit/f2d17de3c8fbb7a172cb4bf0e0bec812aa661664))
* **admin:** dashboard widget grid with buyer heatmap ([#25](https://github.com/schrrobe/3d-print-shop/issues/25)) ([7a944a9](https://github.com/schrrobe/3d-print-shop/commit/7a944a9231fafafec25646095f10087db3796a33))
* **admin:** Dashboard-Widget „Beliebteste Artikel“ ([#105](https://github.com/schrrobe/3d-print-shop/issues/105)) ([826daec](https://github.com/schrrobe/3d-print-shop/commit/826daec9d6d929dfa30eb930e60e96b740fcadfb))
* **admin:** Dashboard-Widgets für Zahlungsmethoden und offene Support-Tickets ([#49](https://github.com/schrrobe/3d-print-shop/issues/49)) ([f60d3a1](https://github.com/schrrobe/3d-print-shop/commit/f60d3a17cebc3568a5be8883b06f86ec55cba4f3))
* **admin:** DHL-Versandlabel direkt aus der Bestellung erstellen ([#122](https://github.com/schrrobe/3d-print-shop/issues/122)) ([a53aead](https://github.com/schrrobe/3d-print-shop/commit/a53aead9f5d2a111e18d29b7af24c9be10d8bd22))
* **admin:** eigene Reichweitenmessung mit Top-Listen, Eventliste und nuxt-charts ([#65](https://github.com/schrrobe/3d-print-shop/issues/65)) ([007bf8c](https://github.com/schrrobe/3d-print-shop/commit/007bf8cbe7082be35e9525177298a8401c4a5159))
* **admin:** Fehlerprotokoll erfasst 4xx, Prozessabstürze, Browser- und SSR-Fehler ([#163](https://github.com/schrrobe/3d-print-shop/issues/163)) ([5dc2fbd](https://github.com/schrrobe/3d-print-shop/commit/5dc2fbd698e7d71876e253f327773eb5556f1f1c))
* **admin:** Fehlerprotokoll für Warnungen und Fehler der API ([#52](https://github.com/schrrobe/3d-print-shop/issues/52)) ([53071ce](https://github.com/schrrobe/3d-print-shop/commit/53071ce6773d97bb23a4d43689ef9df6936ed4fd))
* **admin:** Fertigungsstand der Bauteile je Position ([#125](https://github.com/schrrobe/3d-print-shop/issues/125)) ([f5f8ad1](https://github.com/schrrobe/3d-print-shop/commit/f5f8ad1dd076a3295db4cd036c8747d06213c640))
* **admin:** Heatmap zeigt alle Länder mit Bestellungen ([#87](https://github.com/schrrobe/3d-print-shop/issues/87)) ([2b830e1](https://github.com/schrrobe/3d-print-shop/commit/2b830e1c45cbade702b1476e5845d2e08bbc38c6))
* **admin:** interne Notiz an Produkten ([#112](https://github.com/schrrobe/3d-print-shop/issues/112)) ([98c7a3b](https://github.com/schrrobe/3d-print-shop/commit/98c7a3b55abf8c94dc584f19171c61641c002590))
* **admin:** interne Notiz und Tracking-Link an Bestellungen ([#121](https://github.com/schrrobe/3d-print-shop/issues/121)) ([112ed75](https://github.com/schrrobe/3d-print-shop/commit/112ed755c1b1765a0f861aeaeb0e5016d4d025f5))
* **admin:** Kleinunternehmerregelung (§ 19 UStG) als Einstellung ([#60](https://github.com/schrrobe/3d-print-shop/issues/60)) ([72cab01](https://github.com/schrrobe/3d-print-shop/commit/72cab01da827baa4bd0f33c133fe4168682c3beb))
* **admin:** Kundenansicht der Bestellung aus den Bestelldetails öffnen ([#145](https://github.com/schrrobe/3d-print-shop/issues/145)) ([11311b8](https://github.com/schrrobe/3d-print-shop/commit/11311b89d3f8b3fbb37e4172c980fb258207f173))
* **admin:** Lieferadresse nachträglich ändern ([#123](https://github.com/schrrobe/3d-print-shop/issues/123)) ([5dc25f4](https://github.com/schrrobe/3d-print-shop/commit/5dc25f417f2b94dee1d3b84f2c2da6f84f26135d))
* **admin:** Live-Besucher im Dashboard, wiederkehrende Besucher im Event-Log markiert ([#116](https://github.com/schrrobe/3d-print-shop/issues/116)) ([0630da1](https://github.com/schrrobe/3d-print-shop/commit/0630da1ce5678f4dc3fbe604dc4eb12e801d1855))
* **admin:** offene Stripe-Paylinks nachträglich bearbeiten ([#130](https://github.com/schrrobe/3d-print-shop/issues/130)) ([166b2d9](https://github.com/schrrobe/3d-print-shop/commit/166b2d9fa049ed26c3d0c800062f10aaf1f22879))
* **admin:** Paylinks mit freien Positionen für Kundenanfragen ([#88](https://github.com/schrrobe/3d-print-shop/issues/88)) ([be4edce](https://github.com/schrrobe/3d-print-shop/commit/be4edce2ff4803a688fadf7db090006d38a114be))
* **admin:** Promo-Banner im Admin an-/ausschalten und Inhalte pflegen ([#76](https://github.com/schrrobe/3d-print-shop/issues/76)) ([3439927](https://github.com/schrrobe/3d-print-shop/commit/34399271e312d0ed4f0908cfbbb6a38864ec0ce0))
* **admin:** Qualitätsprüfung (/admin/qc) entfernt ([#104](https://github.com/schrrobe/3d-print-shop/issues/104)) ([8eab006](https://github.com/schrrobe/3d-print-shop/commit/8eab006cbb8bb27a9740c23613929b632a48e76d))
* **admin:** Rechnung aus der Bestellung erneut senden ([#75](https://github.com/schrrobe/3d-print-shop/issues/75)) ([a30b7ed](https://github.com/schrrobe/3d-print-shop/commit/a30b7edbb6bd4ed9e8a9c4df40b86cd728ed3c93))
* **admin:** Sendungsnummer direkt ab bezahlt hinterlegen ([#110](https://github.com/schrrobe/3d-print-shop/issues/110)) ([d759947](https://github.com/schrrobe/3d-print-shop/commit/d7599472545b26b1b434ff126c388113830b2c51))
* **admin:** Standardfarben pro Zone für alle Produkte festlegen ([#83](https://github.com/schrrobe/3d-print-shop/issues/83)) ([14e6a2b](https://github.com/schrrobe/3d-print-shop/commit/14e6a2be45e86852fef64634820771ca90f1d738))
* **admin:** Storno einer unbezahlten Bestellung aufheben ([#143](https://github.com/schrrobe/3d-print-shop/issues/143)) ([0cc2f75](https://github.com/schrrobe/3d-print-shop/commit/0cc2f7589deeafd7a2f8503759c3f7b50f757f0d))
* **admin:** Zahlungslink für unbezahlte Bestellungen erneut senden ([#90](https://github.com/schrrobe/3d-print-shop/issues/90)) ([5789e06](https://github.com/schrrobe/3d-print-shop/commit/5789e063fda50a55e6c4a87b0da5faf7bb9812f5))
* **api:** Rate-Limit für öffentliche Routen und Bild-Resize ([#44](https://github.com/schrrobe/3d-print-shop/issues/44)) ([43c1604](https://github.com/schrrobe/3d-print-shop/commit/43c1604ce7e47dafeb96a40a7f5f2780e2d28a8e))
* **api:** seed BoxLoc ammo box products for dev and prod [skip ci] ([#26](https://github.com/schrrobe/3d-print-shop/issues/26)) ([bcbf064](https://github.com/schrrobe/3d-print-shop/commit/bcbf0644a4dd313a2d57de4ffbd7222fffe5364e))
* **api:** switch all email to Brevo (SMTP + inbound parsing) [skip ci] ([#20](https://github.com/schrrobe/3d-print-shop/issues/20)) ([ea5be27](https://github.com/schrrobe/3d-print-shop/commit/ea5be27e367624b1779e10baee281c3d632460c2))
* **auth:** Admin-Session 60 Tage gültig statt 8 Stunden ([#85](https://github.com/schrrobe/3d-print-shop/issues/85)) ([2ad1990](https://github.com/schrrobe/3d-print-shop/commit/2ad1990b666a69ab2de6d934388cf212770fb7a0))
* **checkout:** Gratis-50er-Box erst ab 150 € statt 100 € ([#115](https://github.com/schrrobe/3d-print-shop/issues/115)) ([9c6d3b1](https://github.com/schrrobe/3d-print-shop/commit/9c6d3b1e332a598c3164b60a307e10d7fe164e85))
* **checkout:** Hinweis „Lieferzeit aktuell ca. 4 Wochen“, im Admin schaltbar ([#117](https://github.com/schrrobe/3d-print-shop/issues/117)) ([3b5ee9f](https://github.com/schrrobe/3d-print-shop/commit/3b5ee9faaf4e3abb1c48834929622df5d0963f1c))
* **checkout:** keine Admin-Mail mehr bei jeder neuen Bestellung ([#81](https://github.com/schrrobe/3d-print-shop/issues/81)) ([e08cffb](https://github.com/schrrobe/3d-print-shop/commit/e08cffba72dd0bb3f9e2dbe5f59ee9f6e781dbf7))
* **checkout:** Stripe Embedded Checkout direkt im Checkout ([#37](https://github.com/schrrobe/3d-print-shop/issues/37)) ([9ef431a](https://github.com/schrrobe/3d-print-shop/commit/9ef431af06580aac2999ee3cbfc96b1038e6ff8a))
* **checkout:** Versand nach Land und Gratis-50er-Box ab 100 € ([#41](https://github.com/schrrobe/3d-print-shop/issues/41)) ([6a16990](https://github.com/schrrobe/3d-print-shop/commit/6a16990c8b3b3cae643cfa5299e513383e457ce8))
* **checkout:** Vorkasse mit 5 % Rabatt und Rechnung bei Bestellung ([#40](https://github.com/schrrobe/3d-print-shop/issues/40)) ([d8c08f0](https://github.com/schrrobe/3d-print-shop/commit/d8c08f0030eac4c56885d97ba9ddba51c378096f))
* **emails:** Kunden-E-Mails in allen Shop-Sprachen ([#91](https://github.com/schrrobe/3d-print-shop/issues/91)) ([5251851](https://github.com/schrrobe/3d-print-shop/commit/5251851e6115159ec9d9a298e415c33761a0a388))
* **i18n:** Italienisch als Shop-Sprache ([#84](https://github.com/schrrobe/3d-print-shop/issues/84)) ([673fd5c](https://github.com/schrrobe/3d-print-shop/commit/673fd5c0afd6e1fc05f0b925ca5bd444c3434d0e))
* **invoice:** kaliberbox.de-Logo oben links, Inhaber in der Absenderzeile ([#78](https://github.com/schrrobe/3d-print-shop/issues/78)) ([97269ae](https://github.com/schrrobe/3d-print-shop/commit/97269aef26532f3e06c73e9c0d65c82348eef0ec))
* **invoice:** obfuscate document numbers and adopt storylo invoice layout ([#24](https://github.com/schrrobe/3d-print-shop/issues/24)) ([8d102d2](https://github.com/schrrobe/3d-print-shop/commit/8d102d2063c252308e9965e72cde9788a6bf0fb4))
* **legal:** elektronische Widerrufsfunktion und Rechtstexte-Audit ([#64](https://github.com/schrrobe/3d-print-shop/issues/64)) ([65b04e6](https://github.com/schrrobe/3d-print-shop/commit/65b04e6d6179a2bd4447bbf27331103a82546339))
* **legal:** elektronische Widerrufsfunktion und Rechtstexte-Audit ([#66](https://github.com/schrrobe/3d-print-shop/issues/66)) ([5e41f57](https://github.com/schrrobe/3d-print-shop/commit/5e41f57a7243831401025943713f51d4f0a24dcc))
* **order:** bestellte Farben auf der Bestellseite des Kunden anzeigen ([#151](https://github.com/schrrobe/3d-print-shop/issues/151)) ([2f30b28](https://github.com/schrrobe/3d-print-shop/commit/2f30b28bfca9a79a9b433023519b8ac201d17e9a))
* **order:** Farben und Aufdruck im Kundenportal, Zonen-Namen übersetzt ([#153](https://github.com/schrrobe/3d-print-shop/issues/153)) ([c324eb1](https://github.com/schrrobe/3d-print-shop/commit/c324eb125e2c5bf46f10d7c3387fbb7fbfb486d1))
* **shop:** add sales channels for influencer links [skip ci] ([#22](https://github.com/schrrobe/3d-print-shop/issues/22)) ([8367aa6](https://github.com/schrrobe/3d-print-shop/commit/8367aa662ceced3d6001cebe9622b8bba5acfae4))
* **shop:** Box-Personalisierung mit Namen (+6 € je Box) ([#43](https://github.com/schrrobe/3d-print-shop/issues/43)) ([8bc841e](https://github.com/schrrobe/3d-print-shop/commit/8bc841e30f41757b024d7cc3a9d7642910dd7823))
* **shop:** eigener Schriftzug auf Deckel und Verschlüssen ([#51](https://github.com/schrrobe/3d-print-shop/issues/51)) ([5847acb](https://github.com/schrrobe/3d-print-shop/commit/5847acb8a0a98e9c2a8b7496a673df1ff6cec1ea))
* **shop:** garantierte Lieferung vor Weihnachten (+5 €), Lieferzeit 2 Wochen ([#161](https://github.com/schrrobe/3d-print-shop/issues/161)) ([d467c5f](https://github.com/schrrobe/3d-print-shop/commit/d467c5ff3e3556c7dfff977ab2b9d6ef06ae68bc))
* **shop:** Info-Banner oben im Shop ([#89](https://github.com/schrrobe/3d-print-shop/issues/89)) ([3ce3ba8](https://github.com/schrrobe/3d-print-shop/commit/3ce3ba874f770b8d9a6939aa34a9d3e05dcf68b6))
* **shop:** Option „Lieferung vor Weihnachten“ (+5 €) im Warenkorb ([#139](https://github.com/schrrobe/3d-print-shop/issues/139)) ([7f96824](https://github.com/schrrobe/3d-print-shop/commit/7f96824218eb572dd3faa02d1df532dbef0ecd6a))
* **shop:** Stripe-Zahlungsformular an Shop-Design angepasst ([#69](https://github.com/schrrobe/3d-print-shop/issues/69)) ([2d6a21c](https://github.com/schrrobe/3d-print-shop/commit/2d6a21ca9e817fdc5860e952789242ab90a34133))
* **tracking:** Microsoft Clarity mit Projekt-ID in den Tracking-Einstellungen ([#165](https://github.com/schrrobe/3d-print-shop/issues/165)) ([1c25591](https://github.com/schrrobe/3d-print-shop/commit/1c255913b849ca332b59828a34a89d447a33ab0d))
* **tracking:** storylo tracking parity with server-side conversion events [skip ci] ([#35](https://github.com/schrrobe/3d-print-shop/issues/35)) ([d5d3e6d](https://github.com/schrrobe/3d-print-shop/commit/d5d3e6d7262494c9961c5629cf8aee440333601e))


### Bug Fixes

* **admin:** Bestellungen in Produktion erstattbar ([#128](https://github.com/schrrobe/3d-print-shop/issues/128)) ([5097c8e](https://github.com/schrrobe/3d-print-shop/commit/5097c8e1c4b3f50380766e3857a112c373e2e592))
* **admin:** Telefonnummer in den Firmendaten optional ([#54](https://github.com/schrrobe/3d-print-shop/issues/54)) ([c38c5e0](https://github.com/schrrobe/3d-print-shop/commit/c38c5e083248f4cfa11028e3433c6542991dfb31))
* **emails:** Kein "Print Shop GmbH" mehr im E-Mail-Footer ([#102](https://github.com/schrrobe/3d-print-shop/issues/102)) ([97a920b](https://github.com/schrrobe/3d-print-shop/commit/97a920b08ca7975bb59d7355c2da07eaa098f953))
* **orders:** Positionen in Bestelldetails stabil sortieren ([#132](https://github.com/schrrobe/3d-print-shop/issues/132)) ([b0e8468](https://github.com/schrrobe/3d-print-shop/commit/b0e8468b92964bd0bb7608354c89920d3b583459))
* Review-Anmerkungen zur Paylink-Bearbeitung ([#131](https://github.com/schrrobe/3d-print-shop/issues/131)) ([f30bbb9](https://github.com/schrrobe/3d-print-shop/commit/f30bbb9705fa9eaaeb32f5e3bdc3b982db6728d0))
* **shipping:** Druckjob-Prüfung vor dem Anlegen der impliziten Sendung ([#109](https://github.com/schrrobe/3d-print-shop/issues/109)) ([6f33183](https://github.com/schrrobe/3d-print-shop/commit/6f3318363dfaa8788052910e94170c371351ab8c))


### Reverts

* **shop:** Option „Lieferung vor Weihnachten“ wieder ausgebaut ([#141](https://github.com/schrrobe/3d-print-shop/issues/141)) ([18bf518](https://github.com/schrrobe/3d-print-shop/commit/18bf51838f271bebc2ace05cb4db06535034d862))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.5.0
    * @print-shop/utils bumped to 0.14.0
    * @print-shop/validators bumped to 0.17.0

## [0.28.1](https://github.com/schrrobe/3d-print-shop/compare/api-v0.28.0...api-v0.28.1) (2026-12-09)


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.4.7
    * @print-shop/utils bumped to 0.13.0
    * @print-shop/validators bumped to 0.16.0

## [0.28.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.27.0...api-v0.28.0) (2026-12-09)


### Features

* **admin:** Fehlerprotokoll erfasst 4xx, Prozessabstürze, Browser- und SSR-Fehler ([#163](https://github.com/schrrobe/3d-print-shop/issues/163)) ([5dc2fbd](https://github.com/schrrobe/3d-print-shop/commit/5dc2fbd698e7d71876e253f327773eb5556f1f1c))

## [0.27.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.26.0...api-v0.27.0) (2026-12-07)


### Features

* **shop:** garantierte Lieferung vor Weihnachten (+5 €), Lieferzeit 2 Wochen ([#161](https://github.com/schrrobe/3d-print-shop/issues/161)) ([d467c5f](https://github.com/schrrobe/3d-print-shop/commit/d467c5ff3e3556c7dfff977ab2b9d6ef06ae68bc))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.4.6
    * @print-shop/types bumped to 0.6.0
    * @print-shop/utils bumped to 0.12.0
    * @print-shop/validators bumped to 0.15.0

## [0.26.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.25.0...api-v0.26.0) (2026-11-30)


### Features

* **order:** bestellte Farben auf der Bestellseite des Kunden anzeigen ([#151](https://github.com/schrrobe/3d-print-shop/issues/151)) ([2f30b28](https://github.com/schrrobe/3d-print-shop/commit/2f30b28bfca9a79a9b433023519b8ac201d17e9a))
* **order:** Farben und Aufdruck im Kundenportal, Zonen-Namen übersetzt ([#153](https://github.com/schrrobe/3d-print-shop/issues/153)) ([c324eb1](https://github.com/schrrobe/3d-print-shop/commit/c324eb125e2c5bf46f10d7c3387fbb7fbfb486d1))

## [0.25.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.24.0...api-v0.25.0) (2026-11-28)


### Features

* **admin:** Kundenansicht der Bestellung aus den Bestelldetails öffnen ([#145](https://github.com/schrrobe/3d-print-shop/issues/145)) ([11311b8](https://github.com/schrrobe/3d-print-shop/commit/11311b89d3f8b3fbb37e4172c980fb258207f173))

## [0.24.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.23.1...api-v0.24.0) (2026-11-24)


### Features

* **admin:** Storno einer unbezahlten Bestellung aufheben ([#143](https://github.com/schrrobe/3d-print-shop/issues/143)) ([0cc2f75](https://github.com/schrrobe/3d-print-shop/commit/0cc2f7589deeafd7a2f8503759c3f7b50f757f0d))

## [0.23.1](https://github.com/schrrobe/3d-print-shop/compare/api-v0.23.0...api-v0.23.1) (2026-11-20)


### Reverts

* **shop:** Option „Lieferung vor Weihnachten“ wieder ausgebaut ([#141](https://github.com/schrrobe/3d-print-shop/issues/141)) ([18bf518](https://github.com/schrrobe/3d-print-shop/commit/18bf51838f271bebc2ace05cb4db06535034d862))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.4.5
    * @print-shop/types bumped to 0.5.1
    * @print-shop/utils bumped to 0.11.1
    * @print-shop/validators bumped to 0.14.1

## [0.23.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.22.1...api-v0.23.0) (2026-11-19)


### Features

* **shop:** Option „Lieferung vor Weihnachten“ (+5 €) im Warenkorb ([#139](https://github.com/schrrobe/3d-print-shop/issues/139)) ([7f96824](https://github.com/schrrobe/3d-print-shop/commit/7f96824218eb572dd3faa02d1df532dbef0ecd6a))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.4.4
    * @print-shop/types bumped to 0.5.0
    * @print-shop/utils bumped to 0.11.0
    * @print-shop/validators bumped to 0.14.0

## [0.22.1](https://github.com/schrrobe/3d-print-shop/compare/api-v0.22.0...api-v0.22.1) (2026-11-15)


### Bug Fixes

* **orders:** Positionen in Bestelldetails stabil sortieren ([#132](https://github.com/schrrobe/3d-print-shop/issues/132)) ([b0e8468](https://github.com/schrrobe/3d-print-shop/commit/b0e8468b92964bd0bb7608354c89920d3b583459))

## [0.22.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.21.0...api-v0.22.0) (2026-11-15)


### Features

* **admin:** offene Stripe-Paylinks nachträglich bearbeiten ([#130](https://github.com/schrrobe/3d-print-shop/issues/130)) ([166b2d9](https://github.com/schrrobe/3d-print-shop/commit/166b2d9fa049ed26c3d0c800062f10aaf1f22879))


### Bug Fixes

* **admin:** Bestellungen in Produktion erstattbar ([#128](https://github.com/schrrobe/3d-print-shop/issues/128)) ([5097c8e](https://github.com/schrrobe/3d-print-shop/commit/5097c8e1c4b3f50380766e3857a112c373e2e592))
* Review-Anmerkungen zur Paylink-Bearbeitung ([#131](https://github.com/schrrobe/3d-print-shop/issues/131)) ([f30bbb9](https://github.com/schrrobe/3d-print-shop/commit/f30bbb9705fa9eaaeb32f5e3bdc3b982db6728d0))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.4.3
    * @print-shop/utils bumped to 0.10.2
    * @print-shop/validators bumped to 0.13.0

## [0.21.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.20.0...api-v0.21.0) (2026-11-13)


### Features

* **admin:** Fertigungsstand der Bauteile je Position ([#125](https://github.com/schrrobe/3d-print-shop/issues/125)) ([f5f8ad1](https://github.com/schrrobe/3d-print-shop/commit/f5f8ad1dd076a3295db4cd036c8747d06213c640))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.4.2
    * @print-shop/types bumped to 0.4.0
    * @print-shop/utils bumped to 0.10.1
    * @print-shop/validators bumped to 0.12.1

## [0.20.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.19.0...api-v0.20.0) (2026-11-12)


### Features

* **admin:** DHL-Versandlabel direkt aus der Bestellung erstellen ([#122](https://github.com/schrrobe/3d-print-shop/issues/122)) ([a53aead](https://github.com/schrrobe/3d-print-shop/commit/a53aead9f5d2a111e18d29b7af24c9be10d8bd22))
* **admin:** Lieferadresse nachträglich ändern ([#123](https://github.com/schrrobe/3d-print-shop/issues/123)) ([5dc25f4](https://github.com/schrrobe/3d-print-shop/commit/5dc25f417f2b94dee1d3b84f2c2da6f84f26135d))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.4.1
    * @print-shop/utils bumped to 0.10.0
    * @print-shop/validators bumped to 0.12.0

## [0.19.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.18.0...api-v0.19.0) (2026-11-09)


### Features

* **admin:** Bestellungen an externe Druckanbieter vergeben ([#119](https://github.com/schrrobe/3d-print-shop/issues/119)) ([0c2b70c](https://github.com/schrrobe/3d-print-shop/commit/0c2b70cf650e599bec76a1897b91dcf751afc045))
* **admin:** interne Notiz und Tracking-Link an Bestellungen ([#121](https://github.com/schrrobe/3d-print-shop/issues/121)) ([112ed75](https://github.com/schrrobe/3d-print-shop/commit/112ed755c1b1765a0f861aeaeb0e5016d4d025f5))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.4.0
    * @print-shop/utils bumped to 0.9.0
    * @print-shop/validators bumped to 0.11.0

## [0.18.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.17.0...api-v0.18.0) (2026-11-08)


### Features

* **admin:** Live-Besucher im Dashboard, wiederkehrende Besucher im Event-Log markiert ([#116](https://github.com/schrrobe/3d-print-shop/issues/116)) ([0630da1](https://github.com/schrrobe/3d-print-shop/commit/0630da1ce5678f4dc3fbe604dc4eb12e801d1855))
* **checkout:** Hinweis „Lieferzeit aktuell ca. 4 Wochen“, im Admin schaltbar ([#117](https://github.com/schrrobe/3d-print-shop/issues/117)) ([3b5ee9f](https://github.com/schrrobe/3d-print-shop/commit/3b5ee9faaf4e3abb1c48834929622df5d0963f1c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/validators bumped to 0.10.0

## [0.17.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.16.0...api-v0.17.0) (2026-11-08)


### Features

* **admin:** interne Notiz an Produkten ([#112](https://github.com/schrrobe/3d-print-shop/issues/112)) ([98c7a3b](https://github.com/schrrobe/3d-print-shop/commit/98c7a3b55abf8c94dc584f19171c61641c002590))
* **checkout:** Gratis-50er-Box erst ab 150 € statt 100 € ([#115](https://github.com/schrrobe/3d-print-shop/issues/115)) ([9c6d3b1](https://github.com/schrrobe/3d-print-shop/commit/9c6d3b1e332a598c3164b60a307e10d7fe164e85))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.3.3
    * @print-shop/types bumped to 0.3.0
    * @print-shop/utils bumped to 0.8.0
    * @print-shop/validators bumped to 0.9.0

## [0.16.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.15.0...api-v0.16.0) (2026-11-07)


### Features

* **admin:** Sendungsnummer direkt ab bezahlt hinterlegen ([#110](https://github.com/schrrobe/3d-print-shop/issues/110)) ([d759947](https://github.com/schrrobe/3d-print-shop/commit/d7599472545b26b1b434ff126c388113830b2c51))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.3.2
    * @print-shop/utils bumped to 0.7.0
    * @print-shop/validators bumped to 0.8.1

## [0.15.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.14.0...api-v0.15.0) (2026-11-06)


### Features

* **admin:** Dashboard-Widget „Beliebteste Artikel“ ([#105](https://github.com/schrrobe/3d-print-shop/issues/105)) ([826daec](https://github.com/schrrobe/3d-print-shop/commit/826daec9d6d929dfa30eb930e60e96b740fcadfb))
* **admin:** Qualitätsprüfung (/admin/qc) entfernt ([#104](https://github.com/schrrobe/3d-print-shop/issues/104)) ([8eab006](https://github.com/schrrobe/3d-print-shop/commit/8eab006cbb8bb27a9740c23613929b632a48e76d))


### Bug Fixes

* **emails:** Kein "Print Shop GmbH" mehr im E-Mail-Footer ([#102](https://github.com/schrrobe/3d-print-shop/issues/102)) ([97a920b](https://github.com/schrrobe/3d-print-shop/commit/97a920b08ca7975bb59d7355c2da07eaa098f953))
* **shipping:** Druckjob-Prüfung vor dem Anlegen der impliziten Sendung ([#109](https://github.com/schrrobe/3d-print-shop/issues/109)) ([6f33183](https://github.com/schrrobe/3d-print-shop/commit/6f3318363dfaa8788052910e94170c371351ab8c))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.3.1
    * @print-shop/types bumped to 0.2.0
    * @print-shop/utils bumped to 0.6.0
    * @print-shop/validators bumped to 0.8.0

## [0.14.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.13.0...api-v0.14.0) (2026-11-04)


### Features

* **admin:** Aktivität nach Uhrzeit, gespeicherter Zeitraum, wiederkehrende Besucher ([#100](https://github.com/schrrobe/3d-print-shop/issues/100)) ([8d308f7](https://github.com/schrrobe/3d-print-shop/commit/8d308f71b5d716cefc3b75187c706cf524ca5804))

## [0.13.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.12.0...api-v0.13.0) (2026-11-02)


### Features

* **admin:** Bestellte Farben und Aufdruck in allen Admin-Ansichten ([#96](https://github.com/schrrobe/3d-print-shop/issues/96)) ([6cf49b5](https://github.com/schrrobe/3d-print-shop/commit/6cf49b58420ad48adbc400a37f8bf820fbf7749f))

## [0.12.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.11.0...api-v0.12.0) (2026-11-02)


### Features

* **admin:** Paylinks mit freien Positionen für Kundenanfragen ([#88](https://github.com/schrrobe/3d-print-shop/issues/88)) ([be4edce](https://github.com/schrrobe/3d-print-shop/commit/be4edce2ff4803a688fadf7db090006d38a114be))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.3.0
    * @print-shop/utils bumped to 0.5.0
    * @print-shop/validators bumped to 0.7.0

## [0.11.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.10.0...api-v0.11.0) (2026-11-02)


### Features

* **shop:** Info-Banner oben im Shop ([#89](https://github.com/schrrobe/3d-print-shop/issues/89)) ([3ce3ba8](https://github.com/schrrobe/3d-print-shop/commit/3ce3ba874f770b8d9a6939aa34a9d3e05dcf68b6))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/validators bumped to 0.6.0

## [0.10.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.9.0...api-v0.10.0) (2026-11-01)


### Features

* **admin:** Heatmap zeigt alle Länder mit Bestellungen ([#87](https://github.com/schrrobe/3d-print-shop/issues/87)) ([2b830e1](https://github.com/schrrobe/3d-print-shop/commit/2b830e1c45cbade702b1476e5845d2e08bbc38c6))
* **auth:** Admin-Session 60 Tage gültig statt 8 Stunden ([#85](https://github.com/schrrobe/3d-print-shop/issues/85)) ([2ad1990](https://github.com/schrrobe/3d-print-shop/commit/2ad1990b666a69ab2de6d934388cf212770fb7a0))
* **i18n:** Italienisch als Shop-Sprache ([#84](https://github.com/schrrobe/3d-print-shop/issues/84)) ([673fd5c](https://github.com/schrrobe/3d-print-shop/commit/673fd5c0afd6e1fc05f0b925ca5bd444c3434d0e))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.2.1
    * @print-shop/types bumped to 0.1.0
    * @print-shop/utils bumped to 0.4.0
    * @print-shop/validators bumped to 0.5.1

## [0.9.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.8.0...api-v0.9.0) (2026-11-01)


### Features

* **checkout:** keine Admin-Mail mehr bei jeder neuen Bestellung ([#81](https://github.com/schrrobe/3d-print-shop/issues/81)) ([e08cffb](https://github.com/schrrobe/3d-print-shop/commit/e08cffba72dd0bb3f9e2dbe5f59ee9f6e781dbf7))

## [0.8.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.7.0...api-v0.8.0) (2026-11-01)


### Features

* **admin:** Bestellbestätigung aus der Bestellung erneut senden ([#79](https://github.com/schrrobe/3d-print-shop/issues/79)) ([959dae5](https://github.com/schrrobe/3d-print-shop/commit/959dae56ddb906a66bc33b833b948526563be547))
* **invoice:** kaliberbox.de-Logo oben links, Inhaber in der Absenderzeile ([#78](https://github.com/schrrobe/3d-print-shop/issues/78)) ([97269ae](https://github.com/schrrobe/3d-print-shop/commit/97269aef26532f3e06c73e9c0d65c82348eef0ec))

## [0.7.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.6.0...api-v0.7.0) (2026-11-01)


### Features

* **admin:** Promo-Banner im Admin an-/ausschalten und Inhalte pflegen ([#76](https://github.com/schrrobe/3d-print-shop/issues/76)) ([3439927](https://github.com/schrrobe/3d-print-shop/commit/34399271e312d0ed4f0908cfbbb6a38864ec0ce0))
* **admin:** Rechnung aus der Bestellung erneut senden ([#75](https://github.com/schrrobe/3d-print-shop/issues/75)) ([a30b7ed](https://github.com/schrrobe/3d-print-shop/commit/a30b7edbb6bd4ed9e8a9c4df40b86cd728ed3c93))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/validators bumped to 0.5.0

## [0.6.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.5.0...api-v0.6.0) (2026-11-01)


### Features

* **shop:** Stripe-Zahlungsformular an Shop-Design angepasst ([#69](https://github.com/schrrobe/3d-print-shop/issues/69)) ([2d6a21c](https://github.com/schrrobe/3d-print-shop/commit/2d6a21ca9e817fdc5860e952789242ab90a34133))

## [0.5.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.4.0...api-v0.5.0) (2026-11-01)


### Features

* **admin:** eigene Reichweitenmessung mit Top-Listen, Eventliste und nuxt-charts ([#65](https://github.com/schrrobe/3d-print-shop/issues/65)) ([007bf8c](https://github.com/schrrobe/3d-print-shop/commit/007bf8cbe7082be35e9525177298a8401c4a5159))
* **legal:** elektronische Widerrufsfunktion und Rechtstexte-Audit ([#64](https://github.com/schrrobe/3d-print-shop/issues/64)) ([65b04e6](https://github.com/schrrobe/3d-print-shop/commit/65b04e6d6179a2bd4447bbf27331103a82546339))
* **legal:** elektronische Widerrufsfunktion und Rechtstexte-Audit ([#66](https://github.com/schrrobe/3d-print-shop/issues/66)) ([5e41f57](https://github.com/schrrobe/3d-print-shop/commit/5e41f57a7243831401025943713f51d4f0a24dcc))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.2.0
    * @print-shop/utils bumped to 0.3.0
    * @print-shop/validators bumped to 0.4.0

## [0.4.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.3.0...api-v0.4.0) (2026-10-31)


### Features

* **admin:** Kleinunternehmerregelung (§ 19 UStG) als Einstellung ([#60](https://github.com/schrrobe/3d-print-shop/issues/60)) ([72cab01](https://github.com/schrrobe/3d-print-shop/commit/72cab01da827baa4bd0f33c133fe4168682c3beb))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/validators bumped to 0.3.0

## [0.3.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.2.0...api-v0.3.0) (2026-10-31)


### Features

* **admin:** Fehlerprotokoll für Warnungen und Fehler der API ([#52](https://github.com/schrrobe/3d-print-shop/issues/52)) ([53071ce](https://github.com/schrrobe/3d-print-shop/commit/53071ce6773d97bb23a4d43689ef9df6936ed4fd))


### Bug Fixes

* **admin:** Telefonnummer in den Firmendaten optional ([#54](https://github.com/schrrobe/3d-print-shop/issues/54)) ([c38c5e0](https://github.com/schrrobe/3d-print-shop/commit/c38c5e083248f4cfa11028e3433c6542991dfb31))

## [0.2.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.1.0...api-v0.2.0) (2026-10-31)


### Features

* **admin:** Dashboard-Widgets für Zahlungsmethoden und offene Support-Tickets ([#49](https://github.com/schrrobe/3d-print-shop/issues/49)) ([f60d3a1](https://github.com/schrrobe/3d-print-shop/commit/f60d3a17cebc3568a5be8883b06f86ec55cba4f3))
* **shop:** eigener Schriftzug auf Deckel und Verschlüssen ([#51](https://github.com/schrrobe/3d-print-shop/issues/51)) ([5847acb](https://github.com/schrrobe/3d-print-shop/commit/5847acb8a0a98e9c2a8b7496a673df1ff6cec1ea))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.1.1
    * @print-shop/utils bumped to 0.2.0
    * @print-shop/validators bumped to 0.2.0

## [0.1.0](https://github.com/schrrobe/3d-print-shop/compare/api-v0.0.1...api-v0.1.0) (2026-10-31)


### Features

* **admin:** company and bank details in the settings ([#36](https://github.com/schrrobe/3d-print-shop/issues/36)) ([f2d17de](https://github.com/schrrobe/3d-print-shop/commit/f2d17de3c8fbb7a172cb4bf0e0bec812aa661664))
* **admin:** dashboard widget grid with buyer heatmap ([#25](https://github.com/schrrobe/3d-print-shop/issues/25)) ([7a944a9](https://github.com/schrrobe/3d-print-shop/commit/7a944a9231fafafec25646095f10087db3796a33))
* **api:** Rate-Limit für öffentliche Routen und Bild-Resize ([#44](https://github.com/schrrobe/3d-print-shop/issues/44)) ([43c1604](https://github.com/schrrobe/3d-print-shop/commit/43c1604ce7e47dafeb96a40a7f5f2780e2d28a8e))
* **api:** seed BoxLoc ammo box products for dev and prod [skip ci] ([#26](https://github.com/schrrobe/3d-print-shop/issues/26)) ([bcbf064](https://github.com/schrrobe/3d-print-shop/commit/bcbf0644a4dd313a2d57de4ffbd7222fffe5364e))
* **api:** switch all email to Brevo (SMTP + inbound parsing) [skip ci] ([#20](https://github.com/schrrobe/3d-print-shop/issues/20)) ([ea5be27](https://github.com/schrrobe/3d-print-shop/commit/ea5be27e367624b1779e10baee281c3d632460c2))
* **checkout:** Stripe Embedded Checkout direkt im Checkout ([#37](https://github.com/schrrobe/3d-print-shop/issues/37)) ([9ef431a](https://github.com/schrrobe/3d-print-shop/commit/9ef431af06580aac2999ee3cbfc96b1038e6ff8a))
* **checkout:** Versand nach Land und Gratis-50er-Box ab 100 € ([#41](https://github.com/schrrobe/3d-print-shop/issues/41)) ([6a16990](https://github.com/schrrobe/3d-print-shop/commit/6a16990c8b3b3cae643cfa5299e513383e457ce8))
* **checkout:** Vorkasse mit 5 % Rabatt und Rechnung bei Bestellung ([#40](https://github.com/schrrobe/3d-print-shop/issues/40)) ([d8c08f0](https://github.com/schrrobe/3d-print-shop/commit/d8c08f0030eac4c56885d97ba9ddba51c378096f))
* **invoice:** obfuscate document numbers and adopt storylo invoice layout ([#24](https://github.com/schrrobe/3d-print-shop/issues/24)) ([8d102d2](https://github.com/schrrobe/3d-print-shop/commit/8d102d2063c252308e9965e72cde9788a6bf0fb4))
* **shop:** add sales channels for influencer links [skip ci] ([#22](https://github.com/schrrobe/3d-print-shop/issues/22)) ([8367aa6](https://github.com/schrrobe/3d-print-shop/commit/8367aa662ceced3d6001cebe9622b8bba5acfae4))
* **shop:** Box-Personalisierung mit Namen (+6 € je Box) ([#43](https://github.com/schrrobe/3d-print-shop/issues/43)) ([8bc841e](https://github.com/schrrobe/3d-print-shop/commit/8bc841e30f41757b024d7cc3a9d7642910dd7823))
* **tracking:** storylo tracking parity with server-side conversion events [skip ci] ([#35](https://github.com/schrrobe/3d-print-shop/issues/35)) ([d5d3e6d](https://github.com/schrrobe/3d-print-shop/commit/d5d3e6d7262494c9961c5629cf8aee440333601e))


### Dependencies

* The following workspace dependencies were updated
  * dependencies
    * @print-shop/emails bumped to 0.1.0
    * @print-shop/utils bumped to 0.1.0
    * @print-shop/validators bumped to 0.1.0
