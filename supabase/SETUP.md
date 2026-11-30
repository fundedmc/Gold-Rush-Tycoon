# Supabase-Konto und Cloud-Spielstände einrichten

Die Website und die Android-App können denselben Supabase-Account verwenden. Das Spiel bleibt auch ohne Supabase als lokales Gastspiel spielbar. Echte Registrierung, Google-Anmeldung und Cloud-Synchronisierung werden erst aktiv, wenn du dein eigenes Supabase-Projekt einträgst.

## 1. Supabase-Projekt erstellen

1. Öffne https://supabase.com/ und erstelle ein kostenloses Projekt.
2. Notiere dir das Datenbankpasswort sicher. Es wird nicht in die App eingetragen.
3. Öffne **Project Settings → API**.
4. Kopiere **Project URL** und den öffentlichen **anon / publishable key**.
5. Trage beide Werte in `website/shared/config.js` ein:

```js
window.TYCOON_CONFIG = {
  SUPABASE_URL: 'https://DEIN-PROJEKT.supabase.co',
  SUPABASE_ANON_KEY: 'DEIN_PUBLIC_ANON_KEY'
};
```

Nur den öffentlichen anon/publishable key verwenden. Niemals den `service_role`-Key, das Datenbankpasswort oder andere Geheimnisse in Website, APK oder GitHub eintragen.

## 2. Datenbanktabellen und Zugriffsschutz erstellen

1. Öffne im Supabase-Projekt **SQL Editor**.
2. Öffne die Datei `supabase/schema.sql` aus diesem Repository.
3. Führe den vollständigen SQL-Inhalt aus.
4. Kontrolliere unter **Table Editor**, dass `profiles` und `game_saves` existieren.

Die Tabellen verwenden Row Level Security. Ein angemeldeter Benutzer kann ausschließlich das eigene Profil und den eigenen Spielstand lesen oder bearbeiten. Der Browser erhält keinen Service-Role-Zugang.

## 3. E-Mail-Registrierung aktivieren

1. Öffne **Authentication → Providers → Email**.
2. Aktiviere Email Provider.
3. Für Tests kannst du E-Mail-Bestätigung vorübergehend deaktivieren. Für den öffentlichen Betrieb solltest du E-Mail-Bestätigung aktivieren und SMTP konfigurieren.
4. Unter **Authentication → URL Configuration** setze die Site URL auf:

`https://fundedmc.github.io/Gold-Rush-Tycoon/`

Füge unter Redirect URLs außerdem hinzu:

`https://fundedmc.github.io/Gold-Rush-Tycoon/`

und

`goldrushtycoon://auth-callback`

Falls du eine eigene Domain nutzt, füge auch diese Website-Adresse hinzu.

## 4. Google-Anmeldung konfigurieren

Google Login benötigt eigene OAuth-Zugangsdaten. Das ist eine einmalige Einrichtung in Google Cloud:

1. Öffne https://console.cloud.google.com/ und erstelle ein Projekt.
2. Richte den OAuth Consent Screen ein.
3. Erstelle unter **APIs & Services → Credentials** eine OAuth Client ID vom Typ **Web application**.
4. Als Authorized JavaScript origin trägst du ein:

`https://fundedmc.github.io`

5. Als Authorized redirect URI verwendest du exakt die Callback-URL, die Supabase unter **Authentication → Providers → Google** anzeigt. Sie sieht ungefähr so aus:

`https://DEIN-PROJEKT.supabase.co/auth/v1/callback`

6. Kopiere Client ID und Client Secret in den Google-Provider bei Supabase und aktiviere den Provider.

Die Google Client ID und das Client Secret gehören in die Google/Supabase-Konfiguration, nicht in `config.js`. Nur Supabase URL und öffentlicher anon/publishable key kommen in die Website.

## 5. Android- und Website-Version aktualisieren

1. Committe `website/shared/config.js` und die SQL-Datei in GitHub.
2. Push auf `main` veröffentlicht die Website und baut die Android-App neu.
3. Die Android-App enthält dieselbe `website/`-Quelle. Sie nutzt für Google OAuth den Systembrowser und kehrt über `goldrushtycoon://auth-callback` in die App zurück.
4. Installiere die neue APK, nachdem der GitHub-Workflow erfolgreich war.

## 6. Wichtige Hinweise

- Ohne Supabase-Konfiguration funktionieren Spiel und lokale Speicherung, aber nicht echte Konten oder geräteübergreifende Cloud-Saves.
- Für Google OAuth muss die Android-App die registrierte Redirect-URL `goldrushtycoon://auth-callback` im Supabase-Projekt erlauben.
- Cloud-Saves enthalten den Spielstand als JSON. Die RLS-Regeln verhindern, dass ein normal angemeldeter Spieler die Saves anderer Nutzer über die öffentliche API lesen oder ändern kann.
- Ein clientseitiges Idle-Spiel kann von technisch versierten Nutzern manipuliert werden. Diese Architektur speichert Konten und Spielstände sicher pro Benutzer, ist aber keine manipulationssichere Echtgeld- oder Wettbewerbsplattform. Für Echtgeld, bezahlte Gegenstände oder eine faire globale Rangliste wäre zusätzliche serverseitige Validierung nötig.
- Bitte aktiviere Supabase E-Mail-Bestätigung und richte einen eigenen SMTP-Anbieter ein, bevor du die Registrierung breit veröffentlichst.
