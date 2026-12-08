<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { calculateVat } from './vat-calculator.models';

const mode = ref<'supplyToTotal' | 'totalToSupply'>('supplyToTotal');
const rate = ref(10);
const rounding = ref<'floor' | 'round'>('floor');
const lines = ref('1000000');
const result = computed(() => {
  try {
    return calculateVat(lines.value, mode.value, rate.value, rounding.value);
  }
  catch {
    return null;
  }
});
const { t } = useI18n();
</script>

<template>
  <div>
    <n-select
      v-model:value="mode"
      :options="[
        { label: t('tools.vat-calculator.supplyToTotal'), value: 'supplyToTotal' },
        { label: t('tools.vat-calculator.totalToSupply'), value: 'totalToSupply' },
      ]"
    /><n-input-number v-model:value="rate" :min="0" /><n-select
      v-model:value="rounding"
      :options="[
        { label: t('tools.vat-calculator.floor'), value: 'floor' },
        { label: t('tools.vat-calculator.round'), value: 'round' },
      ]"
    /><n-form-item :label="t('tools.vat-calculator.amounts')">
      <n-input v-model:value="lines" type="textarea" />
    </n-form-item><n-table v-if="result">
      <thead>
        <tr>
          <th>{{ t('tools.vat-calculator.supply') }}</th>
          <th>{{ t('tools.vat-calculator.vat') }}</th>
          <th>{{ t('tools.vat-calculator.totals') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(x, i) in result.rows" :key="i">
          <td>{{ x.supply }}</td>
          <td>{{ x.vat }}</td>
          <td>{{ x.total }}</td>
        </tr>
        <tr>
          <th>{{ t('tools.vat-calculator.totals') }}</th>
          <td>{{ result.totals.vat }}</td>
          <td>{{ result.totals.total }}</td>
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
