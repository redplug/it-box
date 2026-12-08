<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { calculateLoan } from './loan-calculator.models';

const { t } = useI18n();
const p = ref(10000000);
const r = ref(4);
const m = ref(12);
const method = ref<'amortizing' | 'equalPrincipal' | 'bullet'>('amortizing');
const result = computed(() => {
  try {
    return calculateLoan(p.value, r.value, m.value, method.value);
  }
  catch {
    return null;
  }
});
const fmt = (n: number) => new Intl.NumberFormat().format(n);
</script>

<template>
  <div>
    <n-form-item :label="t('tools.loan-calculator.principal')">
      <n-input-number v-model:value="p" :min="1" />
    </n-form-item><n-form-item :label="t('tools.loan-calculator.rate')">
      <n-input-number v-model:value="r" :min="0" />
    </n-form-item><n-form-item :label="t('tools.loan-calculator.months')">
      <n-input-number v-model:value="m" :min="1" :max="600" :precision="0" />
    </n-form-item><n-select
      v-model:value="method"
      :options="[
        { label: t('tools.loan-calculator.amortizing'), value: 'amortizing' },
        { label: t('tools.loan-calculator.equalPrincipal'), value: 'equalPrincipal' },
        { label: t('tools.loan-calculator.bullet'), value: 'bullet' },
      ]"
    /><n-table v-if="result">
      <tbody>
        <tr>
          <th>{{ t('tools.loan-calculator.firstPayment') }}</th>
          <td>{{ fmt(result.monthlyPayment) }}</td>
        </tr>
        <tr>
          <th>{{ t('tools.loan-calculator.totalInterest') }}</th>
          <td>{{ fmt(result.totalInterest) }}</td>
        </tr>
        <tr>
          <th>{{ t('tools.loan-calculator.totalRepayment') }}</th>
          <td>{{ fmt(result.totalRepayment) }}</td>
        </tr>
      </tbody>
    </n-table><n-data-table
      v-if="result"
      :columns="[
        { title: t('tools.loan-calculator.period'), key: 'period' },
        { title: t('tools.loan-calculator.payment'), key: 'payment' },
        { title: t('tools.loan-calculator.principalPart'), key: 'principal' },
        { title: t('tools.loan-calculator.interest'), key: 'interest' },
        { title: t('tools.loan-calculator.balance'), key: 'balance' },
      ]"
      :data="result.schedule"
    />
  </div>
</template>

<style scoped>
.n-input-number,
.n-select {
  width: 100%;
}
</style>
