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

1. Vérifiez que l'URL et la clé publique du bon projet Supabase dans `config.js` correspondent à votre projet. Ne mettez jamais la clé `service_role` dans ce dépôt.
2. Dans le tableau de bord Supabase, ouvrez **Authentication > Users > Add user**. Créez votre compte avec l'adresse et le mot de passe que vous utiliserez sur le site, puis confirmez l'utilisateur.
3. Ouvrez **SQL Editor** dans Supabase et exécutez le contenu des fichiers `supabase/migrations/` dans l'ordre chronologique : `20261220094900_create_applications.sql`, `20261220110000_staff_recruitments.sql`, puis `20261220120000_support_feedback_status.sql`.
4. Après avoir créé l'utilisateur, ouvrez `supabase/add-admin.example.sql`. Vérifiez que l'adresse dans le script est exactement celle de votre utilisateur Supabase, puis exécutez le script dans **SQL Editor**. Cela attribue le rôle Administrateur; le script ne crée pas de compte ni de mot de passe.
5. Pour ajouter les autres membres, créez d'abord leur utilisateur dans **Authentication > Users**, puis utilisez `supabase/add-staff-role.example.sql` avec la même adresse et le rôle voulu. Un utilisateur n'a qu'un rôle Staff à la fois.
6. Connectez-vous dans [l'espace Staff](admin.html) avec l'adresse et le mot de passe Supabase créés à l'étape 2 — pas avec les identifiants Roblox ou GitHub. Seuls Direction, Superviseur et Administrateur peuvent gérer le site.

Il n'existe pas de compte ou de mot de passe Staff par défaut. Si l'authentification réussit mais que l'accès Staff est refusé, vérifiez que le script `add-admin.example.sql` a été exécuté dans le même projet Supabase que l'URL de `config.js`, et que son adresse correspond exactement à celle de l'utilisateur Auth. Ce message signifie que le mot de passe est bon mais que le rôle Administrateur n'est pas reconnu pour ce projet.

Les règles RLS empêchent l'accès public aux candidatures, autorisent l'envoi uniquement pour un poste encore ouvert, et réservent leur consultation et leur suivi aux responsables autorisés. Le formulaire de candidature ne demande pas de mot de passe.

## Logos

Les logos SVG téléchargeables sont disponibles sur [la page des logos](logos.html) et dans `assets/logos/`. Ils incluent le studio et les 11 rôles Staff. Pour les régénérer après modification du générateur, exécutez `python scripts/generate_logos.py`.

Le jeu Roblox de Kairox Studio est [Site-28 SCP RP FR](https://www.roblox.com/fr/games/81229478262461/Site-28-SCP-RP-FR).
