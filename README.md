# Portfolio

Portfolio personnel développé avec Angular.

## Technologies utilisées

- Angular 22
- TypeScript
- Tailwind CSS
- RxJS
- Docker

## Prérequis

- Node.js 24 ou plus récent
- npm 11 ou plus récent
- Docker et Docker Compose (facultatif)

## Installation locale

```bash
npm install
```

## Lancement

```bash
npm start
```

L'application est ensuite disponible en français à l'adresse <http://localhost:4200>. Pour la servir en anglais pendant le développement, utilisez `npm start -- --configuration english`.

## Commandes disponibles

```bash
npm start       # Lance le serveur de développement
npm run build   # Génère une version de production
npm test        # Exécute les tests
npm run watch   # Compile en continu
```

## Intégration continue

Le workflow GitHub Actions exécute le lint, les tests et le build de production sur un runner auto-hébergé pour chaque pull request et chaque push. Il utilise Node.js 24 et le label standard `self-hosted`.

## Lancement avec Docker

Depuis le dossier parent contenant le fichier `docker-compose.yml` :

```bash
docker compose up --build
```

Angular tourne dans le conteneur. Le dossier `public/projects` est monté dans le conteneur et surveillé : les modifications aux fichiers Markdown sont prises en compte sans lancer npm sur la machine hôte.

## Structure du projet

```text
src/
  app/       # Composants, pages et routes Angular
  public/    # Ressources publiques
  styles.css # Styles globaux
```

## Langues

L'interface utilise l'i18n intégré à Angular. Le build de production génère la version française à la racine et la version anglaise sous `/en/`; les boutons FR/EN de la barre de navigation changent de version en conservant la page courante. Les détails des projets utilisent `public/projects/<slug>.md` pour le français et `public/projects/<slug>.en.md` pour l'anglais. Les traductions de l'interface anglaise sont dans `src/locale/messages.en.xlf`.

Pour afficher un lien bien visible vers le site d'un projet sur la carte et sa page de détails, ajoutez son URL complète (avec `https://`) comme propriété `websiteUrl` dans l'entrée correspondante du tableau `projects` dans `src/app/pages/projects.ts`. Le lien est masqué lorsqu'aucune URL n'est configurée.

Pour ajouter des images à une galerie, placez-les dans `public/projects/<slug>/`, où `<slug>` est le nom du fichier Markdown sans son extension (par exemple `public/projects/inventory/` à côté de `inventory.md`). Les fichiers `.apng`, `.avif`, `.bmp`, `.gif`, `.ico`, `.jpg`, `.jpeg`, `.png`, `.svg` et `.webp` sont inclus automatiquement. Ils apparaissent sous le texte du projet, en ordre alphabétique; leur nom sert de texte alternatif, donc utilisez des noms descriptifs. Les manifests de galerie sont générés avant `npm start`, `npm run watch` et `npm run build`, ainsi que dans les builds Docker.

Pour afficher une courte description sous l'image agrandie, ajoutez `captions.json` dans le dossier du projet. Ne modifiez pas `gallery.json`, qui est généré automatiquement. Les descriptions sont traduites selon la langue affichée; associez chaque nom de fichier à un texte `fr` et `en` :

```json
{
  "image.png": {
    "fr": "Description française de l'image.",
    "en": "English description of the image."
  }
}
```

## Auteur

Henri Cloutier

## Palette de couleurs

- `#01161E`
- `#508484`
- `#FFFFF2`
