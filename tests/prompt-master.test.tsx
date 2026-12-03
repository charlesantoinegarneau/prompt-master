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

const PANE = {
  plugin: 'prompt-master',
  component: 'Pane',
  requestId: 'prompt-master',
  props: {
    title: 'Prompt Master',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 30 },
    view: {},
  },
} as const

const answered = (text: string) => ({
  value: { isAnswered: true as const, text, usage: USAGE },
})

const REWRITE = 'PROMPT\nNOTE: Added the goal.\n---\nBetter prompt.'

test('the rewrite waits in the pane: Use this fills the box, Undo puts the draft back', async ($, on) => {
  let box = 'fix my code its broken'
  let opened = 0
  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
  on('prompt.fill', (_, e) => {
    box = e.text

    return { isFilled: true, text: box, cursor: box.length }
  })
  on('model.complete', () => answered(REWRITE))
  on('ui.open', () => {
    opened += 1

    return { value: { isPlaced: true } }
  })
  on('ui.close', () => ({ value: undefined }))

  for (const surface of ['terminal', 'desktop'] as const) {
    box = 'fix my code its broken'
    const band = await $.ui.mount({ ...BAND, surface })
    await band.press({ key: 'prompt-master' })

    // Nothing touched the draft yet: the person decides in the pane.
    expect(box).toBe('fix my code its broken')

    const pane = await $.ui.mount({ ...PANE, surface })
    expect((await pane.find({ type: 'Text', text: /What changed/ }))?.text).toBe(
      'What changed: Added the goal.',
    )
    await pane.press({ key: 'use' })
    expect(box).toBe('Better prompt.')
    await pane.unmount()

    await band.press({ key: 'undo' })
    expect(box).toBe('fix my code its broken')
    await band.unmount()
  }

  expect(opened).toBe(2)
})

test('Keep mine leaves the draft as typed', async ($, on) => {
  let fills = 0
  on('prompt.read', () => ({ value: { text: 'rough', cursor: 5 } }))
  on('prompt.fill', (_, e) => {
    fills += 1

    return { isFilled: true, text: e.text, cursor: 0 }
  })
  on('model.complete', () => answered(REWRITE))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('ui.close', () => ({ value: undefined }))

  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'prompt-master' })
  const pane = await $.ui.mount({ ...PANE, surface: 'desktop' })
  await pane.press({ key: 'keep' })

  expect(fills).toBe(0)
  expect(await band.find({ type: 'Button', key: 'undo' })).toBeUndefined()
  await pane.unmount()
  await band.unmount()
})

test('questions are asked first, and the answers reach the rewrite', async ($, on) => {
  const prompts: string[] = []
  const asked: string[] = []
  on('prompt.read', () => ({ value: { text: 'write a post', cursor: 0 } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('tool.call', (_, e) => {
    asked.push(JSON.stringify(e))

    return { result: { answers: { 'Who is it for?': 'Clients' } } }
  })
  on('model.complete', (_, e) => {
    prompts.push(e.prompt)

    return answered(
      prompts.length === 1
        ? 'QUESTIONS\nQ: Who is it for?\n- Clients\n- My team'
        : REWRITE,
    )
  })

  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'prompt-master' })

  expect(asked.length).toBe(1)
  expect(asked[0]).toContain('Skip')
  expect(prompts.length).toBe(2)
  expect(prompts[1]).toContain('Who is it for? -> Clients')
  await band.unmount()
})

test('where no pane is drawn, the rewrite goes straight in the box', async ($, on) => {
  let box = 'rough'
  on('prompt.read', () => ({ value: { text: box, cursor: 5 } }))
  on('prompt.fill', (_, e) => {
    box = e.text

    return { isFilled: true, text: box, cursor: 0 }
  })
  on('model.complete', () => answered(REWRITE))
  on('ui.open', () => ({ value: { isPlaced: false, reason: 'no-surface' } }))
  on('ui.close', () => ({ value: undefined }))

  const band = await $.ui.mount({ ...BAND, surface: 'mobile' })
  await band.press({ key: 'prompt-master' })

  expect(box).toBe('Better prompt.')
  expect((await band.find({ type: 'Button', key: 'undo' }))?.key).toBe('undo')
  await band.unmount()
})

test('an empty box, or a failed rewrite, changes nothing', async ($, on) => {
  let box = '   '
  let calls = 0
  let fills = 0
  on('prompt.read', () => ({ value: { text: box, cursor: 0 } }))
  on('ui.toast', () => ({ value: undefined }))
  on('model.complete', () => {
    calls += 1

    return {
      value: {
        isAnswered: false as const,
        reason: 'empty-reply' as const,
        usage: USAGE,
      },
    }
  })
  on('prompt.fill', (_, e) => {
    fills += 1

    return { isFilled: true, text: e.text, cursor: 0 }
  })

  const band = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await band.press({ key: 'prompt-master' })
  expect(calls).toBe(0)

  box = 'rough'
  await band.press({ key: 'prompt-master' })
  expect(calls).toBe(2)
  expect(fills).toBe(0)
  await band.unmount()
})

test('in a project thread, /prompt-master hands Claude the draft and the method', async ($, on) => {
  const queued: string[] = []
  on('session.receive', (_, e) => {
    queued.push(e.text)

    return { text: e.text }
  })

  await $.session.receive({
    origin: { kind: 'projects-relay' },
    text: '/prompt-master fix my code its broken',
  })
  expect(queued[0]?.startsWith('[Prompt Master mod]')).toBe(true)
  expect(queued[0]).toContain(
    '<rough_prompt>\nfix my code its broken\n</rough_prompt>',
  )

  // Bare: Claude asks for the draft, and no command line is left to refuse.
  await $.session.receive({
    origin: { kind: 'projects-relay' },
    text: '/prompt-master',
  })
  expect(queued[1]).toContain('no rough prompt')
  expect(queued[1]?.startsWith('/')).toBe(false)
})

test('any other relayed message, and another command, pass as they came', async ($, on) => {
  const queued: string[] = []
  on('session.receive', (_, e) => {
    queued.push(e.text)

    return { text: e.text }
  })

  for (const text of [
    'can you also add a test?',
    '/prompt-masterclass tips',
    'about /prompt-master: how does it work?',
  ]) {
    await $.session.receive({ origin: { kind: 'projects-relay' }, text })
  }

  // A peer session's message is never the person's own command.
  await $.session.receive({
    origin: { kind: 'peer' },
    text: '/prompt-master fix my code',
  })

  expect(queued).toEqual([
    'can you also add a test?',
    '/prompt-masterclass tips',
    'about /prompt-master: how does it work?',
    '/prompt-master fix my code',
  ])
})
