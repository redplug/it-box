<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { calculateSavings } from './savings-interest-calculator.models';

const { t } = useI18n();
const type = ref<'deposit' | 'installment'>('installment');
const method = ref<'simple' | 'compound'>('simple');
const amount = ref(1000000);
const rate = ref(3.6);
const months = ref(12);
const tax = ref<'general' | 'preferential' | 'exempt'>('general');
const result = computed(() => {
  try {
    return calculateSavings(type.value, method.value, amount.value, rate.value, months.value, tax.value);
  }
  catch {
    return null;
  }
});
</script>

<template>
  <div>
    <n-select
      v-model:value="type"
      :options="[
        { label: t('tools.savings-interest-calculator.deposit'), value: 'deposit' },
        { label: t('tools.savings-interest-calculator.installment'), value: 'installment' },
      ]"
    /><n-select
      v-model:value="method"
      :options="[
        { label: t('tools.savings-interest-calculator.simple'), value: 'simple' },
        { label: t('tools.savings-interest-calculator.compound'), value: 'compound' },
      ]"
    /><n-form-item :label="t('tools.savings-interest-calculator.amount')">
      <n-input-number v-model:value="amount" :min="1" />
    </n-form-item><n-form-item :label="t('tools.savings-interest-calculator.rate')">
      <n-input-number v-model:value="rate" :min="0" />
    </n-form-item><n-form-item :label="t('tools.savings-interest-calculator.months')">
      <n-input-number v-model:value="months" :min="1" />
    </n-form-item><n-select
      v-model:value="tax"
      :options="[
        { label: t('tools.savings-interest-calculator.general'), value: 'general' },
        { label: t('tools.savings-interest-calculator.preferential'), value: 'preferential' },
        { label: t('tools.savings-interest-calculator.exempt'), value: 'exempt' },
      ]"
    /><n-table v-if="result">
      <tbody>
        <tr>
          <th>{{ t('tools.savings-interest-calculator.principalTotal') }}</th>
          <td>{{ result.principal }}</td>
        </tr>
        <tr>
          <th>{{ t('tools.savings-interest-calculator.preTaxInterest') }}</th>
          <td>{{ result.preTaxInterest }}</td>
        </tr>
        <tr>
          <th>{{ t('tools.savings-interest-calculator.taxAmount') }}</th>
          <td>{{ result.tax }}</td>
        </tr>
        <tr>
          <th>{{ t('tools.savings-interest-calculator.afterTaxAmount') }}</th>
          <td>{{ result.afterTaxAmount }}</td>
        </tr>
      </tbody>
    </n-table>
  </div>
</template>

<style scoped>
.n-input-number,
.n-select {
  width: 100%;
}
</style>
