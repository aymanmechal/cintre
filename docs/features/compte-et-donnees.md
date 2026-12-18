# Compte, synchro et sauvegarde

Dossiers : `auth`, `sync`, `backup`.

| Route          | Page                      | V1             |
| -------------- | ------------------------- | -------------- |
| `/compte`      | `AccountPage`             | oui            |
| `/sauvegarde`  | `BackupPage`              | non (`Backup`) |
| `/mes-donnees` | `DataStatusPage` (`sync`) | oui            |

## Ce que ça fait

- Compte (`auth`) : inscription par e-mail, mot de passe et pseudo (`user_metadata.nickname`), connexion, déconnexion (`signOut` en portée locale). Si Supabase demande de confirmer l'e-mail, l'app demande de cliquer sur le lien reçu par e-mail.
- Sans Supabase configuré, `isAuthAvailable()` est faux : pas d'écran de bienvenue, pas de synchro, l'app reste locale.
- Avec Supabase, `AuthGate` bloque l'app tant qu'on n'est pas connecté (sauf `/partage/:id`).
- Synchro (`sync`) : voir `docs/architecture/synchro.md`. La page Mon compte montre l'état de la synchro et les « Données mises de côté » avec le bouton Récupérer.
- État de mes données (`sync`, lien dans Moi) : lecture seule. Montre ce qu'il y a sur l'appareil (pièces « Je l'ai », envies, archives, corbeilles, tenues, jours notés, photos), l'état de la synchro (dernière synchro réussie depuis l'ouverture de l'app, changements de `cintre.sync` pas encore envoyés), les copies mises de côté et la corbeille. Avec `navigator.storage` : place utilisée, stockage persistant ou non, et un bouton qui demande au navigateur de ne pas effacer les données (`persist()`).
- Sauvegarde (`backup`, masquée) : export et import d'un fichier JSON avec les photos (`cintre-sauvegarde-AAAA-MM-JJ.json`). Version 2, la version 1 reste lisible. Le budget, la valise, le lieu météo et le thème n'y sont pas.

## À savoir

- Cycle `auth` ↔ `sync` (voir `docs/architecture/vue-ensemble.md`).
- `sync` réutilise le format de `backup` pour le cloud.
- L'import de sauvegarde est masqué en V1 : il ne sert pas à restaurer des données sans changer `V1_FEATURES` (voir `docs/runbooks/restaurer-donnees.md`).
