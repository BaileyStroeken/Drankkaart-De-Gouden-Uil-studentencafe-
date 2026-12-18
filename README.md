# De Gouden Uil

## Admin: evenementvoorstellen beheren

**Admin-e-mailadres:** `bailey.stroeken@gmail.com`  
**Beheerderswachtwoord:** stel dit zelf in bij het eerste gebruik via **Adminbeheer**; het staat bewust niet in dit bestand.

1. Serveer de projectmap via `localhost` of HTTPS (bijvoorbeeld met VS Code Live Server) en open de site in dezelfde browser waarin de evenementvoorstellen worden verzameld.
2. Maak een account aan of log in met `bailey.stroeken@gmail.com`. Alleen dat ingelogde account ziet **Adminbeheer**.
3. Stel bij het eerste gebruik via **Adminbeheer** een eigen beheerderswachtwoord van minimaal 12 tekens in. Er is bewust geen wachtwoord in de broncode of README opgeslagen.
4. Kies later opnieuw **Adminbeheer** en log in met het e-mailadres van de beheerder en het lokaal ingestelde wachtwoord.
5. Keur voorstellen goed of wijs ze af met een verplichte reden, of verwijder ze. Goedgekeurde voorstellen verschijnen in de kalender en de lijst met aankomende evenementen.
6. Kies **Admin uitloggen** om de adminsessie te beëindigen.
7. Pas in hetzelfde beheerscherm de beschikbaarheid van dranken en snacks aan.

Het wachtwoord wordt met een salt gehasht en alleen in de lokale browseropslag bewaard. Ben je het kwijt, wis dan de `studentencafe-admin-password`-vermelding in de lokale opslag van deze browser om een nieuw wachtwoord in te stellen.

## Important limitations

Dit project is een statische front-enddemo. Evenementvoorstellen, goedkeuringen, accountprofielen en instellingen worden alleen in de huidige browser bewaard en niet met het café of andere bezoekers gedeeld. Het adminscherm is geen veilige toegangsbeveiliging: browseropslag en front-endcode kunnen door de browsergebruiker worden aangepast. Gebruik dit niet voor echte inzendingen of persoonsgegevens. Voor productie is een server/API nodig met geauthenticeerde adminrollen, gedeelde opslag, wachtwoordherstel en servergecontroleerde tweestapsverificatie.

De profielzichtbaarheid en meldingsvoorkeuren zijn alleen demo-instellingen. Er wordt geen profiel gepubliceerd, er worden geen e-mails verstuurd en 2FA is zonder server bewust niet beschikbaar.

De agenda bevat voorbeeldactiviteiten voor de komende zes maanden. Bevestigde bestellingen worden samengevoegd op één open rekening en alleen lokaal bijgehouden. Na betaling aan de bar kun je de rekening lokaal als betaald markeren; er wordt geen betaling verwerkt. De Wi-Fi QR-code wordt in de accounttab gemaakt nadat je de echte netwerkgegevens invult. Die gegevens worden niet bewaard; de QR-generator wordt vanaf cdnjs geladen. De footerlinks verwijzen voorlopig naar de algemene Instagram- en Facebook-sites, niet naar een bevestigd caféprofiel.
