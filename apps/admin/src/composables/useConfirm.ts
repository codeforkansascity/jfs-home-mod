import { inject, provide } from "vue";

export interface ConfirmModel {
  title: string;
  message: string;
  isVisible: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

const ConfirmModelKey = Symbol('ConfirmModel');

export interface UseConfirmReturn {
  model: ConfirmModel;
  confirm: (message: string, title?: string) => Promise<boolean>;
}

export function useConfirm(model?: ConfirmModel): UseConfirmReturn {
  // Setup up the model.
  // If a model object was passed in, provide the instance to child components.
  if (model) {
    provide(ConfirmModelKey, model);
  }
  
  // Otherwise lookup the parent model instance with inject.
  model = model || inject(ConfirmModelKey);
  if (!model) {
    throw new Error('Unable to resolve confirm model');
  }

  const confirm = (message: string, title: string = 'Confirm action') => {
    return new Promise<boolean>(resolve => {
      model.title = title;
      model.message = message;
      model.isVisible = true;

      model.onConfirm = () => {
        model.isVisible = false;
        resolve(true);
      };

      model.onCancel = () => {
        model.isVisible = false;
        resolve(false);
      }
    });
  }

  return { model, confirm };
}