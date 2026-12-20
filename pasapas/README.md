# Pas à pas — la forme en douceur

Web-app (PWA) pour Alaoui & Maria : remise en forme progressive à ~60 ans, sans prise de tête.
Pas de compte, pas de mot de passe : on choisit son portrait au premier lancement, c'est tout.

- **Aujourd'hui** : une seule chose à faire par jour (séance guidée, marche, ou souplesse) + un gros bouton « Commencer ».
- **Séances avec un coach en vidéo** : pour chaque séance on choisit son coach (vidéos YouTube de coachs qui font l'exercice avec vous, comptent et annoncent les pauses).
  La vidéo est intégrée dans l'app avec **nos propres boutons** (lecture/pause, ±10 s, double-tap, barre de progression, temps écoulé/restant, plein écran) ; pas de boutons YouTube.
  Le coach choisi devient « votre coach » et se relance directement la fois suivante. Une vidéo supprimée ou non intégrable est retirée automatiquement de la liste.
  Chaînes retenues : French And Fit, Sandrine (Gym Seniors), Corine Fortin (vélo d'appartement) et d'autres ; la liste est dans `js/data.js` (`VIDEOS`), facile à modifier.
  ⚠️ Les publicités YouTube ne peuvent pas être bloquées légalement : elles disparaissent avec YouTube Premium sur le compte Google du téléphone. Si une pub apparaît, l'app laisse passer les appuis pour pouvoir la « Passer ».
- **Sans vidéo** : séance guidée par l'app (petit personnage animé, voix, minuteur). Matériel : chaise, mur, haltères légers, lit. Version **genoux sensibles** (Maria).
- **Emploi du temps** : jours libres fixes (Maria : mercredi, samedi, dimanche ; 19 h en semaine, 10 h 30 le week-end) ou **variables d'une semaine à l'autre** (Alaoui) :
  l'app demande chaque dimanche soir (notification à 19 h 30 + carte sur l'accueil) quel(s) jour(s) seront libres la semaine suivante. Bouton « Je suis libre aujourd'hui » à tout moment.
  Les autres jours sont des jours de repos (petite marche facultative). Les types de séance tournent d'une semaine à l'autre, et l'objectif s'adapte au nombre de jours libres.
- **Programme 12 semaines** : Démarrage → Progression → Confiance. L'intensité s'ajuste après chaque séance (« Facile / Bien / Difficile », « genoux sensibles ? »).
- **Objectif santé** : 150 min d'activité par semaine (recommandation OMS), atteint progressivement.
- **Suivi** : poids (une pesée par semaine), sommeil (un appui le matin), pouls au repos (montre), historique.
- **En famille** : chacun voit si l'autre a bougé et peut lui envoyer un encouragement (notification).
- **Rappels** (vraies notifications, même app fermée) : séance les jours libres, coucher, pesée du dimanche, question du planning (emploi du temps variable), petit coup de pouce après 5 jours sans bouger.
- **Bluetooth (facultatif, Chrome Android)** : vélo Yesoul (protocole FTMS : vitesse, cadence, watts, distance) et montre Xiaomi en mode « diffusion de la fréquence cardiaque ».

## Structure
```
index.html / manifest.webmanifest / sw.js   coquille PWA, hors connexion, réception des notifications
config.js            Supabase + clé publique Web Push (aucun secret)
js/app.js            écrans : premier lancement, Aujourd'hui, Séances, Progrès, Moi
js/data.js           profils, exercices, programme 12 semaines, conseils  ← tout le contenu est ici
js/figure.js         personnage animé (une pose A ⇄ B par exercice)
js/session.js        lecteurs de séance : vidéo coach, exercices guidés, vélo, marche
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
