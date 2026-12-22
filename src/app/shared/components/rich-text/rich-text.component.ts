import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Shows text whose `backtick` parts are formulas, kept left-to-right inside Arabic. */
@Component({
  selector: 'app-rich-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@for (part of parts(); track $index) {@if ($odd) {<span class="formula max-w-full whitespace-normal">{{ part }}</span>} @else {<span class="whitespace-pre-line">{{ part }}</span>}}`,
})
export class RichTextComponent {
  readonly text = input.required<string>();
  protected readonly parts = computed(() => this.text().split('`'));
}
