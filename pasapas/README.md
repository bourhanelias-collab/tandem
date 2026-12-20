# Pas à pas — la forme en douceur

Web-app (PWA) pour Alaoui & Maria : remise en forme progressive à ~60 ans, sans prise de tête.
Pas de compte, pas de mot de passe : on choisit son portrait au premier lancement, c'est tout.

- **Aujourd'hui** : une seule chose à faire par jour (séance guidée, marche, ou souplesse) + un gros bouton « Commencer ».
- **Séances guidées** : un petit personnage montre chaque mouvement, la voix lit les consignes, minuteur et pauses automatiques.
  Matériel : une chaise, un mur, des haltères légers, le lit. Version **genoux sensibles** (Maria) : pas de flexion forcée, beaucoup d'exercices assis, vélo selle haute.
- **Programme 12 semaines** : Démarrage → Progression → Confiance. L'intensité s'ajuste après chaque séance (« Facile / Bien / Difficile », « genoux sensibles ? »).
- **Objectif santé** : 150 min d'activité par semaine (recommandation OMS), atteint progressivement.
- **Suivi** : poids (une pesée par semaine), sommeil (un appui le matin), pouls au repos (montre), historique.
- **En famille** : chacun voit si l'autre a bougé et peut lui envoyer un encouragement (notification).
- **Rappels** (vraies notifications, même app fermée) : jours de séance, coucher, pesée du dimanche, petit coup de pouce après 3 jours sans bouger.
- **Bluetooth (facultatif, Chrome Android)** : vélo Yesoul (protocole FTMS : vitesse, cadence, watts, distance) et montre Xiaomi en mode « diffusion de la fréquence cardiaque ».

## Structure
```
index.html / manifest.webmanifest / sw.js   coquille PWA, hors connexion, réception des notifications
config.js            Supabase + clé publique Web Push (aucun secret)
js/app.js            écrans : premier lancement, Aujourd'hui, Séances, Progrès, Moi
js/data.js           profils, exercices, programme 12 semaines, conseils  ← tout le contenu est ici
js/figure.js         personnage animé (une pose A ⇄ B par exercice)
js/session.js        lecteur de séance : exercices, vélo guidé, marche
js/store.js          données locales (restent sur le téléphone)
js/sync.js           synchro des deux téléphones + abonnement aux notifications
js/ble.js            vélo / montre en Bluetooth
supabase/            table + fonction « pasapas-push » (envoi des rappels toutes les 5 min)
```

## En ligne
Servie par GitHub Pages avec le reste du dépôt : `https://<compte>.github.io/tandem/pasapas/`.
Côté serveur (projet Supabase « tandem ») c'est déjà en place : table `pasapas_members`, fonction `pasapas-push`,
tâche planifiée `pasapas-rappels` (toutes les 5 minutes), clés VAPID stockées dans `pasapas_secrets` (non lisible publiquement).

## Installer sur les téléphones (Xiaomi / Android)
1. Envoyer à chacun le lien **avec le code famille** : `…/tandem/pasapas/?f=CODE` (le même code pour les deux).
2. L'ouvrir dans **Chrome** → menu ⋮ → **Ajouter à l'écran d'accueil / Installer l'application**.
3. Choisir son portrait, répondre aux 3 petites étapes, appuyer sur « Oui, me rappeler ».

Xiaomi (HyperOS / MIUI) bloque parfois les notifications des applis en arrière-plan. Si les rappels n'arrivent pas :
Paramètres → Applications → **Chrome** → *Démarrage automatique* activé, *Économiseur de batterie* = « Aucune restriction »,
Notifications autorisées. Le bouton **Moi → Rappels → Tester** envoie une notification d'essai.

## Montre Xiaomi
Les applis Mi Fitness / Zepp ne partagent pas leurs données avec une page web. Deux solutions simples sont prévues :
- pendant le vélo : bouton « Relier la montre » (activer d'abord *Diffuser la fréquence cardiaque* sur la montre) ;
- le dimanche, avec la pesée : recopier le pouls au repos affiché par la montre (facultatif). Le sommeil se note d'un appui le matin.
