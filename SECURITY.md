# Politique de sécurité

## Versions maintenues

Seule la dernière version de la branche `main` reçoit des correctifs de sécurité.

## Signaler une faille

**N'ouvrez pas d'issue publique pour une faille de sécurité.** Elle serait visible de tous avant d'être corrigée.

Signalez-la en privé avec le signalement de vulnérabilité de GitHub :

1. Ouvrez l'onglet [**Security**](https://github.com/Mrjojono/WhatsApp-Service/security) du dépôt.
2. Cliquez sur **Report a vulnerability**.
3. Décrivez la faille : ce qu'elle permet, comment la reproduire, la version ou le commit concerné, et si possible une piste de correction.

Vous recevrez une première réponse sous 7 jours. Une fois la faille confirmée, un correctif est préparé en privé, puis publié avec un avis de sécurité. Si vous le souhaitez, vous serez cité dans l'avis.

## Ce qui entre dans le périmètre

- Contourner l'authentification (clés API, clé admin) ou accéder aux données d'un autre tenant.
- Lire ou détourner les identifiants WhatsApp stockés en base.
- Injection (SQL, commandes), SSRF via les webhooks ou les médias, XSS dans le dashboard.
- Falsifier la signature des webhooks.
- Fuite de secrets dans les journaux ou les réponses de l'API.

Ne font **pas** partie du périmètre : les bannissements de numéros par WhatsApp, les failles de Baileys lui-même (à signaler [à son projet](https://github.com/WhiskeySockets/Baileys)) et les attaques qui demandent déjà un accès administrateur au serveur.

## Bonnes pratiques de déploiement

- Choisissez une `ADMIN_KEY` longue et aléatoire, et ne la donnez jamais à une application : créez une clé API par application.
- En production, définissez `APP_SECRET` (`openssl rand -hex 32`) : il chiffre les identifiants WhatsApp en base et signe les liens des médias.
- Placez le service derrière un reverse proxy HTTPS. Gardez PostgreSQL et Redis inaccessibles depuis Internet.
- Limitez `CORS_ORIGIN` aux adresses de votre dashboard.
- Vérifiez la signature `X-Webhook-Signature` de chaque webhook reçu, et refusez les horodatages de plus de 5 minutes.
