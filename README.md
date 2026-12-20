# Kairox Studio

Site vitrine responsive en français pour Kairox Studio et ses expériences Roblox.

## Aperçu local

Ouvrez `index.html` dans un navigateur. Le site utilise uniquement HTML, CSS et JavaScript, sans étape de compilation.

## Personnalisation

Les liens Roblox pointent vers l'expérience [Site-28 SCP RP FR](https://www.roblox.com/fr/games/81229478262461/Site-28-SCP-RP-FR). Les styles se trouvent dans `styles.css`.

## Musique

Ajoutez une URL audio dans `musicUrl` dans `config.js`. Le lecteur attend un clic et ne lance pas la musique automatiquement. Utilisez uniquement un fichier que vous avez le droit de diffuser.

## Navigation et pages

L'accueil tient sur un seul écran d'ordinateur. La navigation comprend Accueil, Communauté (Joueurs et Recrutements), Aide (Statut du Serveur, Avis & Bugs et Support) et Boutique. Les formulaires d'avis, de signalement de bug et de support sont enregistrés dans Supabase. Les demandes de débannissement peuvent être attribuées à un administrateur depuis l'espace Staff. Les joueurs peuvent seulement postuler aux recrutements actuellement ouverts; leur ouverture et fermeture sont réservées à la Direction, aux Superviseurs et aux Administrateurs.

1. Vérifiez que le dépôt GitHub `kairox-studio` est relié au bon projet Supabase et que l'URL et la clé publique du projet dans `config.js` sont correctes. Ne mettez jamais de clé `service_role` dans ce dépôt.
2. Appliquez les migrations dans `supabase/migrations/` dans l'ordre (`supabase link`, puis `supabase db push` avec la CLI, ou l'intégration Supabase GitHub). Cela comprend `20261220120000_support_feedback_status.sql`.
3. Dans Supabase Auth, désactivez les inscriptions publiques et créez manuellement un compte pour chaque membre Staff.
4. Pour accorder le rôle Administrateur au premier responsable, remplacez `admin@example.com` dans `supabase/add-admin.example.sql` par son adresse puis exécutez le script dans l'éditeur SQL Supabase.
5. Pour ajouter les autres membres Staff, remplacez l'adresse et le rôle dans `supabase/add-staff-role.example.sql`, puis exécutez-le. Un utilisateur n'a qu'un rôle Staff à la fois.
6. La Direction, les Superviseurs et les Administrateurs peuvent se connecter dans [l'espace Staff](admin.html), ouvrir/fermer les postes, mettre à jour le statut et gérer les candidatures, avis, bugs et demandes de support.

Les règles RLS empêchent l'accès public aux candidatures, autorisent l'envoi uniquement pour un poste encore ouvert, et réservent leur consultation et leur suivi aux responsables autorisés. Le formulaire de candidature ne demande pas de mot de passe.

## Logos

Les logos SVG téléchargeables sont disponibles sur [la page des logos](logos.html) et dans `assets/logos/`. Ils incluent le studio et les 11 rôles Staff. Pour les régénérer après modification du générateur, exécutez `python scripts/generate_logos.py`.

Le jeu Roblox de Kairox Studio est [Site-28 SCP RP FR](https://www.roblox.com/fr/games/81229478262461/Site-28-SCP-RP-FR).
