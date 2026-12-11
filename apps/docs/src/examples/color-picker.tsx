/* eslint-disable no-restricted-syntax -- the picker works on literal user colours */
import { ColorPicker } from '@avalancheteam1/ui/color-picker'
import { useState } from 'react'

export const meta = {
  group: 'Forms',
  name: 'ColorPicker',
  description: 'Swatch grid with a hex input (#rgb or #rrggbb) and the native colour picker.',
}

export function ColorPickerExample() {
  const [color, setColor] = useState('#3b82f6')
  return <ColorPicker value={color} onValueChange={setColor} />
}

export function SwatchesOnlyExample() {
  const [color, setColor] = useState('#0f766e')
  return <ColorPicker value={color} onValueChange={setColor} allowCustom={false} swatches={['#0f766e', '#b45309', '#1d4ed8', '#be123c']} />
}
