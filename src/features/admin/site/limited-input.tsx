'use client';

import { TextInput } from '@astryxdesign/core/TextInput';
import type { ComponentProps } from 'react';

/**
 * A one-line field with the API's length limit: typing stops at it and the count shows under the
 * label (TextInput has no counter of its own). Counted in code points, as the API counts.
 */
export function LimitedInput({ limit, value, onChange, description, ...rest }: Omit<ComponentProps<typeof TextInput>, 'onChange'> & { limit: number; onChange: (value: string) => void }) {
  const count = `${[...value].length}/${limit}`;
  return <TextInput {...rest} value={value} description={description ? `${description} ${count}` : count} onChange={(next) => onChange([...next].slice(0, limit).join(''))} />;
}
