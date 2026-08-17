# Logos des entreprises et partenaires

Cette fenêtre contient les logos affichés dans la section « Nos entreprises et partenaires » de la page d'accueil.

## Ajouter tes vrais logos

1. Place tes fichiers image dans ce dossier `public/logos/`.
2. Tu peux utiliser `.svg`, `.png`, `.jpg` ou `.webp`.
3. Ouvre `src/components/landing/TrustedCompanies.jsx`.
4. Pour chaque partenaire, remplace le `src` par le nom de ton fichier.

Exemple :

```js
{ name: 'OCP Group', src: '/logos/ocp-group.svg' }
```

Les fichiers `partner-1.svg` à `partner-8.svg` sont uniquement des emplacements temporaires : remplace-les par tes vrais logos.
