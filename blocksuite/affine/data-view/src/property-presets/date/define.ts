import { format } from 'date-fns/format';
import zod from 'zod';

import { t } from '../../core/logical/type-presets.js';
import { propertyType } from '../../core/property/property-config.js';
import { parseDateInput } from '../../core/utils/date-format.js';
export const datePropertyType = propertyType('date');
export const datePropertyModelConfig = datePropertyType.modelConfig({
  name: 'Date',
  propertyData: {
    schema: zod.object({}),
    default: () => ({}),
  },
  jsonValue: {
    schema: zod.number().nullable(),
    isEmpty: () => false,
    type: () => t.date.instance(),
  },
  rawValue: {
    schema: zod.number().nullable(),
    default: () => null,
    toString: ({ value }) => (value != null ? format(value, 'yyyy-MM-dd') : ''),
    fromString: ({ value }) => {
      // [custom] accept DD.MM.YYYY and other common formats when pasting
      const date = parseDateInput(value);
      return { value: date ? date.getTime() : null };
    },
    toJson: ({ value }) => value,
    fromJson: ({ value }) => value,
  },
});
