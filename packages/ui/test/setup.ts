import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

// jsdom 31.3 throws for a pointer that is not really down, and events fired by a test never are.
Element.prototype.setPointerCapture = () => {}

afterEach(() => {
  cleanup()
})
