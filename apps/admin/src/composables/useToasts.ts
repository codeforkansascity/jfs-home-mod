import { inject, provide } from "vue";

export interface Toast {
  color: 'success' | 'warning' | 'danger';
  content: string;
}

export interface UseToastReturn {
  toasts: Array<Toast>;
  send: (toast: Toast) => void;
}

const ToastsModelKey = Symbol('ToastsModel')

export function useToasts(model?: Array<Toast>): UseToastReturn {
  // Setup up the model.
  // If a model object was passed in, provide the instance to child components.
  if (model) {
    provide(ToastsModelKey, model);
  }
  
  // Otherwise lookup the parent model instance with inject.
  model = model || inject(ToastsModelKey);
  if (!model) {
    throw new Error('Unable to resolve toast model');
  }

  return {
    toasts: model,
    send: (toast) => model.push(toast)
  }
}