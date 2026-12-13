# Contribuer à WhatsApp Service

Merci de votre intérêt pour le projet ! Toutes les contributions sont bienvenues : signalement de bug, idée, documentation, traduction, code.

En participant, vous acceptez de respecter le [code de conduite](CODE_OF_CONDUCT.md).

## Avant de commencer

- **Une faille de sécurité ?** Ne la publiez pas dans une issue : suivez la [politique de sécurité](SECURITY.md).
- **Un bug ?** Cherchez d'abord dans les [issues existantes](https://github.com/Mrjojono/WhatsApp-Service/issues), puis ouvrez-en une avec le modèle « Signaler un bug ».
- **Une nouvelle fonctionnalité ?** Ouvrez d'abord une issue « Proposer une fonctionnalité » pour en discuter. Cela évite de travailler sur une PR qui ne serait pas acceptée.
- **Une petite correction** (faute de frappe, documentation) : ouvrez directement une pull request.

### Ce que le projet n'accepte pas

Le service s'appuie sur [Baileys](https://github.com/WhiskeySockets/Baileys), une bibliothèque WhatsApp non officielle. Les contributions qui servent à **contourner les protections de WhatsApp** ne seront pas acceptées : envoi de masse non sollicité, contournement des limites anti-spam, rotation de numéros pour éviter les bannissements, collecte de numéros…

## Installer le projet

Prérequis : Node.js ≥ 22 et Docker.

```bash
git clone https://github.com/<votre-compte>/WhatsApp-Service.git
cd WhatsApp-Service
cp .env.example .env
npm install && npm --prefix frontend install
npm run docker:up        # PostgreSQL + Redis
npm run db:deploy        # migrations
```

Puis, dans deux terminaux :

```bash
npm run dev                       # API sur http://localhost:3000
npm --prefix frontend run dev     # dashboard sur http://localhost:5173
```

Connectez-vous au dashboard avec la valeur de `ADMIN_KEY` de votre `.env`.

## Proposer une modification

1. Forkez le dépôt et créez une branche depuis `main` : `git switch -c correction-envoi-media`.
2. Faites vos changements, avec des tests (voir plus bas).
3. Vérifiez que tout passe : `npm run typecheck && npm test`.
4. Ouvrez une pull request vers `main` et remplissez le modèle.

La CI lance le typecheck, les tests et les builds. Une PR doit être verte et relue avant d'être fusionnée.

### Messages de commit

Écrivez une première ligne courte qui dit **ce qui change**, en français, au présent. Ajoutez si besoin un paragraphe qui explique **pourquoi**.

```
Webhooks : renvoi manuel d'une livraison échouée

Une livraison en échec après toutes les tentatives ne pouvait plus être
renvoyée : on ajoute POST /api/v1/webhooks/deliveries/:id/redeliver.
```

Une PR = un sujet. Séparez une refonte et une correction de bug dans deux PR.

## Règles de code

### Style

- TypeScript strict, modules ES.
- Formatage [Prettier](https://prettier.io) selon `.prettierrc.json` : sans point-virgule et 140 caractères par ligne pour le TypeScript, 4 espaces pour les fichiers Svelte. Avant de commiter : `npx prettier --write <fichiers modifiés>`.
- Commentaires et messages d'erreur en français.
- Pas de code dupliqué : les fonctions communes vont dans `src/common/` (sans dépendance) ou `src/infra/` (base, files, logs).

### Architecture du backend

Chaque module de `src/modules/` est découpé en couches, une par fichier :

| Fichier | Rôle |
|---|---|
| `x.routes.ts` | déclare les routes et leur schéma |
| `x.schemas.ts` | schémas zod des requêtes |
| `x.controller.ts` | lit la requête, appelle le service, fixe le code HTTP |
| `x.service.ts` | règles métier, sans Fastify ni accès direct à la base |
| `x.repository.ts` | **seul** accès à la base, via Prisma |
| `x.mapper.ts` | transforme une ligne en objet de l'API |

Le test `test/unit/architecture.test.ts` fait respecter ces règles :

- aucune requête SQL brute (`$queryRaw`, `$executeRaw`) ;
- Prisma n'est importé que par les repositories ;
- les contrôleurs et les routes n'accèdent jamais aux repositories ;
- aucun fichier ne dépasse 250 lignes.

Les réponses de l'API gardent toujours la même forme : `{ success, data, meta }` ou `{ success: false, error: { code, message, requestId } }`.

### Base de données

Pour modifier le schéma, éditez `prisma/schema.prisma`, puis créez une migration :

```bash
npm run db:migrate -- --name description_courte
```

Commitez le dossier de migration généré. Une migration ne doit jamais perdre de données existantes : ajoutez une étape de reprise des données si nécessaire.

### Dashboard

Chaque écran a son dossier dans `frontend/src/lib/features/<écran>/` : la logique dans `x.svelte.ts`, chaque composant dans `Composant.svelte` avec ses styles dans `Composant.css`. Les pages de `frontend/src/routes/` restent minces. Vérifiez les deux thèmes, clair et sombre.

## Tests

```bash
npm test              # unitaires + intégration
npm run test:watch    # en continu pendant le développement
npm run typecheck     # backend + dashboard
```

Les tests d'intégration utilisent une vraie base PostgreSQL (`whatsapp_test`, créée et migrée automatiquement) et Redis (base 15). WhatsApp n'est jamais contacté : l'envoi est simulé (`mockWhatsApp()` dans `test/integration/helpers.ts`).

Toute correction de bug arrive avec un test qui échouait avant la correction. Toute nouvelle route arrive avec un test d'intégration.

## Licence

En contribuant, vous acceptez que votre contribution soit publiée sous la [licence MIT](LICENSE) du projet.
