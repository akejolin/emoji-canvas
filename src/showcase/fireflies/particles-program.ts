import Particle from './particle'
import { randomNumBetween } from './helpers'
import {
  addInterval as aIntv,
  removeInterval,
} from './interval-handler'

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

function shuffle<T>(array: T[]): T[] {
  let currentIndex = array.length
  let temporaryValue: T
  let randomIndex: number

  while (0 !== currentIndex) {
    randomIndex = Math.floor(Math.random() * currentIndex)
    currentIndex -= 1
    temporaryValue = array[currentIndex]
    array[currentIndex] = array[randomIndex]
    array[randomIndex] = temporaryValue
  }

  return array
}

interface ScreenState {
  width: number
  height: number
  ratio: number
  size: 'L' | 'S'
}

interface ProgramState {
  context: CanvasRenderingContext2D
  screen: ScreenState
  tilt?: number
}

interface ParticleProgramProps {
  text: string
  emojis: string[]
  position: {
    x: number
    y: number
  }
  create: (item: any, group: string) => void
  ctx: CanvasRenderingContext2D
}

export default class ParticlesProgram {
  particles: Particle[] = []
  preparticles: Particle[] = []
  text: string
  type: string
  hasStarted: boolean
  tilt: number
  delete: boolean
  emojis: string[]

  // ---------------------------------------------------
  constructor(props: ParticleProgramProps) {
    this.particles = []
    this.preparticles = []
    this.text = props.text
    this.type = 'text'
    this.hasStarted = false
    this.tilt = 0
    this.delete = false
    this.emojis = props.emojis
  }

  getFont(width: number): string {
    const fontBase = 1000
    const fontSize = 200
    const ratio = fontSize / fontBase
    const size = width * ratio
    return (size | 0) + 'px helvetica'
  }

  async drawText(state: ProgramState, text: string): Promise<void> {
    const ctx = state.context
    const { width, height } = state.screen

    return new Promise((resolve) => {
      ctx.save()
      ctx.clearRect(0, 0, width, height)
      ctx.font = this.getFont(width)
      ctx.textAlign = 'center'
      ctx.fillText(text, width / 2, height / 2 + 250 / 2)
      ctx.restore()
      resolve()
    })
  }

  async createNew(state: ProgramState, text: string): Promise<Particle[]> {
    const ctx = state.context
    await this.drawText(state, text || this.text)
    const { width, height } = state.screen

    const imageData = ctx.getImageData(0, 0, width, height)
    const data = imageData.data
    ctx.clearRect(0, 0, width, height)
    ctx.globalCompositeOperation = 'screen'
    const particles: Particle[] = []

    const getColorIndicesForCoord = (x: number, y: number, widthValue: number) => {
      const red = y * (widthValue * 4) + x * 4
      return [red, red + 1, red + 2, red + 3]
    }

    const radiusDelta = state.screen.size === 'L' ? state.screen.ratio * 3 : 0.1

    for (let i = 0; i < width; i += Math.round(width / 150)) {
      for (let j = 0; j < height; j += Math.round(width / 150)) {
        const colorIndices = getColorIndicesForCoord(i, j, width)
        const [redIndex, greenIndex, blueIndex, alphaIndex] = colorIndices
        if (data[((i + j * width) * 4) + 3] > 150) {
          particles.push(
            new Particle({
              x: i,
              y: j,
              ww: width,
              wh: height,
              color: {
                r: data[redIndex],
                g: data[greenIndex],
                b: data[blueIndex],
                a: data[alphaIndex],
              },
              radius: Math.random() * radiusDelta + 2,
            }),
          )
        }
      }
    }
    ctx.restore()
    return particles
  }

  async init(state: ProgramState, text = this.emojis[Math.floor(randomNumBetween(0, this.emojis.length - 1))]): Promise<void> {
    this.preparticles = await this.createNew(state, text)
    this.startAddParticlesToRender(state)
  }

  async startAddParticlesToRender(state: ProgramState): Promise<void> {
    let { particles, preparticles } = this
    preparticles = shuffle(preparticles)

    let i = preparticles.length
    let maxdelay = 1200

    while (i > 0) {
      i--
      const particle = preparticles[i]
      maxdelay = Math.max(50, maxdelay - 6)
      this.delay(randomNumBetween(0, maxdelay), () => {
        particles.push(particle)
      })
    }

    wait(3000).then(() => {
      this.newAction(state)
    })
  }

  async deleteParticlesViaRender(state: ProgramState): Promise<void> {
    let { particles } = this
    particles = shuffle(particles)
    let pi = particles.length

    let maxdelay = 2000

    const promiseMove = (index: number, d: number): Promise<void> =>
      new Promise((resolve) => {
        particles[index].setNewTarget({
          x: particles[index].originPosition.x + randomNumBetween(0 - (particles[index].x + 200), particles[index].x + 200),
          y: particles[index].originPosition.y + randomNumBetween(0 - (particles[index].y + 200), particles[index].y + 200),
        })
        setTimeout(() => resolve(), randomNumBetween(0, d))
      })

    removeInterval('time-to-remove')
    aIntv('time-to-remove', 500, async () => {
      removeInterval('time-to-remove')
      const promises: Promise<void>[] = []
      while (pi > 0) {
        pi -= 1
        maxdelay = maxdelay > 0 ? maxdelay - 1 : 0
        promiseMove(pi, 2)
        promises.push(particles[pi].delayedDestroy(randomNumBetween(0, 1000)))
      }
      await Promise.all(promises)
      await wait(500)
      this.init(state)
    })
  }

  deleteAll(group: string): void {
    const { particles } = this
    let ip = particles.length
    while (ip > 0) {
      ip -= 1
      particles[ip].delete = true
    }
  }

  delay(ms: number, callback: () => void): void {
    setTimeout(callback, ms)
  }

  newAction(state: ProgramState): void {
    let particles = this.particles
    let pi = particles.length
    let rounds = 0

    const moveToNewTarget = async (): Promise<void> => {
      rounds += 1
      particles = shuffle(particles)

      const approxFontSize = Math.round(250 / 2)
      const deltaX = randomNumBetween(Math.round(0 - (state.screen.width / 2 - approxFontSize)), Math.round(state.screen.width / 2 - approxFontSize))
      const deltaY = randomNumBetween(Math.round(0 - (state.screen.height / 2 - approxFontSize)), Math.round(state.screen.height / 2 - approxFontSize))

      const promiseShape = (index: number, d: number): Promise<void> =>
        new Promise((resolve) => {
          particles[index].setNewTarget({
            x: particles[index].originPosition.x + deltaX,
            y: particles[index].originPosition.y + deltaY,
          })
          setTimeout(() => resolve(), randomNumBetween(0, d))
        })
      const promiseMove = (index: number, d: number): Promise<void> =>
        new Promise((resolve) => {
          particles[index].setNewTarget({
            x: particles[index].originPosition.x + randomNumBetween(-deltaX, deltaX),
            y: particles[index].originPosition.y + randomNumBetween(-deltaY, deltaY),
          })
          setTimeout(() => resolve(), randomNumBetween(0, d))
        })

      let maxdelay = 8000

      removeInterval('time-to-move')
      aIntv('time-to-move', 500, () => {
        removeInterval('time-to-move')
        pi = particles.length
        while (pi > 0) {
          pi -= 1
          maxdelay = maxdelay > 0 ? maxdelay - 1 : 0
          promiseMove(pi, maxdelay)
        }
      })
      removeInterval('time-to-shape')
      aIntv('time-to-shape', 1000, () => {
        removeInterval('time-to-shape')
        pi = particles.length
        while (pi > 0) {
          pi -= 1
          maxdelay = maxdelay > 0 ? maxdelay - 1 : 0
          promiseShape(pi, maxdelay)
        }
      })

      removeInterval('time-for-next-round')
      aIntv('time-for-next-round', 15000, () => {
        removeInterval('time-for-next-round')
        if (rounds > 2) {
          this.deleteParticlesViaRender(state)
        } else {
          moveToNewTarget()
        }
      })
    }
    moveToNewTarget()
  }

  setTilt(value: number): void {
    this.tilt = value
  }

  render(state: ProgramState): void {
    const { width, height } = state.screen
    const ctx = state.context

    if (state.tilt !== this.tilt) {
      this.setTilt(state.tilt ?? 0)
    }

    ctx.clearRect(0, 0, width, height)

    const { particles } = this
    let ip = particles.length
    while (ip > 0) {
      ip -= 1
      if (particles[ip].delete === true) {
        particles.splice(ip, 1)
      } else {
        particles[ip].render(state)
      }
    }
  }
}
