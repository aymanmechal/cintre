-- Lot 5 : copie le bloc user_data de chaque compte dans ses lignes
-- (pieces, outfits, worn_entries, user_settings). À lancer une fois, avec la connexion postgres,
-- après la migration 20261217210000_synchro_v2.sql et avant de publier l'app v2.
-- Rejouable : un compte déjà migré est sauté (résultat null). Ne modifie pas user_data.
-- Mode d'emploi et vérifications : docs/runbooks/migrer-synchro-v2.md.

select user_id, public.migrate_user_data(user_id) as resultat
from public.user_data
order by user_id;
