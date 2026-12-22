import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { LucideBanknote } from '@lucide/angular';

import { PAY_METHODS } from '../../../../core/data/tutor-mock.data';
import type { PayMethod, Payment } from '../../../../core/models/tutor.model';
import { I18nService } from '../../../../core/services/i18n.service';
import { DialogComponent } from '../../../../shared/components/dialog/dialog.component';
import { uaeTime, zoned } from '../../../../core/utils/format.util';

export interface PaymentSaveEvent {
  amount: number;
  method: PayMethod;
  paidOnMs: number;
}

/** Today as a `yyyy-mm-dd` string in UAE time, which is the clock the app bills on. */
function todayIso(): string {
  const d = zoned(Date.now(), 'uae');
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`;
}

function isoToMs(value: string): number {
  const [y, m, d] = value.split('-').map(Number);
  return uaeTime(y ?? 0, (m ?? 1) - 1, d ?? 1, 12);
}

@Component({
  selector: 'app-payment-dialog',
  imports: [ReactiveFormsModule, LucideBanknote, DialogComponent],
  templateUrl: './payment-dialog.component.html',
  styleUrl: './payment-dialog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaymentDialogComponent {
  private readonly fb = inject(FormBuilder);
  protected readonly i18n = inject(I18nService);

  readonly open = input<boolean>(false);
  readonly payment = input<Payment | null>(null);
  readonly studentLabel = input<string>('');

  readonly closed = output<void>();
  readonly saved = output<PaymentSaveEvent>();

  protected readonly submitted = signal(false);
  protected readonly methods = PAY_METHODS;

  protected readonly balance = computed(() => {
    const payment = this.payment();
    return payment ? Math.max(0, payment.amount - payment.paid) : 0;
  });

  protected readonly form = this.fb.nonNullable.group({
    amount: [0, [Validators.required, Validators.min(1)]],
    method: ['instapay' as PayMethod, [Validators.required]],
    date: [todayIso(), [Validators.required]],
  });

  constructor() {
    effect(() => {
      const payment = this.payment();
      if (!payment) return;
      this.submitted.set(false);
      this.form.reset({
        amount: Math.max(0, payment.amount - payment.paid),
        method: payment.method ?? 'instapay',
        date: todayIso(),
      });
    });
  }

  protected get amount() {
    return this.form.controls.amount;
  }

  protected get remainingAfter(): number {
    return Math.max(0, this.balance() - (this.amount.value || 0));
  }

  protected submit(): void {
    this.submitted.set(true);
    if (this.form.invalid) return;
    const { amount, method, date } = this.form.getRawValue();
    if (amount > this.balance()) {
      this.amount.setErrors({ overBalance: true });
      return;
    }
    this.saved.emit({ amount, method, paidOnMs: isoToMs(date) });
  }
}
