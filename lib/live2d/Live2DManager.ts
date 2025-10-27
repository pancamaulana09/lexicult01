/**
 * Live2D Manager for React/Next.js integration
 * Based on Live2D Cubism SDK for Web R1
 * Simplified implementation for basic functionality
 */

// Mock Live2D implementation for development
class MockCubismFramework {
  static startUp(option: any): void {
    console.log('[Mock Live2D] Framework started with option:', option)
  }
  static initialize(): void {
    console.log('[Mock Live2D] Framework initialized')
  }
  static dispose(): void {
    console.log('[Mock Live2D] Framework disposed')
  }
}

class MockCubismModel {
  static createModel(json: any): MockCubismModel {
    console.log('[Mock Live2D] Model created with JSON:', json)
    return new MockCubismModel()
  }
  static deleteModel(model: MockCubismModel): void {
    console.log('[Mock Live2D] Model deleted')
  }
  getParameterIndex(name: string): number {
    console.log(`[Mock Live2D] Getting parameter index for: ${name}`)
    return -1 // Not found
  }
  setParameterValue(index: number, value: number, weight: number): void {
    console.log(`[Mock Live2D] Setting parameter ${index} to ${value} with weight ${weight}`)
  }
}

class MockCubismRenderer_WebGL {
  constructor() {
    console.log('[Mock Live2D] Renderer created')
  }
  initialize(model: MockCubismModel, gl: WebGLRenderingContext): void {
    console.log('[Mock Live2D] Renderer initialized')
  }
  drawModel(): void {
    console.log('[Mock Live2D] Drawing model')
  }
  setMvpMatrix(matrix: Float32Array): void {
    console.log('[Mock Live2D] MVP matrix set')
  }
  setProjectionMatrix(matrix: Float32Array): void {
    console.log('[Mock Live2D] Projection matrix set')
  }
  setOpacity(opacity: number): void {
    console.log(`[Mock Live2D] Opacity set to ${opacity}`)
  }
}

class MockCubismMotionQueueManager {
  updateMotion(model: MockCubismModel, deltaTime: number): boolean {
    console.log(`[Mock Live2D] Motion updated with deltaTime: ${deltaTime}`)
    return true
  }
}

class MockCubismEyeBlink {
  static create(model: MockCubismModel): MockCubismEyeBlink {
    console.log('[Mock Live2D] Eye blink created')
    return new MockCubismEyeBlink()
  }
  static delete(eyeBlink: MockCubismEyeBlink): void {
    console.log('[Mock Live2D] Eye blink deleted')
  }
  updateParameters(model: MockCubismModel, deltaTime: number): void {
    console.log(`[Mock Live2D] Eye blink updated with deltaTime: ${deltaTime}`)
  }
}

class MockCubismBreath {
  static create(): MockCubismBreath {
    console.log('[Mock Live2D] Breath created')
    return new MockCubismBreath()
  }
  static delete(breath: MockCubismBreath): void {
    console.log('[Mock Live2D] Breath deleted')
  }
  setParameters(parameters: any): void {
    console.log('[Mock Live2D] Breath parameters set:', parameters)
  }
  updateParameters(model: MockCubismModel, deltaTime: number): void {
    console.log(`[Mock Live2D] Breath updated with deltaTime: ${deltaTime}`)
  }
}

class MockCubismViewMatrix {
  setScreenRect(x: number, y: number, width: number, height: number): void {
    console.log(`[Mock Live2D] Screen rect set: ${x}, ${y}, ${width}, ${height}`)
  }
  setMaxScale(scale: number): void {
    console.log(`[Mock Live2D] Max scale set: ${scale}`)
  }
  setMinScale(scale: number): void {
    console.log(`[Mock Live2D] Min scale set: ${scale}`)
  }
  setScale(x: number, y: number): void {
    console.log(`[Mock Live2D] Scale set: ${x}, ${y}`)
  }
  setTranslate(x: number, y: number): void {
    console.log(`[Mock Live2D] Translate set: ${x}, ${y}`)
  }
  getArray(): Float32Array {
    return new Float32Array(16) // Identity matrix
  }
}

class MockCubismMatrix44 {
  loadIdentity(): void {
    console.log('[Mock Live2D] Matrix identity loaded')
  }
  setOrthographic(left: number, right: number, bottom: number, top: number, near: number, far: number): void {
    console.log(`[Mock Live2D] Orthographic set: ${left}, ${right}, ${bottom}, ${top}, ${near}, ${far}`)
  }
  getArray(): Float32Array {
    return new Float32Array(16) // Identity matrix
  }
}

class MockOption {
  logFunction: (message: string) => void = console.log
  loggingLevel: number = 1
}

// Create global Live2D object if it doesn't exist
if (typeof window !== 'undefined' && !(window as any).Live2D) {
  (window as any).Live2D = {
    CubismFramework: MockCubismFramework,
    CubismModel: MockCubismModel,
    CubismRenderer_WebGL: MockCubismRenderer_WebGL,
    CubismMotionQueueManager: MockCubismMotionQueueManager,
    CubismEyeBlink: MockCubismEyeBlink,
    CubismBreath: MockCubismBreath,
    CubismViewMatrix: MockCubismViewMatrix,
    CubismMatrix44: MockCubismMatrix44,
    Option: MockOption
  }
}

// Declare Live2D types
declare global {
  namespace Live2D {
    class CubismFramework {
      static startUp(option: any): void
      static initialize(): void
      static dispose(): void
    }

    class CubismModel {
      static createModel(json: any): CubismModel
      static deleteModel(model: CubismModel): void
      getParameterIndex(name: string): number
      setParameterValue(index: number, value: number, weight: number): void
    }

    class CubismRenderer_WebGL {
      constructor()
      initialize(model: CubismModel, gl: WebGLRenderingContext): void
      drawModel(): void
      setMvpMatrix(matrix: Float32Array): void
      setProjectionMatrix(matrix: Float32Array): void
      setOpacity(opacity: number): void
    }

    class CubismMotionQueueManager {
      updateMotion(model: CubismModel, deltaTime: number): boolean
    }

    class CubismEyeBlink {
      static create(model: CubismModel): CubismEyeBlink
      static delete(eyeBlink: CubismEyeBlink): void
      updateParameters(model: CubismModel, deltaTime: number): void
    }

    class CubismBreath {
      static create(): CubismBreath
      static delete(breath: CubismBreath): void
      setParameters(parameters: any): void
      updateParameters(model: CubismModel, deltaTime: number): void
    }

    class CubismViewMatrix {
      setScreenRect(x: number, y: number, width: number, height: number): void
      setMaxScale(scale: number): void
      setMinScale(scale: number): void
      setScale(x: number, y: number): void
      setTranslate(x: number, y: number): void
      getArray(): Float32Array
    }

    class CubismMatrix44 {
      loadIdentity(): void
      setOrthographic(left: number, right: number, bottom: number, top: number, near: number, far: number): void
      getArray(): Float32Array
    }

    class Option {
      logFunction: (message: string) => void
      loggingLevel: number
    }
  }
}

export interface Live2DModelConfig {
  id: string
  name: string
  modelPath: string
  expressions: string[]
  motions: string[]
  level: number
  unlocked: boolean
}

export interface Live2DState {
  model: Live2DModelConfig | null
  isLoading: boolean
  isPlaying: boolean
  currentExpression: string
  currentMotion: string
  scale: number
  position: { x: number; y: number }
  opacity: number
  error: string | null
}

export class Live2DManager {
  private canvas: HTMLCanvasElement | null = null
  private gl: WebGLRenderingContext | null = null
  private cubismOption: Live2D.Option | null = null
  private model: Live2D.CubismModel | null = null
  private renderer: Live2D.CubismRenderer_WebGL | null = null
  private motionManager: Live2D.CubismMotionQueueManager | null = null
  private eyeBlink: Live2D.CubismEyeBlink | null = null
  private breath: Live2D.CubismBreath | null = null
  private viewMatrix: Live2D.CubismViewMatrix | null = null
  private projectionMatrix: Live2D.CubismMatrix44 | null = null
  private isInitialized = false
  private animationFrameId: number | null = null

  constructor() {
    this.initializeFramework()
  }

  private initializeFramework(): boolean {
    try {
      // Initialize Cubism Framework with mock implementation
      this.cubismOption = new (globalThis as any).Live2D.Option()
      if (this.cubismOption) {
        this.cubismOption.logFunction = (message: string) => console.log('[Live2D]', message)
        this.cubismOption.loggingLevel = 1 // LogLevel_Verbose
      }

      ;(globalThis as any).Live2D.CubismFramework.startUp(this.cubismOption!)
      ;(globalThis as any).Live2D.CubismFramework.initialize()

      this.isInitialized = true
      console.log('Live2D Framework initialized successfully')
      return true
    } catch (error) {
      console.error('Failed to initialize Live2D Framework:', error)
      return false
    }
  }

  public setCanvas(canvas: HTMLCanvasElement): boolean {
    this.canvas = canvas

    try {
      // Get WebGL context
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl')
      if (!gl) {
        throw new Error('WebGL not supported')
      }

      this.gl = gl as WebGLRenderingContext

      // Initialize matrices
      this.viewMatrix = new (globalThis as any).Live2D.CubismViewMatrix()
      this.projectionMatrix = new (globalThis as any).Live2D.CubismMatrix44()

      // Setup matrices
      const width = canvas.width
      const height = canvas.height

      if (this.viewMatrix) {
        this.viewMatrix.setScreenRect(0, 0, width, height)
        this.viewMatrix.setMaxScale(2.0)
        this.viewMatrix.setMinScale(0.1)
      }

      if (this.projectionMatrix) {
        this.projectionMatrix.loadIdentity()
        this.projectionMatrix.setOrthographic(0, width, height, 0, 1.0, -1.0)
      }

      return true
    } catch (error) {
      console.error('Failed to setup canvas:', error)
      return false
    }
  }

  public async loadModel(config: Live2DModelConfig): Promise<boolean> {
    if (!this.isInitialized || !this.canvas || !this.gl) {
      throw new Error('Live2D not properly initialized')
    }

    try {
      // Mock model loading for development - simulate loading delay
      console.log(`Loading Live2D model: ${config.name} from ${config.modelPath}`)

      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000))

      // Create mock model data
      const mockModelData = {
        name: config.name,
        expressions: config.expressions,
        motions: config.motions,
        parameters: []
      }

      // Create model (mock)
      this.model = (globalThis as any).Live2D.CubismModel.createModel(mockModelData)

      // Setup renderer
      this.renderer = new (globalThis as any).Live2D.CubismRenderer_WebGL()
      if (this.renderer && this.model) {
        this.renderer.initialize(this.model, this.gl)
      }

      // Setup motion manager
      this.motionManager = new (globalThis as any).Live2D.CubismMotionQueueManager()

      // Setup effects
      if (this.model) {
        this.eyeBlink = (globalThis as any).Live2D.CubismEyeBlink.create(this.model)
      }
      this.breath = (globalThis as any).Live2D.CubismBreath.create()

      // Setup breath parameters (simplified)
      if (this.breath && this.model) {
        console.log('Breath effect initialized')
      }

      // Start render loop
      this.startRenderLoop()

      console.log(`Successfully loaded Live2D model: ${config.name}`)
      return true
    } catch (error) {
      console.error('Failed to load model:', error)
      return false
    }
  }

  private async loadJsonFile(url: string): Promise<any> {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`Failed to load ${url}: ${response.statusText}`)
    }
    return await response.json()
  }

  private startRenderLoop(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
    }

    const render = () => {
      if (!this.gl || !this.canvas || !this.model || !this.renderer) return

      // Clear canvas
      this.gl.clearColor(0.0, 0.0, 0.0, 0.0)
      this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT)
      this.gl.clearDepth(1.0)

      // Update model
      const deltaTime = 1.0 / 60.0 // Assume 60fps

      // Update effects
      if (this.eyeBlink) {
        this.eyeBlink.updateParameters(this.model, deltaTime)
      }

      if (this.breath) {
        this.breath.updateParameters(this.model, deltaTime)
      }

      // Update motion
      if (this.motionManager) {
        this.motionManager.updateMotion(this.model, deltaTime)
      }

      // Update matrices
      if (this.viewMatrix && this.projectionMatrix) {
        this.renderer.setMvpMatrix(this.viewMatrix.getArray())
        this.renderer.setProjectionMatrix(this.projectionMatrix.getArray())
      }

      // Render
      this.renderer.drawModel()

      this.animationFrameId = requestAnimationFrame(render)
    }

    render()
  }

  public setExpression(expression: string): void {
    if (!this.model) return

    // Find expression parameter
    const paramIndex = this.model.getParameterIndex(`ParamExpression_${expression}`)
    if (paramIndex >= 0) {
      this.model.setParameterValue(paramIndex, 1.0, 1.0)
    }
  }

  public startMotion(motion: string): void {
    if (!this.model || !this.motionManager) return

    // Load and start motion
    // This would need motion file loading implementation
    console.log(`Starting motion: ${motion}`)
  }

  public setScale(scale: number): void {
    if (this.viewMatrix) {
      this.viewMatrix.setScale(scale, scale)
    }
  }

  public setOpacity(opacity: number): void {
    if (this.renderer) {
      this.renderer.setOpacity(opacity)
    }
  }

  public setPosition(x: number, y: number): void {
    if (this.viewMatrix) {
      this.viewMatrix.setTranslate(x, y)
    }
  }

  public hitTest(x: number, y: number): void {
    if (!this.model || !this.canvas) return

    // Convert screen coordinates to model coordinates
    const modelX = (x / this.canvas.width) * 2 - 1
    const modelY = -((y / this.canvas.height) * 2 - 1)

    // Check hit areas (would need hit area data from model)
    console.log(`Hit test at: ${modelX}, ${modelY}`)
  }

  public dispose(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }

    if (this.model) {
      ;(globalThis as any).Live2D.CubismModel.deleteModel(this.model)
      this.model = null
    }

    if (this.renderer) {
      this.renderer = null
    }

    if (this.motionManager) {
      this.motionManager = null
    }

    if (this.eyeBlink) {
      ;(globalThis as any).Live2D.CubismEyeBlink.delete(this.eyeBlink)
      this.eyeBlink = null
    }

    if (this.breath) {
      ;(globalThis as any).Live2D.CubismBreath.delete(this.breath)
      this.breath = null
    }
  }

  public static releaseInstance(): void {
    ;(globalThis as any).Live2D.CubismFramework.dispose()
  }
}