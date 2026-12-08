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
    <n-form-item :label="t('tools.vat-calculator.modeLabel')">
      <n-radio-group v-model:value="mode">
        <n-radio value="supplyToTotal">{{ t('tools.vat-calculator.supplyToTotal') }}</n-radio>
        <n-radio value="totalToSupply">{{ t('tools.vat-calculator.totalToSupply') }}</n-radio>
      </n-radio-group>
    </n-form-item>
    <n-form-item :label="t('tools.vat-calculator.rateLabel')">
      <n-input-number v-model:value="rate" :min="0" />
    </n-form-item>
    <n-form-item :label="t('tools.vat-calculator.roundingLabel')">
      <n-radio-group v-model:value="rounding">
        <n-radio value="floor">{{ t('tools.vat-calculator.floor') }}</n-radio>
        <n-radio value="round">{{ t('tools.vat-calculator.round') }}</n-radio>
      </n-radio-group>
    </n-form-item>
    <n-form-item :label="t('tools.vat-calculator.amounts')">
      <n-input v-model:value="lines" type="textarea" />
    </n-form-item><n-table v-if="result">
      <thead>
        <tr>
          <th></th>
          <th>{{ t('tools.vat-calculator.supply') }}</th>
          <th>{{ t('tools.vat-calculator.vat') }}</th>
          <th>{{ t('tools.vat-calculator.totals') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="(x, i) in result.rows" :key="i">
          <th scope="row">{{ i + 1 }}</th>
          <td>{{ x.supply }}</td>
          <td>{{ x.vat }}</td>
          <td>{{ x.total }}</td>
        </tr>
        <tr>
          <th>{{ t('tools.vat-calculator.totals') }}</th>
          <td>{{ result.totals.supply }}</td>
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
