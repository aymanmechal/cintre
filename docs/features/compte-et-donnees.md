# Compte, synchro et sauvegarde

Dossiers : `auth`, `sync`, `backup`.

| Route         | Page          | V1             |
| ------------- | ------------- | -------------- |
| `/compte`     | `AccountPage` | oui            |
| `/sauvegarde` | `BackupPage`  | non (`Backup`) |

## Ce que ça fait

- Compte (`auth`) : inscription par e-mail, mot de passe et pseudo (`user_metadata.nickname`), connexion, déconnexion (`signOut` en portée locale). Si Supabase demande de confirmer l'e-mail, l'app demande de cliquer sur le lien reçu par e-mail.
- Sans Supabase configuré, `isAuthAvailable()` est faux : pas d'écran de bienvenue, pas de synchro, l'app reste locale.
- Avec Supabase, `AuthGate` bloque l'app tant qu'on n'est pas connecté (sauf `/partage/:id`).
- Synchro (`sync`) : voir `docs/architecture/synchro.md`. La page Mon compte montre l'état de la synchro et les « Données mises de côté » avec le bouton Récupérer.
- Sauvegarde (`backup`, masquée) : export et import d'un fichier JSON avec les photos (`cintre-sauvegarde-AAAA-MM-JJ.json`). Version 2, la version 1 reste lisible. Le budget, la valise, le lieu météo et le thème n'y sont pas.

## À savoir

- Cycle `auth` ↔ `sync` (voir `docs/architecture/vue-ensemble.md`).
- `sync` réutilise le format de `backup` pour le cloud.
- L'import de sauvegarde est masqué en V1 : il ne sert pas à restaurer des données sans changer `V1_FEATURES` (voir `docs/runbooks/restaurer-donnees.md`).
