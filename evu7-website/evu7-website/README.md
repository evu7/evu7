# evu7 // アイコン — Site de présentation (CMD Pixel Art)

Site statique léger au style **CMD / BIOS pixel art monochrome**, conçu à partir du profil `evu7` (`アイコン` / `.evu7 • 友` / `XIII`).

## Structure du dossier

```text
evu7-website/
├── index.html          # Structure principale
├── css/
│   └── style.css       # Design CMD pixel art, effet CRT, responsive
├── js/
│   └── script.js       # Configuration des liens, boot popup, terminal interactif, SFX 8-bit
├── assets/
│   ├── banner.gif      # Bannière GIF animée originale
│   ├── avatar.png      # Avatar pixel art N&B
│   ├── avatar-hd.png   # Version N&B lisse (cliquer sur l'avatar ou taper `pixel`)
│   └── favicon.svg     # Icône pixel art de l'onglet
└── README.md
```

## Personnalisation rapide

1. **Modifier tes liens sociaux** : ouvre `js/script.js` et édite l'objet `CONFIG` en haut du fichier (`github.url`, `spotify.url`, `discord.tag`, et `discord.url` si tu veux aussi ouvrir ton profil Discord en plus de copier `.evu7`).
2. **Désactiver la fenêtre d'entrée** : passe `skipBootPopup: true` dans `js/script.js`.
3. **Changer l'avatar** : remplace `assets/avatar.png` (et/ou `assets/avatar-hd.png`) par ta photo de profil originale sans décoration si tu souhaites encore plus de netteté.

## Lancer le site

- **En local** : décompresse l'archive puis ouvre simplement `index.html` dans ton navigateur.
- **En ligne** : importe directement le dossier `evu7-website` sur **Vercel**, **Netlify** ou **GitHub Pages**.

## Sécurité

Avant toute modification :

```powershell
node --check js/script.js
node scripts/check-security.js
```

Consulte [SECURITY.md](SECURITY.md) pour la gestion des secrets et les limites du
chiffrement d'un site statique. Les en-têtes HTTP dans `_headers` sont utilisés par
les hébergeurs compatibles (par exemple Netlify); GitHub Pages peut ignorer ce fichier.

## Commandes du terminal intégré

`help`, `whoami`, `bio`, `socials`, `discord`, `neofetch`, `pixel`, `crt`, `popup`, `clear` (avec historique via `↑`/`↓` et autocomplétion `Tab`).
