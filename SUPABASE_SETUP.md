# Guide de connexion Supabase — Bois Premium

Suivez ces 4 étapes simples dans votre navigateur pour relier votre boutique à votre compte Supabase :

## 1. Créer un projet sur Supabase
1. Connectez-vous sur **https://supabase.com/dashboard**.
2. Cliquez sur **New project**, nommez-le `bois-premium`, choisissez la région Europe (ex. *West EU — Paris* ou *Frankfurt*) et définissez un mot de passe de base de données.

## 2. Créer les tables et règles de sécurité (RLS)
1. Dans le menu gauche de votre projet Supabase, ouvrez **SQL Editor** -> **New query**.
2. Copiez tout le contenu du fichier `supabase/migrations/001_initial_schema.sql` et cliquez sur **Run**.

## 3. Connecter l'application (.env.local)
1. Dans Supabase, allez dans **Project Settings** (icône engrenage) -> **API** (ou **Data API**).
2. Copiez :
   - **Project URL**
   - **anon / public key** *(uniquement la clé publique, jamais `service_role`)*
3. Créez un fichier `.env.local` à la racine du projet `Bois` (à partir de `.env.example`) :
```env
VITE_PUBLIC_SUPABASE_URL=https://votre-projet.supabase.co
VITE_PUBLIC_SUPABASE_ANON_KEY=votre-cle-anon-publique
```
4. Redémarrez le serveur (`npm.cmd run dev`).

## 4. Créer votre compte Administrateur
1. Dans Supabase -> **Authentication** -> **Users** -> **Add user** -> **Create new user** (entrez votre email et mot de passe admin).
2. Copiez l'`User UID` créé, puis dans **SQL Editor**, exécutez :
```sql
insert into public.user_roles (user_id, role)
values ('COLLEZ-ICI-VOTRE-USER-UID', 'admin');
```
3. Connectez-vous sur `/admin/login` dans votre boutique ! Vous pourrez alors cliquer sur **Importer le catalogue initial (9 produits)** ou importer n'importe quel fichier Excel/CSV.
