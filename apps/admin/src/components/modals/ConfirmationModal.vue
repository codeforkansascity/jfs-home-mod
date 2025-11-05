<script setup lang="ts">
import { CModal, CModalHeader, CModalBody, CModalFooter, CButton } from '@coreui/vue';

interface ConfirmationModalProps {
  isVisible: boolean;
  title: string;
  message: string;
}

defineProps<ConfirmationModalProps>();

const emit = defineEmits(['confirm', 'cancel']);

const confirm = () => emit('confirm');
const cancel = () => emit('cancel');
</script>

<template>
  <CModal :visible="isVisible" :keyboard="false" @close="() => false">
    <CModalHeader>{{ title }}</CModalHeader>
    <CModalBody>{{ message }}</CModalBody>
    <CModalFooter>
      <CButton @click="cancel">Cancel</CButton>
      <CButton color="primary" @click="confirm">Confirm</CButton>
    </CModalFooter>
  </CModal>
</template>

<style scoped>
/* Style for the modal */
</style>
