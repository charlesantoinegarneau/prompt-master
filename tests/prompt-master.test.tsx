import { expect, test } from 'claude-code/testing'

const USAGE = {
  input_tokens: 0,
  output_tokens: 0,
  cache_read_input_tokens: 0,
  cache_creation_input_tokens: 0,
}

const BAND = {
  plugin: 'prompt-master',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 5,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 5 },
    view: {},
  },
} as const

test('one press rewrites the draft in the box, and Undo puts it back', async ($, on) => {
  let box = 'fix my code its broken'
  const asked: string[] = []
  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
  on('prompt.fill', (_, e) => {
    box = e.text

    return { isFilled: true, text: box, cursor: box.length }
  })
  on('model.complete', (_, e) => {
    asked.push(JSON.stringify(e))

    return {
      value: {
        isAnswered: true as const,
        text: '  Better prompt.  ',
        usage: USAGE,
      },
    }
  })

  for (const surface of ['terminal', 'desktop', 'mobile'] as const) {
    box = 'fix my code its broken'
    const ui = await $.ui.mount({ ...BAND, surface })
    await ui.press({ key: 'prompt-master' })
    expect(box).toBe('Better prompt.')
    expect(asked.at(-1)).toContain('fix my code its broken')

    await ui.press({ key: 'undo' })
    expect(box).toBe('fix my code its broken')
    await ui.unmount()
  }
})

test('an empty box asks the model nothing', async ($, on) => {
  let calls = 0
  let fills = 0
  on('prompt.read', () => ({ value: { text: '   ', cursor: 0 } }))
  on('ui.toast', () => ({ value: undefined }))
  on('model.complete', () => {
    calls += 1

    return { value: { isAnswered: false as const, reason: 'empty-reply' as const, usage: USAGE } }
  })
  on('prompt.fill', (_, e) => {
    fills += 1

    return { isFilled: true, text: e.text, cursor: 0 }
  })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'prompt-master' })
  expect(calls).toBe(0)
  expect(fills).toBe(0)
  await ui.unmount()
})

test('a failed rewrite leaves the draft as typed', async ($, on) => {
  let fills = 0
  on('prompt.read', () => ({ value: { text: 'rough', cursor: 5 } }))
  on('ui.toast', () => ({ value: undefined }))
  on('model.complete', () => ({
    value: { isAnswered: false as const, reason: 'empty-reply' as const, usage: USAGE },
  }))
  on('prompt.fill', (_, e) => {
    fills += 1

    return { isFilled: true, text: e.text, cursor: 0 }
  })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'prompt-master' })
  expect(fills).toBe(0)
  expect(await ui.find({ type: 'Button', key: 'undo' })).toBeUndefined()
  await ui.unmount()
})
