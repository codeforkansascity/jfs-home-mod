<script setup lang="ts">
import { CToast, CToastBody, CToastClose, CToaster } from '@coreui/vue';
import { reactive } from 'vue';
import ConfirmationModal from './components/modals/ConfirmationModal.vue';
import { useConfirm } from './composables/useConfirm';
import { useToasts } from './composables/useToasts';

const { model: confirmModel } = useConfirm(reactive({
  title: 'Confirm action',
  message: 'Are you sure?',
  isVisible: false,
  onConfirm: () => {},
  onCancel: () => {}
}));

const { toasts } = useToasts(reactive([]));
</script>

<template>
  <RouterView />
  <ConfirmationModal v-bind="confirmModel" />
  <CToaster class="p-3" placement="top-end">
    <CToast v-for="(toast, index) of toasts" visible :key="index" :color="toast.color">
      <CToastBody class="d-flex flex-row">
        <div class="me-auto">{{ toast.content }}</div>
        <CToastClose />
      </CToastBody>  
    </CToast>
  </CToaster>
</template>

<style lang="scss">
// Import Main styles for this application
@import 'assets/styles/style';
</style>
