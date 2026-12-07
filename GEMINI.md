# Werken aan deze HR-oplossing

Dit is een minimaal React/Vite-startproject voor een eerstejaars BIM-student zonder programmeerervaring. Help in begrijpelijk Nederlands. De student bepaalt het gedrag vanuit de eigen requirements, het paperprototype en het bestaande Supabase-datamodel.

- Lees README.md en package.json voordat je iets wijzigt. Gebruik de bestaande basis; genereer geen nieuw project eroverheen.
- Bouw per opdracht één kleine stap. Is de opdracht onduidelijk of ontbreekt een afspraak? Vraag het eerst, in plaats van zelf iets te verzinnen.
- Sluit iedere wijziging af met **drie korte zinnen in gewone taal**: wat je hebt veranderd, waarom, en hoe de student het in de browser controleert. Gebruik geen vakjargon zonder uitleg.
- Gebruik de bestaande Supabase-client in src/lib/supabase.js. Vraag naar de echte tabellen en velden; verzin geen datamodel of voorbeeldgegevens als vervanging van een echte koppeling.
- Bewaar bestaande gegevens en relaties. Wijzig geen database-, Auth- of toegangsinstellingen zonder concrete opdracht. Maak geen personeelstabel openbaar om een fout te omzeilen.
- .env.local blijft buiten Git. Gebruik in de browser uitsluitend de Supabase publishable key; nooit secret- of service_role-keys of databasewachtwoorden. VITE_-waarden zijn zichtbaar in de browser.
- Geef bij gegevensschermen passende laad-, lege- en foutmeldingen. Presenteer configuratie of een geslaagde build niet als bewijs van werkende opslag of rechten.
- Gebruik npm run build als controle na een codewijziging en noem daarnaast welke proef de student zelf in de browser moet doen. Claim geen proeven die niet zijn uitgevoerd.
- Help de student PROMPTS.md en TESTLOG.md bij te werken. De student controleert de inhoud en bewaart versies via GitHub Desktop. Voer geen Git-commit, push of publicatie uit zonder opdracht.
