import { Component, ElementRef, inject, signal, ViewChild } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { marked } from 'marked';

interface GalleryImage {
  src: string;
  alt: string;
  description: string;
}

interface GalleryManifest {
  images: {
    path: string;
    alt: string;
    descriptions?: { fr?: string; en?: string };
  }[];
}

interface Project {
  slug: string;
  title: string;
  markdownFile: string;
  websiteUrl?: string;
}

export const projects: readonly Project[] = [
  {
    slug: 'inventory',
    title: $localize`:@@projectInventory:Gestion d'inventaire`,
    markdownFile: 'inventory.md',
    websiteUrl: 'https://inventory.henricloutier.com',
  },
  {
    slug: 'calendar',
    title: $localize`:@@projectCalendar:Calendrier prévisionnel`,
    markdownFile: 'calendar.md',
    websiteUrl: 'https://calendar.henricloutier.com',
  },
  {
    slug: 'management',
    title: $localize`:@@projectManagement:Gestion de personnel`,
    markdownFile: 'management.md',
  },
  {
    slug: 'portfolio',
    title: $localize`:@@projectPortfolio:Portfolio`,
    markdownFile: 'portfolio.md',
  },
] as const;

@Component({
  selector: 'app-projects-page',
  imports: [RouterLink],
  template: `
    <main>
      <header class="page-header">
        <p class="eyebrow" i18n="@@projectsEyebrow">Portfolio</p>
        <h1 i18n="@@projectsTitle">Mes projets</h1>
        <p i18n="@@projectsDescription">
          Parcourez mes projets et ouvrez leur page pour en découvrir les détails.
        </p>
      </header>

      <section
        class="project-grid"
        aria-label="Tous les projets"
        i18n-aria-label="@@projectsAriaLabel"
      >
        @for (project of projects; track project.slug) {
          <article class="project-card">
            <a class="project-card-link" [routerLink]="['/projects', project.slug]">
              <span class="project-label" i18n="@@projectsProjectLabel">Projet</span>
              <h2>{{ project.title }}</h2>
              <span class="project-action">
                <span i18n="@@projectsOpen">Voir le projet</span>
                <span aria-hidden="true">→</span>
              </span>
            </a>
            @if (project.websiteUrl) {
              <a
                class="project-card-website-link"
                [href]="project.websiteUrl"
                target="_blank"
                rel="noopener noreferrer"
              >
                <span i18n="@@projectVisitWebsite">Visiter le site du projet</span>
                <span aria-hidden="true">↗</span>
              </a>
            }
          </article>
        }
      </section>
    </main>
  `,
  styles: `
    main {
      max-width: 1120px;
      margin: 0 auto;
      padding: 72px 24px 96px;
    }

    .page-header {
      max-width: 720px;
      margin-bottom: 48px;
    }

    .eyebrow,
    .project-label {
      color: #508484;
      font-size: 0.78rem;
      font-weight: 800;
      letter-spacing: 0.16em;
      text-transform: uppercase;
    }

    .eyebrow {
      margin: 0 0 12px;
    }

    h1 {
      margin: 0 0 18px;
      color: #01161e;
      font-size: clamp(3rem, 7vw, 5.5rem);
      line-height: 1;
      letter-spacing: -0.055em;
    }

    .page-header > p:last-child {
      margin: 0;
      color: #01161e;
      font-size: 1.1rem;
      line-height: 1.7;
    }

    .project-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
      gap: 20px;
    }

    .project-card {
      display: flex;
      min-height: 220px;
      flex-direction: column;
      align-items: flex-start;
      border: 1px solid #508484;
      border-radius: 16px;
      background: #fffff2;
      padding: 28px;
      transition:
        transform 160ms ease,
        background 160ms ease;
    }

    .project-card:hover {
      transform: translateY(-4px);
      background: #ececdf;
    }

    .project-card-link {
      display: flex;
      width: 100%;
      flex: 1;
      flex-direction: column;
      align-items: flex-start;
      color: #01161e;
      text-decoration: none;
    }

    .project-card-link:focus-visible,
    .project-card-website-link:focus-visible {
      outline: 3px solid #508484;
      outline-offset: 3px;
    }

    .project-card h2 {
      margin: 18px 0 24px;
      font-size: 1.5rem;
    }

    .project-action {
      display: flex;
      width: 100%;
      justify-content: space-between;
      align-items: center;
      margin-top: auto;
      color: #356b6b;
      font-weight: 750;
    }

    .project-card-website-link {
      display: flex;
      width: 100%;
      min-height: 46px;
      justify-content: space-between;
      align-items: center;
      margin-top: 18px;
      border-radius: 10px;
      background: #01161e;
      padding: 12px 16px;
      color: #fffff2;
      font-weight: 750;
      text-decoration: none;
      transition: background 160ms ease;
    }

    .project-card-website-link:hover {
      background: #356b6b;
    }

    @media (max-width: 700px) {
      main {
        padding: 48px 18px 72px;
      }
    }
  `,
})
export class ProjectsPage {
  protected readonly projects = projects;
}

@Component({
  selector: 'app-project-page',
  template: `
    <main>
      @if (loading()) {
        <p role="status" i18n="@@projectLoading">Chargement du projet...</p>
      } @else if (loadError()) {
        <p class="load-error" role="alert">{{ loadError() }}</p>
      } @else {
        @if (websiteUrl()) {
          <div class="project-site-action">
            <a class="project-website-link" [href]="websiteUrl()" target="_blank" rel="noopener noreferrer">
              <span i18n="@@projectVisitWebsite">Visiter le site du projet</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        }
        <article class="markdown-content" [innerHTML]="html()"></article>
        @if (galleryError()) {
          <p class="gallery-error" role="alert">{{ galleryError() }}</p>
        }
        @if (galleryImages().length) {
          <section class="project-gallery-section" aria-labelledby="project-gallery-heading">
            <h2 id="project-gallery-heading" i18n="@@projectGallery">Galerie d’images</h2>
            <div class="project-gallery">
              @for (image of galleryImages(); track image.src) {
                <figure>
                  <button
                    class="project-gallery-image"
                    type="button"
                    [attr.aria-label]="image.alt"
                    (click)="openImagePreview(image)"
                  >
                    <img [src]="image.src" [alt]="image.alt" loading="lazy">
                  </button>
                </figure>
              }
            </div>
          </section>
        }
      }
      <dialog
        #imageDialog
        class="image-preview-dialog"
        aria-label="Agrandissement de l’image"
        i18n-aria-label="@@projectImagePreview"
        [attr.aria-describedby]="selectedImage()?.description ? 'image-preview-description' : null"
        (close)="onImagePreviewClosed()"
      >
        <button
          class="image-preview-close"
          type="button"
          aria-label="Fermer l’aperçu"
          i18n-aria-label="@@projectImagePreviewClose"
          (click)="closeImagePreview()"
          (keydown)="onImagePreviewKeydown($event)"
        >
          <span aria-hidden="true">×</span>
        </button>
        @if (galleryImages().length > 1) {
          <button
            class="image-preview-nav image-preview-nav-previous"
            type="button"
            aria-label="Image précédente"
            i18n-aria-label="@@projectPreviousImage"
            (click)="showPreviousImage()"
            (keydown)="onImagePreviewKeydown($event)"
          >
            <span aria-hidden="true">‹</span>
          </button>
          <button
            class="image-preview-nav image-preview-nav-next"
            type="button"
            aria-label="Image suivante"
            i18n-aria-label="@@projectNextImage"
            (click)="showNextImage()"
            (keydown)="onImagePreviewKeydown($event)"
          >
            <span aria-hidden="true">›</span>
          </button>
        }
        @if (selectedImage(); as image) {
          <figure class="image-preview-figure">
            <img class="image-preview" [src]="image.src" [alt]="image.alt">
            @if (image.description) {
              <figcaption id="image-preview-description" class="image-preview-description">
                {{ image.description }}
              </figcaption>
            }
          </figure>
        }
      </dialog>
    </main>
  `,
  styles: `
    main {
      max-width: 1120px;
      margin: 0 auto;
      padding: 72px 24px 96px;
    }

    .load-error {
      color: #01161e;
    }

    .gallery-error {
      max-width: 780px;
      margin: 28px auto;
      color: #8b1e1e;
    }

    .project-gallery-section {
      max-width: 780px;
      margin: 48px auto 0;
    }

    .project-gallery-section h2 {
      margin: 0 0 18px;
      color: #01161e;
      font-size: 1.75rem;
    }

    .project-site-action {
      max-width: 780px;
      margin: 0 auto 28px;
    }

    .project-website-link {
      display: inline-flex;
      min-height: 52px;
      align-items: center;
      justify-content: center;
      gap: 18px;
      border-radius: 12px;
      background: #01161e;
      padding: 14px 22px;
      color: #fffff2;
      font-weight: 750;
      text-decoration: none;
      transition: background 160ms ease, transform 160ms ease;
    }

    .project-website-link:hover {
      transform: translateY(-2px);
      background: #356b6b;
    }

    .project-website-link:focus-visible {
      outline: 3px solid #508484;
      outline-offset: 3px;
    }

    .project-gallery-image {
      display: block;
      width: 100%;
      border: 0;
      background: transparent;
      padding: 0;
      cursor: zoom-in;
    }

    .project-gallery-image:focus-visible {
      outline: 3px solid #508484;
      outline-offset: -3px;
    }

    .image-preview-dialog {
      position: fixed;
      top: 50%;
      right: auto;
      bottom: auto;
      left: 50%;
      transform: translate(-50%, -50%);
      width: min(900px, 90vw);
      height: fit-content;
      max-width: 90vw;
      max-height: 90vh;
      margin: 0;
      overflow: auto;
      border: 1px solid #508484;
      border-radius: 16px;
      background: #fffff2;
      padding: 48px 20px 20px;
      box-shadow: 0 24px 72px rgb(1 22 30 / 35%);
    }

    .image-preview-dialog::backdrop {
      background: rgb(1 22 30 / 76%);
    }

    .image-preview {
      display: block;
      width: auto;
      height: auto;
      max-width: 100%;
      max-height: calc(90vh - 110px);
      object-fit: contain;
    }

    .image-preview-figure {
      display: grid;
      width: 100%;
      max-width: 100%;
      justify-items: center;
      gap: 12px;
      margin: 0;
    }

    .image-preview-description {
      width: 100%;
      max-width: 700px;
      margin: 0;
      color: #01161e;
      font-size: 0.95rem;
      line-height: 1.55;
      text-align: center;
    }

    .image-preview-close {
      position: absolute;
      top: 10px;
      right: 12px;
      display: grid;
      width: 36px;
      height: 36px;
      place-items: center;
      border: 0;
      border-radius: 50%;
      background: #01161e;
      color: #fffff2;
      cursor: pointer;
      font-size: 1.5rem;
      line-height: 1;
    }

    .image-preview-close:focus-visible {
      outline: 3px solid #508484;
      outline-offset: 3px;
    }

    .image-preview-nav {
      position: absolute;
      top: 50%;
      display: grid;
      width: 44px;
      height: 44px;
      place-items: center;
      transform: translateY(-50%);
      border: 1px solid rgb(255 255 242 / 70%);
      border-radius: 50%;
      background: rgb(1 22 30 / 82%);
      color: #fffff2;
      cursor: pointer;
      font-size: 2rem;
      line-height: 1;
    }

    .image-preview-nav-previous {
      left: 10px;
    }

    .image-preview-nav-next {
      right: 10px;
    }

    .image-preview-nav:focus-visible {
      outline: 3px solid #508484;
      outline-offset: 3px;
    }

    @media (max-width: 700px) {
      .image-preview-dialog {
        width: 90vw;
        max-width: 90vw;
        padding: 48px 12px 16px;
      }

      .image-preview-figure {
        width: 100%;
      }
    }
  `,
})
export class ProjectPage {
  protected readonly html = signal('');
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  protected readonly websiteUrl = signal('');
  protected readonly galleryImages = signal<GalleryImage[]>([]);
  protected readonly galleryError = signal('');
  protected readonly selectedImage = signal<GalleryImage | null>(null);
  private readonly selectedImageIndex = signal(-1);
  private readonly route = inject(ActivatedRoute);
  @ViewChild('imageDialog') private imageDialog?: ElementRef<HTMLDialogElement>;

  constructor() {
    const configuredWebsiteUrl: unknown = this.route.snapshot.data['websiteUrl'];
    if (typeof configuredWebsiteUrl === 'string') {
      this.websiteUrl.set(configuredWebsiteUrl);
    }
    const projectSlug: unknown = this.route.snapshot.data['projectSlug'];
    if (typeof projectSlug === 'string' && /^[a-z0-9-]+$/.test(projectSlug)) {
      void this.loadGallery(projectSlug);
    } else {
      this.galleryError.set(
        $localize`:@@projectGalleryLoadError:Les images de ce projet n’ont pas pu être chargées.`,
      );
    }
    void this.loadMarkdown();
  }

  protected openImagePreview(image: GalleryImage): void {
    this.selectedImageIndex.set(
      this.galleryImages().findIndex((galleryImage) => galleryImage.src === image.src),
    );
    this.selectedImage.set(image);
    this.imageDialog?.nativeElement.showModal();
  }

  protected showPreviousImage(): void {
    this.moveSelectedImage(-1);
  }

  protected showNextImage(): void {
    this.moveSelectedImage(1);
  }

  protected onImagePreviewKeydown(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.showPreviousImage();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.showNextImage();
    }
  }

  protected closeImagePreview(): void {
    this.imageDialog?.nativeElement.close();
  }

  protected onImagePreviewClosed(): void {
    this.selectedImage.set(null);
    this.selectedImageIndex.set(-1);
  }

  private moveSelectedImage(direction: -1 | 1): void {
    const images = this.galleryImages();
    const currentIndex = this.selectedImageIndex();
    if (images.length < 2 || currentIndex < 0) {
      return;
    }

    const nextIndex = (currentIndex + direction + images.length) % images.length;
    this.selectedImageIndex.set(nextIndex);
    this.selectedImage.set(images[nextIndex]);
  }

  private async loadGallery(projectSlug: string): Promise<void> {
    try {
      const url = new URL(`projects/${projectSlug}/gallery.json`, document.baseURI);
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Gallery manifest request failed with status ${response.status}.`);
      }

      const manifest: unknown = await response.json();
      if (!this.isGalleryManifest(manifest, projectSlug)) {
        throw new Error('Project gallery manifest has an invalid format.');
      }

      const language = document.documentElement.lang.toLowerCase().startsWith('en') ? 'en' : 'fr';
      this.galleryImages.set(
        manifest.images.map((image) => ({
          src: new URL(image.path, document.baseURI).href,
          alt: image.alt,
          description:
            image.descriptions?.[language] ||
            (language === 'en' ? image.descriptions?.fr : '') ||
            '',
        })),
      );
    } catch (error) {
      console.error(`Unable to load the gallery for project "${projectSlug}".`, error);
      this.galleryError.set(
        $localize`:@@projectGalleryLoadError:Les images de ce projet n’ont pas pu être chargées.`,
      );
    }
  }

  private isGalleryManifest(value: unknown, projectSlug: string): value is GalleryManifest {
    if (typeof value !== 'object' || value === null || !('images' in value)) {
      return false;
    }

    return (
      Array.isArray(value.images) &&
      value.images.every(
        (image: unknown) =>
          typeof image === 'object' &&
          image !== null &&
          'path' in image &&
          typeof image.path === 'string' &&
          image.path.startsWith(`projects/${projectSlug}/`) &&
          'alt' in image &&
          typeof image.alt === 'string' &&
          (!('descriptions' in image) ||
            (typeof image.descriptions === 'object' &&
              image.descriptions !== null &&
              (!('fr' in image.descriptions) || typeof image.descriptions.fr === 'string') &&
              (!('en' in image.descriptions) || typeof image.descriptions.en === 'string'))),
      )
    );
  }

  private async loadMarkdown(): Promise<void> {
    const defaultMarkdownFile: unknown = this.route.snapshot.data['markdownFile'];
    const markdownFile =
      typeof defaultMarkdownFile === 'string' &&
      document.documentElement.lang.toLowerCase().startsWith('en')
        ? defaultMarkdownFile.replace(/\.md$/, '.en.md')
        : defaultMarkdownFile;

    try {
      if (typeof markdownFile !== 'string' || !/^[a-z0-9-]+(?:\.en)?\.md$/.test(markdownFile)) {
        throw new Error('Project route is missing a valid Markdown filename.');
      }

      const url = new URL(`projects/${markdownFile}`, document.baseURI);
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Markdown request failed with status ${response.status}.`);
      }

      const markdown = await response.text();
      this.html.set(await marked.parse(markdown));
    } catch (error) {
      console.error(`Unable to load project Markdown file "${markdownFile}".`, error);
      this.loadError.set(
        $localize`:@@projectLoadError:Le contenu de ce projet n’a pas pu être chargé.`,
      );
    } finally {
      this.loading.set(false);
    }
  }
}
