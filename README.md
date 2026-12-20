# Kairox Studio

Site vitrine responsive en français pour Kairox Studio et ses expériences Roblox.

## Aperçu local

Ouvrez `index.html` dans un navigateur. Le site utilise uniquement HTML, CSS et JavaScript, sans étape de compilation.

## Personnalisation

Les liens Roblox pointent actuellement vers la page d'accueil de Roblox. Remplacez-les par le lien de votre expérience ou de votre groupe quand il sera disponible. Les styles se trouvent dans `styles.css`.

## Musique

Ajoutez une URL audio dans `musicUrl` dans `config.js`. Le lecteur attend un clic et ne lance pas la musique automatiquement. Utilisez uniquement un fichier que vous avez le droit de diffuser.

## Recrutement et espace admin

Le formulaire et l'espace admin utilisent Supabase, mais restent désactivés tant qu'aucun projet n'est configuré.

1. Créez un projet Supabase, puis vérifiez que le dépôt GitHub `kairox-studio` est relié à ce projet.
2. Appliquez la migration `supabase/migrations/20261220094900_create_applications.sql` avec l'intégration Supabase ou la CLI (`supabase link`, puis `supabase db push`).
3. Copiez l'URL du projet et sa clé publique `anon`/`publishable` dans `config.js`. Cette clé est destinée au navigateur; ne mettez jamais la clé `service_role` dans ce dépôt.
4. Dans Supabase Auth, désactivez les inscriptions publiques et créez manuellement les comptes admin autorisés.
5. Dans `supabase/add-admin.example.sql`, remplacez `admin@example.com` par l'adresse du compte admin et exécutez ce script dans l'éditeur SQL pour lui donner accès aux candidatures.

Les politiques RLS du script permettent à tout visiteur d'envoyer une candidature, mais réservent la lecture et la modification des candidatures aux utilisateurs listés dans `admin_users`. Le formulaire ne demande pas de mot de passe.
