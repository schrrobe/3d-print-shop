<script setup lang="ts">
import { PsSection } from '@print-shop/ui'
import { CONTEST_TERMS_PATH } from '@print-shop/utils'

const { t } = useI18n()
const company = useRuntimeConfig().public.company
const localePath = useLocalePath()
const translatedDocument = useLegalDocument('privacy')

useSeo({
  title: () => t('seo.legal.privacy'),
  description: () => t('seo.legal.description'),
})
</script>

<template>
  <LegalLocalizedDocument
    v-if="translatedDocument"
    :title="t('legal.privacyTitle')"
    :document="translatedDocument"
  />
  <PsSection v-else :title="t('legal.privacyTitle')" heading-level="h1">
    <div
      class="max-w-[42rem] space-y-xl text-body-regular text-secondary"
      data-testid="legal-privacy"
    >
      <p>Stand: 09.12.2026</p>

      <section>
        <h2 class="text-heading-small text-primary">1. Verantwortlicher</h2>
        <p class="mt-sm">
          Verantwortlicher für die Verarbeitung personenbezogener Daten auf dieser Website ist:<br />
          {{ company.name }}<br />
          {{ company.street }}<br />
          {{ company.zip }} {{ company.city }}<br />
          E-Mail:
          <a class="underline" :href="`mailto:${company.email}`">{{ company.email }}</a>
        </p>
        <p class="mt-sm">Ein Datenschutzbeauftragter ist nicht bestellt.</p>
      </section>

      <section>
        <h2 class="text-heading-small text-primary">2. Hosting und Server-Logfiles</h2>
        <p class="mt-sm">
          Die Website wird auf einem virtuellen Server (VPS) der Hostinger International Ltd.,
          Larnaca, Zypern, betrieben, die als Auftragsverarbeiter für uns tätig ist. Serverstandort:
          [OFFEN: Rechenzentrumsstandort laut Hostinger-Vertrag ergänzen]. Beim Aufruf der Website
          verarbeitet der Server technisch erforderliche Daten, insbesondere IP-Adresse, Datum und
          Uhrzeit des Abrufs, aufgerufene Seite, übertragene Datenmenge, Referrer-URL sowie Angaben
          zu Browser und Betriebssystem. Die Verarbeitung erfolgt zur Bereitstellung, Stabilität und
          Sicherheit der Website auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Logdaten werden
          gelöscht, sobald sie für diese Zwecke nicht mehr erforderlich sind, spätestens nach
          [OFFEN: Log-Speicherdauer ergänzen].
        </p>
      </section>

      <section>
        <h2 class="text-heading-small text-primary">3. Cookies und Einwilligungsverwaltung</h2>
        <p class="mt-sm">
          Wir verwenden technisch notwendige Speichermechanismen für Warenkorb, Merkliste,
          Spracheinstellung, Darstellung und die Verwaltung deiner Cookie-Auswahl. Diese sind für
          den Betrieb der Website erforderlich. Die Verarbeitung erfolgt auf Grundlage von § 25 Abs.
          2 Nr. 2 TDDDG sowie Art. 6 Abs. 1 lit. f DSGVO.
        </p>
        <p class="mt-sm">
          Kommst du über einen Partner-Link (z. B. eines Influencers, Adresse beginnt mit
          <code>/r/</code>) zu uns, setzen wir das Cookie <code>ps_ref</code> für 30 Tage. Es
          enthält nur den Link-Code und den Zeitpunkt des Klicks und dient ausschließlich dazu, eine
          Bestellung dem Partner für dessen Provision zuzuordnen. Den Klick zählen wir ohne
          IP-Adresse, Geräte- oder Browserdaten; das Cookie wird an keine Dritten übermittelt. Die
          Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO (Abrechnung mit unseren
          Vertriebspartnern).
        </p>
        <p class="mt-sm">
          Deine Auswahl wird im Browser gespeichert. Zusätzlich dokumentieren wir die Einwilligung
          mit einer zufällig erzeugten Kennung, der gewählten Kategorien, Versionsnummer, Sprache,
          Zeitpunkt und dem übermittelten User-Agent, um sie nachweisen zu können. Du kannst eine
          Einwilligung jederzeit mit Wirkung für die Zukunft über „Einstellungen“ im Footer
          widerrufen oder ändern.
        </p>
      </section>

      <section>
        <h2 class="text-heading-small text-primary">4. Bestellung, Zahlung und Versand</h2>
        <p class="mt-sm">
          Bei einer Bestellung verarbeiten wir Anrede bzw. Namen, Rechnungs- und Lieferadresse,
          E-Mail-Adresse, optional Telefonnummer, Bestell-, Produkt-, Zahlungs- und Versanddaten.
          Dies ist erforderlich, um den Vertrag anzubahnen und zu erfüllen, Zahlungen zuzuordnen,
          Rechnungen auszustellen und die Ware zu versenden (Art. 6 Abs. 1 lit. b DSGVO). Soweit
          handels- oder steuerrechtliche Pflichten bestehen, erfolgt die Verarbeitung auch auf
          Grundlage von Art. 6 Abs. 1 lit. c DSGVO.
        </p>
        <p class="mt-sm">
          Wählst du die Zahlung über Stripe, binden wir nach dem Absenden der Bestellung das
          Zahlungsformular von Stripe (Stripe.js) direkt in die Kassen- bzw. Bestellstatusseite ein.
          Deine Zahlungs-, Geräte- und Transaktionsdaten gibst du dabei unmittelbar bei Stripe ein;
          wir erhalten keine vollständigen Kartendaten. Anbieter ist die Stripe Payments Europe,
          Ltd., Dublin, Irland, die als Zahlungsdienstleister eigenverantwortlich handelt. Eine
          Verarbeitung durch Stripe, Inc. in den USA ist möglich; sie stützt sich auf das EU-US Data
          Privacy Framework bzw. EU-Standardvertragsklauseln. Weitere Informationen findest du in
          der
          <a
            class="underline"
            href="https://stripe.com/de/privacy"
            rel="noopener noreferrer"
            target="_blank"
            >Datenschutzerklärung von Stripe</a
          >. Bei Banküberweisung verarbeiten wir die Zahlungsdaten, die uns über den Zahlungseingang
          mitgeteilt werden.
        </p>
        <p class="mt-sm">
          Bei Auswahl von Bitcoin leiten wir aus unserer eigenen Wallet eine Zahlungsadresse ab und
          prüfen den Zahlungseingang anhand öffentlicher Blockchain-Daten [OFFEN: ggf. genutzten
          Blockchain-Abfragedienst benennen]. Blockchain-Transaktionen sind öffentlich einsehbar und
          können nicht nachträglich gelöscht werden. Wir verwenden keine privaten Schlüssel auf dem
          Webserver.
        </p>
        <p class="mt-sm">
          Für die Zustellung übermitteln wir Name, ggf. Firma und Lieferadresse sowie Gewicht und
          Bestellnummer an den für die Bestellung ausgewählten Versanddienstleister DHL (DHL Paket
          GmbH, Bonn) oder Hermes (Art. 6 Abs. 1 lit. b DSGVO). Bei Lieferungen in die Schweiz
          gehören dazu auch die Angaben der Zollinhaltserklärung (Warenbezeichnung, Menge, Wert und
          Gewicht).
        </p>
        <p class="mt-sm" data-testid="privacy-carrier-email">
          Nur wenn du im Checkout ausdrücklich eingewilligt hast, übermitteln wir zusätzlich deine
          E-Mail-Adresse an DHL, damit DHL dich über die Zustellung deines Pakets informieren kann
          (Art. 6 Abs. 1 lit. a DSGVO). Die Einwilligung ist freiwillig und für die Bestellung nicht
          erforderlich; ohne sie geben wir deine E-Mail-Adresse nicht an den Versanddienstleister
          weiter. Den Zeitpunkt der Einwilligung speichern wir mit der Bestellung als Nachweis. Du
          kannst die Einwilligung jederzeit mit Wirkung für die Zukunft per E-Mail an uns
          widerrufen.
        </p>
      </section>

      <section>
        <h2 class="text-heading-small text-primary">
          5. E-Mail-Kommunikation, Kundenbereich und Support
        </h2>
        <p class="mt-sm">
          Wir versenden transaktionale E-Mails, etwa Bestellbestätigungen, Rechnungen, Angebots- und
          Versandinformationen sowie Antworten auf Supportanfragen, über Brevo (Sendinblue SAS,
          Paris, Frankreich) als Auftragsverarbeiter; auch E-Mail-Antworten auf Support-Tickets
          empfangen wir über Brevo. Dabei werden insbesondere E-Mail-Adresse, Name, Bestell- bzw.
          Vorgangsdaten und der Inhalt der Nachricht verarbeitet. Rechtsgrundlage ist Art. 6 Abs. 1
          lit. b DSGVO; für die technische Dokumentation und Missbrauchsabwehr Art. 6 Abs. 1 lit. f
          DSGVO.
        </p>
        <p class="mt-sm">
          Für den Kundenbereich senden wir einen persönlichen Zugangslink an die angegebene
          E-Mail-Adresse. Der Link ist zeitlich begrenzt; gespeichert werden dessen Hash sowie
          Zugriffsereignisse einschließlich IP-Adresse. Dies dient der sicheren Bereitstellung
          deiner Bestell-, Angebots- und Rechnungsdaten.
        </p>
        <p class="mt-sm">
          Wenn du uns kontaktierst oder eine Reklamation einreichst, verarbeiten wir die von dir
          übermittelten Kontakt-, Bestell- und Inhaltsdaten einschließlich optionaler Anhänge, um
          dein Anliegen zu bearbeiten.
        </p>
        <p class="mt-sm">
          Erklärst du über „Vertrag widerrufen“ online den Widerruf, verarbeiten wir Name,
          E-Mail-Adresse, Bestellnummer, die betroffenen Waren, deine optionale Nachricht sowie
          Datum und Uhrzeit des Eingangs. Wir legen daraus einen Support-Vorgang an und senden dir
          eine Eingangsbestätigung per E-Mail. Rechtsgrundlage ist Art. 6 Abs. 1 lit. c DSGVO i. V.
          m. § 356a BGB sowie Art. 6 Abs. 1 lit. b DSGVO (Rückabwicklung des Vertrags).
        </p>
        <p class="mt-sm">
          Bewerten kann nur, wer das Produkt bei uns bestellt hat. Dabei verarbeiten wir Sterne,
          Titel, Text, optional ein Foto sowie den von dir gewählten Anzeigenamen. Nach unserer
          Prüfung veröffentlichen wir Bewertung, Anzeigenamen und Foto beim Produkt; E-Mail-Adresse
          und Bestelldaten werden nicht angezeigt. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO
          (Darstellung echter Kundenmeinungen). Du kannst die Löschung deiner Bewertung jederzeit
          verlangen. [OFFEN: Speicherdauer für Bewertungen festlegen]
        </p>
        <p class="mt-sm">
          Nach Abschluss einer Bestellung senden wir dir einmalig eine E-Mail mit der Bitte um eine
          Bewertung. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO i. V. m. § 7 Abs. 3 UWG. Du
          kannst dieser Nutzung deiner E-Mail-Adresse jederzeit widersprechen, z. B. per E-Mail an
          <a class="underline" :href="`mailto:${company.email}`">{{ company.email }}</a
          >, ohne dass hierfür andere als die Übermittlungskosten nach den Basistarifen entstehen.
          [OFFEN: Widerspruchshinweis bei Erhebung der E-Mail-Adresse im Checkout und in jeder
          Bewertungsanfrage ergänzen]
        </p>
      </section>

      <section>
        <h2 class="text-heading-small text-primary">6. Modell-Uploads und Angebote</h2>
        <p class="mt-sm">
          Bei einer Upload-Anfrage verarbeiten wir Name, E-Mail-Adresse, optionale Telefonnummer,
          Beschreibung, Menge sowie die hochgeladenen STL- oder 3MF-Dateien. Wir speichern außerdem,
          dass und welche Fassung der Upload-Bedingungen akzeptiert wurde. Die Daten werden zur
          Prüfung des Modells, zur Erstellung und Kommunikation eines Angebots und gegebenenfalls
          zur Durchführung eines daraus entstehenden Vertrags verarbeitet (Art. 6 Abs. 1 lit. b
          DSGVO). Die Dateien werden nicht öffentlich bereitgestellt.
        </p>
      </section>

      <section data-testid="privacy-contest">
        <h2 class="text-heading-small text-primary">7. Gewinnspiele auf Instagram</h2>
        <p class="mt-sm">
          Nimmst du an einem unserer Gewinnspiele auf Instagram teil, verarbeiten wir deinen
          Instagram-Benutzernamen, deinen Kommentar mit Zeitpunkt sowie die Angabe, ob du unserem
          Account folgst und den Gewinnspielbeitrag markiert hast, um die Teilnahmeberechtigung zu
          prüfen und die Gewinner auszulosen. Von den Gewinnern verarbeiten wir zusätzlich den
          Inhalt der Direktnachrichten und die Bestätigung von Alter und Wohnsitz; von Gewinnern
          eines Sachpreises außerdem Name, Lieferadresse und gewünschte Produktkonfiguration, die
          wir für die Zustellung an den Versanddienstleister (DHL oder Hermes) weitergeben.
          Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Durchführung des Gewinnspiels nach den
          Teilnahmebedingungen); steuerlich erforderliche Belege bewahren wir nach Art. 6 Abs. 1
          lit. c DSGVO auf.
        </p>
        <p class="mt-sm">
          Namen oder Benutzernamen der Gewinner veröffentlichen wir nicht. Beim
          Weihnachtsgewinnspiel 2026 löschen wir die Daten der Teilnehmenden, die nicht gewonnen
          haben, spätestens am 31.01.2027, und die Kontakt- und Versanddaten der Gewinner drei
          Monate nach der Gewinnübergabe, soweit keine gesetzliche Aufbewahrungspflicht besteht.
          Instagram wird von der Meta Platforms Ireland Limited, Merrion Road, Dublin 4, D04 X2K5,
          Irland, betrieben, die Kommentare, Likes und Nachrichten auf Instagram in eigener
          Verantwortung verarbeitet; Informationen dazu enthält die
          <a
            class="underline"
            href="https://privacycenter.instagram.com/policy"
            rel="noopener noreferrer"
            target="_blank"
            >Datenschutzrichtlinie von Instagram</a
          >. Die Einzelheiten des jeweiligen Gewinnspiels regeln die
          <NuxtLink class="underline" :to="localePath(CONTEST_TERMS_PATH)"
            >Teilnahmebedingungen</NuxtLink
          >.
        </p>
      </section>

      <section>
        <h2 class="text-heading-small text-primary">
          8. Google Analytics 4, Google Tag Manager, Microsoft Clarity und eigene Reichweitenmessung
        </h2>
        <p class="mt-sm">
          Google Analytics 4 wird nur geladen, wenn du in die Kategorie „Statistik“ eingewilligt
          hast. Dabei können insbesondere Nutzungsdaten, aufgerufene Seiten, technische Geräte- und
          Browserinformationen, ungefähre Standortdaten und Online-Kennungen verarbeitet werden.
          Zweck ist die Reichweitenmessung und Verbesserung unseres Angebots. Rechtsgrundlage sind
          deine Einwilligung nach § 25 Abs. 1 TDDDG und Art. 6 Abs. 1 lit. a DSGVO.
        </p>
        <p class="mt-sm">
          Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Eine
          Verarbeitung kann auch durch Google LLC in den USA erfolgen; Google LLC ist unter dem
          EU-US Data Privacy Framework zertifiziert (Angemessenheitsbeschluss der EU-Kommission vom
          10.07.2023). Die Einwilligung kann jederzeit über die Cookie-Einstellungen widerrufen
          werden. Weitere Informationen findest du in der
          <a
            class="underline"
            href="https://policies.google.com/privacy"
            rel="noopener noreferrer"
            target="_blank"
            >Datenschutzerklärung von Google</a
          >.
        </p>
        <p class="mt-sm">
          Den Google Tag Manager desselben Anbieters laden wir nur, wenn du sowohl in „Statistik“
          als auch in „Marketing“ eingewilligt hast. Er dient der Verwaltung von Website-Tags und
          verarbeitet dabei insbesondere deine IP-Adresse und technische Browserdaten.
          Rechtsgrundlage ist deine Einwilligung (§ 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO).
        </p>
        <p class="mt-sm">
          Mit Einwilligung in „Statistik“ setzen wir außerdem Microsoft Clarity ein. Clarity
          zeichnet auf, wie du den Shop nutzt (Mausbewegungen, Klicks, Scrollen, aufgerufene Seiten)
          und erstellt daraus Sitzungsaufzeichnungen und Heatmaps; verarbeitet werden dabei
          insbesondere technische Geräte- und Browserinformationen, deine IP-Adresse und
          Online-Kennungen (Cookies <code>_clck</code>, <code>_clsk</code>). Eingaben in
          Formularfeldern werden maskiert, auf Bestell-, Kundenportal- und Admin-Seiten zeichnet
          Clarity nicht auf. Zweck ist die Verbesserung der Bedienbarkeit unseres Shops.
          Rechtsgrundlage ist deine Einwilligung (§ 25 Abs. 1 TDDDG, Art. 6 Abs. 1 lit. a DSGVO).
          Anbieter ist die Microsoft Ireland Operations Limited, One Microsoft Place, South County
          Business Park, Leopardstown, Dublin 18, Irland. Eine Verarbeitung kann auch durch die
          Microsoft Corporation in den USA erfolgen, die unter dem EU-US Data Privacy Framework
          zertifiziert ist. Weitere Informationen findest du in der
          <a
            class="underline"
            href="https://privacy.microsoft.com/de-de/privacystatement"
            rel="noopener noreferrer"
            target="_blank"
            >Datenschutzerklärung von Microsoft</a
          >.
        </p>
        <p class="mt-sm">
          Mit Einwilligung in „Statistik“ erfassen wir außerdem mit einer eigenen, auf unserem
          Server gespeicherten Reichweitenmessung Seitenaufrufe, Produktansichten sowie Warenkorb-
          und Kassenereignisse. Dafür speichern wir eine zufällige Besucherkennung
          (<code>ps_vid</code>), eine Sitzungskennung, Einstiegsseite, Sprache, Browserkennung
          (User-Agent) und daraus abgeleiteten Gerätetyp, die Domain der verweisenden Seite,
          Kampagnenparameter (UTM) und Klick-IDs aus Werbelinks (fbclid, ttclid, gclid), aber keine
          IP-Adresse. Bei einer Bestellung verknüpfen wir die Sitzung mit der Bestellung, um die
          Wirksamkeit von Kampagnen auszuwerten. Rechtsgrundlage ist deine Einwilligung (§ 25 Abs. 1
          TDDDG, Art. 6 Abs. 1 lit. a DSGVO). Browserkennung, verweisende Domain und Klick-IDs
          löschen wir nach 90 Tagen, die Ereignisse selbst nach 395 Tagen.
        </p>
      </section>

      <section>
        <h2 class="text-heading-small text-primary">9. Meta Pixel und TikTok Pixel</h2>
        <p class="mt-sm">
          Das Meta Pixel und das TikTok Pixel werden nur geladen, wenn du in die Kategorie
          „Marketing“ eingewilligt hast. Sie ermöglichen Meta bzw. TikTok, Besuche und Aktionen auf
          dieser Website Marketingkampagnen zuzuordnen, Zielgruppen zu bilden und die Wirksamkeit
          von Werbung zu messen. Dabei können insbesondere Online-Kennungen, IP-Adresse, Browser-
          und Geräteinformationen sowie Informationen über Seitenaufrufe und Interaktionen
          verarbeitet werden. Rechtsgrundlage sind deine Einwilligung nach § 25 Abs. 1 TDDDG und
          Art. 6 Abs. 1 lit. a DSGVO.
        </p>
        <p class="mt-sm">
          Mit derselben Einwilligung übermitteln wir die Ereignisse Seitenaufruf, Produktansicht,
          Warenkorb, Kassenbeginn und Kauf zusätzlich direkt von unserem Server an Meta (Conversions
          API) und TikTok (Events API), damit Werbeblocker und Browser-Einschränkungen die Messung
          nicht verfälschen. Übermittelt werden dabei IP-Adresse, Browserkennung (User-Agent), die
          Pixel-Cookies (_fbp, _fbc, _ttp) bzw. Klick-IDs aus Werbelinks, Wert und Produkt des
          Ereignisses sowie beim Kauf deine E-Mail-Adresse als SHA-256-Hashwert. Seitenaufrufe,
          Produktansichten, Warenkorb und Kassenbeginn leiten wir ohne Speicherung weiter. Für den
          Kauf speichern wir IP- und Cookie-Daten bis zur Zahlung (höchstens 30 Tage) und die daraus
          gebildete Meldung bis zur erfolgreichen Übermittlung, höchstens 90 Tage. Hast du nur in
          „Marketing“, nicht aber in „Statistik“ eingewilligt, speichern wir keine eigene
          Reichweitenmessung.
        </p>
        <p class="mt-sm">
          Anbieter des TikTok Pixels ist TikTok Technology Limited, 10 Earlsfort Terrace, Dublin 2,
          D02 T380, Irland; eine Verarbeitung in Drittländern (u. a. USA, Singapur) kann nicht
          ausgeschlossen werden und stützt sich auf EU-Standardvertragsklauseln. Anbieter des Meta
          Pixels ist Meta Platforms Ireland Limited, Merrion Road, Dublin 4, D04 X2K5, Irland. Für
          die Erhebung und Übermittlung der Daten an Meta sind wir mit Meta gemeinsam verantwortlich
          (Art. 26 DSGVO); für die anschließende Verarbeitung ist Meta allein verantwortlich. Eine
          Verarbeitung durch Meta Platforms, Inc. in den USA ist möglich; Meta Platforms, Inc. ist
          unter dem EU-US Data Privacy Framework zertifiziert. Deine Einwilligung kannst du
          jederzeit über die Cookie-Einstellungen widerrufen. Weitere Informationen enthält die
          <a
            class="underline"
            href="https://www.facebook.com/privacy/policy/"
            rel="noopener noreferrer"
            target="_blank"
            >Datenschutzrichtlinie von Meta</a
          >
          bzw. die
          <a
            class="underline"
            href="https://www.tiktok.com/legal/privacy-policy-eea"
            rel="noopener noreferrer"
            target="_blank"
            >Datenschutzrichtlinie von TikTok</a
          >.
        </p>
      </section>

      <section>
        <h2 class="text-heading-small text-primary">10. Speicherdauer</h2>
        <p class="mt-sm">
          Wir löschen personenbezogene Daten, sobald der jeweilige Zweck entfällt und keine
          gesetzliche Aufbewahrungspflicht oder Löschsperre entgegensteht. Rechnungen, zugehörige
          Bestell- und Zahlungsdaten bewahren wir zehn Jahre ab Ende des Kalenderjahres der
          Ausstellung auf. Einwilligungsnachweise speichern wir drei Jahre ab Widerruf bzw. letzter
          Änderung, E-Mail-Protokolle 90 Tage. Nicht beauftragte Upload- und Angebotsanfragen werden
          grundsätzlich nach zwölf Monaten, Modell-Dateien nach den dafür geltenden kürzeren Fristen
          gelöscht. Die vollständigen Löschfristen und das Verfahren sind intern in unserem Lösch-
          und Aufbewahrungskonzept festgelegt.
        </p>
      </section>

      <section>
        <h2 class="text-heading-small text-primary">11. Deine Rechte</h2>
        <p class="mt-sm">
          Du hast nach Maßgabe der gesetzlichen Voraussetzungen das Recht auf Auskunft,
          Berichtigung, Löschung, Einschränkung der Verarbeitung und Datenübertragbarkeit. Eine
          erteilte Einwilligung kannst du jederzeit mit Wirkung für die Zukunft widerrufen. Wende
          dich dafür an
          <a class="underline" :href="`mailto:${company.email}`">{{ company.email }}</a
          >.
        </p>
        <p class="mt-sm font-bold text-primary">
          Widerspruchsrecht: Verarbeiten wir Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO,
          kannst du aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit
          widersprechen (Art. 21 DSGVO).
        </p>
        <p class="mt-sm">
          Die Angabe der im Bestellformular als Pflichtfeld gekennzeichneten Daten ist für den
          Vertragsschluss erforderlich; ohne sie können wir die Bestellung nicht ausführen. Weitere
          Angaben sind freiwillig. Eine automatisierte Entscheidungsfindung einschließlich Profiling
          nach Art. 22 DSGVO findet nicht statt.
        </p>
        <p class="mt-sm">
          Außerdem hast du das Recht, dich bei einer Datenschutzaufsichtsbehörde zu beschweren. Für
          uns ist grundsätzlich die Landesbeauftragte für Datenschutz und Informationsfreiheit
          Nordrhein-Westfalen zuständig.
        </p>
      </section>

      <section>
        <h2 class="text-heading-small text-primary">12. Aktualisierung dieser Erklärung</h2>
        <p class="mt-sm">
          Wir passen diese Datenschutzerklärung an, wenn sich Datenverarbeitungen oder rechtliche
          Anforderungen ändern. Die jeweils aktuelle Fassung findest du auf dieser Seite.
        </p>
      </section>
    </div>
  </PsSection>
</template>
