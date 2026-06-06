interface ParticleProps {
  ww: number
  wh: number
  x: number
  y: number
  color: {
    r: number
    g: number
    b: number
    a: number
  }
  radius?: number
}

export default class Particle {
  x: number
  y: number
  dest: { x: number; y: number }
  originPosition: { x: number; y: number }
  vx: number
  vy: number
  accX: number
  accY: number
  friction: number
  color: string
  radius: number
  radiusRef: number
  grow: number
  delete: boolean

  constructor(props: ParticleProps) {
    this.x = Math.random() * props.ww
    this.y = Math.random() * props.wh
    this.dest = {
      x: props.x,
      y: props.y,
    }
    this.originPosition = {
      x: props.x,
      y: props.y,
    }

    this.vx = (Math.random() - 0.5) * 30
    this.vy = (Math.random() - 0.5) * 30
    this.accX = 0
    this.accY = 0
    this.friction = Math.random() * 0.04 + 0.92

    this.color = `rgba(${props.color.r}, ${props.color.g}, ${props.color.b}, ${props.color.a})`
    this.radius = props.radius || Math.random() * 4 + 2
    this.radiusRef = this.radius
    this.grow = 0
    this.delete = false
  }

  destroy(byWho: unknown = null): void {
    this.delete = true;
  }

  delayedDestroy(milisec: number): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(() => {
        this.destroy()
        resolve()
      }, milisec)
    })
  }

  setNewTarget({ x, y }: { x: number; y: number }): void {
    this.dest = { x, y }
  }

  changeRadius(): void {
    if (this.grow > 0) {
      this.radius = this.radius + 0.1
    } else {
      this.radius = this.radius - 0.1
    }
  }

  render(state: { context: CanvasRenderingContext2D }): void {
    const ctx = state.context

    this.changeRadius()

    if (this.radius > this.radiusRef) {
      this.grow = -1
    }

    if (this.radius < 1.5) {
      this.grow = 1
    }

    this.accX = (this.dest.x - this.x) / 450
    this.accY = (this.dest.y - this.y) / 450
    this.vx += this.accX
    this.vy += this.accY
    this.vx *= this.friction
    this.vy *= this.friction

    this.x += this.vx
    this.y += this.vy

    ctx.fillStyle = this.color
    ctx.beginPath()
    ctx.arc(this.x, this.y, this.radius, Math.PI * 2, false)
    ctx.fill()
    ctx.closePath()
  }
}
