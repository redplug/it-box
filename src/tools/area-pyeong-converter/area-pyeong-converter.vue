<script setup lang="ts">
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { pyeongToSquareMeters, squareMetersToPyeong } from './area-pyeong-converter.models';

const sqm = ref(84);
const py = ref(25.41);
watch(sqm, v => (py.value = Number(squareMetersToPyeong(v).toFixed(2))));
watch(py, v => (sqm.value = Number(pyeongToSquareMeters(v).toFixed(2))));
const refs = [59, 74, 84, 102, 114];
const ps = [10, 20, 30, 40];
const { t } = useI18n();
</script>

<template>
  <div>
    <n-form-item :label="t('tools.area-pyeong-converter.sqm')">
      <n-input-number v-model:value="sqm" :min="0" :precision="2" />
    </n-form-item><n-form-item :label="t('tools.area-pyeong-converter.pyeong')">
      <n-input-number v-model:value="py" :min="0" :precision="2" />
    </n-form-item>
    <h3>{{ t('tools.area-pyeong-converter.quick') }}</h3>
    <n-table>
      <tbody>
        <tr v-for="v in refs" :key="v">
          <td>{{ v }}㎡</td>
          <td>{{ squareMetersToPyeong(v).toFixed(2) }}{{ t('tools.area-pyeong-converter.pyeong') }}</td>
        </tr>
        <tr v-for="v in ps" :key="v">
          <td>{{ pyeongToSquareMeters(v).toFixed(2) }}㎡</td>
          <td>{{ v }}{{ t('tools.area-pyeong-converter.pyeong') }}</td>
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
