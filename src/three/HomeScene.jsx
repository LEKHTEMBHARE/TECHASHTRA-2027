import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { MeshSurfaceSampler } from 'three/addons/math/MeshSurfaceSampler.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { createPortal } from 'react-dom'
import { gsap } from 'gsap'
import * as THREE from 'three'
import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { HERO_OBJECT, HOLD_OBJECT, HOLD_TEXT, INTRO_OBJECTS, INTRO_TEXTS, MORPH, START } from '../config/intro.js'

const INTRO_KEY = 'techalfa-home-intro-v4'
const SHAPE_NAMES = [...INTRO_OBJECTS, ...INTRO_TEXTS]
const OBJECT_COUNT = INTRO_OBJECTS.length
const PALETTE = [
  [34 / 255, 229 / 255, 1],
  [59 / 255, 91 / 255, 1],
  [138 / 255, 63 / 255, 252 / 255],
  [224 / 255, 64 / 255, 251 / 255],
]

const VERTEX_SHADER = `
  attribute vec3 aPosA;
  attribute vec3 aPosB;
  attribute vec3 aTextTarget;
  attribute vec3 aSeed;
  attribute vec3 aColor;
  attribute float aIsTitle;
  attribute float aAnchor;
  uniform float uMorph;
  uniform float uFromText;
  uniform float uToText;
  uniform float uObjectScale;
  uniform float uAssemble;
  uniform float uBurst;
  uniform float uReveal;
  uniform float uRevealActive;
  uniform float uTime;
  uniform float uHover;
  uniform float uHeroCenter;
  uniform float uTitleReveal;
  uniform float uTitleAlpha;
  uniform float uScan;
  uniform vec2 uCenter;
  uniform vec2 uPointer;
  uniform vec2 uCameraOffset;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vTitle;
  varying float vScan;
  varying float vReveal;
  varying float vAnchor;
  vec3 logoRamp(float y, float z) {
    float t = clamp((y * 0.45 + z * 0.12 + 1.15) / 2.3, 0.0, 0.9999);
    vec3 cyan = vec3(0.133, 0.898, 1.0);
    vec3 blue = vec3(0.231, 0.357, 1.0);
    vec3 violet = vec3(0.541, 0.247, 0.988);
    vec3 magenta = vec3(0.878, 0.251, 0.984);
    if (t < 0.3333) return mix(cyan, blue, t * 3.0);
    if (t < 0.6666) return mix(blue, violet, (t - 0.3333) * 3.0);
    return mix(violet, magenta, (t - 0.6666) * 3.0);
  }
  void main() {
    float textBlend = mix(uFromText, uToText, uMorph);
    vec3 fromPosition = mix(aPosA * uObjectScale, aPosA, uFromText);
    vec3 toPosition = mix(aPosB * uObjectScale, aPosB, uToText);
    vec3 localPosition = mix(fromPosition, toPosition, uMorph);

    float yaw = clamp(0.055 * sin(uTime * 0.3) + uCameraOffset.x, -0.44, 0.44) * (1.0 - textBlend);
    float pitch = (uCameraOffset.y + 0.025 * sin(uTime * 0.23)) * (1.0 - textBlend);
    float cosYaw = cos(yaw);
    float sinYaw = sin(yaw);
    vec3 rotated = vec3(
      localPosition.x * cosYaw - localPosition.z * sinYaw,
      localPosition.y,
      localPosition.x * sinYaw + localPosition.z * cosYaw
    );
    float cosPitch = cos(pitch);
    float sinPitch = sin(pitch);
    rotated = vec3(
      rotated.x,
      rotated.y * cosPitch - rotated.z * sinPitch,
      rotated.y * sinPitch + rotated.z * cosPitch
    );
    rotated.y += sin(uTime * 0.8) * 4.0 * (1.0 - textBlend);

    vec3 titlePosition = mix(aSeed * 160.0, aTextTarget, uTitleReveal);
    vec3 shapePosition = mix(aSeed * 110.0, rotated, uAssemble);
    if (aAnchor > 0.5) shapePosition = mix(vec3(0.0), rotated, uAssemble);
    vec3 curl = vec3(
      sin(aSeed.y * 5.0 + uTime * 2.0),
      sin(aSeed.z * 5.0 - uTime * 1.7),
      cos(aSeed.x * 5.0 + uTime * 1.4)
    ) * uBurst * 9.0;
    shapePosition += aSeed * uBurst * mix(72.0, 40.0, textBlend) + curl;
    vec2 heroCenter = uCenter * uHeroCenter;
    vec3 position = mix(shapePosition, titlePosition, aIsTitle);
    position.xy += heroCenter * (1.0 - aIsTitle);
    position.xy += uCameraOffset * 12.0;

    vec2 pointerDelta = position.xy - uPointer;
    float pointerDistance = length(pointerDelta);
    float repel = (1.0 - smoothstep(0.0, 90.0, pointerDistance)) * 20.0;
    position.xy += normalize(pointerDelta + vec2(0.0001)) * repel;
    if (aAnchor > 0.5 && uAssemble < 0.025) position = vec3(0.0);

    vReveal = length(localPosition);
    vScan = localPosition.y;
    vColor = mix(logoRamp(localPosition.y, localPosition.z), aColor, aIsTitle);
    vColor = mix(vColor, vec3(1.0), uHover * 0.2);
    vColor = mix(vColor, vec3(0.88, 0.2, 1.0), uBurst * 0.18);
    vAlpha = 1.0;
    vTitle = aIsTitle;
    vAnchor = aAnchor;
    float scanPosition = mod(uScan, 6.0) / 6.0 * 3.2 - 1.6;
    vScan = abs(localPosition.y - scanPosition);

    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    float pointSize = mix(3.2, 2.0, aIsTitle);
    float centerPulse = aAnchor > 0.5 && uAssemble < 0.025 ? 1.0 + 0.35 * sin(uTime * 6.28) : 1.0;
    gl_PointSize = pointSize * centerPulse * (1.0 + uHover * 0.35) * (700.0 / max(1.0, -gl_Position.z));
  }
`

const FRAGMENT_SHADER = `
  uniform float uTime;
  uniform float uReveal;
  uniform float uRevealActive;
  uniform float uBloom;
  uniform vec3 uBloomColor;
  uniform float uTitleAlpha;
  uniform float uHover;
  uniform float uScan;
  uniform float uAssemble;
  varying vec3 vColor;
  varying float vAlpha;
  varying float vTitle;
  varying float vScan;
  varying float vReveal;
  varying float vAnchor;
  void main() {
    vec2 point = gl_PointCoord - 0.5;
    float radius = length(point);
    if (radius > 0.5) discard;
    if (uAssemble < 0.025 && vAnchor < 0.5 && vTitle < 0.5) discard;
    if (uRevealActive > 0.5 && vTitle < 0.5 && vAnchor < 0.5 && vReveal > uReveal) discard;
    float sprite = 1.0 - smoothstep(0.22, 0.5, radius);
    float shimmer = 0.88 + 0.12 * sin(uTime * 2.0 + gl_FragCoord.x * 0.013 + gl_FragCoord.y * 0.01);
    float scanGlow = (1.0 - smoothstep(0.015, 0.12, vScan)) * (1.0 - vTitle) * sin(uTime * 0.3 + uScan) * 0.3;
    vec3 color = mix(vColor, uBloomColor, uBloom * 0.58);
    color += scanGlow;
    float alpha = sprite * shimmer * vAlpha * (0.82 + uHover * 0.2);
    if (vTitle > 0.5) alpha *= uTitleAlpha;
    gl_FragColor = vec4(color, alpha);
  }
`

const makeRandom = (seed) => {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
}

function createPart(geometry, position, rotation = [0, 0, 0], scale = [1, 1, 1]) {
  geometry.scale(...scale)
  geometry.rotateX(rotation[0])
  geometry.rotateY(rotation[1])
  geometry.rotateZ(rotation[2])
  geometry.translate(...position)
  return geometry
}

function buildLaptop() {
  const parts = [
    createPart(new THREE.BoxGeometry(2.35, 0.13, 1.52), [0, -0.47, 0.16]),
    createPart(new THREE.BoxGeometry(2.26, 1.48, 0.12), [0, 0.27, -0.57], [-0.08, 0, 0]),
    createPart(new THREE.BoxGeometry(2.04, 1.22, 0.035), [0, 0.27, -0.49], [-0.08, 0, 0]),
    createPart(new THREE.BoxGeometry(0.55, 0.025, 0.37), [0, -0.385, 0.54]),
  ]
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 11; column += 1) {
      parts.push(createPart(new THREE.BoxGeometry(0.13, 0.025, 0.11), [-0.82 + column * 0.164, -0.37, -0.34 + row * 0.15]))
    }
  }
  parts.push(createPart(new THREE.BoxGeometry(0.16, 0.025, 0.11), [-0.12, -0.37, 0.35]))
  return parts
}

function makeNormalizedGeometry(name) {
  const partsByName = {
    laptop: buildLaptop,
  }
  const parts = partsByName[name]().filter((geometry) => geometry.isBufferGeometry)
  const geometry = mergeGeometries(parts, false)
  for (const part of parts) part.dispose()
  if (!geometry) throw new Error(`Could not merge procedural ${name} geometry`)
  geometry.computeBoundingBox()
  const center = geometry.boundingBox.getCenter(new THREE.Vector3())
  const size = geometry.boundingBox.getSize(new THREE.Vector3())
  const scale = 2.7 / Math.max(size.x, size.y, size.z)
  geometry.translate(-center.x, -center.y, -center.z)
  geometry.scale(scale, scale, scale)
  geometry.computeVertexNormals()
  return geometry
}

function writeColorRamp(target, index, y, z) {
  const t = THREE.MathUtils.clamp((y * 0.45 + z * 0.12 + 1.15) / 2.3, 0, 0.9999)
  const scaled = t * (PALETTE.length - 1)
  const lowerIndex = Math.floor(scaled)
  const mix = scaled - lowerIndex
  const lower = PALETTE[lowerIndex]
  const upper = PALETTE[lowerIndex + 1]
  const offset = index * 3
  target[offset] = THREE.MathUtils.lerp(lower[0], upper[0], mix)
  target[offset + 1] = THREE.MathUtils.lerp(lower[1], upper[1], mix)
  target[offset + 2] = THREE.MathUtils.lerp(lower[2], upper[2], mix)
}

function sampleSurface(geometry, count, seed) {
  const positions = new Float32Array(count * 3)
  const random = makeRandom(seed)
  const samplerMaterial = new THREE.MeshBasicMaterial()
  const sampler = new MeshSurfaceSampler(new THREE.Mesh(geometry, samplerMaterial))
    .setRandomGenerator(random)
    .build()
  const edges = new THREE.EdgesGeometry(geometry, 14)
  const edgePositions = edges.getAttribute('position')
  const edgeCount = edgePositions.count
  const contourCount = Math.floor(count * 0.22)
  const point = new THREE.Vector3()
  for (let i = 0; i < count; i += 1) {
    const offset = i * 3
    if (i < contourCount && edgeCount > 0) {
      const edgeIndex = Math.floor(random() * edgeCount)
      point.fromBufferAttribute(edgePositions, edgeIndex)
    } else {
      sampler.sample(point)
    }
    positions[offset] = point.x
    positions[offset + 1] = point.y
    positions[offset + 2] = point.z
  }
  edges.dispose()
  samplerMaterial.dispose()
  return positions
}

function sampleText(text, count, width, height, fontFamily, seed, lineOverride = null) {
  const scale = 2
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(256, Math.floor(width * scale))
  canvas.height = Math.max(128, Math.floor(height * scale))
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Could not create the Home text sampling canvas')
  context.clearRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#fff'
  context.textAlign = 'center'
  context.textBaseline = 'middle'
  const isMobile = width < 600
  const lines = lineOverride ?? (isMobile && text === 'Code For Simples' ? ['Code For', 'Simples'] : [text])
  const fontSize = Math.min(canvas.width * (isMobile ? 0.15 : 0.105), canvas.height * (lines.length > 1 ? 0.31 : 0.58))
  context.font = `900 ${fontSize}px ${fontFamily}`
  const lineHeight = fontSize * 1.02
  const startY = canvas.height / 2 - ((lines.length - 1) * lineHeight) / 2
  lines.forEach((line, index) => {
    context.fillText(line, canvas.width / 2, startY + index * lineHeight, canvas.width * 0.82)
  })
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
  const lit = []
  for (let y = 0; y < canvas.height; y += 2) {
    for (let x = 0; x < canvas.width; x += 2) {
      const alpha = pixels[(y * canvas.width + x) * 4 + 3]
      if (alpha > 96) lit.push([x, y])
    }
  }
  if (!lit.length) throw new Error(`No pixels were sampled for the Home text "${text}"`)
  const positions = new Float32Array(count * 3)
  const random = makeRandom(seed)
  for (let i = 0; i < count; i += 1) {
    const pixel = lit[Math.floor(random() * lit.length)]
    const offset = i * 3
    positions[offset] = (pixel[0] / scale - width / 2) * 0.92
    positions[offset + 1] = (height / 2 - pixel[1] / scale) * 0.92
    positions[offset + 2] = (random() - 0.5) * 8
  }
  return positions
}

function sampleTitle(text, count, sourceElement) {
  const style = window.getComputedStyle(sourceElement)
  const rect = sourceElement.getBoundingClientRect()
  const width = Math.min(window.innerWidth * 0.72, Math.max(rect.width, 320))
  const height = Math.max(rect.height, window.innerWidth < 600 ? 180 : 240)
  const positions = sampleText(text, count, width, height, style.fontFamily, 889, ['TECHALFA', '2.0'])
  const centerX = rect.left + rect.width / 2 - window.innerWidth / 2
  const centerY = window.innerHeight / 2 - rect.top - rect.height / 2
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] += centerX
    positions[i + 1] += centerY
  }
  return positions
}

function createPointCloud(pointCount, titleCount) {
  const targets = SHAPE_NAMES.map((name, index) => {
    if (index >= OBJECT_COUNT) return null
    const geometry = makeNormalizedGeometry(name)
    const positions = sampleSurface(geometry, pointCount, 100 + index * 79)
    geometry.dispose()
    return positions
  })
  const geometry = new THREE.BufferGeometry()
  const aPosA = new Float32Array((pointCount + titleCount) * 3)
  const aPosB = new Float32Array((pointCount + titleCount) * 3)
  const aTextTarget = new Float32Array((pointCount + titleCount) * 3)
  const aSeed = new Float32Array((pointCount + titleCount) * 3)
  const aColor = new Float32Array((pointCount + titleCount) * 3)
  const aIsTitle = new Float32Array(pointCount + titleCount)
  const aAnchor = new Float32Array(pointCount + titleCount)
  const colorAt = new Float32Array(pointCount * 3)
  const randomSeed = makeRandom(701)
  const titleSeed = makeRandom(1701)
  for (let i = 0; i < pointCount; i += 1) {
    const offset = i * 3
    const y = targets[0][offset + 1]
    const z = targets[0][offset + 2]
    aSeed[offset] = randomSeed() * 2 - 1
    aSeed[offset + 1] = randomSeed() * 2 - 1
    aSeed[offset + 2] = randomSeed() * 2 - 1
    writeColorRamp(colorAt, i, y, z)
    if (i === 0) aAnchor[i] = 1
  }
  for (let i = 0; i < titleCount; i += 1) {
    const pointIndex = pointCount + i
    const offset = pointIndex * 3
    aSeed[offset] = titleSeed() * 2 - 1
    aSeed[offset + 1] = titleSeed() * 2 - 1
    aSeed[offset + 2] = titleSeed() * 2 - 1
    aIsTitle[pointIndex] = 1
    writeColorRamp(aColor, pointIndex, titleSeed() * 2 - 1, titleSeed() * 2 - 1)
  }
  aColor.set(colorAt)
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array((pointCount + titleCount) * 3), 3))
  geometry.setAttribute('aPosA', new THREE.BufferAttribute(aPosA, 3))
  geometry.setAttribute('aPosB', new THREE.BufferAttribute(aPosB, 3))
  geometry.setAttribute('aTextTarget', new THREE.BufferAttribute(aTextTarget, 3))
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 3))
  geometry.setAttribute('aColor', new THREE.BufferAttribute(aColor, 3))
  geometry.setAttribute('aIsTitle', new THREE.BufferAttribute(aIsTitle, 1))
  geometry.setAttribute('aAnchor', new THREE.BufferAttribute(aAnchor, 1))
  geometry.setDrawRange(0, pointCount + titleCount)
  return { geometry, targetsRef: { current: targets }, pointCount, titleCount }
}

function makeUniforms() {
  return {
    uMorph: { value: 0 },
    uFromText: { value: 0 },
    uToText: { value: 0 },
    uObjectScale: { value: 185 },
    uAssemble: { value: 0 },
    uBurst: { value: 0 },
    uReveal: { value: 0 },
    uRevealActive: { value: 0 },
    uTime: { value: 0 },
    uHover: { value: 0 },
    uHeroCenter: { value: 0 },
    uTitleReveal: { value: 0 },
    uTitleAlpha: { value: 0 },
    uBloom: { value: 0 },
    uBloomColor: { value: new THREE.Vector3(224 / 255, 64 / 255, 251 / 255) },
    uScan: { value: 0 },
    uCenter: { value: new THREE.Vector2() },
    uPointer: { value: new THREE.Vector2(100000, 100000) },
    uCameraOffset: { value: new THREE.Vector2() },
  }
}

function PointCloud({ active, assetsReady, titleRef, skipped, onBuffersReady, onHeroReveal, onHeroReady }) {
  const { size } = useThree()
  const [counts] = useState(() => {
    const total = window.innerWidth < 700 ? 12000 : 30000
    const title = Math.floor(total * 0.2)
    return { pointCount: total - title, titleCount: title }
  })
  const { pointCount, titleCount } = counts
  const cloud = useMemo(() => createPointCloud(pointCount, titleCount), [pointCount, titleCount])
  const uniformsRef = useRef(null)
  if (uniformsRef.current === null) uniformsRef.current = makeUniforms()
  // The shader uniform map is intentionally shared as mutable Three.js state.
  // eslint-disable-next-line react/refs
  const uniforms = uniformsRef.current
  const material = useMemo(() => new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERTEX_SHADER,
    fragmentShader: FRAGMENT_SHADER,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  }), [uniforms])
  const [textReady, setTextReady] = useState(false)
  const hovered = useRef(false)
  const heroRect = useRef(null)
  const activeRef = useRef(active)
  const targetsRef = cloud.targetsRef
  const introDone = useRef(false)
  const clockOrigin = useRef(0)
  const rotation = useRef({ x: 0, y: 0 })
  const targetRotation = useRef({ x: 0, y: 0 })
  const heroIndex = Math.max(0, INTRO_OBJECTS.indexOf(HERO_OBJECT))

  useEffect(() => {
    uniforms.uObjectScale.value = Math.min(185, size.width * 0.18, size.height * 0.28)
  }, [size.height, size.width, uniforms])

  useEffect(() => {
    activeRef.current = active
  }, [active])

  const applyTargets = useCallback((from, to) => {
    if (!targetsRef.current) return
    const fromPositions = targetsRef.current[from]
    const toPositions = targetsRef.current[to]
    const positionsA = cloud.geometry.getAttribute('aPosA')
    const positionsB = cloud.geometry.getAttribute('aPosB')
    positionsA.array.fill(0)
    positionsB.array.fill(0)
    positionsA.array.set(fromPositions)
    positionsB.array.set(toPositions)
    positionsA.needsUpdate = true
    positionsB.needsUpdate = true
    uniforms.uMorph.value = 0
    uniforms.uFromText.value = from >= OBJECT_COUNT ? 1 : 0
    uniforms.uToText.value = to >= OBJECT_COUNT ? 1 : 0
    uniforms.uBloom.value = 1
    uniforms.uReveal.value = 0
    uniforms.uRevealActive.value = from === 0 && to === 0 && !introDone.current ? 1 : 0
  }, [cloud, targetsRef, uniforms])

  useEffect(() => {
    onBuffersReady()
  }, [cloud, onBuffersReady])

  useEffect(() => {
    const source = titleRef.current
    if (!source || !assetsReady) return undefined
    const fontFamily = window.getComputedStyle(source).fontFamily
    if (targetsRef.current) {
      INTRO_TEXTS.forEach((text, index) => {
        targetsRef.current[OBJECT_COUNT + index] = sampleText(
          text,
          cloud.pointCount,
          Math.min(window.innerWidth * 0.7, 1200),
          Math.min(window.innerHeight * 0.4, 360),
          fontFamily,
          2001 + index,
        )
      })
    }
    const textTarget = sampleTitle('TECHALFA 2.0', cloud.titleCount, source)
    cloud.geometry.getAttribute('aTextTarget').array.set(textTarget, cloud.pointCount * 3)
    cloud.geometry.getAttribute('aTextTarget').needsUpdate = true
    const colors = cloud.geometry.getAttribute('aColor')
    for (let i = 0; i < cloud.titleCount; i += 1) {
      const position = i * 3
      writeColorRamp(colors.array, cloud.pointCount + i, textTarget[position + 1] / Math.max(1, size.height / 2), 0)
    }
    colors.needsUpdate = true
    const ready = window.requestAnimationFrame(() => setTextReady(true))
    return () => window.cancelAnimationFrame(ready)
  }, [assetsReady, cloud, size.width, size.height, targetsRef, titleRef])

  useEffect(() => () => {
    cloud.geometry.dispose()
    material.dispose()
  }, [cloud, material])

  useEffect(() => {
    if (!textReady || !assetsReady || !skipped || introDone.current) return
    introDone.current = true
    applyTargets(heroIndex, heroIndex)
    uniforms.uAssemble.value = 1
    uniforms.uBurst.value = 0
    uniforms.uHeroCenter.value = 1
    uniforms.uTitleReveal.value = 1
    uniforms.uTitleAlpha.value = 1
    uniforms.uBloom.value = 0
    uniforms.uRevealActive.value = 0
    targetsRef.current = null
    onHeroReveal()
  }, [applyTargets, assetsReady, cloud, heroIndex, onHeroReveal, skipped, targetsRef, textReady, uniforms])

  useEffect(() => {
    if (!textReady || !assetsReady || skipped || introDone.current) return undefined
    let alreadySeen = false
    try {
      alreadySeen = sessionStorage.getItem(INTRO_KEY) === '1'
    } catch (error) {
      console.warn('Could not read the Home intro session flag.', error)
    }
    applyTargets(0, 0)
    uniforms.uBloom.value = 1
    const timeline = gsap.timeline({
      paused: true,
      onComplete: () => {
        if (ticker !== null) {
          window.clearInterval(ticker)
          ticker = null
        }
        if (introDone.current) return
        introDone.current = true
        applyTargets(heroIndex, heroIndex)
        uniforms.uAssemble.value = 1
        uniforms.uBurst.value = 0
        uniforms.uHeroCenter.value = 1
        uniforms.uTitleReveal.value = 1
        uniforms.uTitleAlpha.value = 1
        uniforms.uRevealActive.value = 0
        targetsRef.current = null
        try {
          sessionStorage.setItem(INTRO_KEY, '1')
        } catch (error) {
          console.warn('Could not save the Home intro session flag.', error)
        }
        onHeroReady()
      },
    })
    let ticker = null
    if (alreadySeen) {
      applyTargets(heroIndex, heroIndex)
      uniforms.uAssemble.value = 0
      uniforms.uHeroCenter.value = 0
      uniforms.uTitleReveal.value = 0
      uniforms.uTitleAlpha.value = 0
      timeline
        .to(uniforms.uBurst, { value: 1.7, duration: 0.12 })
        .to(uniforms.uAssemble, { value: 1, duration: 1.0, ease: 'power2.out' }, '<')
        .to(uniforms.uBurst, { value: 0, duration: 1.0 }, '<')
        .to(uniforms.uBloom, { value: 0, duration: 1.0 }, '<')
        .to(uniforms.uHeroCenter, { value: 1, duration: 0.35 }, '<0.68')
        .to(uniforms.uTitleReveal, { value: 1, duration: 0.52, ease: 'power2.out' }, '<')
        .to(uniforms.uTitleAlpha, { value: 1, duration: 0.42 }, '<')
        .call(onHeroReveal, [], 0.72)
    } else {
      timeline
        .to({}, { duration: START })
        .to(uniforms.uBurst, { value: 2.4, duration: 0.14, ease: 'power2.out' })
        .to(uniforms.uAssemble, { value: 1, duration: MORPH, ease: 'power2.out' }, '<')
        .to(uniforms.uReveal, { value: 3.2, duration: MORPH, ease: 'power1.out' }, '<')
        .to(uniforms.uBurst, { value: 0, duration: MORPH }, '<')
        .to(uniforms.uBloom, { value: 0, duration: MORPH }, '<')
        .call(() => { uniforms.uRevealActive.value = 0 })
        .to({}, { duration: HOLD_OBJECT })

      const transition = (from, to, hold) => {
        timeline
          .to(uniforms.uBurst, { value: 1.55, duration: 0.14, ease: 'power2.out' })
          .call(() => applyTargets(from, to))
          .to(uniforms.uMorph, { value: 1, duration: MORPH, ease: 'power2.inOut' })
          .to(uniforms.uBurst, { value: 0, duration: MORPH, ease: 'power2.out' }, '<')
          .to(uniforms.uBloom, { value: 0, duration: MORPH }, '<')
          .to({}, { duration: hold })
      }
      transition(0, 1, HOLD_TEXT)
      transition(1, 2, HOLD_TEXT)
      transition(2, 3, HOLD_TEXT)
      timeline
        .to(uniforms.uBurst, { value: 1.55, duration: 0.14, ease: 'power2.out' })
        .call(() => applyTargets(3, heroIndex))
        .call(onHeroReveal)
        .to(uniforms.uMorph, { value: 1, duration: MORPH, ease: 'power2.inOut' })
        .to(uniforms.uBurst, { value: 0, duration: MORPH, ease: 'power2.out' }, '<')
        .to(uniforms.uBloom, { value: 0, duration: MORPH }, '<')
        .to(uniforms.uHeroCenter, { value: 1, duration: MORPH, ease: 'power2.inOut' }, '<')
        .to(uniforms.uTitleReveal, { value: 1, duration: 0.8, ease: 'power2.out' }, '<')
        .to(uniforms.uTitleAlpha, { value: 1, duration: 0.62 }, '<')
    }

    ticker = window.setInterval(() => {
      if (activeRef.current && !document.hidden) timeline.time(timeline.time() + 0.016)
    }, 16)
    return () => {
      if (ticker !== null) window.clearInterval(ticker)
      timeline.kill()
    }
  }, [applyTargets, assetsReady, cloud, heroIndex, onHeroReady, onHeroReveal, skipped, targetsRef, textReady, uniforms])

  useEffect(() => {
    const pointerMove = (event) => {
      const x = event.clientX - window.innerWidth / 2
      const y = window.innerHeight / 2 - event.clientY
      uniforms.uPointer.value.set(x, y)
      hovered.current = Boolean(heroRect.current
        && Math.abs(event.clientX - heroRect.current.x) < heroRect.current.width / 2
        && Math.abs(event.clientY - heroRect.current.y) < heroRect.current.height / 2)
      targetRotation.current.y = THREE.MathUtils.clamp((event.clientX / window.innerWidth - 0.5) * 0.72, -0.44, 0.44)
      targetRotation.current.x = THREE.MathUtils.clamp((event.clientY / window.innerHeight - 0.5) * -0.4, -0.25, 0.25)
    }
    const pointerLeave = () => {
      uniforms.uPointer.value.set(100000, 100000)
      hovered.current = false
      targetRotation.current = { x: 0, y: 0 }
    }
    window.addEventListener('pointermove', pointerMove, { passive: true })
    window.addEventListener('blur', pointerLeave)
    return () => {
      window.removeEventListener('pointermove', pointerMove)
      window.removeEventListener('blur', pointerLeave)
    }
  }, [heroRect, uniforms])

  useEffect(() => {
    const element = document.querySelector('.hero-object')
    if (!element) return undefined
    const updateRect = () => {
      const rect = element.getBoundingClientRect()
      heroRect.current = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        width: rect.width,
        height: rect.height,
      }
      const centerX = rect.left + rect.width / 2 - window.innerWidth / 2
      const centerY = window.innerHeight / 2 - rect.top - rect.height / 2
      uniforms.uCenter.value.set(centerX, centerY)
    }
    updateRect()
    window.addEventListener('resize', updateRect)
    const observer = new ResizeObserver(updateRect)
    observer.observe(element)
    return () => {
      window.removeEventListener('resize', updateRect)
      observer.disconnect()
    }
  }, [uniforms])

  useFrame((state, delta) => {
    if (!active || document.hidden) return
    if (!clockOrigin.current) clockOrigin.current = state.clock.elapsedTime
    uniforms.uTime.value = state.clock.elapsedTime - clockOrigin.current
    uniforms.uScan.value = state.clock.elapsedTime - clockOrigin.current
    uniforms.uHover.value = THREE.MathUtils.damp(uniforms.uHover.value, hovered.current ? 1 : 0, 5, delta)
    rotation.current.x = THREE.MathUtils.damp(rotation.current.x, targetRotation.current.x, 3, delta)
    rotation.current.y = THREE.MathUtils.damp(rotation.current.y, targetRotation.current.y, 3, delta)
    uniforms.uCameraOffset.value.set(rotation.current.y, rotation.current.x)
  })

  return <points geometry={cloud.geometry} material={material} frustumCulled={false} />
}

function LaptopPoster() {
  return (
    <svg viewBox="0 0 320 300" role="img" aria-label="Dotted laptop poster" className="home-laptop-poster">
      <defs>
        <pattern id="laptop-points" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.25" fill="#22E5FF" />
        </pattern>
        <linearGradient id="laptop-gradient" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22E5FF" />
          <stop offset="0.45" stopColor="#3B5BFF" />
          <stop offset="0.74" stopColor="#8A3FFC" />
          <stop offset="1" stopColor="#E040FB" />
        </linearGradient>
      </defs>
      <g fill="url(#laptop-points)" stroke="url(#laptop-gradient)" strokeWidth="4" strokeLinejoin="round">
        <rect x="68" y="34" width="184" height="178" rx="10" />
        <rect x="82" y="48" width="156" height="150" rx="3" strokeWidth="1.5" />
        <path d="M47 220h226l24 42H23z" />
        <path d="M108 229h104m-92 10h80m-68 10h56" fill="none" strokeWidth="2" />
        <path d="M23 262h274" fill="none" strokeWidth="5" />
      </g>
    </svg>
  )
}

class PointCloudErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error) {
    this.props.onFailure(error)
  }

  render() {
    if (this.state.hasError) {
      return <div className="home-webgl-fallback"><LaptopPoster /></div>
    }
    return this.props.children
  }
}

function HomeScene({ titleRef, onHeroReady, onHeroReveal, onWebGLFailure, reducedMotion, active }) {
  const [introActive, setIntroActive] = useState(true)
  const [failed, setFailed] = useState(false)
  const [skipped, setSkipped] = useState(false)
  const [pointCloudReady, setPointCloudReady] = useState(false)
  const [logoLoaded, setLogoLoaded] = useState(false)
  const [fontLoaded, setFontLoaded] = useState(false)
  const canvasTarget = typeof document === 'undefined' ? null : document.querySelector('#home-canvas-layer')
  const staticFallback = failed || reducedMotion
  const loadedAssets = Number(logoLoaded) + Number(fontLoaded) + Number(pointCloudReady)
  const assetsReady = staticFallback || loadedAssets === 3
  const progress = staticFallback ? 100 : Math.round((loadedAssets / 3) * 100)
  const markPointCloudReady = useCallback(() => setPointCloudReady(true), [])

  const completeIntro = useCallback(() => {
    setIntroActive(false)
    try {
      sessionStorage.setItem(INTRO_KEY, '1')
    } catch (error) {
      console.warn('Could not save the Home intro session flag.', error)
    }
    onHeroReady()
  }, [onHeroReady])

  const skipIntro = useCallback(() => {
    if (skipped) return
    setSkipped(true)
    completeIntro()
  }, [completeIntro, skipped])

  useEffect(() => {
    const logo = new Image()
    logo.onload = () => setLogoLoaded(true)
    logo.onerror = (error) => {
      console.error('Could not preload the TechAlfa logo mark for the Home intro.', error)
      setLogoLoaded(true)
    }
    logo.src = '/assets/techalfa-mark.png'
    const fontPromise = document.fonts?.load('900 42px "Dharma Gothic"') ?? Promise.resolve()
    fontPromise.then(() => setFontLoaded(true)).catch((error) => {
      console.warn('Could not preload the Home point-cloud font.', error)
      setFontLoaded(true)
    })
  }, [])

  const reportFailure = useCallback((error) => {
    console.error('The Home point-cloud scene could not be initialized.', error)
    setFailed(true)
    setPointCloudReady(true)
    onWebGLFailure()
  }, [onWebGLFailure])

  return (
    <>
      {!staticFallback && canvasTarget && createPortal(
        <PointCloudErrorBoundary onFailure={reportFailure}>
          <Canvas
            className="home-webgl-canvas"
            frameloop={active ? 'always' : 'never'}
            dpr={[1, 1.75]}
            gl={{ alpha: true, antialias: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: false }}
            orthographic
            camera={{ position: [0, 0, 1000], zoom: 1, near: 1, far: 3000 }}
            onCreated={({ gl }) => {
              gl.setClearColor(0x000000, 0)
              gl.domElement.setAttribute('aria-label', 'Interactive point-cloud animation of a laptop and sponsor text')
              gl.domElement.addEventListener('webglcontextlost', (event) => {
                event.preventDefault()
                reportFailure(new Error('The Home WebGL context was lost'))
              }, { once: true })
            }}
          >
            <PointCloud
              active={active}
              assetsReady={assetsReady}
              titleRef={titleRef}
              skipped={skipped}
              onBuffersReady={markPointCloudReady}
              onHeroReveal={onHeroReveal}
              onHeroReady={completeIntro}
            />
          </Canvas>
        </PointCloudErrorBoundary>,
        canvasTarget,
      )}
      {staticFallback && (
        <div className="object-fallback" aria-label="Static dotted laptop artwork">
          <LaptopPoster />
        </div>
      )}
      {!staticFallback && introActive && canvasTarget && createPortal(
        <div className={`home-intro-loader ${assetsReady ? 'is-started' : ''}`} aria-live="polite">
          <div className="home-intro-center">
            <img src="/assets/techalfa-mark.png" alt="" />
            <span className="home-intro-label">TECHALFA 2.0 • INITIALIZING</span>
            <span className="home-intro-progress">{progress}%</span>
            <span className="home-intro-progress-track"><i style={{ width: `${progress}%` }} /></span>
          </div>
          <button type="button" className="home-intro-skip" onClick={skipIntro}>SKIP</button>
        </div>,
        canvasTarget,
      )}
    </>
  )
}

export default HomeScene
