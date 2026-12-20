# Kairox Studio

Site vitrine responsive en français pour Kairox Studio et ses expériences Roblox.

## Aperçu local

Ouvrez `index.html` dans un navigateur. Le site utilise uniquement HTML, CSS et JavaScript, sans étape de compilation.

## Personnalisation

Les liens Roblox pointent actuellement vers la page d'accueil de Roblox. Remplacez-les par le lien de votre expérience ou de votre groupe quand il sera disponible. Les styles se trouvent dans `styles.css`.

## Musique

Ajoutez une URL audio dans `musicUrl` dans `config.js`. Le lecteur attend un clic et ne lance pas la musique automatiquement. Utilisez uniquement un fichier que vous avez le droit de diffuser.

## Pages de la communauté et espace Staff

Le site comporte maintenant des pages distinctes pour l'accueil, la communauté, l'équipe Staff, les postes ouverts et le dépôt des candidatures. Les visiteurs ne peuvent postuler qu'à un poste actuellement ouvert. La création et la fermeture d'un recrutement sont vérifiées par Supabase : elles sont réservées à la Direction, aux Superviseurs et aux Administrateurs.

1. Vérifiez que le dépôt GitHub `kairox-studio` est relié au bon projet Supabase et que l'URL et la clé publique du projet dans `config.js` sont correctes. Ne mettez jamais de clé `service_role` dans ce dépôt.
2. Appliquez les migrations dans `supabase/migrations/` dans l'ordre (`supabase link`, puis `supabase db push` avec la CLI, ou l'intégration Supabase GitHub).
3. Dans Supabase Auth, désactivez les inscriptions publiques et créez manuellement un compte pour chaque membre Staff.
4. Pour accorder le rôle Administrateur au premier responsable, remplacez `admin@example.com` dans `supabase/add-admin.example.sql` par son adresse puis exécutez le script dans l'éditeur SQL Supabase.
5. Pour ajouter les autres membres Staff, remplacez l'adresse et le rôle dans `supabase/add-staff-role.example.sql`, puis exécutez-le. Un utilisateur n'a qu'un rôle Staff à la fois.
6. La Direction, les Superviseurs et les Administrateurs peuvent se connecter dans [l'espace Staff](admin.html), ouvrir/fermer les postes et traiter les candidatures. Les autres rôles Staff ne peuvent pas accéder à cette gestion.

Les règles RLS empêchent l'accès public aux candidatures, autorisent l'envoi uniquement pour un poste encore ouvert, et réservent leur consultation et leur suivi aux responsables autorisés. Le formulaire de candidature ne demande pas de mot de passe.
