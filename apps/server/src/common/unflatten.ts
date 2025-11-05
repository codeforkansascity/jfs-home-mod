import { set } from 'lodash';

export function unflatten(source: any, target: any = {}): any {
  for (const [key, value] of Object.entries(source)) {
    if (value !== undefined) {
      set(target, key, value);
    }
  }
  return target;
}
